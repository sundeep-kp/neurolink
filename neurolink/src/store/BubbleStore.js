import { create } from "zustand";
import { loadBubbles, saveBubbles } from "../storage/BubbleStorage";

export const useBubbleStore = create((set) => ({
  bubbles: loadBubbles(),

  setBubbles: (newList) => {
    saveBubbles(newList);
    set({ bubbles: newList });
  },

  updateBubble: (id, data) =>
    set((state) => {
      const updated = state.bubbles.map((b) =>
        b.id === id ? { ...b, ...data } : b
      );
      saveBubbles(updated);
      return { bubbles: updated };
    }),

  addBubble: (bubble) =>
    set((state) => {
      const updated = [...state.bubbles, bubble];
      saveBubbles(updated);
      return { bubbles: updated };
    }),

  deleteBubble: (id) =>
    set((state) => {
      const updated = state.bubbles.filter((b) => b.id !== id);
      saveBubbles(updated);
      return { bubbles: updated };
    }),
}));
