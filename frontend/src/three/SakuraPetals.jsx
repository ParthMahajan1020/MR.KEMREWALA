import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PETAL_COLORS = [
  "#f7d5dc",
  "#f2b8c6",
  "#fce8ec",
  "#efa9ba",
  "#f9dfe5",
];

function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.055, 0.03, 0.085, 0.11, 0.045, 0.18);
  shape.lineTo(0.012, 0.155);
  shape.lineTo(0, 0.175);
  shape.lineTo(-0.012, 0.155);
  shape.lineTo(-0.045, 0.18);
  shape.bezierCurveTo(-0.085, 0.11, -0.055, 0.03, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const cup = x * x * 4.5 - Math.sin(y * 12) * 0.012;
    pos.setZ(i, cup);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function SakuraPetals({ count = 52 }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(() => createPetalGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.68,
        metalness: 0.02,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
      }),
    []
  );

  const petals = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.2) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 2.4) * 43758.5453;
      const s3 = Math.sin(i * 39.425 + 3.7) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      arr.push({
        x: (r1 - 0.5) * 14,
        startOffset: r2 * 11,
        z: (r3 - 0.5) * 6.5 - 0.5,
        fallSpeed: 0.34 + r1 * 0.36,
        swayAmp: 0.25 + r2 * 0.45,
        swayFreq: 0.55 + r3 * 0.65,
        phase: r1 * Math.PI * 2,
        rotX: r2 * Math.PI,
        rotY: r3 * Math.PI,
        rotZ: r1 * Math.PI,
        rotSpeedX: (r1 - 0.5) * 0.9,
        rotSpeedY: (r2 - 0.5) * 1.1,
        rotSpeedZ: (r3 - 0.5) * 0.7,
        scale: 0.55 + r2 * 0.72,
        color: new THREE.Color(PETAL_COLORS[i % PETAL_COLORS.length]),
      });
    }
    return arr;
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    petals.forEach((p, idx) => {
      mesh.setColorAt(idx, p.color);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [petals]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      const y = 5.5 - ((p.startOffset + t * p.fallSpeed) % 11);
      const windX = Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      const windZ = Math.cos(t * p.swayFreq * 0.7 + p.phase) * 0.18;

      dummy.position.set(p.x + windX, y, p.z + windZ);
      dummy.rotation.set(
        p.rotX + t * p.rotSpeedX,
        p.rotY + t * p.rotSpeedY,
        p.rotZ + t * p.rotSpeedZ
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
