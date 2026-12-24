// الجدول الزمني: كل مقطع يعقب ما قبله، والمدة تُحسب من الصوت أو من طول النص.
import type { Beat, Project, Scene, VisemeKey, Viseme } from './types';

export const LEAD = 0.5, TAIL = 0.8, GAP = 0.3;
export interface Seg { beat: Beat; start: number; dur: number }

const letters = (s: string) => s.replace(/[^\u0621-\u064a0-9٠-٩]/g, '').length;
export const estimate = (text: string) => Math.max(0.8, letters(text) * 0.085 + 0.3);

export function beatDuration(b: Beat, scene: Scene): number {
  if (b.type === 'say') return b.clip?.duration ?? estimate(b.text);
  if (b.type === 'board') return b.duration;
  let x = scene.actors.find((a) => a.id === b.actorId)?.x ?? 0.5;
  for (const o of scene.beats) { if (o === b) break; if (o.type === 'move' && o.actorId === b.actorId) x = o.toX; }
  return Math.max(0.6, Math.abs(b.toX - x) * 4.2);
}

export function sceneTimeline(s: Scene): { segs: Seg[]; duration: number } {
  let t = LEAD;
  const segs = s.beats.map((beat) => { const dur = beatDuration(beat, s), seg = { beat, start: t, dur }; t += dur + GAP; return seg; });
  return { segs, duration: Math.max(2, t + TAIL - (segs.length ? GAP : 0)) };
}

export function projectTimeline(p: Project) {
  let t = 0;
  const scenes = p.scenes.map((scene) => { const tl = sceneTimeline(scene), r = { scene, start: t, ...tl }; t += tl.duration; return r; });
  return { scenes, duration: t };
}

const V: Record<string, Viseme> = { ا: 'A', أ: 'A', إ: 'I', آ: 'A', ى: 'A', ع: 'A', ح: 'A', ه: 'E', ة: 'E', و: 'U', ي: 'I', ئ: 'I', ب: 'M', م: 'M', ف: 'F', ل: 'L', ن: 'L', ر: 'L', ث: 'TH', ذ: 'TH', ظ: 'TH', ش: 'CH', ج: 'CH', س: 'S', ص: 'S', ز: 'S', ت: 'S', د: 'S', ط: 'S', ض: 'S', ك: 'E', ق: 'O', غ: 'E', خ: 'E' };
/** أشكال فم تقديرية من الحروف عندما لا يوجد صوت بعد، أو لمواءمتها مع تسجيل المستخدم. */
export function visemesFromText(text: string): Viseme[] {
  const out: Viseme[] = [];
  for (const ch of text) { const v = V[ch]; if (v) { out.push(v); if (!'AUI'.includes(v)) out.push('A'); } else if (ch === ' ') out.push('E'); }
  return out.length ? out : ['A', 'M'];
}
const est = new Map<string, VisemeKey[]>();
export function estimatedKeys(text: string, dur: number): VisemeKey[] {
  const k = text + dur; let r = est.get(k);
  if (!r) { const v = visemesFromText(text), step = (dur - 0.2) / v.length; r = v.map((x, i) => ({ t: i * step, v: x, a: 0.8 })); r.push({ t: dur - 0.2, v: 'X', a: 0 }); if (est.size > 200) est.clear(); est.set(k, r); }
  return r;
}
