-- Climbing Performance Intelligence System - Supabase Schema
-- This schema integrates with LightRAG for AI-powered climbing analytics

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector"; -- For pgvector embeddings
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text similarity

-- Users table with climbing-specific profile
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Biometric data
    biometrics JSONB DEFAULT '{}'::JSONB,
    -- Example: {"height_cm": 175, "weight_kg": 70, "ape_index": 1.05, "flexibility_score": 7}

    -- Climbing profile
    climbing_profile JSONB DEFAULT '{}'::JSONB,
    -- Example: {"years_climbing": 3, "primary_style": "sport", "home_gym": "Sender One",
    --          "max_boulder": "V7", "max_sport": "5.12a", "goals": ["V10", "5.13a"]}

    -- Privacy settings
    data_sharing_level TEXT DEFAULT 'anonymous' CHECK (data_sharing_level IN ('private', 'anonymous', 'public')),

    -- Embedding for similarity matching
    profile_embedding VECTOR(1536) -- OpenAI embedding dimension
);

-- Journal entries - raw text from users
CREATE TABLE IF NOT EXISTS public.journal_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    -- Raw journal text
    raw_text TEXT NOT NULL,

    -- Processing status
    processed BOOLEAN DEFAULT FALSE,
    processing_started_at TIMESTAMPTZ,
    processing_completed_at TIMESTAMPTZ,
    processing_error TEXT,

    -- User can edit/delete their entries
    is_deleted BOOLEAN DEFAULT FALSE,

    CONSTRAINT journal_entries_text_length CHECK (char_length(raw_text) >= 10)
);

-- Extracted climbing sessions from journal entries
CREATE TABLE IF NOT EXISTS public.extracted_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_entry_id UUID NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

    -- Temporal data
    session_date DATE,
    session_time TIME,
    duration_minutes INTEGER,

    -- Location
    location TEXT, -- Gym name or crag
    location_type TEXT CHECK (location_type IN ('gym', 'outdoor', 'home', 'unknown')),

    -- Extracted structured data from AI
    extracted_data JSONB NOT NULL DEFAULT '{}'::JSONB,
    -- Example: {
    --   "grades_attempted": ["V4", "V5", "V6"],
    --   "grades_completed": ["V4", "V5"],
    --   "session_type": "power endurance",
    --   "perceived_effort": 7,
    --   "focus_level": 8,
    --   "energy_level": 6
    -- }

    -- AI confidence scores for each extraction
    confidence_scores JSONB DEFAULT '{}'::JSONB,

    -- User verification
    user_verified BOOLEAN DEFAULT FALSE,
    user_corrections JSONB,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Nutrition events extracted from journals
CREATE TABLE IF NOT EXISTS public.nutrition_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES public.extracted_sessions(id) ON DELETE CASCADE,

    -- What was consumed
    food_item TEXT NOT NULL,
    food_category TEXT, -- protein, carbs, fats, supplement, hydration
    quantity TEXT,

    -- Timing relative to climbing
    timing_relative TEXT, -- "30 min before", "during", "2 hours after"
    timing_minutes_before INTEGER, -- Negative means after

    -- AI extraction confidence
    confidence FLOAT CHECK (confidence >= 0 AND confidence <= 1),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Training activities mentioned
CREATE TABLE IF NOT EXISTS public.training_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    session_id UUID REFERENCES public.extracted_sessions(id) ON DELETE CASCADE,

    activity_type TEXT NOT NULL, -- hangboard, campus, weights, cardio, yoga
    activity_details JSONB DEFAULT '{}'::JSONB,
    -- Example: {"sets": 4, "reps": 10, "weight": "bodyweight", "duration_min": 30}

    -- When relative to climbing session
    days_before_session INTEGER,

    -- Perceived impact
    perceived_benefit TEXT,

    confidence FLOAT CHECK (confidence >= 0 AND confidence <= 1),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Performance outcomes
CREATE TABLE IF NOT EXISTS public.performance_outcomes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES public.extracted_sessions(id) ON DELETE CASCADE,

    -- Grade and outcome
    grade TEXT NOT NULL,
    grade_type TEXT CHECK (grade_type IN ('boulder', 'sport', 'trad', 'unknown')),
    outcome TEXT NOT NULL CHECK (outcome IN ('sent', 'flashed', 'onsight', 'fell', 'working', 'redpoint')),

    -- Details
    attempts INTEGER,
    fall_point TEXT,
    beta_notes TEXT,

    -- Contributing factors (AI identified)
    contributing_factors JSONB[] DEFAULT ARRAY[]::JSONB[],
    -- Example: [{"factor": "good warmup", "impact": "positive", "confidence": 0.8}]

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Discovered patterns and correlations (cached from LightRAG analysis)
CREATE TABLE IF NOT EXISTS public.discovered_patterns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Pattern identification
    pattern_type TEXT NOT NULL, -- nutrition, training, rest, conditions, mindset
    pattern_name TEXT NOT NULL,
    pattern_description TEXT,

    -- Pattern data
    pattern_data JSONB NOT NULL,
    -- Example: {
    --   "condition": "protein_shake_30min_before",
    --   "outcome": "increased_send_rate",
    --   "effect_size": 0.23,
    --   "sample_size": 45
    -- }

    -- Who this applies to
    user_ids UUID[] DEFAULT ARRAY[]::UUID[],
    applies_to_profile JSONB, -- Characteristics of climbers this applies to

    -- Statistical confidence
    confidence FLOAT CHECK (confidence >= 0 AND confidence <= 1),
    p_value FLOAT,
    sample_size INTEGER,

    -- Sharing and visibility
    is_public BOOLEAN DEFAULT FALSE,
    verified_by_users INTEGER DEFAULT 0,

    -- Temporal
    discovered_at TIMESTAMPTZ DEFAULT NOW(),
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ, -- Patterns may become stale

    -- Source information
    source_type TEXT CHECK (source_type IN ('individual', 'group', 'global')),
    lightrag_query_id TEXT -- Reference to LightRAG knowledge graph query
);

-- Recommendations generated for users
CREATE TABLE IF NOT EXISTS public.recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

    -- Recommendation details
    recommendation_type TEXT NOT NULL, -- nutrition, training, rest, technique
    recommendation_text TEXT NOT NULL,

    -- Context that triggered this
    context JSONB NOT NULL,
    -- Example: {"upcoming_goal": "V8", "recent_performance": "plateau", "current_training": "power"}

    -- Supporting evidence
    supporting_patterns UUID[] DEFAULT ARRAY[]::UUID[], -- References to discovered_patterns
    confidence FLOAT CHECK (confidence >= 0 AND confidence <= 1),

    -- User feedback
    was_helpful BOOLEAN,
    user_feedback TEXT,

    -- Temporal
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    dismissed_at TIMESTAMPTZ
);

-- Correlation cache for fast lookups
CREATE TABLE IF NOT EXISTS public.correlation_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    factor_a TEXT NOT NULL,
    factor_b TEXT NOT NULL,
    correlation_strength FLOAT NOT NULL CHECK (correlation_strength >= -1 AND correlation_strength <= 1),

    -- Scope
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE, -- NULL means global
    time_window_days INTEGER,

    -- Metadata
    sample_size INTEGER,
    last_calculated TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(factor_a, factor_b, user_id, time_window_days)
);

-- Indexes for performance
CREATE INDEX idx_journal_entries_user_id ON public.journal_entries(user_id);
CREATE INDEX idx_journal_entries_created_at ON public.journal_entries(created_at DESC);
CREATE INDEX idx_journal_entries_processed ON public.journal_entries(processed) WHERE NOT processed;

CREATE INDEX idx_extracted_sessions_user_id ON public.extracted_sessions(user_id);
CREATE INDEX idx_extracted_sessions_session_date ON public.extracted_sessions(session_date DESC);
CREATE INDEX idx_extracted_sessions_journal_id ON public.extracted_sessions(journal_entry_id);

CREATE INDEX idx_nutrition_events_user_id ON public.nutrition_events(user_id);
CREATE INDEX idx_nutrition_events_session_id ON public.nutrition_events(session_id);
CREATE INDEX idx_nutrition_events_timing ON public.nutrition_events(timing_minutes_before);

CREATE INDEX idx_performance_outcomes_user_id ON public.performance_outcomes(user_id);
CREATE INDEX idx_performance_outcomes_session_id ON public.performance_outcomes(session_id);
CREATE INDEX idx_performance_outcomes_grade ON public.performance_outcomes(grade);
CREATE INDEX idx_performance_outcomes_outcome ON public.performance_outcomes(outcome);

CREATE INDEX idx_discovered_patterns_type ON public.discovered_patterns(pattern_type);
CREATE INDEX idx_discovered_patterns_users ON public.discovered_patterns USING GIN(user_ids);
CREATE INDEX idx_discovered_patterns_public ON public.discovered_patterns(is_public) WHERE is_public;

CREATE INDEX idx_correlation_cache_factors ON public.correlation_cache(factor_a, factor_b);
CREATE INDEX idx_correlation_cache_user ON public.correlation_cache(user_id);

-- GIN indexes for JSONB queries
CREATE INDEX idx_extracted_data_gin ON public.extracted_sessions USING GIN(extracted_data);
CREATE INDEX idx_pattern_data_gin ON public.discovered_patterns USING GIN(pattern_data);

-- Vector similarity index for user matching
CREATE INDEX idx_user_embedding ON public.users USING ivfflat (profile_embedding vector_cosine_ops);

-- Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extracted_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can only see their own data
CREATE POLICY "Users can view own profile" ON public.users
    FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can view own journal entries" ON public.journal_entries
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own sessions" ON public.extracted_sessions
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own nutrition" ON public.nutrition_events
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own training" ON public.training_activities
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own performance" ON public.performance_outcomes
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own recommendations" ON public.recommendations
    FOR ALL USING (auth.uid() = user_id);

-- Patterns are viewable based on sharing settings
CREATE POLICY "View public patterns" ON public.discovered_patterns
    FOR SELECT USING (
        is_public = true
        OR auth.uid() = ANY(user_ids)
    );

-- Correlation cache is viewable if global or own
CREATE POLICY "View correlations" ON public.correlation_cache
    FOR SELECT USING (
        user_id IS NULL
        OR auth.uid() = user_id
    );

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_extracted_sessions_updated_at BEFORE UPDATE ON public.extracted_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to get similar climbers
CREATE OR REPLACE FUNCTION get_similar_climbers(user_id_input UUID, limit_count INTEGER DEFAULT 10)
RETURNS TABLE(
    similar_user_id UUID,
    similarity_score FLOAT,
    shared_characteristics JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        u2.id as similar_user_id,
        1 - (u1.profile_embedding <=> u2.profile_embedding) as similarity_score,
        jsonb_build_object(
            'climbing_years_diff',
            ABS((u1.climbing_profile->>'years_climbing')::INT - (u2.climbing_profile->>'years_climbing')::INT),
            'similar_goals',
            u1.climbing_profile->'goals' ?| ARRAY(SELECT jsonb_array_elements_text(u2.climbing_profile->'goals'))
        ) as shared_characteristics
    FROM public.users u1
    CROSS JOIN public.users u2
    WHERE u1.id = user_id_input
        AND u2.id != user_id_input
        AND u2.data_sharing_level IN ('anonymous', 'public')
        AND u1.profile_embedding IS NOT NULL
        AND u2.profile_embedding IS NOT NULL
    ORDER BY similarity_score DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;