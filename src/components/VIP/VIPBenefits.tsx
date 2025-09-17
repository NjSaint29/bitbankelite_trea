import React from 'react';
import { Shield, Zap, Clock, Headphones, TrendingUp, Crown } from 'lucide-react';

export function VIPBenefits() {
  const benefits = [
    {
      icon: Shield,
      title: 'Enhanced Security',
      description: 'Advanced security features and priority fraud protection',
      color: 'text-blue-400'
    },
    {
      icon: Zap,
      title: 'Instant Transfers',
      description: 'Lightning-fast transfers between VIP accounts',
      color: 'text-yellow-400'
    },
    {
      icon: Clock,
      title: '24/7 Priority Support',
      description: 'Dedicated support team available around the clock',
      color: 'text-green-400'
    },
    {
      icon: Headphones,
      title: 'Personal Account Manager',
      description: 'Dedicated relationship manager for VIP 4 & 5 members',
      color: 'text-purple-400'
    },
    {
      icon: TrendingUp,
      title: 'Advanced Analytics',
      description: 'Detailed transaction analytics and portfolio insights',
      color: 'text-orange-400'
    },
    {
      icon: Crown,
      title: 'Exclusive Features',
      description: 'Early access to new features and premium tools',
      color: 'text-pink-400'
    }
  ];

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-8 mb-12">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-white mb-4">VIP Member Benefits</h3>
        <p className="text-gray-400">Unlock premium features and exclusive benefits</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {benefits.map((benefit, index) => (
          <div key={index} className="flex items-start space-x-4 p-4 bg-gray-900/30 rounded-xl">
            <div className={`flex-shrink-0 ${benefit.color}`}>
              <benefit.icon className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white mb-1">{benefit.title}</h4>
              <p className="text-sm text-gray-400">{benefit.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}