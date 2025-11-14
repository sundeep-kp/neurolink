import { v4 as uuid } from "uuid";
import { useBubbleStore } from "./BubbleStore";

export const BubbleActions = {
  createBubble({ text = "", importance = 0.5, position = [0, 0, 0], radius = 1 }) {
    const bubble = {
      id: uuid(),
      text,
      importance,
      position,
      radius,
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

  getAllBubbles() {
    return useBubbleStore.getState().bubbles;
  },
};
// Make actions available in DevTools
if (typeof window !== "undefined") {
  window.BubbleActions = BubbleActions;
}