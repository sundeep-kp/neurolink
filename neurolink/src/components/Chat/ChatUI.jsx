import { useState, useRef, useEffect } from "react";
import { askNeuroLink } from "../../services/chat";
import "./chat.css";

export default function ChatUI() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesRef = useRef(null);

  async function sendMessage() {
  if (!input.trim()) return;

  // Add user message
  setMessages((m) => [...m, { from: "user", text: input }]);

  try {
    const response = await askNeuroLink(input);

    // Make bubbles if needed
    handleBubbleIntent(input);

    // Extract bot text safely
    const botText = response?.reply || "I'm right here with you.";

    // Add bot message NOT the object
    setMessages((m) => [...m, { from: "bot", text: botText }]);
  } catch (err) {
    setMessages((m) => [
      ...m,
      { from: "bot", text: "Sorry — I'm having trouble right now." },
    ]);
    console.error("Chat error:", err);
  }

  setInput("");
}


  // Auto-scroll when messages change
  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages]);

  // Soft line breaks every ~6 words for bot messages
  function softWrap(text) {
    if (!text) return "";
    return text
      .split(" ")
      .reduce((acc, w, i) => {
        if (i % 6 === 0 && i !== 0) acc += "\n";
        return acc + w + " ";
      }, "")
      .trim();
  }

  // Allow Enter to send (Shift+Enter for newline)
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
          <div key={i} className={m.from === "bot" ? "nl-message nl-bot" : "nl-message nl-user"}>
            <p style={{ whiteSpace: "pre-line", margin: 0 }}>
              {m.from === "bot" ? softWrap(m.text) : m.text}
            </p>
          </div>
        ))}
      </div>

      <div className="nl-input-box">
        <textarea
          className="nl-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Say something..."
          rows={1}
        />
        <button className="nl-send" onClick={sendMessage} aria-label="Send">→</button>
      </div>
    </div>
  );
}
import { BubbleActions } from "../../store/BubbleActions";



function handleBubbleIntent(userMessage) {
  const msg = userMessage.toLowerCase();

  // RULESET — You can add more as needed
  const shouldBubble =
    msg.includes("took my medicine") ||
    msg.includes("took medicine") ||
    msg.includes("eaten") ||
    msg.includes("ate") ||
    msg.includes("drank water") ||
    msg.includes("i did") ||
    msg.includes("completed") ||
    msg.includes("finished");

  if (shouldBubble) {
    BubbleActions.createBubble({
      text: userMessage,
      importance: 0.8,
    });
  }
}
