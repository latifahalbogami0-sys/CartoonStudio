// رسم إطار كامل من المشهد عند زمن محدد: كاميرا، خلفية، شخصيات، لوحة تعليمية، ترجمة.
import type { Aspect, Emotion, Project, Scene } from './types';
import { Ctx, clamp, lerp, shape, smooth } from './draw';
import { H, W, drawBackground } from './backgrounds';
import { Seg, estimatedKeys, projectTimeline, sceneTimeline } from './timeline';
import { mouthAt, pickGesture, poseOf } from './anim';
import { characterHeight, drawCharacter } from './rig';

export const SIZES: Record<Aspect, [number, number]> = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [960, 960] };
const FLOOR = 985, SCALE = 0.7, FONT = '"Baloo Bhaijaan 2", "Tajawal", sans-serif';
export const actorX = (x: number) => lerp(170, W - 170, x);

interface Cam { x: number; y: number; z: number }
function camFor(scene: Scene, xs: Map<string, number>, tops: Map<string, number>, speaker: string | null, vw: number, vh: number): Cam {
  const all = [...xs.values()], wideZ = vh / H, tall = vh > vw * 0.95;
  const mid = all.length ? (Math.min(...all) + Math.max(...all)) / 2 : W / 2;
  if (speaker && (tall || scene.closeUps)) {
    // لقطة متوسطة للمتحدث، وفي الطولي نتبعه دائمًا
    const top = tops.get(speaker) ?? 400, z = tall && !scene.closeUps ? wideZ : Math.max(wideZ * 1.55, (vh * 0.8) / 430);
    return { x: xs.get(speaker)!, y: z === wideZ ? H / 2 : top + (vh / z) * (tall ? 0.42 : 0.44), z };
  }
  return { x: tall ? mid : W / 2, y: H / 2, z: Math.max(wideZ, vw / (W + 380)) };
}
const clampCam = (c: Cam, vw: number, vh: number): Cam => {
  const hw = vw / c.z / 2, hh = vh / c.z / 2;
  return { z: c.z, x: hw * 2 >= W + 400 ? W / 2 : clamp(c.x, hw - 200, W + 200 - hw), y: hh * 2 >= H ? H / 2 : clamp(c.y, hh, H - hh) };
};

export function drawScene(ctx: Ctx, p: Project, scene: Scene, segs: Seg[], t: number, vw: number, vh: number) {
  const chars = new Map(p.characters.map((c) => [c.id, c]));
  const cur = segs.find((s) => t >= s.start - 0.12 && t < s.start + s.dur + 0.18);
  const speakSeg = [...segs].reverse().find((s) => s.beat.type === 'say' && t >= s.start - 0.25);
  const speaking = cur?.beat.type === 'say' ? cur : undefined;

  const xs = new Map<string, number>(), tops = new Map<string, number>(), walk = new Map<string, { w: number; dir: number; t: number }>();
  for (const a of scene.actors) {
    let x = a.x;
    for (const s of segs) if (s.beat.type === 'move' && s.beat.actorId === a.id && t >= s.start) {
      const k = clamp((t - s.start) / s.dur), from = x; x = lerp(from, s.beat.toX, k * k * (3 - 2 * k) * 0.5 + k * 0.5);
      if (k < 1) walk.set(a.id, { w: smooth(Math.min(t - s.start, s.start + s.dur - t) / 0.22), dir: Math.sign(s.beat.toX - from) || 1, t: t - s.start });
    }
    xs.set(a.id, actorX(x));
    const c = chars.get(a.characterId); if (c) tops.set(a.id, FLOOR - characterHeight(c) * SCALE);
  }

  // الكاميرا: انتقال ناعم بين المتحدثين
  const validSpeaker = (s?: Seg) => (s && s.beat.type === 'say' && xs.has(s.beat.actorId) ? s.beat.actorId : null);
  const says = segs.filter((s) => s.beat.type === 'say'), idx = speakSeg ? says.indexOf(speakSeg) : -1;
  const A = clampCam(camFor(scene, xs, tops, validSpeaker(says[idx - 1]), vw, vh), vw, vh), B = clampCam(camFor(scene, xs, tops, validSpeaker(speakSeg), vw, vh), vw, vh);
  const ck = speakSeg ? smooth((t - speakSeg.start + 0.25) / 0.75) : 1;
  const push = 1 + 0.02 * smooth(t / 8);
  const cam = clampCam({ x: lerp(A.x, B.x, ck), y: lerp(A.y, B.y, ck), z: lerp(A.z, B.z, ck) * push }, vw, vh);

  ctx.save();
  ctx.fillStyle = '#20182c'; ctx.fillRect(0, 0, vw, vh);
  ctx.translate(vw / 2, vh / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  drawBackground(ctx, scene.background, t);

  const order = [...scene.actors].sort((a, b) => (tops.get(a.id) ?? 0) - (tops.get(b.id) ?? 0)); // الأطول في الخلف
  for (const a of order) {
    const d = chars.get(a.characterId); if (!d) continue;
    const x = xs.get(a.id)!, mine = says.filter((s) => s.beat.type === 'say' && s.beat.actorId === a.id && t >= s.start - 0.12);
    const last = mine[mine.length - 1], prev = mine[mine.length - 2];
    const talk = speaking && speaking.beat.type === 'say' && speaking.beat.actorId === a.id ? speaking : undefined;
    const emo = (s?: Seg): Emotion => (s?.beat.type === 'say' ? s.beat.emotion : 'neutral');
    // النظر: المتحدث نحو أقرب شخصية، والبقية نحو المتحدث
    let yaw = 0.12;
    const spk = validSpeaker(speakSeg);
    const others = scene.actors.filter((o) => o.id !== a.id);
    const target = spk && spk !== a.id ? xs.get(spk)! : others.length ? xs.get(others.reduce((m, o) => (Math.abs(xs.get(o.id)! - x) < Math.abs(xs.get(m.id)! - x) ? o : m)).id)! : null;
    if (target !== null) yaw = Math.sign(target - x) * (talk ? 0.42 : 0.6);
    const w = walk.get(a.id);
    if (w) yaw = lerp(yaw, w.dir * 0.85, w.w);
    let mouth: number[] | null = null, energy = 0.4;
    if (talk && talk.beat.type === 'say') {
      const lt = t - talk.start, keys = talk.beat.clip?.visemes ?? estimatedKeys(talk.beat.text, talk.dur);
      if (lt >= 0 && lt <= talk.dur) { mouth = mouthAt(keys, lt); energy = 0.75; }
    }
    const lb = last?.beat.type === 'say' ? last.beat : null;
    const inT = last ? (t - last.start + 0.12) / 0.35 : 0, outT = last ? (last.start + last.dur + 0.3 - t) / 0.35 : 0;
    const face = yaw < 0 ? -1 : 1; // نعكس الجسم كي تشير الإيماءة نحو من نخاطبه
    ctx.save(); ctx.translate(x, FLOOR + (order.indexOf(a) - order.length + 1) * 7); ctx.scale(SCALE * face, SCALE);
    drawCharacter(ctx, d, poseOf({
      t, seed: a.id, emotion: emo(last), prevEmotion: emo(prev), emoK: last ? clamp((t - last.start + 0.12) / 0.3) : 1,
      gesture: lb ? pickGesture(lb.gesture, lb.emotion, lb.id) : 'idle', gestK: clamp(Math.min(inT, outT)), gestT: last ? Math.max(0, t - last.start) : 0,
      mouth, energy, yaw: Math.abs(yaw), walk: w?.w ?? 0, walkT: w?.t ?? 0,
    }));
    ctx.restore();
  }
  ctx.restore();

  if (cur?.beat.type === 'board') drawBoard(ctx, cur.beat.text, clamp(Math.min(t - cur.start + 0.12, cur.start + cur.dur + 0.18 - t) / 0.3), vw, vh);
  if (p.subtitles && speaking?.beat.type === 'say') drawSubtitle(ctx, speaking.beat.text, (t - speaking.start) / speaking.dur, vw, vh);
}

function wrap(ctx: Ctx, text: string, max: number): string[] {
  const out: string[] = [];
  for (const line of text.split('\n')) {
    let cur = '';
    for (const w of line.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(n).width > max) { out.push(cur); cur = w; } else cur = n; }
    out.push(cur);
  }
  return out;
}
function drawBoard(ctx: Ctx, text: string, k: number, vw: number, vh: number) {
  k = smooth(k);
  const u = Math.min(vw, vh) / 720;
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(30,20,50,.35)'; ctx.fillRect(0, 0, vw, vh);
  ctx.translate(vw / 2, vh * 0.42 + (1 - k) * 40 * u); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  let fs = 62 * u, lines: string[] = [];
  const mw = vw * 0.76;
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (; fs > 20 * u; fs -= 4 * u) { ctx.font = `700 ${fs}px ${FONT}`; lines = wrap(ctx, text, mw); if (lines.length * fs * 1.45 < vh * 0.5 && lines.every((l) => ctx.measureText(l).width <= mw)) break; }
  const h = lines.length * fs * 1.45 + 70 * u, w = Math.min(mw, Math.max(...lines.map((l) => ctx.measureText(l).width))) + 110 * u;
  const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, 34 * u);
  shape(ctx, p, '#fffaf0', '#6a4bb5', undefined, 5 * u);
  ctx.fillStyle = '#3a2a5c'; lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.45 + fs * 0.06));
  ctx.restore();
}
function drawSubtitle(ctx: Ctx, text: string, k: number, vw: number, vh: number) {
  const u = Math.min(vw, vh) / 720, fs = 34 * u;
  ctx.save(); ctx.font = `600 ${fs}px ${FONT}`; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const all = wrap(ctx, text, vw * 0.84), page = Math.min(Math.ceil(all.length / 2) - 1, Math.floor(clamp(k, 0, 0.999) * Math.ceil(all.length / 2)));
  const lines = all.slice(page * 2, page * 2 + 2), base = vh - (vh > vw ? 150 : 48) * u;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 48 * u, h = lines.length * fs * 1.45 + 14 * u;
  ctx.fillStyle = 'rgba(28,18,44,.72)'; ctx.beginPath(); ctx.roundRect(vw / 2 - w / 2, base - h + fs * 0.7, w, h, 18 * u); ctx.fill();
  ctx.fillStyle = '#fff'; lines.forEach((l, i) => ctx.fillText(l, vw / 2, base - h + fs * 0.7 + 7 * u + (i + 0.54) * fs * 1.45));
  ctx.restore();
}

/** يرسم الفيلم كاملًا عند الزمن t، مع تلاشٍ بين المشاهد. */
export function drawFilm(ctx: Ctx, p: Project, tl: ReturnType<typeof projectTimeline>, t: number, vw: number, vh: number) {
  const s = [...tl.scenes].reverse().find((x) => t >= x.start) ?? tl.scenes[0];
  if (!s) return;
  const lt = Math.min(t - s.start, s.duration);
  drawScene(ctx, p, s.scene, s.segs, lt, vw, vh);
  const f = 1 - smooth(Math.min(lt, s.duration - lt) / 0.3);
  if (f > 0) { ctx.fillStyle = `rgba(20,12,30,${f})`; ctx.fillRect(0, 0, vw, vh); }
}
export { sceneTimeline };
