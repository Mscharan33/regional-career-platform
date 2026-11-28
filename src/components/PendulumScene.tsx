import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Float,
  Environment,
  ContactShadows,
  MeshTransmissionMaterial,
} from '@react-three/drei';
import * as THREE from 'three';

/* The swinging pendulum: a thin metallic thread from a pivot, with a
   glassy chrome sphere at the end. Subtle cursor-based parallax tilts the
   whole rig so the user feels the 3D space. */

function PendulumRig({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const pivot = useRef<THREE.Group>(null);
  const bob = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);

  // Pendulum physics-ish swing: theta = A * cos(omega t)
  const swing = useRef({ A: 0.32, omega: 1.15, t: 0 });

  useFrame((_, delta) => {
    swing.current.t += delta;
    const { A, omega, t } = swing.current;
    const theta = A * Math.cos(omega * t);
    if (pivot.current) {
      pivot.current.rotation.z = theta;
    }
    // gentle parallax tilt toward pointer
    if (group.current) {
      const targetX = pointer.current.y * 0.18;
      const targetY = pointer.current.x * 0.32;
      group.current.rotation.x += (targetX - group.current.rotation.x) * 0.05;
      group.current.rotation.y += (targetY - group.current.rotation.y) * 0.05;
    }
    // subtle bob self-rotation
    if (bob.current) {
      bob.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={group}>
      {/* anchor point (small ceiling mount) */}
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.08, 32]} />
        <meshStandardMaterial color="#0b1220" metalness={0.9} roughness={0.25} />
      </mesh>

      {/* swinging assembly pivots from anchor */}
      <group ref={pivot} position={[0, 2.36, 0]}>
        {/* thin metallic thread */}
        <mesh position={[0, -1.7, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 3.4, 16]} />
          <meshStandardMaterial color="#9aa4b8" metalness={1} roughness={0.2} />
        </mesh>

        {/* glass / chrome bob */}
        <mesh ref={bob} position={[0, -3.5, 0]} castShadow>
          <icosahedronGeometry args={[0.78, 6]} />
          <MeshTransmissionMaterial
            transmission={1}
            thickness={1.2}
            roughness={0.06}
            ior={1.45}
            chromaticAberration={0.06}
            anisotropy={0.3}
            distortion={0.2}
            distortionScale={0.3}
            temporalDistortion={0.1}
            color="#bcd0ff"
            attenuationColor="#7c52ff"
            attenuationDistance={1.5}
          />
        </mesh>

        {/* inner glowing core */}
        <mesh position={[0, -3.5, 0]}>
          <sphereGeometry args={[0.28, 32, 32]} />
          <meshStandardMaterial
            color="#7c52ff"
            emissive="#6a37f5"
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/* Small orbiting cards / language glyphs that float around the pendulum. */
function Orbiter({
  radius,
  speed,
  phase,
  yOff,
  children,
}: {
  radius: number;
  speed: number;
  phase: number;
  yOff: number;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime * speed + phase;
    if (ref.current) {
      ref.current.position.set(Math.cos(t) * radius, yOff + Math.sin(t * 0.8) * 0.25, Math.sin(t) * radius * 0.55);
      ref.current.lookAt(0, yOff, 0);
    }
  });
  return <group ref={ref}>{children}</group>;
}

function FloatingChip({ color }: { color: string }) {
  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.6}>
      <group>
        {/* rounded plane "card" */}
        <mesh>
          <planeGeometry args={[1.6, 0.5, 1]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.92}
            roughness={0.3}
            metalness={0.1}
          />
        </mesh>
        {/* thin border via slightly larger plane behind */}
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[1.66, 0.56, 1]} />
          <meshStandardMaterial color="#0b1220" transparent opacity={0.08} />
        </mesh>
      </group>
    </Float>
  );
}

function Scene({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const { camera } = useThree();
  useMemo(() => {
    camera.position.set(0, 0.2, 6.2);
  }, [camera]);

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 4]} intensity={1.6} castShadow />
      <directionalLight position={[-5, 2, -3]} intensity={0.5} color="#7c52ff" />
      <spotLight position={[0, 6, 3]} intensity={1.2} angle={0.4} penumbra={1} color="#3389ff" />

      <PendulumRig pointer={pointer} />

      {/* orbiting floating UI elements */}
      <Orbiter radius={2.4} speed={0.45} phase={0} yOff={-0.6}>
        <FloatingChip color="#ffffff" />
      </Orbiter>
      <Orbiter radius={2.7} speed={-0.35} phase={2.1} yOff={0.4}>
        <FloatingChip color="#eef6ff" />
      </Orbiter>
      <Orbiter radius={2.2} speed={0.55} phase={4.0} yOff={-1.6}>
        <FloatingChip color="#f3f0ff" />
      </Orbiter>

      <ContactShadows position={[0, -3.2, 0]} opacity={0.32} scale={10} blur={2.6} far={4} color="#1a2238" />
      <Environment preset="city" />
    </>
  );
}

export default function PendulumScene() {
  const pointer = useRef({ x: 0, y: 0 });

  return (
    <div
      className="absolute inset-0"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointer.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 42, position: [0, 0.2, 6.2] }}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene pointer={pointer} />
      </Canvas>
    </div>
  );
}
