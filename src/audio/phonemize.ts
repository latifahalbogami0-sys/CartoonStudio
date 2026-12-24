// محوّل النص العربي المشكول إلى فونيمات IPA متوافقة مع نماذج Piper العربية.
// كل فونيم يحمل أيضًا شكل الفم (viseme) المناسب له لمزامنة الشفاه.
import type { Viseme } from '../engine/types';

const FATHA = '\u064e', DAMMA = '\u064f', KASRA = '\u0650', SHADDA = '\u0651', SUKUN = '\u0652';
const TAN_F = '\u064b', TAN_D = '\u064c', TAN_K = '\u064d', DAGGER = '\u0670';
const MARKS = /[\u064b-\u0652\u0670]/;

const CONS: Record<string, string> = {
  ء: 'ʔ', أ: 'ʔ', إ: 'ʔ', ؤ: 'ʔ', ئ: 'ʔ', ب: 'b', ت: 't', ث: 'θ', ج: 'dʒ', ح: 'ħ', خ: 'χ', د: 'd', ذ: 'ð', ر: 'r', ز: 'z',
  س: 's', ش: 'ʃ', ص: 's̪', ض: 'dˤ', ط: 't̪', ظ: 'ð', ع: 'ʕ', غ: 'ɣ', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h',
  و: 'w', ي: 'j', پ: 'p', چ: 'tʃ', ڤ: 'v', گ: 'ɡ',
};
const EMPHATIC = new Set(['ص', 'ض', 'ط', 'ظ']);
const SUN = new Set([...'تثدذرزسشصضطظلن']);

/** كلمات شائعة تُنطق بخلاف رسمها. */
const IRREGULAR: Record<string, string> = {
  هذا: 'هَاذَا', هذه: 'هَاذِهِ', هذان: 'هَاذَانِ', هؤلاء: 'هَاؤُلَاءِ', ذلك: 'ذَالِكَ', كذلك: 'كَذَالِكَ', لذلك: 'لِذَالِكَ', لكن: 'لَاكِنْ',
  أولئك: 'أُلَائِكَ', الله: 'أَلْلَاه', الرحمن: 'الرَّحْمَان', طه: 'طَاهَا', إله: 'إِلَاه', مائة: 'مِئَة', لله: 'لِلْلَاه', والله: 'وَلْلَاه', بالله: 'بِلْلَاه',
};

interface Letter { c: string; vowel: '' | 'a' | 'u' | 'i'; tan: boolean; shadda: boolean; sukun: boolean; dagger: boolean }
export interface Phone { ipa: string; vis: Viseme }

const strip = (w: string) => w.replace(new RegExp(MARKS.source, 'g'), '');

function parse(word: string): Letter[] {
  const out: Letter[] = [];
  for (const ch of word) {
    const l = out[out.length - 1];
    if (MARKS.test(ch)) {
      if (!l) continue;
      if (ch === FATHA) l.vowel = 'a';
      else if (ch === DAMMA) l.vowel = 'u';
      else if (ch === KASRA) l.vowel = 'i';
      else if (ch === TAN_F) { l.vowel = 'a'; l.tan = true; }
      else if (ch === TAN_D) { l.vowel = 'u'; l.tan = true; }
      else if (ch === TAN_K) { l.vowel = 'i'; l.tan = true; }
      else if (ch === SHADDA) l.shadda = true;
      else if (ch === SUKUN) l.sukun = true;
      else if (ch === DAGGER) { l.vowel = 'a'; l.dagger = true; }
    } else if (ch in CONS || 'اآىةٱ'.includes(ch)) {
      out.push({ c: ch === 'ٱ' ? 'ا' : ch, vowel: '', tan: false, shadda: false, sukun: false, dagger: false });
    }
  }
  return out;
}

const CONS_VIS: Record<string, Viseme> = {
  b: 'M', m: 'M', p: 'M', f: 'F', v: 'F', θ: 'TH', ð: 'TH', w: 'U', l: 'L', n: 'L', t: 'S', d: 'S', s: 'S', z: 'S', 't̪': 'S', 's̪': 'S', 'dˤ': 'S',
  ʃ: 'CH', dʒ: 'CH', tʃ: 'CH', r: 'L', j: 'I', k: 'E', ɡ: 'E', q: 'E', χ: 'E', ɣ: 'E', ħ: 'A', ʕ: 'A', h: 'E', ʔ: 'E',
};
const VOW_VIS: Record<string, Viseme> = { a: 'A', u: 'U', i: 'I' };

/** يحوّل كلمة واحدة. `prevVowel` يحدد إسقاط همزة الوصل، و`final` يسكّن آخر الكلمة عند الوقف. */
export function phonemizeWord(word: string, prevVowel: boolean, final: boolean): Phone[] {
  const bare = strip(word);
  const conj = !IRREGULAR[bare] && /^[وف]/.test(bare) && IRREGULAR[bare.slice(1)] ? bare[0] : '';
  const irr = IRREGULAR[conj ? bare.slice(1) : bare];
  if (irr) {
    const lastMark = word.match(/[\u064e-\u0650]$/)?.[0] ?? '';
    word = (conj ? conj + FATHA : '') + (/[\u064b-\u0652]$/.test(irr) ? irr : irr + lastMark);
  }
  const L = parse(word);
  const out: Phone[] = [];
  const push = (ipa: string, vis: Viseme) => out.push({ ipa, vis });
  let emph = false;
  const consonant = (l: Letter) => {
    const ipa = CONS[l.c];
    emph = EMPHATIC.has(l.c);
    const vis = CONS_VIS[ipa] ?? 'E';
    if (l.shadda) push(ipa, vis);
    push(ipa, vis);
  };
  const vowel = (v: string, long: boolean) => push(v + (emph ? '.' : '') + (long ? 'ː' : ''), VOW_VIS[v]);

  for (let i = 0; i < L.length; i++) {
    const l = L[i], next = L[i + 1], prev = L[i - 1], last = i === L.length - 1;

    // أداة التعريف وهمزة الوصل
    if (l.c === 'ا' && !l.tan) {
      const afterPrefix = i > 0 && i <= 2 && L.slice(0, i).every((p) => 'وفبك'.includes(p.c) && p.vowel) && next?.c === 'ل' && !next.vowel && L.length - i > 3;
      if (i === 0 || afterPrefix) {
        const article = next?.c === 'ل' && !next.vowel && L.length > 3;
        if (i === 0 && !prevVowel) push('ʔ', 'E');
        if (i === 0 && !prevVowel) { emph = false; vowel(article ? 'a' : l.vowel || 'i', false); }
        if (article) {
          const n2 = L[i + 2];
          if (n2 && SUN.has(n2.c)) { n2.shadda = true; i++; }
        }
        continue;
      }
      // ألف مدّ بعد فتحة، أو ألف بلا تشكيل؛ الألف بعد واو الجماعة أو التنوين صامتة
      if (prev && (prev.tan || (last && prev.c === 'و' && !prev.vowel))) continue;
      if (prev && prev.vowel === '' && CONS[prev.c]) vowel('a', true);
      continue;
    }
    if (l.c === 'آ') { push('ʔ', 'E'); emph = false; vowel('a', true); continue; }
    if (l.c === 'ى') continue;
    if (l.c === 'ة') {
      if (final || (!l.vowel && last)) { continue; }
      push('t', 'S'); emph = false;
      if (l.vowel) { vowel(l.vowel, false); if (l.tan) push('n', 'L'); }
      continue;
    }

    // للمدرسة / للشمس: لام الجر مع أداة التعريف
    if (i === 0 && l.c === 'ل' && l.vowel === 'i' && next?.c === 'ل' && !next.vowel && L[2] && SUN.has(L[2].c) && L[2].c !== 'ل') {
      push('l', 'L'); vowel('i', false); L[2].shadda = true; i++; continue;
    }

    // واو وياء المد
    if (l.c === 'و' && !l.vowel && !l.shadda && prev && (prev.vowel === 'u' && !prev.tan)) continue;
    if (l.c === 'ي' && !l.vowel && !l.shadda && prev && (prev.vowel === 'i' && !prev.tan)) continue;
    if ((l.c === 'و' || l.c === 'ي') && !l.vowel && !l.shadda && prev && !prev.vowel && !l.sukun && CONS[prev.c]) {
      vowel(l.c === 'و' ? 'u' : 'i', true); continue; // حرف مد دون تشكيل سابق
    }
    if ((l.c === 'و' || l.c === 'ي') && !l.vowel && !l.shadda && prev?.vowel === 'a') {
      push(l.c === 'و' ? 'u' : 'i', l.c === 'و' ? 'U' : 'I'); continue; // ضَوْء، بَيْت
    }

    consonant(l);
    if (l.vowel) {
      // «وَالـ / فَالـ»: ألف وصل لا تُطيل الحركة
      const wasl = i <= 1 && 'وفبك'.includes(l.c) && next?.c === 'ا' && L[i + 2]?.c === 'ل' && !L[i + 2].vowel && L.length - i > 4;
      const lengthens =
        l.dagger || (!wasl && !l.tan && !!next && !next.vowel && !next.shadda &&
        ((l.vowel === 'a' && (next.c === 'ا' || next.c === 'ى')) ||
          (l.vowel === 'u' && next.c === 'و' && !next.sukun) || (l.vowel === 'i' && next.c === 'ي' && !next.sukun) ||
          (l.vowel === 'u' && next.c === 'و') || (l.vowel === 'i' && next.c === 'ي')));
      const beforeTa = next?.c === 'ة';
      if (final && last && !lengthens) {
        // الوقف: يُحذف التنوين والحركة القصيرة، ويصير تنوين الفتح ألفًا
        if (l.tan && l.vowel === 'a') vowel('a', true);
      } else if (final && l.tan && l.vowel === 'a' && next && 'اى'.includes(next.c)) vowel('a', true);
      else {
        vowel(l.vowel, lengthens && !beforeTa);
        if (l.tan) push('n', 'L');
      }
    } else if (next?.c === 'ى') vowel('a', true);
    else if (next?.c === 'ة') vowel('a', false);
  }

  addStress(out);
  return out;
}

/** النبر: آخر مقطع طويل قبل النهاية، وإلا المقطع الأول من آخر ثلاثة. */
function addStress(ph: Phone[]) {
  const isV = (p: Phone) => /^[aui]/.test(p.ipa);
  const v = ph.map((p, i) => (isV(p) && !(i > 0 && isV(ph[i - 1])) ? i : -1)).filter((i) => i >= 0);
  if (!v.length) return;
  const cons = (i: number) => { let n = 0; for (let k = i + 1; k < ph.length && !isV(ph[k]); k++) n++; return n; };
  const heavy = (i: number) => ph[i].ipa.includes('ː') || (ph[i + 1] && isV(ph[i + 1])) || cons(i) >= 2;
  const n = v.length;
  let s = v[Math.max(0, n - 3)];
  const lastI = v[n - 1];
  if (ph[lastI].ipa.includes('ː') && cons(lastI) >= 1) s = lastI;
  else if (n >= 2 && heavy(v[n - 2])) s = v[n - 2];
  ph[s] = { ...ph[s], ipa: 'ˈ' + ph[s].ipa };
}

const PUNCT: Record<string, string> = { '،': ',', ',': ',', '؛': ';', ';': ';', ':': ':', '.': '.', '!': '!', '؟': '?', '?': '?', '…': '.', '\n': '.' };

/** نص مشكول كامل ← سلسلة فونيمات مع مسافات وعلامات وقف. */
export function phonemize(text: string): Phone[] {
  const toks = text.replace(/[ـ\u200c-\u200f\u202a-\u202e]/g, '').match(/[\u0621-\u063a\u0641-\u0652\u0670\u0671پچڤگ]+|[،,؛;:.!؟?…\n]+/g) ?? [];
  const out: Phone[] = [];
  let prevVowel = false;
  toks.forEach((t, i) => {
    if (PUNCT[t[0]]) {
      if (out.length) {
        const best = [...t].find((c) => '؟?!'.includes(c)) ?? t[0];
        out.push({ ipa: PUNCT[best], vis: 'X' });
      }
      prevVowel = false;
      return;
    }
    const nextTok = toks[i + 1];
    const final = !nextTok || !!PUNCT[nextTok[0]];
    const w = phonemizeWord(t, prevVowel, final);
    if (!w.length) return;
    // التقاء حرف المد بهمزة وصل: إِلَى الْمَاء ← إِلَلْمَاء
    if (prevVowel && t[0] === 'ا') out[out.length - 1].ipa = out[out.length - 1].ipa.replace('ː', '');
    if (out.length) out.push({ ipa: ' ', vis: w[0].vis });
    out.push(...w);
    prevVowel = /[aui]/.test(w[w.length - 1].ipa);
  });
  while (out.length && /^[,;:]$/.test(out[out.length - 1].ipa)) out.pop();
  if (out.length && !/^[.!?]$/.test(out[out.length - 1].ipa)) out.push({ ipa: '.', vis: 'X' });
  return out;
}
