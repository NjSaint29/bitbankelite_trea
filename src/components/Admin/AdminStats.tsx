import React from 'react';
import { Users, CreditCard, DollarSign, Activity } from 'lucide-react';

interface AdminStatsProps {
  stats: {
    totalUsers: number;
    vipUsers: number;
    pendingRequests: number;
    totalTransactions: number;
    totalBalance: number;
    activeUsers: number;
  };
}

export function AdminStats({ stats }: AdminStatsProps) {
  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'from-blue-500/10 to-blue-600/10 border-blue-500/20',
      iconColor: 'text-blue-400'
    },
    {
      title: 'VIP Members',
      value: stats.vipUsers,
      icon: CreditCard,
      color: 'from-yellow-500/10 to-yellow-600/10 border-yellow-500/20',
      iconColor: 'text-yellow-400'
    },
    {
      title: 'Pending Requests',
      value: stats.pendingRequests,
      icon: Activity,
      color: 'from-orange-500/10 to-orange-600/10 border-orange-500/20',
      iconColor: 'text-orange-400'
    },
    {
      title: 'Total Transactions',
      value: stats.totalTransactions,
      icon: DollarSign,
      color: 'from-green-500/10 to-green-600/10 border-green-500/20',
      iconColor: 'text-green-400'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((card, index) => (
        <div key={index} className={`bg-gradient-to-br ${card.color} rounded-xl p-6`}>
          <div className="flex items-center justify-between">
            <card.icon className={`w-8 h-8 ${card.iconColor}`} />
            <span className="text-2xl font-bold text-white">{card.value}</span>
          </div>
          <h3 className="text-gray-300 font-medium mt-2">{card.title}</h3>
        </div>
      ))}
    </div>
  );
}