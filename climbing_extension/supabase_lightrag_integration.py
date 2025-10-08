"""
Supabase + LightRAG Integration Layer for Climbing Performance Intelligence System.
This module bridges Supabase storage with LightRAG's knowledge graph capabilities.
"""

import os
import json
import asyncio
from typing import Dict, List, Optional, Any, Tuple
from datetime import datetime, timedelta
import numpy as np
from dataclasses import dataclass
import hashlib

from supabase import create_client, Client
from lightrag import LightRAG
from lightrag.operate import QueryParam
from lightrag.llm import openai_embedding

from climbing_prompts import (
    CLIMBING_ENTITY_EXTRACTION_PROMPT,
    get_extraction_prompt_with_context,
    get_recommendation_prompt_with_data,
    CLIMBING_ENTITY_MAPPING
)


@dataclass
class ClimbingSession:
    """Structured representation of a climbing session."""
    user_id: str
    journal_entry_id: str
    raw_text: str
    session_date: Optional[datetime] = None
    grades_attempted: List[str] = None
    grades_completed: List[str] = None
    nutrition_events: List[Dict] = None
    training_activities: List[Dict] = None
    conditions: List[str] = None
    performance_outcomes: List[Dict] = None
    extracted_data: Dict = None
    confidence_scores: Dict = None


class ClimbingRAGIntegration:
    """
    Integration layer between Supabase and LightRAG for climbing analytics.
    Handles data flow, extraction, and pattern discovery.
    """

    def __init__(
        self,
        supabase_url: str,
        supabase_key: str,
        lightrag_working_dir: str = "./climbing_rag_storage",
        openai_api_key: Optional[str] = None
    ):
        """
        Initialize the integration layer.

        Args:
            supabase_url: Supabase project URL
            supabase_key: Supabase anon/service key
            lightrag_working_dir: Directory for LightRAG storage
            openai_api_key: OpenAI API key for embeddings and extraction
        """
        # Initialize Supabase client
        self.supabase: Client = create_client(supabase_url, supabase_key)

        # Initialize LightRAG with custom settings for climbing domain
        self.rag = LightRAG(
            working_dir=lightrag_working_dir,
            llm_model_name="gpt-4-turbo-preview",
            embedding_func=openai_embedding,
            chunk_token_size=800,  # Smaller chunks for journal entries
            chunk_overlap_token_size=100,
            entity_extract_max_gleaning=3,  # More attempts for complex climbing terminology
            max_async=5,  # Concurrent processing
            global_config={
                "openai_api_key": openai_api_key or os.getenv("OPENAI_API_KEY")
            }
        )

        # Custom prompt override for climbing domain
        self._override_extraction_prompts()

        # Initialize storage
        asyncio.create_task(self.rag.initialize_storages())

    def _override_extraction_prompts(self):
        """Override LightRAG's default prompts with climbing-specific ones."""
        # This would require modifying LightRAG's prompt.py
        # For now, we'll pass custom prompts in our extraction calls
        pass

    async def process_journal_entry(
        self,
        user_id: str,
        journal_text: str,
        journal_entry_id: Optional[str] = None
    ) -> ClimbingSession:
        """
        Process a raw journal entry to extract structured climbing data.

        Args:
            user_id: User's UUID
            journal_text: Raw journal text
            journal_entry_id: Optional journal entry ID if already in Supabase

        Returns:
            ClimbingSession with extracted structured data
        """
        # Get user context for better extraction
        user_profile = await self._get_user_profile(user_id)
        recent_sessions = await self._get_recent_sessions(user_id, limit=5)

        # Create contextualized extraction prompt
        extraction_prompt = get_extraction_prompt_with_context(
            user_profile, recent_sessions
        )

        # Prepare text for LightRAG with prompt injection
        prepared_text = f"{extraction_prompt}\n\nJournal Entry:\n{journal_text}"

        # Extract entities and relationships using LightRAG
        try:
            # Insert into LightRAG for entity extraction
            await self.rag.ainsert(
                prepared_text,
                metadata={
                    "user_id": user_id,
                    "journal_entry_id": journal_entry_id,
                    "type": "climbing_journal"
                }
            )

            # Parse extracted data
            session = await self._parse_extracted_data(
                user_id, journal_entry_id, journal_text
            )

            # Store in Supabase
            await self._store_extracted_session(session)

            # Trigger pattern discovery in background
            asyncio.create_task(self._discover_patterns(user_id, session))

            return session

        except Exception as e:
            print(f"Error processing journal entry: {e}")
            # Store error in Supabase
            if journal_entry_id:
                await self._update_processing_status(
                    journal_entry_id, "failed", str(e)
                )
            raise

    async def _parse_extracted_data(
        self,
        user_id: str,
        journal_entry_id: str,
        raw_text: str
    ) -> ClimbingSession:
        """
        Parse LightRAG's extracted entities into structured climbing session data.
        """
        # Query LightRAG's KV storage for extracted entities
        entities_key = hashlib.md5(raw_text.encode()).hexdigest()

        # Get cached extraction from LightRAG
        extracted = await self.rag.kv_storage.get_by_id(entities_key)

        session = ClimbingSession(
            user_id=user_id,
            journal_entry_id=journal_entry_id,
            raw_text=raw_text,
            grades_attempted=[],
            grades_completed=[],
            nutrition_events=[],
            training_activities=[],
            conditions=[],
            performance_outcomes=[]
        )

        if not extracted:
            return session

        # Parse entities by type
        entities = extracted.get("entities", [])
        relationships = extracted.get("relationships", [])

        for entity in entities:
            entity_type = entity.get("type")
            entity_name = entity.get("name")

            if entity_type == "GRADE":
                session.grades_attempted.append(entity_name)
            elif entity_type == "FOOD":
                session.nutrition_events.append({
                    "food_item": entity_name,
                    "description": entity.get("description")
                })
            elif entity_type == "TRAINING":
                session.training_activities.append({
                    "activity_type": entity_name,
                    "details": entity.get("description")
                })
            elif entity_type == "CONDITION":
                session.conditions.append(entity_name)

        # Parse relationships for outcomes and timing
        for rel in relationships:
            if rel["type"] == "CLIMBED_GRADE":
                outcome = {
                    "grade": rel["target"],
                    "outcome": rel.get("description", "attempted")
                }
                if outcome not in session.performance_outcomes:
                    session.performance_outcomes.append(outcome)

                # Mark as completed if sent/flashed/etc
                if any(success in rel.get("description", "").lower()
                      for success in ["sent", "flashed", "redpoint", "onsight"]):
                    if rel["target"] not in session.grades_completed:
                        session.grades_completed.append(rel["target"])

            elif rel["type"] == "CONSUMED_BEFORE":
                # Add timing info to nutrition events
                for nutrition in session.nutrition_events:
                    if nutrition["food_item"] == rel["source"]:
                        nutrition["timing"] = rel.get("temporal_info", "before")

        # Calculate confidence scores
        session.confidence_scores = self._calculate_confidence_scores(session)

        return session

    def _calculate_confidence_scores(self, session: ClimbingSession) -> Dict[str, float]:
        """
        Calculate confidence scores for extracted data based on completeness and patterns.
        """
        scores = {}

        # Grade extraction confidence
        if session.grades_attempted:
            valid_grades = 0
            for grade in session.grades_attempted:
                if self._is_valid_grade(grade):
                    valid_grades += 1
            scores["grades"] = valid_grades / len(session.grades_attempted)
        else:
            scores["grades"] = 0.0

        # Nutrition confidence (based on specificity)
        if session.nutrition_events:
            specific_items = sum(
                1 for item in session.nutrition_events
                if item["food_item"] in str(CLIMBING_ENTITY_MAPPING["nutrition"])
            )
            scores["nutrition"] = min(specific_items / len(session.nutrition_events), 1.0)
        else:
            scores["nutrition"] = 0.0

        # Overall confidence
        scores["overall"] = np.mean(list(scores.values()))

        return scores

    def _is_valid_grade(self, grade: str) -> bool:
        """Check if a grade string is valid climbing grade."""
        grade_upper = grade.upper()
        all_grades = (
            CLIMBING_ENTITY_MAPPING["bouldering"]["v_scale"] +
            CLIMBING_ENTITY_MAPPING["sport"]["yds"] +
            CLIMBING_ENTITY_MAPPING["sport"]["french"]
        )
        return any(g in grade_upper for g in all_grades)

    async def _store_extracted_session(self, session: ClimbingSession):
        """Store extracted session data in Supabase."""
        # Store main session
        session_data = {
            "journal_entry_id": session.journal_entry_id,
            "user_id": session.user_id,
            "session_date": session.session_date or datetime.now().isoformat(),
            "extracted_data": {
                "grades_attempted": session.grades_attempted,
                "grades_completed": session.grades_completed,
                "conditions": session.conditions
            },
            "confidence_scores": session.confidence_scores,
            "user_verified": False
        }

        session_result = await self.supabase.table("extracted_sessions").insert(
            session_data
        ).execute()

        session_id = session_result.data[0]["id"]

        # Store nutrition events
        for nutrition in session.nutrition_events:
            await self.supabase.table("nutrition_events").insert({
                "user_id": session.user_id,
                "session_id": session_id,
                "food_item": nutrition["food_item"],
                "timing_relative": nutrition.get("timing", "unknown"),
                "confidence": session.confidence_scores.get("nutrition", 0.5)
            }).execute()

        # Store training activities
        for training in session.training_activities:
            await self.supabase.table("training_activities").insert({
                "user_id": session.user_id,
                "session_id": session_id,
                "activity_type": training["activity_type"],
                "activity_details": training.get("details", {}),
                "confidence": 0.7  # Default confidence
            }).execute()

        # Store performance outcomes
        for outcome in session.performance_outcomes:
            await self.supabase.table("performance_outcomes").insert({
                "user_id": session.user_id,
                "session_id": session_id,
                "grade": outcome["grade"],
                "outcome": self._normalize_outcome(outcome["outcome"]),
                "grade_type": self._determine_grade_type(outcome["grade"])
            }).execute()

        # Update journal entry as processed
        if session.journal_entry_id:
            await self._update_processing_status(session.journal_entry_id, "completed")

    def _normalize_outcome(self, outcome_text: str) -> str:
        """Normalize outcome text to standard values."""
        outcome_lower = outcome_text.lower()
        if "flash" in outcome_lower:
            return "flashed"
        elif "onsight" in outcome_lower:
            return "onsight"
        elif "sent" in outcome_lower or "redpoint" in outcome_lower:
            return "sent"
        elif "fell" in outcome_lower:
            return "fell"
        elif "working" in outcome_lower or "project" in outcome_lower:
            return "working"
        else:
            return "working"

    def _determine_grade_type(self, grade: str) -> str:
        """Determine if grade is boulder, sport, or trad."""
        if grade.upper().startswith("V"):
            return "boulder"
        elif "5." in grade:
            return "sport"
        else:
            return "unknown"

    async def _discover_patterns(self, user_id: str, session: ClimbingSession):
        """
        Discover patterns and correlations from the new session data.
        Runs in background after session processing.
        """
        try:
            # Query for patterns using LightRAG's graph
            pattern_query = f"""
            For user {user_id}, identify patterns between:
            1. Nutrition timing and climbing performance
            2. Training activities and grade progression
            3. Conditions and success rate
            4. Time patterns and energy levels

            Focus on the following recent data:
            - Grades completed: {session.grades_completed}
            - Nutrition: {session.nutrition_events}
            - Conditions: {session.conditions}
            """

            # Use LightRAG's hybrid query mode for comprehensive analysis
            patterns = await self.rag.aquery(
                pattern_query,
                param=QueryParam(
                    mode="hybrid",
                    top_k=20,
                    enable_rerank=True
                )
            )

            # Parse and store discovered patterns
            await self._store_patterns(user_id, patterns)

            # Update correlation cache
            await self._update_correlation_cache(user_id, session)

        except Exception as e:
            print(f"Error discovering patterns: {e}")

    async def _store_patterns(self, user_id: str, patterns: str):
        """Parse and store discovered patterns in Supabase."""
        # This would parse the LightRAG output and structure it
        # For now, storing as a simple pattern
        pattern_data = {
            "pattern_type": "performance",
            "pattern_name": f"User {user_id} patterns",
            "pattern_description": patterns[:500],  # Truncate for storage
            "pattern_data": {
                "raw_analysis": patterns,
                "extracted_at": datetime.now().isoformat()
            },
            "user_ids": [user_id],
            "confidence": 0.7,
            "source_type": "individual"
        }

        await self.supabase.table("discovered_patterns").insert(pattern_data).execute()

    async def _update_correlation_cache(self, user_id: str, session: ClimbingSession):
        """Update correlation cache with new session data."""
        # Calculate simple correlations
        if session.nutrition_events and session.grades_completed:
            for nutrition in session.nutrition_events:
                for grade in session.grades_completed:
                    correlation_key = f"{nutrition['food_item']}__{grade}"
                    await self._increment_correlation(
                        user_id,
                        nutrition["food_item"],
                        f"completed_{grade}",
                        strength=0.1  # Incremental correlation
                    )

    async def _increment_correlation(
        self,
        user_id: str,
        factor_a: str,
        factor_b: str,
        strength: float
    ):
        """Increment correlation strength between two factors."""
        # Check if correlation exists
        existing = await self.supabase.table("correlation_cache").select("*").eq(
            "user_id", user_id
        ).eq("factor_a", factor_a).eq("factor_b", factor_b).execute()

        if existing.data:
            # Update existing
            new_strength = min(
                existing.data[0]["correlation_strength"] + strength, 1.0
            )
            await self.supabase.table("correlation_cache").update({
                "correlation_strength": new_strength,
                "sample_size": existing.data[0]["sample_size"] + 1,
                "last_calculated": datetime.now().isoformat()
            }).eq("id", existing.data[0]["id"]).execute()
        else:
            # Insert new
            await self.supabase.table("correlation_cache").insert({
                "user_id": user_id,
                "factor_a": factor_a,
                "factor_b": factor_b,
                "correlation_strength": strength,
                "sample_size": 1
            }).execute()

    async def get_recommendations(
        self,
        user_id: str,
        context: str = "general",
        specific_query: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Generate personalized recommendations for a user.

        Args:
            user_id: User's UUID
            context: Context for recommendations (general, pre-climb, training, etc.)
            specific_query: Specific question from user

        Returns:
            List of recommendations with confidence scores
        """
        # Gather user data
        user_profile = await self._get_user_profile(user_id)
        recent_sessions = await self._get_recent_sessions(user_id, limit=10)
        user_patterns = await self._get_user_patterns(user_id)
        similar_climbers = await self._find_similar_climbers(user_id)

        # Build recommendation query
        query = specific_query or f"What should I focus on to improve my climbing?"

        prompt = get_recommendation_prompt_with_data(
            user_profile,
            recent_sessions,
            user_patterns,
            query
        )

        # Query LightRAG with user's knowledge graph
        recommendations_text = await self.rag.aquery(
            prompt,
            param=QueryParam(
                mode="hybrid",
                top_k=30,
                enable_rerank=True,
                max_total_tokens=3000
            )
        )

        # Parse recommendations
        recommendations = self._parse_recommendations(recommendations_text)

        # Store in Supabase for tracking
        for rec in recommendations:
            await self.supabase.table("recommendations").insert({
                "user_id": user_id,
                "recommendation_type": rec["type"],
                "recommendation_text": rec["text"],
                "context": {"query": query, "context": context},
                "supporting_patterns": rec.get("evidence", []),
                "confidence": rec["confidence"]
            }).execute()

        return recommendations

    def _parse_recommendations(self, recommendations_text: str) -> List[Dict]:
        """Parse LightRAG output into structured recommendations."""
        # Simple parsing - in production would use more sophisticated parsing
        recommendations = []

        sections = recommendations_text.split("##")
        for section in sections[1:]:  # Skip first empty
            lines = section.strip().split("\n")
            if lines:
                rec = {
                    "type": "general",
                    "text": lines[0].strip(),
                    "confidence": 0.7,
                    "evidence": []
                }

                # Extract confidence if present
                for line in lines:
                    if "Confidence:" in line:
                        if "High" in line:
                            rec["confidence"] = 0.9
                        elif "Medium" in line:
                            rec["confidence"] = 0.7
                        elif "Low" in line:
                            rec["confidence"] = 0.5

                recommendations.append(rec)

        return recommendations

    async def _get_user_profile(self, user_id: str) -> Dict:
        """Get user profile from Supabase."""
        result = await self.supabase.table("users").select("*").eq(
            "id", user_id
        ).single().execute()
        return result.data if result.data else {}

    async def _get_recent_sessions(self, user_id: str, limit: int = 10) -> List[Dict]:
        """Get user's recent sessions from Supabase."""
        result = await self.supabase.table("extracted_sessions").select(
            "*, performance_outcomes(*), nutrition_events(*)"
        ).eq("user_id", user_id).order(
            "session_date", desc=True
        ).limit(limit).execute()
        return result.data if result.data else []

    async def _get_user_patterns(self, user_id: str) -> List[Dict]:
        """Get patterns discovered for user."""
        result = await self.supabase.table("discovered_patterns").select("*").contains(
            "user_ids", [user_id]
        ).order("confidence", desc=True).limit(20).execute()
        return result.data if result.data else []

    async def _find_similar_climbers(self, user_id: str, limit: int = 5) -> List[Dict]:
        """Find similar climbers using Supabase function."""
        result = await self.supabase.rpc(
            "get_similar_climbers",
            {"user_id_input": user_id, "limit_count": limit}
        ).execute()
        return result.data if result.data else []

    async def _update_processing_status(
        self,
        journal_entry_id: str,
        status: str,
        error: Optional[str] = None
    ):
        """Update journal entry processing status in Supabase."""
        update_data = {
            "processed": status == "completed",
            "processing_completed_at": datetime.now().isoformat() if status == "completed" else None,
            "processing_error": error
        }

        await self.supabase.table("journal_entries").update(
            update_data
        ).eq("id", journal_entry_id).execute()

    async def close(self):
        """Clean up resources."""
        await self.rag.finalize_storages()