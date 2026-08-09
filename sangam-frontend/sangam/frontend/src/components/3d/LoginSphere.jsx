import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Premium holographic authentication environment.
 * A slowly rotating wireframe sphere with a glowing nucleus, orbiting data
 * nodes and a gridded floor. Pure math + geometry, no external textures, so
 * it renders reliably on any WebGL device. Animation is always running and
 * intentionally subtle so the login panel stays readable on top.
 */
function HolographicSphere({ intensity = 'normal' }) {
  const groupRef = useRef();
  const nucleusRef = useRef();
  const orbitRef = useRef();
  const ringRefs = useRef([]);

  const speed = intensity === 'accelerated' ? 2.2 : 1;

  // Orbit rings (latitudes) made from line segments
  const rings = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 3; i++) {
      const points = [];
      const radius = 1.6;
      const segments = 96;
      for (let j = 0; j <= segments; j++) {
        const theta = (j / segments) * Math.PI * 2;
        // flatten into a ring at a given height
        const y = (i - 1) * 0.55;
        const r = Math.sqrt(Math.max(0, radius * radius - y * y));
        points.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      temp.push(geo);
    }
    return temp;
  }, []);

  // Orbiting nodes
  const nodes = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const radius = 2.1 + (i % 3) * 0.25;
      const speed = 0.3 + (i % 5) * 0.08;
      temp.push({ angle, radius, speed, y: (i % 3) - 1, size: 0.05 + (i % 4) * 0.02 });
    }
    return temp;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.0016 * speed;
      groupRef.current.rotation.x = Math.sin(t * 0.15) * 0.12;
    }
    if (nucleusRef.current) {
      const m = nucleusRef.current.material;
      m.emissiveIntensity = 1.2 + Math.sin(t * 2) * 0.5;
      nucleusRef.current.scale.setScalar(1 + Math.sin(t * 1.6) * 0.05);
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.y = t * 0.4 * speed;
      orbitRef.current.rotation.x = 0.4;
    }
    ringRefs.current.forEach((ring, i) => {
      if (ring) ring.rotation.y = t * (0.05 + i * 0.02) * speed;
    });
  });

  return (
    <group ref={groupRef}>
      {/* Core wireframe sphere */}
      <mesh>
        <icosahedronGeometry args={[1.6, 2]} />
        <meshBasicMaterial color="#22c55e" wireframe transparent opacity={0.35} />
      </mesh>

      {/* Glowing nucleus */}
      <mesh ref={nucleusRef}>
        <sphereGeometry args={[0.5, 24, 24]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.4} toneMapped={false} />
      </mesh>

      {/* Latitude rings */}
      {rings.map((geo, i) => (
        <line key={i} ref={(el) => (ringRefs.current[i] = el)} geometry={geo}>
          <lineBasicMaterial color="#34d399" transparent opacity={0.25} />
        </line>
      ))}

      {/* Orbiting node shell (rotates independently) */}
      <group ref={orbitRef}>
        {nodes.map((n, i) => (
          <mesh key={i} position={[Math.cos(n.angle) * n.radius, n.y * 0.7, Math.sin(n.angle) * n.radius]}>
            <sphereGeometry args={[n.size, 10, 10]} />
            <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.9} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function GridFloor() {
  const gridRef = useRef();
  useFrame(({ clock }) => {
    if (gridRef.current) {
      gridRef.current.position.y = -2.4 - (clock.getElapsedTime() * 0.15) % 1;
    }
  });
  return (
    <gridHelper
      ref={gridRef}
      args={[30, 40, '#22c55e', '#0e3b24']}
      position={[0, -2.4, 0]}
    />
  );
}

export function LoginSphere({ intensity = 'normal' }) {
  return (
    <div
      className="absolute inset-0"
      style={{ background: 'radial-gradient(ellipse at center, #0b1a2e 0%, #050a12 100%)' }}
      aria-hidden="true"
    >
      <Canvas camera={{ position: [0, 0, 6], fov: 55 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[6, 6, 6]} intensity={0.8} color="#22c55e" />
        <pointLight position={[-6, -4, 4]} intensity={0.4} color="#06b6d4" />
        <HolographicSphere intensity={intensity} />
        <GridFloor />
      </Canvas>
    </div>
  );
}

export default LoginSphere;
