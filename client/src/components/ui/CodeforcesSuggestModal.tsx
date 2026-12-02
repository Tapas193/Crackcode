import React, { useState } from 'react';
import { X, Send, CheckCircle } from 'lucide-react';
import { api, getErrorMessage } from '../../api/client.js';

interface CodeforcesSuggestModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionId: string;
  questionTitle: string;
  questionExternalId: string;
}

export const CodeforcesSuggestModal: React.FC<CodeforcesSuggestModalProps> = ({
  isOpen,
  onClose,
  questionId,
  questionTitle,
  questionExternalId
}) => {
  const [cfUrl, setCfUrl] = useState('');
  const [cfName, setCfName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await api.post('/codeforces/suggest', {
        questionId,
        codeforcesUrl: cfUrl.trim(),
        cfProblemName: cfName.trim()
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setCfUrl('');
        setCfName('');
        onClose();
      }, 1800);
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to submit Codeforces link. Please verify URL.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
              CF
            </span>
            <h3 className="text-sm font-bold text-[#142B52]">Suggest Codeforces Problem Link</h3>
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

        {success ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center border border-[#BBF7D0]">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-[#142B52]">Mapping Submitted!</h4>
            <p className="text-xs text-[#64748B]">
              Your Codeforces equivalent has been submitted and queued for verification.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl text-xs text-[#172033]">
              LeetCode Problem: <strong className="text-[#142B52]">#{questionExternalId} — {questionTitle}</strong>
            </div>

            {error && (
              <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-xl text-xs text-[#B91C1C]">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                Codeforces Problem URL <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="url"
                required
                value={cfUrl}
                onChange={(e) => setCfUrl(e.target.value)}
                placeholder="https://codeforces.com/problemset/problem/1234/A"
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#172033] text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                Accepted: codeforces.com/problemset/problem/... or /contest/.../problem/...
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                Problem Title on Codeforces <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                required
                value={cfName}
                onChange={(e) => setCfName(e.target.value)}
                placeholder="e.g. Distinct Characters Queries"
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#172033] text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white"
              />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting...' : 'Submit Equivalent'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
