// أيدٍ مرسومة بأصابع: الرسغ عند الأصل والأصابع باتجاه +y، والإبهام نحو +x.
import { Ctx, alpha, glow, dark, ink } from './draw';
export type HandShape = 'relax' | 'open' | 'point' | 'fist' | 'thumb';

type Finger = [number, number, number, number, number, number, number]; // x0 y0 cx cy x1 y1 w
const F: Record<HandShape, { palm: string; fingers: Finger[]; crease: string }> = {
  relax: {
    palm: 'M-12,-6 C-20,8 -21,26 -16,36 C-6,42 10,42 16,34 C20,22 18,6 12,-6 Z',
    fingers: [[12, 8, 24, 18, 21, 36, 11], [-11, 32, -15, 46, -9, 56, 10.5], [-3, 34, -5, 50, 0, 61, 11], [5, 34, 5, 50, 8, 59, 11], [11, 31, 15, 42, 14, 53, 10.5]],
    crease: 'M-7,40 L-5,53 M1,41 L3,56 M9,40 L10,53',
  },
  open: {
    palm: 'M-12,-6 C-22,8 -23,26 -18,36 C-6,42 10,42 18,34 C22,22 19,6 12,-6 Z',
    fingers: [[13, 10, 28, 14, 38, 26, 12], [-14, 30, -23, 44, -30, 55, 11], [-5, 34, -9, 52, -12, 67, 12], [5, 34, 6, 52, 7, 69, 12], [14, 30, 21, 46, 24, 61, 11.5]],
    crease: 'M12,12 C6,18 4,26 8,34',
  },
  point: {
    palm: 'M-12,-6 C-21,8 -22,24 -17,36 C-6,43 10,42 17,34 C20,22 18,6 12,-6 Z',
    fingers: [[13, 32, 15, 52, 14, 74, 11.5], [-13, 30, -15, 42, -6, 38, 12], [-4, 33, -5, 46, 4, 40, 12], [13, 12, 18, 28, 4, 32, 11.5]],
    crease: 'M-9,34 L-8,43 M-1,36 L0,45 M4,30 q8,0 12,-6',
  },
  fist: {
    palm: 'M-12,-6 C-22,8 -23,26 -17,38 C-6,46 12,45 18,36 C22,22 19,6 12,-6 Z',
    fingers: [[14, 12, 20, 28, 2, 32, 12]],
    crease: 'M-10,36 L-10,44 M-1,38 L-1,46 M8,37 L9,45 M2,30 q9,0 14,-7',
  },
  thumb: {
    palm: 'M-12,-6 C-22,8 -23,26 -17,38 C-6,46 12,45 18,36 C22,22 19,6 12,-6 Z',
    fingers: [[13, 14, 28, 12, 42, 6, 13]],
    crease: 'M6,14 q-10,2 -18,0 M8,23 q-12,3 -22,0 M8,32 q-10,3 -20,1',
  },
};

/** thumb=±1 جهة الإبهام. */
export function drawHand(ctx: Ctx, x: number, y: number, angle: number, thumb: number, shapeName: HandShape, skin: string, s: number) {
  const h = F[shapeName], line = ink(skin);
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(thumb * s, s);
  const palm = new Path2D(h.palm);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fingers = (extra: number, c: string) => {
    ctx.strokeStyle = c;
    for (const [x0, y0, cx, cy, x1, y1, w] of h.fingers) { ctx.lineWidth = w + extra; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); }
  };
  ctx.strokeStyle = line; ctx.lineWidth = 6.4; ctx.stroke(palm); fingers(6.4, line);
  ctx.fillStyle = skin; ctx.fill(palm); fingers(0, skin);
  glow(ctx, -6, 4, 26, dark(skin, 0.4), 0.22);
  ctx.strokeStyle = alpha(line, 0.6); ctx.lineWidth = 2.2; ctx.stroke(new Path2D(h.crease));
  ctx.restore();
}
