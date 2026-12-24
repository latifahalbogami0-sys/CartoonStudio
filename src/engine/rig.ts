// جسم الشخصية: هيكل مفاصل أمامي حركي (FK) تُرسم فوقه الملابس. الأصل بين القدمين.
import type { CharacterDesign } from './types';
import { Ctx, P, alpha, dark, fill, ink, light, limb, linear, mix, pt, shape, stroke } from './draw';
import { FaceState, drawFace, drawHeadBase } from './face';
import { hairBack, hairFront } from './hair';
import { HandShape, drawHand } from './hands';

export interface ArmPose { a: number; e: number; w: number; hand: HandShape; front: number }
export interface Pose {
  y: number; lean: number; breathe: number; yaw: number; headTilt: number; shrug: number;
  armL: ArmPose; armR: ArmPose; // R = جهة +x
  walk: number; phase: number; sway: number;
  face: FaceState;
}

export interface Dims { leg: number; torso: number; neck: number; sh: number; waist: number; hip: number; ua: number; fa: number; aw: number; lw: number; head: number; hand: number }
export function dims(d: CharacterDesign): Dims {
  const f = d.gender === 'f', b = d.build;
  const base: Dims =
    d.body === 'child' ? { leg: 205, torso: 178, neck: 16, sh: 70, waist: 60, hip: 60, ua: 84, fa: 74, aw: 38, lw: 52, head: 1, hand: 0.92 }
    : d.body === 'teen' ? { leg: 300, torso: 222, neck: 28, sh: f ? 80 : 90, waist: f ? 56 : 66, hip: f ? 70 : 66, ua: 108, fa: 96, aw: 40, lw: 58, head: 0.95, hand: 1.02 }
    : d.body === 'elder' ? { leg: 330, torso: 258, neck: 22, sh: f ? 90 : 108, waist: f ? 80 : 90, hip: f ? 88 : 86, ua: 126, fa: 112, aw: 48, lw: 68, head: 0.95, hand: 1.12 }
    : { leg: f ? 366 : 380, torso: f ? 246 : 270, neck: f ? 34 : 30, sh: f ? 88 : 114, waist: f ? 60 : 84, hip: f ? 80 : 80, ua: f ? 122 : 138, fa: f ? 108 : 120, aw: f ? 40 : 52, lw: f ? 62 : 70, head: 0.92, hand: f ? 1.04 : 1.22 };
  return { ...base, sh: base.sh + b * 9, waist: base.waist + b * 22, hip: base.hip + b * 15, aw: base.aw + b * 7, lw: base.lw + b * 9 };
}
export function characterHeight(d: CharacterDesign) { const m = dims(d); return m.leg + m.torso + m.neck + 215 * m.head; }

const PANTS: Record<string, string> = { tshirt: '', shirt: '', labcoat: '#3d4663' };

function drawShoe(ctx: Ctx, x: number, y: number, dir: number, rot: number, c: string, s: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.rotate(rot);
  shape(ctx, new Path2D('M-22,-26 C-26,-10 -26,2 -22,6 L54,6 C62,-4 54,-20 34,-25 C24,-28 20,-34 16,-38 Z'), linear(ctx, 0, -36, 0, 6, light(c, 0.25), c), ink(c), () => {
    fill(ctx, 'M-30,-1 L70,-1 L70,10 L-30,10 Z', light(c, 0.75));
    stroke(ctx, 'M14,-29 l9,5 M20,-24 l9,4', light(c, 0.75), 3);
  }, 3);
  ctx.restore();
}

export function drawCharacter(ctx: Ctx, d: CharacterDesign, pose: Pose) {
  const m = dims(d), skin = d.skin, sl = ink(skin);
  const robe = d.outfit === 'thobe' || d.outfit === 'abaya', dress = d.outfit === 'dress';
  const main = d.color1, second = d.color2;
  const hipY = -m.leg + pose.y;
  const ca = Math.cos(pose.lean), sa = Math.sin(pose.lean);
  const R = (x: number, y: number): P => pt(x * ca - y * sa, x * sa + y * ca + hipY);
  const T = m.torso * (1 + pose.breathe * 0.012);
  const turn = pose.yaw * 9;

  // ظل الأرض
  ctx.save(); ctx.scale(1, 0.16);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, m.sh * 1.9); g.addColorStop(0, 'rgba(35,15,50,.38)'); g.addColorStop(1, 'rgba(35,15,50,0)');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 600); ctx.restore();

  // ---- الأرجل ----
  const pants = robe ? dark(main, 0.15) : dress ? mix(second, '#ffffff', 0.35) : PANTS[d.outfit] || second;
  const shoeC = robe ? '#7a4a2e' : d.body === 'child' ? mix(main, '#f25f5c', 0.4) : '#4a3340';
  const feet: P[] = [];
  const leg = (s: 1 | -1) => {
    const ph = pose.phase + (s > 0 ? 0 : Math.PI), w = pose.walk;
    const spread = m.hip * 0.5;
    const hx = s * spread * (1 - w * 0.45), sw = Math.sin(ph) * 0.46 * w, kn = Math.max(0, Math.cos(ph)) * 0.75 * w + 0.03;
    const l1 = m.leg * 0.5, l2 = m.leg * 0.5 - 24;
    const hip = R(hx, 0), a1 = sw + s * 0.03 * (1 - w);
    const crouch = Math.max(0, pose.y) / m.leg;
    const knee = pt(hip.x + Math.sin(a1) * l1 + s * crouch * 90, hip.y + Math.cos(a1) * l1 * (1 - crouch * 0.6));
    const a2 = a1 - kn;
    let ank = pt(knee.x + Math.sin(a2) * l2, knee.y + Math.cos(a2) * l2);
    const ground = -24;
    if (pose.y >= 0 && w < 0.5) ank = pt(hx * 1.05 + s * 2, ground);
    if (ank.y > ground) ank.y = ground;
    feet.push(ank);
    drawShoe(ctx, ank.x, ank.y + 18, w > 0.3 ? 1 : s, w > 0.3 ? -a2 * 0.5 : 0, shoeC, m.lw / 62);
    if (robe) return;
    const L = limb(hip, knee, ank, [m.lw * 1.18, m.lw, m.lw * 0.86, dress ? m.lw * 0.6 : m.lw * 0.84], 0, 1, 0, false);
    shape(ctx, L, linear(ctx, hip.x - 40, 0, hip.x + 40, 0, light(pants, 0.1), pants, dark(pants, 0.2)), ink(pants), () => {
      if (!dress) stroke(ctx, `M${knee.x - 16},${knee.y - 4} q14,8 28,0 M${ank.x - 18},${ank.y - 14} q16,7 34,0`, alpha(ink(pants), 0.35), 3);
    });
  };
  leg(-1); leg(1);

  // ---- الأذرع ----
  const sleeve = d.outfit === 'labcoat' ? '#fbfcff' : main;
  const short = d.outfit === 'tshirt' || (d.outfit === 'dress' && d.hair !== 'hijab');
  const arm = (s: 1 | -1) => {
    const p = s > 0 ? pose.armR : pose.armL;
    const S = R(s * (m.sh - m.aw * 0.5) + turn * 0.4, -T + m.aw * 0.92 - pose.shrug * 16);
    const a = p.a, E = pt(S.x + s * Math.sin(a) * m.ua, S.y + Math.cos(a) * m.ua);
    const b = a + p.e, W = pt(E.x + s * Math.sin(b) * m.fa, E.y + Math.cos(b) * m.fa);
    const w: [number, number, number, number] = [m.aw * 1.06, m.aw * 0.94, m.aw * 0.82, m.aw * 0.62];
    const ang = -s * b - s * p.w;
    // الإبهام نحو الجسم عند ارتخاء اليد، ونحو الخارج عند رفعها
    const up = Math.cos(b) < -0.1;
    drawHand(ctx, W.x, W.y, ang, up ? s : -s, p.hand, skin, m.hand * 0.8);
    if (short) {
      shape(ctx, limb(S, E, W, w, 0, 1, -1, false), linear(ctx, S.x - 30, 0, S.x + 30, 0, light(skin, 0.1), skin), sl);
      fill(ctx, limb(S, E, W, w, 0.8, 1, -2, true), skin);
      const cuff = limb(S, E, W, [m.aw * 0.94, m.aw * 1.2, m.aw, m.aw], 0, 0.36, 3, false);
      shape(ctx, cuff, main, ink(main), () => { ctx.lineWidth = 9; stroke(ctx, limb(S, E, W, [m.aw * 0.94, m.aw * 1.2, m.aw, m.aw], 0.31, 0.36, 8, false), second, 7); });
    } else {
      const wide = d.outfit === 'abaya' ? 1.75 : d.outfit === 'thobe' ? 1.3 : 1.1;
      const wd: [number, number, number, number] = [m.aw * 0.96, m.aw * 1.12, m.aw * 1.02 * Math.sqrt(wide), m.aw * 0.86 * wide];
      shape(ctx, limb(S, E, W, wd, 0, 0.97, 1, false), linear(ctx, S.x, S.y, W.x, W.y, light(sleeve, 0.08), sleeve, dark(sleeve, 0.08)), ink(sleeve), () => {
        stroke(ctx, limb(S, E, W, wd, 0.9, 1, 8, false), d.outfit === 'shirt' ? light(sleeve, 0.5) : d.outfit === 'abaya' ? second : dark(sleeve, 0.15), 5);
        stroke(ctx, `M${E.x - 14},${E.y - 7} q12,9 26,3 M${E.x - 10},${E.y + 6} q9,6 20,1`, alpha(ink(sleeve), 0.35), 2.8);
      });
    }
  };

  // ---- الرأس (الخلف) ----
  const hp = R(turn * 0.8, -T - m.neck - pose.shrug * 3);
  const inHead = (fn: () => void) => {
    ctx.save(); ctx.translate(hp.x, hp.y); ctx.rotate(pose.lean * 0.6 + pose.headTilt); ctx.scale(m.head, m.head); ctx.translate(0, -94); fn(); ctx.restore();
  };
  inHead(() => hairBack(ctx, d, pose.face.yaw, pose.sway));
  if (!pose.armL.front) arm(-1);
  if (!pose.armR.front) arm(1);

  // ---- الرقبة ----
  const nw = (d.gender === 'f' ? 24 : 30) * (d.body === 'child' ? 0.82 : 1) + d.build * 3;
  const n0 = R(-nw, -T + 16), n1 = R(nw, -T + 16);
  shape(ctx, new Path2D(`M${n0.x},${n0.y} Q${hp.x - nw * 0.8},${hp.y + 10} ${hp.x - nw * 0.86},${hp.y - 30} L${hp.x + nw * 0.86},${hp.y - 30} Q${hp.x + nw * 0.8},${hp.y + 10} ${n1.x},${n1.y} Q${(n0.x + n1.x) / 2},${n0.y + 26} ${n0.x},${n0.y} Z`), linear(ctx, 0, hp.y - 20, 0, hp.y + 30, dark(skin, 0.32), skin), sl);

  // ---- الجذع ----
  const sh = m.sh, sy = -T - pose.shrug * 14;
  const q = (x: number, y: number) => { const p = R(x + turn * Math.min(1, -y / T) * 0.4, y); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; };
  const hemY = robe ? m.leg - 26 : dress ? m.leg * 0.5 : d.outfit === 'labcoat' ? m.leg * 0.34 : 16;
  const hemW = robe ? m.hip * (d.outfit === 'abaya' ? 1.55 : 1.24) : dress ? m.hip * 1.7 : m.hip * (d.outfit === 'labcoat' ? 1.2 : 1.06);
  const sway = pose.sway * (robe || dress ? 14 : 4), spread = pose.walk * (robe ? 22 : 4);
  const H = (x: number, y: number) => `${(x + sway).toFixed(1)},${(y + hipY - Math.max(0, pose.y)).toFixed(1)}`;
  const wx = (m.waist + sh * 0.88) / 2;
  const top = `M${q(-nw - 1, sy + 1)} C${q(-nw - 14, sy + 10)} ${q(-sh + 24, sy + 8)} ${q(-sh + 4, sy + 26)} C${q(-sh - 4, sy + 50)} ${q(-sh * 0.93, -T * 0.66)} ${q(-wx, -T * 0.5)}`;
  const long = hemY > 20;
  const body = new Path2D(
    top + ` C${q(-wx * 2 + sh * 0.93, -T * 0.34)} ${q(-m.hip * 0.98, -20)} ${long ? q(-m.hip * 1.02, 4) : q(-m.hip * 1.02, 0)} ` +
    (long ? `C${H(-m.hip * 1.1 - spread, hemY * 0.4)} ${H(-hemW - spread, hemY * 0.8)} ${H(-hemW - spread, hemY)} Q${H(0, hemY + (robe ? 12 : 24))} ${H(hemW + spread, hemY)} C${H(hemW + spread, hemY * 0.8)} ${H(m.hip * 1.1 + spread, hemY * 0.4)} ${q(m.hip * 1.02, 4)} `
      : `L${q(-m.hip * 1.05, 14)} Q${q(0, 26)} ${q(m.hip * 1.05, 14)} L${q(m.hip * 1.02, 0)} `) +
    `C${q(m.hip * 0.98, -20)} ${q(wx * 2 - sh * 0.93, -T * 0.34)} ${q(wx, -T * 0.5)} C${q(sh * 0.93, -T * 0.66)} ${q(sh + 4, sy + 50)} ${q(sh - 4, sy + 26)} C${q(sh - 24, sy + 8)} ${q(nw + 14, sy + 10)} ${q(nw + 1, sy + 1)} Q${q(turn, sy + (d.outfit === 'dress' ? 40 : 30))} ${q(-nw - 1, sy + 1)} Z`);
  const mc = d.outfit === 'labcoat' ? '#fbfcff' : main, il = ink(mc), y0 = hipY - T, yb = hipY + hemY;
  shape(ctx, body, linear(ctx, -sh * 0.8, y0, sh, yb, light(mc, 0.14), mc, dark(mc, 0.14)), il, () => {
    fill(ctx, new Path2D(`M${q(sh * 0.56, sy)} C${q(sh * 0.4, -T * 0.6)} ${q(m.waist * 0.7, -T * 0.3)} ${H(hemW * 0.55, hemY + 30)} L${H(hemW * 2, hemY + 40)} L${q(sh * 2, sy)} Z`), alpha(dark(mc, 0.6), 0.13));
    // ظل الرأس على الصدر
    ctx.save(); ctx.translate(hp.x, hp.y + 22); ctx.scale(1, 0.4); ctx.fillStyle = alpha(dark(mc, 0.6), 0.16); ctx.beginPath(); ctx.arc(0, 0, sh * 0.86, 0, 7); ctx.fill(); ctx.restore();
    const fold = alpha(il, 0.32);
    const mid = turn * 1.1;
    switch (d.outfit) {
      case 'tshirt':
        stroke(ctx, `M${q(-nw - 2, sy + 1)} Q${q(turn, sy + 32)} ${q(nw + 2, sy + 1)}`, second, 14);
        fill(ctx, `M${q(-sh * 1.2, -T * 0.52)} Q${q(0, -T * 0.46)} ${q(sh * 1.2, -T * 0.52)} L${q(sh * 1.2, -T * 0.36)} Q${q(0, -T * 0.3)} ${q(-sh * 1.2, -T * 0.36)} Z`, alpha(second, 0.9));
        stroke(ctx, `M${q(-m.waist, -26)} q18,10 34,4 M${q(m.waist * 0.4, -14)} q14,4 28,-8`, fold, 3);
        break;
      case 'shirt':
        stroke(ctx, `M${q(mid, sy + 30)} L${q(mid * 0.5, 30)}`, fold, 3);
        for (let i = 0; i < 4; i++) { const b = R(mid + 7, -T + 52 + i * T * 0.21); fill(ctx, circle(b, 3.6), '#fff'); stroke(ctx, circle(b, 3.6), fold, 1.6); }
        for (const s of [-1, 1]) shape(ctx, new Path2D(`M${q(s * nw * 0.92, sy - 4)} L${q(mid, sy + 30)} L${q(mid + s * 30, sy + 52)} L${q(s * nw * 1.75, sy + 16)} Z`), light(mc, 0.55), il, undefined, 2);
        stroke(ctx, `M${q(sh * 0.36, -T * 0.62)} l26,0 l0,22 q-13,9 -26,0 Z M${q(-m.waist, -24)} q18,10 34,4`, fold, 2.8);
        break;
      case 'dress':
        stroke(ctx, `M${q(-nw - 2, sy + 1)} Q${q(turn, sy + 42)} ${q(nw + 2, sy + 1)}`, light(second, 0.4), 13);
        stroke(ctx, `M${q(-sh * 1.1, -T * 0.3)} Q${q(0, -T * 0.23)} ${q(sh * 1.1, -T * 0.3)}`, second, 17);
        for (const x of [-0.66, -0.25, 0.2, 0.62]) stroke(ctx, `M${q(m.hip * x * 0.7, -T * 0.18)} Q${H(m.hip * x, hemY * 0.4)} ${H(hemW * x, hemY + 24)}`, fold, 3.2);
        stroke(ctx, `M${H(-hemW - 20, hemY - 14)} Q${H(0, hemY + 11)} ${H(hemW + 20, hemY - 14)}`, second, 9);
        break;
      case 'thobe':
        stroke(ctx, `M${q(mid, sy + 22)} L${q(mid * 0.7, -T * 0.42)} M${q(mid + 15, sy + 20)} L${q(mid * 0.7 + 15, -T * 0.42)} L${q(mid * 0.7, -T * 0.42)}`, fold, 2.8);
        for (let i = 0; i < 3; i++) fill(ctx, circle(R(mid + 7, -T + 48 + i * T * 0.17), 3.2), second);
        stroke(ctx, `M${q(-nw - 1, sy + 2)} Q${q(turn, sy + 31)} ${q(nw + 1, sy + 2)}`, light(mc, 0.6), 13);
        stroke(ctx, `M${H(-m.hip * 0.5, 30)} Q${H(-m.hip * 0.7, hemY * 0.6)} ${H(-hemW * 0.62, hemY + 9)} M${H(m.hip * 0.4, 0)} Q${H(m.hip * 0.5, hemY * 0.6)} ${H(hemW * 0.42, hemY + 9)}`, fold, 3.4);
        break;
      case 'abaya':
        stroke(ctx, `M${q(mid, sy + 26)} C${q(mid, -T * 0.4)} ${H(0, hemY * 0.3)} ${H(4, hemY + 12)}`, second, 8);
        stroke(ctx, `M${H(-hemW - 40, hemY - 12)} Q${H(0, hemY + 1)} ${H(hemW + 40, hemY - 12)}`, second, 7);
        stroke(ctx, `M${H(-m.hip * 0.45, -10)} Q${H(-m.hip * 0.8, hemY * 0.6)} ${H(-hemW * 0.66, hemY + 9)} M${H(m.hip * 0.5, 0)} Q${H(m.hip * 0.7, hemY * 0.6)} ${H(hemW * 0.6, hemY + 9)}`, fold, 3.6);
        break;
      case 'labcoat':
        fill(ctx, `M${q(-nw, sy)} L${q(mid - 4, -T * 0.42)} L${q(nw + 4, sy)} Z`, main);
        stroke(ctx, `M${q(mid - 4, -T * 0.42)} L${H(2, hemY + 20)}`, alpha(ink('#aab4d8'), 0.6), 3);
        for (const s of [-1, 1]) shape(ctx, new Path2D(`M${q(s * nw, sy - 2)} L${q(mid - 4, -T * 0.42)} L${q(s * sh * 0.52, -T * 0.66)} L${q(s * nw * 1.9, sy + 14)} Z`), '#eef1fb', alpha(ink('#aab4d8'), 0.75), undefined, 1.8);
        stroke(ctx, `M${q(m.hip * 0.35, -14)} l40,0 l0,34 q-20,8 -40,0 Z M${q(-m.hip * 0.85, -14)} l40,0 l0,34 q-20,8 -40,0 Z`, alpha(ink('#aab4d8'), 0.6), 2.8);
        stroke(ctx, `M${q(sh * 0.42, -T * 0.58)} l0,20 M${q(sh * 0.52, -T * 0.58)} l0,20`, second, 5);
        break;
    }
  });

  // ---- الرأس (الأمام) ----
  inHead(() => { drawHeadBase(ctx, d, pose.face); drawFace(ctx, d, pose.face); hairFront(ctx, d, pose.face.yaw); });
  if (pose.armL.front) arm(-1);
  if (pose.armR.front) arm(1);
}
const circle = (c: P, r: number) => { const p = new Path2D(); p.arc(c.x, c.y, r, 0, 7); return p; };
