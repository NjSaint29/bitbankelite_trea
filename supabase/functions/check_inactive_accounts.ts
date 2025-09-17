// Edge function to check for inactive accounts and suspend withdrawals
// This function should be scheduled to run daily

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create a Supabase client with the Auth context of the function
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Calculate the date 2 years ago
    const twoYearsAgo = new Date()
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2)
    const twoYearsAgoStr = twoYearsAgo.toISOString()

    // Find accounts that haven't been active for 2+ years and aren't already suspended
    const { data: inactiveAccounts, error: queryError } = await supabaseClient
      .from('profiles')
      .select('id, user_id, full_name, email')
      .lt('last_active', twoYearsAgoStr)
      .eq('withdraw_suspended', false)

    if (queryError) {
      throw queryError
    }

    // Update accounts to suspend withdrawals
    if (inactiveAccounts && inactiveAccounts.length > 0) {
      const { error: updateError } = await supabaseClient
        .from('profiles')
        .update({ withdraw_suspended: true })
        .in('id', inactiveAccounts.map(account => account.id))

      if (updateError) {
        throw updateError
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: `Suspended withdrawals for ${inactiveAccounts.length} inactive accounts`,
          accounts: inactiveAccounts,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'No inactive accounts found',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})