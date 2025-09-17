import React, { useState, useEffect } from 'react';
import { Edit, Shield, Ban, CheckCircle } from 'lucide-react';
import { supabase, Profile, VIP_TIERS, formatBTC } from '../../lib/supabase';

export function UserManagement() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<Profile | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching users:', error);
      } else {
        setUsers(data || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (userId: string, updates: Partial<Profile>) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', userId);

      if (error) {
        console.error('Error updating user:', error);
      } else {
        await fetchUsers();
        setEditingUser(null);
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-8">
      <h3 className="text-2xl font-bold text-white mb-6">User Management</h3>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-600">
              <th className="text-left py-3 px-4 text-gray-300">User</th>
              <th className="text-left py-3 px-4 text-gray-300">VIP Level</th>
              <th className="text-left py-3 px-4 text-gray-300">Balance</th>
              <th className="text-left py-3 px-4 text-gray-300">Status</th>
              <th className="text-left py-3 px-4 text-gray-300">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-gray-700/50 hover:bg-gray-700/20">
                <td className="py-4 px-4">
                  <div>
                    <p className="font-medium text-white">{user.full_name}</p>
                    <p className="text-sm text-gray-400">{user.email}</p>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    {user.vip_level > 0 ? (
                      <>
                        <Shield className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-400 font-medium">
                          {VIP_TIERS[user.vip_level as keyof typeof VIP_TIERS]?.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-gray-400">Free</span>
                    )}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className="text-white font-mono">{formatBTC(user.balance_btc)}</span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center space-x-2">
                    {user.withdraw_suspended ? (
                      <Ban className="w-4 h-4 text-red-400" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    )}
                    <span className={user.withdraw_suspended ? 'text-red-400' : 'text-green-400'}>
                      {user.withdraw_suspended ? 'Suspended' : 'Active'}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => setEditingUser(user)}
                    className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full border border-gray-700">
            <h4 className="text-xl font-bold text-white mb-6">Edit User</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  VIP Level
                </label>
                <select
                  value={editingUser.vip_level}
                  onChange={(e) => setEditingUser({ ...editingUser, vip_level: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white"
                >
                  {Object.entries(VIP_TIERS).map(([level, tier]) => (
                    <option key={level} value={level}>
                      {tier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Balance (BTC)
                </label>
                <input
                  type="number"
                  step="0.00000001"
                  value={editingUser.balance_btc}
                  onChange={(e) => setEditingUser({ ...editingUser, balance_btc: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-600 rounded-lg text-white"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={editingUser.withdraw_suspended}
                  onChange={(e) => setEditingUser({ ...editingUser, withdraw_suspended: e.target.checked })}
                  className="rounded border-gray-600"
                />
                <label className="text-sm text-gray-300">Suspend withdrawals</label>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  onClick={() => handleUpdateUser(editingUser.user_id, {
                    vip_level: editingUser.vip_level,
                    balance_btc: editingUser.balance_btc,
                    withdraw_suspended: editingUser.withdraw_suspended,
                  })}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-400 hover:to-green-500 transition-all"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-3 px-4 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-500 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}