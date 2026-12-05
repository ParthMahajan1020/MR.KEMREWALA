import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useExperience } from "../context/experienceStore";

const APERTURE_BLADE_COUNT = 9;

function createLeatherBumpTexture() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const idx = i / 4;
    const n = Math.abs(Math.sin(idx * 12.9898) * 43758.5453) % 1;
    const v = Math.floor(90 + n * 130);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createModeDialTexture() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#16171a";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#3a3d45";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.stroke();

  const labels = ["M", "S", "A", "P", "AUTO", "C1", "C2", "C3"];
  ctx.font = "700 20px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  labels.forEach((lbl, i) => {
    const angle = (i / labels.length) * Math.PI * 2 - Math.PI / 2;
    const x = 128 + Math.cos(angle) * 82;
    const y = 128 + Math.sin(angle) * 82;
    ctx.fillStyle = lbl === "M" ? "#C9A77D" : "#e8e3da";
    ctx.fillText(lbl, x, y);
  });

  // Center lock button ring
  ctx.fillStyle = "#222429";
  ctx.beginPath();
  ctx.arc(128, 128, 34, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLensMarkingsTexture() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#141518";
  ctx.fillRect(0, 0, 1024, 128);

  ctx.fillStyle = "#E8E3DA";
  ctx.font = "600 28px monospace";
  ctx.fillText("FE 24-70mm  1:2.8  PRO", 70, 56);

  ctx.fillStyle = "#C9A77D";
  ctx.font = "600 22px monospace";
  ctx.fillText("24   35   50   70", 520, 56);

  // Fine tick marks
  ctx.strokeStyle = "rgba(232, 227, 218, 0.55)";
  ctx.lineWidth = 2;
  for (let x = 40; x < 980; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 86);
    ctx.lineTo(x, x % 96 === 0 ? 112 : 102);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export default function DSLRModel() {
  const { cameraRigRef, pointerRef, lcdContent, triggerShutter } = useExperience();

  // Master & individual mechanical component refs
  const rootRef = useRef();
  const bodyRef = useRef();
  const gripRef = useRef();
  const shutterBtnRef = useRef();
  const viewfinderRef = useRef();
  const dialsRef = useRef();
  const flashRef = useRef();
  const lcdGroupRef = useRef();
  const lcdScreenMatRef = useRef();
  const lensBarrelRef = useRef();
  const zoomRingRef = useRef();
  const focusRingRef = useRef();
  const apertureGroupRef = useRef();
  const bladeRefs = useRef([]);
  const glassFrontRef = useRef();
  const glassMidRef = useRef();
  const glassRearRef = useRef();
  const hoodRef = useRef();
  const flashGlassMatRef = useRef();

  const textures = useMemo(() => {
    return {
      leatherBump: createLeatherBumpTexture(),
      modeDial: createModeDialTexture(),
      lensMarkings: createLensMarkingsTexture(),
    };
  }, []);

  // Shared PBR Materials — Sony Alpha / Canon EOS R realism
  const materials = useMemo(() => {
    const magnesium = new THREE.MeshStandardMaterial({
      color: "#1B1C20",
      metalness: 0.68,
      roughness: 0.42,
      bumpMap: textures.leatherBump || undefined,
      bumpScale: 0.008,
    });

    const darkAnodized = new THREE.MeshStandardMaterial({
      color: "#111216",
      metalness: 0.8,
      roughness: 0.3,
    });

    const rubberGrip = new THREE.MeshStandardMaterial({
      color: "#161618",
      metalness: 0.06,
      roughness: 0.88,
      bumpMap: textures.leatherBump || undefined,
      bumpScale: 0.025,
    });

    const brushedTitanium = new THREE.MeshStandardMaterial({
      color: "#D3D7DE",
      metalness: 0.94,
      roughness: 0.2,
    });

    const champagneAccent = new THREE.MeshStandardMaterial({
      color: "#C9A77D",
      metalness: 0.9,
      roughness: 0.24,
    });

    const crimsonAccent = new THREE.MeshStandardMaterial({
      color: "#A82B24",
      metalness: 0.52,
      roughness: 0.34,
    });

    const opticalGlass = new THREE.MeshPhysicalMaterial({
      color: "#DCF1FF",
      metalness: 0.04,
      roughness: 0.03,
      transmission: 0.92,
      thickness: 0.48,
      ior: 1.54,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      iridescence: 0.95,
      iridescenceIOR: 1.38,
      transparent: true,
      opacity: 0.94,
    });

    const apertureBlade = new THREE.MeshStandardMaterial({
      color: "#1E2025",
      metalness: 0.78,
      roughness: 0.34,
      side: THREE.DoubleSide,
    });

    const sensorMat = new THREE.MeshPhysicalMaterial({
      color: "#14302C",
      metalness: 0.92,
      roughness: 0.07,
      iridescence: 1,
      iridescenceIOR: 1.48,
    });

    const lensBarrelMarkings = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      map: textures.lensMarkings || undefined,
      metalness: 0.72,
      roughness: 0.34,
    });

    const modeDialTop = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      map: textures.modeDial || undefined,
      metalness: 0.55,
      roughness: 0.35,
    });

    return {
      magnesium,
      darkAnodized,
      rubberGrip,
      brushedTitanium,
      champagneAccent,
      crimsonAccent,
      opticalGlass,
      apertureBlade,
      sensorMat,
      lensBarrelMarkings,
      modeDialTop,
    };
  }, [textures]);

  // Dynamic CanvasTexture for the Rear 3.2" LCD Screen
  const lcdCanvasRef = useRef(null);
  const lcdTextureRef = useRef(null);

  useEffect(() => {
    if (!lcdCanvasRef.current) {
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = 420;
      lcdCanvasRef.current = c;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      lcdTextureRef.current = tex;
      if (lcdScreenMatRef.current) {
        lcdScreenMatRef.current.map = tex;
        lcdScreenMatRef.current.emissiveMap = tex;
        lcdScreenMatRef.current.needsUpdate = true;
      }
    }
    const lcdCanvas = lcdCanvasRef.current;
    const lcdTexture = lcdTextureRef.current;
    if (!lcdCanvas || !lcdTexture) return;
    const ctx = lcdCanvas.getContext("2d");
    if (!ctx) return;

    const w = lcdCanvas.width;
    const h = lcdCanvas.height;

    const drawChrome = (isLit) => {
      ctx.fillStyle = "#0A0A0D";
      ctx.fillRect(0, 0, w, h);

      // Camera HUD bar at bottom
      ctx.fillStyle = "rgba(15, 14, 18, 0.9)";
      ctx.fillRect(0, h - 46, w, 46);
      ctx.strokeStyle = "rgba(201, 167, 125, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h - 46);
      ctx.lineTo(w, h - 46);
      ctx.stroke();

      ctx.fillStyle = isLit ? "#C9A77D" : "#555";
      ctx.font = "600 16px monospace";
      ctx.fillText("1/250s   f/2.8   ISO 200   RAW", 24, h - 17);
      ctx.textAlign = "right";
      ctx.fillStyle = isLit ? "#F5F0E7" : "#555";
      ctx.fillText("MR. KEMREWALA", w - 24, h - 17);
      ctx.textAlign = "left";
    };

    if (lcdContent.mode === "off") {
      drawChrome(false);
      ctx.fillStyle = "rgba(201, 167, 125, 0.25)";
      ctx.font = "600 18px monospace";
      ctx.textAlign = "center";
      ctx.fillText("STANDBY // FULL-FRAME OPTICS", w / 2, h / 2 - 12);
      ctx.textAlign = "left";
      lcdTexture.needsUpdate = true;
      return;
    }

    if (lcdContent.mode === "about" && lcdContent.imageUrl) {
      drawChrome(true);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        ctx.drawImage(img, 0, 0, w, h - 46);
        const grad = ctx.createLinearGradient(0, 0, 0, h - 46);
        grad.addColorStop(0, "rgba(0,0,0,0.35)");
        grad.addColorStop(0.5, "rgba(0,0,0,0)");
        grad.addColorStop(1, "rgba(0,0,0,0.65)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h - 46);

        ctx.fillStyle = "#C9A77D";
        ctx.font = "600 14px monospace";
        ctx.fillText("LIVE VIEW // BEHIND THE LENS", 24, 34);
        drawChrome(true);
        lcdTexture.needsUpdate = true;
      };
      img.src = lcdContent.imageUrl;
      return;
    }

    if (lcdContent.mode === "testimonial") {
      drawChrome(true);
      ctx.fillStyle = "#161412";
      ctx.fillRect(0, 0, w, h - 46);

      ctx.fillStyle = "#C9A77D";
      ctx.font = "600 15px monospace";
      ctx.fillText("CLIENT REVIEW // VERIFIED", 32, 46);

      const stars =
        "★".repeat(lcdContent.rating || 5) +
        "☆".repeat(5 - (lcdContent.rating || 5));
      ctx.font = "22px sans-serif";
      ctx.fillText(stars, 32, 86);

      ctx.fillStyle = "#F5F0E7";
      ctx.font = "italic 24px Georgia, serif";
      const words = `"${
        lcdContent.quote || "Every frame felt like cinema."
      }"`.split(" ");
      let line = "";
      let y = 142;
      const maxWidth = w - 64;
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + " ";
        if (ctx.measureText(testLine).width > maxWidth && i > 0) {
          ctx.fillText(line.trim(), 32, y);
          line = words[i] + " ";
          y += 34;
          if (y > h - 105) break;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), 32, y);

      ctx.fillStyle = "#C9A77D";
      ctx.font = "700 18px sans-serif";
      ctx.fillText(
        `— ${lcdContent.author || "MR. KEMREWALA Client"}`,
        32,
        h - 68
      );

      lcdTexture.needsUpdate = true;
    }
  }, [lcdContent]);

  // Dispose materials & textures on unmount
  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(textures).forEach((t) => t?.dispose());
      lcdTextureRef.current?.dispose();
    };
  }, [materials, textures]);

  // Smoothly interpolate camera rig & mechanical components at 60fps
  useFrame((state, delta) => {
    const rig = cameraRigRef.current;
    const t = state.clock.elapsedTime;
    const damp = Math.min(1, delta * 5.5);

    if (rootRef.current) {
      const targetRotX = rig.rotation[0] + pointerRef.current.y * 0.14;
      const targetRotY = rig.rotation[1] + pointerRef.current.x * 0.22;
      const targetRotZ = rig.rotation[2];

      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        rig.position[0],
        damp
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        rig.position[1] + Math.sin(t * 1.1) * 0.032,
        damp
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        rig.position[2],
        damp
      );

      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        damp
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        damp
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        targetRotZ,
        damp
      );

      const s = THREE.MathUtils.lerp(rootRef.current.scale.x, rig.scale, damp);
      rootRef.current.scale.setScalar(s);
    }

    const ex = rig.explode;

    if (bodyRef.current) {
      bodyRef.current.position.z = THREE.MathUtils.lerp(
        bodyRef.current.position.z,
        -ex * 0.35,
        damp
      );
    }

    if (gripRef.current) {
      gripRef.current.position.x = THREE.MathUtils.lerp(
        gripRef.current.position.x,
        0.9 + ex * 0.95,
        damp
      );
      gripRef.current.position.z = THREE.MathUtils.lerp(
        gripRef.current.position.z,
        0.16 + ex * 0.35,
        damp
      );
      gripRef.current.rotation.y = THREE.MathUtils.lerp(
        gripRef.current.rotation.y,
        ex * 0.18,
        damp
      );
    }

    if (rig.shutter > 0.001) {
      rig.shutter = Math.max(0, rig.shutter - delta * 4.5);
    }
    if (shutterBtnRef.current) {
      shutterBtnRef.current.position.y = 0.72 - rig.shutter * 0.045;
    }

    if (viewfinderRef.current) {
      viewfinderRef.current.position.y = THREE.MathUtils.lerp(
        viewfinderRef.current.position.y,
        0.86 + ex * 0.85,
        damp
      );
      viewfinderRef.current.position.z = THREE.MathUtils.lerp(
        viewfinderRef.current.position.z,
        -0.05 - ex * 0.2,
        damp
      );
    }

    if (dialsRef.current) {
      dialsRef.current.position.y = THREE.MathUtils.lerp(
        dialsRef.current.position.y,
        0.76 + ex * 1.05,
        damp
      );
      dialsRef.current.position.x = THREE.MathUtils.lerp(
        dialsRef.current.position.x,
        -ex * 0.35,
        damp
      );
      dialsRef.current.rotation.y = THREE.MathUtils.lerp(
        dialsRef.current.rotation.y,
        rig.zoom * 1.4,
        damp
      );
    }

    if (flashRef.current) {
      flashRef.current.position.y = THREE.MathUtils.lerp(
        flashRef.current.position.y,
        1.19 + ex * 1.25,
        damp
      );
      flashRef.current.position.z = THREE.MathUtils.lerp(
        flashRef.current.position.z,
        0.12 + ex * 0.25,
        damp
      );
    }
    if (flashGlassMatRef.current) {
      flashGlassMatRef.current.emissiveIntensity = 0.2 + rig.flash * 14;
    }

    if (lcdGroupRef.current) {
      lcdGroupRef.current.position.z = THREE.MathUtils.lerp(
        lcdGroupRef.current.position.z,
        -0.51 - ex * 1.15,
        damp
      );
      lcdGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        lcdGroupRef.current.rotation.x,
        ex * 0.12,
        damp
      );
    }
    if (lcdScreenMatRef.current) {
      const targetGlow = lcdContent.mode === "off" ? 0.18 : 1.12;
      lcdScreenMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        lcdScreenMatRef.current.emissiveIntensity,
        targetGlow,
        damp
      );
    }

    const zoomOffset = rig.zoom * 0.32;
    if (lensBarrelRef.current) {
      lensBarrelRef.current.position.z = THREE.MathUtils.lerp(
        lensBarrelRef.current.position.z,
        0.78 + ex * 0.95 + zoomOffset * 0.4,
        damp
      );
    }
    if (zoomRingRef.current) {
      zoomRingRef.current.position.z = THREE.MathUtils.lerp(
        zoomRingRef.current.position.z,
        0.95 + ex * 1.45 + zoomOffset * 0.6,
        damp
      );
      zoomRingRef.current.rotation.z = THREE.MathUtils.lerp(
        zoomRingRef.current.rotation.z,
        rig.zoom * 1.2 + rig.hoverTilt * 0.5,
        damp
      );
    }
    if (focusRingRef.current) {
      focusRingRef.current.position.z = THREE.MathUtils.lerp(
        focusRingRef.current.position.z,
        1.28 + ex * 1.95 + zoomOffset,
        damp
      );
      focusRingRef.current.rotation.z = THREE.MathUtils.lerp(
        focusRingRef.current.rotation.z,
        rig.focusAngle + pointerRef.current.x * 0.35,
        damp
      );
    }

    if (glassRearRef.current) {
      glassRearRef.current.position.z = THREE.MathUtils.lerp(
        glassRearRef.current.position.z,
        0.72 + ex * 1.25,
        damp
      );
    }
    if (glassMidRef.current) {
      glassMidRef.current.position.z = THREE.MathUtils.lerp(
        glassMidRef.current.position.z,
        1.1 + ex * 2.35 + zoomOffset * 0.7,
        damp
      );
    }
    if (glassFrontRef.current) {
      glassFrontRef.current.position.z = THREE.MathUtils.lerp(
        glassFrontRef.current.position.z,
        1.5 + ex * 2.85 + zoomOffset,
        damp
      );
    }
    if (hoodRef.current) {
      hoodRef.current.position.z = THREE.MathUtils.lerp(
        hoodRef.current.position.z,
        1.68 + ex * 3.45 + zoomOffset,
        damp
      );
    }

    if (apertureGroupRef.current) {
      apertureGroupRef.current.position.z = THREE.MathUtils.lerp(
        apertureGroupRef.current.position.z,
        1.18 + ex * 1.7 + zoomOffset * 0.5,
        damp
      );
    }
    const openAmount = THREE.MathUtils.clamp(rig.aperture, 0.04, 1);
    bladeRefs.current.forEach((blade, idx) => {
      if (!blade) return;
      const baseAngle = (idx / APERTURE_BLADE_COUNT) * Math.PI * 2;
      const closeSwing = (1 - openAmount) * 0.72;
      blade.rotation.z = baseAngle + closeSwing;
    });
  });

  return (
    <group
      ref={rootRef}
      onPointerOver={() => {
        cameraRigRef.current.hoverTilt = 1;
      }}
      onPointerOut={() => {
        cameraRigRef.current.hoverTilt = 0;
      }}
      onClick={(e) => {
        e.stopPropagation();
        triggerShutter();
      }}
    >
      {/* 1. MAIN MAGNESIUM BODY (SONY ALPHA / CANON EOS R CONTOURS) */}
      <group ref={bodyRef}>
        <RoundedBox
          args={[2.14, 1.38, 0.88]}
          radius={0.11}
          smoothness={5}
          castShadow
          receiveShadow
          material={materials.magnesium}
        />
        {/* Leatherette front wrap */}
        <RoundedBox
          args={[2.08, 1.04, 0.9]}
          position={[0, -0.08, 0]}
          radius={0.07}
          smoothness={4}
          material={materials.rubberGrip}
        />
        {/* Left-side I/O port covers (HDMI / USB-C / Mic) */}
        <RoundedBox
          args={[0.04, 0.84, 0.56]}
          position={[-1.07, -0.06, -0.02]}
          radius={0.015}
          material={materials.rubberGrip}
        />
        {/* Stainless bayonet lens mount & locking pin */}
        <mesh
          position={[0, -0.02, 0.45]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.64, 0.64, 0.06, 48]} />
        </mesh>
        {/* Signature copper/orange Alpha-style mount collar */}
        <mesh
          position={[0, -0.02, 0.445]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.champagneAccent}
        >
          <cylinderGeometry args={[0.655, 0.655, 0.02, 48]} />
        </mesh>
        <mesh
          position={[0, -0.02, 0.42]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.darkAnodized}
        >
          <cylinderGeometry args={[0.53, 0.53, 0.08, 48]} />
        </mesh>
        {/* Full-frame CMOS sensor */}
        <mesh position={[0, -0.02, 0.39]} material={materials.sensorMat}>
          <planeGeometry args={[0.58, 0.39]} />
        </mesh>
        {/* Lens release button & AF illuminator */}
        <mesh
          position={[-0.72, -0.18, 0.46]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.06, 0.06, 0.04, 24]} />
        </mesh>
        <mesh
          position={[0.68, 0.36, 0.46]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.crimsonAccent}
        >
          <cylinderGeometry args={[0.045, 0.045, 0.03, 18]} />
        </mesh>
        {/* Triangular strap lugs */}
        <mesh
          position={[-1.09, 0.44, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.055, 0.055, 0.08, 16]} />
        </mesh>
        <mesh
          position={[1.09, 0.44, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.055, 0.055, 0.08, 16]} />
        </mesh>
        {/* Rear control buttons (MENU, AF-ON, Joystick, D-Pad) */}
        <mesh
          position={[0.74, 0.42, -0.45]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.darkAnodized}
        >
          <cylinderGeometry args={[0.08, 0.08, 0.04, 20]} />
        </mesh>
        <mesh
          position={[0.74, 0.16, -0.46]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.05, 0.05, 0.06, 16]} />
        </mesh>
        <mesh
          position={[-0.74, 0.44, -0.45]}
          material={materials.darkAnodized}
        >
          <boxGeometry args={[0.16, 0.09, 0.03]} />
        </mesh>
      </group>

      {/* 2. SCULPTED ERGONOMIC GRIP + SHUTTER RELEASE */}
      <group ref={gripRef} position={[0.9, -0.04, 0.16]}>
        <RoundedBox
          args={[0.56, 1.32, 0.9]}
          radius={0.18}
          smoothness={5}
          castShadow
          material={materials.rubberGrip}
        />
        {/* Front command dial */}
        <mesh
          position={[0.02, 0.46, 0.43]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.darkAnodized}
        >
          <cylinderGeometry args={[0.135, 0.135, 0.08, 28]} />
        </mesh>
        {/* Shutter collar & release button */}
        <mesh position={[0.02, 0.67, 0.25]} material={materials.darkAnodized}>
          <cylinderGeometry args={[0.15, 0.16, 0.05, 28]} />
        </mesh>
        <mesh
          ref={shutterBtnRef}
          position={[0.02, 0.72, 0.25]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.105, 0.115, 0.08, 28]} />
        </mesh>
        {/* Movie Rec Button */}
        <mesh position={[-0.16, 0.7, 0.05]} material={materials.crimsonAccent}>
          <cylinderGeometry args={[0.045, 0.045, 0.04, 18]} />
        </mesh>
      </group>

      {/* 3. PENTAPRISM EVF HOUSING + HOT SHOE */}
      <group ref={viewfinderRef} position={[0, 0.86, -0.05]}>
        <RoundedBox
          args={[0.9, 0.42, 0.86]}
          radius={0.08}
          smoothness={4}
          castShadow
          material={materials.magnesium}
        />
        {/* Multi-interface hot shoe */}
        <mesh position={[0, 0.22, 0.04]} material={materials.brushedTitanium}>
          <boxGeometry args={[0.42, 0.03, 0.42]} />
        </mesh>
        {/* Rubber eyecup & optical glass */}
        <mesh
          position={[0, -0.02, -0.46]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.rubberGrip}
        >
          <cylinderGeometry args={[0.19, 0.21, 0.13, 32]} />
        </mesh>
        <mesh position={[0, -0.02, -0.48]} material={materials.opticalGlass}>
          <circleGeometry args={[0.12, 24]} />
        </mesh>
      </group>

      {/* 4. ENGRAVED TOP CONTROL DIALS */}
      <group ref={dialsRef} position={[0, 0.76, 0]}>
        {/* Mode Dial (Left) */}
        <mesh position={[-0.72, 0.02, -0.05]} material={materials.darkAnodized}>
          <cylinderGeometry args={[0.23, 0.24, 0.14, 36]} />
        </mesh>
        <mesh
          position={[-0.72, 0.092, -0.05]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.modeDialTop}
        >
          <circleGeometry args={[0.21, 36]} />
        </mesh>
        {/* Exposure Comp / Shutter Dial (Right) */}
        <mesh
          position={[0.68, 0.02, -0.08]}
          material={materials.brushedTitanium}
        >
          <cylinderGeometry args={[0.18, 0.19, 0.12, 32]} />
        </mesh>
        {/* Rear Control Wheel */}
        <mesh
          position={[0.74, -0.62, -0.47]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.darkAnodized}
        >
          <cylinderGeometry args={[0.21, 0.21, 0.05, 32]} />
        </mesh>
      </group>

      {/* 5. SPEEDLITE / FLASH UNIT */}
      <group ref={flashRef} position={[0, 1.19, 0.12]}>
        <RoundedBox
          args={[0.66, 0.24, 0.44]}
          radius={0.05}
          smoothness={3}
          material={materials.darkAnodized}
        />
        <mesh position={[0, 0, 0.225]}>
          <planeGeometry args={[0.52, 0.16]} />
          <meshStandardMaterial
            ref={flashGlassMatRef}
            color="#f5f7fa"
            emissive="#ffffff"
            emissiveIntensity={0.2}
            roughness={0.15}
            metalness={0.2}
          />
        </mesh>
      </group>

      {/* 6. REAR 3.2" ARTICULATED LCD SCREEN */}
      <group ref={lcdGroupRef} position={[-0.14, -0.06, -0.51]}>
        <RoundedBox
          args={[1.38, 0.94, 0.07]}
          radius={0.03}
          smoothness={3}
          material={materials.darkAnodized}
        />
        <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.26, 0.82]} />
          <meshStandardMaterial
            ref={lcdScreenMatRef}
            emissive="#ffffff"
            emissiveIntensity={0.2}
            roughness={0.1}
            metalness={0.1}
          />
        </mesh>
      </group>

      {/* 7. 24-70mm F/2.8 PRO LENS BARREL WITH MARKINGS */}
      <group ref={lensBarrelRef} position={[0, -0.02, 0.78]}>
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
          material={materials.lensBarrelMarkings}
        >
          <cylinderGeometry args={[0.62, 0.64, 0.56, 48]} />
        </mesh>
        {/* Champagne / Gold Pro Ring */}
        <mesh
          position={[0, 0, 0.22]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.champagneAccent}
        >
          <cylinderGeometry args={[0.635, 0.635, 0.04, 48]} />
        </mesh>
        {/* Crimson L-series / GM Accent */}
        <mesh
          position={[0, 0, -0.22]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.crimsonAccent}
        >
          <cylinderGeometry args={[0.645, 0.645, 0.028, 48]} />
        </mesh>
        {/* AF / MF & OSS Switches */}
        <mesh position={[-0.63, 0.08, 0]} material={materials.brushedTitanium}>
          <boxGeometry args={[0.05, 0.14, 0.22]} />
        </mesh>
      </group>

      {/* 8. KNURLED ZOOM RING */}
      <group ref={zoomRingRef} position={[0, -0.02, 0.95]}>
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
          material={materials.rubberGrip}
        >
          <cylinderGeometry args={[0.655, 0.655, 0.3, 48]} />
        </mesh>
        {Array.from({ length: 28 }).map((_, i) => {
          const angle = (i / 28) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.66, Math.sin(angle) * 0.66, 0]}
              rotation={[0, 0, angle]}
              material={materials.darkAnodized}
            >
              <boxGeometry args={[0.022, 0.028, 0.26]} />
            </mesh>
          );
        })}
      </group>

      {/* 9. PRECISION MANUAL FOCUS RING */}
      <group ref={focusRingRef} position={[0, -0.02, 1.28]}>
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
          material={materials.magnesium}
        >
          <cylinderGeometry args={[0.63, 0.64, 0.36, 48]} />
        </mesh>
        <mesh
          position={[0, 0, 0.16]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.champagneAccent}
        >
          <cylinderGeometry args={[0.638, 0.638, 0.024, 48]} />
        </mesh>
      </group>

      {/* 10. 9-BLADE MECHANICAL IRIS APERTURE */}
      <group ref={apertureGroupRef} position={[0, -0.02, 1.18]}>
        {Array.from({ length: APERTURE_BLADE_COUNT }).map((_, i) => {
          const angle = (i / APERTURE_BLADE_COUNT) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, 0, angle]}>
              <mesh
                ref={(el) => {
                  bladeRefs.current[i] = el;
                }}
                position={[0.32, 0.16, 0]}
                material={materials.apertureBlade}
              >
                <planeGeometry args={[0.42, 0.24]} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* 11. MULTI-COATED OPTICAL GLASS ELEMENTS */}
      <group ref={glassRearRef} position={[0, -0.02, 0.72]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.opticalGlass}>
          <cylinderGeometry args={[0.46, 0.46, 0.08, 40]} />
        </mesh>
      </group>

      <group ref={glassMidRef} position={[0, -0.02, 1.1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.opticalGlass}>
          <cylinderGeometry args={[0.5, 0.5, 0.09, 40]} />
        </mesh>
      </group>

      <group ref={glassFrontRef} position={[0, -0.02, 1.5]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.opticalGlass}>
          <cylinderGeometry args={[0.55, 0.55, 0.1, 48]} />
        </mesh>
        <mesh position={[0, 0, 0.05]} material={materials.darkAnodized}>
          <torusGeometry args={[0.56, 0.03, 16, 48]} />
        </mesh>
      </group>

      {/* 12. SCULPTED TULIP / PETAL LENS HOOD */}
      <group ref={hoodRef} position={[0, -0.02, 1.68]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.darkAnodized}>
          <cylinderGeometry args={[0.64, 0.61, 0.18, 48, 1, true]} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0.09]}
            rotation={[Math.PI / 2, 0, a]}
            material={materials.darkAnodized}
          >
            <cylinderGeometry
              args={[0.64, 0.63, 0.14, 24, 1, true, -0.45, 0.9]}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
