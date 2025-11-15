import { useState } from "react";
import { addMemory, getMemories } from "../services/memoryService";

export default function Memories() {
  const [person, setPerson] = useState("");
  const [text, setText] = useState("");
  const [output, setOutput] = useState([]);

  function add() {
    addMemory(person, text);
    setText("");
  }

  function search() {
    setOutput(getMemories(person));
  }

  return (
    <div style={{ padding: 20, color: "white" }}>
      <h2>Memories Collector</h2>

      <input
        placeholder="Person (e.g. Sundeep)"
        value={person}
        onChange={e => setPerson(e.target.value)}
        style={{ width: "90%", padding: 8 }}
      /><br/><br/>

      <textarea
        placeholder="Write a memory to save"
        value={text}
        onChange={e => setText(e.target.value)}
        style={{ width: "90%", padding: 8 }}
      /><br/>

      <button onClick={add}>Save Memory</button>
      <button onClick={search} style={{ marginLeft: 10 }}>Show Memories</button>

      <div style={{ marginTop: 20 }}>
        {output.map((m, i) => (
          <div key={i} style={{ background: "#111", padding: 10, marginBottom: 10 }}>
            {m.text}
          </div>
        ))}
      </div>
    </div>
  );
}
