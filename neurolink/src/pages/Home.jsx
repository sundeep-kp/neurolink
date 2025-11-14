import LightRays from '../components/backgrounds/LightRays.jsx';
import TrueFocus from '../components/Text/TrueFocus.jsx';
import { useState, useEffect } from 'react';
import BubbleCanvas from '../components/Bubbles/BubbleCanvas.jsx';
import ChatUI from "../components/Chat/ChatUI";   // ✅ NEW IMPORT

export default function Home() {
  const [reveal, setReveal] = useState(false);

  // Mobile-friendly 100vh fix
  useEffect(() => {
    const setVh = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    };
    setVh();
    window.addEventListener('resize', setVh);
    return () => window.removeEventListener('resize', setVh);
  }, []);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: 'calc(var(--vh, 1vh) * 100)'
    }}>
      
      {/* 3D Floating Bubbles */}
      <BubbleCanvas />

      {/* Floating Chat (bottom-right) */}
      <ChatUI />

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

      {/* NEURO LINK Title */}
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

    </div>
  );
}
