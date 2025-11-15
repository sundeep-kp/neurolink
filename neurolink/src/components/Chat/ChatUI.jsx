import { useState, useRef, useEffect } from "react";
import { askNeuroLink } from "../../services/chat";
import { BubbleActions } from "../../store/BubbleActions";
import "./chat.css";
import { speak, startListening } from "../../lib/voice";
import { getRandomMemory } from "../../services/memoryService";
import {
  memoryState,
  startMemory,
  continueMemory,
  switchMemory,
  stopMemory
} from "../../lib/memoryEngine";

export default function ChatUI() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesRef = useRef(null);

  function startMic() {
    startListening((heardText) => {
      setInput(heardText);
      sendMessage(heardText);
    });
  }

  // -------------------------------------------------------
  // TRUE, CLEAN REMINDER HANDLER
  // Sends message to backend → backend inserts into Supabase
  // -------------------------------------------------------
  async function handleReminderCommand(msg) {
    setMessages((m) => [
      ...m,
      { from: "bot", text: "Got it — processing your reminder…" }
    ]);
    speak("Got it. Processing your reminder.");
    console.log("Reminder command detected:", msg);

    try {
      const resp = await fetch(
        "https://winded-overpresumptuous-jami.ngrok-free.dev/api/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: msg })
        }
      );

      const data = await resp.json();
      console.log("Backend response:", data);

      setMessages((m) => [...m, { from: "bot", text: data.reply }]);

    } catch (err) {
      console.error("Reminder send error:", err);
      setMessages((m) => [
        ...m,
        { from: "bot", text: "Sorry — I couldn't save this reminder." },
      ]);
    }
  }

  // -------------------------------------------------------
  // APPLY BUBBLE METADATA
  // -------------------------------------------------------
  function applyBubbleIntent(meta) {
    if (!meta || typeof meta !== "object") return;

    const { bubble_action, bubble_text, importance } = meta;
    if (!bubble_action || !bubble_text) return;

    const all = BubbleActions.getAllBubbles();

    if (bubble_action === "create") {
      BubbleActions.createBubble({
        text: bubble_text,
        importance: importance ?? 0.5,
      });
    }

    if (bubble_action === "delete") {
      const match = all.find(
        (b) => b.text.toLowerCase() === bubble_text.toLowerCase()
      );
      if (match) BubbleActions.removeBubble(match.id);
    }

    if (bubble_action === "update") {
      const match = all.find(
        (b) => b.text.toLowerCase() === bubble_text.toLowerCase()
      );
      if (match) {
        BubbleActions.updateBubble(match.id, {
          text: bubble_text,
          importance: importance ?? match.importance,
        });
      }
    }
  }

  // -------------------------------------------------------
  // SEND MESSAGE PIPELINE
  // -------------------------------------------------------
  async function sendMessage(forcedText) {
    const msg = forcedText || input;
    if (!msg.trim()) return;

    setMessages((m) => [...m, { from: "user", text: msg }]);

    const lower = msg.toLowerCase();

    // -------------------------------------------------------
    // 1. REMINDER DETECTOR (ONLY triggers when time is present)
    // -------------------------------------------------------
    const looksLikeReminder =
      lower.includes("set a reminder") ||
      lower.startsWith("remind me") ||
      lower.includes("add reminder");

    const timeRegex = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/;
    const hasTime = timeRegex.test(lower);

    if (looksLikeReminder && hasTime) {
      return handleReminderCommand(msg);
    }

    // -------------------------------------------------------
    // 2. EMOTIONAL MEMORY CALMING
    // -------------------------------------------------------
    const emotionalTriggers = [
      "scared", "restless", "anxious", "panic", "panicking",
      "afraid", "fear", "uneasy", "not safe", "tensed",
      "stress", "stressed"
    ];

    if (emotionalTriggers.some(t => lower.includes(t))) {
      const mem = getRandomMemory("virat");

      if (mem) {
        const reply =
          "I'm here with you. You're safe.\n\nLet me remind you of something:\n" +
          mem.text;

        setMessages((m) => [...m, { from: "bot", text: reply }]);
        speak(reply);
        setInput("");
        return;
      }
    }

    // -------------------------------------------------------
    // 3. ACTIVE MEMORY MODE
    // -------------------------------------------------------
    if (memoryState.active) {
      if (
        lower.includes("continue") ||
        lower.includes("what happened") ||
        lower.includes("then") ||
        lower.includes("go on") ||
        lower.includes("next")
      ) {
        const part = continueMemory();
        setMessages((m) => [...m, { from: "bot", text: part }]);
        speak(part);
        setInput("");
        return;
      }

      if (
        lower.includes("another") ||
        lower.includes("different") ||
        lower.includes("new memory")
      ) {
        const part = switchMemory();
        setMessages((m) => [...m, { from: "bot", text: part }]);
        speak(part);
        setInput("");
        return;
      }

      if (lower.includes("stop") || lower.includes("end memory")) {
        const stopText = stopMemory();
        setMessages((m) => [...m, { from: "bot", text: stopText }]);
        speak(stopText);
        setInput("");
        return;
      }
    }

    // -------------------------------------------------------
    // 4. START NEW MEMORY
    // -------------------------------------------------------
    if (
      lower.includes("memory about") ||
      lower.includes("memories about") ||
      lower.includes("tell me a memory") ||
      lower.includes("old memory") ||
      lower.includes("remind me about")
    ) {
      let person = null;

      if (lower.includes("about")) {
        person = lower.split("about")[1].trim();
      }

      const firstPart = startMemory(person || "general");

      setMessages((m) => [...m, { from: "bot", text: firstPart }]);
      speak(firstPart);
      setInput("");
      return;
    }

    // -------------------------------------------------------
    // 5. NORMAL CHAT → AI + BUBBLES
    // -------------------------------------------------------
    try {
      const response = await askNeuroLink(msg);
      const botText = response?.reply || "I'm right here with you.";
      applyBubbleIntent(response?.meta);

      setMessages((m) => [...m, { from: "bot", text: botText }]);
      speak(botText);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((m) => [
        ...m,
        { from: "bot", text: "Sorry — I'm having trouble right now." },
      ]);
    }

    setInput("");
  }

  // auto scroll
  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages]);

  function softWrap(text) {
    if (!text) return "";
    return text
      .split(" ")
      .reduce((acc, w, i) => (i % 6 === 0 && i !== 0 ? acc + "\n" : acc) + w + " ", "")
      .trim();
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="nl-chat" role="region" aria-label="NeuroLink chat">
      <div className="nl-messages" ref={messagesRef}>
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.from === "bot" ? "nl-message nl-bot" : "nl-message nl-user"}
          >
            <p style={{ whiteSpace: "pre-line", margin: 0 }}>
              {m.from === "bot" ? softWrap(m.text) : m.text}
            </p>
          </div>
        ))}
      </div>

      <div className="nl-input-box">
        <button className="nl-mic" onClick={startMic}>🎤</button>

        <textarea
          className="nl-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Say something..."
          rows={1}
        />

        <button className="nl-send" onClick={() => sendMessage()}>→</button>
      </div>
    </div>
  );
}
