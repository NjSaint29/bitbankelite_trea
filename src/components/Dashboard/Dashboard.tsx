import React, { useState } from 'react';
import { WelcomeSection } from './WelcomeSection';
import { DashboardStats } from './DashboardStats';
import { QuickActions } from './QuickActions';
import { RecentTransactions } from './RecentTransactions';
import { VIPPlans } from '../VIP/VIPPlans';
import { WithdrawModal } from '../Modals/WithdrawModal';
import { TransferModal } from '../Modals/TransferModal';
import { DepositModal } from '../Modals/DepositModal';
import { useAuth } from '../../contexts/AuthContext';

export function Dashboard() {
  const { profile } = useAuth();
  const [showVIPPlans, setShowVIPPlans] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);

  if (showVIPPlans) {
    return (
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => setShowVIPPlans(false)}
            className="text-yellow-400 hover:text-yellow-300 font-medium mb-4"
          >
            ← Back to Dashboard
          </button>
        </div>
        <VIPPlans />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <WelcomeSection />

      {profile?.withdraw_suspended && (
        <div className="mb-6 bg-red-900 border border-red-700 text-white px-4 py-3 rounded-lg shadow-md">
          <div className="flex items-center">
            <svg className="h-6 w-6 text-red-300 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="font-medium">Withdrawals are suspended due to 2 years of inactivity. Please contact support.</p>
          </div>
        </div>
      )}

      <DashboardStats />

      <QuickActions
        onDeposit={() => setShowDepositModal(true)}
        onWithdraw={() => setShowWithdrawModal(true)}
        onTransfer={() => setShowTransferModal(true)}
        onUpgrade={() => setShowVIPPlans(true)}
      />

      <RecentTransactions />

      {showDepositModal && (
        <DepositModal onClose={() => setShowDepositModal(false)} />
      )}

      {showWithdrawModal && (
        <WithdrawModal onClose={() => setShowWithdrawModal(false)} />
      )}

      {showTransferModal && (
        <TransferModal onClose={() => setShowTransferModal(false)} />
      )}
    </div>
  );
}