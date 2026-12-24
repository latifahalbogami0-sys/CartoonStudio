export type Viseme = 'X' | 'A' | 'E' | 'I' | 'O' | 'U' | 'M' | 'F' | 'L' | 'S' | 'TH' | 'CH';

export type BodyType = 'child' | 'teen' | 'adult' | 'elder';
export type HairStyle = 'short' | 'sweep' | 'curly' | 'bald' | 'long' | 'bob' | 'ponytail' | 'hijab' | 'ghutra';
export type OutfitType = 'tshirt' | 'shirt' | 'dress' | 'thobe' | 'abaya' | 'labcoat';
export type FacialHair = 'none' | 'mustache' | 'beard' | 'full';

export interface CharacterDesign {
  id: string;
  name: string;
  body: BodyType;
  gender: 'm' | 'f';
  build: number; // -1 نحيف .. 1 ممتلئ
  skin: string;
  hair: HairStyle;
  hairColor: string;
  eyeColor: string;
  outfit: OutfitType;
  color1: string;
  color2: string;
  headwear: string; // لون الحجاب أو الغترة
  glasses: boolean;
  facialHair: FacialHair;
  freckles: boolean;
  voice: string;
}

export type Emotion = 'neutral' | 'happy' | 'laugh' | 'sad' | 'angry' | 'surprised' | 'thinking' | 'shy';
export type Gesture = 'auto' | 'idle' | 'explain' | 'point' | 'pointUp' | 'wave' | 'cheer' | 'hips' | 'think' | 'shrug' | 'thumbs';

export interface VisemeKey { t: number; v: Viseme; a: number }
/** صوت سطر الحوار. الموجة نفسها محفوظة في IndexedDB بالمفتاح `key`، و`sig` يكشف تغيّر النص أو الصوت. */
export interface ClipRef { key: string; duration: number; visemes: VisemeKey[]; source: 'tts' | 'user'; sig: string }

export interface SayBeat { id: string; type: 'say'; actorId: string; text: string; emotion: Emotion; gesture: Gesture; clip?: ClipRef }
export interface MoveBeat { id: string; type: 'move'; actorId: string; toX: number }
export interface BoardBeat { id: string; type: 'board'; text: string; duration: number }
export type Beat = SayBeat | MoveBeat | BoardBeat;

export interface Actor { id: string; characterId: string; x: number }

export interface Scene {
  id: string;
  name: string;
  background: string;
  closeUps: boolean;
  actors: Actor[];
  beats: Beat[];
}

export type Aspect = '16:9' | '9:16' | '1:1';
export interface Project {
  version: 1;
  name: string;
  aspect: Aspect;
  subtitles: boolean;
  characters: CharacterDesign[];
  scenes: Scene[];
}
