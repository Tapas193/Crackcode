import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { getErrorMessage } from '../../api/client.js';

interface NotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionTitle: string;
  questionExternalId: string;
  initialNotes?: string | null;
  initialNeedsRevision?: boolean;
  onSave: (notes: string, needsRevision: boolean) => Promise<void>;
}

export const NotesModal: React.FC<NotesModalProps> = ({
  isOpen,
  onClose,
  questionTitle,
  questionExternalId,
  initialNotes,
  initialNeedsRevision = false,
  onSave
}) => {
  const [notes, setNotes] = useState(initialNotes || '');
  const [needsRevision, setNeedsRevision] = useState(initialNeedsRevision);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNotes(initialNotes || '');
    setNeedsRevision(initialNeedsRevision);
    setError(null);
  }, [initialNotes, initialNeedsRevision, isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await onSave(notes, needsRevision);
      onClose();
    } catch (err: any) {
      setError(getErrorMessage(err, 'Failed to save notes. Please sign in to save.'));
    } finally {
      setIsSaving(false);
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
          <div>
            <span className="text-xs font-mono font-bold text-[#2563EB]">
              Problem #{questionExternalId}
            </span>
            <h3 className="text-base font-bold text-[#142B52]">{questionTitle}</h3>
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

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-lg text-xs text-[#B91C1C]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#172033] mb-1.5">
              Personal Problem Notes & Key Insights
            </label>
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Optimal approach uses two pointers with O(N) time and O(1) space. Watch for edge case when array has negative integers..."
              className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#172033] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white text-xs leading-relaxed transition-all"
            />
          </div>

          <label className="flex items-center gap-3 p-3 bg-[#FEF3C7]/60 border border-[#FDE68A] rounded-xl cursor-pointer hover:bg-[#FEF3C7] transition-colors">
            <input
              type="checkbox"
              checked={needsRevision}
              onChange={(e) => setNeedsRevision(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0" />
              <div>
                <span className="text-xs font-bold text-[#172033]">Flag for Revision</span>
                <p className="text-[11px] text-[#64748B]">
                  Adds this question to your weekly revision plan checkpoint.
                </p>
              </div>
            </div>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172033] rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg shadow-sm transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Notes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
