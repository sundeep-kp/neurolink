// src/components/Bubbles/Bubble.jsx
import { Float, MeshDistortMaterial, Html } from '@react-three/drei';
import { useRef, useState, useEffect } from 'react';
import { Vector3 } from 'three';

export default function Bubble({ bubble, onUpdate }) {
  const meshRef = useRef();
  const draggingRef = useRef(false);
  const offsetRef = useRef(new Vector3());
  const [text, setText] = useState(bubble.text ?? "");

  // Set initial position on mount + whenever bubble.position changes
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.set(...bubble.position);
    }
  }, [bubble.position]);

  const startScreen = useRef({ x: 0, y: 0 });
const startPos = useRef(new Vector3());

function handlePointerDown(e) {
  e.stopPropagation();
  
  draggingRef.current = true;

  e.target.setPointerCapture(e.pointerId);

  // Save initial screen position
  startScreen.current = { x: e.clientX, y: e.clientY };
  // Save bubble's starting 3D position
  startPos.current.copy(meshRef.current.position);
}

function handlePointerMove(e) {
  if (!draggingRef.current) return;
  e.stopPropagation();

  // Difference in screen space
  const dx = (e.clientX - startScreen.current.x);
  const dy = (e.clientY - startScreen.current.y);

  // Scale movement for mobile
  const scale = 0.005; // lower = smoother drag

  const newX = startPos.current.x + dx * scale;
  const newY = startPos.current.y - dy * scale;

  meshRef.current.position.set(newX, newY, 0);

  onUpdate(bubble.id, {
    ...bubble,
    position: [newX, newY, 0]
  });
}

function handlePointerUp(e) {
  draggingRef.current = false;
  try { e.target.releasePointerCapture(e.pointerId); } catch {}
}


  // When editing input text
  function handleTextChange(e) {
    const newVal = e.target.value;
    setText(newVal);
    onUpdate(bubble.id, { ...bubble, text: newVal });
  }

  return (
    <Float
      speed={1}
      floatIntensity={0.5}
      rotationIntensity={0.1}
    >
      <mesh
        ref={meshRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <sphereGeometry args={[bubble.radius ?? 1, 64, 64]} />

        <MeshDistortMaterial
          transparent
          opacity={0.45}
          distort={0.25}
          color={bubble.color ?? '#87ceeb'}
          transmission={1}
          roughness={0}
          thickness={0.65}
          clearcoat={1}
          clearcoatRoughness={0.15}
        />

        {/* This block MUST allow pointer events to edit text */}
        <Html
          center
          style={{
            pointerEvents: "auto", // makes input clickable
            userSelect: "text"
          }}
        >
          <input
            value={text}
            onChange={handleTextChange}
            onPointerDown={(e) => e.stopPropagation()} // prevent drag
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: 'none',
              color: "#fff",
              textAlign: "center",
              padding: "4px 8px",
              width: "120px",
              borderRadius: "8px",
              outline: "none",
              fontSize: "14px",
            }}
          />
        </Html>
      </mesh>
    </Float>
  );
}
