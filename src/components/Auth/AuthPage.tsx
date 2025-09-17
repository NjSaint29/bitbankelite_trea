import React, { useState } from 'react';
import { Bitcoin } from 'lucide-react';
import { SignInForm } from './SignInForm';
import { SignUpForm } from './SignUpForm';

export function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-6xl flex items-center justify-center">
        <div className="hidden lg:flex lg:w-1/2 items-center justify-center">
          <div className="text-center space-y-8">
            <div className="flex items-center justify-center">
              <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl">
                <Bitcoin className="w-12 h-12 text-black" />
              </div>
            </div>
            <div>
              <h1 className="text-5xl font-bold text-white mb-4">BitBankElite</h1>
              <p className="text-xl text-gray-300 mb-8">
                Professional Bitcoin Banking Platform
              </p>
              <div className="space-y-4 text-gray-400">
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span>Secure multi-tier VIP system</span>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span>Advanced withdrawal security</span>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span>Professional-grade platform</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-1/2 flex items-center justify-center">
          {isSignUp ? (
            <SignUpForm onSwitchToSignIn={() => setIsSignUp(false)} />
          ) : (
            <SignInForm onSwitchToSignUp={() => setIsSignUp(true)} />
          )}
        </div>
      </div>
    </div>
  );
}