"""
Climbing-specific prompts for LightRAG entity extraction and analysis.
These prompts are designed to extract structured data from free-form climbing journal entries.
"""

CLIMBING_ENTITY_EXTRACTION_PROMPT = """
You are analyzing a climbing journal entry to extract structured information about climbing performance, nutrition, training, and other relevant factors.

Extract entities and relationships following this format:

ENTITIES:
entity{tuple_delimiter}<entity_name>{tuple_delimiter}<entity_type>{tuple_delimiter}<entity_description>

Entity Types to identify:
- CLIMBER: The person climbing (usually the journal author)
- GRADE: Climbing difficulty ratings (V0-V17, 5.x, French grades)
- FOOD: Specific foods, drinks, or supplements consumed
- TRAINING: Training activities (hangboard, campus board, weights, cardio, yoga, etc.)
- CONDITION: Physical or mental states (tired, energized, focused, stressed, injured, etc.)
- LOCATION: Climbing gym, crag, or area
- TECHNIQUE: Specific climbing techniques or moves mentioned
- EQUIPMENT: Gear or equipment used
- WEATHER: Environmental conditions

RELATIONSHIPS:
relationship{tuple_delimiter}<source_entity>{tuple_delimiter}<target_entity>{tuple_delimiter}<relationship_type>{tuple_delimiter}<relationship_description>{tuple_delimiter}<temporal_info>

Relationship Types to identify:
- CONSUMED_BEFORE: Food/drink consumed before climbing
- PERFORMED_TRAINING: Training done relative to climbing session
- CLIMBED_GRADE: Climber attempted or completed a grade
- FELT_CONDITION: Climber experienced a physical/mental state
- USED_TECHNIQUE: Climber employed specific technique
- RESULTED_IN: One factor led to an outcome
- CORRELATED_WITH: Two factors appeared together
- LOCATION_OF: Where climbing occurred

Additional Extraction Rules:
1. Include timing information when available (e.g., "30 minutes before", "day after")
2. Extract outcome information (sent, fell, flashed, redpoint, etc.)
3. Note confidence levels for uncertain extractions
4. Preserve grade notation exactly as written
5. Identify causal relationships the climber mentions
6. Extract both positive and negative factors

{tuple_delimiter} is: ||

Example extraction from "Had a protein shake 30 mins before the session. Felt really strong today and sent my first V5!":

entity||protein_shake||FOOD||Protein shake consumed before climbing session
entity||V5||GRADE||Boulder problem grade successfully completed
entity||strong||CONDITION||Positive physical state during climbing
entity||climber||CLIMBER||The journal entry author
relationship||climber||protein_shake||CONSUMED_BEFORE||Had protein shake before climbing||30 minutes before
relationship||climber||V5||CLIMBED_GRADE||Successfully sent first V5||sent
relationship||climber||strong||FELT_CONDITION||Felt strong during session||during session
relationship||protein_shake||strong||CORRELATED_WITH||Protein consumption may have contributed to feeling strong||30 minutes gap
"""

CLIMBING_PERFORMANCE_ANALYSIS_PROMPT = """
Analyze the climbing performance data to identify patterns and correlations. Focus on:

1. NUTRITION TIMING PATTERNS
   - What foods/drinks appear before successful sends?
   - Optimal timing windows for different nutrients
   - Hydration patterns and performance

2. TRAINING CORRELATIONS
   - Which training activities correlate with grade progression?
   - Rest and recovery patterns
   - Training load vs performance outcomes

3. CONDITION FACTORS
   - Physical states that predict success/failure
   - Mental states and their impact
   - Fatigue and recovery indicators

4. ENVIRONMENTAL INFLUENCES
   - Time of day effects
   - Weather/temperature impacts
   - Location-specific performance

5. TECHNIQUE PATTERNS
   - Techniques that work for specific grades
   - Common failure points and solutions
   - Style preferences and success rates

For each pattern found, provide:
- Pattern description
- Strength of correlation (weak/moderate/strong)
- Sample size
- Confidence level
- Recommended actions
"""

CLIMBING_JOURNAL_GUIDELINES_PROMPT = """
Write about your climbing session naturally. Here are some helpful topics to consider:

📝 Session Overview
• How did the session go overall?
• What was your main focus or goal?

🧗 Climbing Performance
• What grades did you climb or attempt?
• Any notable sends, falls, or breakthroughs?
• How many attempts on projects?

🍽️ Nutrition & Hydration
• What did you eat before climbing?
• How was your hydration?
• Any supplements or special foods?

💪 Physical State
• How did your body feel? (energy, fatigue, soreness)
• Any tweaks, injuries, or physical limitations?
• How was your recovery from previous sessions?

🧠 Mental State
• How was your focus and confidence?
• Any fear, anxiety, or mental breakthroughs?
• Flow state or mental struggles?

🏋️ Recent Training
• What training have you done recently?
• Rest days taken?
• Cross-training activities?

🌤️ Conditions
• Time of day and location
• Weather or gym conditions
• Climbing partners or solo?

💡 Insights
• What contributed to success or struggle?
• Any technique discoveries?
• Lessons learned?

Remember: Write naturally! Share what feels important to you. The more detail you provide, the better the AI can identify patterns in your climbing.
"""

CLIMBING_RECOMMENDATION_PROMPT = """
Based on the user's climbing profile, recent performance, and discovered patterns, provide personalized recommendations.

User Context:
{user_profile}

Recent Sessions:
{recent_sessions}

Discovered Patterns:
{patterns}

Current Query:
{query}

Provide recommendations that are:
1. SPECIFIC and actionable
2. Based on evidence from the data
3. Appropriate for the climber's level
4. Include confidence levels
5. Reference similar climbers' successes when relevant

Format:
## Recommendation
[Clear, specific advice]

### Evidence
[Data points supporting this recommendation]

### Confidence: [Low/Medium/High]

### Next Steps
[Concrete actions to implement]
"""

CLIMBING_ENTITY_MAPPING = {
    # Grade mappings for standardization
    "bouldering": {
        "v_scale": ["V0", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10",
                   "V11", "V12", "V13", "V14", "V15", "V16", "V17"],
        "font_scale": ["3", "4", "4+", "5", "5+", "6A", "6A+", "6B", "6B+", "6C", "6C+",
                      "7A", "7A+", "7B", "7B+", "7C", "7C+", "8A", "8A+", "8B", "8B+",
                      "8C", "8C+", "9A"]
    },
    "sport": {
        "yds": ["5.0", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.9",
               "5.10a", "5.10b", "5.10c", "5.10d", "5.11a", "5.11b", "5.11c", "5.11d",
               "5.12a", "5.12b", "5.12c", "5.12d", "5.13a", "5.13b", "5.13c", "5.13d",
               "5.14a", "5.14b", "5.14c", "5.14d", "5.15a", "5.15b", "5.15c", "5.15d"],
        "french": ["1", "2", "3", "4a", "4b", "4c", "5a", "5b", "5c", "6a", "6a+", "6b",
                  "6b+", "6c", "6c+", "7a", "7a+", "7b", "7b+", "7c", "7c+", "8a", "8a+",
                  "8b", "8b+", "8c", "8c+", "9a", "9a+", "9b", "9b+", "9c"]
    },

    # Training activity types
    "training_activities": [
        "hangboard", "campus_board", "moonboard", "kilterboard", "tension_board",
        "fingerboard", "system_board", "spray_wall", "weights", "pull_ups", "core",
        "cardio", "running", "cycling", "yoga", "stretching", "antagonist", "rice_bucket"
    ],

    # Outcome types
    "outcomes": [
        "sent", "flashed", "onsight", "redpoint", "fell", "hang_dog", "working",
        "projected", "struggled", "cruised", "battled", "pumped_off", "timed_out"
    ],

    # Common foods/supplements
    "nutrition": {
        "pre_workout": ["coffee", "caffeine", "pre-workout", "energy_drink", "matcha"],
        "protein": ["protein_shake", "protein_bar", "eggs", "chicken", "greek_yogurt"],
        "carbs": ["banana", "oatmeal", "rice", "pasta", "bread", "energy_bar"],
        "hydration": ["water", "electrolytes", "sports_drink", "coconut_water"],
        "supplements": ["creatine", "beta_alanine", "bcaa", "magnesium", "vitamin_d"]
    },

    # Physical/mental conditions
    "conditions": {
        "positive": ["strong", "fresh", "energized", "focused", "confident", "psyched",
                    "recovered", "light", "powerful", "flexible"],
        "negative": ["tired", "fatigued", "sore", "pumped", "weak", "heavy", "stiff",
                    "injured", "tweaked", "stressed", "anxious", "scared", "nervous"],
        "neutral": ["warmed_up", "cold", "hot", "humid", "dry", "crowded", "quiet"]
    }
}

def get_extraction_prompt_with_context(user_profile: dict, recent_sessions: list) -> str:
    """
    Generate an extraction prompt with user-specific context for better accuracy.

    Args:
        user_profile: User's climbing profile and biometrics
        recent_sessions: List of recent climbing sessions for context

    Returns:
        Customized extraction prompt
    """
    context = f"""
    User Profile:
    - Climbing level: {user_profile.get('max_boulder', 'unknown')} / {user_profile.get('max_sport', 'unknown')}
    - Years climbing: {user_profile.get('years_climbing', 'unknown')}
    - Primary style: {user_profile.get('primary_style', 'unknown')}

    Recent climbing context (for reference):
    """

    for session in recent_sessions[-3:]:  # Last 3 sessions for context
        context += f"- {session.get('date')}: Climbed {session.get('grades', [])}\n"

    return CLIMBING_ENTITY_EXTRACTION_PROMPT + "\n\nUser Context:\n" + context

def get_recommendation_prompt_with_data(
    user_profile: dict,
    recent_sessions: list,
    patterns: list,
    query: str
) -> str:
    """
    Generate a recommendation prompt with all relevant user data.

    Args:
        user_profile: User's profile data
        recent_sessions: Recent climbing sessions
        patterns: Discovered patterns relevant to user
        query: User's specific question or context

    Returns:
        Customized recommendation prompt
    """
    return CLIMBING_RECOMMENDATION_PROMPT.format(
        user_profile=user_profile,
        recent_sessions=recent_sessions,
        patterns=patterns,
        query=query
    )