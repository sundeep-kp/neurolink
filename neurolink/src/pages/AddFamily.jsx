import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { supabase } from "../lib/supabaseClient";

export default function AddFamily() {
  const videoRef = useRef(null);

  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("Align their face with the camera...");

  useEffect(() => {
    async function loadModels() {
      try {
        await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
        await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
        await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
        startCamera();
      } catch (err) {
        console.error("Model loading failed", err);
        setStatus("Failed to load face models.");
      }
    }
    loadModels();
  }, []);

  function startCamera() {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        videoRef.current.srcObject = stream;
      })
      .catch((err) => {
        console.error("Camera error:", err);
        setStatus("Camera access denied.");
      });
  }

  async function captureFace() {
    if (!name.trim() || !relation.trim()) {
      setStatus("Enter name and relation.");
      return;
    }

    setStatus("Detecting face...");

    const det = await faceapi
      .detectSingleFace(videoRef.current)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!det) {
      setStatus("No face detected. Try again.");
      return;
    }

    const embedding = Array.from(det.descriptor);

    setStatus("Saving...");

    const { error } = await supabase.from("face_embeddings").insert({
      name,
      relation,
      phone_number: phone,
      category: "family",
      embedding,
    });

    if (error) {
      console.error(error);
      setStatus("Error saving. Check console.");
    } else {
      setStatus("Family member added successfully!");
      setName("");
      setRelation("");
      setPhone("");
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Add Family Member</h2>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "350px", borderRadius: "10px" }}
      />

      <div style={{ marginTop: 20 }}>
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        /><br />

        <input
          placeholder="Relation"
          value={relation}
          onChange={(e) => setRelation(e.target.value)}
        /><br />

        <input
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        /><br />
      </div>

      <button
        onClick={captureFace}
        style={{
          marginTop: 20,
          padding: "10px 20px",
          borderRadius: 8,
          background: "#ff091aff",
          color: "white",
          border: "none",
          cursor: "pointer",
        }}
      >
        Save Family Member
      </button>

      <p style={{ marginTop: 10 }}>{status}</p>
    </div>
  );
}
