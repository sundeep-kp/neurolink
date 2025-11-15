// -------------------------------------------
// Memory Engine — Multi-Turn Memory System
// -------------------------------------------

import { memoriesDB } from "./memoriesDB";

export const memoryState = {
  active: false,
  person: null,
  story: null,
  index: 0,
};

// Pick random memory for a person
export function getMemory(person) {
  const key = person.toLowerCase();
  const bank = memoriesDB[key] || memoriesDB["general"];

  const choice = bank[Math.floor(Math.random() * bank.length)];
  return choice.story;
}

// Start a new memory thread
export function startMemory(person) {
  const story = getMemory(person);

  memoryState.active = true;
  memoryState.person = person;
  memoryState.story = story;
  memoryState.index = 0;

  return story[memoryState.index++];
}

// Continue the same memory thread
export function continueMemory() {
  if (!memoryState.active || !memoryState.story) return null;

  const story = memoryState.story;

  if (memoryState.index >= story.length) {
    return "That’s everything you remember about this moment.";
  }

  return story[memoryState.index++];
}

// Switch to a new memory about same person
export function switchMemory() {
  const story = getMemory(memoryState.person);

  memoryState.story = story;
  memoryState.index = 0;

  return story[memoryState.index++];
}

// Stop memory mode
export function stopMemory() {
  memoryState.active = false;
  memoryState.person = null;
  memoryState.story = null;
  memoryState.index = 0;

  return "Okay. Stopping memory mode now.";
}
