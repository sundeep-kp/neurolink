// src/store/BubbleStore.js
import { create } from "zustand";
import { loadBubbles, saveBubbles } from "../storage/BubbleStorage";

const MAX_BUBBLES = 6;

// -----------------------------
// TRIMMER (used on load + add)
// -----------------------------
function trimBubbles(list) {
  const pinned = list.filter((b) => b.pinned);
  const unpinned = list.filter((b) => !b.pinned);

  // remove oldest unpinned first
  while (pinned.length + unpinned.length > MAX_BUBBLES && unpinned.length > 0) {
    unpinned.shift();
  }

  return [...pinned, ...unpinned];
}

export const useBubbleStore = create((set, get) => {
  // -----------------------------
  // LOAD + TRIM IMMEDIATELY
  // -----------------------------
  let initial = loadBubbles();

  // ensure pinned exists for each bubble (backwards compatibility)
  initial = initial.map((b) => ({ pinned: false, ...b }));

  initial = trimBubbles(initial);
  saveBubbles(initial);

  return {
    bubbles: initial,

    setBubbles: (newList) => {
      const trimmed = trimBubbles(newList);
      saveBubbles(trimmed);
      set({ bubbles: trimmed });
    },

    addBubble: (bubble) =>
      set((state) => {
        const newBubble = { pinned: false, ...bubble };

        let updated = [...state.bubbles, newBubble];
        updated = trimBubbles(updated);

        saveBubbles(updated);
        return { bubbles: updated };
      }),

    updateBubble: (id, data) =>
      set((state) => {
        const updated = state.bubbles.map((b) =>
          b.id === id ? { ...b, ...data } : b
        );
        const trimmed = trimBubbles(updated);

        saveBubbles(trimmed);
        return { bubbles: trimmed };
      }),

    deleteBubble: (id) =>
      set((state) => {
        const updated = state.bubbles.filter((b) => b.id !== id);
        const trimmed = trimBubbles(updated);

        saveBubbles(trimmed);
        return { bubbles: trimmed };
      }),

    // -----------------------------
    // PIN + UNPIN
    // -----------------------------
    pinBubble: (id) =>
      set((state) => {
        const updated = state.bubbles.map((b) =>
          b.id === id ? { ...b, pinned: true } : b
        );
        const trimmed = trimBubbles(updated);

        saveBubbles(trimmed);
        return { bubbles: trimmed };
      }),

    unpinBubble: (id) =>
      set((state) => {
        const updated = state.bubbles.map((b) =>
          b.id === id ? { ...b, pinned: false } : b
        );
        const trimmed = trimBubbles(updated);

        saveBubbles(trimmed);
        return { bubbles: trimmed };
      }),
  };
});
