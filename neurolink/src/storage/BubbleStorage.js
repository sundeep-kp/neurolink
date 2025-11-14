// src/storage/BubbleStorage.js
const STORAGE_KEY = "bubbles_v1";

export function loadBubbles() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveBubbles(bubbles) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bubbles));
}
