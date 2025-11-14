import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { supabase } from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";

export default function FaceLogin() {
  const videoRef = useRef(null);
  const navigate = useNavigate();

  const [status, setStatus] = useState("Align your face with the camera...");
  const [loading, setLoading] = useState(true);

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
      setLoading(false);
    });
  }

  useEffect(() => {
    if (!videoRef.current) return;

    videoRef.current.addEventListener("play", () => {
      const loop = async () => {
        const detection = await faceapi
          .detectSingleFace(videoRef.current)
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (detection) {
          const embedding = Array.from(detection.descriptor);

          const { data } = await supabase.rpc("match_face", {
            query_embedding: embedding,
            match_count: 1,
          });

          if (data && data.length > 0) {
            const match = data[0];

            // threshold control (lower than identify)
            if (match.distance < 0.55) {
              setStatus(`Welcome, ${match.name}!`);
              
              // store login session
              localStorage.setItem("user", JSON.stringify(match));

              // wait a moment then redirect
              setTimeout(() => navigate("/"), 1000);
              return;
            }
          }

          setStatus("Face not recognized. Try again or add new user.");
        }

        requestAnimationFrame(loop);
      };

      loop();
    });
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Face Login</h2>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "400px", borderRadius: "10px" }}
      />

      <p style={{ marginTop: "20px", fontSize: "18px" }}>{status}</p>

      <button
        onClick={() => navigate("/register")}
        style={{
          padding: "10px 20px",
          borderRadius: "8px",
          background: "#28a745",
          color: "white",
          border: "none",
          marginTop: "20px",
          fontSize: "16px",
          cursor: "pointer",
        }}
      >
        Add New User
      </button>
    </div>
  );
}
