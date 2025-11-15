import LightRays from '../components/backgrounds/LightRays.jsx';
import TrueFocus from '../components/Text/TrueFocus.jsx';
import { useState, useEffect } from 'react';
import WhoAmI from "../components/WhoAmI";
import BubbleCanvas from '../components/Bubbles/BubbleCanvas.jsx';
import ChatUI from "../components/Chat/ChatUI";
import { useNavigate } from "react-router-dom";
import { getFamilyMembers } from "../services/family";
import MemberDialog from "../components/MemberDialog";
import TrackingMap from "../components/TrackingMap";
import useReminderEngine from "../hooks/useReminderEngine";
import AlarmPopup from "../components/AlarmPopup";
import { Link } from "react-router-dom";
import { fetchImage } from "../lib/pexels";  // Adjust the relative path as needed

<Link to="/notes">Notes</Link>

export default function Home() {
  const navigate = useNavigate();
  const [alarmText, setAlarmText] = useState(null);

  // Reminder engine (fires when a reminder triggers)
  useReminderEngine((msg) => setAlarmText(msg));

  // HOME = IIIT Naya Raipur (fixed)
  const [homeCoords] = useState({
    lat: 21.1645,
    lng: 81.7756,
  });

  // PATIENT = device GPS
  const [patientCoords, setPatientCoords] = useState({
    lat: 21.1645,
    lng: 81.7756,
  });

  // Watch GPS
  useEffect(() => {
    if ("geolocation" in navigator) {
      const watcher = navigator.geolocation.watchPosition(
        (pos) => {
          setPatientCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => console.error("GPS error:", err),
        { enableHighAccuracy: true }
      );

      return () => navigator.geolocation.clearWatch(watcher);
    }
  }, []);

  const [family, setFamily] = useState([]);
  const [reveal, setReveal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  // Load family data
  useEffect(() => {
    async function loadFamily() {
      try {
        const list = await getFamilyMembers();
        setFamily(list);
      } catch (err) {
        console.error("Failed to load family:", err);
      }
    }
    loadFamily();
  }, []);

  // Viewport height fix
  useEffect(() => {
    const setVh = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    };
    setVh();

    window.addEventListener('resize', setVh);
    return () => window.removeEventListener('resize', setVh);
  }, []);

  // New state for topic input and image
  const [topic, setTopic] = useState(""); // State to store input topic
  const [image, setImage] = useState(null); // State to store fetched image

  const handleSearch = async () => {
    if (topic) {
      const fetchedImage = await fetchImage(topic);
      setImage(fetchedImage[0]); // Store the first image fetched
    }
  };

  
    return (
  <div
    style={{
      position: "relative",
      width: "100%",
      height: "calc(var(--vh, 1vh) * 100)"
    }}
  >
    <WhoAmI />   {/* <-- Add it here */}

    {/* rest of your Home UI */}

    

      <button
  onClick={() => navigate("/identify")}
  style={{
    position: "fixed",
    bottom: "400px",
    left: "1400px",
    padding: "10px 20px",
    borderRadius: "10px",
    background: "#4e56b0ff",
    color: "white",
    border: "none",
    cursor: "pointer",
    zIndex: 15,
  }}
>
  Identify
</button>

      {/* Background Bubbles */}
      <BubbleCanvas />

      {/* Chat UI */}
      <ChatUI />

      {/* Family Panel */}
      <div
        style={{
          position: "absolute",
          top: "200px",
          left: "20px",
          width: "240px",
          padding: "12px",
          background: "rgba(0,0,0,0.35)",
          backdropFilter: "blur(6px)",
          borderRadius: "12px",
          color: "white",
          zIndex: 2,
        }}
      >
        <h3 style={{ marginBottom: "10px", fontSize: "18px" }}>Family</h3>

        {family.length === 0 && (
          <p style={{ fontSize: "14px", opacity: 0.8 }}>No members added yet.</p>
        )}

        {family.map((m) => (
          <div
            key={m.id}
            onClick={() => setSelectedMember(m)}
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "10px",
              padding: "10px",
              background: "rgba(255,255,255,0.12)",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            <img
              src={m.image_url || "/default-person.png"}
              style={{
                width: "45px",
                height: "45px",
                borderRadius: "50%",
                objectFit: "cover",
                marginRight: "12px",
              }}
            />

            <div>
              <strong>{m.name}</strong>
              <div style={{ fontSize: "12px", opacity: 0.8 }}>{m.relation}</div>
              {m.phone_number && (
                <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "4px" }}>
                  📞 {m.phone_number}
                </div>
              )}
            </div>
          </div>
        ))}

        <button
          onClick={() => navigate("/add-family")}
          style={{
            width: "100%",
            marginTop: "10px",
            padding: "8px",
            borderRadius: "8px",
            border: "none",
            background: "#00bcd4",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          + Add Family Member
        </button>
      </div>

      {/* Background Light Rays */}
      <div className="bg-holder">
        <LightRays
          raysOrigin="top-center"
          raysColor="#00ffff"
          raysSpeed={1.5}
          lightSpread={0.8}
          rayLength={1.2}
          followMouse={true}
          mouseInfluence={0.1}
          noiseAmount={0.1}
          distortion={0.05}
          onFinish={() => setReveal(true)}
        />
      </div>

      {/* Title */}
      <div
        style={{
          position: "relative",
          top: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          textAlign: "center",
          zIndex: 5,
          width: "100%",
          maxWidth: "1100px",
          padding: "0 16px",
        }}
      >
        <TrueFocus
          sentence="Neuro Link"
          manualMode={false}
          blurAmount={reveal ? 0 : 5}
          borderColor="red"
          animationDuration={0.8}
          pauseBetweenAnimations={0.4}
        />
      </div>

      {/* Member Popup */}
      <MemberDialog
        selectedMember={selectedMember}
        onClose={() => setSelectedMember(null)}
      />

      {/* Floating Minimap */}
      <div
        style={{
          position: "fixed",
          top: "40px",
          right: "40px",
          width: "360px",
          height: "260px",
          zIndex: 15,
          borderRadius: "16px",
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.3)",
          background: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(8px)",
        }}
      >
        <TrackingMap home={homeCoords} patient={patientCoords} />
      </div>

      {/* Reminders Button */}
      <button
        onClick={() => navigate("/reminders")}
        style={{
          position: "fixed",
          bottom: "100px",
          right: "360px",
          padding: "10px 20px",
          borderRadius: "10px",
          background: "#1E90FF",
          color: "white",
          border: "none",
          cursor: "pointer",
          zIndex: 15,
        }}
      >
        Reminders
      </button>

      {/* Alarm Popup */}
      {alarmText && (
        <AlarmPopup
          text={alarmText}
          onClose={() => setAlarmText(null)}
        />
      )}

      {/* Topic Search Box */}
      <div
        style={{
          position: "absolute",
          top: "120px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          textAlign: "center",
        }}
      >
        <input
          type="text"
          placeholder="Enter a topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          style={{
            padding: "8px",
            borderRadius: "5px",
            width: "200px",
            marginBottom: "10px",
          }}
        />
        <button
          onClick={handleSearch}
          style={{
            padding: "8px 16px",
            background: "#1E90FF",
            color: "white",
            borderRadius: "5px",
            border: "none",
            cursor: "pointer",
            zIndex:50
          }}
        >
          Search Image
        </button>
        {image && (
          <div style={{ marginTop: "20px" }}>
            <img
              src={image}
              alt={topic}
              style={{ width: "300px", borderRadius: "10px" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
