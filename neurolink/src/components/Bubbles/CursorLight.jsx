import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';

export default function CursorLight() {
  const ref = useRef();

  useFrame((state) => {
    ref.current.position.x = state.pointer.x * 5;
    ref.current.position.y = state.pointer.y * 3;
  });

  return <pointLight ref={ref} intensity={2} color="white" />;
}
