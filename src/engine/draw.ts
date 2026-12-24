// أدوات الرسم: ألوان، أشكال عضوية بخط حبر ملوّن، وتظليل ناعم دون ctx.filter (غير مدعوم في Safari).
export type Ctx = CanvasRenderingContext2D;
export interface P { x: number; y: number }
export const pt = (x: number, y: number): P => ({ x, y });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };

const cache = new Map<string, [number, number, number]>();
function rgb(hex: string): [number, number, number] {
  let c = cache.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1), 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    cache.set(hex, c);
  }
  return c;
}
const hx = (r: number, g: number, b: number) => '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
export function mix(a: string, b: string, t: number): string {
  const x = rgb(a), y = rgb(b);
  return hx(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t));
}
export const alpha = (c: string, a: number) => { const x = rgb(c); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; };
/** ظل بارد مشبع بدل التعتيم الرمادي. */
export const dark = (c: string, t = 0.25) => mix(c, '#2a1240', t);
export const light = (c: string, t = 0.25) => mix(c, '#fff6e4', t);
export const ink = (c: string) => mix(c, '#2b1022', 0.62);

export const LINE = 3.6;

/** يعبّئ شكلًا بخط خارجي ملوّن ثم يطبّق تفاصيل داخلية مقصوصة عليه. */
export function shape(ctx: Ctx, p: Path2D, fill: string | CanvasGradient, line: string | null, inner?: () => void, lw = LINE) {
  if (line) {
    ctx.strokeStyle = line; ctx.lineWidth = lw * 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke(p);
  }
  ctx.fillStyle = fill; ctx.fill(p);
  if (inner) { ctx.save(); ctx.clip(p); inner(); ctx.restore(); }
}

export function stroke(ctx: Ctx, d: string | Path2D, color: string, w = 2.5) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(typeof d === 'string' ? new Path2D(d) : d);
}
export function fill(ctx: Ctx, d: string | Path2D, color: string | CanvasGradient) {
  ctx.fillStyle = color; ctx.fill(typeof d === 'string' ? new Path2D(d) : d);
}
export function glow(ctx: Ctx, x: number, y: number, r: number, c: string, a: number, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, alpha(c, a)); g.addColorStop(1, alpha(c, 0));
  ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
}
export function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, ...stops: string[]) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}

/** خط منحنٍ مغلق يمر بالنقاط (Catmull-Rom). */
export function closed(pts: P[], tension = 1): Path2D {
  const p = new Path2D(), n = pts.length;
  p.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n], k = tension / 6;
    p.bezierCurveTo(b.x + (c.x - a.x) * k, b.y + (c.y - a.y) * k, c.x - (d.x - b.x) * k, c.y - (d.y - b.y) * k, c.x, c.y);
  }
  p.closePath();
  return p;
}

/** أنبوب عضوي متغير السماكة حول مفصلين، للأذرع والأرجل. t0..t1 يحدد الجزء المرسوم. */
export function limb(a: P, b: P, c: P, w: [number, number, number, number], t0 = 0, t1 = 1, extra = 0, capEnd = true): Path2D {
  const N = 14, L: P[] = [], R: P[] = [];
  // منحنى تربيعي عند المفصل فقط كي يبقى العظم مستقيمًا
  const at = (t: number): P => {
    const r = 0.16;
    if (t < 0.5 - r) return pt(lerp(a.x, b.x, t * 2), lerp(a.y, b.y, t * 2));
    if (t > 0.5 + r) return pt(lerp(b.x, c.x, t * 2 - 1), lerp(b.y, c.y, t * 2 - 1));
    const p0 = pt(lerp(a.x, b.x, 1 - 2 * r), lerp(a.y, b.y, 1 - 2 * r)), p2 = pt(lerp(b.x, c.x, 2 * r), lerp(b.y, c.y, 2 * r));
    const u = (t - 0.5 + r) / (2 * r);
    return pt((1 - u) ** 2 * p0.x + 2 * u * (1 - u) * b.x + u * u * p2.x, (1 - u) ** 2 * p0.y + 2 * u * (1 - u) * b.y + u * u * p2.y);
  };
  const wid = (t: number) => { const s = t * 3, i = Math.min(2, Math.floor(s)); return lerp(w[i], w[i + 1], smooth(s - i)) / 2 + extra; };
  let ex = pt(0, 1);
  for (let i = 0; i <= N; i++) {
    const t = lerp(t0, t1, i / N), p = at(t), q = at(Math.min(1, t + 0.01)), o = at(Math.max(0, t - 0.01));
    const dx = q.x - o.x, dy = q.y - o.y, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, h = wid(t);
    L.push(pt(p.x + nx * h, p.y + ny * h)); R.push(pt(p.x - nx * h, p.y - ny * h));
    ex = pt(dx / l, dy / l);
  }
  const p = new Path2D();
  const s = pt(a.x === b.x && a.y === b.y ? 0 : (a.x - b.x), a.y - b.y), sl = Math.hypot(s.x, s.y) || 1, h0 = wid(t0) * 0.9;
  const start = at(t0);
  p.moveTo(L[0].x, L[0].y);
  const run = (Q: P[]) => { for (let i = 1; i < Q.length - 1; i++) p.quadraticCurveTo(Q[i].x, Q[i].y, (Q[i].x + Q[i + 1].x) / 2, (Q[i].y + Q[i + 1].y) / 2); p.lineTo(Q[Q.length - 1].x, Q[Q.length - 1].y); };
  run(L);
  const end = at(t1), h1 = wid(t1) * (capEnd ? 0.9 : 0.22);
  p.quadraticCurveTo(end.x + ex.x * h1 * 2, end.y + ex.y * h1 * 2, R[N].x, R[N].y);
  run(R.reverse());
  if (t0 === 0) p.quadraticCurveTo(start.x + (s.x / sl) * h0 * 2, start.y + (s.y / sl) * h0 * 2, L[0].x, L[0].y);
  p.closePath();
  return p;
}
