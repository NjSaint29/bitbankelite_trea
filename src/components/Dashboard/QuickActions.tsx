import React from 'react';
import { ArrowDown, ArrowUp, Send, CreditCard } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface QuickActionsProps {
  onDeposit: () => void;
  onWithdraw: () => void;
  onTransfer: () => void;
  onUpgrade: () => void;
}

export function QuickActions({ onDeposit, onWithdraw, onTransfer, onUpgrade }: QuickActionsProps) {
  const { profile } = useAuth();

  if (!profile) return null;

  const isFree = profile.vip_level === 0;

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 mb-8">
      <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>

      {isFree ? (
        <div className="text-center py-8">
          <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-white mb-2">Upgrade to VIP</h4>
          <p className="text-gray-400 mb-6">
            Your account is on the Free Tier. Upgrade to a VIP plan to unlock transactions.
          </p>
          <button
            onClick={onUpgrade}
            className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 transition-all"
          >
            View VIP Plans
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={onDeposit}
            className="flex items-center justify-center space-x-3 p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 hover:bg-green-500/20 transition-all group"
          >
            <ArrowDown className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Deposit</span>
          </button>

          <button
            onClick={onWithdraw}
            disabled={profile.withdraw_suspended}
            className="flex items-center justify-center space-x-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 hover:bg-red-500/20 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowUp className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Withdraw</span>
          </button>

          <button
            onClick={onTransfer}
            className="flex items-center justify-center space-x-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 hover:bg-blue-500/20 transition-all group"
          >
            <Send className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Transfer</span>
          </button>
        </div>
      )}

      {profile.withdraw_suspended && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm">
            ⚠️ Withdrawals are suspended due to 2 years of inactivity. Please contact support.
          </p>
        </div>
      )}
    </div>
  );
}