import React, { useState } from 'react';
import { X, Send, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { VIP_TIERS, formatBTC, supabase } from '../../lib/supabase';

interface TransferModalProps {
  onClose: () => void;
}

export function TransferModal({ onClose }: TransferModalProps) {
  const { user, profile } = useAuth();
  const [formData, setFormData] = useState({
    recipientEmail: '',
    amount: '',
    note: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!profile) return null;

  const vipTier = VIP_TIERS[profile.vip_level as keyof typeof VIP_TIERS];
  const maxTransfer = vipTier.transferDaily;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const amount = parseFloat(formData.amount);
    
    if (amount > maxTransfer) {
      setError(`Daily transfer limit is ${formatBTC(maxTransfer)}`);
      return;
    }

    if (amount > profile.balance_btc) {
      setError('Insufficient balance');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Find recipient
      const { data: recipient, error: recipientError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', formData.recipientEmail)
        .single();

      if (recipientError || !recipient) {
        setError('Recipient not found or not a VIP member');
        setLoading(false);
        return;
      }

      if (recipient.vip_level === 0) {
        setError('Can only transfer to VIP members');
        setLoading(false);
        return;
      }

      // Create transfer transaction
      const { error: txError } = await supabase
        .from('transactions')
        .insert([
          {
            user_id: user.id,
            type: 'transfer',
            amount: amount,
            recipient_id: recipient.user_id,
            description: formData.note || `Transfer to ${formData.recipientEmail}`,
          },
        ]);

      if (txError) throw txError;

      // Update balances (in production, this should be handled atomically by the backend)
      const { error: senderError } = await supabase
        .from('profiles')
        .update({ balance_btc: profile.balance_btc - amount })
        .eq('user_id', user.id);

      if (senderError) throw senderError;

      const { error: recipientError2 } = await supabase
        .from('profiles')
        .update({ balance_btc: recipient.balance_btc + amount })
        .eq('user_id', recipient.user_id);

      if (recipientError2) throw recipientError2;

      onClose();
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white">Transfer Bitcoin</h3>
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
              Recipient Email
            </label>
            <input
              type="email"
              name="recipientEmail"
              value={formData.recipientEmail}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter recipient's email"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Recipient must be a VIP member
            </p>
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
              max={Math.min(maxTransfer, profile.balance_btc)}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00000000"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Available: {formatBTC(profile.balance_btc)} | Daily limit: {formatBTC(maxTransfer)}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Note (Optional)
            </label>
            <textarea
              name="note"
              value={formData.note}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Add a note for this transfer"
            />
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <h5 className="font-semibold text-blue-400 mb-2">Transfer Details:</h5>
            <ul className="text-sm text-blue-300 space-y-1">
              <li>• Instant transfer between VIP accounts</li>
              <li>• No withdrawal secret required</li>
              <li>• Transaction cannot be reversed</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : (
              <div className="flex items-center justify-center space-x-2">
                <Send className="w-5 h-5" />
                <span>Send Transfer</span>
              </div>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}