// One timeline (timeline.json from tools/timeline.py) drives the picture, the subtitles and the mix. Vertical 1080×1920.
import * as THREE from 'three';
import { Pipe } from './post.js';
import { dispose } from './stage.js';
import { ss, seg, clamp } from './lib.js';
import { street, desk, room } from './street.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 2), W = 1080, Hh = 1920;
const TL = await (await fetch('timeline.json')).json();
const FROM = Q.has('from') ? +Q.get('from') : 0, TO = Q.has('to') ? +Q.get('to') : TL.DUR;
window.DUR = +(TO - FROM).toFixed(3);
const BUILD = { street: E => street(E, 1), desk, street2: E => street(E, 2), room };
const TR = { cut: { type: 'cut', dur: 0 }, dissolve: { type: 'dissolve', dur: .7 } };
const plan = TL.SHOTS.map(([id, start, tr]) => ({ id, start, in: TR[tr] || TR.cut }));
plan.forEach((s, i) => { s.end = i + 1 < plan.length ? plan[i + 1].start : TL.DUR; });

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(W, Hh, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, W, Hh, SSAA);
pipe.fin.material.uniforms.aspect.value = W / Hh;
await Promise.all([document.fonts.load('700 40px Amiri', 'ورق٠١'), document.fonts.load('400 40px Amiri', 'ورق')]);

const live = new Map();
function get(i) { if (!live.has(i)) { const s = BUILD[plan[i].id]({ H: TL.HIT, T0: plan[i].start, dur: plan[i].end - plan[i].start }); s.S.cam.aspect = W / Hh; s.S.cam.updateProjectionMatrix(); live.set(i, s); } return live.get(i); }
function gc(keep) { for (const [i, s] of live) if (!keep.includes(i)) { dispose(s.S.scene); live.delete(i); } }
function draw(i, t, target) { const s = get(i); s.update(t); pipe.shot(s.S.scene, s.S.cam, s.post(), target); return s.grade(); }

const sub = document.getElementById('sub'), line = sub.querySelector('.ar');
function R(t) {
  let i = plan.findIndex(p => t >= p.start && t < p.end); if (i < 0) i = plan.length - 1;
  const p = plan[i], tl = t - p.start;
  let g, mixB = 0;
  if (i > 0 && p.in.type !== 'cut' && tl < p.in.dur) { draw(i - 1, t, pipe.rtA); g = draw(i, t, pipe.rtB); mixB = ss(tl / p.in.dur); gc([i - 1, i]); }
  else { g = draw(i, t, pipe.rtA); gc([i]); }
  pipe.final({ ...g, mixB, fade: (g.fade ?? 1) * (FROM === 0 ? ss(clamp(t / .4)) : 1) });
  let c = null, a = 0;
  for (const q of TL.cues) if (t > q.t0 && t < q.t1) { c = q; a = Math.min(ss(seg(t, q.t0, q.t0 + .18)), 1 - ss(seg(t, q.t1 - .2, q.t1))); }
  line.textContent = c ? c.text : ''; sub.style.opacity = Q.has('nosub') ? 0 : a;
}
window.render = t => R(FROM + t);
window.READY = true;
