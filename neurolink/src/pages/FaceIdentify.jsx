import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { supabase } from "../lib/supabaseClient";

export default function FaceIdentify() {
  const videoRef = useRef(null);
  const [match, setMatch] = useState(null);

  // Load face-api models and start camera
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

  // Face detection + Supabase matching loop
  useEffect(() => {
    if (!videoRef.current) return;

    videoRef.current.addEventListener("play", () => {
      const loop = async () => {
        const detection = await faceapi
          .detectSingleFace(videoRef.current)
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (detection) {
          const embedding = Array.from(detection.descriptor); // Convert Float32Array → plain array

          const { data, error } = await supabase.rpc("match_face", {
            query_embedding: embedding,
            match_count: 1,
          });

          if (data && data.length > 0) {
            setMatch(data[0]);
          }
        }

        requestAnimationFrame(loop);
      };

      loop();
    });
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Face Identify</h2>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "400px", borderRadius: "10px" }}
      />

      {match && (
        <div
          style={{
            marginTop: "20px",
            fontSize: "22px",
            padding: "10px",
            background: "#080808ff",
            borderRadius: "10px",
          }}
        >
          This person looks like <strong>{match.name}</strong>  
          <br />
          Relation: {match.relation}
        </div>
      )}
    </div>
  );
}
