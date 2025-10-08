// Supabase Edge Function for getting personalized climbing recommendations
// Deploy with: supabase functions deploy get-recommendations

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RecommendationRequest {
  userId: string
  context?: 'pre-climb' | 'post-climb' | 'training' | 'nutrition' | 'general'
  specificQuery?: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId, context = 'general', specificQuery } = await req.json() as RecommendationRequest

    // Initialize Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get user profile and recent sessions
    const [userResult, sessionsResult, patternsResult] = await Promise.all([
      supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single(),

      supabase
        .from('extracted_sessions')
        .select(`
          *,
          performance_outcomes(*),
          nutrition_events(*),
          training_activities(*)
        `)
        .eq('user_id', userId)
        .order('session_date', { ascending: false })
        .limit(10),

      supabase
        .from('discovered_patterns')
        .select('*')
        .or(`user_ids.cs.{${userId}},is_public.eq.true`)
        .order('confidence', { ascending: false })
        .limit(20)
    ])

    if (userResult.error || !userResult.data) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const user = userResult.data
    const sessions = sessionsResult.data || []
    const patterns = patternsResult.data || []

    // Build recommendation context
    const recommendationContext = {
      userProfile: user.climbing_profile,
      biometrics: user.biometrics,
      recentPerformance: analyzeRecentPerformance(sessions),
      relevantPatterns: filterRelevantPatterns(patterns, context),
      currentContext: context,
      query: specificQuery
    }

    // Generate recommendations based on context
    const recommendations = await generateRecommendations(recommendationContext)

    // Store recommendations for tracking
    for (const rec of recommendations) {
      await supabase
        .from('recommendations')
        .insert({
          user_id: userId,
          recommendation_type: rec.type,
          recommendation_text: rec.text,
          context: { context, query: specificQuery },
          confidence: rec.confidence,
          supporting_patterns: rec.patternIds || []
        })
    }

    return new Response(
      JSON.stringify({
        recommendations,
        context: recommendationContext,
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error generating recommendations:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})

function analyzeRecentPerformance(sessions: any[]): any {
  if (sessions.length === 0) return { hasData: false }

  // Calculate recent metrics
  const recentGrades = sessions.flatMap(s =>
    s.performance_outcomes?.map((o: any) => o.grade) || []
  )

  const successRate = sessions.reduce((acc, s) => {
    const outcomes = s.performance_outcomes || []
    const successes = outcomes.filter((o: any) =>
      ['sent', 'flashed', 'redpoint'].includes(o.outcome)
    ).length
    return acc + (outcomes.length > 0 ? successes / outcomes.length : 0)
  }, 0) / sessions.length

  const commonFoods = sessions.flatMap(s =>
    s.nutrition_events?.map((n: any) => n.food_item) || []
  ).reduce((acc: any, food: string) => {
    acc[food] = (acc[food] || 0) + 1
    return acc
  }, {})

  return {
    hasData: true,
    sessionCount: sessions.length,
    recentGrades: [...new Set(recentGrades)],
    averageSuccessRate: successRate,
    commonNutrition: Object.entries(commonFoods)
      .sort((a: any, b: any) => b[1] - a[1])
      .slice(0, 5)
      .map(([food]) => food)
  }
}

function filterRelevantPatterns(patterns: any[], context: string): any[] {
  return patterns.filter(p => {
    switch (context) {
      case 'nutrition':
        return p.pattern_type === 'nutrition' || p.pattern_data?.category === 'food'
      case 'training':
        return p.pattern_type === 'training' || p.pattern_data?.category === 'exercise'
      case 'pre-climb':
        return p.pattern_data?.timing === 'before' || p.pattern_type === 'preparation'
      case 'post-climb':
        return p.pattern_data?.timing === 'after' || p.pattern_type === 'recovery'
      default:
        return true
    }
  })
}

async function generateRecommendations(context: any): Promise<any[]> {
  const recommendations = []

  // Context-specific recommendations
  switch (context.currentContext) {
    case 'pre-climb':
      recommendations.push(...generatePreClimbRecommendations(context))
      break
    case 'nutrition':
      recommendations.push(...generateNutritionRecommendations(context))
      break
    case 'training':
      recommendations.push(...generateTrainingRecommendations(context))
      break
    case 'post-climb':
      recommendations.push(...generateRecoveryRecommendations(context))
      break
    default:
      recommendations.push(...generateGeneralRecommendations(context))
  }

  // Add pattern-based recommendations
  for (const pattern of context.relevantPatterns.slice(0, 3)) {
    recommendations.push({
      type: 'pattern-based',
      text: `Based on your data: ${pattern.pattern_description}`,
      confidence: pattern.confidence,
      patternIds: [pattern.id]
    })
  }

  return recommendations.slice(0, 5) // Limit to 5 recommendations
}

function generatePreClimbRecommendations(context: any): any[] {
  const recs = []

  // Nutrition timing recommendation
  if (context.recentPerformance.commonNutrition?.length > 0) {
    recs.push({
      type: 'nutrition',
      text: `Consider having ${context.recentPerformance.commonNutrition[0]} 30-45 minutes before climbing, as you've had success with this in the past.`,
      confidence: 0.75
    })
  }

  // Warm-up recommendation
  recs.push({
    type: 'warmup',
    text: 'Start with easier grades (2-3 grades below your project) for at least 15 minutes to properly warm up.',
    confidence: 0.9
  })

  return recs
}

function generateNutritionRecommendations(context: any): any[] {
  const recs = []

  // Hydration reminder
  recs.push({
    type: 'hydration',
    text: 'Maintain hydration by drinking 500ml of water 1-2 hours before climbing and sipping regularly during your session.',
    confidence: 0.85
  })

  // Performance nutrition
  if (context.recentPerformance.averageSuccessRate < 0.5) {
    recs.push({
      type: 'nutrition',
      text: 'Your recent success rate suggests you might benefit from better pre-session nutrition. Try a balanced meal 2-3 hours before climbing.',
      confidence: 0.7
    })
  }

  return recs
}

function generateTrainingRecommendations(context: any): any[] {
  const recs = []

  // Progressive overload
  if (context.recentPerformance.recentGrades?.length > 0) {
    const maxGrade = context.recentPerformance.recentGrades.sort().pop()
    recs.push({
      type: 'training',
      text: `Focus on volume at ${maxGrade} to consolidate, then add one session per week working the next grade up.`,
      confidence: 0.8
    })
  }

  // Rest recommendation
  if (context.recentPerformance.sessionCount > 4) {
    recs.push({
      type: 'recovery',
      text: 'You\'ve had multiple sessions recently. Consider taking a rest day to allow for adaptation and prevent overtraining.',
      confidence: 0.85
    })
  }

  return recs
}

function generateRecoveryRecommendations(context: any): any[] {
  return [
    {
      type: 'recovery',
      text: 'Consume protein within 30 minutes post-climbing to optimize recovery. Aim for 20-30g of quality protein.',
      confidence: 0.9
    },
    {
      type: 'recovery',
      text: 'Perform 10-15 minutes of stretching focusing on forearms, shoulders, and hips to improve recovery.',
      confidence: 0.85
    }
  ]
}

function generateGeneralRecommendations(context: any): any[] {
  const recs = []

  // Goal-based recommendation
  const goals = context.userProfile?.goals
  if (goals && goals.length > 0) {
    recs.push({
      type: 'goal',
      text: `To reach your goal of ${goals[0]}, focus on consistent training 3-4 times per week with progressive difficulty.`,
      confidence: 0.75
    })
  }

  // Success rate improvement
  if (context.recentPerformance.averageSuccessRate < 0.7) {
    recs.push({
      type: 'technique',
      text: 'Your success rate suggests working on technique. Spend one session per week on easier grades focusing on perfect movement.',
      confidence: 0.8
    })
  }

  return recs
}