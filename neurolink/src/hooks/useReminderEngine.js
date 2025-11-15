import { useEffect, useState } from "react";

export default function useReminderEngine(onTrigger) {
  const [reminders, setReminders] = useState([]);

  // Load reminders on startup
  useEffect(() => {
    const saved = localStorage.getItem("reminders");
    if (saved) {
      setReminders(JSON.parse(saved));
    }
  }, []);

  // Interval checker (runs every second)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      reminders.forEach((r) => {
        const reminderTime = new Date(r.time);

        if (!r.triggered && now >= reminderTime) {
          onTrigger(r.text);

          r.triggered = true;
          localStorage.setItem("reminders", JSON.stringify(reminders));
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [reminders, onTrigger]);

  // Add new reminder
  function addReminder(text, time) {
    const newReminder = { text, time, triggered: false };
    const updated = [...reminders, newReminder];

    setReminders(updated);
    localStorage.setItem("reminders", JSON.stringify(updated));
  }

  return { reminders, addReminder };
}
