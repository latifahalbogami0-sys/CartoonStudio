// خلفيات مرسومة بمقاس 1920×1080 (مع هامش جانبي). الجزء الثابت يُخزَّن في لوحة، والمتحرك يُرسم كل إطار.
import { Ctx, alpha, dark, fill, glow, ink, light, linear, shape, stroke } from './draw';

export const W = 1920, H = 1080;
export const BACKGROUNDS: { id: string; name: string }[] = [
  { id: 'classroom', name: 'فصل دراسي' }, { id: 'park', name: 'حديقة' }, { id: 'home', name: 'غرفة المعيشة' },
  { id: 'street', name: 'الحي' }, { id: 'desert', name: 'صحراء ليلية' }, { id: 'lab', name: 'مختبر' },
];

const rr = (x: number, y: number, w: number, h: number, r: number) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, col: string, inner?: () => void) =>
  shape(c, rr(x, y, w, h, r), linear(c, 0, y, 0, y + h, light(col, 0.14), col, dark(col, 0.08)), ink(col), inner, 2);
function rnd(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

function cloud(c: Ctx, x: number, y: number, s: number, a = 0.95) {
  c.save(); c.translate(x, y); c.scale(s, s);
  fill(c, 'M-120,30 C-160,30 -160,-22 -112,-24 C-104,-74 -34,-84 -14,-46 C16,-82 84,-64 82,-18 C134,-20 138,30 100,30 Z', linear(c, 0, -70, 0, 34, `rgba(255,255,255,${a})`, `rgba(222,238,252,${a})`));
  c.restore();
}
function tree(c: Ctx, x: number, y: number, s: number, g: string) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, new Path2D('M-20,0 C-14,-60 -18,-120 -40,-170 L-8,-140 L4,-200 L14,-140 L44,-176 C22,-120 18,-60 26,0 Q2,-10 -20,0 Z'), linear(c, -30, 0, 30, 0, '#a5714a', '#7a4c33'), '#55301f', undefined, 2);
  const crown = new Path2D('M-120,-150 C-176,-170 -168,-246 -112,-250 C-112,-318 -34,-346 6,-306 C52,-346 126,-312 118,-250 C174,-240 172,-164 112,-152 C82,-122 40,-128 14,-146 C-24,-122 -84,-122 -120,-150 Z');
  shape(c, crown, linear(c, -60, -330, 60, -120, light(g, 0.3), g, dark(g, 0.25)), ink(g), () => {
    fill(c, 'M-130,-180 C-60,-130 60,-140 170,-220 L170,-90 L-150,-90 Z', alpha(dark(g, 0.6), 0.2));
    stroke(c, 'M-84,-262 q18,-26 44,-20 M-6,-286 q24,-22 52,-8 M56,-222 q20,-14 38,0 M-110,-200 q16,-16 34,-6 M-30,-214 q18,-16 40,-4', alpha(light(g, 0.7), 0.5), 6);
  }, 2);
  c.restore();
}
function palm(c: Ctx, x: number, y: number, s: number) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, new Path2D('M-16,0 C-8,-120 0,-220 22,-330 L42,-326 C28,-220 22,-110 22,0 Z'), linear(c, -16, 0, 30, 0, '#8d6245', '#5e3d33'), '#38222a', () => { for (let i = 0; i < 13; i++) stroke(c, `M-30,${-i * 26} q30,14 80,-4`, 'rgba(40,20,30,.4)', 3); }, 2);
  for (const [a, l] of [[-2.9, 170], [-2.3, 180], [-1.7, 150], [-1.1, 170], [-0.5, 180], [0.1, 160], [2.8, 140], [0.5, 120]]) {
    c.save(); c.translate(32, -328); c.rotate(a); shape(c, new Path2D(`M0,-6 C${l * 0.4},-44 ${l * 0.8},-26 ${l},34 C${l * 0.74},6 ${l * 0.4},2 0,8 Z`), linear(c, 0, -30, l, 30, '#3f8f6b', '#1f5c56'), '#123a3c', undefined, 2); c.restore();
  }
  c.restore();
}
function plant(c: Ctx, x: number, y: number, s: number, pot = '#e07a5f') {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [a, l] of [[-2.5, 130], [-2, 165], [-1.57, 185], [-1.1, 165], [-0.6, 130]]) { c.save(); c.translate(0, -80); c.rotate(a); shape(c, new Path2D(`M0,0 C${l * 0.3},-38 ${l * 0.8},-34 ${l},0 C${l * 0.8},26 ${l * 0.3},26 0,0 Z`), linear(c, 0, -20, 0, 20, '#6cc48a', '#3a9168'), '#1f5a45', () => stroke(c, `M0,0 L${l},0`, 'rgba(20,70,50,.4)', 3), 2); c.restore(); }
  shape(c, new Path2D('M-50,-92 L50,-92 L38,0 Q0,8 -38,0 Z'), linear(c, -50, 0, 50, 0, light(pot, 0.25), pot, dark(pot, 0.2)), ink(pot), undefined, 2); c.restore();
}
function windowBox(c: Ctx, x: number, y: number, w: number, h: number) {
  box(c, x, y, w, h, 14, '#fff7ea');
  c.save(); c.clip(rr(x + 16, y + 16, w - 32, h - 32, 8));
  c.fillStyle = linear(c, 0, y, 0, y + h, '#8fd3f7', '#dff4ff'); c.fillRect(x, y, w, h);
  cloud(c, x + w * 0.35, y + h * 0.35, 0.6); cloud(c, x + w * 0.85, y + h * 0.22, 0.4);
  fill(c, `M${x},${y + h} L${x},${y + h * 0.74} Q${x + w * 0.3},${y + h * 0.6} ${x + w * 0.6},${y + h * 0.75} T${x + w},${y + h * 0.7} L${x + w},${y + h} Z`, '#8fd08a');
  c.restore();
  stroke(c, `M${x + w / 2},${y + 14} V${y + h - 14} M${x + 14},${y + h / 2} H${x + w - 14}`, '#f4e6d0', 12);
  box(c, x - 16, y + h - 6, w + 32, 22, 8, '#f3dfc2');
}
function wallFloor(c: Ctx, wall: string, floor: string, y: number) {
  c.fillStyle = linear(c, 0, 0, 0, y, light(wall, 0.3), wall); c.fillRect(-300, 0, W + 600, y);
  c.fillStyle = linear(c, 0, y, 0, H, dark(floor, 0.12), floor, light(floor, 0.15)); c.fillRect(-300, y, W + 600, H - y);
  c.fillStyle = light(floor, 0.5); c.fillRect(-300, y - 26, W + 600, 26);
  c.fillStyle = alpha(ink(floor), 0.35); c.fillRect(-300, y, W + 600, 5);
}

const STATIC: Record<string, (c: Ctx) => void> = {
  classroom(c) {
    wallFloor(c, '#fbe3b8', '#d99a63', 760);
    for (let i = -8; i < 26; i++) stroke(c, `M${960 + (i - 9) * 130},765 L${960 + (i - 9) * 260},1080`, 'rgba(110,55,40,.18)', 4);
    windowBox(c, 60, 170, 330, 380); windowBox(c, 1530, 170, 330, 380);
    box(c, 500, 130, 920, 470, 18, '#a9683f'); shape(c, rr(526, 156, 868, 418, 8), linear(c, 526, 156, 1394, 574, '#3f7f6d', '#2c6357'), '#1d423c', undefined, 1);
    glow(c, 760, 260, 420, '#ffffff', 0.12);
    c.save(); c.globalAlpha = 0.8; c.fillStyle = '#fdfcf4'; c.font = '700 62px "Baloo Bhaijaan 2"'; c.textAlign = 'center'; c.direction = 'rtl'; c.fillText('أ  ب  ت  ث', 1180, 260); c.fillText('٣ + ٢ = ٥', 740, 260); c.restore();
    stroke(c, 'M640,470 a46,46 0 1 1 92,0 a46,46 0 1 1 -92,0 M686,400 v-22 M686,540 v22 M616,470 h-22 M756,470 h22 M636,420 l-16,-16 M736,420 l16,-16', 'rgba(255,240,170,.75)', 5);
    box(c, 520, 592, 880, 20, 8, '#c98a58');
    for (const [x, col] of [[600, '#fff'], [650, '#ffd166'], [700, '#ef8fa0']] as const) box(c, x, 582, 36, 11, 5, col);
    box(c, 120, 640, 300, 18, 5, '#b9774a'); [['#ef6f6c', 96], ['#ffd166', 80], ['#4aa8a0', 104], ['#6d78c9', 88], ['#f2a541', 74]].forEach(([k, h], i) => box(c, 138 + i * 40, 640 - +h, 34, +h, 4, k as string));
    plant(c, 1740, 800, 1.1);
  },
  park(c) {
    c.fillStyle = linear(c, 0, 0, 0, 760, '#6ec6f2', '#c9efff', '#fff6d8'); c.fillRect(-300, 0, W + 600, 800);
    glow(c, 1560, 170, 330, '#fff3b0', 0.9); fill(c, new Path2D('M1560,170 m-72,0 a72,72 0 1 0 144,0 a72,72 0 1 0 -144,0'), '#fff1a8');
    fill(c, 'M-300,690 C0,520 260,560 520,640 C800,500 1100,520 1360,630 C1600,540 1900,540 2220,660 L2220,900 L-300,900 Z', linear(c, 0, 520, 0, 800, '#a9dba0', '#8bcb8d'));
    fill(c, 'M-300,760 C200,640 700,720 1000,730 C1400,650 1800,700 2220,740 L2220,1080 L-300,1080 Z', linear(c, 0, 680, 0, 1080, '#8ed072', '#63b35c'));
    tree(c, 190, 800, 1.45, '#57ab5a'); tree(c, 1740, 810, 1.55, '#4da464'); tree(c, 520, 730, 0.75, '#74bd68'); tree(c, 1330, 725, 0.7, '#6bb86b');
    fill(c, 'M820,730 C780,820 520,930 380,1080 L1500,1080 C1300,930 1010,830 960,730 Z', linear(c, 0, 730, 0, 1080, '#f3deb0', '#e8c88f'));
    const r = rnd(42);
    for (let i = 0; i < 70; i++) { const x = r() * 2300 - 200, y = 800 + r() * 260; stroke(c, `M${x},${y} q-3,-14 -8,-20 M${x},${y} q1,-16 3,-24 M${x},${y} q5,-10 12,-16`, 'rgba(45,120,65,.42)', 3.4); }
    for (let i = 0; i < 26; i++) { const x = r() * 2000 - 40, y = 820 + r() * 230; if (x > 420 && x < 1450) continue; const k = ['#ff8fa3', '#ffd166', '#fff', '#b79cf0'][i % 4]; stroke(c, `M${x},${y} q3,14 0,26`, '#3f8f55', 4); for (let j = 0; j < 5; j++) { const a = j * 1.257; c.fillStyle = k; c.beginPath(); c.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, 5, a, 0, 7); c.fill(); } c.fillStyle = '#f2a541'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
  },
  home(c) {
    wallFloor(c, '#bfe0d8', '#c98f64', 750);
    windowBox(c, 780, 130, 400, 360);
    for (const s of [-1, 1]) shape(c, new Path2D(`M${980 + s * 280},90 C${980 + s * 270},300 ${980 + s * 296},440 ${980 + s * 300},560 L${980 + s * 176},556 C${980 + s * 196},400 ${980 + s * 150},240 ${980 + s * 120},92 Z`), linear(c, 980 + s * 120, 0, 980 + s * 300, 0, '#f6b38a', '#e98f74'), '#8f4540', () => stroke(c, `M${980 + s * 160},90 Q${980 + s * 215},320 ${980 + s * 220},560 M${980 + s * 220},90 Q${980 + s * 250},320 ${980 + s * 262},560`, 'rgba(120,50,50,.3)', 5), 2);
    stroke(c, 'M650,92 H1310', '#8c5a3c', 14);
    box(c, 230, 170, 190, 230, 8, '#d79b5e'); c.fillStyle = '#fff6e2'; c.fillRect(248, 188, 154, 194); fill(c, 'M248,382 V330 Q300,260 340,330 Q370,290 402,340 V382 Z', '#7bb7a4'); fill(c, 'M360,236 m-20,0 a20,20 0 1 0 40,0 a20,20 0 1 0 -40,0', '#f6b756');
    box(c, 480, 230, 120, 150, 8, '#8c6bb0'); c.fillStyle = '#ffe9ef'; c.fillRect(494, 244, 92, 122); stroke(c, 'M540,350 V290 M540,310 q-24,-8 -26,-30 M540,300 q22,-8 24,-30', '#4f9a72', 6);
    // أريكة
    box(c, 170, 510, 640, 210, 46, '#5f86b8'); box(c, 130, 580, 110, 200, 40, '#6f97c8'); box(c, 740, 580, 110, 200, 40, '#6f97c8'); box(c, 220, 640, 540, 96, 26, '#7ea6d4'); stroke(c, 'M490,648 V730', 'rgba(35,55,100,.4)', 4);
    for (const x of [170, 770]) box(c, x, 775, 30, 36, 6, '#7a4a35');
    c.save(); c.translate(320, 600); c.rotate(-0.2); box(c, -56, -46, 112, 100, 24, '#f7c55f'); c.restore();
    // مصباح ورف
    stroke(c, 'M1660,800 V400', '#6e5563', 12); box(c, 1600, 792, 120, 18, 9, '#6e5563'); glow(c, 1660, 380, 300, '#ffe9a8', 0.55); shape(c, new Path2D('M1610,290 L1710,290 L1750,410 L1570,410 Z'), linear(c, 0, 290, 0, 410, '#fff1c9', '#f7cf83'), '#94633f', undefined, 2);
    box(c, 1330, 440, 190, 16, 5, '#a8693f'); [['#ef6f6c', 80], ['#4aa8a0', 94], ['#f2c14e', 70]].forEach(([k, h], i) => box(c, 1346 + i * 38, 440 - +h, 32, +h, 4, k as string)); plant(c, 1486, 440, 0.45, '#7f8fd1');
    plant(c, 1420, 810, 1.15, '#f0e2cf');
    c.save(); c.translate(960, 940); c.scale(1, 0.2); c.fillStyle = '#e9d3b4'; c.beginPath(); c.arc(0, 0, 620, 0, 7); c.fill(); c.strokeStyle = '#cf6f62'; c.lineWidth = 26; c.beginPath(); c.arc(0, 0, 560, 0, 7); c.stroke(); c.restore();
  },
  street(c) {
    c.fillStyle = linear(c, 0, 0, 0, 760, '#ffb48f', '#ffd9ae', '#fff0d2'); c.fillRect(-300, 0, W + 600, 800);
    glow(c, 980, 520, 520, '#fff2c0', 0.9);
    fill(c, 'M-300,640 L-60,640 V520 H60 V560 H200 V480 H330 V600 H560 V540 H640 q30,-70 60,0 H760 V620 H1140 V560 H1240 V500 H1390 V600 H1600 V520 H1760 V580 H2220 V780 H-300 Z', 'rgba(222,140,125,.45)');
    fill(c, 'M1050,640 V400 l16,-46 l16,46 V640 Z M880,640 V590 q60,-90 120,0 V640 Z', 'rgba(205,120,115,.5)');
    const house = (x: number, w: number, h: number, col: string, door: string) => {
      const y = 790 - h; box(c, x, y, w, h, 8, col); box(c, x - 12, y - 22, w + 24, 34, 8, light(col, 0.4));
      for (const wx of [0.16, 0.6]) for (const wy of h > 480 ? [0.13, 0.4] : [0.2]) { const X = x + w * wx, Y = y + h * wy, ww = w * 0.24; shape(c, new Path2D(`M${X},${Y + 120} V${Y + 40} Q${X},${Y} ${X + ww / 2},${Y - 6} Q${X + ww},${Y} ${X + ww},${Y + 40} V${Y + 120} Z`), linear(c, 0, Y, 0, Y + 120, '#8ccbe0', '#e3f6fa'), ink(col), () => stroke(c, `M${X + ww / 2},${Y - 10} v140 M${X},${Y + 60} h${ww}`, light(col, 0.6), 7), 3); }
      shape(c, new Path2D(`M${x + w * 0.37},790 V670 Q${x + w * 0.5},580 ${x + w * 0.63},670 V790 Z`), linear(c, 0, 620, 0, 790, light(door, 0.2), door), ink(door), () => stroke(c, `M${x + w / 2},600 V790`, dark(door, 0.4), 4), 3);
    };
    house(-60, 400, 560, '#e9b98e', '#3f8f94'); house(360, 330, 420, '#f7dfb8', '#b65a4a'); house(1260, 330, 440, '#f2c9a8', '#5a6fae'); house(1610, 400, 580, '#e6a988', '#4b8a63');
    c.fillStyle = linear(c, 0, 790, 0, 1080, '#e2cdb4', '#cdb298'); c.fillRect(-300, 790, W + 600, 300);
    for (let i = 0; i < 5; i++) stroke(c, `M-300,${815 + i * i * 13 + i * 14} H2300`, 'rgba(120,80,70,.2)', 4);
    for (let i = -6; i < 24; i++) stroke(c, `M${960 + (i - 9) * 110},792 L${960 + (i - 9) * 210},1080`, 'rgba(120,80,70,.16)', 4);
    plant(c, 730, 812, 0.8, '#4f93a0'); plant(c, 1215, 812, 0.8, '#4f93a0');
  },
  desert(c) {
    c.fillStyle = linear(c, 0, 0, 0, 740, '#141a45', '#34357a', '#8a5a94', '#f0a07c'); c.fillRect(-300, 0, W + 600, 760);
    glow(c, 1480, 210, 300, '#fff6d6', 0.5); fill(c, 'M1520,130 A92,92 0 1 0 1560,280 A76,76 0 1 1 1520,130 Z', '#fff3cf');
    fill(c, 'M-300,700 C100,560 420,640 700,690 C1000,560 1400,560 1700,680 C1900,620 2100,640 2220,670 V900 H-300 Z', linear(c, 0, 580, 0, 800, '#a4617b', '#8a4c70'));
    fill(c, 'M-300,770 C200,690 520,740 860,790 C1240,700 1700,720 2220,780 V1080 H-300 Z', linear(c, 0, 700, 0, 1080, '#e39a72', '#c9775f', '#a85c5a'));
    stroke(c, 'M-100,860 q220,-44 440,0 t440,0 M900,930 q260,-46 520,0 t520,0 M200,1010 q240,-40 480,0', 'rgba(110,45,70,.25)', 6);
    palm(c, 180, 830, 1.3); palm(c, 1770, 820, 1.15);
    shape(c, new Path2D('M1150,800 L1290,600 L1460,592 L1600,800 Z'), linear(c, 1150, 0, 1600, 0, '#4a3350', '#6b4560'), '#2a1b36', () => { for (const x of [1210, 1300, 1390, 1480, 1560]) stroke(c, `M${x},800 L${1290 + (x - 1210) * 0.5},590`, 'rgba(240,190,140,.55)', 9); fill(c, 'M1330,800 L1372,640 L1430,800 Z', '#ffc46b'); }, 2);
    glow(c, 1380, 780, 190, '#ffc46b', 0.45);
  },
  lab(c) {
    wallFloor(c, '#d3e6f5', '#9fb4cc', 760);
    for (let i = -2; i < 17; i++) stroke(c, `M${i * 130},0 V735`, 'rgba(90,130,170,.12)', 4);
    box(c, 90, 150, 470, 330, 16, '#ffffff'); stroke(c, 'M325,315 m-24,0 a24,24 0 1 0 48,0 a24,24 0 1 0 -48,0', '#e4572e', 14);
    for (const a of [0, 60, 120]) { c.save(); c.translate(325, 315); c.rotate((a * Math.PI) / 180); c.strokeStyle = '#4a86c8'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 150, 48, 0, 0, 7); c.stroke(); c.restore(); }
    windowBox(c, 760, 130, 400, 330);
    for (const y of [300, 470]) {
      box(c, 1330, y, 500, 18, 6, '#8fa3bd');
      ['#6fcf97', '#f2994a', '#bb6bd9', '#56ccf2', '#eb5757'].forEach((k, i) => { const X = 1370 + i * 92, t = (i + (y > 400 ? 1 : 0)) % 2; const p = new Path2D(t ? `M${X - 11},${y - 104} V${y - 66} L${X - 34},${y - 10} Q${X - 34},${y - 1} ${X - 24},${y - 1} H${X + 24} Q${X + 34},${y - 1} ${X + 34},${y - 10} L${X + 11},${y - 66} V${y - 104} Z` : `M${X - 24},${y - 92} H${X + 24} V${y - 8} Q${X + 24},${y - 1} ${X + 16},${y - 1} H${X - 16} Q${X - 24},${y - 1} ${X - 24},${y - 8} Z`); shape(c, p, 'rgba(240,250,255,.9)', '#5b7391', () => { c.fillStyle = linear(c, 0, y - 60, 0, y, light(k, 0.35), k); c.fillRect(X - 50, y - 46, 100, 60); stroke(c, `M${X - 12},${y - 84} V${y - 20}`, 'rgba(255,255,255,.75)', 6); }, 2); });
    }
    box(c, 40, 610, 620, 26, 8, '#f3f7fb'); box(c, 60, 636, 580, 170, 6, '#7f9cc0'); stroke(c, 'M250,640 V800 M450,640 V800 M140,700 h30 M340,700 h30 M530,700 h30', '#4f6b8f', 6);
    shape(c, new Path2D('M170,608 h110 q8,-18 -14,-22 h-28 q44,-40 16,-86 l18,-26 l-26,-20 l-40,62 l22,16 q12,34 -22,54 h-30 q-18,6 -6,22 Z'), linear(c, 170, 0, 280, 0, '#5a6b86', '#38465f'), '#222c40', undefined, 2);
    const p = new Path2D('M470,500 V545 L428,600 Q428,609 438,609 H532 Q542,609 542,600 L500,545 V500 Z'); shape(c, p, 'rgba(240,250,255,.9)', '#5b7391', () => { c.fillStyle = '#6fcf97'; c.fillRect(420, 566, 130, 50); }, 2);
  },
};

const cache = new Map<string, HTMLCanvasElement>();
export const clearBackgroundCache = () => cache.clear();
const PAD = 240;
export function drawBackground(ctx: Ctx, id: string, t: number) {
  let cv = cache.get(id);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = W + PAD * 2; cv.height = H;
    const c = cv.getContext('2d')!; c.translate(PAD, 0); (STATIC[id] ?? STATIC.classroom)(c);
    if (cache.size > 3) cache.delete(cache.keys().next().value!); // حد لذاكرة الآيفون
    cache.set(id, cv);
  }
  ctx.drawImage(cv, -PAD, 0);
  if (id === 'park') { cloud(ctx, ((300 + t * 14) % 2500) - 280, 150, 1); cloud(ctx, ((1250 + t * 9) % 2500) - 280, 260, 0.7); cloud(ctx, ((2000 + t * 18) % 2500) - 280, 90, 0.55); }
  if (id === 'desert') { const r = rnd(7); for (let i = 0; i < 90; i++) { const x = r() * 2200 - 140, y = r() * 480, s = 1 + r() * 2.6; ctx.fillStyle = `rgba(255,250,225,${0.45 + 0.45 * Math.sin(t * (1 + r() * 2) + i)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); } }
  if (id === 'street') for (let i = 0; i < 4; i++) { const x = ((i * 90 + t * 46) % 2400) - 200, y = 190 + (i % 2) * 34 + Math.sin(t + i) * 8, f = Math.sin(t * 7 + i) * 9; stroke(ctx, `M${x - 20},${y - f} Q${x - 8},${y - 8} ${x},${y} Q${x + 8},${y - 8} ${x + 20},${y - f}`, 'rgba(90,50,70,.7)', 4); }
  if (id === 'classroom' || id === 'home') { const r = rnd(5); for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(255,248,215,.45)'; ctx.beginPath(); ctx.arc(r() * 1800 + Math.sin(t * 0.4 + i) * 40, ((r() * 700 - t * 9) % 700 + 700) % 700, 2.6, 0, 7); ctx.fill(); } }
}
