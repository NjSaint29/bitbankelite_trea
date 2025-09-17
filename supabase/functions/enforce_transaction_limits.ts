// Edge function to enforce transaction limits based on VIP levels
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// VIP tier configuration
const VIP_TIERS = {
  0: { name: 'Free', price: 0, depositMax: 0, withdrawDaily: 0, transferDaily: 0 },
  1: { name: 'VIP 1', price: 50, depositMax: 200, withdrawDaily: 20, transferDaily: 50 },
  2: { name: 'VIP 2', price: 100, depositMax: 500, withdrawDaily: 100, transferDaily: 200 },
  3: { name: 'VIP 3', price: 200, depositMax: 1000, withdrawDaily: 300, transferDaily: 500 },
  4: { name: 'VIP 4', price: 300, depositMax: 2000, withdrawDaily: 500, transferDaily: 800 },
  5: { name: 'VIP 5', price: 500, depositMax: Infinity, withdrawDaily: 1000, transferDaily: 2000 },
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId, transactionType, amount } = await req.json()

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

    // Get user profile to check VIP level
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('vip_level, withdraw_suspended')
      .eq('user_id', userId)
      .single()

    if (profileError) {
      throw profileError
    }

    if (!profile) {
      throw new Error('User profile not found')
    }

    const vipLevel = profile.vip_level
    const tierLimits = VIP_TIERS[vipLevel as keyof typeof VIP_TIERS]

    // Check if user is on free tier
    if (vipLevel === 0) {
      return new Response(
        JSON.stringify({
          allowed: false,
          message: 'Free tier accounts cannot perform transactions. Please upgrade to a VIP plan.',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // Check if withdrawals are suspended
    if (transactionType === 'withdraw' && profile.withdraw_suspended) {
      return new Response(
        JSON.stringify({
          allowed: false,
          message: 'Withdrawals are suspended due to 2 years of inactivity. Please contact support.',
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // Check transaction limits based on type
    let allowed = false
    let message = ''

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayISOString = today.toISOString()

    if (transactionType === 'deposit') {
      // Check deposit limit
      if (amount <= tierLimits.depositMax) {
        allowed = true
      } else {
        message = `Your VIP ${vipLevel} account has a maximum deposit limit of ${tierLimits.depositMax} BTC.`
      }
    } else if (transactionType === 'withdraw') {
      // Check daily withdrawal limit
      const { data: withdrawals, error: withdrawError } = await supabaseClient
        .from('transactions')
        .select('amount')
        .eq('user_id', userId)
        .eq('type', 'withdraw')
        .eq('status', 'approved')
        .gte('created_at', todayISOString)

      if (withdrawError) {
        throw withdrawError
      }

      const dailyWithdrawn = withdrawals?.reduce((sum, tx) => sum + tx.amount, 0) || 0
      
      if (dailyWithdrawn + amount <= tierLimits.withdrawDaily) {
        allowed = true
      } else {
        message = `You've reached your daily withdrawal limit of ${tierLimits.withdrawDaily} BTC for VIP ${vipLevel}.`
      }
    } else if (transactionType === 'transfer') {
      // Check daily transfer limit
      const { data: transfers, error: transferError } = await supabaseClient
        .from('transactions')
        .select('amount')
        .eq('user_id', userId)
        .eq('type', 'transfer')
        .eq('status', 'approved')
        .gte('created_at', todayISOString)

      if (transferError) {
        throw transferError
      }

      const dailyTransferred = transfers?.reduce((sum, tx) => sum + tx.amount, 0) || 0
      
      if (dailyTransferred + amount <= tierLimits.transferDaily) {
        allowed = true
      } else {
        message = `You've reached your daily transfer limit of ${tierLimits.transferDaily} BTC for VIP ${vipLevel}.`
      }
    }

    return new Response(
      JSON.stringify({
        allowed,
        message: allowed ? 'Transaction allowed' : message,
        limits: {
          depositMax: tierLimits.depositMax,
          withdrawDaily: tierLimits.withdrawDaily,
          transferDaily: tierLimits.transferDaily,
        },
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