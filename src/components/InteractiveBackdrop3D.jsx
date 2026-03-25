import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useEffect, useMemo, useRef, useState } from 'react';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(!!mq.matches);
    update();
    if (mq.addEventListener) mq.addEventListener('change', update);
    else mq.addListener(update);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', update);
      else mq.removeListener(update);
    };
  }, []);

  return reduced;
}

function ParticleLayer({
  count,
  radius,
  size,
  speed,
  colorA,
  colorB,
  pointerRef,
  targetRef,
  reducedMotion,
  opacity = 0.85,
}) {
  const groupRef = useRef(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const c1 = new THREE.Color(colorA);
    const c2 = new THREE.Color(colorB);

    // Distribute points in a sphere shell-ish volume.
    for (let i = 0; i < count; i += 1) {
      const ix = i * 3;

      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);

      // Bias toward the edges a little for a more “volumetric” feel.
      const r = radius * (0.55 + Math.pow(Math.random(), 0.65) * 0.45);

      pos[ix] = r * Math.sin(phi) * Math.cos(theta);
      pos[ix + 1] = r * Math.cos(phi);
      pos[ix + 2] = r * Math.sin(phi) * Math.sin(theta);

      const t = (Math.sin(theta) * 0.5 + 0.5) * 0.6 + (Math.cos(phi) * 0.5 + 0.5) * 0.4;
      const c = c1.clone().lerp(c2, t);

      col[ix] = c.r;
      col[ix + 1] = c.g;
      col[ix + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, [count, radius, colorA, colorB]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, [positions, colors]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    // Smooth pointer so motion feels “alive”.
    const p = pointerRef.current;
    p.x = THREE.MathUtils.lerp(p.x, targetRef.current.x, 1 - Math.pow(0.0001, delta));
    p.y = THREE.MathUtils.lerp(p.y, targetRef.current.y, 1 - Math.pow(0.0001, delta));

    if (reducedMotion) {
      groupRef.current.rotation.x = p.y * 0.08;
      groupRef.current.rotation.y = p.x * 0.12;
      return;
    }

    const time = clock.getElapsedTime();
    groupRef.current.rotation.x = p.y * 0.22 + Math.sin(time * speed) * 0.06;
    groupRef.current.rotation.y = p.x * 0.28 + Math.cos(time * speed * 0.9) * 0.08;

    // Optional subtle breathing of the cloud.
    const s = 1 + Math.sin(time * speed * 0.7) * 0.03;
    groupRef.current.scale.setScalar(s);
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry}>
        <pointsMaterial
          attach="material"
          vertexColors
          size={size}
          sizeAttenuation
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

function NeonOrbs({ pointerRef, targetRef, reducedMotion }) {
  const groupRef = useRef(null);

  // Keep positions stable; animate with time + pointer.
  const orbs = useMemo(
    () => [
      { p: new THREE.Vector3(3.2, 1.2, -1.8), r: 0.75, c: '#e8c06a' },
      { p: new THREE.Vector3(-2.9, 0.6, 2.1), r: 0.95, c: '#22d3ee' },
      { p: new THREE.Vector3(0.6, -1.8, 1.5), r: 0.6, c: '#a78bfa' },
      { p: new THREE.Vector3(-0.5, 2.2, -2.4), r: 0.8, c: '#4a00ff' },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    const t = clock.getElapsedTime();
    const p = pointerRef.current;
    const tr = targetRef.current;

    const tx = (tr.x || 0) * 0.55;
    const ty = (tr.y || 0) * 0.55;

    groupRef.current.rotation.x = reducedMotion ? ty * 0.05 : ty * 0.08 + Math.sin(t * 0.8) * 0.05;
    groupRef.current.rotation.y = reducedMotion ? tx * 0.06 : tx * 0.1 + Math.cos(t * 0.65) * 0.05;

    // Animate each orb with slight “orbit” to feel alive.
    const g = groupRef.current;
    for (let i = 0; i < g.children.length; i += 1) {
      const mesh = g.children[i];
      const base = orbs[i].p;
      const s = reducedMotion ? 0.2 : 0.45;
      const ox = Math.sin(t * (0.35 + i * 0.08)) * base.z * 0.08 * s;
      const oy = Math.cos(t * (0.3 + i * 0.06)) * base.x * 0.08 * s;

      mesh.position.x = base.x + p.x * 0.6 + ox;
      mesh.position.y = base.y - p.y * 0.4 + oy;
      const zWave = Math.sin(t * (0.25 + i * 0.1)) * 0.25 * s;
      mesh.position.z = base.z + zWave;
    }
  });

  return (
    <group ref={groupRef}>
      {orbs.map((o, idx) => (
        <mesh key={idx} position={o.p}>
          <sphereGeometry args={[o.r, 22, 22]} />
          <meshStandardMaterial
            color={o.c}
            emissive={new THREE.Color(o.c)}
            emissiveIntensity={2.2}
            roughness={0.15}
            metalness={0.15}
            transparent
            opacity={0.9}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export function InteractiveBackdrop3D() {
  const reducedMotion = usePrefersReducedMotion();
  const pointerRef = useRef({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1; // [-1, 1]
      const y = -((e.clientY / window.innerHeight) * 2 - 1); // [-1, 1] with up positive
      targetRef.current.x = x;
      targetRef.current.y = y;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <Canvas
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
      }}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 10], fov: 60 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      }}
    >
      <fog attach="fog" args={['#05060c', 10, 34]} />
      <ambientLight intensity={0.65} />
      <pointLight position={[8, 6, 2]} intensity={1.1} color="#22d3ee" />
      <pointLight position={[-7, -5, -2]} intensity={0.9} color="#a78bfa" />

      <ParticleLayer
        count={3400}
        radius={7.1}
        speed={0.62}
        size={0.055}
        colorA="#4a00ff"
        colorB="#00aaff"
        pointerRef={pointerRef}
        targetRef={targetRef}
        reducedMotion={reducedMotion}
        opacity={0.92}
      />
      <ParticleLayer
        count={2100}
        radius={5.2}
        speed={0.9}
        size={0.07}
        colorA="#22d3ee"
        colorB="#a78bfa"
        pointerRef={pointerRef}
        targetRef={targetRef}
        reducedMotion={reducedMotion}
        opacity={0.8}
      />
      <NeonOrbs
        pointerRef={pointerRef}
        targetRef={targetRef}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}

