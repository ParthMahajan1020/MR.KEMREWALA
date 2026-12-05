import { Component, Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import StudioLighting from "./StudioLighting";
import StudioEnvironment from "./StudioEnvironment";
import SakuraPetals from "./SakuraPetals";
import DSLRModel from "./DSLRModel";
import { useExperience } from "../context/experienceStore";

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("webgl2"))
    );
  } catch {
    return false;
  }
}

export default function CameraStage() {
  const { pointerRef } = useExperience();
  const [hasWebGL] = useState(() => detectWebGL());
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onPointerMove = (e) => {
      if (window.innerWidth < 768) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [pointerRef]);

  const fallbackUI = (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        background:
          "radial-gradient(circle at 55% 45%, rgba(167,123,85,0.14), #F5F0E7 68%)",
        pointerEvents: "none",
      }}
    />
  );

  if (!hasWebGL) return fallbackUI;

  return (
    <WebGLErrorBoundary fallback={fallbackUI}>
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
        }}
      >
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1.35] : [1, 2]}
          camera={{ position: [0, 0.25, 5.4], fov: 38, near: 0.1, far: 50 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <StudioLighting />
            <StudioEnvironment isMobile={isMobile} />
            <SakuraPetals count={isMobile ? 28 : 54} />
            <DSLRModel />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
