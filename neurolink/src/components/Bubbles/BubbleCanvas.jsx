// src/components/Bubbles/BubbleCanvas.jsx
import { Canvas } from '@react-three/fiber';
import { useEffect } from 'react';
import Bubble from './Bubble';
import CursorLight from './CursorLight';
import { useBubbleStore } from '../../store/BubbleStore';

const STORAGE_KEY = 'bubbles_v1';

export default function BubbleCanvas() {
  // Pull bubbles + setter from Zustand
  const bubbles = useBubbleStore((s) => s.bubbles);
  const setBubbles = useBubbleStore((s) => s.setBubbles);
  const updateBubbleInStore = useBubbleStore((s) => s.updateBubble);

  // Load bubbles from localStorage or defaults
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      setBubbles(JSON.parse(raw));
    } else {
      setBubbles([
        { id: 1, text: 'Reflect', position: [0, 0, 0], radius: 0.9 },
        { id: 2, text: 'Dream', position: [-2, 1, 0], radius: 0.8 },
        { id: 3, text: 'Focus', position: [2, -1, 0], radius: 1.0 }
      ]);
    }
  }, [setBubbles]);

  // ---- Mobile Dragging Fixes ----
  useEffect(() => {
    // Prevent scrolling, pull-to-refresh, overscroll bounce
    const preventScroll = (e) => e.preventDefault();

    document.addEventListener('touchmove', preventScroll, { passive: false });
    document.addEventListener('gesturestart', preventScroll, { passive: false });
    document.addEventListener('gesturechange', preventScroll, { passive: false });
    document.addEventListener('gestureend', preventScroll, { passive: false });

    return () => {
      document.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('gesturestart', preventScroll);
      document.removeEventListener('gesturechange', preventScroll);
      document.removeEventListener('gestureend', preventScroll);
    };
  }, []);
  // --------------------------------

  // Update bubble + persist (same behavior as before, but routed to Zustand)
  function updateBubble(id, updated) {
    updateBubbleInStore(id, updated);
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2,
        pointerEvents: 'auto',
        touchAction: 'none',        // critical for mobile
        overscrollBehavior: 'none', // prevent mobile bounce/refresh
      }}
    >
      <Canvas
        style={{
          width: '100%',
          height: '100%',
          pointerEvents: 'auto',
          touchAction: 'none'        // prevent gestures inside canvas
        }}
      >
        <ambientLight intensity={0.6} />
        <CursorLight />

        {bubbles.map((b) => (
          <Bubble key={b.id} bubble={b} onUpdate={updateBubble} />
        ))}
      </Canvas>
    </div>
  );
}
