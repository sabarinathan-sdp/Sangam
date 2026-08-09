import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function CityGrid() {
  const groupRef = useRef();

  const buildingCount = 30;
  const buildings = useMemo(() => {
    const temp = [];
    for (let i = 0; i < buildingCount; i++) {
      const height = Math.random() * 3 + 0.5;
      temp.push({
        position: [(Math.random() - 0.5) * 15, height / 2, (Math.random() - 0.5) * 15],
        scale: [0.5, height, 0.5],
        pulseSpeed: Math.random() * 0.05 + 0.01,
        color: Math.random() > 0.5 ? '#22c55e' : '#06b6d4',
      });
    }
    return temp;
  }, [buildingCount]);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002;
    }
  });

  return (
    <group ref={groupRef} position={[0, -2, 0]}>
      {/* Base Grid */}
      <gridHelper args={[20, 20, '#06b6d4', '#06b6d4']} position={[0, 0.01, 0]} material-opacity={0.2} material-transparent={true} />

      {/* Buildings */}
      {buildings.map((b, i) => (
        <group key={i} position={b.position}>
          <mesh scale={b.scale}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#0a1628" transparent opacity={0.8} />
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(1, 1, 1)]} />
              <lineBasicMaterial color="#06b6d4" transparent opacity={0.3} />
            </lineSegments>
          </mesh>
          <GlowingNode position={[0, b.scale[1] / 2 + 0.1, 0]} color={b.color} pulseSpeed={b.pulseSpeed} />
        </group>
      ))}

      {/* Data arcs between a few node pairs */}
      <DataArcs buildings={buildings} />
      {/* Ground radar sweep */}
      <RadarSweep />
      {/* Central holographic pillar */}
      <CentralPillar />
    </group>
  );
}

function GlowingNode({ position, color, pulseSpeed }) {
  const materialRef = useRef();

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.emissiveIntensity = 0.5 + Math.sin(clock.getElapsedTime() * pulseSpeed * 100) * 0.5;
    }
  });

  return (
    <mesh position={position}>
      <sphereGeometry args={[0.1, 8, 8]} />
      <meshStandardMaterial ref={materialRef} color={color} emissive={color} emissiveIntensity={1} toneMapped={false} />
    </mesh>
  );
}

function DataArcs({ buildings }) {
  const arcs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < buildings.length - 1; i += 3) {
      const a = buildings[i];
      const b = buildings[i + 1];
      if (!b) break;
      const points = [];
      const start = new THREE.Vector3(a.position[0], a.position[1] + a.scale[1] / 2, a.position[2]);
      const end = new THREE.Vector3(b.position[0], b.position[1] + b.scale[1] / 2, b.position[2]);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += Math.abs(start.distanceTo(end)) * 0.3 + 0.8;
      for (let t = 0; t <= 1; t += 0.05) {
        // quadratic bezier
        const p = new THREE.Vector3()
          .copy(start).multiplyScalar((1 - t) * (1 - t))
          .add(mid.clone().multiplyScalar(2 * (1 - t) * t))
          .add(end.clone().multiplyScalar(t * t));
        points.push(p);
      }
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      pairs.push(geo);
    }
    return pairs;
  }, [buildings]);

  return (
    <>
      {arcs.map((geo, i) => (
        <line key={i} geometry={geo}>
          <lineBasicMaterial color="#22c55e" transparent opacity={i % 2 ? 0.15 : 0.3} />
        </line>
      ))}
    </>
  );
}

function RadarSweep() {
  const meshRef = useRef();
  const groupRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.6;
    }
    if (meshRef.current) {
      meshRef.current.material.opacity = 0.35;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.02, 0]}>
      <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6, 48]} />
        <meshBasicMaterial color="#22c55e" transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function CentralPillar() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 2) * 0.12;
      ref.current.scale.y = 1;
      ref.current.material.emissiveIntensity = 0.5 + Math.sin(clock.getElapsedTime() * 3) * 0.3;
    }
  });
  return (
    <mesh ref={ref} position={[0, 1.5, 0]}>
      <cylinderGeometry args={[0.04, 0.06, 3, 8]} />
      <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.9} toneMapped={false} transparent opacity={0.7} />
    </mesh>
  );
}

export function DashboardScene() {
  return (
    <div style={{ height: '200px', width: '100%', position: 'absolute', top: 0, left: 0, zIndex: -1, overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 6, 12], fov: 45 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.25} />
        <pointLight position={[5, 10, 5]} intensity={0.9} color="#22c55e" />
        <pointLight position={[-5, 4, 6]} intensity={0.4} color="#06b6d4" />
        <CityGrid />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#050a12]" style={{ pointerEvents: 'none' }} />
    </div>
  );
}

export default DashboardScene;
