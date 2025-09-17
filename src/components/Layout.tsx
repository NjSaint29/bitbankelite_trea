import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Bitcoin, Settings, Shield } from 'lucide-react';
import { VIP_TIERS } from '../lib/supabase';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { profile, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Header */}
      <header className="bg-black/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl">
                <Bitcoin className="w-6 h-6 text-black" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">BitBankElite</h1>
                <p className="text-xs text-gray-400">Professional Bitcoin Banking</p>
              </div>
            </div>

            {profile && (
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <p className="text-sm font-medium text-white">{profile.full_name}</p>
                  <div className="flex items-center space-x-2">
                    {profile.vip_level > 0 ? (
                      <div className="flex items-center space-x-1">
                        <Shield className="w-4 h-4 text-yellow-400" />
                        <span className="text-xs text-yellow-400 font-medium">
                          {VIP_TIERS[profile.vip_level as keyof typeof VIP_TIERS]?.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Free Tier</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-black/30 border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-400">
            <p className="text-sm">© 2025 BitBankElite. Professional Bitcoin Banking Platform.</p>
            <p className="text-xs mt-1">Secure • Regulated • Professional</p>
          </div>
        </div>
      </footer>
    </div>
  );
}