import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function NetworkSystem({ count = 200, intensity = 'normal' }) {
  const meshRef = useRef();
  const linesRef = useRef();
  const groupRef = useRef();
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const maxDistance = 3.5;

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const radius = 8;
      temp.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * radius * 2,
          (Math.random() - 0.5) * radius * 2,
          (Math.random() - 0.5) * radius * 2
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01,
          (Math.random() - 0.5) * 0.01
        )
      });
    }
    return temp;
  }, [count]);

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const maxLines = count * count;
    const positions = new Float32Array(maxLines * 6);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useFrame(() => {
    if (!meshRef.current || !linesRef.current) return;
    
    const speedMultiplier = intensity === 'accelerated' ? 3 : 1;
    let lineIndex = 0;
    const positions = linesRef.current.geometry.attributes.position.array;

    particles.forEach((particle, i) => {
      particle.position.addScaledVector(particle.velocity, speedMultiplier);

      const bounds = 10;
      if (Math.abs(particle.position.x) > bounds) particle.velocity.x *= -1;
      if (Math.abs(particle.position.y) > bounds) particle.velocity.y *= -1;
      if (Math.abs(particle.position.z) > bounds) particle.velocity.z *= -1;

      dummy.position.copy(particle.position);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      for (let j = i + 1; j < count; j++) {
        const p2 = particles[j];
        const dist = particle.position.distanceTo(p2.position);
        
        if (dist < maxDistance) {
          positions[lineIndex++] = particle.position.x;
          positions[lineIndex++] = particle.position.y;
          positions[lineIndex++] = particle.position.z;
          positions[lineIndex++] = p2.position.x;
          positions[lineIndex++] = p2.position.y;
          positions[lineIndex++] = p2.position.z;
        }
      }
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    
    for (let k = lineIndex; k < positions.length; k++) {
      positions[k] = 0;
    }
    linesRef.current.geometry.attributes.position.needsUpdate = true;
    linesRef.current.geometry.setDrawRange(0, lineIndex / 3);
    
    if (groupRef.current) {
        groupRef.current.rotation.y += 0.001 * speedMultiplier;
        groupRef.current.rotation.x += 0.0005 * speedMultiplier;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[null, null, count]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
      </instancedMesh>
      <lineSegments ref={linesRef} geometry={lineGeometry}>
        <lineBasicMaterial color="#06b6d4" transparent opacity={0.15} />
      </lineSegments>
    </group>
  );
}

export function CityNetwork({ intensity = 'normal' }) {
  return (
    <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, #0a1628 0%, #050a12 100%)' }}>
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#22c55e" />
        <NetworkSystem count={200} intensity={intensity} />
      </Canvas>
    </div>
  );
}

export default CityNetwork;
