import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Sparkles, TrendingUp } from 'lucide-react';

export function WelcomeSection() {
  const { profile } = useAuth();

  if (!profile) return null;

  const isVIP = profile.vip_level > 0;

  return (
    <div className="bg-gradient-to-r from-yellow-500/10 via-orange-500/10 to-red-500/10 border border-yellow-500/20 rounded-2xl p-8 mb-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <h2 className="text-2xl font-bold text-white">
              Welcome back, {profile.full_name.split(' ')[0]}!
            </h2>
            {isVIP && <Sparkles className="w-6 h-6 text-yellow-400" />}
          </div>
          <p className="text-gray-300 mb-4">
            {isVIP 
              ? `You're on ${profile.vip_level === 5 ? 'our highest' : 'a premium'} tier with full access to all features.`
              : 'Upgrade to VIP to unlock Bitcoin transactions and premium features.'
            }
          </p>
          {!isVIP && (
            <div className="flex items-center space-x-2 text-yellow-400">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">Ready to upgrade? View our VIP plans below.</span>
            </div>
          )}
        </div>
        <div className="hidden md:block">
          <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
            <span className="text-3xl">₿</span>
          </div>
        </div>
      </div>
    </div>
  );
}