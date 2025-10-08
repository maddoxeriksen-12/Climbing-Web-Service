// Supabase Edge Function for processing climbing journal entries
// Deploy with: supabase functions deploy process-journal

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface JournalRequest {
  userId: string
  journalText: string
  sessionDate?: string
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId, journalText, sessionDate } = await req.json() as JournalRequest

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Validate user exists
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, climbing_profile')
      .eq('id', userId)
      .single()

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Store journal entry
    const { data: entry, error: entryError } = await supabase
      .from('journal_entries')
      .insert({
        user_id: userId,
        raw_text: journalText,
        processed: false
      })
      .select()
      .single()

    if (entryError) {
      throw new Error(`Failed to store journal entry: ${entryError.message}`)
    }

    // Call LightRAG API for extraction (async, don't wait)
    const lightragUrl = Deno.env.get('LIGHTRAG_API_URL') || 'http://localhost:8000'

    fetch(`${lightragUrl}/journal/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('LIGHTRAG_API_KEY')}`
      },
      body: JSON.stringify({
        journalEntryId: entry.id,
        userId,
        journalText,
        userProfile: user.climbing_profile
      })
    }).catch(err => {
      console.error('Failed to call LightRAG API:', err)
      // Update entry with error
      supabase
        .from('journal_entries')
        .update({
          processing_error: `LightRAG API error: ${err.message}`
        })
        .eq('id', entry.id)
        .then(() => console.log('Updated entry with error'))
    })

    return new Response(
      JSON.stringify({
        success: true,
        journalEntryId: entry.id,
        message: 'Journal entry queued for processing'
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error processing request:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})