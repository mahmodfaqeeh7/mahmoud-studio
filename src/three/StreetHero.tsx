// «الولد اللي على الإشارة» hero shot (Ep7): real modelled boy + sedans (tools/blender/*), Beirut-like street, wet night.
// Beats: he waits at the red light -> looks at the driver -> green -> the cars pull away past him -> he stays alone.
// Lens stack: MSAA render -> GTAO -> depth of field -> bloom -> ACES -> grain/vignette/fringe.
import React, {useMemo, useState} from 'react';
import {AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Environment, Lightformer, MeshReflectorMaterial, RoundedBox, useGLTF} from '@react-three/drei';
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {F} from '../brand';
import {Beam, Cam, makeMaps, SpotTo} from './StreetLight';

type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = {...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1)};
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const BOY = staticFile('models3d/street_boy.glb'), SEDAN = staticFile('models3d/sedan.glb');

/** box position on his forearms (build_boy.py prints the wrist positions) */
const HANDS: V3 = [0, 0.76, 0.27];
/** beats, in frames */
export const T = {look: 70, green: 160, go: 180, red: 336, end: 390};
/** voice sync: [frame in the beat, story frame] pairs. The story plays at normal speed after each cue and waits before the next one;
 *  rain, breathing and camera keep running on the real clock. */
export type StoryMap = [number, number][];
const Story = React.createContext<StoryMap | null>(null);
const useStory = () => {
  const f = useCurrentFrame(), m = React.useContext(Story); if (!m) return f;
  const k = [[0, 0] as [number, number], ...m]; let i = 0; while (i < k.length - 1 && f >= k[i + 1][0]) i++;
  const [a, s] = k[i], n = k[i + 1]; const real = n ? n[0] - a : Infinity, plan = n ? n[1] - s : T.end - s;
  return s + Math.min((f - a) * (plan > real ? plan / real : 1), plan - 0.001);
};
/** distance driven, metres */
const drive = (f: number, start: number) => { const t = Math.max(0, f - start) / 30; return t < 2.4 ? 1.6 * t * t : 9.216 + 7.68 * (t - 2.4); };

// ---------- instanced boxes ----------
type B = [V3, V3, string?];
const Boxes: React.FC<{items: B[]; children: React.ReactNode; shadow?: boolean}> = ({items, children, shadow = true}) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4(), c = new THREE.Color();
    items.forEach(([p, s, col], i) => { m.compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(...s)); ref.current!.setMatrixAt(i, m); ref.current!.setColorAt(i, c.set(col ?? '#ffffff')); });
    ref.current!.instanceMatrix.needsUpdate = true; if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={shadow} receiveShadow frustumCulled={false}><boxGeometry />{children}</instancedMesh>;
};

// ---------- street facades: old concrete blocks, balconies, laundry, ACs, shops ----------
const FX = 6.5;
function facade(side: 1 | -1, seed: number) {
  const r = rng(seed), wall: B[] = [], trim: B[] = [], rail: B[] = [], glass: B[] = [], lit: B[] = [], cloth: B[] = [], shutter: B[] = [], metal: B[] = [];
  const X = (d: number) => side * (FX - d); // d = how far it sticks out over the pavement
  const paint = ['#8f8576', '#77736c', '#94806a', '#6d7378', '#85796b'];
  let z = 9;
  for (let b = 0; b < 6; b++) {
    const bays = 3 + Math.floor(r() * 2), bw = 2.9, w = bays * bw, floors = 4 + Math.floor(r() * 3), h = 3.6 + floors * 3.05, col = paint[Math.floor(r() * 5)], zc = z - w / 2;
    wall.push([[side * (FX + 3), h / 2, zc], [6, h, w - 0.06], col]);
    trim.push([[X(0.1), 3.55, zc], [0.36, 0.2, w], '#7d766b'], [[X(0.1), h, zc], [0.5, 0.28, w], '#7d766b']);
    for (let q = 0; q < bays; q++) {
      const zz = z - bw * (q + 0.5);
      // ground floor: rolling shutter
      shutter.push([[X(-0.06), 1.35, zz], [0.2, 2.6, 2.35], ['#59636b', '#5b4a3c', '#47545a', '#6a6558'][Math.floor(r() * 4)]]);
      for (let k = 0; k < 17; k++) trim.push([[X(0.06), 0.18 + k * 0.15, zz], [0.03, 0.02, 2.3], '#3d4348']);
      trim.push([[X(0.05), 1.4, zz + 1.27], [0.24, 2.8, 0.2], '#6c665d'], [[X(0.08), 2.8, zz], [0.34, 0.32, 2.5], '#4c4f52']);
      for (let fl = 0; fl < floors; fl++) {
        const y = 3.6 + fl * 3.05, on = r() < 0.36, balc = r() < 0.55, warm = r() < 0.78;
        const ww = balc ? 1.5 : 1.15, wh = balc ? 2.15 : 1.35, wy = balc ? y + 1.2 : y + 1.65;
        (on ? lit : glass).push([[X(0.0), wy, zz], [0.08, wh, ww], on ? (warm ? ['#ffb25c', '#ff9d45', '#ffc98a'][Math.floor(r() * 3)] : '#bcd2ff') : '#0c1016']);
        for (const [dy, dz, sy, sz] of [[wh / 2, 0, 0.09, ww + 0.2], [-wh / 2, 0, 0.09, ww + 0.2], [0, ww / 2, wh, 0.08], [0, -ww / 2, wh, 0.08], [0, 0, wh, 0.05]]) trim.push([[X(0.06), wy + dy, zz + dz], [0.16, sy, sz], '#8c8579']);
        if (!balc && r() < 0.6) for (const s of [-1, 1]) trim.push([[X(0.07), wy, zz + s * (ww / 2 + 0.3)], [0.07, wh, 0.5], '#4d5a50']);
        if (balc) {
          trim.push([[X(0.5), y + 0.06, zz], [1.05, 0.15, 2.5], '#8a8376']); rail.push([[X(1.0), y + 1.05, zz], [0.05, 0.05, 2.45]], [[X(1.0), y + 0.2, zz], [0.03, 0.03, 2.45]]);
          for (let k = 0; k <= 16; k++) rail.push([[X(1.0), y + 0.6, zz - 1.22 + k * 0.1525], [0.02, 0.9, 0.02]]);
          for (const s of [-1, 1]) for (let k = 0; k < 5; k++) rail.push([[X(0.2 + k * 0.18), y + 0.6, zz + s * 1.22], [0.02, 0.9, 0.02]]);
          if (r() < 0.6) { let c = zz - 1.0; while (c < zz + 0.9) { const cw = 0.28 + r() * 0.35, ch = 0.4 + r() * 0.6; cloth.push([[X(1.12), y + 1.0 - ch / 2, c + cw / 2], [0.025, ch, cw], ['#b9b3a6', '#8f3b32', '#3f5f7f', '#c9a24a', '#5a7a5e', '#d8d4ca'][Math.floor(r() * 6)]]); c += cw + 0.06; } }
        } else if (r() < 0.6) { metal.push([[X(0.24), y + 0.55, zz + 0.2], [0.36, 0.52, 0.78], '#a3a49e']); trim.push([[X(0.43), y + 0.55, zz + 0.12], [0.015, 0.4, 0.4], '#3a3c3d']); }
      }
      if (r() < 0.5) metal.push([[X(0.12), h / 2 + 1.5, zz + bw / 2 - 0.1], [0.09, h - 3.2, 0.09], '#6b6a66']);
    }
    z -= w;
  }
  return {wall, trim, rail, glass, lit, cloth, shutter, metal};
}
const Facade: React.FC<{side: 1 | -1; seed: number; maps: ReturnType<typeof makeMaps>}> = ({side, seed, maps}) => {
  const g = useMemo(() => facade(side, seed), [side, seed]);
  return (
    <>
      {g.wall.map(([p, s, c], i) => <mesh key={i} position={p} receiveShadow castShadow><boxGeometry args={s} /><meshStandardMaterial color={c} map={maps.stucco} normalMap={maps.stuccoN} normalScale={new THREE.Vector2(0.9, 0.9)} roughness={0.95} envMapIntensity={0.25} /></mesh>)}
      <Boxes items={g.trim}><meshStandardMaterial roughness={0.9} envMapIntensity={0.25} /></Boxes>
      <Boxes items={g.shutter}><meshStandardMaterial roughness={0.55} metalness={0.5} envMapIntensity={0.5} /></Boxes>
      <Boxes items={g.rail}><meshStandardMaterial color="#23262a" roughness={0.6} metalness={0.5} /></Boxes>
      <Boxes items={g.glass}><meshStandardMaterial roughness={0.12} metalness={0.3} /></Boxes>
      <Boxes items={g.metal}><meshStandardMaterial roughness={0.6} metalness={0.2} envMapIntensity={0.3} /></Boxes>
      <Boxes items={g.cloth}><meshStandardMaterial roughness={1} envMapIntensity={0.3} /></Boxes>
      <Boxes items={g.lit} shadow={false}><meshBasicMaterial toneMapped /></Boxes>
    </>
  );
};

/** painted / lit shop sign */
const Sign: React.FC<{pos: V3; ry: number; text: string; bg: string; fg: string; glow: number; w?: number; h?: number}> = ({pos, ry, text, bg, fg, glow, w = 2.4, h = 0.62}) => {
  const t = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d')!;
    x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = fg; x.globalAlpha = 0.5; x.lineWidth = 10; x.strokeRect(18, 18, c.width - 36, c.height - 36); x.globalAlpha = 1;
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.font = `900 ${c.height * 0.56}px ${F.ar}`; x.fillText(text, c.width / 2, c.height * 0.52);
    const q = new THREE.CanvasTexture(c); q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; return q;
  }, [text, bg, fg, w, h]);
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <RoundedBox args={[w + 0.08, h + 0.08, 0.2]} radius={0.02} castShadow><meshStandardMaterial color="#1c1d20" roughness={0.7} /></RoundedBox>
      <mesh position={[0, 0, 0.105]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={t} emissiveMap={t} emissive="#fff" emissiveIntensity={glow} roughness={0.5} /></mesh>
    </group>
  );
};

const Cables: React.FC = () => {
  const geos = useMemo(() => {
    const r = rng(19), o: THREE.TubeGeometry[] = [];
    for (let i = 0; i < 15; i++) {
      const z = 0 - i * 1.9 - r() * 1.2, a = new THREE.Vector3(-FX + 0.1, 5.4 + r() * 3, z), b = new THREE.Vector3(FX - 0.1, 5.4 + r() * 3, z - 2 + r() * 4), m = a.clone().lerp(b, 0.4 + r() * 0.2); m.y -= 0.5 + r() * 0.9;
      o.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 40, 0.012 + r() * 0.012, 5));
    }
    return o;
  }, []);
  return <>{geos.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#090a0c" roughness={0.8} /></mesh>)}</>;
};

// ---------- models ----------
const Boy: React.FC<{pos: V3; ry: number}> = ({pos, ry}) => {
  const f = useCurrentFrame(), sf = useStory();
  const {scene} = useGLTF(BOY);
  const meshes = useMemo(() => {
    const o: THREE.Mesh[] = [];
    scene.traverse((n) => {
      const m = n as THREE.Mesh; if (!m.isMesh) return; o.push(m); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      const t = m.material as THREE.MeshStandardMaterial; t.metalness = 0;
      if (t.name === 'Hair') { t.transparent = false; t.alphaTest = 0.45; t.side = THREE.DoubleSide; t.roughness = 0.62; t.envMapIntensity = 0.35; t.color.set('#8a7a70'); }
      if (t.name === 'Clothes') { t.roughness = 0.78; t.envMapIntensity = 0.35; t.normalScale.set(1.5, 1.5); }
      if (t.name === 'Skin') { t.roughness = 0.5; t.envMapIntensity = 0.5; }
    });
    return o;
  }, [scene]);
  // looks at the driver, then follows the car a little, then down again
  const turn = interpolate(sf, [T.look, T.look + 34, T.go + 30, T.go + 70, T.red - 40, T.red + 6], [0, 0.85, 0.85, 1.15, 0.5, 0], ease);
  const v = {turn, breathe: 0.5 + 0.5 * Math.sin(f / 13), shift: Math.sin(f / 41) * 0.6 + interpolate(sf, [T.look, T.look + 40], [0, 0.5], ease)};
  meshes.forEach((m) => { const d = m.morphTargetDictionary; if (d) Object.entries(v).forEach(([k, q]) => { if (d[k] !== undefined) m.morphTargetInfluences![d[k]] = q; }); });
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <primitive object={scene} />
      {/* cardboard box of gum on his forearms */}
      <group position={HANDS} rotation={[0.05, 0, 0]}>
        {([[0, -0.05, 0, 0.3, 0.01, 0.22], [0, 0, 0.11, 0.3, 0.11, 0.008], [0, 0, -0.11, 0.3, 0.11, 0.008], [0.15, 0, 0, 0.008, 0.11, 0.22], [-0.15, 0, 0, 0.008, 0.11, 0.22]] as number[][]).map((q, i) => (
          <mesh key={i} position={[q[0], q[1], q[2]]} castShadow receiveShadow><boxGeometry args={[q[3], q[4], q[5]]} /><meshStandardMaterial color="#8b6238" roughness={0.95} /></mesh>
        ))}
        {Array.from({length: 14}, (_, i) => <RoundedBox key={i} args={[0.035, 0.085, 0.075]} radius={0.004} position={[-0.12 + (i % 7) * 0.04, 0.015, i < 7 ? 0.05 : -0.05]} rotation={[0, 0, (i % 3 - 1) * 0.06]} castShadow><meshStandardMaterial color={['#e9e4d6', '#c43a2c', '#2f8f5b', '#e9e4d6', '#2f6fc2'][i % 5]} roughness={0.35} /></RoundedBox>)}
      </group>
    </group>
  );
};

const Car: React.FC<{x: number; z: number; go: number; color: string; shadow?: boolean; lights?: boolean; rust?: number}> = ({x, z, go, color, shadow, lights = true}) => {
  const real = useCurrentFrame(), f = useStory();
  const {scene} = useGLTF(SEDAN);
  const obj = useMemo(() => {
    const s = scene.clone(true);
    s.traverse((n) => {
      const m = n as THREE.Mesh; if (!m.isMesh) return; const o = m.material as THREE.MeshStandardMaterial; m.castShadow = o.name !== 'Glass' && o.name !== 'Lens'; m.receiveShadow = true;
      if (o.name === 'Paint') m.material = new THREE.MeshPhysicalMaterial({color, metalness: 0.25, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.14, envMapIntensity: 0.9});
      else if (o.name === 'Glass') { m.material = new THREE.MeshPhysicalMaterial({color: '#05070a', roughness: 0.2, metalness: 0, transparent: true, opacity: 0.5, envMapIntensity: 0.8, side: THREE.DoubleSide, depthWrite: false}); m.userData.noAO = true; }
      else if (o.name === 'Lens') m.material = new THREE.MeshStandardMaterial({color: '#fff', emissive: '#ffe2b4', emissiveIntensity: lights ? 7 : 0.1});
      else if (o.name === 'Amber') m.material = new THREE.MeshStandardMaterial({color: '#8a3405', emissive: '#ff6a10', emissiveIntensity: 0.35, roughness: 0.25});
      else if (o.name === 'Chrome') m.material = new THREE.MeshStandardMaterial({color: '#aeb2b8', metalness: 1, roughness: 0.22, envMapIntensity: 1.1});
      else { const c = o.clone(); c.envMapIntensity = 0.4; m.material = c; }
    });
    return s;
  }, [scene, color, lights]);
  const spin = drive(f, go) / 0.315;
  obj.traverse((n) => { if (n.name.startsWith('Wheel')) n.rotation.x = spin; });
  const d = drive(f, go), acc = f > go && f < go + 70 ? 0.012 : 0; // nose lifts a little when it pulls away
  return (
    <group position={[x, 0, z + d]}>
      <group rotation={[-interpolate(f, [go, go + 14, go + 70, go + 90], [0, acc || 0.012, 0.012, 0], clamp), 0, 0]} position={[0, Math.sin(real * 1.9 + x) * 0.0012, 0]}><primitive object={obj} /></group>
      {lights && [-0.52, 0.52].map((dx) => <Beam key={dx} pos={[dx, 0.67, 2.3]} rot={[-Math.PI / 2 + 0.05, 0, dx * 0.08]} r0={0.12} r1={1.25} len={6} color="#ffd9a0" k={0.04} />)}
      {lights && <SpotTo pos={[0, 0.72, 2.45]} to={[x < 0 ? 0.9 : -0.9, 0.95, 9]} color="#ffdcab" intensity={shadow ? 34 : 14} angle={0.6} shadow={!!shadow} penumbra={0.85} />}
    </group>
  );
};

const Signal: React.FC<{pos: V3; ry: number}> = ({pos, ry}) => {
  const f = useStory(); const green = f >= T.green && f < T.red;
  const on = green ? '#1cff8a' : '#ff2412';
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.055, 0.075, 3.2, 20]} /><meshStandardMaterial color="#54585c" metalness={0.6} roughness={0.5} /></mesh>
      <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.12, 0.14, 0.4, 20]} /><meshStandardMaterial color="#3c3f42" roughness={0.8} /></mesh>
      <group position={[0, 2.75, 0.17]}>
        <RoundedBox args={[0.5, 1.32, 0.03]} radius={0.012} position={[0, 0, -0.1]} castShadow><meshStandardMaterial color="#0b0c0e" roughness={0.8} /></RoundedBox>
        <RoundedBox args={[0.34, 1.12, 0.22]} radius={0.05} castShadow><meshStandardMaterial color="#15171a" roughness={0.55} /></RoundedBox>
        {[['#ff2412', !green], ['#ffb020', false], ['#1cff8a', green]].map(([c, lit], i) => (
          <group key={i} position={[0, 0.35 - i * 0.35, 0.115]}>
            <mesh><circleGeometry args={[0.125, 40]} /><meshStandardMaterial color="#050505" emissive={c as string} emissiveIntensity={lit ? 5.5 : 0.03} roughness={0.3} /></mesh>
            <mesh position={[0, 0.0, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.22, 32, 1, true, Math.PI * 0.55, Math.PI * 0.9 + 0.6]} /><meshStandardMaterial color="#0a0b0d" side={THREE.DoubleSide} roughness={0.7} /></mesh>
          </group>
        ))}
        <pointLight position={[-0.1, green ? -0.35 : 0.35, 0.9]} color={on} intensity={green ? 7 : 9} distance={9} decay={1.5} />
      </group>
    </group>
  );
};

const Lamp: React.FC<{x: number; z: number; shadow?: boolean}> = ({x, z, shadow}) => {
  const s = x < 0 ? 1 : -1;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 3.1, 0]} castShadow><cylinderGeometry args={[0.05, 0.09, 6.2, 16]} /><meshStandardMaterial color="#3a3d40" metalness={0.5} roughness={0.6} /></mesh>
      <mesh position={[s * 0.65, 6.2, 0]} rotation={[0, 0, Math.PI / 2 - s * 0.1]}><cylinderGeometry args={[0.035, 0.045, 1.4, 12]} /><meshStandardMaterial color="#3a3d40" metalness={0.5} roughness={0.6} /></mesh>
      <mesh position={[s * 1.35, 6.2, 0]} scale={[1, 0.35, 0.5]}><sphereGeometry args={[0.32, 24, 16]} /><meshStandardMaterial color="#2a2c2f" roughness={0.6} /></mesh>
      <mesh position={[s * 1.35, 6.13, 0]} scale={[1, 0.3, 0.5]}><sphereGeometry args={[0.24, 20, 12]} /><meshStandardMaterial color="#fff" emissive="#ffb35a" emissiveIntensity={7} /></mesh>
      <SpotTo pos={[s * 1.35, 6.0, 0]} to={[s * 1.7, 0, 0]} color="#ffae5e" intensity={120} angle={0.92} shadow={!!shadow} penumbra={1} />
      <Beam pos={[s * 1.35, 6.08, 0]} r0={0.14} r1={2.7} len={6} color="#ffab55" k={0.085} />
    </group>
  );
};

/** rain lit by what it falls through: bright in front of headlights and under lamps, almost invisible elsewhere */
const Rain: React.FC<{lamps: [number, number][]; cars: [number, number][]}> = ({lamps, cars}) => {
  const f = useCurrentFrame(), N = 1500;
  const seeds = useMemo(() => { const r = rng(77); return Array.from({length: N}, () => [r(), r(), r(), r()]); }, []);
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); return g; }, []);
  const p = geo.attributes.position as THREE.BufferAttribute, c = geo.attributes.color as THREE.BufferAttribute;
  seeds.forEach(([a, b, q, d], i) => {
    const x = (a - 0.5) * 12, z = 4.6 - q * 17, y = 7 - ((b * 7 + f * (0.27 + d * 0.08)) % 7), L = 0.14 + d * 0.16;
    let k = 0.05; for (const [lx, lz] of lamps) k += 0.42 * Math.max(0, 1 - Math.hypot(x - lx, z - lz) / (0.5 + (6 - y) * 0.45)) * (y < 6 ? 1 : 0);
    for (const [cx, cz] of cars) { const dz = z - cz - 2.2; if (dz > 0 && dz < 7) k += 0.75 * Math.max(0, 1 - Math.hypot(x - cx, (y - 0.7) * 1.2) / (0.8 + dz * 0.3)) * (1 - dz / 7); }
    p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.02, y + L, z);
    c.setXYZ(i * 2, k, k * 0.86, k * 0.68); c.setXYZ(i * 2 + 1, k * 0.2, k * 0.17, k * 0.14);
  });
  p.needsUpdate = c.needsUpdate = true;
  return <lineSegments geometry={geo} frustumCulled={false} userData={{noAO: true}}><lineBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} /></lineSegments>;
};
/** drops hitting the road: small rings that open and fade */
const Splashes: React.FC = () => {
  const f = useCurrentFrame();
  const s = useMemo(() => { const r = rng(5); return Array.from({length: 90}, () => [(r() - 0.5) * 8, 4.2 - r() * 7, Math.floor(r() * 14), 0.05 + r() * 0.07]); }, []);
  return <>{s.map(([x, z, o, m], i) => { const t = ((f + o) % 14) / 14, cyc = Math.floor((f + o) / 14), j = ((cyc * 7919 + i * 104729) % 1000) / 1000 - 0.5; return (
    <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x + j * 1.4, 0.012, z + j * 0.9]} scale={m * (0.25 + t)} userData={{noAO: true}}><ringGeometry args={[0.82, 1, 24]} /><meshBasicMaterial color="#c9b594" transparent opacity={0.3 * (1 - t)} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>); })}</>;
};

// ---------- lens ----------
const Film = {
  uniforms: {tDiffuse: {value: null}, t: {value: 0}},
  vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float t; varying vec2 v;
    float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    void main(){ vec2 d=v-.5; float r=dot(d,d); vec2 o=d*r*.006;
      vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
      c*=1.-r*.95; float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.06); c+=vec3(-.004,.0,.010)*(1.-l);
      c+=(h(gl_FragCoord.xy+t*61.7)-.5)*.045*(1.-l*.6); gl_FragColor=vec4(c,1.); }`,
};
const Lens: React.FC<{focus: number}> = ({focus}) => {
  const {gl, scene, camera, size} = useThree(); const f = useCurrentFrame();
  const fx = useMemo(() => {
    const pr = gl.getPixelRatio(), w = Math.round(size.width * pr), h = Math.round(size.height * pr);
    const comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4})); comp.setPixelRatio(1); comp.setSize(w, h);
    const ao = new GTAOPass(scene, camera, w, h); ao.updateGtaoMaterial({radius: 0.5, distanceExponent: 1.4, thickness: 1.2, scale: 1.2, samples: 12, distanceFallOff: 1, screenSpaceRadius: false} as never);
    const a = ao as unknown as {overrideVisibility: () => void; _visibilityCache: Map<THREE.Object3D, boolean>}, base = a.overrideVisibility.bind(ao);
    a.overrideVisibility = () => { base(); scene.traverse((o) => { if (o.userData.noAO) { if (!a._visibilityCache.has(o)) a._visibilityCache.set(o, o.visible); o.visible = false; } }); };
    const dof = new BokehPass(scene, camera, {focus: 4, aperture: 0.00075, maxblur: 0.0052});
    const draw = dof.render.bind(dof); // beams and rain must not write depth
    dof.render = (...q: Parameters<typeof draw>) => { const hid: THREE.Object3D[] = []; scene.traverse((o) => { if (o.userData.noAO && o.visible) { o.visible = false; hid.push(o); } }); draw(...q); hid.forEach((o) => (o.visible = true)); };
    const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.3, 0.62, 1.1), film = new ShaderPass(Film);
    [new RenderPass(scene, camera), ao, dof, bloom, new OutputPass(), film].forEach((q) => comp.addPass(q));
    return {comp, dof, film};
  }, [gl, scene, camera, size.width, size.height]);
  useFrame(() => {
    (fx.dof.uniforms as Record<string, {value: number}>).focus.value = focus; fx.film.uniforms.t.value = f % 97;
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; fx.comp.render(1 / 30);
  }, 1);
  return null;
};

const Scene: React.FC = () => {
  const f = useCurrentFrame(), sf = useStory(); const {durationInFrames: D} = useVideoConfig();
  const maps = useMemo(() => { const m = makeMaps(); m.roadN.repeat.set(7, 40); m.roadCol.repeat.set(3, 12); m.roadR.repeat.set(3, 12); return m; }, []);
  const push = interpolate(f, [0, D], [0, 1], {...clamp, easing: Easing.bezier(0.3, 0, 0.5, 1)});
  const cam: V3 = [interpolate(push, [0, 1], [0.75, 0.25]) + Math.sin(f / 37) * 0.012, 0.98 + Math.sin(f / 29) * 0.009, interpolate(push, [0, 1], [4.5, 3.75])];
  const boy: V3 = [-0.62, 0, 0.15];
  const cars: {x: number; z: number; go: number; color: string; shadow?: boolean}[] = [
    {x: -2.15, z: -3.7, go: T.go, color: '#6e1616', shadow: true}, {x: 2.0, z: -5.0, go: T.go + 9, color: '#b9b29c', shadow: true},
    {x: -2.1, z: -10.2, go: T.go + 22, color: '#23405a'}, {x: 2.05, z: -11.2, go: T.go + 27, color: '#2a2c2e'},
  ];
  return (
    <>
      <color attach="background" args={['#0a1020']} />
      <fog attach="fog" args={['#141a2c', 9, 52]} />
      <Environment frames={1} resolution={256} background={false} environmentIntensity={0.55}>
        <color attach="background" args={['#070b16']} />
        <Lightformer form="rect" intensity={1.1} color="#30487c" position={[0, 9, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[9, 30, 1]} />
        {[-14, -6, 2, 9].map((z, i) => <Lightformer key={z} form="rect" intensity={9} color="#ffae5e" position={[i % 2 ? 5 : -5, 5, z]} rotation={[0, i % 2 ? -Math.PI / 2 : Math.PI / 2, 0]} scale={[1.2, 0.5, 1]} />)}
        <Lightformer form="rect" intensity={3} color="#ff3a22" position={[4, 3, 5]} rotation={[0, -2.4, 0]} scale={[0.7, 0.7, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffd9a8" position={[-7, 2, 4]} rotation={[0, Math.PI / 2, 0]} scale={[5, 1.4, 1]} />
      </Environment>
      <hemisphereLight args={['#6f8fd6', '#2a2018', 0.95]} />
      <directionalLight position={[5, 11, 9]} intensity={0.6} color="#8fabff" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18]} receiveShadow>
        <planeGeometry args={[9.4, 54]} />
        <MeshReflectorMaterial map={maps.roadCol} normalMap={maps.roadN} normalScale={new THREE.Vector2(0.36, 0.36)} roughnessMap={maps.roadR} roughness={1} mirror={0.55} blur={[360, 110]} mixBlur={1.8} mixStrength={2.6} resolution={1024} metalness={0.25} color="#a9afbd" envMapIntensity={0.3} />
      </mesh>
      {Array.from({length: 13}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -3.6 - i * 3.4]} receiveShadow><planeGeometry args={[0.13, 1.7]} /><meshStandardMaterial color="#8d8c82" roughness={0.75} map={maps.wear} transparent alphaMap={maps.wear} /></mesh>)}
      {/* zebra crossing, worn */}
      {Array.from({length: 11}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-4.1 + i * 0.82, 0.006, 0.35]} receiveShadow><planeGeometry args={[0.42, 2.3]} /><meshStandardMaterial color="#77756c" roughness={0.6} transparent alphaMap={maps.wear} /></mesh>)}
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <mesh position={[s * 5.75, 0.08, -18]} receiveShadow castShadow><boxGeometry args={[2.1, 0.16, 54]} /><meshStandardMaterial color="#6d6a66" map={maps.stucco} normalMap={maps.stuccoN} roughness={0.7} envMapIntensity={0.5} /></mesh>
          <Boxes items={Array.from({length: 40}, (_, i) => [[s * 4.68, 0.085, 7 - i * 1.0], [0.16, 0.19, 0.985], i % 2 ? '#8d8a80' : '#24262a'] as B)}><meshStandardMaterial roughness={0.6} /></Boxes>
          <Facade side={s} seed={s < 0 ? 11 : 83} maps={maps} />
        </group>
      ))}
      <Cables />
      <Sign pos={[-FX + 0.35, 3.05, -7.6]} ry={Math.PI / 2} text="بقالة الحي" bg="#b8281a" fg="#ffe9c9" glow={1.1} />
      <Sign pos={[FX - 0.35, 3.05, -3.0]} ry={-Math.PI / 2} text="حلويات" bg="#0d5a3b" fg="#f6e3a8" glow={0.9} />
      <Sign pos={[FX - 0.9, 4.3, -9.6]} ry={0} text="صيدلية" bg="#04351f" fg="#3dffa0" glow={1.6} w={1.3} h={0.62} />
      <Sign pos={[-FX + 0.95, 4.5, -12]} ry={0} text="موبايلات" bg="#0a2247" fg="#8cc7ff" glow={1.4} w={1.5} h={0.5} />
      <pointLight position={[-5.4, 2.6, -7.6]} color="#ff6a4a" intensity={9} distance={6} /><pointLight position={[5.3, 2.6, -3]} color="#63ffb0" intensity={5} distance={5} />
      <pointLight position={[FX - 0.9, 3.7, -9]} color="#3dffa0" intensity={10} distance={6} />
      {/* open shop spilling light on the pavement */}
      <mesh position={[-FX + 0.1, 1.35, -7.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.2, 2.4]} /><meshBasicMaterial color="#e08a3c" /></mesh>
      <Boxes items={Array.from({length: 30}, (_, i) => [[-FX + 0.2, 0.42 + Math.floor(i / 10) * 0.62, -8.55 + (i % 10) * 0.21], [0.16, 0.2 + (i * 7 % 5) * 0.05, 0.15], ['#a33', '#d9c06a', '#3a6', '#dcd6c8', '#37a', '#c63'][i * 5 % 6]] as B)}><meshStandardMaterial roughness={0.6} emissive="#5a3010" emissiveIntensity={0.6} /></Boxes>
      <pointLight position={[-5.4, 1.6, -7.6]} color="#ffb060" intensity={14} distance={7} />

      {cars.map((c, i) => <Car key={i} {...c} />)}
      <Lamp x={-4.95} z={0.6} shadow /><Lamp x={4.95} z={-8} /><Lamp x={-4.95} z={-16} /><Lamp x={4.95} z={-24} />
      <Signal pos={[3.2, 0, -3.7]} ry={-0.2} />
      <Boy pos={boy} ry={Math.PI - 0.16} />
      <Rain lamps={[[-3.6, 0.6], [3.6, -8]]} cars={cars.slice(0, 2).map((c) => [c.x, c.z + drive(sf, c.go)])} />
      <Splashes />
      <Cam fov={35} pos={cam} look={[interpolate(push, [0, 1], [0.42, 0.12]), 1.2, -2]} />
      <Lens focus={Math.hypot(cam[0] - boy[0], cam[2] - boy[2])} />
    </>
  );
};

/** Ep7 hero shot, T.end frames; `map` retimes the story to a narration */
export const StreetHero: React.FC<{map?: StoryMap}> = ({map}) => {
  const {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('sign font'));
  React.useEffect(() => { document.fonts.load(`900 80px ${F.ar}`, 'بقالة').finally(() => { setReady(true); continueRender(h); }); }, [h]);
  return <AbsoluteFill style={{background: '#05070d'}}>{ready && <ThreeCanvas width={width} height={height} shadows="soft" gl={{antialias: false}}><Story.Provider value={map ?? null}><Scene /></Story.Provider></ThreeCanvas>}</AbsoluteFill>;
};
