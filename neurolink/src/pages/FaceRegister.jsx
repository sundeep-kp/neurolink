import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { supabase } from "../lib/supabaseClient";

export default function FaceRegister() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [status, setStatus] = useState("");

  // Load models and start camera
  useEffect(() => {
    async function loadModels() {
      await faceapi.nets.ssdMobilenetv1.loadFromUri("/models");
      await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
      await faceapi.nets.faceRecognitionNet.loadFromUri("/models");

      startCamera();
    }

    loadModels();
  }, []);

  function startCamera() {
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      videoRef.current.srcObject = stream;
    });
  }

  async function captureAndSave() {
    setStatus("Detecting face...");

    const detection = await faceapi
      .detectSingleFace(videoRef.current)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      setStatus("No face detected. Try again!");
      return;
    }

    const embedding = Array.from(detection.descriptor);

    if (!name.trim() || !relation.trim()) {
      setStatus("Enter name and relation.");
      return;
    }

    setStatus("Saving to database...");

    const { data, error } = await supabase.from("face_embeddings").insert([
      {
        name,
        relation,
        embedding,
      },
    ]);

    if (error) {
      console.error(error);
      setStatus("Error saving face.");
    } else {
      setStatus("Saved successfully!");
      setName("");
      setRelation("");
    }
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Register Face</h2>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "400px", borderRadius: "10px" }}
      />

      <div style={{ marginTop: "20px" }}>
        <input
          type="text"
          placeholder="Person's name (Riya)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            padding: "10px",
            marginRight: "10px",
            width: "200px",
            borderRadius: "6px",
          }}
        />

        <input
          type="text"
          placeholder="Relation (Granddaughter)"
          value={relation}
          onChange={(e) => setRelation(e.target.value)}
          style={{
            padding: "10px",
            width: "200px",
            borderRadius: "6px",
          }}
        />
      </div>

      <button
        onClick={captureAndSave}
        style={{
          marginTop: "20px",
          padding: "12px 20px",
          borderRadius: "8px",
          background: "#007bff",
          color: "white",
          fontSize: "16px",
          border: "none",
          cursor: "pointer",
        }}
      >
        Capture & Save
      </button>

      <p style={{ marginTop: "20px", fontSize: "18px" }}>{status}</p>
    </div>
  );
}
