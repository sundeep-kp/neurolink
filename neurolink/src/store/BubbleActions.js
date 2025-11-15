import { v4 as uuid } from "uuid";
import { useBubbleStore } from "./BubbleStore";

export const BubbleActions = {
  createBubble({ text = "", importance = 0.5, position = [0, 0, 0], radius = 1, pinned = false }) {
    const bubble = {
      id: uuid(),
      text,
      importance,
      position,
      radius,
      pinned,
    };
    useBubbleStore.getState().addBubble(bubble);
    return bubble;
  },

  updateBubble(id, update) {
    useBubbleStore.getState().updateBubble(id, update);
  },

  removeBubble(id) {
    useBubbleStore.getState().deleteBubble(id);
  },

  pinBubble(id) {
    useBubbleStore.getState().pinBubble(id);
  },

  unpinBubble(id) {
    useBubbleStore.getState().unpinBubble(id);
  },

  getAllBubbles() {
    return useBubbleStore.getState().bubbles;
  },
};

if (typeof window !== "undefined") {
  window.BubbleActions = BubbleActions;
}
