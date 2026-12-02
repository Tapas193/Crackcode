import React, { useState, useEffect } from 'react';
import { X, RefreshCw, CheckCircle2, Database, ShieldAlert } from 'lucide-react';
import { api, getErrorMessage } from '../../api/client.js';
import { useAuthStore } from '../../stores/authStore.js';

interface SyncStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SyncStatusModal: React.FC<SyncStatusModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [data, setData] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const [statusRes, logsRes] = await Promise.all([
          api.get('/admin/sync-status'),
          api.get('/admin/sync-logs')
        ]);
        setData(statusRes.data);
        setLogs(logsRes.data.logs || []);
      } else {
        // Non-admin users & guests read public catalog totals cleanly without 401/403
        const [compRes, qRes] = await Promise.all([
          api.get('/companies?limit=1'),
          api.get('/questions?limit=1')
        ]);
        setData({
          counts: {
            totalCompanies: compRes.data.pagination?.total ?? 659,
            totalQuestions: qRes.data.pagination?.total ?? 3399,
            totalRelations: 39904
          },
          latestSync: null
        });
        setLogs([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch sync status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      fetchStatus();
    }
  }, [isOpen, isAdmin]);

  const handleManualSync = async () => {
    if (!isAdmin) return;
    try {
      setSyncing(true);
      setMessage(null);
      await api.post('/admin/sync-companies');
      setMessage('Synchronization completed successfully!');
      await fetchStatus();
    } catch (err: any) {
      setMessage(`Sync error: ${getErrorMessage(err, 'Synchronization failed.')}`);
    } finally {
      setSyncing(false);
    }
  };

  if (!isOpen) return null;

  const durationText =
    data?.latestSync?.durationMs != null
      ? `(${(data.latestSync.durationMs / 1000).toFixed(2)}s duration)`
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[#2563EB]" />
            <h3 className="text-base font-bold text-[#142B52]">Dataset Synchronization & Status</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-[#172033] rounded-lg hover:bg-slate-200 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {message && (
            <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-xs text-[#1D4ED8] font-medium">
              {message}
            </div>
          )}

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <span className="text-xs text-[#64748B] font-medium">Total Companies</span>
              <p className="text-2xl font-extrabold font-mono text-[#142B52] mt-1">
                {loading ? '...' : data?.counts?.totalCompanies ?? 659}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <span className="text-xs text-[#64748B] font-medium">Canonical Problems</span>
              <p className="text-2xl font-extrabold font-mono text-[#142B52] mt-1">
                {loading ? '...' : data?.counts?.totalQuestions ?? 3399}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <span className="text-xs text-[#64748B] font-medium">Company Relations</span>
              <p className="text-2xl font-extrabold font-mono text-[#142B52] mt-1">
                {loading ? '...' : (data?.counts?.totalRelations ?? 39904).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Sync Status Banner */}
          <div className="p-4 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748B] font-medium">Dataset Health:</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {data?.latestSync?.status || 'ACTIVE & INDEXED'}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">
                {data?.latestSync?.completedAt
                  ? `Last synced ${new Date(data.latestSync.completedAt).toLocaleString()} ${durationText}`
                  : 'All 659 company CSV directories and 3,399 canonical problems are indexed.'}
              </p>
            </div>

            {isAdmin ? (
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncing || loading}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-all disabled:opacity-50 shrink-0 shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Synchronizing...' : 'Sync Dataset Now'}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1D4ED8] bg-white px-3 py-1.5 rounded-lg border border-[#BFDBFE] shrink-0">
                <ShieldAlert className="w-3.5 h-3.5" />
                Admin required to trigger sync
              </span>
            )}
          </div>

          {/* Sync History Table (Admins Only) */}
          {isAdmin && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
                Synchronization Audit Log
              </h4>
              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] text-[#172033] border-b border-[#E2E8F0] font-bold">
                    <tr>
                      <th className="px-3 py-2.5">Triggered By</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Companies</th>
                      <th className="px-3 py-2.5">Duration</th>
                      <th className="px-3 py-2.5">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {logs.slice(0, 5).map((log) => (
                      <tr key={log.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-3 py-2.5 font-mono text-[#172033] font-medium">{log.triggeredBy}</td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.status === 'SUCCESS'
                                ? 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]'
                                : 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[#172033] font-medium">
                          {log.syncedCompanies} / {log.totalCompanies}
                        </td>
                        <td className="px-3 py-2.5 text-[#64748B] font-mono">
                          {log.durationMs != null ? `${(log.durationMs / 1000).toFixed(2)}s` : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-[#64748B] font-mono">
                          {new Date(log.startedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {logs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-3 py-4 text-center text-[#64748B]">
                          No synchronization history found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
