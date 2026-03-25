/* eslint-disable react/no-unknown-property */
'use client';
import { useEffect, useRef, useState, useMemo } from 'react';
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import * as THREE from 'three';

import './Lanyard.css';

extend({ MeshLineGeometry, MeshLineMaterial });

/**
 * Procedural Game Vault card – no external GLB needed.
 * Creates a rectangular card with the Game Vault branding.
 */
function ProceduralCard({ isMobile }) {
  const cardTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#0a0a1a');
    grad.addColorStop(0.5, '#0d0d2b');
    grad.addColorStop(1, '#05050f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 720);

    // Border glow
    ctx.strokeStyle = 'rgba(0,212,255,0.3)';
    ctx.lineWidth = 4;
    ctx.roundRect(8, 8, 496, 704, 16);
    ctx.stroke();

    // Inner border
    ctx.strokeStyle = 'rgba(167,139,250,0.15)';
    ctx.lineWidth = 1;
    ctx.roundRect(20, 20, 472, 680, 12);
    ctx.stroke();

    // Scan lines
    ctx.fillStyle = 'rgba(0,212,255,0.02)';
    for (let y = 0; y < 720; y += 4) {
      ctx.fillRect(0, y, 512, 2);
    }

    // Logo area glow
    const logoGrad = ctx.createRadialGradient(256, 200, 10, 256, 200, 150);
    logoGrad.addColorStop(0, 'rgba(0,212,255,0.1)');
    logoGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = logoGrad;
    ctx.fillRect(0, 50, 512, 300);

    // GAME text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 72px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('GAME', 256, 180);

    // VAULT text
    ctx.fillStyle = '#00d4ff';
    ctx.shadowColor = 'rgba(0,212,255,0.5)';
    ctx.shadowBlur = 20;
    ctx.fillText('VAULT', 256, 260);
    ctx.shadowBlur = 0;

    // Decorative line
    const lineGrad = ctx.createLinearGradient(80, 0, 432, 0);
    lineGrad.addColorStop(0, 'transparent');
    lineGrad.addColorStop(0.5, 'rgba(0,212,255,0.6)');
    lineGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, 320);
    ctx.lineTo(432, 320);
    ctx.stroke();

    // ID Badge text
    ctx.font = '600 18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.letterSpacing = '4px';
    ctx.fillText('PLAYER ACCESS', 256, 380);

    // Badge number
    ctx.font = 'bold 36px "Courier New", monospace';
    ctx.fillStyle = 'rgba(167,139,250,0.7)';
    ctx.fillText('#00001', 256, 430);

    // Bottom decoration
    ctx.font = '12px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillText('AUTHORIZED MEMBER', 256, 640);

    // Small diamond decoration
    ctx.fillStyle = 'rgba(0,212,255,0.4)';
    ctx.beginPath();
    ctx.moveTo(256, 580);
    ctx.lineTo(264, 588);
    ctx.lineTo(256, 596);
    ctx.lineTo(248, 588);
    ctx.closePath();
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 16;
    return texture;
  }, []);

  const bandTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Band gradient
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, '#0d0d2b');
    grad.addColorStop(0.3, '#1a1040');
    grad.addColorStop(0.5, '#0d0d2b');
    grad.addColorStop(0.7, '#1a1040');
    grad.addColorStop(1, '#0d0d2b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 64);

    // Subtle pattern
    ctx.fillStyle = 'rgba(0,212,255,0.08)';
    for (let x = 0; x < 256; x += 16) {
      ctx.fillRect(x, 0, 8, 64);
    }

    // Text on band
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillStyle = 'rgba(0,212,255,0.4)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let x = 32; x < 256; x += 80) {
      ctx.fillText('VAULT', x, 32);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }, []);

  return { cardTexture, bandTexture };
}

export default function Lanyard({
  position = [0, 0, 30],
  gravity = [0, -40, 0],
  fov = 20,
  transparent = true
}) {
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="lanyard-wrapper">
      <Canvas
        camera={{ position, fov }}
        dpr={[1, isMobile ? 1.5 : 2]}
        gl={{ alpha: transparent }}
        onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1)}
      >
        <ambientLight intensity={Math.PI} />
        <Physics gravity={gravity} timeStep={isMobile ? 1 / 30 : 1 / 60}>
          <Band isMobile={isMobile} />
        </Physics>
        <Environment blur={0.75}>
          <Lightformer
            intensity={2}
            color="white"
            position={[0, -1, 5]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[-1, -1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[1, 1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={10}
            color="white"
            position={[-10, 0, 14]}
            rotation={[0, Math.PI / 2, Math.PI / 3]}
            scale={[100, 10, 1]}
          />
        </Environment>
      </Canvas>
    </div>
  );
}

function Band({ maxSpeed = 50, minSpeed = 0, isMobile = false }) {
  const band = useRef(null);
  const fixed = useRef(null);
  const j1 = useRef(null);
  const j2 = useRef(null);
  const j3 = useRef(null);
  const card = useRef(null);

  const vec = new THREE.Vector3();
  const ang = new THREE.Vector3();
  const rot = new THREE.Vector3();
  const dir = new THREE.Vector3();

  const segmentProps = {
    type: 'dynamic',
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4
  };

  const { cardTexture, bandTexture } = ProceduralCard({ isMobile });

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()])
  );
  const [dragged, drag] = useState(false);
  const [hovered, hover] = useState(false);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.45, 0]
  ]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (dragged && typeof dragged !== 'boolean') {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach(ref => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z
      });
    }
    if (fixed.current) {
      [j1, j2].forEach(ref => {
        if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation());
        const clampedDistance = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(ref.current.translation())));
        ref.current.lerped.lerp(
          ref.current.translation(),
          delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed))
        );
      });
      curve.points[0].copy(j3.current.translation());
      curve.points[1].copy(j2.current.lerped);
      curve.points[2].copy(j1.current.lerped);
      curve.points[3].copy(fixed.current.translation());
      band.current.geometry.setPoints(curve.getPoints(isMobile ? 16 : 32));
      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
    }
  });

  curve.curveType = 'chordal';

  return (
    <>
      <group position={[0, 4, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e) => {
              e.target.releasePointerCapture(e.pointerId);
              drag(false);
            }}
            onPointerDown={(e) => {
              e.target.setPointerCapture(e.pointerId);
              drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation())));
            }}
          >
            {/* Procedural card - front */}
            <mesh>
              <planeGeometry args={[0.71, 1.0]} />
              <meshPhysicalMaterial
                map={cardTexture}
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.15}
                roughness={0.3}
                metalness={0.5}
              />
            </mesh>
            {/* Card back */}
            <mesh rotation={[0, Math.PI, 0]} position={[0, 0, -0.005]}>
              <planeGeometry args={[0.71, 1.0]} />
              <meshPhysicalMaterial
                color="#0a0a1a"
                clearcoat={isMobile ? 0 : 0.5}
                clearcoatRoughness={0.3}
                roughness={0.5}
                metalness={0.3}
              />
            </mesh>
            {/* Clip */}
            <mesh position={[0, 0.52, 0.01]}>
              <boxGeometry args={[0.15, 0.06, 0.02]} />
              <meshStandardMaterial color="#888" metalness={0.9} roughness={0.3} />
            </mesh>
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          useMap
          map={bandTexture}
          repeat={[-4, 1]}
          lineWidth={1}
        />
      </mesh>
    </>
  );
}
