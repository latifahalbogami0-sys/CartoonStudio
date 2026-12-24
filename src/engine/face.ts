import type { CharacterDesign } from './types';
import { Ctx, alpha, dark, fill, glow, ink, light, linear, mix, shape, stroke } from './draw';

export interface FaceState {
  yaw: number; pitch: number;
  eyeOpen: number; lowLid: number; lookX: number; lookY: number; pupil: number;
  browUp: number; browTilt: number; browSkew: number;
  smile: number; open: number; wide: number; round: number; teeth: number; tongue: number; bite: number;
  blush: number; tear: number; sweat: number;
}

interface Dim { chin: number; jaw: number; eyeW: number; eyeH: number; eyeX: number; eyeY: number; nose: number; brow: number }
export function faceDim(d: CharacterDesign): Dim {
  const f = d.gender === 'f';
  const fat = d.build * 5;
  if (d.body === 'child') return { chin: 102, jaw: 6 + fat, eyeW: 25, eyeH: 31, eyeX: 41, eyeY: 12, nose: 0.62, brow: f ? 6 : 8 };
  if (d.body === 'teen') return { chin: 109, jaw: (f ? -1 : 4) + fat, eyeW: 24, eyeH: 27, eyeX: 40, eyeY: 8, nose: 0.8, brow: f ? 6 : 9 };
  if (d.body === 'elder') return { chin: 115, jaw: (f ? 4 : 10) + fat, eyeW: 21, eyeH: 19, eyeX: 39, eyeY: 4, nose: 1.2, brow: f ? 7 : 11 };
  return { chin: f ? 112 : 119, jaw: (f ? -2 : 12) + fat, eyeW: f ? 24 : 21, eyeH: f ? 25 : 20, eyeX: 40, eyeY: f ? 5 : 2, nose: f ? 0.82 : 1.1, brow: f ? 6.5 : 11 };
}

export function headPath(d: CharacterDesign, yaw: number): Path2D {
  const { chin, jaw: j } = faceDim(d), k = yaw * 13;
  const r = 98 - Math.max(0, yaw) * 5, l = 98 + Math.min(0, yaw) * 5;
  return new Path2D(
    `M${-l},-20 C${-l - 2},-86 -58,-120 ${k * 0.3},-120 C58,-120 ${r + 2},-86 ${r},-20 ` +
    `C${r},16 ${90 + k * 0.5},44 ${72 + j + k * 0.7},${chin - 34} C${56 + j + k},${chin - 10} ${26 + j * 0.8 + k},${chin} ${k * 1.25},${chin} ` +
    `C${-26 - j * 0.8 + k},${chin} ${-56 - j + k},${chin - 10} ${-72 - j + k * 0.7},${chin - 34} C${-90 + k * 0.5},44 ${-l},16 ${-l},-20 Z`);
}

export function drawEar(ctx: Ctx, d: CharacterDesign, side: 1 | -1, yaw: number) {
  const x = side * (97 - side * yaw * 5) - yaw * 13, s = 1 - side * yaw * 0.35;
  ctx.save(); ctx.translate(x, 16); ctx.scale(side * s, 1);
  shape(ctx, new Path2D('M-10,-24 C4,-34 22,-26 21,-6 C20,10 12,26 -2,26 C-10,26 -12,14 -12,4 Z'), d.skin, ink(d.skin), () => glow(ctx, 0, 6, 26, dark(d.skin, 0.4), 0.45));
  stroke(ctx, 'M0,-14 C10,-18 14,-8 10,0 C7,6 4,6 4,13', alpha(ink(d.skin), 0.65), 2.4);
  ctx.restore();
}

export function drawHeadBase(ctx: Ctx, d: CharacterDesign, f: FaceState) {
  const skin = d.skin, sh = dark(skin, 0.3);
  if (d.hair !== 'hijab' && d.hair !== 'ghutra') { drawEar(ctx, d, 1, f.yaw); drawEar(ctx, d, -1, f.yaw); }
  const p = headPath(d, f.yaw), dm = faceDim(d);
  shape(ctx, p, linear(ctx, -60, -110, 70, 120, light(skin, 0.2), skin, mix(skin, '#e8795a', 0.12)), ink(skin), () => {
    // ظل جانبي ناعم وظل الشعر على الجبين
    const s = f.yaw >= 0 ? -1 : 1;
    fill(ctx, new Path2D(`M${s * 110},-130 C${s * 74},-40 ${s * 80},40 ${s * 22},${dm.chin + 6} L${s * 120},${dm.chin + 20} Z`), alpha(sh, 0.2));
    ctx.fillStyle = linear(ctx, 0, -100, 0, -30, alpha(sh, 0.5), alpha(sh, 0)); ctx.fillRect(-120, -125, 240, 100);
  });
}

function drawEye(ctx: Ctx, d: CharacterDesign, f: FaceState, side: 1 | -1) {
  const dm = faceDim(d);
  const far = Math.max(0, side * f.yaw);
  const sx = 1 - far * 0.26 + Math.max(0, -side * f.yaw) * 0.03;
  const x = side * dm.eyeX + f.yaw * 24 - side * far * 5, y = dm.eyeY + f.pitch * 10;
  const w = dm.eyeW, h = dm.eyeH, o = Math.max(0, f.eyeOpen), lw = f.lowLid;
  const lash = mix(ink(d.hairColor), '#1c0f1c', 0.6), fem = d.gender === 'f';
  ctx.save(); ctx.translate(x, y); ctx.scale(side * sx, 1); // +x = الزاوية الخارجية
  const lid = alpha(ink(d.skin), 0.5);

  if (o < 0.16) {
    if (lw > 0.5) { // عين ضاحكة
      stroke(ctx, `M${-w},8 C${-w * 0.6},${-h * 0.5} ${w * 0.6},${-h * 0.5} ${w + 2},7`, lash, 6);
      if (fem) stroke(ctx, `M${w},5 L${w + 8},-1`, lash, 3.5);
    } else {
      stroke(ctx, `M${-w},${h * 0.18} C${-w * 0.5},${h * 0.58} ${w * 0.6},${h * 0.58} ${w + 1},${h * 0.12}`, lash, 5.5);
      if (fem) stroke(ctx, `M${w - 1},${h * 0.2} L${w + 8},${h * 0.3} M${w * 0.62},${h * 0.42} L${w * 0.8},${h * 0.62}`, lash, 3);
      stroke(ctx, `M${-w * 0.8},${-h * 0.35} C${-w * 0.3},${-h * 0.58} ${w * 0.5},${-h * 0.58} ${w * 0.95},${-h * 0.3}`, lid, 2.2);
    }
    ctx.restore(); return;
  }
  const top = -h * Math.min(1.18, o) * 1.28, bot = h * (1 - lw * 0.62) * 1.12;
  const cy = h * 0.1, oy = -h * 0.12;
  const upper = `M${-w},${cy} C${-w * 0.9},${top * 0.92} ${w * 0.55},${top * 1.12} ${w},${oy}`;
  const eye = new Path2D(`${upper} C${w * 1.02},${bot * 0.86} ${-w * 0.62},${bot * 1.06} ${-w},${cy} Z`);
  ctx.fillStyle = '#fffdf9'; ctx.fill(eye);
  ctx.save(); ctx.clip(eye);
  const r = h * 0.72 * (d.body === 'child' ? 1.02 : 0.98), ix = side * f.lookX * w * 0.42 - w * 0.05, iy = f.lookY * h * 0.32 + 1;
  // القزحية
  ctx.save(); ctx.translate(ix, iy); ctx.scale(0.88, 1);
  const g = ctx.createRadialGradient(0, r * 0.45, r * 0.1, 0, 0, r);
  g.addColorStop(0, light(d.eyeColor, 0.45)); g.addColorStop(0.55, d.eyeColor); g.addColorStop(1, dark(d.eyeColor, 0.6));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = dark(d.eyeColor, 0.72); ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#170d18'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.46 * f.pupil, r * 0.5 * f.pupil, 0, 0, 7); ctx.fill();
  ctx.fillStyle = alpha(dark(d.eyeColor, 0.75), 0.45); ctx.beginPath(); ctx.ellipse(0, -r * 0.72, r, r * 0.6, 0, 0, 7); ctx.fill();
  ctx.scale(side, 1);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.4, r * 0.27, r * 0.32, -0.3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(r * 0.36, r * 0.42, r * 0.13, 0, 7); ctx.fill();
  ctx.restore();
  // ظل الجفن على بياض العين
  ctx.strokeStyle = 'rgba(70,40,90,.2)'; ctx.lineWidth = 15; ctx.stroke(new Path2D(upper));
  ctx.restore();
  // خط الرموش العلوي متدرج السماكة
  const t = fem ? 7.5 : 5.5;
  fill(ctx, new Path2D(`M${-w - 1},${cy + 2} C${-w * 0.92},${top * 0.92 - t * 0.5} ${w * 0.55},${top * 1.12 - t * 1.25} ${w + (fem ? 9 : 4)},${oy - (fem ? 6 : 1)} C${w * 0.95},${oy + 3} ${w},${oy + 2} ${w - 1},${oy + 3} C${w * 0.5},${top * 1.08} ${-w * 0.84},${top * 0.9} ${-w - 1},${cy + 2} Z`), lash);
  if (fem) stroke(ctx, `M${w * 0.72},${top * 0.5 - 3} L${w + 5},${top * 0.62 - 6}`, lash, 3);
  stroke(ctx, `M${w * 0.92},${oy + 6} C${w * 0.86},${bot * 0.72} ${w * 0.3},${bot * 0.86} ${-w * 0.2},${bot * 0.8}`, alpha(ink(d.skin), 0.7), 2.4);
  if (o > 0.35 && o < 1.15) stroke(ctx, `M${-w * 0.7},${top * 0.95 - 5} C${-w * 0.2},${top * 1.16 - 6} ${w * 0.5},${top * 1.14 - 6} ${w * 0.96},${oy - 11}`, lid, 2.2);
  if (d.body === 'elder') stroke(ctx, `M${w + 8},${oy + 2} l9,-3 M${w + 8},${oy + 9} l8,3 M${-w * 0.6},${bot + 6} Q0,${bot + 12} ${w * 0.7},${bot + 4}`, alpha(ink(d.skin), 0.35), 2.2);
  ctx.restore();
}

function drawBrow(ctx: Ctx, d: CharacterDesign, f: FaceState, side: 1 | -1) {
  const dm = faceDim(d), far = Math.max(0, side * f.yaw);
  const x = side * (dm.eyeX + 1) + f.yaw * 26 - side * far * 6;
  const y = dm.eyeY - dm.eyeH * 1.32 - 11 - f.browUp * 15 - (side > 0 ? f.browSkew * 11 : -f.browSkew * 3) + f.pitch * 8;
  const t = dm.brow;
  ctx.save(); ctx.translate(x, y); ctx.scale(side * (1 - far * 0.2), 1); ctx.rotate(-f.browTilt * 0.42 + 0.06);
  const c = d.body === 'elder' ? mix(d.hairColor, '#ffffff', 0.1) : mix(d.hairColor, '#2b1022', 0.3);
  const p = new Path2D(`M-24,${2 + t * 0.35} C-20,${-t * 0.75} 4,${-9 - t * 0.6} 29,2 C10,${-4 + t * 0.25} -8,${-1 + t * 0.5} -22,${4 + t * 0.55} Q-26,${4 + t * 0.4} -24,${2 + t * 0.35} Z`);
  ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(p); ctx.fillStyle = c; ctx.fill(p);
  ctx.restore();
}

function drawNose(ctx: Ctx, d: CharacterDesign, f: FaceState) {
  const n = faceDim(d).nose, x = f.yaw * 34, y = 42 + f.pitch * 12 + (n - 0.7) * 6, s = f.yaw >= 0 ? 1 : -1, l = alpha(ink(d.skin), 0.8);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, 1);
  glow(ctx, 1, -2, 17 * n, mix(d.skin, '#ef5b48', 0.6), 0.38);
  glow(ctx, 4, -8, 9 * n, '#ffffff', 0.45);
  if (n > 0.9) stroke(ctx, `M${3 * n},${-28 * n} C${8 * n},${-14 * n} ${15 * n},${-6 * n} ${11 * n},${2 * n}`, alpha(ink(d.skin), 0.45), 2.6);
  stroke(ctx, `M${-9 * n},${3 * n} C${-5 * n},${9 * n} ${6 * n},${9 * n} ${11 * n},${2 * n}`, l, 3.2);
  if (n > 0.9) stroke(ctx, `M${-12 * n},${3 * n} q${-4 * n},${-5 * n} ${-1 * n},${-9 * n}`, alpha(ink(d.skin), 0.45), 2.4);
  ctx.restore();
}

function drawMouth(ctx: Ctx, d: CharacterDesign, f: FaceState) {
  const dm = faceDim(d);
  const x = f.yaw * 25, y = dm.chin - 41 + f.pitch * 9;
  const w = (25 + f.wide * 9 + Math.abs(f.smile) * 7) * (1 - f.round * 0.52) * (1 - Math.abs(f.yaw) * 0.12);
  const o = f.open, sm = f.smile * (1 - f.round * 0.6);
  const cy = -sm * 9, line = mix(ink(d.skin), '#5a1020', 0.35), fem = d.gender === 'f' && d.body !== 'child';
  const lip = mix(d.skin, '#d4384f', fem ? 0.4 : 0.24);
  ctx.save(); ctx.translate(x, y);
  if (o < 0.07) {
    const b = sm * 15 + (f.round > 0.3 ? 2 : 0);
    if (fem) {
      fill(ctx, `M${-w * 0.72},${cy * 0.6} C${-w * 0.3},${b * 0.4 - 6} -5,${b * 0.5 - 8} 0,${b * 0.5 - 4} C5,${b * 0.5 - 8} ${w * 0.3},${b * 0.4 - 6} ${w * 0.72},${cy * 0.6} C${w * 0.4},${b + 7} ${-w * 0.4},${b + 7} ${-w * 0.72},${cy * 0.6} Z`, lip);
    }
    stroke(ctx, `M${-w},${cy} C${-w * 0.45},${cy + b * 0.95} ${w * 0.45},${cy + b * 0.95} ${w},${cy}`, line, 4.2);
    if (sm > 0.2) stroke(ctx, `M${-w - 4},${cy + 2} q-1,-5 3,-7 M${w + 4},${cy + 2} q1,-5 -3,-7`, alpha(line, 0.7), 2.8);
    if (f.bite < 0.5) stroke(ctx, `M-9,${b * 0.6 + 15} Q0,${b * 0.6 + 19} 9,${b * 0.6 + 15}`, alpha(ink(d.skin), 0.35), 2.6);
  } else {
    const ty = cy * 0.3 + sm * 6 - o * 8 - f.round * 5, by = ty + 7 + o * 48 + Math.max(0, sm) * 7;
    const k = 0.52 + f.round * 0.2;
    const inner = `M${-w},${cy} C${-w * k},${ty - o * 4} ${w * k},${ty - o * 4} ${w},${cy} C${w * (0.92 + f.round * 0.12)},${by * 0.85 + 2} ${w * k},${by + 3} 0,${by + 3} C${-w * k},${by + 3} ${-w * (0.92 + f.round * 0.12)},${by * 0.85 + 2} ${-w},${cy} Z`;
    const p = new Path2D(inner);
    ctx.lineJoin = 'round'; ctx.strokeStyle = lip; ctx.lineWidth = fem ? 13 : 9; ctx.stroke(p);
    ctx.strokeStyle = line; ctx.lineWidth = 5; ctx.stroke(p);
    ctx.fillStyle = linear(ctx, 0, ty, 0, by, '#4a0f22', '#8a2338'); ctx.fill(p);
    ctx.save(); ctx.clip(p);
    const tu = f.tongue;
    ctx.fillStyle = '#ef7d86'; ctx.beginPath(); ctx.ellipse(0, by + 9 - tu * (6 + o * 16), w * 0.66, 13 + o * 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(-w * 0.16, by + 3 - tu * (6 + o * 16), w * 0.24, 4, 0, 0, 7); ctx.fill();
    if (f.teeth > 0.02) {
      const th = ty + 1 + f.teeth * (7 + o * 8);
      fill(ctx, `M${-w * 0.94},${ty - 30} L${-w * 0.94},${th - 5} Q0,${th + 5} ${w * 0.94},${th - 5} L${w * 0.94},${ty - 30} Z`, '#fffdf6');
      if (f.teeth > 0.85 && o < 0.35) fill(ctx, `M${-w},${by + 20} L${-w * 0.9},${by - 1} Q0,${by - 7} ${w * 0.9},${by - 1} L${w},${by + 20} Z`, '#f6f0e6');
    }
    ctx.restore();
    if (sm > 0.35) stroke(ctx, `M${-w - 8},${cy + 1} q-2,-6 3,-10 M${w + 8},${cy + 1} q2,-6 -3,-10`, alpha(line, 0.6), 2.8);
  }
  ctx.restore();
}

function drawFacialHair(ctx: Ctx, d: CharacterDesign, f: FaceState) {
  if (d.facialHair === 'none') return;
  const { chin, jaw: j } = faceDim(d), k = f.yaw * 13, mx = f.yaw * 25, my = chin - 41 + f.pitch * 9, c = d.hairColor;
  if (d.facialHair !== 'mustache') {
    const full = d.facialHair === 'full', e = full ? 26 : 5, dr = f.open * 8;
    const p = new Path2D(
      `M${-97 + k * 0.2},-6 C${-94 + k * 0.4},36 ${-84 - j + k * 0.7},${chin - 34 + e * 0.4} ${-60 - j + k},${chin - 6 + e} C${-34 + k},${chin + 12 + e * 1.4} ${34 + k},${chin + 12 + e * 1.4 + dr} ${60 + j + k},${chin - 6 + e} ` +
      `C${84 + j + k * 0.7},${chin - 34 + e * 0.4} ${94 + k * 0.4},36 ${97 + k * 0.2},-6 C${90 + k * 0.6},14 ${82 + k},34 ${62 + mx},${my - 13} C${40 + mx},${my - 27} ${16 + mx},${my - 21} ${mx},${my - 18} C${-16 + mx},${my - 21} ${-40 + mx},${my - 27} ${-62 + mx},${my - 13} C${-82 + k},34 ${-90 + k * 0.6},14 ${-97 + k * 0.2},-6 Z`);
    shape(ctx, p, linear(ctx, 0, 0, 0, chin + e, c, dark(c, 0.25)), full ? ink(c) : alpha(ink(c), 0.6), () => {
      ctx.strokeStyle = alpha(light(c, 0.4), 0.3); ctx.lineWidth = 3;
      for (let i = -5; i <= 5; i++) stroke(ctx, `M${i * 13 + k},${chin - 22} q${i * 2},14 ${i * 1.4},${22 + e * 0.5}`, alpha(light(c, 0.5), 0.28), 2.6);
    }, 2.6);
    // فتحة حول الفم
    const w = 31 + f.wide * 9 + Math.abs(f.smile) * 7;
    fill(ctx, `M${mx - w},${my - f.smile * 8 - 4} C${mx - w * 0.5},${my - 12} ${mx + w * 0.5},${my - 12} ${mx + w},${my - f.smile * 8 - 4} C${mx + w},${my + 17 + f.open * 42} ${mx - w},${my + 17 + f.open * 42} ${mx - w},${my - f.smile * 8 - 4} Z`, mix(d.skin, '#c0504a', 0.1));
  }
  const m = new Path2D(`M${mx},${my - 21} C${mx + 14},${my - 28} ${mx + 34},${my - 20} ${mx + 46},${my - 3 - f.smile * 7} C${mx + 30},${my - 6} ${mx + 14},${my - 8 - f.open * 5} ${mx},${my - 11 - f.open * 5} C${mx - 14},${my - 8 - f.open * 5} ${mx - 30},${my - 6} ${mx - 46},${my - 3 - f.smile * 7} C${mx - 34},${my - 20} ${mx - 14},${my - 28} ${mx},${my - 21} Z`);
  shape(ctx, m, c, alpha(ink(c), 0.8), undefined, 1.6);
}

function drawGlasses(ctx: Ctx, d: CharacterDesign, f: FaceState) {
  const dm = faceDim(d), y = dm.eyeY + 3 + f.pitch * 10, c = '#3b2a3f';
  const W = dm.eyeW + 12, H = Math.max(26, dm.eyeH + 5);
  const lens = (s: 1 | -1) => {
    const far = Math.max(0, s * f.yaw), w = W * (1 - far * 0.24), x = s * dm.eyeX + f.yaw * 24 - s * far * 5;
    const p = new Path2D(`M${x - w},${y - H * 0.5} C${x - w},${y - H * 1.05} ${x + w},${y - H * 1.05} ${x + w},${y - H * 0.5} C${x + w * 1.02},${y + H * 1.12} ${x - w * 1.02},${y + H * 1.12} ${x - w},${y - H * 0.5} Z`);
    fill(ctx, p, 'rgba(190,225,255,.17)');
    fill(ctx, `M${x - w * 0.5},${y - H * 0.7} L${x - w * 0.12},${y - H * 0.8} L${x - w * 0.5},${y + H * 0.35} L${x - w * 0.75},${y + H * 0.1} Z`, 'rgba(255,255,255,.28)');
    stroke(ctx, p, c, 5.5);
    return [x - w, x + w];
  };
  const L = lens(-1), R = lens(1);
  stroke(ctx, `M${L[1]},${y - 9} Q${(L[1] + R[0]) / 2},${y - 17} ${R[0]},${y - 9} M${L[0]},${y - 10} L-95,${y - 5} M${R[1]},${y - 10} L95,${y - 5}`, c, 5);
}

export function drawFace(ctx: Ctx, d: CharacterDesign, f: FaceState) {
  const dm = faceDim(d), red = mix(d.skin, '#f0503c', 0.62);
  const cy = dm.eyeY + dm.eyeH + 16;
  const b = (d.body === 'child' ? 0.42 : d.gender === 'f' ? 0.36 : 0.18) + f.blush * 0.4;
  for (const s of [-1, 1]) glow(ctx, s * 60 + f.yaw * 18, cy, 29, red, b, 0.68);
  if (d.freckles) {
    ctx.fillStyle = alpha(mix(d.skin, '#8a3c1c', 0.6), 0.6);
    for (const s of [-1, 1]) for (const [x, y] of [[48, 0], [57, 6], [66, -1], [59, -7], [50, 9]]) { ctx.beginPath(); ctx.arc(s * x + f.yaw * 20, cy + y, 2.2, 0, 7); ctx.fill(); }
  }
  if (d.body === 'elder') {
    const c = alpha(ink(d.skin), 0.3), x = f.yaw * 25;
    stroke(ctx, `M${-30 + x},48 C${-42 + x},56 ${-46 + x},66 ${-45 + x},76 M${30 + x},48 C${42 + x},56 ${46 + x},66 ${45 + x},76 M${-26 + x},-62 Q${x},-68 ${26 + x},-62`, c, 2.6);
  }
  drawEye(ctx, d, f, -1); drawEye(ctx, d, f, 1);
  drawFacialHair(ctx, d, f);
  drawNose(ctx, d, f);
  drawMouth(ctx, d, f);
  drawBrow(ctx, d, f, -1); drawBrow(ctx, d, f, 1);
  if (d.glasses) drawGlasses(ctx, d, f);
  if (f.tear > 0.05) for (const s of [-1, 1]) {
    ctx.save(); ctx.globalAlpha *= f.tear; ctx.translate(s * (dm.eyeX + 6) + f.yaw * 22, dm.eyeY + dm.eyeH + 12);
    shape(ctx, new Path2D('M0,-12 C5,-3 8,2 8,7 C8,13 -8,13 -8,7 C-8,2 -5,-3 0,-12 Z'), linear(ctx, 0, -12, 0, 12, '#d9f3ff', '#7cc9f5'), '#4b93c9', undefined, 1.2); ctx.restore();
  }
  if (f.sweat > 0.05) {
    ctx.save(); ctx.globalAlpha *= f.sweat; ctx.translate(76 + f.yaw * 10, -46);
    shape(ctx, new Path2D('M0,-15 C6,-4 10,2 10,8 C10,16 -10,16 -10,8 C-10,2 -6,-4 0,-15 Z'), linear(ctx, 0, -12, 0, 12, '#e6f8ff', '#8ed2f7'), '#4b93c9', undefined, 1.4); ctx.restore();
  }
}
