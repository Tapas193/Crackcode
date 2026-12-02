import { create } from 'zustand';
import { api } from '../api/client.js';

interface ProgressState {
  // Map of questionId -> status ('SOLVED' | 'ATTEMPTED' | 'UNSOLVED')
  statusMap: Record<string, 'SOLVED' | 'ATTEMPTED' | 'UNSOLVED'>;
  bookmarkMap: Record<string, boolean>;
  revisionMap: Record<string, boolean>;
  notesMap: Record<string, string>;

  setStatus: (questionId: string, status: 'SOLVED' | 'ATTEMPTED' | 'UNSOLVED') => Promise<void>;
  toggleBookmark: (questionId: string) => Promise<boolean>;
  updateNotes: (questionId: string, notes: string, needsRevision?: boolean) => Promise<void>;
  registerInitial: (items: { id: string; status: any; isBookmarked: boolean; needsRevision?: boolean; notes?: string | null }[]) => void;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  statusMap: {},
  bookmarkMap: {},
  revisionMap: {},
  notesMap: {},

  registerInitial: (items) => {
    set((state) => {
      const newStatus = { ...state.statusMap };
      const newBookmarks = { ...state.bookmarkMap };
      const newRevisions = { ...state.revisionMap };
      const newNotes = { ...state.notesMap };

      for (const item of items) {
        newStatus[item.id] = item.status;
        newBookmarks[item.id] = item.isBookmarked;
        if (item.needsRevision !== undefined) newRevisions[item.id] = item.needsRevision;
        if (item.notes !== undefined && item.notes !== null) newNotes[item.id] = item.notes;
      }

      return {
        statusMap: newStatus,
        bookmarkMap: newBookmarks,
        revisionMap: newRevisions,
        notesMap: newNotes
      };
    });
  },

  setStatus: async (questionId, status) => {
    // Optimistic update
    set((state) => ({
      statusMap: { ...state.statusMap, [questionId]: status }
    }));

    try {
      await api.post('/progress', { questionId, status });
    } catch (err) {
      console.error('Failed to update progress on server:', err);
    }
  },

  toggleBookmark: async (questionId) => {
    const current = get().bookmarkMap[questionId] || false;
    const next = !current;

    set((state) => ({
      bookmarkMap: { ...state.bookmarkMap, [questionId]: next }
    }));

    try {
      await api.post('/bookmarks', { questionId, isBookmarked: next });
      return next;
    } catch (err) {
      // Revert on error
      set((state) => ({
        bookmarkMap: { ...state.bookmarkMap, [questionId]: current }
      }));
      return current;
    }
  },

  updateNotes: async (questionId, notes, needsRevision) => {
    set((state) => ({
      notesMap: { ...state.notesMap, [questionId]: notes },
      revisionMap: needsRevision !== undefined
        ? { ...state.revisionMap, [questionId]: needsRevision }
        : state.revisionMap
    }));

    try {
      await api.patch(`/progress/${questionId}`, {
        notes,
        needsRevision
      });
    } catch (err) {
      console.error('Failed to update notes on server:', err);
    }
  }
}));

