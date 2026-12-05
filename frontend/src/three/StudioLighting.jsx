import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useExperience } from "../context/experienceStore";

export default function StudioLighting() {
  const { cameraRigRef } = useExperience();
  const flashLightRef = useRef();

  useFrame((_, delta) => {
    const rig = cameraRigRef.current;
    if (rig.flash > 0.001) {
      rig.flash = Math.max(0, rig.flash - delta * 3.8);
    }
    if (flashLightRef.current) {
      flashLightRef.current.intensity = rig.flash * 38;
    }
  });

  return (
    <>
      <color attach="background" args={["#F5F0E7"]} />
      <fog attach="fog" args={["#F5F0E7", 9, 24]} />

      <ambientLight intensity={0.62} color="#FFF8EE" />

      {/* Main Warm Editorial Key Softbox */}
      <spotLight
        position={[4.8, 5.4, 5.8]}
        angle={0.44}
        penumbra={0.9}
        intensity={48}
        color="#FFF9F0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Crisp Rim Light for Camera Body Edge Definition against Cream */}
      <directionalLight
        position={[-5.2, 3.6, -3.8]}
        intensity={2.6}
        color="#E6EEF8"
      />

      {/* Warm Bronze / Champagne Fill */}
      <pointLight
        position={[2.6, -2.0, 3.4]}
        intensity={5.8}
        distance={11}
        color="#D7B78E"
      />

      {/* Subtle Ground Bounce */}
      <hemisphereLight
        args={["#FFFDF8", "#DED5C8", 0.75]}
      />

      {/* Camera Flash Burst Light */}
      <pointLight
        ref={flashLightRef}
        position={[0, 1.4, 2.5]}
        intensity={0}
        distance={18}
        color="#ffffff"
      />

      {/* High-Contrast Studio Softbox Reflections for Lens & Metal */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 5, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={4.2}
            color="#FFFDF8"
            scale={[10, 4, 1]}
            position={[0, 4.2, 4]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#C9A77D"
            scale={[6, 2.5, 1]}
            position={[5, -1, 2.5]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#DCE8F8"
            scale={[8, 3, 1]}
            position={[-5, 2.2, -3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={2.0}
            color="#FFFFFF"
            scale={4.2}
            position={[0, 0, 6.2]}
          />
        </group>
      </Environment>
    </>
  );
}
