import React, { useState, useEffect } from 'react';
import { Users, CreditCard, Settings, BarChart3 } from 'lucide-react';
import { supabase, Profile, VipRequest, Transaction } from '../../lib/supabase';
import { AdminStats } from './AdminStats';
import { UserManagement } from './UserManagement';
import { VIPRequestReview } from './VIPRequestReview';
import { TransactionLogs } from './TransactionLogs';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    vipUsers: 0,
    pendingRequests: 0,
    totalTransactions: 0,
    totalBalance: 0,
    activeUsers: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data: profiles } = await supabase.from('profiles').select('vip_level');
      const { data: vipRequests } = await supabase.from('vip_requests').select('status');
      const { data: transactions } = await supabase.from('transactions').select('id');
      const { data: balances } = await supabase.from('profiles').select('balance_btc');

      setStats({
        totalUsers: profiles?.length || 0,
        vipUsers: profiles?.filter(p => p.vip_level > 0).length || 0,
        pendingRequests: vipRequests?.filter(r => r.status === 'pending').length || 0,
        totalTransactions: transactions?.length || 0,
        totalBalance: balances?.reduce((sum, p) => sum + p.balance_btc, 0) || 0,
        activeUsers: profiles?.length || 0, // Simplified for demo
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'users', name: 'User Management', icon: Users },
    { id: 'vip-requests', name: 'VIP Requests', icon: CreditCard },
    { id: 'transactions', name: 'Transaction Logs', icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Manage BitBankElite platform</p>
      </div>

      <AdminStats stats={stats} />

      {/* Navigation Tabs */}
      <div className="bg-gray-800/50 rounded-xl border border-gray-700 mb-8">
        <nav className="flex space-x-1 p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-yellow-500 text-black'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-8">
            <h3 className="text-2xl font-bold text-white mb-6">Platform Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-white">User Statistics</h4>
                <div className="bg-gray-900/50 p-4 rounded-lg">
                  <p className="text-gray-300">Free Users: {stats.totalUsers - stats.vipUsers}</p>
                  <p className="text-gray-300">VIP Users: {stats.vipUsers}</p>
                  <p className="text-gray-300">Conversion Rate: {((stats.vipUsers / stats.totalUsers) * 100 || 0).toFixed(1)}%</p>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-white">Platform Activity</h4>
                <div className="bg-gray-900/50 p-4 rounded-lg">
                  <p className="text-gray-300">Pending VIP Requests: {stats.pendingRequests}</p>
                  <p className="text-gray-300">Total Transactions: {stats.totalTransactions}</p>
                  <p className="text-gray-300">Average Transactions per User: {(stats.totalTransactions / stats.totalUsers || 0).toFixed(1)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && <UserManagement />}
        {activeTab === 'vip-requests' && <VIPRequestReview />}
        {activeTab === 'transactions' && <TransactionLogs />}
      </div>
    </div>
  );
}