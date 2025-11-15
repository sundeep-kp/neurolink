import React, { useEffect } from "react";

export default function AlarmPopup({ text, onClose }) {
  useEffect(() => {
    const audio = new Audio("/alarm.mp3");
    audio.volume = 1.0;
    audio.play().catch((e) => {
      console.log("Autoplay blocked, playing on user interaction");
    });
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: "40%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "rgba(0,0,0,0.85)",
        color: "white",
        padding: "20px 30px",
        borderRadius: "16px",
        zIndex: 999999,
        textAlign: "center",
        minWidth: "260px",
        backdropFilter: "blur(6px)",
        boxShadow: "0 0 12px rgba(0,0,0,0.5)"
      }}
    >
      <h3 style={{ margin: 0, marginBottom: "8px" }}>Reminder</h3>

      <p style={{ margin: 0 }}>{text}</p>

      <button
        onClick={onClose}
        style={{
          marginTop: "16px",
          padding: "10px 18px",
          background: "#1E90FF",
          border: "none",
          borderRadius: "8px",
          color: "white",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        OK
      </button>
    </div>
  );
}
