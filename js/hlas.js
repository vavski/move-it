// Hlas Mo (9. 12.): hra je pro děti 5–8 let, které ještě nečtou — co je napsané v bublině, Mo i řekne.
// Používá hlas prohlížeče (speechSynthesis), nic se nestahuje. Když prohlížeč nemá hlas pro jazyk hry,
// mlčí (radši nic než český text přečtený anglicky). Když je vypnutý zvuk, mlčí taky.
import { ulozene } from './zaklad.js';
import { jazyk } from './i18n.js';

const lze = typeof window !== 'undefined' && 'speechSynthesis' in window;
let hlasy = [];
const nacti = () => { try { hlasy = speechSynthesis.getVoices() || []; } catch { hlasy = []; } };
if (lze) { nacti(); speechSynthesis.addEventListener?.('voiceschanged', nacti); }

function vyberHlas() {
  const moje = hlasy.filter(v => (v.lang || '').toLowerCase().replace('_', '-').startsWith(jazyk));
  // přednost mají přirozenější hlasy (Google / Microsoft Online), pak cokoliv v jazyce hry
  return moje.find(v => /google|online|natural/i.test(v.name)) || moje[0] || null;
}
const bezOzdob = s => s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '').replace(/[«»“”„"]/g, '').replace(/\s+/g, ' ').trim();

/** Řekne text. prerusit = utnout, co se zrovna říká (otázka v běhu); jinak se věty řadí za sebe (bubliny ve scéně). */
export function mluv(text, prerusit = false) {
  if (!lze || !ulozene.zvuk || !text) return;
  const hlas = vyberHlas(); if (!hlas) return;
  const cist = bezOzdob(text); if (!cist) return;
  try {
    if (prerusit) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(cist);
    u.voice = hlas; u.lang = hlas.lang; u.rate = 0.95; u.pitch = 1.1;
    speechSynthesis.speak(u);
  } catch {}
}
export function ztlum() { if (lze) try { speechSynthesis.cancel(); } catch {} }
