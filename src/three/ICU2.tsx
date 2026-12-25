// Realistic pass of the ICU corridor: HDRI image-based light, glossy reflective floor, procedural tile/ceiling
// textures, rounded beds with sheets, privacy curtains, live ECG monitors, bloom + depth of field + grain.
// Everything is driven by useCurrentFrame(). Render: --gl=angle (GPU) / --gl=swangle (cloud).
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Environment, MeshReflectorMaterial, RoundedBox} from '@react-three/drei';
import {Bloom, DepthOfField, EffectComposer, Noise, Vignette, ToneMapping} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import * as THREE from 'three';
import hall from '@pmndrs/assets/hdri/hall.exr';
import {C, F} from '../brand';

const ease = Easing.bezier(0.45, 0, 0.2, 1);

// ---------- deterministic procedural textures ----------
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const floorTiles = () => canvasTex(1024, 1024, (g) => {
  const r = rng(7);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = 196 + Math.floor(r() * 14);
    g.fillStyle = `rgb(${v - 8},${v},${v + 4})`;
    g.fillRect(x * 128, y * 128, 128, 128);
    for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(80,90,110,${r() * 0.08})`; g.fillRect(x * 128 + r() * 128, y * 128 + r() * 128, 2, 2); }
  }
  g.strokeStyle = 'rgba(70,78,92,.55)'; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke(); }
}, [3, 15]);
const ceilingTiles = () => canvasTex(512, 512, (g) => {
  g.fillStyle = '#d9dcdf'; g.fillRect(0, 0, 512, 512);
  const r = rng(3);
  for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
  g.strokeStyle = '#9aa0a8'; g.lineWidth = 6;
  g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 0, 256, 256); g.strokeRect(0, 256, 256, 256); g.strokeRect(256, 256, 256, 256);
}, [4, 16]);
const wallTex = () => canvasTex(1024, 256, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#e4e6e2'); grd.addColorStop(0.62, '#dcdfdb'); grd.addColorStop(0.621, '#55707a'); grd.addColorStop(1, '#4b646d');
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#8fa3aa'; g.fillRect(0, 156, 1024, 8); // bumper rail
  const r = rng(11);
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * 1024, r() * 256, 2, 2); }
}, [6, 1]);

// ---------- props ----------
const Ecg: React.FC<{alarm: number}> = ({alarm}) => {
  const f = useCurrentFrame();
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return {c, t};
  }, []);
  const g = tex.c.getContext('2d')!;
  g.fillStyle = '#05080d'; g.fillRect(0, 0, 256, 160);
  const col = alarm > 0.5 ? '#ff3b30' : '#3cff9e';
  g.strokeStyle = col; g.lineWidth = 3; g.beginPath();
  for (let x = 0; x < 256; x++) {
    const p = ((x + f * 6) % 90) / 90;
    let y = 80;
    if (alarm > 0.5) y = 80 + Math.sin((x + f * 4) / 9) * 2; // flat line
    else if (p > 0.42 && p < 0.46) y = 80 - (p - 0.42) * 1400;
    else if (p >= 0.46 && p < 0.5) y = 24 + (p - 0.46) * 2200;
    else if (p >= 0.5 && p < 0.53) y = 112 - (p - 0.5) * 1000;
    x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
  }
  g.stroke();
  g.fillStyle = col; g.font = '700 34px Inter, Arial'; g.fillText(alarm > 0.5 ? '0' : String(72 + (Math.floor(f / 20) % 4)), 186, 40);
  tex.t.needsUpdate = true;
  return <meshBasicMaterial map={tex.t} toneMapped={false} />;
};

const Bed: React.FC<{x: number; z: number; alarm?: number; seed: number}> = ({x, z, alarm = 0, seed}) => {
  const side = x > 0 ? -1 : 1;
  const blanket = ['#9cb8d6', '#a9c0d8', '#8fb0cf'][seed % 3];
  return (
    <group position={[x, 0, z]} rotation={[0, side * Math.PI / 2, 0]}>
      {/* frame */}
      <RoundedBox args={[2.15, 0.12, 1.0]} radius={0.03} position={[0, 0.52, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#c9ced6" metalness={0.6} roughness={0.35} />
      </RoundedBox>
      {/* mattress + sheet */}
      <RoundedBox args={[2.05, 0.18, 0.92]} radius={0.07} smoothness={4} position={[0, 0.67, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#f2f2ee" roughness={0.9} />
      </RoundedBox>
      {/* blanket over the lower 2/3 */}
      <RoundedBox args={[1.3, 0.1, 0.98]} radius={0.05} smoothness={4} position={[-0.38, 0.77, 0]} castShadow>
        <meshStandardMaterial color={blanket} roughness={0.95} />
      </RoundedBox>
      {/* pillow */}
      <RoundedBox args={[0.42, 0.14, 0.68]} radius={0.07} smoothness={4} position={[0.78, 0.82, 0]} rotation={[0, 0, 0.12]} castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </RoundedBox>
      {/* head board */}
      <RoundedBox args={[0.06, 0.65, 1.0]} radius={0.02} position={[1.08, 0.85, 0]} castShadow>
        <meshStandardMaterial color="#8f9bb0" roughness={0.5} />
      </RoundedBox>
      {/* side rails */}
      {[-0.52, 0.52].map((dz) => (
        <mesh key={dz} position={[0.2, 0.86, dz]}>
          <boxGeometry args={[1.2, 0.04, 0.03]} />
          <meshStandardMaterial color="#d7dbe2" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      {/* legs + wheels */}
      {[-0.95, 0.95].map((dx) => [-0.42, 0.42].map((dz) => (
        <group key={`${dx}${dz}`} position={[dx, 0, dz]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.025, 0.025, 0.46, 10]} /><meshStandardMaterial color="#aeb5c0" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.04, 16]} /><meshStandardMaterial color="#222" roughness={0.6} /></mesh>
        </group>
      )))}
      {/* IV pole + bag */}
      <group position={[1.3, 0, 0.62]}>
        <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.015, 0.015, 2.1, 8]} /><meshStandardMaterial color="#d0d5dc" metalness={0.9} roughness={0.2} /></mesh>
        <mesh position={[0, 1.9, 0.06]}><boxGeometry args={[0.16, 0.26, 0.05]} /><meshPhysicalMaterial color="#e8f4ff" transmission={0.6} roughness={0.15} transparent opacity={0.7} /></mesh>
      </group>
      {/* monitor on its arm */}
      <group position={[1.25, 1.55, -0.62]} rotation={[0, -side * 0.25 - Math.PI / 2 * 0, 0]}>
        <RoundedBox args={[0.1, 0.36, 0.5]} radius={0.02}><meshStandardMaterial color="#20252e" roughness={0.4} /></RoundedBox>
        <mesh position={[-0.055, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.44, 0.28]} />
          <Ecg alarm={alarm} />
        </mesh>
        <mesh position={[0.055, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.44, 0.28]} />
          <Ecg alarm={alarm} />
        </mesh>
        {alarm > 0.05 && <pointLight position={[-0.4, 0, 0]} intensity={6 * alarm * (0.6 + 0.4 * Math.sin(alarm * 40))} distance={3} color="#ff2a1f" />}
      </group>
    </group>
  );
};

const Curtain: React.FC<{x: number; z: number}> = ({x, z}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.5, 2.2, 50, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * 0.06);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={[x, 1.35, z]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#86a7bf" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.13, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 2.3, 6]} /><meshStandardMaterial color="#c5cbd3" metalness={0.8} roughness={0.3} /></mesh>
    </group>
  );
};

const Cam: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov: number}> = ({pos, look, fov}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  React.useLayoutEffect(() => {
    camera.fov = fov; camera.near = 0.05; camera.far = 60;
    camera.position.set(...pos); camera.lookAt(...look); camera.updateProjectionMatrix();
  });
  return null;
};

const W = 7.2, L = 34, H = 3.0;
// Postprocessing (bloom/DOF) needs a real GPU; swangle renders it blank, so it's off by default
// and a CSS grade + grain + vignette stands in. Set POST=true when rendering with --gl=angle on a GPU.
const POST = false;
const Ward: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(f, [0, durationInFrames], [0, 1], {easing: ease});
  const camZ = interpolate(t, [0, 1], [13, 0.2]);
  const alarm = interpolate(f, [95, 110], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const look = interpolate(f, [100, 170], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const tex = useMemo(() => ({floor: floorTiles(), ceil: ceilingTiles(), wall: wallTex()}), []);
  const lamps = useMemo(() => Array.from({length: 8}, (_, i) => 13 - i * 3.4), []);
  const beds = useMemo(() => Array.from({length: 7}, (_, i) => 11.6 - i * 3.4), []);
  const hero = 4; // the bed that alarms (right side)
  return (
    <>
      <color attach="background" args={['#0b1220']} />
      <fog attach="fog" args={['#0b1220', 7, 24]} />
      <Environment files={hall} environmentIntensity={0.18} />
      <ambientLight intensity={0.05} />
      {lamps.map((z, i) => {
        const flick = i === 5 ? ((f % 47 < 4) || (f > 61 && f < 64) ? 0.1 : 1) : 1;
        return (
          <group key={z} position={[0, H - 0.01, z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.6, 1.2]} />
              <meshStandardMaterial color="#ffffff" emissive="#e8f0ff" emissiveIntensity={2.4 * flick} toneMapped={false} />
            </mesh>
            <pointLight position={[0, -0.25, 0]} intensity={7 * flick} distance={7} decay={1.6} color="#e6eeff" castShadow={i > 2 && i < 5} shadow-mapSize={[512, 512]} shadow-bias={-0.002} />
          </group>
        );
      })}
      {/* floor: glossy tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, L]} />
        <MeshReflectorMaterial map={tex.floor} mirror={0.35} blur={[300, 80]} resolution={1024} mixBlur={1} mixStrength={1.2} roughness={0.55} depthScale={0.6} minDepthThreshold={0.4} maxDepthThreshold={1.2} color="#ffffff" metalness={0.1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]}>
        <planeGeometry args={[W, L]} />
        <meshStandardMaterial map={tex.ceil} roughness={0.9} />
      </mesh>
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, H / 2, 0]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[L, H]} />
          <meshStandardMaterial map={tex.wall} roughness={0.8} />
        </mesh>
      ))}
      {/* far wall + double door with lit windows */}
      <group position={[0, 0, -L / 2 + 0.5]}>
        <mesh position={[0, H / 2, 0]}><planeGeometry args={[W, H]} /><meshStandardMaterial map={tex.wall} roughness={0.8} /></mesh>
        {[-0.62, 0.62].map((dx) => (
          <group key={dx} position={[dx, 1.1, 0.02]}>
            <RoundedBox args={[1.18, 2.2, 0.05]} radius={0.02}><meshStandardMaterial color="#6f8792" roughness={0.6} /></RoundedBox>
            <mesh position={[0, 0.45, 0.03]}><planeGeometry args={[0.35, 0.5]} /><meshStandardMaterial emissive="#ffe8c4" emissiveIntensity={2} color="#000" toneMapped={false} /></mesh>
          </group>
        ))}
      </group>
      {beds.map((z, i) => (
        <React.Fragment key={z}>
          <Bed x={-2.25} z={z} seed={i + 1} />
          <Bed x={2.25} z={z} seed={i + 9} alarm={i === hero ? alarm : 0} />
          {i < beds.length - 1 && <><Curtain x={-2.75} z={z - 1.7} /><Curtain x={2.75} z={z - 1.7} /></>}
        </React.Fragment>
      ))}
      <Cam
        fov={46}
        pos={[interpolate(look, [0, 1], [0.15, 0.6]) + Math.sin(f / 37) * 0.03, 1.62 + Math.sin(f / 23) * 0.012, camZ]}
        look={[interpolate(look, [0, 1], [0, 2.4]), interpolate(look, [0, 1], [1.35, 1.2]), camZ - interpolate(look, [0, 1], [8, 2.8])]}
      />
      {POST && (<EffectComposer multisampling={0}>
        <DepthOfField focusDistance={0.012} focalLength={0.03} bokehScale={2.2} />
        <Bloom intensity={0.75} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
        <Noise opacity={0.05} />
        <Vignette offset={0.25} darkness={0.75} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>)}
    </>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const url = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d')!; const im = g.createImageData(256, 256); const r = rng(99);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.floor(r() * 255); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 22; }
    g.putImageData(im, 0, 0); return c.toDataURL();
  }, []);
  return <AbsoluteFill style={{backgroundImage: `url(${url})`, backgroundPosition: `${(f * 73) % 256}px ${(f * 37) % 256}px`, mixBlendMode: 'overlay', opacity: 0.9}} />;
};

export const ThreeICU2: React.FC = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const o = interpolate(f, [120, 135], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#0b1220'}}>
      <AbsoluteFill style={{filter: 'contrast(1.12) saturate(0.8) brightness(0.92)'}}>
        <ThreeCanvas width={width} height={height} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.9}}>
          <Ward />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(11,75,212,.10), rgba(7,15,38,.25))', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 50%, rgba(5,8,16,.8) 100%)'}} />
      <Grain />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'flex-end', padding: '0 110px 90px', opacity: o}}>
        <div style={{textAlign: 'right', direction: 'rtl'}}>
          <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 38, color: C.orange}}>مستشفى الإسكندرية الجامعي · 1996</div>
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 92, color: C.paper, textShadow: '0 6px 30px rgba(0,0,0,.7)'}}>العناية المركزة</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
