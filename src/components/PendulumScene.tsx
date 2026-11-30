import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Float,
  Environment,
  Lightformer,
  ContactShadows,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';

/* Creates a single hollow rounded-rectangle rib so horizontal grille slots
   reveal the dark acoustic windscreen core inside, matching a vintage studio mic. */
function createGrilleRibGeometry(
  width: number,
  depth: number,
  radius: number,
  wall: number,
  height: number
) {
  const outer = new THREE.Shape();
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw, hd);

  outer.moveTo(-hw + r, -hd);
  outer.lineTo(hw - r, -hd);
  outer.quadraticCurveTo(hw, -hd, hw, -hd + r);
  outer.lineTo(hw, hd - r);
  outer.quadraticCurveTo(hw, hd, hw - r, hd);
  outer.lineTo(-hw + r, hd);
  outer.quadraticCurveTo(-hw, hd, -hw, hd - r);
  outer.lineTo(-hw, -hd + r);
  outer.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const hole = new THREE.Path();
  const ihw = Math.max(0.05, hw - wall);
  const ihd = Math.max(0.05, hd - wall);
  const ir = Math.max(0.02, r - wall * 0.7);

  hole.moveTo(-ihw + ir, -ihd);
  hole.lineTo(ihw - ir, -ihd);
  hole.quadraticCurveTo(ihw, -ihd, ihw, -ihd + ir);
  hole.lineTo(ihw, ihd - ir);
  hole.quadraticCurveTo(ihw, ihd, ihw - ir, ihd);
  hole.lineTo(-ihw + ir, ihd);
  hole.quadraticCurveTo(-ihw, ihd, -ihw, ihd - ir);
  hole.lineTo(-ihw, -ihd + ir);
  hole.quadraticCurveTo(-ihw, -ihd, -ihw + ir, -ihd);

  outer.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(outer, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geom.rotateX(Math.PI / 2);
  geom.center();
  return geom;
}

/* The swinging vintage chrome microphone: thin metallic wire from a ceiling pivot,
   tapered chrome stem with switch plate, swivel knuckle, and slotted grille head.
   Preserves the exact pendulum swing, pointer parallax, and gentle Y self-rotation. */
function PendulumRig({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const pivot = useRef<THREE.Group>(null);
  const bob = useRef<THREE.Group>(null);
  const group = useRef<THREE.Group>(null);

  // Pendulum physics-ish swing: theta = A * cos(omega t)
  const swing = useRef({ A: 0.32, omega: 1.15, t: 0 });

  const ribGeometries = useMemo(() => {
    const levels = [
      { y: 0.28, w: 0.62, d: 0.44, r: 0.17 },
      { y: 0.19, w: 0.67, d: 0.48, r: 0.19 },
      { y: 0.095, w: 0.69, d: 0.5, r: 0.2 },
      { y: 0.0, w: 0.7, d: 0.5, r: 0.2 },
      { y: -0.095, w: 0.69, d: 0.5, r: 0.2 },
      { y: -0.19, w: 0.67, d: 0.48, r: 0.19 },
      { y: -0.28, w: 0.62, d: 0.44, r: 0.17 },
    ];
    return levels.map((lvl) => ({
      y: lvl.y,
      geom: createGrilleRibGeometry(lvl.w, lvl.d, lvl.r, 0.055, 0.036),
    }));
  }, []);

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
    // subtle mic self-rotation
    if (bob.current) {
      bob.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={group}>
      {/* anchor point (small ceiling mount) */}
      <mesh position={[0, 2.55, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 32]} />
        <meshStandardMaterial color="#0b1220" metalness={0.9} roughness={0.25} />
      </mesh>

      {/* swinging assembly pivots from anchor */}
      <group ref={pivot} position={[0, 2.52, 0]}>
        {/* thin metallic suspension thread */}
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.8, 12]} />
          <meshStandardMaterial color="#9aa4b8" metalness={1} roughness={0.18} />
        </mesh>

        {/* hanging vintage brushed-chrome microphone (self-rotating) */}
        <group ref={bob} position={[0, -1.36, 0]}>
          {/* upper tapered chrome stem (inverted mic base, no overlapping z-fighting) */}
          <RoundedBox args={[0.2, 0.44, 0.21]} radius={0.045} smoothness={5} position={[0, 0.46, 0]} castShadow>
            <meshStandardMaterial color="#d4dbe7" metalness={0.94} roughness={0.2} />
          </RoundedBox>

          {/* recessed dark switch plate + toggle switch on front of stem */}
          <RoundedBox args={[0.095, 0.25, 0.025]} radius={0.01} smoothness={3} position={[0, 0.46, 0.105]}>
            <meshStandardMaterial color="#181c26" metalness={0.35} roughness={0.55} />
          </RoundedBox>
          <mesh position={[0, 0.46, 0.125]}>
            <boxGeometry args={[0.036, 0.055, 0.024]} />
            <meshStandardMaterial color="#0b1220" metalness={0.4} roughness={0.45} />
          </mesh>

          {/* swivel knuckle joint connecting stem to grille head */}
          <RoundedBox args={[0.14, 0.14, 0.14]} radius={0.03} smoothness={4} position={[0, 0.18, 0]}>
            <meshStandardMaterial color="#c4ccd9" metalness={0.94} roughness={0.2} />
          </RoundedBox>
          <mesh position={[0, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.068, 0.068, 0.22, 24]} />
            <meshStandardMaterial color="#aeb7c7" metalness={0.95} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.11, 0.13, 0.08, 24]} />
            <meshStandardMaterial color="#cfd6e3" metalness={0.94} roughness={0.2} />
          </mesh>

          {/* grille head assembly */}
          <group position={[0, -0.34, 0]}>
            {/* matte black inner acoustic windscreen */}
            <RoundedBox args={[0.6, 0.72, 0.41]} radius={0.17} smoothness={6} castShadow>
              <meshStandardMaterial color="#151821" metalness={0.1} roughness={0.88} />
            </RoundedBox>

            {/* top & bottom brushed-chrome rounded grille caps */}
            <RoundedBox args={[0.56, 0.14, 0.39]} radius={0.068} smoothness={6} position={[0, 0.35, 0]} castShadow>
              <meshStandardMaterial color="#d8dfe9" metalness={0.95} roughness={0.18} />
            </RoundedBox>
            <RoundedBox args={[0.54, 0.13, 0.37]} radius={0.062} smoothness={6} position={[0, -0.35, 0]} castShadow>
              <meshStandardMaterial color="#cfd7e3" metalness={0.95} roughness={0.18} />
            </RoundedBox>

            {/* horizontal wrap-around brushed-chrome grille ribs */}
            {ribGeometries.map((rib, idx) => (
              <mesh key={idx} geometry={rib.geom} position={[0, rib.y, 0]} castShadow>
                <meshStandardMaterial color="#dbe2ec" metalness={0.96} roughness={0.17} />
              </mesh>
            ))}

            {/* vertical structural chrome spine & side trim */}
            <RoundedBox args={[0.055, 0.76, 0.49]} radius={0.024} smoothness={4} position={[0, 0, 0]}>
              <meshStandardMaterial color="#d5dce7" metalness={0.96} roughness={0.18} />
            </RoundedBox>
            <RoundedBox args={[0.71, 0.64, 0.06]} radius={0.024} smoothness={4} position={[0, 0, 0]}>
              <meshStandardMaterial color="#cfd7e3" metalness={0.96} roughness={0.18} />
            </RoundedBox>

            {/* subtle front diamond emblem */}
            <mesh position={[0, -0.04, 0.256]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.065, 0.065, 0.015]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.98} roughness={0.12} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/* Small orbiting cards / language glyphs that float around the microphone. */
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
      ref.current.position.set(
        Math.cos(t) * radius,
        yOff + Math.sin(t * 0.8) * 0.25,
        Math.sin(t) * radius * 0.55
      );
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
  const { camera, size } = useThree();
  // On phones the HTML labels for these chips are hidden, so the chips would show as blank grey
  // panels drifting across the hero text. Only show them where their labels are shown (lg+; on tablets they collide with the buttons).
  const showChips = size.width >= 1024;
  useMemo(() => {
    camera.position.set(0, 0.2, 6.2);
  }, [camera]);

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 4]} intensity={1.7} castShadow />
      <directionalLight position={[-4, 3, 5]} intensity={1.0} color="#ffffff" />
      <directionalLight position={[-5, 2, -3]} intensity={0.5} color="#7c52ff" />
      <spotLight position={[0, 6, 3]} intensity={1.2} angle={0.4} penumbra={1} color="#3389ff" />

      <PendulumRig pointer={pointer} />

      {/* orbiting floating UI elements */}
      {showChips && (
        <>
          <Orbiter radius={2.4} speed={0.45} phase={0} yOff={-0.6}>
            <FloatingChip color="#ffffff" />
          </Orbiter>
          <Orbiter radius={2.7} speed={-0.35} phase={2.1} yOff={0.4}>
            <FloatingChip color="#eef6ff" />
          </Orbiter>
          <Orbiter radius={2.2} speed={0.55} phase={4.0} yOff={-1.6}>
            <FloatingChip color="#f3f0ff" />
          </Orbiter>
        </>
      )}

      <ContactShadows
        position={[0, -3.2, 0]}
        opacity={0.32}
        scale={10}
        blur={2.6}
        far={4}
        color="#1a2238"
      />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#ffffff"
          position={[0, 4, 4]}
          scale={[8, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f8fafc"
          position={[-5, 1, 3]}
          scale={[4, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#e0e7ff"
          position={[5, 1, 2]}
          scale={[4, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#cbd5e1"
          position={[0, -4, 2]}
          scale={[8, 3, 1]}
          target={[0, 0, 0]}
        />
      </Environment>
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
