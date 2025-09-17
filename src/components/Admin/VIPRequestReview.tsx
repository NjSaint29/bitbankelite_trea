import React, { useState, useEffect } from 'react';
import { Check, X, ExternalLink, Eye } from 'lucide-react';
import { supabase, VipRequest, VIP_TIERS, formatUSD } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface VipRequestWithProfile extends VipRequest {
  profiles?: {
    full_name: string;
    email: string;
  };
}

export function VIPRequestReview() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<VipRequestWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('vip_requests')
        .select(`
          *,
          profiles:user_id (
            full_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching VIP requests:', error);
      } else {
        setRequests(data as VipRequestWithProfile[] || []);
      }
    } catch (error) {
      console.error('Error fetching VIP requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    if (!user) return;
    
    setProcessing(requestId);
    try {
      const { error } = await supabase.rpc('approve_vip_request', {
        request_id: requestId,
        admin_id: user.id,
      });

      if (error) {
        console.error('Error approving request:', error);
        alert('Error approving request');
      } else {
        await fetchRequests();
      }
    } catch (error) {
      console.error('Error approving request:', error);
      alert('Error approving request');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!user) return;
    
    setProcessing(requestId);
    try {
      const { error } = await supabase.rpc('reject_vip_request', {
        request_id: requestId,
        admin_id: user.id,
      });

      if (error) {
        console.error('Error rejecting request:', error);
        alert('Error rejecting request');
      } else {
        await fetchRequests();
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Error rejecting request');
    } finally {
      setProcessing(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-green-400 bg-green-500/10';
      case 'pending':
        return 'text-yellow-400 bg-yellow-500/10';
      case 'rejected':
        return 'text-red-400 bg-red-500/10';
      default:
        return 'text-gray-400 bg-gray-500/10';
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-8">
      <h3 className="text-2xl font-bold text-white mb-6">VIP Request Review</h3>

      {requests.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-400">No VIP requests found</p>
        </div>
      ) : (
        <div className="space-y-6">
          {requests.map((request) => (
            <div
              key={request.id}
              className="bg-gray-900/50 border border-gray-700 rounded-xl p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-semibold text-white">
                      {request.profiles?.full_name}
                    </h4>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </span>
                  </div>
                  <p className="text-gray-400 mb-1">{request.profiles?.email}</p>
                  <p className="text-sm text-gray-500">
                    Submitted {new Date(request.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">
                    {VIP_TIERS[request.chosen_level as keyof typeof VIP_TIERS]?.name}
                  </p>
                  <p className="text-lg text-yellow-400">
                    {formatUSD(VIP_TIERS[request.chosen_level as keyof typeof VIP_TIERS]?.price || 0)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Transaction ID
                  </label>
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 px-3 py-2 bg-gray-800 rounded text-yellow-400 font-mono text-sm">
                      {request.tx_id}
                    </code>
                    <button className="text-gray-400 hover:text-white transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {request.screenshot_url && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Screenshot
                    </label>
                    <button
                      onClick={() => window.open(request.screenshot_url, '_blank')}
                      className="flex items-center space-x-2 px-3 py-2 bg-gray-800 rounded text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View Screenshot</span>
                    </button>
                  </div>
                )}
              </div>

              {request.status === 'pending' && (
                <div className="flex space-x-4">
                  <button
                    onClick={() => handleApprove(request.id)}
                    disabled={processing === request.id}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-400 transition-colors disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{processing === request.id ? 'Processing...' : 'Approve'}</span>
                  </button>
                  <button
                    onClick={() => handleReject(request.id)}
                    disabled={processing === request.id}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    <span>{processing === request.id ? 'Processing...' : 'Reject'}</span>
                  </button>
                </div>
              )}

              {request.status !== 'pending' && request.reviewed_at && (
                <div className="text-sm text-gray-400">
                  Reviewed on {new Date(request.reviewed_at).toLocaleDateString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}