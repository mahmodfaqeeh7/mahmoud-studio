// «العالم بعد ما انكسر كل قفل» — the street in the lamp. One street, two ladders: cold screens (act 1) → lamp off → warm paper (act 2).
// Units: metres, y up. Vertical frame (9:16): the camera's aspect is set by main.js.
import * as THREE from 'three';
import { sheet, skyPanel, moon, setMoon, text } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, lerp, clamp, TAU, ss, seg, eio, eo, back, track } from './lib.js';

export const PAPER = '#9a9a9a', BASE = new THREE.Color(PAPER).r;
export const cut = (x, fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.strokeStyle = '#000'; fn(); x.restore(); };
const col = h => new THREE.Color(h);
const tintMix = (m, a, b, k, g = 1) => m.material.color.copy(col(a)).lerp(col(b), k).multiplyScalar(g / BASE);
export const AR = '"Amiri"';
const COLD_WIN = '#8fd3ff', WARM_WIN = '#ffbf68', ACCENT = '#ff7a00';

export function glowDisc(r, c = '#ffd590') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { col: { value: col(c) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float r = length(vUv - .5) * 2.; gl_FragColor = vec4(col * k * (pow(max(0., 1. - r), 3.) * .9 + pow(max(0., 1. - r * 4.), 2.) * .8), 1.); }' }));
  m.renderOrder = 12; m.userData.set = k => { m.material.uniforms.k.value = k; }; m.userData.col = c2 => m.material.uniforms.col.value.set(c2); return m;
}
// a paper strip that grows from its right edge (Arabic reads right to left)
export function strip(U, s, o) {
  const w = o.w, h = o.h;
  const m = sheet({ U, w, h, x: o.x, y: o.y, z: o.z, ax: w / 2, trans: .3, shadow: o.shadow ?? true, recv: false, ppm: o.ppm || 14000, finish: { rim: .45, under: .2 }, draw: c => {
    c.fillStyle = o.paper || '#efdcb2'; c.beginPath(); c.moveTo(-w / 2 + h * .22, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2 + h * .22, h / 2); c.lineTo(-w / 2, 0); c.closePath(); c.fill();
    text(c, s, w * .04, -h * .06, h * (o.size ?? .6), o.font || AR, { fill: o.ink || '#24160e', weight: 700 });
  } });
  m.userData.reveal = k => { k = clamp(k, .0001, 1); m.scale.x = k; m.material.map.repeat.x = k; m.material.map.offset.x = 1 - k; m.visible = k > .002; };
  m.userData.reveal(0);
  return m;
}
const padlock = (x, cx, cy, s, shackle = true) => {   // a padlock silhouette (body + optional shackle)
  x.beginPath(); x.roundRect(cx - s * .5, cy - s * .55, s, s * .78, s * .12); x.fill();
  if (shackle) { x.lineWidth = s * .16; x.beginPath(); x.arc(cx, cy + s * .22, s * .3, Math.PI, 0); x.moveTo(cx - s * .3, cy + s * .22); x.lineTo(cx - s * .3, cy + .0); x.moveTo(cx + s * .3, cy + s * .22); x.lineTo(cx + s * .3, cy); x.stroke(); }
  cut(x, () => { x.beginPath(); x.arc(cx, cy - s * .18, s * .09, 0, TAU); x.fill(); x.fillRect(cx - s * .035, cy - s * .4, s * .07, s * .2); });
};
const person = (x, cx, by, h, face = 1) => {   // a seated / standing silhouette, profile facing `face`
  x.beginPath(); x.arc(cx, by + h * .78, h * .14, 0, TAU); x.fill();
  x.beginPath(); x.moveTo(cx + face * h * .13, by + h * .8); x.lineTo(cx + face * h * .2, by + h * .74); x.lineTo(cx + face * h * .12, by + h * .72); x.fill();   // nose
  x.beginPath(); x.moveTo(cx - h * .26, by); x.quadraticCurveTo(cx - h * .24, by + h * .58, cx, by + h * .6); x.quadraticCurveTo(cx + h * .24, by + h * .58, cx + h * .26, by); x.closePath(); x.fill();
};

// —— the street. part 1 = lines 1–7, part 2 = lines 9–12 (the desk shot sits between them) ——
export function street(E, part = 1) {
  const H = E.H;
  const S = stage({ light: [0, .06, -.12], lightR: .16, lightCol: '#9fc4f0', key: 1.2, keyCol: '#c8d4ff', amb: .25, ambCol: '#5a6ca8', floor: .3, keyPos: [-.04, .34, .32], keyTarget: [0, -.02, -.1], keyAngle: 1.0 });
  const { U } = S;
  const skyC = S.add(skyPanel({ w: .9, h: .8, y: .05, z: -.142, stops: [[0, '#04081a'], [.5, '#0a1636'], [.85, '#16265a'], [1, '#22366e']], stars: 420, seed: 4 }));
  const skyW = S.add(skyPanel({ w: .9, h: .8, y: .05, z: -.1415, stops: [[0, '#0d0816'], [.45, '#2a1830'], [.8, '#6a3a40'], [1, '#a8604a']], stars: 260, seed: 9 }));
  skyW.material.transparent = true;
  const mn = S.add(moon({ x: 0, y: .155, z: -.139, r: .011, gain: 1.6, halo: 5, haloGain: .18 }));

  // the machine: a paper chandelier of rings and tubes, hanging from the top of the box; its core is the one accent
  const mach = S.add(sheet({ U, w: .07, h: .16, ay: .07, z: -.118, trans: .25, glow: 3, glowCol: ACCENT, ppm: 9000, glowRes: 1, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER;
      x.fillRect(-.0012, .0, .0024, .08);
      const rings = [[.0, .028], [-.022, .024], [-.044, .02], [-.064, .015]];
      for (const [ry, rw] of rings) { x.fillRect(-rw, ry - .002, rw * 2, .004); for (let k = -3; k <= 3; k++) x.fillRect(k * rw / 3.5 - .0006, ry - .02, .0012, .02); }
      x.beginPath(); x.moveTo(-.012, -.068); x.lineTo(.012, -.068); x.lineTo(.004, -.078); x.lineTo(-.004, -.078); x.closePath(); x.fill();
      cut(x, () => { for (const [ry, rw] of rings) { x.lineWidth = .0008; x.beginPath(); x.moveTo(-rw + .002, ry); x.lineTo(rw - .002, ry); x.stroke(); } });
      x.save(); x.fillStyle = '#c8a070'; x.beginPath(); x.arc(0, -.036, .006, 0, TAU); x.fill(); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.04, -.09, .08, .18); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -.036, .006, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; for (const [ry, rw] of [[.0, .028], [-.022, .024], [-.044, .02], [-.064, .015]]) g.fillRect(-rw, ry - .0008, rw * 2, .0016); } }));
  const machGlow = S.add(glowDisc(.03, ACCENT));

  // far towers: hundreds of small windows (screens)
  const FW = []; { const R = mulberry(21); for (let bx = -.3; bx < .3; bx += .022 + R() * .02) { const w = .016 + R() * .02, h = .07 + R() * .14; FW.push({ bx, w, h }); } }
  const winsOf = (b, R) => { const out = []; for (let wy = -.05; wy < -.06 + b.h - .008; wy += .0075) for (let wx = b.bx + .003; wx < b.bx + b.w - .004; wx += .0055) if (R() < .7) out.push([wx, wy]); return out; };
  const far = S.add(sheet({ U, w: .62, h: .34, y: .04, z: -.124, trans: .8, glow: 2.2, glowCol: COLD_WIN, ppm: 3400, glowRes: 1,
    draw: x => { x.fillStyle = PAPER; x.translate(0, -.04); for (const b of FW) x.fillRect(b.bx, -.17, b.w, b.h + .11); const R = mulberry(5); x.save(); x.fillStyle = '#c8a070'; for (const b of FW) for (const [wx, wy] of winsOf(b, R)) x.fillRect(wx, wy, .0026, .0036); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.31, -.17, .62, .34); g.translate(0, -.04); g.fillStyle = '#fff'; const R = mulberry(5); for (const b of FW) for (const [wx, wy] of winsOf(b, R)) g.fillRect(wx, wy, .0026, .0036); } }));

  // the street: hero block (centre, lock windows), the bank (left), the corner shop (right)
  const GY = -.07;
  const HW = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) HW.push([-.018 + c * .018, -.04 + r * .034]);
  const BANK = { x0: -.135, x1: -.045, top: .05, door: [-.105, -.065, GY, -.01], up: [-.09, .016] };
  const SHOP = { x0: .045, x1: .135, top: .06, win: [.06, .12, GY + .012, -.018], up: [.09, .02] };
  const mid = S.add(sheet({ U, w: .4, h: .32, y: .02, z: -.104, trans: .3, glow: 2.4, glowCol: COLD_WIN, ppm: 6000, glowRes: 1,
    draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.translate(0, -.02);
      x.fillRect(-.03, GY, .06, .17); x.beginPath(); x.moveTo(-.034, GY + .17); x.lineTo(0, GY + .19); x.lineTo(.034, GY + .17); x.closePath(); x.fill();   // hero block + gable
      x.beginPath(); x.arc(0, GY + .2, .012, 0, TAU); x.fill();                                                                                 // clock disc
      x.fillRect(BANK.x0, GY, BANK.x1 - BANK.x0, BANK.top - GY); for (let k = 0; k < 5; k++) x.fillRect(BANK.x0 + .004 + k * .02, BANK.top, .006, .006);   // bank + crenels
      x.fillRect(SHOP.x0, GY, SHOP.x1 - SHOP.x0, SHOP.top - GY); x.beginPath(); x.moveTo(SHOP.x0 - .004, SHOP.top); x.lineTo((SHOP.x0 + SHOP.x1) / 2, SHOP.top + .02); x.lineTo(SHOP.x1 + .004, SHOP.top); x.closePath(); x.fill();
      x.fillRect(-.2, GY - .1, .4, .1);
      cut(x, () => { x.beginPath(); x.arc(0, GY + .2, .009, 0, TAU); x.fill(); });                                                            // clock face (light through)
      x.save(); x.fillStyle = '#c8a070';
      for (const [wx, wy] of HW) x.fillRect(wx - .006, wy, .012, .016);
      x.fillRect(BANK.door[0], BANK.door[2], BANK.door[1] - BANK.door[0], BANK.door[3] - BANK.door[2]);
      x.fillRect(BANK.up[0] - .009, BANK.up[1], .018, .02); x.fillRect(SHOP.up[0] - .009, SHOP.up[1], .018, .02);
      x.fillRect(SHOP.win[0], SHOP.win[2], SHOP.win[1] - SHOP.win[0], SHOP.win[3] - SHOP.win[2]); x.restore();
      x.fillStyle = PAPER; for (const [wx, wy] of HW) padlock(x, wx, wy + .007, .0075, false); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.2, -.16, .4, .32); g.translate(0, -.02); g.fillStyle = '#fff';
      for (const [wx, wy] of HW) g.fillRect(wx - .006, wy, .012, .016);
      g.fillRect(BANK.door[0], BANK.door[2], BANK.door[1] - BANK.door[0], BANK.door[3] - BANK.door[2]);
      g.fillRect(BANK.up[0] - .009, BANK.up[1], .018, .02); g.fillRect(SHOP.up[0] - .009, SHOP.up[1], .018, .02);
      g.fillRect(SHOP.win[0], SHOP.win[2], SHOP.win[1] - SHOP.win[0], SHOP.win[3] - SHOP.win[2]); g.beginPath(); g.arc(0, GY + .2, .009, 0, TAU); g.fill();
      g.fillStyle = '#000'; for (const [wx, wy] of HW) padlock(g, wx, wy + .007, .0075, false); } }));
  // shackles: one small sheet per window, pivot on the right foot, they swing open on «قفل»
  const shackles = HW.map(([wx, wy]) => S.add(sheet({ U, w: .01, h: .012, x: wx + .00225, y: wy + .007 + .0017, z: -.1032, trans: .2, shadow: false, ppm: 26000, draw: x => {
    x.strokeStyle = PAPER; x.lineWidth = .0011; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, .0025); x.arc(-.00225, .0025, .00225, 0, Math.PI); x.lineTo(-.0045, 0); x.stroke(); } })));
  const bankSign = S.add(sheet({ U, w: .05, h: .012, x: (BANK.x0 + BANK.x1) / 2, y: BANK.door[3] + .01, z: -.1031, trans: .3, shadow: false, ppm: 16000, finish: { rim: .3, under: .2 }, draw: c => { c.fillStyle = '#d8c8a0'; c.fillRect(-.025, -.006, .05, .012); text(c, 'البنك', 0, -.0006, .0085, AR, { fill: '#1a1a2a', weight: 700 }); } }));
  const shutter = S.add(sheet({ U, w: .044, h: .062, x: (BANK.door[0] + BANK.door[1]) / 2, y: BANK.door[3] + .002 - .031, ay: .031, z: -.1031, trans: .15, ppm: 9000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.022, -.03, .044, .06); cut(x, () => { for (let k = 0; k < 14; k++) x.fillRect(-.02, -.028 + k * .004, .04, .0006); }); } }));

  // silhouettes in windows (act 1: the frightened; act 2: the shopkeeper, the father, the neighbour)
  const fig = (px, py, h, face, z = -.1036) => S.add(sheet({ U, w: h * .7, h: h * 1.05, x: px, y: py, ay: -h * .5, z, trans: .05, shadow: false, ppm: 22000, draw: x => { x.fillStyle = PAPER; person(x, 0, -h * .5, h, face); } }));
  const scared = HW.filter((_, i) => i % 2 === 0 || i === 5).map(([wx, wy], i) => fig(wx + (i % 2 ? .002 : -.002), wy - .02 + .002, .014, i % 2 ? -1 : 1));
  const keeper = fig(.11, SHOP.win[2] - .02 - .001, .036, -1);
  const father = fig(SHOP.up[0] - .003, SHOP.up[1] - .02 + .001, .018, -1);
  const neighbour = fig(BANK.up[0] + .003, BANK.up[1] - .02 + .001, .018, 1);
  const hands = [.0075, .0055].map((len, i) => S.add(sheet({ U, w: .0016, h: len + .001, x: 0, y: GY + .2 - len / 2, ay: -len / 2, z: -.1032, trans: .1, shadow: false, ppm: 30000, draw: x => { x.fillStyle = i ? '#3a2416' : PAPER; x.fillRect(-.0006, -len / 2, .0012, len); } })));

  // poles and cables (they fall in act 1), lanterns (act 2)
  const POLES = [-.04, .04];
  const poles = S.add(sheet({ U, w: .4, h: .3, z: -.088, trans: .08, ppm: 6000, draw: x => { x.fillStyle = PAPER; for (const px of POLES) { x.fillRect(px - .0011, GY - .02, .0022, .14); x.fillRect(px - .006, GY + .115, .012, .0016); } } }));
  const cables = S.add(sheet({ U, w: .5, h: .06, y: GY + .1, z: -.0875, trans: .08, shadow: false, ppm: 7000, draw: x => { x.strokeStyle = PAPER; x.lineWidth = .0006;
    for (const dy of [.015, .009]) { x.beginPath(); for (let u = -.25; u <= .25; u += .002) { const seg2 = (u - (-.04)) / .08, sag = u > -.04 && u < .04 ? -.012 * Math.sin(Math.PI * seg2) : -.006 * Math.sin(Math.PI * ((u + .25) % .08) / .08); u === -.25 ? x.moveTo(u, dy + sag) : x.lineTo(u, dy + sag); } x.stroke(); } } }));
  const LAN = []; for (let u = -.035; u <= .036; u += .01) LAN.push([u, GY + .087 - .012 * Math.sin(Math.PI * (u + .04) / .08)]);
  const lanterns = S.add(sheet({ U, w: .2, h: .06, y: GY + .08, z: -.06, trans: .2, glow: 2.6, glowCol: '#ffb860', ppm: 12000, glowRes: 1, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.lineWidth = .0004; x.translate(0, -(GY + .08));
      x.beginPath(); for (let u = -.04; u <= .04; u += .002) { const y = GY + .095 - .012 * Math.sin(Math.PI * (u + .04) / .08); u === -.04 ? x.moveTo(u, y) : x.lineTo(u, y); } x.stroke();
      for (const [lx, ly] of LAN) { x.fillRect(lx - .0002, ly + .001, .0004, .007); x.save(); x.fillStyle = '#c8a070'; x.beginPath(); x.ellipse(lx, ly - .001, .0026, .0034, 0, 0, TAU); x.fill(); x.restore(); x.fillRect(lx - .0018, ly + .0022, .0036, .0008); } },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.1, -.03, .2, .06); g.translate(0, -(GY + .08)); g.fillStyle = '#fff'; for (const [lx, ly] of LAN) { g.beginPath(); g.ellipse(lx, ly - .001, .0026, .0034, 0, 0, TAU); g.fill(); } } }));
  const paperBanner = S.add(strip(U, 'ورق', { w: .05, h: .016, x: 0, y: GY + .052, z: -.058, size: .72 }));

  // the front: street and kerb, the darkest layer (subtitles sit on it)
  const front = S.add(sheet({ U, w: .6, h: .3, y: -.12, z: -.035, trans: .03, ppm: 3400, draw: x => { x.fillStyle = PAPER; x.translate(0, .12);
    x.beginPath(); x.moveTo(-.3, -.3); for (let u = -.3; u <= .3; u += .004) x.lineTo(u, GY - .024 + .002 * Math.sin(u * 40)); x.lineTo(.3, -.3); x.closePath(); x.fill();
    x.fillRect(-.075, GY - .026, .0016, .022); x.fillRect(-.084, GY - .006, .02, .0016); x.beginPath(); x.arc(.07, GY - .016, .006, 0, TAU); x.arc(.088, GY - .016, .006, 0, TAU); x.lineWidth = .0012; x.strokeStyle = PAPER; x.stroke(); x.fillRect(.07, GY - .016, .018, .0012); } }));

  // the icons: a dark card with four cut-outs (bank card, key, chat, photo); light pours through them on «مكشوف»
  const ICW = .068;
  const icons = S.add(sheet({ U, w: ICW, h: ICW * 1.05, z: -.022, trans: .02, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-ICW / 2, -ICW * .525, ICW, ICW * 1.05, .004); x.fill();
    cut(x, () => { const s = ICW * .3, L2 = .0016; x.lineWidth = L2; x.lineCap = 'round'; x.lineJoin = 'round';
      const at = [[-.024, .026], [.024, .026], [-.024, -.026], [.024, -.026]];
      { const [cx, cy] = at[0]; x.strokeRect(cx - s / 2, cy - s * .32, s, s * .64); x.fillRect(cx - s / 2, cy + s * .08, s, L2 * 1.4); }
      { const [cx, cy] = at[1]; x.beginPath(); x.arc(cx - s * .22, cy, s * .18, 0, TAU); x.moveTo(cx - s * .04, cy); x.lineTo(cx + s * .48, cy); x.moveTo(cx + s * .34, cy); x.lineTo(cx + s * .34, cy - s * .16); x.moveTo(cx + s * .46, cy); x.lineTo(cx + s * .46, cy - s * .12); x.stroke(); }
      { const [cx, cy] = at[2]; x.beginPath(); x.moveTo(cx - s / 2, cy + s * .34); x.lineTo(cx + s / 2, cy + s * .34); x.lineTo(cx + s / 2, cy - s * .16); x.lineTo(cx - s * .1, cy - s * .16); x.lineTo(cx - s * .3, cy - s * .38); x.lineTo(cx - s * .3, cy - s * .16); x.lineTo(cx - s / 2, cy - s * .16); x.closePath(); x.stroke(); }
      { const [cx, cy] = at[3]; x.strokeRect(cx - s / 2, cy - s * .36, s, s * .72); x.beginPath(); x.arc(cx - s * .2, cy + s * .14, s * .08, 0, TAU); x.moveTo(cx - s * .44, cy - s * .3); x.lineTo(cx - s * .1, cy); x.lineTo(cx + s * .08, cy - s * .14); x.lineTo(cx + s * .44, cy - s * .3); x.stroke(); } }); } }));
  const iconLight = S.add(glowDisc(.09, '#dff2ff')); iconLight.renderOrder = 1;
  const exposed = S.add(strip(U, 'مكشوف', { w: .056, h: .016, x: 0, y: -.06, z: -.019, paper: '#e8d2c0', ink: '#7a1d14', size: .7, shadow: false }));

  const numbers = ['٠٧٩٥٤٢٣١٨', '٠٧٧٨١٣٠٦٥', '٠٦٤٦٢٢٠٩'].map((s, i) => S.add(strip(U, s, { w: .036, h: .0085, x: SHOP.up[0] - .03 + i * .004, y: SHOP.up[1] + .03 - i * .012, z: -.07, size: .62, font: AR })));
  const notes = ['أبو أحمد: ٣ دنانير', 'أم سامي: دينار ونص', 'خبز وحليب: ٢'].map((s, i) => S.add(strip(U, s, { w: .046, h: .0085, x: .09 + i * .002, y: SHOP.win[3] - .004 - i * .0105, z: -.07, size: .62, paper: '#f3e7cc' })));

  const LADDER = { // [cold, warm]
    far: ['#3d5a92', '#b88a62'], mid: ['#18244a', '#4a2a1c'], poles: ['#0c1430', '#24140c'], front: ['#04081a', '#0e0704'], icons: ['#0a0f22', '#0a0f22'],
    fig: ['#05081a', '#140a06'], mach: ['#6a80b8', '#6a80b8'], shutter: ['#24345e', '#24345e'],
  };
  const glowSheets = [far, mid];
  const P1 = part === 1;
  const cam = P1 ? track([
    [0, [0, .03, .4, 0, .02, -.1]], [H.locks + 1.4, [0, .03, .35, 0, .025, -.1]],
    [H.machine + .4, [0, .06, .4, 0, .07, -.12]], [H.machine + 3.6, [0, .13, .44, 0, .15, -.13]], [H.once + .2, [0, .08, .48, 0, .075, -.12]],
    [H.icons + .1, [0, .05, .46, 0, .045, -.1]], [H.icons + 1.2, [0, .03, .36, 0, .03, -.06]], [H.shutter - .6, [0, .03, .36, 0, .03, -.06]],
    [H.shutter + .4, [-.075, .0, .32, -.08, .0, -.1]], [H.cables - .6, [-.075, .0, .31, -.08, .0, -.1]], [H.cables + .6, [-.02, .03, .46, -.02, .03, -.1]],
    [H.fear + .3, [0, .02, .34, 0, .022, -.1]], [H.off, [0, .022, .33, 0, .024, -.1]], [H.on + .2, [0, .02, .4, 0, .02, -.1]], [H.paper + 1, [0, .01, .5, 0, .012, -.09]], [E.T0 + E.dur + 1, [0, .01, .52, 0, .012, -.09]],
  ]) : track([
    [E.T0, [.088, -.035, .25, .088, -.038, -.1]], [H.notebook + 1.5, [.09, -.04, .22, .09, -.042, -.1]],
    [H.numbers - .5, [.085, .005, .27, .085, .01, -.1]], [H.numbers + 1.5, [.082, .012, .26, .082, .018, -.1]],
    [H.face - 1.2, [0, .02, .42, 0, .025, -.1]], [H.face + 1, [0, .022, .4, 0, .026, -.1]],
    [H.calm + .3, [0, .03, .48, 0, .035, -.1]], [E.T0 + E.dur + 1, [0, .032, .55, 0, .04, -.1]],
  ]);
  return {
    S,
    update(t) {
      const fl = 1 + .05 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
      const warm = P1 ? ss(seg(t, H.on, H.on + 1.4)) : 1;
      const off = P1 ? 1 - ss(seg(t, H.off - .05, H.off + .12)) : 1;           // the lamp switch
      const on = P1 ? (t < H.on ? 0 : 1) : 1;
      const lampK = (t >= H.off && t < H.on && P1) ? 0 : (t >= H.on ? ss(seg(t, H.on, H.on + .5)) : off);
      // backlight: cold → off → warm (source first, then layers in a stagger, then windows)
      U.uLightCol.value.copy(col('#9fc4f0')).lerp(col('#ffcf8a'), warm); U.uLit.value = .9 * lampK;
      S.key.intensity = 1.2 * lampK * (P1 && t < H.on ? 1 : lerp(1, .9, warm)); S.amb.intensity = .25 * lampK + .02;
      S.key.color.copy(col('#c8d4ff')).lerp(col('#ffe2bc'), warm); S.amb.color.copy(col('#5a6ca8')).lerp(col('#a8745a'), warm);
      skyW.material.opacity = warm; skyC.material.color.setScalar(lampK * (1 - .3 * warm)); skyW.material.color.setScalar(lampK);
      setMoon(mn, lampK * (P1 ? lerp(.35, 1, warm) : 1));
      for (const [m, key] of [[far, 'far'], [mid, 'mid'], [poles, 'poles'], [cables, 'poles'], [front, 'front'], [icons, 'icons'], [mach, 'mach'], [shutter, 'shutter'], [lanterns, 'poles']]) tintMix(m, LADDER[key][0], LADDER[key][1], warm);
      for (const m of [...scared, keeper, father, neighbour]) tintMix(m, LADDER.fig[0], LADDER.fig[1], warm);
      for (const m of glowSheets) m.material.emissive.copy(col(COLD_WIN)).lerp(col(WARM_WIN), warm);
      // act 1: windows fail after «مرة وحدة»; act 2: they come back warm, far first
      const failF = P1 ? 1 - .92 * ss(seg(t, H.once, H.cables)) : 0;
      const flick = P1 && t > H.once && t < H.off ? (.75 + .25 * Math.sin(t * 31) * Math.sin(t * 13)) : 1;
      far.material.userData.u.uGlowLit.value = lampK * (t < H.on || !P1 ? (P1 ? failF * flick : 0) : 0) + (P1 ? ss(seg(t, H.on + .4, H.on + .9)) * .7 : .7);
      const heroK = P1 ? (t < H.on ? (1 - .6 * ss(seg(t, H.once, H.cables))) * flick * lampK : ss(seg(t, H.on + .7, H.on + 1.2))) : 1;
      mid.material.userData.u.uGlowLit.value = heroK * fl;
      // shackles swing open window by window on «قفل»
      shackles.forEach((m, i) => { const t0 = H.locks + .12 + i * .07; m.rotation.z = .9 * back(seg(t, t0, t0 + .3), 2.2); m.visible = P1 && t < H.on; tintMix(m, LADDER.mid[0], LADDER.mid[1], warm); });
      // the machine lowers from the top on line 2; its core glows (accent)
      const md = P1 ? eio(seg(t, H.machine - .2, H.machine + 3.2)) : 0;
      mach.position.set(0, lerp(.34, .215, md), -.118); mach.scale.setScalar(1.6); mach.visible = P1 && t < H.on;
      const core = (P1 && t < H.on ? md : 0) * (1 + .15 * Math.sin(t * 5)) * lampK;
      mach.material.userData.u.uGlowLit.value = core; machGlow.position.set(0, mach.position.y - .036 * 1.6, -.1175); machGlow.userData.set(.8 * core * (1 + .6 * ss(seg(t, H.once - .2, H.once + .2)) * (1 - seg(t, H.once + .2, H.once + 1.5))));
      // the icons rise in front; on «مكشوف» light floods through them
      const iu = P1 ? eo(seg(t, H.icons - .2, H.icons + .9)) - eio(seg(t, H.shutter - .7, H.shutter + .1)) : 0;
      icons.position.set(0, lerp(-.2, .036, iu), -.022); icons.visible = iu > .001;
      const flood = P1 ? ss(seg(t, H.exposed - .1, H.exposed + .3)) * (1 - seg(t, H.shutter - .7, H.shutter - .2)) : 0;
      iconLight.position.set(0, icons.position.y, -.0235); iconLight.userData.set(1.6 * flood);
      exposed.position.set(.028, icons.position.y + .045, -.019); exposed.userData.reveal(eo(seg(t, H.exposed + .05, H.exposed + .45)) * (iu > .5 ? 1 : 0));
      // the bank shutter comes down on «سكّرت», the cables fall on «بيأمنه»
      const sd = P1 ? (t < H.on ? Math.min(1, back(seg(t, H.shutter, H.shutter + .45), 1.2)) : 1) : 1;
      shutter.position.y = BANK.door[3] + .002; shutter.scale.y = Math.max(.001, sd); shutter.visible = (P1 && t >= H.shutter - .05 && t < H.on);
      const cd = P1 ? ss(seg(t, H.cables, H.cables + .9)) : 1;
      cables.position.set(0, GY + .1 - .05 * cd, -.0875); cables.rotation.z = -.06 * cd; cables.visible = P1 && t < H.on;
      // the frightened in their windows (act 1), small jitter
      scared.forEach((m, i) => { const v = P1 && t > H.fear && t < H.off; m.visible = v; m.rotation.z = v ? .05 * Math.sin(t * 9 + i * 2) : 0; });
      // act 2
      const a2 = !P1 || t >= H.on;
      lanterns.visible = a2; lanterns.material.userData.u.uGlowLit.value = (P1 ? ss(seg(t, H.on + 1, H.on + 1.6)) : 1) * fl;
      paperBanner.visible = P1 && a2; paperBanner.userData.reveal(eo(seg(t, H.paper - .1, H.paper + .6)));
      keeper.visible = !P1; father.visible = !P1; neighbour.visible = !P1;
      if (!P1) {
        keeper.rotation.z = .04 * Math.sin(t * 2.4);
        notes.forEach((m, i) => m.userData.reveal(eo(seg(t, H.notebook + i * .55, H.notebook + .45 + i * .55)) * (1 - seg(t, H.numbers - 1, H.numbers - .5))));
        numbers.forEach((m, i) => m.userData.reveal(eo(seg(t, H.numbers + .2 + i * .45, H.numbers + .65 + i * .45)) * (1 - seg(t, H.face - 1.3, H.face - .8))));
        father.rotation.z = lerp(0, .0, 0); neighbour.rotation.z = .06 * back(seg(t, H.face, H.face + .5)) - .06;
      } else { notes.forEach(m => m.userData.reveal(0)); numbers.forEach(m => m.userData.reveal(0)); }
      hands.forEach((m, i) => { m.rotation.z = -(i ? .5 + t * .002 : 1.4 + t * (P1 ? .4 : lerp(.4, .05, ss(seg(t, H.calm, H.calm + 3))))); m.position.set(0, GY + .2, -.1031); m.visible = lampK > .01; });
      const c = cam(t); aim(S.cam, c, t, { hand: .0005 });
      this._f = c[2] - (P1 && iu > .5 ? -.022 : c[5] + .0);
      this._k = { warm, lampK };
    },
    post() { return { focus: this._f, aper: 9, maxCoc: 9, bloom: { strength: .32, radius: .5, threshold: 1.1 } }; },
    grade() { const { warm } = this._k; return { expo: 1.0, vig: .5, sat: 1.04, contrast: .12, lift: [0, lerp(.006, .004, warm), lerp(.022, .008, warm)], gain: [lerp(.98, 1.03, warm), 1, lerp(1.02, .95, warm)] }; },
  };
}

// —— line 8: top-down on a table; cash and a stamped letter slide into the stack ——
export function desk(E) {
  const H = E.H;
  const S = stage({ light: [0, .05, -.1], lightR: .18, lightCol: '#ffd59a', key: 1.5, keyCol: '#ffe8c8', amb: .3, ambCol: '#a87a5a', floor: .45, keyPos: [-.08, .3, .32], keyTarget: [0, 0, -.1], keyAngle: 1.0 });
  const { U } = S;
  const table = S.add(sheet({ U, w: .4, h: .5, z: -.13, trans: .05, ppm: 2400, draw: x => { x.fillStyle = PAPER; x.fillRect(-.2, -.25, .4, .5); cut(x, () => { x.lineWidth = .0004; const R = mulberry(2); for (let i = 0; i < 60; i++) { const y = -.25 + R() * .5; x.beginPath(); x.moveTo(-.2, y); x.bezierCurveTo(-.1, y + .004, .1, y - .004, .2, y + .002); x.stroke(); } }); } }));
  const note = (n, s) => sheet({ U, w: .075, h: .036, z: -.12 + n * .002, trans: .3, ppm: 9000, finish: { rim: .4 }, draw: x => { x.fillStyle = '#b9c9a8'; x.fillRect(-.0375, -.018, .075, .036); x.strokeStyle = '#3a4a34'; x.lineWidth = .0008; x.strokeRect(-.034, -.015, .068, .03);
    x.fillStyle = '#3a4a34'; x.beginPath(); x.arc(-.02, 0, .009, 0, TAU); x.fill(); text(x, s, .018, -.001, .016, AR, { fill: '#26321f', weight: 700 }); } });
  const notes = [S.add(note(0, '١٠')), S.add(note(1, '٥'))];
  const env = S.add(sheet({ U, w: .085, h: .055, z: -.114, trans: .25, ppm: 9000, finish: { rim: .4 }, draw: x => { x.fillStyle = '#efe2c4'; x.fillRect(-.0425, -.0275, .085, .055); x.strokeStyle = '#8a7656'; x.lineWidth = .0008;
    x.beginPath(); x.moveTo(-.0425, .0275); x.lineTo(0, -.004); x.lineTo(.0425, .0275); x.stroke(); x.beginPath(); x.moveTo(-.0425, -.0275); x.lineTo(-.008, .002); x.moveTo(.0425, -.0275); x.lineTo(.008, .002); x.stroke();
    x.fillStyle = '#3a2a1c'; for (let k = 0; k < 3; k++) x.fillRect(-.03, -.012 - k * .005, .03 - k * .006, .0012); } }));
  const stamp = S.add(sheet({ U, w: .016, h: .02, z: -.112, trans: .2, ppm: 16000, finish: { rim: .3 }, draw: x => { x.fillStyle = '#c4462a'; x.fillRect(-.008, -.01, .016, .02); x.strokeStyle = '#f0e0c0'; x.setLineDash([.0012, .0008]); x.lineWidth = .0006; x.strokeRect(-.0068, -.0088, .0136, .0176);
    x.fillStyle = '#f0e0c0'; x.beginPath(); x.arc(0, .001, .004, 0, TAU); x.fill(); } }));
  const lampG = S.add(glowDisc(.12, '#ffc070')); lampG.position.set(-.03, .08, -.105);
  tintTo(table, '#3a2414');
  return {
    S,
    update(t) {
      U.uLit.value = .9;
      notes.forEach((m, i) => { const k = eo(seg(t, H.cash - .25 + i * .2, H.cash + .3 + i * .2)); m.position.set(lerp(-.2, -.012 + i * .01, k), -.035 - i * .008, -.12 + i * .002); m.rotation.z = lerp(.4, -.12 + i * .18, k); });
      const ke = back(seg(t, H.letter - .3, H.letter + .25), 1.1); env.position.set(.012, lerp(.25, .03, ke), -.114); env.rotation.z = lerp(-.3, .06, ke);
      const ks = back(seg(t, H.letter + .35, H.letter + .55), 1.6); stamp.position.set(.012 + .028, lerp(.04, .03 + .013, ks) + (1 - ks) * .02, -.112); stamp.rotation.z = .06; stamp.scale.setScalar(lerp(1.5, 1, ks)); stamp.visible = t > H.letter + .3;
      lampG.userData.set(.25 * (1 + .04 * Math.sin(t * 7.3) * Math.sin(t * 3.1)));
      const k = seg(t, E.T0, E.T0 + E.dur + .6);
      aim(S.cam, [.0, lerp(.0, .006, k), lerp(.34, .3, eio(k)), 0, .004, -.12], t, { hand: .0005 });
      this._f = lerp(.34, .3, eio(k)) + .116;
    },
    post() { return { focus: this._f, aper: 9, maxCoc: 9, bloom: { strength: .28, radius: .5, threshold: 1.15 } }; },
    grade() { return { expo: 1.02, vig: .5, sat: 1.04, contrast: .1, lift: [0, .004, .006], gain: [1.04, 1, .93] }; },
  };
}
const tintTo = (m, hex, k = 1) => m.material.color.set(hex).multiplyScalar(k / BASE);

// —— lines 13–14: pull out of the box to the lamp on a table; a laptop beside it with a new padlock; the questions; the switch ——
export function room(E) {
  const H = E.H;
  const S = stage({ light: [0, .03, -.12], lightR: .14, lightCol: '#ffcf8a', key: .5, keyCol: '#ffd8b0', amb: .06, ambCol: '#6a4a3a', floor: .35, keyPos: [0, .3, .35], keyTarget: [0, -.02, -.1], keyAngle: 1.1 });
  const { U } = S;
  // inside the box: a warm mini street (three sheets)
  const sky = S.add(skyPanel({ w: .56, h: .33, z: -.142, stops: [[0, '#0d0816'], [.5, '#3a2030'], [1, '#a8604a']], stars: 140, seed: 5 }));
  const town = S.add(sheet({ U, w: .54, h: .31, z: -.12, trans: .75, glow: 2.2, glowCol: '#ffbf68', ppm: 2600, glowRes: 1, draw: x => { x.fillStyle = PAPER; const R = mulberry(7); for (let u = -.27; u < .27; u += .03 + R() * .02) { const h = .04 + R() * .09; x.fillRect(u, -.155, .024, h + .08); } x.save(); x.fillStyle = '#c8a070'; const Q = mulberry(9); for (let i = 0; i < 160; i++) x.fillRect(-.26 + Q() * .52, -.07 + Q() * .09, .003, .004); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.27, -.155, .54, .31); g.fillStyle = '#fff'; const Q = mulberry(9); for (let i = 0; i < 160; i++) g.fillRect(-.26 + Q() * .52, -.07 + Q() * .09, .003, .004); } }));
  const lan = S.add(sheet({ U, w: .54, h: .31, z: -.06, trans: .2, glow: 2.6, glowCol: '#ffb860', ppm: 5000, glowRes: 1, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.lineWidth = .0008; x.beginPath(); for (let u = -.27; u <= .27; u += .004) { const y = .06 - .03 * Math.cos(u * 6); u < -.269 ? x.moveTo(u, y) : x.lineTo(u, y); } x.stroke();
      x.save(); x.fillStyle = '#c8a070'; for (let u = -.24; u <= .24; u += .04) { x.beginPath(); x.ellipse(u, .052 - .03 * Math.cos(u * 6), .006, .008, 0, 0, TAU); x.fill(); } x.restore(); x.fillRect(-.27, -.155, .54, .035); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.27, -.155, .54, .31); g.fillStyle = '#fff'; for (let u = -.24; u <= .24; u += .04) { g.beginPath(); g.ellipse(u, .052 - .03 * Math.cos(u * 6), .006, .008, 0, 0, TAU); g.fill(); } } }));
  // the box (real world): a wooden frame around the cavity, the table, the room
  const frame = S.add(sheet({ U, w: .66, h: .43, z: .002, trans: 0, shadow: false, ppm: 2000, finish: { rim: .2, under: .4 }, draw: x => { x.fillStyle = PAPER; x.fillRect(-.33, -.215, .66, .43); cut(x, () => x.fillRect(-.28, -.165, .56, .33)); } }));
  const table = S.add(sheet({ U, w: 1.6, h: .5, y: -.215 - .25, z: .1, trans: 0, ppm: 900, finish: { rim: .6, rimPx: 4, under: 0 }, draw: x => { x.fillStyle = PAPER; x.fillRect(-.8, -.25, 1.6, .5); cut(x, () => { x.lineWidth = .0012; for (let k = 0; k < 12; k++) { x.beginPath(); x.moveTo(-.8, .2 - k * .03); x.bezierCurveTo(-.3, .21 - k * .03, .3, .19 - k * .03, .8, .2 - k * .03); x.stroke(); } }); } }));
  const wall = S.add(sheet({ U, w: 3, h: 2, z: -.3, trans: 0, shadow: false, ppm: 300, finish: { rim: 0, under: 0 }, draw: x => { x.fillStyle = PAPER; x.fillRect(-1.5, -1, 3, 2); } }));
  const spill = S.add(glowDisc(.9, '#ffb870')); spill.position.set(0, -.05, -.29);
  // a closed laptop beside the lamp, with a small new padlock glowing on its lid (post-quantum)
  const laptop = S.add(sheet({ U, w: .36, h: .03, x: .3, y: -.2, z: .14, trans: 0, glow: 3, glowCol: ACCENT, ppm: 3000, glowRes: 1, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-.18, -.012, .36, .026, .004); x.fill(); x.save(); x.fillStyle = '#c8a070'; padlock(x, 0, .0015, .02); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.18, -.015, .36, .03); g.fillStyle = '#fff'; padlock(g, 0, .0015, .02); } }));
  const qs = [S.add(strip(U, 'تزعل؟', { w: .26, h: .08, x: .14, y: .36, z: .2, size: .7, shadow: false })), S.add(strip(U, 'ولا ترتاح؟', { w: .38, h: .08, x: -.06, y: .25, z: .21, size: .66, shadow: false, paper: '#f3e2c0', ink: '#7a3a10' }))];
  tintTo(town, '#7a4a32'); tintTo(lan, '#1e0f08'); tintTo(frame, '#2a1a10'); tintTo(table, '#3a2414'); tintTo(wall, '#0b0807'); tintTo(laptop, '#121216');
  const cam = track([[E.T0, [0, .0, .3, 0, .0, -.1]], [H.imagine + .8, [0, .0, .42, 0, .0, -.1]], [H.newlock - .2, [.04, .0, 2.5, .04, -.02, -.1]], [H.q1 - .3, [.04, .05, 2.4, .04, .05, -.05]], [E.T0 + E.dur + 1, [.04, .05, 2.5, .04, .05, -.05]]]);
  return {
    S,
    update(t) {
      const offK = 1 - ss(seg(t, H.end - .05, H.end + .08));
      const fl = 1 + .05 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
      U.uLit.value = .9 * offK; S.key.intensity = .5 * offK; S.amb.intensity = .06 * offK + .005;
      sky.material.color.setScalar(offK); town.material.userData.u.uGlowLit.value = offK * fl; lan.material.userData.u.uGlowLit.value = offK * fl;
      spill.userData.set(.18 * offK * fl);
      laptop.material.userData.u.uGlowLit.value = ss(seg(t, H.newlock, H.newlock + .6)) * (1 + .1 * Math.sin(t * 4)) * Math.max(offK, .0);
      qs[0].userData.reveal(eo(seg(t, H.q1 - .1, H.q1 + .45))); qs[1].userData.reveal(eo(seg(t, H.q2 + .2, H.q2 + .75)));
      const c = cam(t); aim(S.cam, c, t, { hand: .0006 });
      this._f = c[2] + .08; this._o = offK;
    },
    post() { return { focus: this._f, aper: 6, maxCoc: 9, bloom: { strength: .3, radius: .55, threshold: 1.1 } }; },
    grade() { return { expo: 1.0, vig: .6, sat: 1.02, contrast: .12, lift: [0, .002, .004], gain: [1.04, 1, .94], fade: .2 + .8 * this._o }; },
  };
}
