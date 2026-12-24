// تشكيل النص آليًا بنموذج libtashkeel (رخصة MIT) عبر onnxruntime.
import type * as Ort from 'onnxruntime-web';

const CHARS = '_ #!"()-./:[]«»،؛؟ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي';
const IN = new Map([...CHARS].map((c, i) => [c, i]));
const T = ['', '', '\u064b', '\u064c', '\u064d', '\u064e', '\u064f', '\u0650', '\u0651\u064b', '\u0651\u064c', '\u0651\u064d', '\u0651\u064e', '\u0651\u064f', '\u0651\u0650', '\u0652', '\u0651'];
const isMark = (c: string) => c >= '\u064b' && c <= '\u0652';
const canon = (d: string) => (d.length === 2 && d[1] === '\u0651' ? d[1] + d[0] : d);

/** يشكّل النص مع احترام أي تشكيل كتبه المستخدم. */
export async function diacritize(ort: typeof Ort, session: Ort.InferenceSession, text: string): Promise<string> {
  const chars: string[] = [], hints: string[] = [];
  for (const c of text.normalize('NFC')) {
    if (isMark(c)) { if (chars.length) hints[hints.length - 1] += c; }
    else { chars.push(c); hints.push(''); }
  }
  const idx = chars.map((_, i) => i).filter((i) => IN.has(chars[i]));
  if (!idx.length) return text;
  const n = idx.length;
  const ids = BigInt64Array.from(idx, (i) => BigInt(IN.get(chars[i])!));
  const hint = BigInt64Array.from(idx, (i) => BigInt(Math.max(1, T.indexOf(canon(hints[i]), 1))));
  const res = await session.run({
    char_inputs: new ort.Tensor('int64', ids, [1, n]),
    diac_inputs: new ort.Tensor('int64', hint, [1, n]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(n)]), [1]),
  });
  const pred = res.predictions.data as Uint8Array;
  const diac = hints.slice();
  idx.forEach((i, k) => { if (!hints[i] || hints[i] === '\u0651') diac[i] = T[pred[k]] || hints[i]; });
  return chars.map((c, i) => c + diac[i]).join('');
}
