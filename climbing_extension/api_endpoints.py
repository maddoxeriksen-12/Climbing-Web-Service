"""
FastAPI endpoints for the Climbing Performance Intelligence System.
Provides REST API for journal processing, recommendations, and analytics.
"""

from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import json
import asyncio
from uuid import UUID

from supabase_lightrag_integration import ClimbingRAGIntegration
from journal_processor import JournalProcessor


# Pydantic models for API requests/responses
class JournalEntryRequest(BaseModel):
    """Request model for journal entry submission."""
    user_id: str
    journal_text: str = Field(..., min_length=10, max_length=10000)
    session_date: Optional[datetime] = None
    metadata: Optional[Dict[str, Any]] = None


class JournalEntryResponse(BaseModel):
    """Response model for processed journal entry."""
    journal_entry_id: str
    processing_status: str
    extracted_session: Optional[Dict[str, Any]] = None
    insights: List[Dict[str, Any]] = []
    confidence_scores: Dict[str, float] = {}
    recommendations: Optional[List[Dict[str, Any]]] = None


class RecommendationRequest(BaseModel):
    """Request model for getting recommendations."""
    user_id: str
    context: str = "general"  # general, pre-climb, post-climb, training, nutrition
    specific_query: Optional[str] = None
    include_similar_climbers: bool = True
    max_recommendations: int = 5


class PatternDiscoveryRequest(BaseModel):
    """Request model for pattern discovery."""
    user_id: str
    time_window_days: int = 30
    pattern_types: List[str] = ["nutrition", "training", "conditions", "all"]
    min_confidence: float = 0.6


class UserProfileUpdate(BaseModel):
    """Model for updating user climbing profile."""
    biometrics: Optional[Dict[str, Any]] = None
    climbing_profile: Optional[Dict[str, Any]] = None
    data_sharing_level: Optional[str] = None


class AnalyticsRequest(BaseModel):
    """Request model for analytics queries."""
    user_id: str
    metric_type: str  # grade_progression, success_rate, training_impact, nutrition_correlation
    time_period_days: int = 30
    group_by: Optional[str] = None  # week, month, session


# Initialize FastAPI app
app = FastAPI(
    title="Climbing Performance Intelligence API",
    description="AI-powered climbing journal analysis and recommendation system",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global instances (in production, use dependency injection)
integration: Optional[ClimbingRAGIntegration] = None
processor: Optional[JournalProcessor] = None


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup."""
    global integration, processor

    # Get configuration from environment or config file
    import os
    supabase_url = os.getenv("SUPABASE_URL", "")
    supabase_key = os.getenv("SUPABASE_KEY", "")
    openai_key = os.getenv("OPENAI_API_KEY", "")

    if not all([supabase_url, supabase_key, openai_key]):
        raise ValueError("Missing required environment variables")

    # Initialize integration layer
    integration = ClimbingRAGIntegration(
        supabase_url=supabase_url,
        supabase_key=supabase_key,
        lightrag_working_dir="./climbing_rag_storage",
        openai_api_key=openai_key
    )

    # Initialize processor
    processor = JournalProcessor(integration)

    print("✅ Climbing Intelligence System initialized")


@app.on_event("shutdown")
async def shutdown_event():
    """Clean up resources on shutdown."""
    if integration:
        await integration.close()


# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "supabase": "connected" if integration else "not initialized",
            "lightrag": "ready" if integration else "not initialized"
        }
    }


# Journal entry endpoints
@app.post("/journal/submit", response_model=JournalEntryResponse)
async def submit_journal_entry(
    request: JournalEntryRequest,
    background_tasks: BackgroundTasks
):
    """
    Submit a journal entry for processing.
    Returns immediately with entry ID, processes in background.
    """
    if not processor:
        raise HTTPException(status_code=503, detail="Service not initialized")

    try:
        # Store raw entry in Supabase first
        entry_result = await integration.supabase.table("journal_entries").insert({
            "user_id": request.user_id,
            "raw_text": request.journal_text,
            "processed": False
        }).execute()

        entry_id = entry_result.data[0]["id"]

        # Process in background
        background_tasks.add_task(
            process_journal_background,
            entry_id,
            request.user_id,
            request.journal_text
        )

        return JournalEntryResponse(
            journal_entry_id=entry_id,
            processing_status="queued",
            insights=[{
                "type": "info",
                "message": "Your journal entry is being processed. Check back in a moment for insights!"
            }]
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


async def process_journal_background(entry_id: str, user_id: str, text: str):
    """Background task to process journal entry."""
    try:
        # Update status to processing
        await integration.supabase.table("journal_entries").update({
            "processing_started_at": datetime.now().isoformat()
        }).eq("id", entry_id).execute()

        # Process the entry
        result = await processor.process_entry(
            user_id=user_id,
            journal_text=text,
            metadata={"journal_entry_id": entry_id}
        )

        # Entry is automatically stored by processor
        print(f"✅ Processed journal entry {entry_id}")

    except Exception as e:
        print(f"❌ Error processing journal entry {entry_id}: {e}")
        # Update error status
        await integration.supabase.table("journal_entries").update({
            "processing_error": str(e)
        }).eq("id", entry_id).execute()


@app.get("/journal/{entry_id}/status")
async def get_journal_status(entry_id: str):
    """Check processing status of a journal entry."""
    result = await integration.supabase.table("journal_entries").select(
        "*, extracted_sessions(*)"
    ).eq("id", entry_id).single().execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Journal entry not found")

    entry = result.data
    return {
        "entry_id": entry_id,
        "status": "completed" if entry["processed"] else "processing",
        "processed": entry["processed"],
        "error": entry.get("processing_error"),
        "session_data": entry.get("extracted_sessions", [])
    }


@app.get("/journal/guidelines")
async def get_journal_guidelines():
    """Get guidelines for writing journal entries."""
    return {
        "guidelines": processor.get_journal_guidelines(),
        "tips": [
            "Write naturally about your climbing experience",
            "Include what you ate and when",
            "Mention grades you attempted and outcomes",
            "Describe how you felt physically and mentally",
            "Note any training you've done recently"
        ]
    }


# Recommendation endpoints
@app.post("/recommendations")
async def get_recommendations(request: RecommendationRequest):
    """Get personalized climbing recommendations."""
    try:
        recommendations = await integration.get_recommendations(
            user_id=request.user_id,
            context=request.context,
            specific_query=request.specific_query
        )

        # Limit to requested number
        recommendations = recommendations[:request.max_recommendations]

        # Get similar climber insights if requested
        similar_insights = []
        if request.include_similar_climbers:
            similar_climbers = await integration._find_similar_climbers(
                request.user_id, limit=3
            )
            for climber in similar_climbers:
                # Get their recent successes
                similar_insights.append({
                    "similarity_score": climber["similarity_score"],
                    "shared_characteristics": climber["shared_characteristics"]
                })

        return {
            "recommendations": recommendations,
            "similar_climber_insights": similar_insights,
            "context": request.context,
            "generated_at": datetime.now().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/recommendations/{user_id}/feed")
async def get_recommendation_feed(user_id: str, limit: int = 10):
    """Get user's recommendation feed."""
    result = await integration.supabase.table("recommendations").select("*").eq(
        "user_id", user_id
    ).is_("dismissed_at", "null").order(
        "created_at", desc=True
    ).limit(limit).execute()

    return {
        "recommendations": result.data,
        "count": len(result.data)
    }


@app.post("/recommendations/{recommendation_id}/feedback")
async def submit_recommendation_feedback(
    recommendation_id: str,
    helpful: bool,
    feedback_text: Optional[str] = None
):
    """Submit feedback on a recommendation."""
    await integration.supabase.table("recommendations").update({
        "was_helpful": helpful,
        "user_feedback": feedback_text
    }).eq("id", recommendation_id).execute()

    return {"status": "feedback recorded"}


# Pattern discovery endpoints
@app.post("/patterns/discover")
async def discover_patterns(request: PatternDiscoveryRequest):
    """Trigger pattern discovery for a user."""
    try:
        # Get user's recent sessions
        cutoff_date = (datetime.now() - timedelta(days=request.time_window_days)).isoformat()
        sessions = await integration.supabase.table("extracted_sessions").select(
            "*, performance_outcomes(*), nutrition_events(*), training_activities(*)"
        ).eq("user_id", request.user_id).gte("session_date", cutoff_date).execute()

        if not sessions.data:
            return {"patterns": [], "message": "No sessions found in time window"}

        # Build query for LightRAG
        pattern_query = f"""
        Analyze climbing sessions from the last {request.time_window_days} days.
        Focus on: {', '.join(request.pattern_types)}
        Minimum confidence: {request.min_confidence}

        Session data: {json.dumps(sessions.data[:20])}  # Limit for token size

        Identify:
        1. Factors that correlate with successful sends
        2. Optimal nutrition timing and types
        3. Training activities that improve performance
        4. Conditions that affect climbing ability
        """

        # Use LightRAG to analyze patterns
        from lightrag.operate import QueryParam
        patterns_text = await integration.rag.aquery(
            pattern_query,
            param=QueryParam(mode="hybrid", top_k=50)
        )

        # Parse and structure patterns
        patterns = _parse_pattern_text(patterns_text, request.min_confidence)

        # Store discovered patterns
        for pattern in patterns:
            await integration.supabase.table("discovered_patterns").insert({
                "pattern_type": pattern["type"],
                "pattern_name": pattern["name"],
                "pattern_description": pattern["description"],
                "pattern_data": pattern["data"],
                "user_ids": [request.user_id],
                "confidence": pattern["confidence"],
                "source_type": "individual"
            }).execute()

        return {
            "patterns": patterns,
            "sessions_analyzed": len(sessions.data),
            "time_window_days": request.time_window_days
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def _parse_pattern_text(text: str, min_confidence: float) -> List[Dict]:
    """Parse LightRAG pattern output into structured format."""
    patterns = []
    # Simple parsing - would be more sophisticated in production
    lines = text.split("\n")
    current_pattern = {}

    for line in lines:
        if "Pattern:" in line:
            if current_pattern:
                patterns.append(current_pattern)
            current_pattern = {
                "type": "general",
                "name": line.replace("Pattern:", "").strip(),
                "confidence": min_confidence,
                "data": {}
            }
        elif "Confidence:" in line:
            try:
                conf_str = line.replace("Confidence:", "").strip()
                current_pattern["confidence"] = float(conf_str.replace("%", "")) / 100
            except:
                pass
        elif current_pattern and line.strip():
            current_pattern["description"] = current_pattern.get("description", "") + line + " "

    if current_pattern:
        patterns.append(current_pattern)

    return [p for p in patterns if p.get("confidence", 0) >= min_confidence]


@app.get("/patterns/{user_id}")
async def get_user_patterns(user_id: str, pattern_type: Optional[str] = None):
    """Get discovered patterns for a user."""
    query = integration.supabase.table("discovered_patterns").select("*").contains(
        "user_ids", [user_id]
    )

    if pattern_type:
        query = query.eq("pattern_type", pattern_type)

    result = await query.order("confidence", desc=True).execute()

    return {
        "patterns": result.data,
        "count": len(result.data)
    }


# Analytics endpoints
@app.post("/analytics/query")
async def query_analytics(request: AnalyticsRequest):
    """Run analytics queries on user data."""
    try:
        cutoff_date = (datetime.now() - timedelta(days=request.time_period_days)).isoformat()

        if request.metric_type == "grade_progression":
            # Get grade progression over time
            sessions = await integration.supabase.table("performance_outcomes").select(
                "grade, outcome, created_at, session_id"
            ).eq("user_id", request.user_id).gte("created_at", cutoff_date).order(
                "created_at"
            ).execute()

            # Process into time series
            progression = _calculate_grade_progression(sessions.data, request.group_by)
            return {"data": progression, "metric": "grade_progression"}

        elif request.metric_type == "success_rate":
            # Calculate success rates by grade
            outcomes = await integration.supabase.table("performance_outcomes").select(
                "grade, outcome"
            ).eq("user_id", request.user_id).gte("created_at", cutoff_date).execute()

            success_rates = _calculate_success_rates(outcomes.data)
            return {"data": success_rates, "metric": "success_rate"}

        elif request.metric_type == "training_impact":
            # Analyze training correlation with performance
            query = """
            SELECT t.activity_type, COUNT(*) as count,
                   AVG(CASE WHEN p.outcome IN ('sent', 'flashed') THEN 1 ELSE 0 END) as success_rate
            FROM training_activities t
            JOIN performance_outcomes p ON t.session_id = p.session_id
            WHERE t.user_id = %s AND t.created_at >= %s
            GROUP BY t.activity_type
            """
            # This would need proper SQL execution
            return {"data": [], "metric": "training_impact", "note": "Complex query - implement with raw SQL"}

        elif request.metric_type == "nutrition_correlation":
            # Get nutrition and performance correlations
            correlations = await integration.supabase.table("correlation_cache").select(
                "*"
            ).eq("user_id", request.user_id).ilike("factor_a", "%food%").execute()

            return {"data": correlations.data, "metric": "nutrition_correlation"}

        else:
            raise HTTPException(status_code=400, detail="Invalid metric type")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def _calculate_grade_progression(outcomes: List[Dict], group_by: Optional[str]) -> List[Dict]:
    """Calculate grade progression over time."""
    # Simplified - would use proper time grouping in production
    progression = []
    for outcome in outcomes:
        progression.append({
            "date": outcome["created_at"],
            "grade": outcome["grade"],
            "success": outcome["outcome"] in ["sent", "flashed", "redpoint"]
        })
    return progression


def _calculate_success_rates(outcomes: List[Dict]) -> Dict[str, float]:
    """Calculate success rates by grade."""
    grade_stats = {}
    for outcome in outcomes:
        grade = outcome["grade"]
        if grade not in grade_stats:
            grade_stats[grade] = {"attempts": 0, "successes": 0}

        grade_stats[grade]["attempts"] += 1
        if outcome["outcome"] in ["sent", "flashed", "redpoint"]:
            grade_stats[grade]["successes"] += 1

    success_rates = {}
    for grade, stats in grade_stats.items():
        success_rates[grade] = stats["successes"] / stats["attempts"] if stats["attempts"] > 0 else 0

    return success_rates


# User profile endpoints
@app.get("/users/{user_id}/profile")
async def get_user_profile(user_id: str):
    """Get user's climbing profile."""
    result = await integration.supabase.table("users").select("*").eq(
        "id", user_id
    ).single().execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")

    return result.data


@app.patch("/users/{user_id}/profile")
async def update_user_profile(user_id: str, update: UserProfileUpdate):
    """Update user's climbing profile."""
    update_data = {}
    if update.biometrics:
        update_data["biometrics"] = update.biometrics
    if update.climbing_profile:
        update_data["climbing_profile"] = update.climbing_profile
    if update.data_sharing_level:
        update_data["data_sharing_level"] = update.data_sharing_level

    result = await integration.supabase.table("users").update(
        update_data
    ).eq("id", user_id).execute()

    return result.data[0] if result.data else {}


@app.get("/users/{user_id}/similar")
async def get_similar_climbers(user_id: str, limit: int = 10):
    """Find climbers similar to the user."""
    similar = await integration._find_similar_climbers(user_id, limit)
    return {
        "similar_climbers": similar,
        "count": len(similar)
    }


# Streaming endpoint for real-time insights
@app.get("/stream/{user_id}/insights")
async def stream_insights(user_id: str):
    """Stream real-time insights as they're discovered."""
    async def generate():
        # Subscribe to Supabase realtime updates
        # This is pseudo-code - actual implementation would use Supabase realtime
        while True:
            # Check for new patterns
            patterns = await integration.supabase.table("discovered_patterns").select(
                "*"
            ).contains("user_ids", [user_id]).order(
                "discovered_at", desc=True
            ).limit(1).execute()

            if patterns.data:
                yield f"data: {json.dumps(patterns.data[0])}\n\n"

            await asyncio.sleep(5)  # Check every 5 seconds

    return StreamingResponse(generate(), media_type="text/event-stream")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)