import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [text, setText] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [repeat, setRepeat] = useState("none");

  // Load reminders from Supabase
  async function loadReminders() {
    const { data, error } = await supabase
      .from("reminders")
      .select("*")
      .order("remind_at", { ascending: true });

    if (!error) setReminders(data);
  }

  useEffect(() => {
    loadReminders();
    if (Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  // Save reminder (browser handles timezone)
  async function saveReminder() {
    const finalTime = new Date(remindAt).toISOString();

    const { error } = await supabase.from("reminders").insert({
      text,
      remind_at: finalTime,
      repeat,
      is_done: false,
    });

    if (!error) {
      setShowModal(false);
      setText("");
      setRemindAt("");
      setRepeat("none");
      loadReminders();
    }
  }

  // Toggle done/undone
  async function toggleIsDone(id, value) {
    await supabase
      .from("reminders")
      .update({ is_done: value })
      .eq("id", id);

    loadReminders();
  }

  // Notification handler
  async function showReminderNotification(r) {
    if (Notification.permission !== "granted") return;

    const n = new Notification("Reminder", {
      body: r.text,
      icon: "/bell.png",
    });

    n.onclick = async () => {
      window.focus();
      await supabase
        .from("reminders")
        .update({ is_done: true })
        .eq("id", r.id);
      n.close();
      loadReminders();
    };
  }

  // Timer loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      reminders.forEach(async (r) => {
        if (r.is_done) return;

        const remindTime = new Date(r.remind_at);

        if (remindTime <= now) {
          showReminderNotification(r);

          if (r.repeat === "daily") {
            const next = new Date(remindTime.getTime() + 24 * 60 * 60 * 1000);

            await supabase
              .from("reminders")
              .update({ remind_at: next.toISOString() })
              .eq("id", r.id);
          } else {
            await supabase
              .from("reminders")
              .update({ is_done: true })
              .eq("id", r.id);
          }

          loadReminders();
        }
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [reminders]);

  return (
    <div style={{ padding: 30, color: "white" }}>
      <h2 style={{ marginBottom: 20 }}>Reminders</h2>

      {/* Add Reminder */}
      <button
        onClick={() => setShowModal(true)}
        style={{
          padding: "10px 20px",
          borderRadius: "8px",
          border: "none",
          background: "#1E90FF",
          color: "white",
          cursor: "pointer",
        }}
      >
        + Add Reminder
      </button>

      {/* Table */}
      <table style={{ marginTop: 20, width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ padding: 10, borderBottom: "1px solid gray" }}>Text</th>
            <th style={{ padding: 10, borderBottom: "1px solid gray" }}>Time</th>
            <th style={{ padding: 10, borderBottom: "1px solid gray" }}>Repeat</th>
            <th style={{ padding: 10, borderBottom: "1px solid gray" }}>Status</th>
            <th style={{ padding: 10, borderBottom: "1px solid gray" }}>Action</th>
          </tr>
        </thead>

        <tbody>
          {reminders.map((r) => (
            <tr key={r.id}>
              <td style={{ padding: 10, borderBottom: "1px solid #333" }}>{r.text}</td>

              <td style={{ padding: 10, borderBottom: "1px solid #333" }}>
                {new Date(r.remind_at).toLocaleString()}
              </td>

              <td style={{ padding: 10, borderBottom: "1px solid #333" }}>
                {r.repeat}
              </td>

              <td style={{ padding: 10, borderBottom: "1px solid #333" }}>
                {r.is_done ? "Done ✅" : "Pending ⏳"}
              </td>

              <td style={{ padding: 10, borderBottom: "1px solid #333" }}>
                <button
                  onClick={() => toggleIsDone(r.id, !r.is_done)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: 6,
                    border: "none",
                    cursor: "pointer",
                    background: r.is_done ? "#f0ad4e" : "#28a745",
                    color: "white",
                  }}
                >
                  {r.is_done ? "Undo" : "Mark Done"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999999,
          }}
        >
          <div
            style={{
              background: "#222",
              padding: 20,
              borderRadius: "10px",
              width: "350px",
            }}
          >
            <h3>Add Reminder</h3>

            <input
              placeholder="Reminder text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              style={{
                marginTop: 10,
                width: "100%",
                padding: 8,
                borderRadius: 6,
              }}
            />

            <input
              type="datetime-local"
              value={remindAt}
              onChange={(e) => setRemindAt(e.target.value)}
              style={{
                marginTop: 10,
                width: "100%",
                padding: 8,
                borderRadius: 6,
              }}
            />

            <select
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              style={{
                marginTop: 10,
                width: "100%",
                padding: 8,
                borderRadius: 6,
              }}
            >
              <option value="none">No repeat</option>
              <option value="daily">Daily</option>
            </select>

            <button
              onClick={saveReminder}
              style={{
                marginTop: 15,
                width: "100%",
                padding: "10px",
                borderRadius: 8,
                background: "#28a745",
                color: "white",
                border: "none",
                cursor: "pointer",
              }}
            >
              Save Reminder
            </button>

            <button
              onClick={() => setShowModal(false)}
              style={{
                marginTop: 10,
                width: "100%",
                padding: "10px",
                borderRadius: 8,
                background: "#b00020",
                color: "white",
                border: "none",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
