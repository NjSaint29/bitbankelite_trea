import React from 'react';
import { X, Copy, QrCode } from 'lucide-react';

interface DepositModalProps {
  onClose: () => void;
}

export function DepositModal({ onClose }: DepositModalProps) {
  const depositAddress = '1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white">Deposit Bitcoin</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-white mb-4">Your Deposit Address</h4>
            
            <div className="bg-white p-4 rounded-lg mb-4 flex items-center justify-center">
              <QrCode className="w-32 h-32 text-black" />
            </div>

            <div className="bg-gray-900/50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <code className="text-green-400 font-mono text-sm break-all flex-1 mr-3">
                  {depositAddress}
                </code>
                <button
                  onClick={() => copyToClipboard(depositAddress)}
                  className="text-gray-400 hover:text-white transition-colors flex-shrink-0"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <h5 className="font-semibold text-yellow-400 mb-2">Important Notes:</h5>
            <ul className="text-sm text-yellow-300 space-y-1">
              <li>• Only send Bitcoin (BTC) to this address</li>
              <li>• Minimum deposit: 0.0001 BTC</li>
              <li>• Deposits are credited after 3 confirmations</li>
              <li>• This address is unique to your account</li>
            </ul>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}