import React, { useState } from 'react';
import { X, Upload, Copy, ExternalLink } from 'lucide-react';
import { supabase, VIP_TIERS, formatUSD } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface VIPSubscribeModalProps {
  tier: number;
  onClose: () => void;
}

export function VIPSubscribeModal({ tier, onClose }: VIPSubscribeModalProps) {
  const { user } = useAuth();
  const [txId, setTxId] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const tierData = VIP_TIERS[tier as keyof typeof VIP_TIERS];
  const btcWalletAddress = '1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2'; // Demo wallet address
  const btcAmount = (tierData.price / 45000).toFixed(8); // Assuming $45k per BTC

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !txId) return;

    setLoading(true);

    try {
      let screenshotUrl = '';

      // Upload screenshot if provided
      if (screenshot) {
        const fileExt = screenshot.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('vip-screenshots')
          .upload(fileName, screenshot);

        if (uploadError) {
          throw uploadError;
        }

        const { data } = supabase.storage
          .from('vip-screenshots')
          .getPublicUrl(fileName);

        screenshotUrl = data.publicUrl;
      }

      // Create VIP request
      const { error } = await supabase.from('vip_requests').insert([
        {
          user_id: user.id,
          chosen_level: tier,
          tx_id: txId,
          screenshot_url: screenshotUrl,
        },
      ]);

      if (error) {
        throw error;
      }

      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting VIP request:', error);
      alert('Error submitting request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full border border-gray-700">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <X className="w-8 h-8 text-white rotate-45" />
            </div>
            <h3 className="text-xl font-bold text-white mb-4">Request Submitted!</h3>
            <p className="text-gray-300 mb-6">
              Your VIP upgrade request has been submitted successfully. Our team will review your
              payment and upgrade your account within 24 hours.
            </p>
            <button
              onClick={onClose}
              className="w-full py-3 px-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 transition-all"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-2xl w-full border border-gray-700 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white">Subscribe to {tierData.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-white mb-4">Payment Instructions</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  1. Send exactly this amount to our Bitcoin wallet:
                </label>
                <div className="flex items-center space-x-2 bg-gray-900/50 p-3 rounded-lg">
                  <code className="text-yellow-400 font-mono text-lg flex-1">{btcAmount} BTC</code>
                  <button
                    onClick={() => copyToClipboard(btcAmount)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-gray-400 mt-1">
                  Equivalent to {formatUSD(tierData.price)} at current rate
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  2. Send to this Bitcoin address:
                </label>
                <div className="flex items-center space-x-2 bg-gray-900/50 p-3 rounded-lg">
                  <code className="text-yellow-400 font-mono flex-1 break-all">
                    {btcWalletAddress}
                  </code>
                  <button
                    onClick={() => copyToClipboard(btcWalletAddress)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                <p className="text-blue-400 text-sm">
                  <strong>Important:</strong> Make sure to send the exact amount from the same wallet
                  you'll use for verification. Double-check the address before sending.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                3. Enter Transaction ID
              </label>
              <input
                type="text"
                value={txId}
                onChange={(e) => setTxId(e.target.value)}
                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                placeholder="Paste your transaction ID here"
                required
              />
              <p className="text-sm text-gray-400 mt-1">
                You can find this in your wallet's transaction history
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                4. Upload Payment Screenshot (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-yellow-500 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="screenshot-upload"
                />
                <label
                  htmlFor="screenshot-upload"
                  className="cursor-pointer flex flex-col items-center space-y-2"
                >
                  <Upload className="w-8 h-8 text-gray-400" />
                  <span className="text-gray-400">
                    {screenshot ? screenshot.name : 'Click to upload screenshot'}
                  </span>
                </label>
              </div>
              <p className="text-sm text-gray-400 mt-1">
                Upload a screenshot of your transaction for faster verification
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !txId}
              className="w-full py-3 px-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-orange-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit for Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}