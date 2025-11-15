import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

export default function Notes() {
  const [list, setList] = useState([]);
  const [isListening, setListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  // Fetch notes from Supabase
  async function loadNotes() {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setList(data);
  }

  // Start speech-to-text
  function startSTT() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();

    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onresult = async (e) => {
      const text = e.results[0][0].transcript.trim();
      await supabase.from("notes").insert({ content: text });
    };

    rec.onend = () => setListening(false);

    rec.start();
    setRecognition(rec);
    setListening(true);
  }

  function stopSTT() {
    recognition?.stop();
    setListening(false);
  }

  // Load notes + listen for realtime inserts
  useEffect(() => {
    loadNotes();

    const channel = supabase
      .channel("notes-realtime")
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "notes",
      }, (payload) => {
        setList((prev) => [payload.new, ...prev]);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Permanent Notes</h2>

      <button onClick={() => (isListening ? stopSTT() : startSTT())}>
        {isListening ? "Stop Recording" : "Start Recording"}
      </button>

      <div
        style={{
          marginTop: "20px",
          maxHeight: "70vh",
          overflowY: "scroll",
          padding: "10px",
          border: "1px solid #ccc",
          borderRadius: "8px",
        }}
      >
        {list.map((note) => (
          <div key={note.id} style={{ marginBottom: "15px" }}>
            <p>{note.content}</p>
            <small>
              {new Date(note.created_at).toLocaleString()}
            </small>
            <hr />
          </div>
        ))}
      </div>
    </div>
  );
}
