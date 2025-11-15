import { useEffect, useState, useRef } from "react";

export default function WhoAmI() {
  const [profile, setProfile] = useState({
    name: "",
    age: "",
    birthday: "",
    hobbies: "",
    home: ""
  });

  const [status, setStatus] = useState("");
  const saveTimeout = useRef(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("whoami");
    if (saved) {
      setProfile(JSON.parse(saved));
    }
  }, []);

  // Save to localStorage (autosave)
  useEffect(() => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);

    saveTimeout.current = setTimeout(() => {
      localStorage.setItem("whoami", JSON.stringify(profile));
      setStatus("Saved!");
      setTimeout(() => setStatus(""), 800);
    }, 500);

    return () => clearTimeout(saveTimeout.current);
  }, [profile]);

  const handleChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div
      style={{
        position: "absolute",
        top: "3px",
        left: "285px",
        width: "260px",
        padding: "14px",
        background: "rgba(0,0,0,0.35)",
        color: "white",
        borderRadius: "12px",
        backdropFilter: "blur(6px)",
        zIndex: 15,
      }}
    >
      <h3 style={{ marginBottom: 10 }}>Who Am I</h3>

      <input name="name" placeholder="Name" value={profile.name} onChange={handleChange} style={styles.input} />
      <input name="age" placeholder="Age" value={profile.age} onChange={handleChange} style={styles.input} />
      <input name="birthday" type="date" value={profile.birthday} onChange={handleChange} style={styles.input} />
      <input name="hobbies" placeholder="Hobbies" value={profile.hobbies} onChange={handleChange} style={styles.input} />
      <input name="home" placeholder="Home" value={profile.home} onChange={handleChange} style={styles.input} />

      <div style={{ fontSize: 12, opacity: 0.8 }}>{status}</div>
    </div>
  );
}

const styles = {
  input: {
    width: "100%",
    padding: "8px",
    margin: "6px 0",
    borderRadius: "6px",
    border: "none",
    outline: "none"
  }
};
