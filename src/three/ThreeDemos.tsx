// Three.js inside Remotion (@remotion/three): every motion is driven by useCurrentFrame(), never by a clock,
// so renders are deterministic. Render with --gl=angle (GPU) or --gl=swangle (CPU, cloud).
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {C, F} from '../brand';

const ease = Easing.bezier(0.45, 0, 0.2, 1);

/** Drives the default R3F camera from frame-derived values (deterministic). */
const Cam: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov: number}> = ({pos, look, fov}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  React.useLayoutEffect(() => {
    camera.fov = fov;
    camera.position.set(...pos);
    camera.lookAt(...look);
    camera.updateProjectionMatrix();
  });
  return null;
};


const Caption: React.FC<{kicker: string; title: string; at?: number}> = ({kicker, title, at = 20}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const y = interpolate(f, [at, at + 15], [30, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'flex-end', padding: '0 110px 90px', opacity: o}}>
      <div style={{transform: `translateY(${y}px)`, textAlign: 'right', direction: 'rtl'}}>
        <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 38, color: C.orange}}>{kicker}</div>
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 92, color: C.paper, textShadow: '0 6px 30px rgba(0,0,0,.7)'}}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 1. ICU corridor (Ep6): slow dolly down a cold ward, lights flicker, one bed glows red ───────── */
const Bed: React.FC<{x: number; z: number; red?: number}> = ({x, z, red = 0}) => (
  <group position={[x, 0, z]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.1, 0.18, 0.95]} />
      <meshStandardMaterial color={red ? new THREE.Color(C.paper).lerp(new THREE.Color('#c0392b'), red) : C.paper} roughness={0.6} />
    </mesh>
    <mesh position={[0.75, 0.62, 0]} castShadow>
      <boxGeometry args={[0.45, 0.14, 0.7]} />
      <meshStandardMaterial color="#e9e4da" roughness={0.9} />
    </mesh>
    {[-0.95, 0.95].map((dx) => [-0.4, 0.4].map((dz) => (
      <mesh key={`${dx}${dz}`} position={[dx, 0.2, dz]}>
        <cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />
        <meshStandardMaterial color="#8a97b8" metalness={0.6} roughness={0.3} />
      </mesh>
    )))}
    {/* IV pole + monitor */}
    <mesh position={[1.25, 1.0, 0.55]}>
      <cylinderGeometry args={[0.02, 0.02, 2, 8]} />
      <meshStandardMaterial color="#8a97b8" metalness={0.7} roughness={0.3} />
    </mesh>
    <mesh position={[1.25, 1.55, -0.55]}>
      <boxGeometry args={[0.08, 0.38, 0.5]} />
      <meshStandardMaterial color="#111827" emissive={red ? '#ff3b30' : '#22d3a5'} emissiveIntensity={0.35 + red * 1.2} />
    </mesh>
  </group>
);

const Corridor: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(f, [0, durationInFrames], [0, 1], {easing: ease});
  const camZ = interpolate(t, [0, 1], [11, -5.5]);
  const red = interpolate(f, [90, 140], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lamps = useMemo(() => Array.from({length: 7}, (_, i) => 10 - i * 3.2), []);
  return (
    <>
      <color attach="background" args={[C.night]} />
      <fog attach="fog" args={[C.night, 8, 26]} />
      <ambientLight intensity={0.35} color="#9fb4ff" />
      <hemisphereLight args={['#cfe0ff', '#0d1b4a', 0.35]} />
      {lamps.map((z, i) => {
        const flick = i === 3 ? (Math.sin(f * 1.7) > 0.6 || (f > 60 && f < 66) ? 0.15 : 1) : 1;
        return (
          <group key={z} position={[0, 3.05, z]}>
            <mesh>
              <boxGeometry args={[0.5, 0.05, 1.6]} />
              <meshStandardMaterial color="#ffffff" emissive="#dbe7ff" emissiveIntensity={2 * flick} />
            </mesh>
            <pointLight position={[0, -0.3, 0]} intensity={22 * flick} distance={8} decay={1.8} color="#cfe0ff" castShadow={i < 3} />
          </group>
        );
      })}
      {/* floor, ceiling, walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[7, 40]} />
        <meshStandardMaterial color="#1a2547" roughness={0.3} metalness={0.25} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.1, 0]}>
        <planeGeometry args={[7, 40]} />
        <meshStandardMaterial color="#0d1b4a" />
      </mesh>
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 1.55, 0]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[40, 3.1]} />
          <meshStandardMaterial color="#7d879c" roughness={0.85} />
        </mesh>
      ))}
      {lamps.slice(0, 6).map((z, i) => (
        <React.Fragment key={z}>
          <Bed x={-2.3} z={z - 1.2} />
          <Bed x={2.3} z={z - 1.2} red={i === 4 ? red : 0} />
        </React.Fragment>
      ))}
      <CameraRig z={camZ} lookX={interpolate(red, [0, 1], [0, 1.1])} />
    </>
  );
};

const CameraRig: React.FC<{z: number; lookX: number}> = ({z, lookX}) => {
  const f = useCurrentFrame();
  return (
    <Cam fov={55} pos={[Math.sin(f / 40) * 0.08, 1.9 + Math.sin(f / 25) * 0.02, z]} look={[lookX, 1.0, z - 6]} />
  );
};

export const ThreeICU: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: C.night}}>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}}>
        <Corridor />
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(7,15,38,.85) 100%)'}} />
      <Caption kicker="مستشفى الإسكندرية الجامعي · 1996" title="العناية المركزة" at={100} />
    </AbsoluteFill>
  );
};

/* ───────── 2. The Platform tower (Ep5): camera falls down the shaft, floor numbers fly by ───────── */
const FLOORS = 14;
const GAP = 3.2;
const Floor: React.FC<{i: number}> = ({i}) => {
  const y = -i * GAP;
  const ring = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-6, -6); s.lineTo(6, -6); s.lineTo(6, 6); s.lineTo(-6, 6); s.lineTo(-6, -6);
    const h = new THREE.Path();
    h.moveTo(-1.6, -1.1); h.lineTo(1.6, -1.1); h.lineTo(1.6, 1.1); h.lineTo(-1.6, 1.1); h.lineTo(-1.6, -1.1);
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, {depth: 0.35, bevelEnabled: false});
  }, []);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={ring} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#6b6f78" roughness={0.95} />
      </mesh>
      {/* the number painted on the wall */}
      <NumberPlate n={i + 1} y={1.6} />
      <pointLight position={[0, 1.4, 0]} intensity={30} distance={8} decay={1.5} color={i % 2 ? '#d8e2ff' : '#ffe2c2'} />
    </group>
  );
};

const NumberPlate: React.FC<{n: number; y: number}> = ({n, y}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#5a5e66'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#e8e2d6'; g.font = '800 96px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(n), 128, 70);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [n]);
  return (
    <mesh position={[0, y, -1.15]}>
      <planeGeometry args={[1.4, 0.7]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  );
};

const Platform: React.FC<{y: number}> = ({y}) => (
  <group position={[0, y, 0]}>
    <mesh castShadow>
      <boxGeometry args={[3.1, 0.25, 2.1]} />
      <meshStandardMaterial color="#b7bcc6" metalness={0.8} roughness={0.25} />
    </mesh>
    {[[-0.8, 0.3, -0.4], [0.2, 0.3, 0.3], [0.9, 0.25, -0.5], [-0.3, 0.28, 0.6]].map(([x, h, z], k) => (
      <mesh key={k} position={[x, 0.12 + h / 2, z]} castShadow>
        <cylinderGeometry args={[0.32, 0.36, h, 24]} />
        <meshStandardMaterial color={k % 2 ? C.orange : C.paper} roughness={0.5} />
      </mesh>
    ))}
  </group>
);

const Tower: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(f, [0, durationInFrames], [0, 1], {easing: Easing.bezier(0.6, 0, 0.3, 1)});
  const camY = interpolate(t, [0, 1], [3.5, -(FLOORS - 2) * GAP]);
  const platY = interpolate(f, [0, durationInFrames], [-2, -(FLOORS - 1) * GAP - 1]);
  return (
    <>
      <color attach="background" args={['#05070d']} />
      <fog attach="fog" args={['#05070d', 6, 26]} />
      <ambientLight intensity={0.35} />
      <hemisphereLight args={['#ffe2c2', '#05070d', 0.5]} />
      {Array.from({length: FLOORS}, (_, i) => <Floor key={i} i={i} />)}
      <Platform y={platY} />
      <Cam fov={78} pos={[0.9, camY, 0.55]} look={[-1.2, camY - 4, -0.7]} />
    </>
  );
};

export const ThreeTower: React.FC = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const floor = Math.max(1, Math.round(interpolate(f, [0, 180], [1, FLOORS - 1], {extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.3, 1)})));
  return (
    <AbsoluteFill style={{background: '#05070d'}}>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}}>
        <Tower />
      </ThreeCanvas>
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-start', padding: 80}}>
        <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 150, color: C.paper, textShadow: '0 8px 30px #000'}}>{floor}</div>
      </AbsoluteFill>
      <Caption kicker="الحفرة" title="كل شهر… طابق جديد" at={60} />
    </AbsoluteFill>
  );
};

/* ───────── 3. Evidence object (any episode): a vial turns slowly under a spotlight, label + scan line ───────── */
const Vial: React.FC = () => {
  const f = useCurrentFrame();
  const rot = f / 45;
  const label = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#f4efe6'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#ff7a00'; g.fillRect(0, 0, 512, 40);
    g.fillStyle = '#070f26'; g.font = '800 64px Inter, Arial'; g.textAlign = 'center';
    g.fillText('2 ml', 256, 140);
    g.font = '600 30px Inter, Arial'; g.fillText('MUSCLE RELAXANT', 256, 200);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <group rotation={[0.15, rot, 0.08]}>
      <mesh>
        <cylinderGeometry args={[0.5, 0.5, 2.2, 64, 1, true]} />
        <meshPhysicalMaterial color="#cfe8ff" transmission={0.9} thickness={0.3} roughness={0.05} transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 1.6, 64]} />
        <meshStandardMaterial color="#9ec9ff" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.505, 0.505, 0.9, 64, 1, true]} />
        <meshStandardMaterial map={label} side={THREE.FrontSide} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.18, 0.5, 0.35, 64]} />
        <meshPhysicalMaterial color="#cfe8ff" transmission={0.9} roughness={0.05} transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.4, 64]} />
        <meshStandardMaterial color={C.orange} roughness={0.4} />
      </mesh>
    </group>
  );
};

export const ThreeEvidence: React.FC = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const scan = interpolate(f % 90, [0, 90], [-30, 130]);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true}}>
        <color attach="background" args={[C.night]} />
        <ambientLight intensity={0.3} />
        <spotLight position={[3, 6, 4]} angle={0.4} penumbra={0.6} intensity={120} color="#ffffff" />
        <pointLight position={[-3, 1, 2]} intensity={8} color={C.cobalt} />
        <pointLight position={[2, -1, -2]} intensity={6} color={C.orange} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]}>
          <circleGeometry args={[3, 64]} />
          <meshStandardMaterial color={C.navy} roughness={0.4} metalness={0.3} />
        </mesh>
        <group position={[-1.9, 0, 0]}>
          <Vial />
        </group>
        <Cam fov={35} pos={[0, 0.6, 7]} look={[0, 0.1, 0]} />
      </ThreeCanvas>
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: `${scan}%`, height: 3, background: `linear-gradient(90deg, transparent, ${C.orange}, transparent)`, opacity: 0.5}} />
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-end', paddingRight: 140}}>
        <div style={{textAlign: 'right', direction: 'rtl', opacity: interpolate(f, [15, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 40, color: C.orange}}>دليل رقم ١</div>
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 86, color: C.paper, lineHeight: 1.15}}>مرخّي عضلات</div>
          <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 44, color: C.mist, marginTop: 12}}>بيستعملوه بالعمليات بس</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
