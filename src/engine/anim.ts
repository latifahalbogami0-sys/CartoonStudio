// الحركة: تعبيرات، إيماءات، ومزج أشكال الفم. كل شيء دالة في الزمن حتى تتطابق المعاينة مع التصدير.
import type { Emotion, Gesture, Viseme, VisemeKey } from './types';
import { clamp, lerp, smooth } from './draw';
import type { FaceState } from './face';
import type { ArmPose, Pose } from './rig';
import type { HandShape } from './hands';

const face0: FaceState = { yaw: 0, pitch: 0, eyeOpen: 1, lowLid: 0.05, lookX: 0, lookY: 0, pupil: 1, browUp: 0, browTilt: 0, browSkew: 0, smile: 0.35, open: 0, wide: 0, round: 0, teeth: 0, tongue: 0, bite: 0, blush: 0, tear: 0, sweat: 0 };

export const EMOTIONS: Record<Emotion, Partial<FaceState> & { tilt?: number }> = {
  neutral: {},
  happy: { smile: 0.95, browUp: 0.45, lowLid: 0.32, blush: 0.4 },
  laugh: { smile: 1, browUp: 0.65, eyeOpen: 0, lowLid: 1, open: 0.5, teeth: 0.8, tongue: 0.6, wide: 0.5, blush: 0.6, pitch: -0.25 },
  sad: { smile: -0.8, browUp: 0.25, browTilt: -0.75, eyeOpen: 0.78, lookY: 0.35, pitch: 0.3, tear: 1, tilt: 0.05 },
  angry: { smile: -0.65, browUp: -0.65, browTilt: 0.8, eyeOpen: 0.76, lowLid: 0.3, pupil: 0.85 },
  surprised: { smile: 0.1, browUp: 1.25, eyeOpen: 1.18, pupil: 0.72, open: 0.5, round: 0.65, pitch: -0.1 },
  thinking: { smile: 0.05, browUp: 0.3, browSkew: 0.9, lookX: 0.7, lookY: -0.75, wide: -0.25, tilt: 0.09 },
  shy: { smile: 0.55, browUp: 0.3, browTilt: -0.4, eyeOpen: 0.8, lookX: -0.4, lookY: 0.6, pitch: 0.3, blush: 1.1, tilt: 0.1 },
};

const M: Record<Viseme, [open: number, wide: number, round: number, teeth: number, tongue: number, bite: number]> = {
  X: [0, 0, 0, 0, 0, 0], M: [0, -0.1, 0, 0, 0, 1], A: [0.82, 0.2, 0, 0.55, 0.5, 0], E: [0.36, 0.45, 0, 0.7, 0.4, 0], I: [0.24, 0.85, 0, 0.9, 0.3, 0],
  O: [0.55, -0.3, 0.7, 0.2, 0.3, 0], U: [0.3, -0.5, 1, 0, 0.2, 0], F: [0.13, 0.2, 0, 1, 0, 1], L: [0.34, 0.25, 0, 0.6, 1, 0], S: [0.18, 0.5, 0, 1, 0.1, 0],
  TH: [0.24, 0.3, 0, 0.7, 1, 0], CH: [0.28, -0.25, 0.6, 0.95, 0, 0],
};

/** شكل الفم عند الزمن t مع تنعيم زمني يمزج الحروف المتجاورة. */
export function mouthAt(keys: VisemeKey[], t: number): number[] {
  const out = [0, 0, 0, 0, 0, 0];
  if (!keys.length) return out;
  const W = 0.055;
  let tot = 0;
  let lo = 0, hi = keys.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (keys[m].t <= t - W) lo = m; else hi = m - 1; }
  for (let i = lo; i < keys.length && keys[i].t < t + W; i++) {
    const a = Math.max(t - W, i ? keys[i].t : -1), b = Math.min(t + W, keys[i + 1]?.t ?? 1e9);
    let w = b - a; if (w <= 0) continue;
    if (keys[i].v === 'M') w *= 2.2; // إطباق الشفتين يجب أن يظهر دائمًا
    const s = M[keys[i].v]; tot += w;
    for (let k = 0; k < 6; k++) out[k] += s[k] * w * (k === 0 ? keys[i].a : 1);
  }
  return tot ? out.map((v) => v / tot) : out;
}

// ---- الإيماءات ----
type A = [a: number, e: number, w?: number, hand?: HandShape, front?: number];
type G = { L: A; R: A; y?: number; tilt?: number; shrug?: number; pitch?: number; move?: (t: number, g: { L: ArmPose; R: ArmPose; p: { y: number; tilt: number; yaw: number } }) => void };
const IDLE: G = { L: [0.2, -0.24], R: [0.2, -0.24] };
export const GESTURES: Record<Exclude<Gesture, 'auto'>, G> = {
  idle: IDLE,
  explain: { L: [0.3, 1.05, 0, 'open', 1], R: [0.34, 1.2, 0, 'open', 1], move: (t, g) => { g.L.e += Math.sin(t * 3.1) * 0.28; g.R.e += Math.sin(t * 2.6 + 1.4) * 0.34; g.R.a += Math.sin(t * 2.6) * 0.1; g.L.a += Math.sin(t * 3.1 + 2) * 0.08; } },
  point: { L: [0.2, -0.24], R: [1.15, 0.35, 0, 'point', 1], move: (t, g) => { g.R.e += Math.sin(t * 4) * 0.05; } },
  pointUp: { L: [0.42, -1.25, 0, 'relax', 1], R: [0.55, 2.35, 0, 'point', 1], move: (t, g) => { g.R.e += Math.sin(t * 5) * 0.08; } },
  wave: { L: [0.2, -0.24], R: [1.05, 1.75, 0, 'open', 1], move: (t, g) => { g.R.e += Math.sin(t * 9) * 0.3; g.R.w += Math.sin(t * 9 - 0.7) * 0.25; g.p.tilt += 0.05; } },
  cheer: { L: [2.35, 0.4, 0, 'fist', 1], R: [2.35, 0.4, 0, 'fist', 1], move: (t, g) => { const b = Math.abs(Math.sin(t * 5.2)); g.p.y -= b * 46; g.L.a += b * 0.15; g.R.a += b * 0.15; } },
  hips: { L: [0.78, -1.62, -0.3, 'fist', 1], R: [0.78, -1.62, -0.3, 'fist', 1], tilt: 0.02 },
  think: { L: [0.36, -1.75, 0.15, 'relax', 1], R: [0.34, -2.62, 0.2, 'fist', 1], tilt: 0.08 },
  shrug: { L: [0.42, 1.5, 0.45, 'open', 1], R: [0.42, 1.5, 0.45, 'open', 1], shrug: 1, tilt: 0.1 },
  thumbs: { L: [0.2, -0.24], R: [0.5, 1.35, 0.1, 'thumb', 1] },
};

const AUTO: Record<Emotion, Exclude<Gesture, 'auto'>[]> = {
  neutral: ['explain', 'idle', 'pointUp'], happy: ['explain', 'pointUp', 'thumbs'], laugh: ['idle', 'explain'], sad: ['idle'], angry: ['hips', 'point'],
  surprised: ['shrug', 'explain'], thinking: ['think'], shy: ['idle'],
};
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const pickGesture = (g: Gesture, e: Emotion, seed: string) => (g === 'auto' ? AUTO[e][hash(seed) % AUTO[e].length] : g);

const armOf = (a: A): ArmPose => ({ a: a[0], e: a[1], w: a[2] ?? 0, hand: a[3] ?? 'relax', front: a[4] ?? 0 });
const mixArm = (x: ArmPose, y: ArmPose, k: number): ArmPose => ({ a: lerp(x.a, y.a, k), e: lerp(x.e, y.e, k), w: lerp(x.w, y.w, k), hand: k > 0.35 ? y.hand : x.hand, front: k > 0.12 ? y.front : x.front });

export interface ActorInput {
  t: number; seed: string;
  emotion: Emotion; prevEmotion: Emotion; emoK: number;
  gesture: Exclude<Gesture, 'auto'>; gestK: number; gestT: number;
  mouth: number[] | null; // null = صامت
  energy: number; yaw: number; walk: number; walkT: number;
}

function resolveFace(e: Emotion): FaceState & { tilt: number } { return { ...face0, tilt: 0, ...EMOTIONS[e] }; }

export function poseOf(i: ActorInput): Pose {
  const h = (hash(i.seed) % 1000) / 100, t = i.t + h;
  const a = resolveFace(i.prevEmotion), b = resolveFace(i.emotion), k = smooth(i.emoK);
  const f = { ...a } as FaceState & { tilt: number };
  for (const key of Object.keys(a) as (keyof typeof a)[]) f[key] = lerp(a[key], b[key], k);
  // رمش طبيعي غير منتظم
  const bt = (t + Math.sin(t * 0.37) * 1.3) % 3.4;
  if (bt < 0.17) f.eyeOpen *= Math.abs(bt / 0.085 - 1);
  // حركة عين دقيقة
  f.lookX += Math.round(Math.sin(t * 0.9) * 1.2) * 0.13;
  f.yaw = clamp(i.yaw + Math.sin(t * 0.8) * 0.04, -1, 1); f.lookX += i.yaw * 0.35;
  if (i.mouth) {
    const [o, w, r, te, to, bi] = i.mouth, s = Math.min(f.smile, 0.75) * 0.75;
    f.open = o * (0.72 + i.energy * 0.45); f.wide = w; f.round = r; f.teeth = te; f.tongue = to; f.bite = bi; f.smile = s;
    f.pitch += Math.sin(t * 4.3) * 0.06 * (0.4 + i.energy); f.browUp += Math.max(0, Math.sin(t * 2.3)) * 0.3;
  }
  const G0 = GESTURES[i.gesture], gk = smooth(i.gestK);
  const br = Math.sin(t * 2.1);
  const st = { L: armOf(G0.L), R: armOf(G0.R), p: { y: 0, tilt: 0, yaw: 0 } };
  G0.move?.(i.gestT, st);
  let armL = mixArm(armOf(IDLE.L), st.L, gk), armR = mixArm(armOf(IDLE.R), st.R, gk);
  armL.a += br * 0.012; armR.a += br * 0.012;
  const phase = i.walkT * 8.2;
  if (i.walk > 0) { const s = Math.sin(phase) * 0.42 * i.walk; armL = { ...armL, a: armL.a + s }; armR = { ...armR, a: armR.a + s }; }
  return {
    y: st.p.y * gk - Math.abs(Math.cos(phase)) * 9 * i.walk, lean: 0.012 * Math.sin(t * 0.7) + i.walk * 0.05, breathe: br,
    yaw: i.yaw, headTilt: f.tilt + ((G0.tilt ?? 0) + st.p.tilt) * gk + Math.sin(t * 1.1) * 0.018 + (i.mouth ? Math.sin(t * 2.7) * 0.03 : 0),
    shrug: (G0.shrug ?? 0) * gk, armL, armR, walk: i.walk, phase, sway: Math.sin(t * 1.3) * 0.22 + i.walk * Math.sin(phase) * 0.6, face: f,
  };
}
