import React from 'react';
import { Bitcoin, TrendingUp, Shield, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { formatBTC, VIP_TIERS } from '../../lib/supabase';

export function DashboardStats() {
  const { profile } = useAuth();

  if (!profile) return null;

  const vipTier = VIP_TIERS[profile.vip_level as keyof typeof VIP_TIERS];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <Bitcoin className="w-8 h-8 text-yellow-400" />
          <span className="text-2xl font-bold text-white">{formatBTC(profile.balance_btc)}</span>
        </div>
        <h3 className="text-gray-300 font-medium">Bitcoin Balance</h3>
        <p className="text-sm text-gray-400">Current holdings</p>
      </div>

      <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <Shield className="w-8 h-8 text-blue-400" />
          <span className="text-2xl font-bold text-white">{vipTier.name}</span>
        </div>
        <h3 className="text-gray-300 font-medium">Account Tier</h3>
        <p className="text-sm text-gray-400">
          {profile.vip_level === 0 ? 'Upgrade to unlock features' : 'Premium access'}
        </p>
      </div>

      <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <TrendingUp className="w-8 h-8 text-green-400" />
          <span className="text-2xl font-bold text-white">
            {vipTier.withdrawDaily === Infinity ? '∞' : formatBTC(vipTier.withdrawDaily)}
          </span>
        </div>
        <h3 className="text-gray-300 font-medium">Daily Withdraw Limit</h3>
        <p className="text-sm text-gray-400">Available today</p>
      </div>

      <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <Clock className="w-8 h-8 text-purple-400" />
          <span className="text-lg font-bold text-white">Active</span>
        </div>
        <h3 className="text-gray-300 font-medium">Account Status</h3>
        <p className="text-sm text-gray-400">
          {profile.withdraw_suspended ? 'Withdrawals suspended' : 'All systems operational'}
        </p>
      </div>
    </div>
  );
}