import { create } from 'zustand';

type DraftState = {
  replies: Record<string, string>;
  setReply: (messageId: string, text: string) => void;
  clearReply: (messageId: string) => void;
};

// Kept outside the screens: the detail screen remounts when it moves between panes.
export const useDraftStore = create<DraftState>((set) => ({
  replies: {},
  setReply: (messageId, text) =>
    set((state) => ({ replies: { ...state.replies, [messageId]: text } })),
  clearReply: (messageId) =>
    set((state) => {
      const replies = { ...state.replies };
      delete replies[messageId];
      return { replies };
    }),
}));
