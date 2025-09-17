import React, { useState } from 'react';
import { Check, Star, Crown } from 'lucide-react';
import { VIP_TIERS, formatUSD } from '../../lib/supabase';
import { VIPBenefits } from './VIPBenefits';
import { VIPSubscribeModal } from './VIPSubscribeModal';

export function VIPPlans() {
  const [selectedTier, setSelectedTier] = useState<number | null>(null);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);

  const handleSelectTier = (tier: number) => {
    setSelectedTier(tier);
    setShowSubscribeModal(true);
  };

  const getTierIcon = (level: number) => {
    if (level >= 4) return <Crown className="w-6 h-6" />;
    if (level >= 2) return <Star className="w-6 h-6" />;
    return <Check className="w-6 h-6" />;
  };

  const getTierGradient = (level: number) => {
    switch (level) {
      case 1:
        return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30';
      case 2:
        return 'from-purple-500/20 to-pink-500/20 border-purple-500/30';
      case 3:
        return 'from-orange-500/20 to-red-500/20 border-orange-500/30';
      case 4:
        return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30';
      case 5:
        return 'from-gradient-to-br from-purple-500/20 via-pink-500/20 to-red-500/20 border-purple-500/30';
      default:
        return 'from-gray-500/20 to-gray-600/20 border-gray-500/30';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">VIP Membership Plans</h1>
        <p className="text-xl text-gray-300 mb-8">
          Unlock premium features and higher transaction limits
        </p>
      </div>

      <VIPBenefits />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Object.entries(VIP_TIERS).map(([level, tier]) => {
          const levelNum = parseInt(level);
          if (levelNum === 0) return null;

          const isPopular = levelNum === 3;

          return (
            <div
              key={level}
              className={`relative bg-gradient-to-br ${getTierGradient(
                levelNum
              )} backdrop-blur-sm border rounded-2xl p-8 hover:scale-105 transition-all duration-300 ${
                isPopular ? 'ring-2 ring-yellow-500' : ''
              }`}
            >
              {isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-black px-4 py-2 rounded-full text-sm font-bold">
                    MOST POPULAR
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <div className="flex justify-center text-yellow-400 mb-4">
                  {getTierIcon(levelNum)}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{tier.name}</h3>
                <div className="text-4xl font-bold text-white mb-2">
                  {formatUSD(tier.price)}
                </div>
                <p className="text-gray-400">One-time payment</p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-gray-300">
                    Deposit up to {tier.depositMax === Infinity ? 'Unlimited' : formatUSD(tier.depositMax)}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-gray-300">
                    Withdraw ${tier.withdrawDaily}/day
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-gray-300">
                    Transfer ${tier.transferDaily}/day
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-gray-300">24/7 Priority Support</span>
                </div>
                {levelNum >= 3 && (
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-300">Advanced Trading Tools</span>
                  </div>
                )}
                {levelNum >= 5 && (
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-300">Unlimited Deposits</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => handleSelectTier(levelNum)}
                className={`w-full py-3 px-4 rounded-lg font-semibold transition-all ${
                  isPopular
                    ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black hover:from-yellow-400 hover:to-orange-400'
                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                }`}
              >
                Subscribe Now
              </button>
            </div>
          );
        })}
      </div>

      {showSubscribeModal && selectedTier && (
        <VIPSubscribeModal
          tier={selectedTier}
          onClose={() => {
            setShowSubscribeModal(false);
            setSelectedTier(null);
          }}
        />
      )}
    </div>
  );
}