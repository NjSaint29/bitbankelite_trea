// Edge function to process VIP subscription requests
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
    const { requestId, approved, adminId } = await req.json()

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

    // Get the VIP request details
    const { data: vipRequest, error: requestError } = await supabaseClient
      .from('vip_requests')
      .select('*')
      .eq('id', requestId)
      .single()

    if (requestError) {
      throw requestError
    }

    if (!vipRequest) {
      throw new Error('VIP request not found')
    }

    // Update the request status
    const { error: updateError } = await supabaseClient
      .from('vip_requests')
      .update({
        status: approved ? 'approved' : 'rejected',
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId)

    if (updateError) {
      throw updateError
    }

    // If approved, update the user's VIP level
    if (approved) {
      const { error: profileError } = await supabaseClient
        .from('profiles')
        .update({
          vip_level: vipRequest.chosen_level,
        })
        .eq('user_id', vipRequest.user_id)

      if (profileError) {
        throw profileError
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: approved ? 'VIP request approved' : 'VIP request rejected',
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