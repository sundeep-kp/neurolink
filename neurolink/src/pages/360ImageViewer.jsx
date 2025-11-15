import { useEffect, useRef } from "react";
import * as THREE from "three";
import homeImage from "../assets/images/home360.jpg"; // Correct import of the image

export default function ImageViewer() {
  const containerRef = useRef(null);

  useEffect(() => {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio); // For better resolution on retina displays

    containerRef.current.appendChild(renderer.domElement);

    // Load your 360° image
    const texture = new THREE.TextureLoader().load(homeImage); // Ensure image is loaded properly
    texture.wrapS = THREE.RepeatWrapping;
    texture.repeat.x = -1; // mirror horizontally

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(500, 60, 40),
      new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.BackSide, // Ensures the inside of the sphere is rendered
      })
    );

    scene.add(sphere);

    // Resize listener to handle window resizing
    const onWindowResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", onWindowResize);

    const animate = () => {
      requestAnimationFrame(animate);
      sphere.rotation.y += 0.0008; // slow rotation
      renderer.render(scene, camera);
    };

    animate();

    // Cleanup when the component is unmounted
    return () => {
      window.removeEventListener("resize", onWindowResize);
      containerRef.current.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} style={{ width: "100vw", height: "100vh" }} />;
}
