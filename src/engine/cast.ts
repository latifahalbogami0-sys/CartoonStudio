import type { CharacterDesign } from './types';
const base: CharacterDesign = { id: '', name: '', body: 'child', gender: 'm', build: 0, skin: '#f2c09a', hair: 'short', hairColor: '#3a2430', eyeColor: '#7a4a2a', outfit: 'tshirt', color1: '#2fa8a0', color2: '#ffd166', headwear: '#ffffff', glasses: false, facialHair: 'none', freckles: false, voice: 'boy' };
export const CAST: CharacterDesign[] = [
  { ...base, id: 'salem', name: 'سالم', hair: 'sweep', color1: '#2fa8a0', color2: '#3f5b94' },
  { ...base, id: 'layla', name: 'ليلى', gender: 'f', hair: 'ponytail', hairColor: '#6b3a24', eyeColor: '#4c7a46', skin: '#f7cda8', outfit: 'dress', color1: '#ef6f86', color2: '#fff0d8', freckles: true, voice: 'girl' },
  { ...base, id: 'noura', name: 'المعلمة نورة', body: 'adult', gender: 'f', hair: 'hijab', headwear: '#8a6fc0', skin: '#f0bd95', outfit: 'abaya', color1: '#4b4a78', color2: '#d9b56a', voice: 'woman' },
  { ...base, id: 'omar', name: 'الدكتور عمر', body: 'adult', hair: 'short', skin: '#c98d62', hairColor: '#2a1c22', glasses: true, facialHair: 'beard', outfit: 'labcoat', color1: '#5a9bd8', color2: '#e4572e', voice: 'man' },
  { ...base, id: 'jaddi', name: 'الجد حمد', body: 'elder', hair: 'ghutra', hairColor: '#e6e1dc', skin: '#dba57c', facialHair: 'full', outfit: 'thobe', color1: '#f6f1e6', color2: '#b99a6b', headwear: '#ffffff', build: 0.3, voice: 'elder' },
  { ...base, id: 'yousef', name: 'يوسف', body: 'teen', hair: 'curly', skin: '#a86f48', hairColor: '#241820', outfit: 'shirt', color1: '#f2a541', color2: '#39527a', voice: 'teen' },
  { ...base, id: 'sara', name: 'سارة', body: 'teen', gender: 'f', hair: 'long', hairColor: '#4a2a2a', eyeColor: '#5b6fae', outfit: 'shirt', color1: '#6fb98f', color2: '#4a4e7c', voice: 'woman' },
];
