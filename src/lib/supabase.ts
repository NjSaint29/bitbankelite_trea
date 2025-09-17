import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  vip_level: number;
  withdraw_secret: string;
  balance_btc: number;
  withdraw_suspended: boolean;
  last_active: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'deposit' | 'withdraw' | 'transfer';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  recipient_id?: string;
  description?: string;
  created_at: string;
}

export interface VipRequest {
  id: string;
  user_id: string;
  chosen_level: number;
  tx_id: string;
  screenshot_url?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  created_at: string;
  reviewed_at?: string;
}

// VIP tier configuration
export const VIP_TIERS = {
  0: { name: 'Free', price: 0, depositMax: 0, withdrawDaily: 0, transferDaily: 0 },
  1: { name: 'VIP 1', price: 50, depositMax: 200, withdrawDaily: 20, transferDaily: 50 },
  2: { name: 'VIP 2', price: 100, depositMax: 500, withdrawDaily: 100, transferDaily: 200 },
  3: { name: 'VIP 3', price: 200, depositMax: 1000, withdrawDaily: 300, transferDaily: 500 },
  4: { name: 'VIP 4', price: 300, depositMax: 2000, withdrawDaily: 500, transferDaily: 800 },
  5: { name: 'VIP 5', price: 500, depositMax: Infinity, withdrawDaily: 1000, transferDaily: 2000 },
};

// Utility functions
export const formatBTC = (amount: number) => {
  return amount.toFixed(8) + ' BTC';
};

export const formatUSD = (amount: number) => {
  return '$' + amount.toLocaleString();
};

// Admin check function
export const isAdmin = (email: string) => {
  return email === 'admin@bitbankelite.com';
};