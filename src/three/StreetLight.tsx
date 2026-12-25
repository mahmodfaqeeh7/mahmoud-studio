// «الولد اللي على الإشارة» (Ep7, ch.7): a child between stopped cars at a red light, night, wet road, seen from his eye level.
// Reference for our 3D look: 7 techniques, each with its own 0..1 weight, so the demo can switch them on one at a time.
//   1 normal maps · 2 roughness map + wet reflections · 3 soft shadows · 4 ambient occlusion (GTAO)
//   5 volumetric light · 6 emissive bloom · 7 ACES tone mapping
// Post runs on three's own EffectComposer (works on --gl=swangle too, unlike @react-three/postprocessing).
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {MeshReflectorMaterial, RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {C, F} from '../brand';

export type Look = {normal: number; rough: number; shadow: number; ao: number; volume: number; bloom: number; aces: number};
export const FULL_LOOK: Look = {normal: 1, rough: 1, shadow: 1, ao: 1, volume: 1, bloom: 1, aces: 1};
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ---------- procedural maps (height field -> colour / normal / roughness) ----------
const S = 512;
function tex(px: Uint8ClampedArray, repeat: [number, number], srgb = false) {
  const t = new THREE.DataTexture(new Uint8Array(px), S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
function normalFrom(h: Float32Array, k: number, repeat: [number, number]) {
  const o = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (h[y * S + ((x + 1) % S)] - h[y * S + ((x + S - 1) % S)]) * k;
    const dy = (h[((y + 1) % S) * S + x] - h[((y + S - 1) % S) * S + x]) * k;
    const l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    o[i] = (-dx / l * 0.5 + 0.5) * 255; o[i + 1] = (-dy / l * 0.5 + 0.5) * 255; o[i + 2] = (1 / l * 0.5 + 0.5) * 255; o[i + 3] = 255;
  }
  return tex(o, repeat);
}
/** tileable value noise */
function noise(cells: number, seed: number) {
  const r = rng(seed), g = Array.from({length: cells * cells}, () => r()), o = new Float32Array(S * S);
  const sm = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S * cells, v = y / S * cells, a = Math.floor(u), b = Math.floor(v), s = sm(u - a), t = sm(v - b);
    const q = (i: number, j: number) => g[(j % cells) * cells + (i % cells)];
    o[y * S + x] = (q(a, b) * (1 - s) + q(a + 1, b) * s) * (1 - t) + (q(a, b + 1) * (1 - s) + q(a + 1, b + 1) * s) * t;
  }
  return o;
}
export const makeMaps = () => {
  // concrete block wall
  const grit = noise(128, 5), stain = noise(6, 9), h = new Float32Array(S * S), col = new Uint8ClampedArray(S * S * 4);
  const r = rng(21), shade = Array.from({length: 200}, () => r());
  const bw = 128, bh = 64;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const row = Math.floor(y / bh), xx = (x + (row % 2) * bw / 2) % S, c = Math.floor(xx / bw);
    const e = Math.min(xx % bw, bw - (xx % bw), y % bh, bh - (y % bh)), i = y * S + x;
    const m = Math.min(1, e / 5);
    h[i] = m * 0.8 + grit[i] * 0.22;
    const v = (92 + shade[row * 7 + c] * 34 + grit[i] * 22 - stain[i] * 34) * (0.62 + 0.38 * m);
    col[i * 4] = v * 1.06; col[i * 4 + 1] = v * 0.97; col[i * 4 + 2] = v * 0.86; col[i * 4 + 3] = 255;
  }
  // asphalt with puddles
  const ag = noise(170, 31), a2 = noise(64, 33), pud = noise(5, 41), pud2 = noise(11, 43);
  const ah = new Float32Array(S * S), ac = new Uint8ClampedArray(S * S * 4), ar = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const p = pud[i] * 0.7 + pud2[i] * 0.3, wet = Math.min(1, Math.max(0, (p - 0.48) * 9));
    ah[i] = (ag[i] * 0.65 + a2[i] * 0.35) * (1 - wet * 0.96);
    const v = (34 + ag[i] * 34) * (1 - wet * 0.45);
    ac[i * 4] = v; ac[i * 4 + 1] = v; ac[i * 4 + 2] = v * 1.06; ac[i * 4 + 3] = 255;
    const ro = 225 - wet * 178; ar[i * 4] = ar[i * 4 + 1] = ar[i * 4 + 2] = ro; ar[i * 4 + 3] = 255;
  }
  // stained stucco + worn road paint (used by StreetHero)
  const n1 = noise(24, 61), n2 = noise(4, 63), n3 = noise(90, 65), sc = new Uint8ClampedArray(S * S * 4), sh = new Float32Array(S * S), wr = new Uint8ClampedArray(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const v = 255 * (0.62 + 0.22 * n2[i] + 0.12 * n1[i] + 0.08 * n3[i]); sc[i * 4] = v; sc[i * 4 + 1] = v * 0.98; sc[i * 4 + 2] = v * 0.95; sc[i * 4 + 3] = 255; sh[i] = n1[i] * 0.5 + n3[i] * 0.5;
    const q = 255 * Math.min(1, Math.max(0.05, (n1[i] * 0.72 + n3[i] * 0.28 - 0.2) * 3)); wr[i * 4] = wr[i * 4 + 1] = wr[i * 4 + 2] = q; wr[i * 4 + 3] = 255;
  }
  return {
    stucco: tex(sc, [2, 2], true), stuccoN: normalFrom(sh, 1.6, [3, 3]), wear: tex(wr, [1, 1]),
    wallCol: tex(col, [5, 5], true), wallN: normalFrom(h, 2.6, [5, 5]),
    roadCol: tex(ac, [3, 9], true), roadN: normalFrom(ah, 2.2, [3, 9]), roadR: tex(ar, [3, 9]),
  };
};
type Maps = ReturnType<typeof makeMaps>;

// ---------- volumetric beam: additive cone, bright at the source, soft at the silhouette, drifting dust ----------
const beamMat = (color: string) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  uniforms: {c: {value: new THREE.Color(color)}, k: {value: 0}, t: {value: 0}},
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main(){ vUv=uv; vec4 m=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-m.xyz); vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*m; }`,
  fragmentShader: `uniform vec3 c; uniform float k; uniform float t; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vW;
    float n(vec3 p){ return .5+.5*sin(p.x*2.1+t)*sin(p.y*2.7-t*.7)*sin(p.z*1.9+t*.5); }
    void main(){ float edge=pow(clamp(abs(dot(normalize(vN),normalize(vV))),0.001,1.),2.2); float fall=pow(clamp(vUv.y,0.001,1.),1.7);
      gl_FragColor=vec4(c*edge*fall*(.7+.3*n(vW))*k,1.); }`,
});
export const Beam: React.FC<{pos: V3; rot?: V3; r0: number; r1: number; len: number; color: string; k: number}> = ({pos, rot = [0, 0, 0], r0, r1, len, color, k}) => {
  const f = useCurrentFrame();
  const mat = useMemo(() => beamMat(color), [color]);
  mat.uniforms.k.value = k; mat.uniforms.t.value = f / 30;
  return (
    <group position={pos} rotation={rot}>
      <mesh position={[0, -len / 2, 0]} material={mat} visible={k > 0.001} userData={{noAO: true}}>
        <cylinderGeometry args={[r0, r1, len, 48, 1, true]} />
      </mesh>
    </group>
  );
};

// ---------- set ----------
const Building: React.FC<{x: number; z: number; w: number; h: number; d: number; seed: number; maps: Maps; look: Look}> = ({x, z, w, h, d, seed, maps, look}) => {
  const side = x < 0 ? 1 : -1;
  const wins = useMemo(() => {
    const r = rng(seed), o: {y: number; z: number; lit: number; warm: boolean}[] = [];
    for (let yy = 3.6; yy < h - 1; yy += 2.5) for (let zz = -d / 2 + 1.4; zz < d / 2 - 0.8; zz += 2.3) o.push({y: yy, z: zz, lit: r() > 0.42 ? 0.6 + r() * 0.9 : 0.03, warm: r() > 0.25});
    return o;
  }, [seed, h, d]);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial map={maps.wallCol} normalMap={maps.wallN} normalScale={new THREE.Vector2(look.normal, look.normal)} roughness={0.92} />
      </mesh>
      {wins.map((q, i) => (
        <group key={i} position={[side * w / 2, q.y, q.z]} rotation={[0, side * Math.PI / 2, 0]}>
          <mesh position={[0, 0, 0.01]}><planeGeometry args={[1.0, 1.4]} />
            <meshStandardMaterial color="#0a0d14" roughness={0.25} emissive={q.warm ? '#ffb765' : '#9fc4ff'} emissiveIntensity={q.lit * 1.5} /></mesh>
          {[[0, 0.75, 1.24, 0.1], [0, -0.78, 1.34, 0.14], [-0.56, 0, 0.1, 1.5], [0.56, 0, 0.1, 1.5], [0, 0, 0.05, 1.4]].map(([a, b, ww, hh], k) => (
            <mesh key={k} position={[a, b, 0.06]} castShadow><boxGeometry args={[ww, hh, 0.14]} /><meshStandardMaterial color="#5b5348" roughness={0.8} /></mesh>
          ))}
          {i % 3 === 0 && <RoundedBox args={[0.8, 0.5, 0.42]} radius={0.04} position={[0, -1.12, 0.24]} castShadow><meshStandardMaterial color="#8d8f8c" roughness={0.6} /></RoundedBox>}
        </group>
      ))}
    </group>
  );
};

/** distant block facing the camera, windows only */
const FarBlock: React.FC<{x: number; z: number; w: number; h: number; seed: number}> = ({x, z, w, h, seed}) => {
  const wins = useMemo(() => {
    const r = rng(seed), o: [number, number, string, number][] = [];
    for (let y = 1.5; y < h - 0.8; y += 1.25) for (let q = -w / 2 + 0.7; q < w / 2 - 0.4; q += 1.05) if (r() > 0.5) o.push([q, y, r() > 0.3 ? '#ffb765' : '#9fc4ff', 0.5 + r() * 0.9]);
    return o;
  }, [seed, w, h]);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]}><boxGeometry args={[w, h, 4]} /><meshStandardMaterial color="#232838" roughness={0.95} /></mesh>
      {wins.map(([a, b, c, k], i) => <mesh key={i} position={[a, b, 2.02]}><planeGeometry args={[0.5, 0.72]} /><meshStandardMaterial color="#000" emissive={c} emissiveIntensity={k * 1.6} fog={false} /></mesh>)}
    </group>
  );
};

/** side profile (x = car length, +x is the nose) extruded across the width */
function profile(pts: [number, number][], width: number, bevel: number) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]);
  s.splineThru(pts.slice(1).map((q) => new THREE.Vector2(...q))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 40});
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(-Math.PI / 2);
  return g;
}
const CAR = {
  body: profile([[-2.0, 0.34], [-2.06, 0.62], [-2.0, 0.9], [-1.5, 0.96], [0.0, 0.97], [0.75, 0.94], [1.5, 0.86], [1.94, 0.74], [2.04, 0.52], [1.98, 0.32], [0, 0.28]], 1.8, 0.09),
  glass: profile([[-1.55, 0.94], [-1.1, 1.3], [-0.6, 1.42], [0.05, 1.42], [0.45, 1.24], [0.95, 0.92], [0, 0.9]], 1.52, 0.12),
  roof: profile([[-0.95, 1.4], [-0.6, 1.475], [-0.1, 1.48], [0.2, 1.41], [-0.3, 1.38]], 1.36, 0.06),
};
const Car: React.FC<{x: number; z: number; color: string; look: Look; main?: boolean}> = ({x, z, color, look, main}) => (
  <group position={[x, 0, z]}>
    <mesh geometry={CAR.body} castShadow receiveShadow>
      <meshPhysicalMaterial color={color} metalness={0.35} roughness={look.rough > 0.5 ? 0.26 : 0.75} clearcoat={look.rough} clearcoatRoughness={0.1} />
    </mesh>
    <mesh geometry={CAR.glass} castShadow>
      <meshStandardMaterial color="#0d131f" roughness={look.rough > 0.5 ? 0.1 : 0.7} metalness={0.4} />
    </mesh>
    <mesh geometry={CAR.roof} castShadow><meshPhysicalMaterial color={color} metalness={0.35} roughness={look.rough > 0.5 ? 0.26 : 0.75} clearcoat={look.rough} /></mesh>
    {[-0.92, 0.92].map((dx) => <RoundedBox key={dx} args={[0.2, 0.14, 0.12]} radius={0.04} position={[dx, 1.04, 0.62]} castShadow><meshStandardMaterial color={color} roughness={0.4} /></RoundedBox>)}
    {/* grille, bumper, plate */}
    <mesh position={[0, 0.62, 2.1]}><boxGeometry args={[0.86, 0.14, 0.05]} /><meshStandardMaterial color="#08090c" roughness={0.5} /></mesh>
    <RoundedBox args={[1.84, 0.2, 0.2]} radius={0.07} position={[0, 0.44, 2.04]} castShadow><meshStandardMaterial color="#14161b" roughness={0.6} /></RoundedBox>
    <mesh position={[0, 0.46, 2.16]}><planeGeometry args={[0.5, 0.13]} /><meshStandardMaterial color="#d9d9d2" roughness={0.6} /></mesh>
    {[-0.64, 0.64].map((dx) => (
      <group key={dx} position={[dx, 0.67, 2.09]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.115, 0.13, 0.12, 28]} /><meshStandardMaterial color="#fff" emissive="#ffe9c4" emissiveIntensity={5} /></mesh>
        <Beam pos={[0, 0, 0.04]} rot={[-Math.PI / 2 + 0.06, 0, dx * 0.06]} r0={0.14} r1={1.15} len={5.2} color="#ffdca8" k={look.volume * 0.1} />
      </group>
    ))}
    {[-0.86, 0.86].map((dx) => [-1.3, 1.32].map((dz) => (
      <mesh key={`${dx}${dz}`} position={[dx, 0.34, dz]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.34, 0.34, 0.24, 32]} /><meshStandardMaterial color="#0c0c0e" roughness={0.9} /></mesh>
    )))}
    {main && <SpotTo pos={[0, 0.85, 2.25]} to={[2.3, 0.1, 7.2]} color="#ffe2b8" intensity={135} angle={0.52} shadow={look.shadow > 0.5} />}
    {!main && <pointLight position={[0, 0.75, 2.9]} color="#ffe2b8" intensity={5} distance={7} decay={1.7} />}
  </group>
);

export const SpotTo: React.FC<{pos: V3; to: V3; color: string; intensity: number; angle: number; shadow: boolean; penumbra?: number}> = ({pos, to, color, intensity, angle, shadow, penumbra = 0.9}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      <primitive object={target} position={to} />
      <spotLight position={pos} target={target} color={color} intensity={intensity} angle={angle} penumbra={penumbra} distance={26} decay={1.6}
        castShadow={shadow} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-radius={6} />
    </>
  );
};

/** Small stylised boy from behind, a tray of gum in his hands (our own design, not the film's actor). */
const Boy: React.FC<{pos: V3; ry: number}> = ({pos, ry}) => {
  const f = useCurrentFrame();
  const br = Math.sin(f / 18) * 0.006;
  const cloth = (c: string) => <meshStandardMaterial color={c} roughness={0.95} />;
  const skin = <meshStandardMaterial color="#9a6a48" roughness={0.7} />;
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      {[-0.095, 0.095].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.34, 0]} castShadow><capsuleGeometry args={[0.072, 0.42, 6, 16]} />{cloth('#27324a')}</mesh>
          <RoundedBox args={[0.12, 0.08, 0.24]} radius={0.035} position={[0, 0.045, -0.035]} castShadow>{cloth('#3a2a20')}</RoundedBox>
        </group>
      ))}
      <group position={[0, br, 0]}>
        <mesh position={[0, 0.82, 0]} scale={[1, 1, 0.72]} castShadow><capsuleGeometry args={[0.165, 0.24, 8, 24]} />{cloth(C.orange)}</mesh>
        <mesh position={[0, 0.7, 0]} scale={[1, 1, 0.74]} castShadow><cylinderGeometry args={[0.168, 0.19, 0.24, 28]} />{cloth(C.orange)}</mesh>
        <mesh position={[0, 0.585, 0]} scale={[1, 1, 0.76]}><cylinderGeometry args={[0.192, 0.186, 0.035, 28]} />{cloth('#c95f00')}</mesh>
        <mesh position={[0, 1.06, 0.07]} scale={[1.25, 0.6, 0.8]} castShadow><sphereGeometry args={[0.12, 20, 16]} />{cloth('#d96700')}</mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.225, 0.84, -0.05]} rotation={[-0.35, 0, s * 0.14]} castShadow><capsuleGeometry args={[0.055, 0.22, 6, 14]} />{cloth(C.orange)}</mesh>
            <mesh position={[s * 0.18, 0.7, -0.22]} rotation={[-1.35, 0, 0]} castShadow><capsuleGeometry args={[0.048, 0.18, 6, 14]} />{cloth(C.orange)}</mesh>
          </group>
        ))}
        <mesh position={[0, 1.1, 0]} castShadow><cylinderGeometry args={[0.055, 0.06, 0.1, 16]} />{skin}</mesh>
        <mesh position={[0, 1.26, 0]} scale={[0.92, 1.04, 0.96]} castShadow><sphereGeometry args={[0.145, 32, 24]} />{skin}</mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.136, 1.24, 0.0]} scale={[0.4, 1, 0.7]} castShadow><sphereGeometry args={[0.04, 12, 10]} />{skin}</mesh>)}
        <mesh position={[0, 1.272, 0.012]} rotation={[0.75, 0, 0]} scale={[0.97, 1.0, 1.04]} castShadow><sphereGeometry args={[0.152, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} /><meshStandardMaterial color="#17110d" roughness={0.9} /></mesh>
        <RoundedBox args={[0.42, 0.06, 0.26]} radius={0.015} position={[0, 0.72, -0.36]} castShadow>{cloth('#8a6237')}</RoundedBox>
        {[-0.14, -0.05, 0.04, 0.13].map((x, i) => <RoundedBox key={x} args={[0.07, 0.05, 0.16]} radius={0.01} position={[x, 0.77, -0.36]} castShadow>{cloth(['#e7e2d5', '#c0392b', '#e7e2d5', '#2f7fc2'][i])}</RoundedBox>)}
      </group>
    </group>
  );
};

const TrafficLight: React.FC<{pos: V3; look: Look}> = ({pos, look}) => (
  <group position={pos}>
    <mesh position={[0, 1.7, 0]} castShadow><cylinderGeometry args={[0.06, 0.08, 3.4, 16]} /><meshStandardMaterial color="#3a3f46" metalness={0.6} roughness={0.5} /></mesh>
    <group position={[-0.02, 2.95, 0.14]} rotation={[0, -0.4, 0]}>
      <RoundedBox args={[0.42, 1.2, 0.26]} radius={0.05} castShadow><meshStandardMaterial color="#14161a" roughness={0.6} /></RoundedBox>
      {['#ff2a1a', '#3a2a08', '#08301a'].map((c, i) => (
        <group key={c} position={[0, 0.37 - i * 0.37, 0.14]}>
          <mesh><circleGeometry args={[0.13, 32]} /><meshStandardMaterial color="#000" emissive={c} emissiveIntensity={i === 0 ? 7 : 0.4} /></mesh>
          <mesh position={[0, 0.03, 0.09]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.155, 0.155, 0.2, 28, 1, true, Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#0d0e11" side={THREE.DoubleSide} roughness={0.8} /></mesh>
        </group>
      ))}
      <pointLight position={[0, 0.37, 0.6]} color="#ff2a1a" intensity={16} distance={9} decay={1.6} />
      <Beam pos={[0, 0.37, 0.16]} rot={[-1.05, 0, 0]} r0={0.12} r1={1.0} len={3.2} color="#ff3a20" k={look.volume * 0.16} />
    </group>
  </group>
);

const StreetLamp: React.FC<{x: number; z: number; look: Look; shadow?: boolean}> = ({x, z, look, shadow}) => {
  const s = x < 0 ? 1 : -1;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 3, 0]} castShadow><cylinderGeometry args={[0.055, 0.09, 6, 14]} /><meshStandardMaterial color="#2c3036" metalness={0.6} roughness={0.5} /></mesh>
      <mesh position={[s * 0.6, 5.95, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 1.3, 10]} /><meshStandardMaterial color="#2c3036" metalness={0.6} roughness={0.5} /></mesh>
      <RoundedBox args={[0.6, 0.12, 0.28]} radius={0.05} position={[s * 1.25, 5.92, 0]}><meshStandardMaterial color="#22262c" roughness={0.6} /></RoundedBox>
      <mesh position={[s * 1.25, 5.85, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.46, 0.2]} /><meshStandardMaterial color="#fff" emissive="#ffc27a" emissiveIntensity={6} side={THREE.DoubleSide} /></mesh>
      <SpotTo pos={[s * 1.25, 5.8, 0]} to={[s * 1.5, 0, 0]} color="#ffbf78" intensity={105} angle={0.78} shadow={!!shadow && look.shadow > 0.5} />
      <Beam pos={[s * 1.25, 5.82, 0]} r0={0.16} r1={2.5} len={5.8} color="#ffb869" k={look.volume * 0.17} />
    </group>
  );
};

const Rain: React.FC = () => {
  const f = useCurrentFrame();
  const N = 420;
  const seeds = useMemo(() => { const r = rng(77); return Array.from({length: N}, () => [r(), r(), r(), r()]); }, []);
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); return g; }, []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  seeds.forEach(([a, b, c, d], i) => {
    const x = (a - 0.5) * 12, z = 5.5 - c * 18, y = 7 - ((b * 7 + f * (0.24 + d * 0.1)) % 7);
    p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.012, y + 0.2 + d * 0.12, z);
  });
  p.needsUpdate = true;
  return <lineSegments geometry={geo} frustumCulled={false}><lineBasicMaterial color="#b9c8e6" transparent opacity={0.2} depthWrite={false} /></lineSegments>;
};

export const Cam: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  React.useLayoutEffect(() => {
    camera.fov = fov; camera.near = 0.1; camera.far = 70;
    camera.position.set(...pos); camera.lookAt(...look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  });
  return null;
};

/** Replaces R3F's own draw with render -> AO -> bloom -> tone map. */
const Post: React.FC<{look: Look}> = ({look}) => {
  const {gl, scene, camera, size} = useThree();
  const fx = useMemo(() => {
    const pr = gl.getPixelRatio(), w = Math.round(size.width * pr), h = Math.round(size.height * pr);
    const comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4}));
    comp.setPixelRatio(1); comp.setSize(w, h);
    const ao = new GTAOPass(scene, camera, w, h);
    ao.updateGtaoMaterial({radius: 0.55, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 12, distanceFallOff: 1, screenSpaceRadius: false} as never);
    // light beams and rain must not write into the AO depth/normal buffer
    const a = ao as unknown as {overrideVisibility: () => void; _visibilityCache: Map<THREE.Object3D, boolean>};
    const base = a.overrideVisibility.bind(ao);
    a.overrideVisibility = () => { base(); scene.traverse((o) => { if (o.userData.noAO) { if (!a._visibilityCache.has(o)) a._visibilityCache.set(o, o.visible); o.visible = false; } }); };
    const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0, 0.5, 1.15);
    comp.addPass(new RenderPass(scene, camera)); comp.addPass(ao); comp.addPass(bloom); comp.addPass(new OutputPass());
    return {comp, ao, bloom};
  }, [gl, scene, camera, size.width, size.height]);
  useFrame(() => {
    fx.ao.enabled = look.ao > 0.01; fx.ao.blendIntensity = look.ao;
    fx.bloom.enabled = look.bloom > 0.01; fx.bloom.strength = look.bloom * 0.3;
    gl.toneMapping = look.aces > 0.5 ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    gl.toneMappingExposure = look.aces > 0.5 ? 1.25 : 1;
    fx.comp.render(1 / 30);
  }, 1);
  return null;
};

const Street: React.FC<{look: Look; push: number}> = ({look, push}) => {
  const f = useCurrentFrame();
  const maps = useMemo(makeMaps, []);
  const wet = look.rough > 0.5;
  const nrm = useMemo(() => new THREE.Vector2(), []);
  nrm.set(look.normal * 0.7, look.normal * 0.7);
  return (
    <>
      <color attach="background" args={['#0b1226']} />
      <fog attach="fog" args={['#131c38', 12, 62]} />
      <hemisphereLight args={['#6f8bd0', '#241a12', 0.95]} />
      <directionalLight position={[-6, 12, 4]} intensity={0.5} color="#8fa9ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]} receiveShadow>
        <planeGeometry args={[9, 42]} />
        {wet
          ? <MeshReflectorMaterial key="wet" map={maps.roadCol} normalMap={maps.roadN} normalScale={nrm} roughnessMap={maps.roadR} roughness={1} mirror={0.55} blur={[420, 120]} mixBlur={2.2} mixStrength={3.2} resolution={1024} metalness={0.25} color="#b9bfce" />
          : <meshStandardMaterial key="dry" map={maps.roadCol} normalMap={maps.roadN} normalScale={nrm} roughness={0.95} />}
      </mesh>
      {/* lane dashes + stop line */}
      {Array.from({length: 9}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 1 - i * 3.4]} receiveShadow><planeGeometry args={[0.13, 1.7]} /><meshStandardMaterial color="#a9a99f" roughness={0.8} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, -1.35]} receiveShadow><planeGeometry args={[8.4, 0.32]} /><meshStandardMaterial color="#a9a99f" roughness={0.8} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 5.4, 0.09, -12]} receiveShadow castShadow><boxGeometry args={[1.9, 0.18, 42]} />
          <meshStandardMaterial color="#6a6a6c" normalMap={maps.wallN} normalScale={nrm} roughness={0.85} /></mesh>
      ))}
      <Building x={-8.3} z={-2} w={4} h={13} d={13} seed={3} maps={maps} look={look} />
      <Building x={-8.6} z={-16} w={4} h={18} d={13.5} seed={8} maps={maps} look={look} />
      <Building x={8.3} z={-4} w={4} h={16} d={14} seed={14} maps={maps} look={look} />
      <Building x={8.7} z={-18.5} w={4} h={12} d={13} seed={27} maps={maps} look={look} />
      <FarBlock x={-3.4} z={-33} w={7} h={15} seed={33} />
      <FarBlock x={3.6} z={-37} w={8} h={21} seed={52} />
      <FarBlock x={0.6} z={-46} w={9} h={27} seed={71} />
      <Car x={-2.05} z={-4.0} color="#7f1d1d" look={look} main />
      <Car x={2.1} z={-4.7} color="#24405e" look={look} />
      <Car x={-2.0} z={-10.2} color="#8a8d92" look={look} />
      <Car x={2.05} z={-11} color="#2b2d31" look={look} />
      <Car x={-2.05} z={-16.6} color="#4b3a2a" look={look} />
      <StreetLamp x={-4.75} z={1.2} look={look} shadow />
      <StreetLamp x={4.75} z={-7} look={look} />
      <StreetLamp x={-4.75} z={-15} look={look} />
      <TrafficLight pos={[4.3, 0, -1.1]} look={look} />
      <Boy pos={[0.12, 0, 1.35]} ry={0.22} />
      <Rain />
      <Cam fov={42} pos={[interpolate(push, [0, 1], [0.9, 0.62]), 1.18 + Math.sin(f / 28) * 0.008, interpolate(push, [0, 1], [6.1, 5.35])]} look={[0.35, 1.42, -2]} />
      <Post look={look} />
    </>
  );
};

export const StreetScene: React.FC<{look: Look; push: number}> = ({look, push}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{antialias: false}}>
      <Street look={look} push={push} />
    </ThreeCanvas>
  );
};

/** The Ep7 shot itself. */
export const ThreeStreet: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#070b18'}}>
      <StreetScene look={FULL_LOOK} push={interpolate(f, [0, durationInFrames], [0, 1], {easing: Easing.bezier(0.4, 0, 0.3, 1)})} />
    </AbsoluteFill>
  );
};

const STEPS: [keyof Look, string, string][] = [
  ['normal', 'Normal mapping', 'خشونة الحيطان والأسفلت'], ['rough', 'Roughness mapping', 'أرض مبلولة بتعكس الضو'], ['shadow', 'Soft shadows', 'ظلال ناعمة'],
  ['ao', 'Ambient occlusion', 'عمق بالزوايا'], ['volume', 'Volumetric light', 'الضو بيبيّن بالجو'], ['bloom', 'Emissive bloom', 'توهّج اللمبات'], ['aces', 'ACES tone mapping', 'ألوان سينمائية'],
];
const T0 = 30, STEP = 36;
/** Breakdown: same street, same camera, one technique at a time. */
export const ThreeStreetBreakdown: React.FC = () => {
  const f = useCurrentFrame();
  const at = (i: number) => T0 + i * STEP;
  const soft = (i: number) => interpolate(f, [at(i), at(i) + 10], [0, 1], clamp);
  const hard = (i: number) => (f >= at(i) ? 1 : 0);
  const look: Look = {normal: soft(0), rough: hard(1), shadow: hard(2), ao: soft(3), volume: soft(4), bloom: soft(5), aces: hard(6)};
  const n = Math.min(7, Math.max(0, Math.floor((f - T0) / STEP) + 1));
  const end = at(7);
  const label = n === 0 ? ['بدون أي تقنية', 'Before'] : f >= end ? ['السبعة مع بعض', 'All 7'] : [STEPS[n - 1][2], STEPS[n - 1][1]];
  const s = n === 0 ? f : f >= end ? f - end : f - at(n - 1);
  return (
    <AbsoluteFill style={{background: '#070b18'}}>
      <StreetScene look={look} push={0.35} />
      <AbsoluteFill style={{background: 'linear-gradient(160deg, rgba(5,8,18,.85), transparent 38%)'}} />
      <div style={{position: 'absolute', left: 90, top: 64, textAlign: 'left', opacity: interpolate(s, [0, 7], [0, 1], clamp), transform: `translateY(${interpolate(s, [0, 9], [18, 0], clamp)}px)`}}>
        <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 40, color: C.orange}}>{label[1]}</div>
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 76, color: C.paper, direction: 'rtl'}}>{label[0]}</div>
      </div>
      <div style={{position: 'absolute', left: 90, top: 262, display: 'flex', gap: 12}}>
        {STEPS.map((_, i) => <div key={i} style={{width: 52, height: 10, borderRadius: 5, background: i < n ? C.orange : 'rgba(244,239,230,.25)'}} />)}
      </div>
    </AbsoluteFill>
  );
};
