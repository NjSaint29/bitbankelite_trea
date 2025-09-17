import React, { useState } from 'react';
import { X, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { VIP_TIERS, formatBTC, supabase } from '../../lib/supabase';

interface WithdrawModalProps {
  onClose: () => void;
}

export function WithdrawModal({ onClose }: WithdrawModalProps) {
  const { user, profile } = useAuth();
  const [formData, setFormData] = useState({
    address: '',
    amount: '',
    withdrawSecret: '',
  });
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!profile) return null;

  const vipTier = VIP_TIERS[profile.vip_level as keyof typeof VIP_TIERS];
  const maxWithdraw = vipTier.withdrawDaily;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const amount = parseFloat(formData.amount);
    
    if (amount > maxWithdraw) {
      setError(`Daily withdrawal limit is ${formatBTC(maxWithdraw)}`);
      return;
    }

    if (amount > profile.balance_btc) {
      setError('Insufficient balance');
      return;
    }

    // Verify withdrawal secret (simplified - in production, use proper hashing)
    const hashedSecret = btoa(formData.withdrawSecret);
    if (hashedSecret !== profile.withdraw_secret) {
      setError('Invalid withdrawal secret');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Create withdrawal transaction
      const { error: txError } = await supabase
        .from('transactions')
        .insert([
          {
            user_id: user.id,
            type: 'withdraw',
            amount: amount,
            description: `Withdraw to ${formData.address.substring(0, 10)}...`,
          },
        ]);

      if (txError) throw txError;

      // Update balance (in production, this should be handled by the backend after approval)
      const { error: balanceError } = await supabase
        .from('profiles')
        .update({ balance_btc: profile.balance_btc - amount })
        .eq('user_id', user.id);

      if (balanceError) throw balanceError;

      onClose();
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white">Withdraw Bitcoin</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Bitcoin Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Enter Bitcoin address"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Amount (BTC)
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              step="0.00000001"
              max={Math.min(maxWithdraw, profile.balance_btc)}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="0.00000000"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Available: {formatBTC(profile.balance_btc)} | Daily limit: {formatBTC(maxWithdraw)}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Withdrawal Secret Key
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                name="withdrawSecret"
                value={formData.withdrawSecret}
                onChange={handleChange}
                className="w-full px-4 py-3 pr-12 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Enter your withdrawal secret"
                required
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
              >
                {showSecret ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              The secret key you created during registration
            </p>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <h5 className="font-semibold text-yellow-400 mb-2">Security Notice:</h5>
            <ul className="text-sm text-yellow-300 space-y-1">
              <li>• Double-check the Bitcoin address</li>
              <li>• Withdrawals cannot be reversed</li>
              <li>• Processing time: 24-48 hours</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading || profile.withdraw_suspended}
            className="w-full py-3 px-4 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg hover:from-red-400 hover:to-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Withdraw Bitcoin'}
          </button>
        </form>
      </div>
    </div>
  );
}