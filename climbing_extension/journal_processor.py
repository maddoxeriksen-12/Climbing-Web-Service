"""
Journal Entry Processor for Climbing Performance Intelligence System.
Handles natural language journal entries and extracts structured climbing data.
"""

import re
import asyncio
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime, timedelta
from dataclasses import dataclass, field
import spacy
from dateutil import parser as date_parser

from supabase_lightrag_integration import ClimbingRAGIntegration, ClimbingSession
from climbing_prompts import CLIMBING_ENTITY_MAPPING, CLIMBING_JOURNAL_GUIDELINES_PROMPT


@dataclass
class ExtractedEntity:
    """Represents an extracted entity from journal text."""
    text: str
    entity_type: str
    confidence: float
    context: str = ""
    metadata: Dict = field(default_factory=dict)


class JournalProcessor:
    """
    Advanced processor for climbing journal entries.
    Combines rule-based extraction with AI-powered understanding.
    """

    def __init__(self, integration: ClimbingRAGIntegration):
        """
        Initialize the journal processor.

        Args:
            integration: ClimbingRAGIntegration instance
        """
        self.integration = integration

        # Load spaCy for NER and basic NLP
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except:
            # Fallback if spaCy model not installed
            self.nlp = None

        # Compile regex patterns for climbing-specific extraction
        self._compile_patterns()

    def _compile_patterns(self):
        """Compile regex patterns for climbing terminology."""
        # Grade patterns
        self.grade_patterns = {
            "boulder": re.compile(
                r'\b[Vv](\d{1,2}|B|b)\b',
                re.IGNORECASE
            ),
            "sport": re.compile(
                r'\b5\.(\d{1,2}[a-dA-D]?)\b',
                re.IGNORECASE
            ),
            "french": re.compile(
                r'\b([4-9][abc]?\+?)\b',
                re.IGNORECASE
            )
        }

        # Outcome patterns
        self.outcome_patterns = {
            "sent": re.compile(
                r'\b(sent|send|sending|completed|finished|did|crushed|topped out)\b',
                re.IGNORECASE
            ),
            "flashed": re.compile(
                r'\b(flash|flashed|flashing|first go|first try|onsight|on sight)\b',
                re.IGNORECASE
            ),
            "fell": re.compile(
                r'\b(fell|fall|falling|dropped|pumped off|pumped out|failed|couldn\'t)\b',
                re.IGNORECASE
            ),
            "working": re.compile(
                r'\b(working|projecting|trying|attempting|sessioning|progress)\b',
                re.IGNORECASE
            )
        }

        # Timing patterns for nutrition
        self.timing_patterns = re.compile(
            r'(\d+)\s*(minutes?|mins?|hours?|hrs?)\s*(before|after|during)',
            re.IGNORECASE
        )

        # Training activity patterns
        self.training_patterns = {
            activity: re.compile(rf'\b{activity.replace("_", " ?")}\b', re.IGNORECASE)
            for activity in CLIMBING_ENTITY_MAPPING["training_activities"]
        }

        # Food patterns
        self.food_patterns = {}
        for category, foods in CLIMBING_ENTITY_MAPPING["nutrition"].items():
            for food in foods:
                pattern = re.compile(
                    rf'\b{food.replace("_", " ?")}\b',
                    re.IGNORECASE
                )
                self.food_patterns[food] = (pattern, category)

    async def process_entry(
        self,
        user_id: str,
        journal_text: str,
        metadata: Optional[Dict] = None
    ) -> Dict[str, Any]:
        """
        Process a journal entry and extract structured data.

        Args:
            user_id: User's UUID
            journal_text: Raw journal entry text
            metadata: Optional metadata about the entry

        Returns:
            Dictionary containing extracted data and recommendations
        """
        # Step 1: Pre-process with rule-based extraction
        pre_extracted = self._pre_extract_entities(journal_text)

        # Step 2: Enhance with AI extraction via LightRAG
        session = await self.integration.process_journal_entry(
            user_id=user_id,
            journal_text=journal_text
        )

        # Step 3: Merge rule-based and AI extractions
        merged_data = self._merge_extractions(pre_extracted, session)

        # Step 4: Validate and enhance extracted data
        validated_data = await self._validate_and_enhance(merged_data, user_id)

        # Step 5: Generate immediate insights
        insights = await self._generate_immediate_insights(validated_data, user_id)

        return {
            "session": validated_data,
            "pre_extracted": pre_extracted,
            "insights": insights,
            "confidence_scores": validated_data.confidence_scores,
            "processing_metadata": {
                "processed_at": datetime.now().isoformat(),
                "ai_model": "gpt-4-turbo",
                "extraction_methods": ["regex", "nlp", "llm"]
            }
        }

    def _pre_extract_entities(self, text: str) -> Dict[str, List[ExtractedEntity]]:
        """
        Pre-extract entities using rule-based patterns.
        This provides fast, deterministic extraction for common patterns.
        """
        extracted = {
            "grades": [],
            "outcomes": [],
            "nutrition": [],
            "training": [],
            "timing": []
        }

        # Extract grades
        for grade_type, pattern in self.grade_patterns.items():
            for match in pattern.finditer(text):
                grade_text = match.group()
                # Find surrounding context (20 chars each side)
                start = max(0, match.start() - 20)
                end = min(len(text), match.end() + 20)
                context = text[start:end]

                extracted["grades"].append(ExtractedEntity(
                    text=grade_text,
                    entity_type=f"grade_{grade_type}",
                    confidence=0.9,  # High confidence for regex matches
                    context=context,
                    metadata={"grade_type": grade_type}
                ))

        # Extract outcomes
        for outcome_type, pattern in self.outcome_patterns.items():
            for match in pattern.finditer(text):
                # Look for nearby grades
                nearby_grade = self._find_nearby_grade(text, match.start())
                extracted["outcomes"].append(ExtractedEntity(
                    text=match.group(),
                    entity_type=f"outcome_{outcome_type}",
                    confidence=0.8,
                    context=text[max(0, match.start()-30):min(len(text), match.end()+30)],
                    metadata={"related_grade": nearby_grade}
                ))

        # Extract nutrition with timing
        for food, (pattern, category) in self.food_patterns.items():
            for match in pattern.finditer(text):
                timing = self._extract_timing(text, match.start())
                extracted["nutrition"].append(ExtractedEntity(
                    text=match.group(),
                    entity_type=f"food_{category}",
                    confidence=0.85,
                    context=text[max(0, match.start()-50):min(len(text), match.end()+50)],
                    metadata={"food_item": food, "category": category, "timing": timing}
                ))

        # Extract training activities
        for activity, pattern in self.training_patterns.items():
            for match in pattern.finditer(text):
                extracted["training"].append(ExtractedEntity(
                    text=match.group(),
                    entity_type="training_activity",
                    confidence=0.8,
                    context=text[max(0, match.start()-30):min(len(text), match.end()+30)],
                    metadata={"activity": activity}
                ))

        # Extract dates and times
        if self.nlp:
            doc = self.nlp(text)
            for ent in doc.ents:
                if ent.label_ in ["DATE", "TIME"]:
                    try:
                        parsed_date = date_parser.parse(ent.text, fuzzy=True)
                        extracted["timing"].append(ExtractedEntity(
                            text=ent.text,
                            entity_type="datetime",
                            confidence=0.7,
                            context="",
                            metadata={"parsed": parsed_date.isoformat()}
                        ))
                    except:
                        pass

        return extracted

    def _find_nearby_grade(self, text: str, position: int, window: int = 50) -> Optional[str]:
        """Find a grade mentioned within 'window' characters of position."""
        start = max(0, position - window)
        end = min(len(text), position + window)
        nearby_text = text[start:end]

        for grade_type, pattern in self.grade_patterns.items():
            match = pattern.search(nearby_text)
            if match:
                return match.group()
        return None

    def _extract_timing(self, text: str, position: int) -> Optional[Dict]:
        """Extract timing information near a position in text."""
        # Look for timing patterns within 100 chars
        start = max(0, position - 100)
        end = min(len(text), position + 100)
        nearby_text = text[start:end]

        match = self.timing_patterns.search(nearby_text)
        if match:
            amount = int(match.group(1))
            unit = match.group(2).lower()
            relative = match.group(3).lower()

            # Normalize to minutes
            if "hour" in unit:
                amount *= 60

            if relative == "after":
                amount = -amount  # Negative for after

            return {
                "minutes_relative": amount,
                "text": match.group(),
                "relative": relative
            }
        return None

    def _merge_extractions(
        self,
        pre_extracted: Dict[str, List[ExtractedEntity]],
        ai_session: ClimbingSession
    ) -> ClimbingSession:
        """
        Merge rule-based and AI extractions, preferring high-confidence matches.
        """
        # Start with AI session as base
        merged = ai_session

        # Enhance with pre-extracted grades
        for grade_entity in pre_extracted["grades"]:
            grade_text = grade_entity.text.upper()
            if grade_text not in merged.grades_attempted:
                merged.grades_attempted.append(grade_text)

            # Check if it was completed based on nearby outcome
            for outcome in pre_extracted["outcomes"]:
                if (outcome.metadata.get("related_grade") == grade_text and
                    outcome.entity_type in ["outcome_sent", "outcome_flashed"]):
                    if grade_text not in merged.grades_completed:
                        merged.grades_completed.append(grade_text)

        # Enhance nutrition with better timing
        for nutrition_entity in pre_extracted["nutrition"]:
            food_item = nutrition_entity.metadata["food_item"]
            # Check if already in AI extraction
            existing = next(
                (n for n in merged.nutrition_events if n["food_item"] == food_item),
                None
            )
            if existing:
                # Update with better timing if available
                if nutrition_entity.metadata.get("timing"):
                    existing["timing"] = nutrition_entity.metadata["timing"]
            else:
                # Add new nutrition event
                merged.nutrition_events.append({
                    "food_item": food_item,
                    "category": nutrition_entity.metadata["category"],
                    "timing": nutrition_entity.metadata.get("timing"),
                    "confidence": nutrition_entity.confidence
                })

        # Add training activities
        for training_entity in pre_extracted["training"]:
            activity = training_entity.metadata["activity"]
            if not any(t["activity_type"] == activity for t in merged.training_activities):
                merged.training_activities.append({
                    "activity_type": activity,
                    "confidence": training_entity.confidence
                })

        # Update confidence scores based on agreement
        merged.confidence_scores = self._calculate_merged_confidence(
            pre_extracted, ai_session
        )

        return merged

    def _calculate_merged_confidence(
        self,
        pre_extracted: Dict,
        ai_session: ClimbingSession
    ) -> Dict[str, float]:
        """Calculate confidence based on agreement between extraction methods."""
        scores = ai_session.confidence_scores.copy()

        # Boost confidence when both methods agree
        if pre_extracted["grades"] and ai_session.grades_attempted:
            pre_grades = {e.text.upper() for e in pre_extracted["grades"]}
            ai_grades = set(ai_session.grades_attempted)
            overlap = len(pre_grades & ai_grades)
            if overlap > 0:
                scores["grades"] = min(scores.get("grades", 0.5) + 0.2, 1.0)

        # Similar for nutrition
        if pre_extracted["nutrition"] and ai_session.nutrition_events:
            pre_foods = {e.metadata["food_item"] for e in pre_extracted["nutrition"]}
            ai_foods = {n["food_item"] for n in ai_session.nutrition_events}
            overlap = len(pre_foods & ai_foods)
            if overlap > 0:
                scores["nutrition"] = min(scores.get("nutrition", 0.5) + 0.2, 1.0)

        scores["overall"] = sum(scores.values()) / len(scores)
        return scores

    async def _validate_and_enhance(
        self,
        session: ClimbingSession,
        user_id: str
    ) -> ClimbingSession:
        """
        Validate extracted data against user history and climbing rules.
        """
        # Get user's typical grade range for validation
        recent_sessions = await self.integration._get_recent_sessions(user_id, limit=20)

        if recent_sessions:
            # Extract typical grade range
            all_grades = []
            for s in recent_sessions:
                if s.get("extracted_data", {}).get("grades_attempted"):
                    all_grades.extend(s["extracted_data"]["grades_attempted"])

            # Validate current grades against history
            session.grades_attempted = self._validate_grades_against_history(
                session.grades_attempted, all_grades
            )

        # Ensure completed grades are subset of attempted
        session.grades_completed = [
            g for g in session.grades_completed
            if g in session.grades_attempted
        ]

        # Validate nutrition timing
        for nutrition in session.nutrition_events:
            if nutrition.get("timing") and isinstance(nutrition["timing"], dict):
                minutes = nutrition["timing"].get("minutes_relative", 0)
                # Sanity check - nutrition timing should be within reasonable range
                if abs(minutes) > 480:  # More than 8 hours
                    nutrition["timing"]["confidence"] = 0.3  # Low confidence

        return session

    def _validate_grades_against_history(
        self,
        current_grades: List[str],
        historical_grades: List[str]
    ) -> List[str]:
        """
        Validate grades against historical data.
        Flag outliers but don't remove them (could be breakthrough/progress).
        """
        if not historical_grades:
            return current_grades

        # Simple validation - in production would use grade conversion tables
        validated = []
        for grade in current_grades:
            validated.append(grade)
            # Could add confidence adjustment here for outliers

        return validated

    async def _generate_immediate_insights(
        self,
        session: ClimbingSession,
        user_id: str
    ) -> List[Dict[str, Any]]:
        """
        Generate immediate insights from the processed session.
        """
        insights = []

        # Check for grade breakthroughs
        if session.grades_completed:
            recent_sessions = await self.integration._get_recent_sessions(user_id, limit=10)
            historical_max = self._get_max_grade(recent_sessions)
            current_max = max(session.grades_completed, key=lambda g: self._grade_to_number(g))

            if self._grade_to_number(current_max) > self._grade_to_number(historical_max or "V0"):
                insights.append({
                    "type": "breakthrough",
                    "message": f"Congrats! You sent {current_max} - a new personal best!",
                    "importance": "high",
                    "data": {"grade": current_max}
                })

        # Check nutrition correlation
        if session.nutrition_events and session.grades_completed:
            for nutrition in session.nutrition_events:
                if nutrition.get("timing", {}).get("minutes_relative", 0) > 0:
                    insights.append({
                        "type": "nutrition_timing",
                        "message": f"You had {nutrition['food_item']} {nutrition['timing']['text']} climbing",
                        "importance": "medium",
                        "data": nutrition
                    })

        # Training correlation
        if session.training_activities:
            activities = [t["activity_type"] for t in session.training_activities]
            insights.append({
                "type": "training",
                "message": f"Recent training: {', '.join(activities)}",
                "importance": "low",
                "data": {"activities": activities}
            })

        return insights

    def _get_max_grade(self, sessions: List[Dict]) -> Optional[str]:
        """Get maximum grade from historical sessions."""
        all_grades = []
        for session in sessions:
            if session.get("extracted_data", {}).get("grades_completed"):
                all_grades.extend(session["extracted_data"]["grades_completed"])

        if all_grades:
            return max(all_grades, key=lambda g: self._grade_to_number(g))
        return None

    def _grade_to_number(self, grade: str) -> float:
        """
        Convert grade to numeric value for comparison.
        Simplified - in production would use proper conversion tables.
        """
        grade_upper = grade.upper()

        # V-scale
        if grade_upper.startswith("V"):
            try:
                return float(grade_upper[1:])
            except:
                return 0.0

        # YDS
        if "5." in grade:
            base = grade.split(".")[1]
            try:
                # Simple conversion - 5.10a = 10.0, 5.10b = 10.25, etc.
                numeric = float(base[:2] if len(base) >= 2 else base)
                if len(base) > 2:
                    letter = base[2].lower()
                    numeric += {"a": 0, "b": 0.25, "c": 0.5, "d": 0.75}.get(letter, 0)
                return numeric
            except:
                return 0.0

        return 0.0

    def get_journal_guidelines(self) -> str:
        """Get journal writing guidelines for users."""
        return CLIMBING_JOURNAL_GUIDELINES_PROMPT