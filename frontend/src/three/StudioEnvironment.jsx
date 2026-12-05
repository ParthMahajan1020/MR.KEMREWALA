import { useEffect, useMemo } from "react";
import * as THREE from "three";

const BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    // Soft edge fade using view-space fresnel so cone edges dissolve naturally
    float fresnel = pow(abs(dot(vNormalView, viewDir)), 1.65);
    // Fade from source (top, vUv.y = 1) down toward floor (vUv.y = 0)
    float axial = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
    float alpha = fresnel * axial * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function createCarpetTextures() {
  if (typeof document === "undefined") return { colorMap: null, bumpMap: null };

  const w = 512;
  const h = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  if (!cCtx || !bCtx) return { colorMap: null, bumpMap: null };

  // Warm ivory-beige base
  cCtx.fillStyle = "#EAE1D3";
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, w, h);

  // Subtle woven linen/bouclé cross-hatch & organic variation
  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const n = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const weave = ((x + y) % 6 === 0) ? 10 : -8;
      const shade = Math.floor(228 + weave + (n - 0.5) * 14);
      const r = Math.min(255, shade + 6);
      const g = Math.min(255, shade - 2);
      const b = Math.min(255, shade - 16);
      cCtx.fillStyle = `rgb(${r},${g},${b})`;
      cCtx.fillRect(x, y, 3, 3);

      const bVal = Math.floor(128 + weave * 2.5 + (n - 0.5) * 34);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(x, y, 3, 3);
    }
  }

  // Subtle champagne editorial border trim
  cCtx.strokeStyle = "rgba(182, 152, 118, 0.38)";
  cCtx.lineWidth = 10;
  cCtx.strokeRect(22, 16, w - 44, h - 32);

  cCtx.strokeStyle = "rgba(167, 123, 85, 0.22)";
  cCtx.lineWidth = 3;
  cCtx.strokeRect(36, 28, w - 72, h - 56);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(1, 2);
  colorMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 6);

  return { colorMap, bumpMap };
}

function createCarpetGeometry() {
  const geo = new THREE.PlaneGeometry(5.8, 12.0, 48, 72);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // Subtle natural fabric folds & gentle edge settle
    const fold1 = Math.sin(x * 1.45 + z * 0.65) * 0.018;
    const fold2 = Math.cos(z * 1.15 - x * 0.8) * 0.011;
    const edgeDrop = Math.pow(Math.abs(x) / 2.9, 3) * 0.015;
    pos.setY(i, fold1 + fold2 - edgeDrop);
  }

  geo.computeVertexNormals();
  return geo;
}

function StudioSpotlightRig({ side = "left", isMobile = false }) {
  const isLeft = side === "left";
  const xPos = isLeft ? (isMobile ? -3.4 : -4.6) : (isMobile ? 3.4 : 4.6);
  const pos = [xPos, 2.75, -1.4];
  const targetPos = [0, -0.5, 0.2];

  // Calculate orientation from pos toward targetPos
  const { quaternion, beamCenter, beamLength } = useMemo(() => {
    const start = new THREE.Vector3(...pos);
    const end = new THREE.Vector3(...targetPos);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const dirNorm = dir.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, -1, 0),
      dirNorm
    );
    const mid = new THREE.Vector3().addVectors(start, dir.multiplyScalar(0.52));
    return { quaternion: quat, beamCenter: mid, beamLength: len * 0.96 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xPos]);

  const beamUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#FFF4E0") },
      uOpacity: { value: isMobile ? 0.055 : 0.075 },
    }),
    [isMobile]
  );

  // Target object for SpotLight
  const targetObj = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, -0.55, 0.2);
    return obj;
  }, []);

  return (
    <group>
      <primitive object={targetObj} />

      {/* Warm White Studio SpotLight pointing diagonally toward center */}
      <spotLight
        position={pos}
        target={targetObj}
        angle={0.48}
        penumbra={0.94}
        intensity={isMobile ? 28 : 34}
        distance={16}
        decay={1.45}
        color="#FFF3DF"
        castShadow={!isMobile}
        shadow-mapSize={[512, 512]}
      />

      {/* Physical Studio Softbox / Spotlight Housing */}
      <group position={pos} quaternion={quaternion}>
        {/* Back anodized housing */}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.22, 0.38, 0.28, 24]} />
          <meshStandardMaterial
            color="#1E1D1B"
            metalness={0.78}
            roughness={0.32}
          />
        </mesh>
        {/* Warm diffuser softbox face */}
        <mesh position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.35, 24]} />
          <meshStandardMaterial
            color="#FFF8EC"
            emissive="#FFF1D6"
            emissiveIntensity={1.35}
            roughness={0.4}
          />
        </mesh>
        {/* Mounting bracket yoke */}
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.24, 12]} />
          <meshStandardMaterial color="#3A3733" metalness={0.85} roughness={0.3} />
        </mesh>
      </group>

      {/* Subtle Volumetric Light Beam */}
      <mesh position={beamCenter} quaternion={quaternion}>
        <cylinderGeometry args={[0.32, 2.35, beamLength, 32, 1, true]} />
        <shaderMaterial
          vertexShader={BEAM_VERTEX_SHADER}
          fragmentShader={BEAM_FRAGMENT_SHADER}
          uniforms={beamUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export default function StudioEnvironment({ isMobile = false }) {
  const carpetGeometry = useMemo(() => createCarpetGeometry(), []);
  const { colorMap, bumpMap } = useMemo(() => createCarpetTextures(), []);

  useEffect(() => {
    return () => {
      carpetGeometry.dispose();
      colorMap?.dispose();
      bumpMap?.dispose();
    };
  }, [carpetGeometry, colorMap, bumpMap]);

  return (
    <group>
      {/* Seamless Warm Cream Studio Floor */}
      <mesh
        position={[0, -1.78, -1.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial
          color="#EFE8DC"
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Woven Luxury Studio Carpet / Rug extending from foreground to center background */}
      <mesh
        geometry={carpetGeometry}
        position={[0, -1.75, -0.8]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#FFFFFF"
          map={colorMap || undefined}
          bumpMap={bumpMap || undefined}
          bumpScale={0.018}
          roughness={0.95}
          metalness={0.01}
        />
      </mesh>

      {/* Subtle Soft Contact Shadow beneath Carpet & Center Stage */}
      <mesh position={[0, -1.77, -0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.1, 12.3]} />
        <meshBasicMaterial
          color="#C9BCA8"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>

      {/* Left & Right Diagonal Professional Studio Spotlights */}
      <StudioSpotlightRig side="left" isMobile={isMobile} />
      <StudioSpotlightRig side="right" isMobile={isMobile} />
    </group>
  );
}
