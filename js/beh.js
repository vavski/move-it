// Režim BĚH: tři dráhy, uhýbání, skok, dřep, sbírání. Ovládání kamerou nebo klávesnicí.
import { THREE, nahoda, vyber, toon, svit, obrys, stin, vytvorNebe, svetla, castice, novaKamera, SFX, gradient } from './zaklad.js';
import { BEZCI } from './postavy.js';
import { t, tn } from './i18n.js';
import { hrajAnimaci } from './bezci.js';
import { nactiPrirodu, kus } from './priroda.js';

export const SVETY = [
  { jmeno: 'ŠUMAVA', nahore: '#3f9cff', dole: '#cdeeff', zem: '#78c850', cesta: '#d9b37c', okraj: '#a87b4f', cara: '#fff3d0', nizky: '#8a5a2b', vysoky: '#ff4d5e', bedna: '#c98a4b', hory: '#5f8f6a', mlha: '#cdeeff', vzor: 'hlina' },
  { jmeno: 'SAHARA', nahore: '#ff9e3d', dole: '#ffe3a8', zem: '#f0c26a', cesta: '#e3ab62', okraj: '#b97f3c', cara: '#fff0c8', nizky: '#a8763f', vysoky: '#2fb7a6', bedna: '#d69a52', hory: '#d99a55', mlha: '#ffe3a8', vzor: 'pisek' },
  { jmeno: 'ALPY', nahore: '#6fb6ff', dole: '#eef7ff', zem: '#f5f9ff', cesta: '#a9d1ef', okraj: '#7fb0d6', cara: '#ffffff', nizky: '#7fc8ff', vysoky: '#ff6b3d', bedna: '#9ab7d6', hory: '#9fb8d6', mlha: '#eef7ff', vzor: 'snih', snih: true },
  { jmeno: 'SOPKA', nahore: '#4a1530', dole: '#ff8a4a', zem: '#4a3a3a', cesta: '#6e5550', okraj: '#2e2222', cara: '#ffb000', nizky: '#2e2222', vysoky: '#ffd23f', bedna: '#7a5a50', hory: '#3a2a2a', mlha: '#c25a3a', vzor: 'lava', tmavy: true },
  { jmeno: 'MĚSÍC', nahore: '#0b0a24', dole: '#3a2f6e', zem: '#5e5c74', cesta: '#7c7a93', okraj: '#4a4860', cara: '#c9b8ff', nizky: '#9aa0b8', vysoky: '#ff3dd2', bedna: '#6c7aa0', hory: '#3d3b55', mlha: '#3a2f6e', vzor: 'panely', tmavy: true },
  { jmeno: 'NOC', nahore: '#050818', dole: '#1a2550', zem: '#2a3a3a', cesta: '#55556a', okraj: '#2a2a38', cara: '#ffe680', nizky: '#a07a4a', vysoky: '#ff4d5e', bedna: '#b0884f', hory: '#141a30', mlha: '#0d1430', vzor: 'asfalt', tmavy: true },
  // nové světy (21. 11.): Les a Šumava už nevypadají stejně, Ledovec má vlastní led
  { jmeno: 'LES', nahore: '#5aa0b8', dole: '#e2f4d0', zem: '#4c8a3c', cesta: '#9a7650', okraj: '#5e4229', cara: '#e8d6a0', nizky: '#7a4a25', vysoky: '#ff9b2f', bedna: '#9a6a3a', hory: '#2f5a3a', mlha: '#cfe8c0', vzor: 'listi' },
  { jmeno: 'LEDOVEC', nahore: '#5fb4ff', dole: '#effaff', zem: '#e4f4ff', cesta: '#bfe6ff', okraj: '#8fc4e8', cara: '#ffffff', nizky: '#9fe0ff', vysoky: '#3d8bff', bedna: '#b8e4ff', hory: '#a9c8ea', mlha: '#e8f6ff', vzor: 'led', snih: true },
  // 9. 12. geografie: každé místo má vlastní svět a v pozadí svou známou stavbu (postavKulisy)
  { jmeno: 'HAVAJ', nahore: '#2fb8ff', dole: '#d8fbff', zem: '#f3dfa6', cesta: '#ead39a', okraj: '#c9a86a', cara: '#ffffff', nizky: '#8a5a2b', vysoky: '#ff6fa8', bedna: '#c9905a', hory: '#7fc9a0', mlha: '#d8fbff', vzor: 'pisek', horyV: [20, 50] },
  { jmeno: 'AUSTRÁLIE', nahore: '#4fa8ff', dole: '#ffd9a8', zem: '#d9733a', cesta: '#c8622f', okraj: '#8a3f1c', cara: '#ffe6c0', nizky: '#7a3a1a', vysoky: '#2fb7a6', bedna: '#b8683a', hory: '#e0a070', mlha: '#ffd0a0', vzor: 'pisek', horyV: [12, 34] },
  { jmeno: 'ČÍNA', nahore: '#ff9a6a', dole: '#ffe6c8', zem: '#6aa84f', cesta: '#b8a080', okraj: '#7a5a40', cara: '#ffe680', nizky: '#7a4a25', vysoky: '#e23b3b', bedna: '#a8743f', hory: '#7aa88a', mlha: '#ffdcc4', vzor: 'hlina', horyV: [50, 120] },
  { jmeno: 'INDIE', nahore: '#5fc0ff', dole: '#fff1d0', zem: '#8fc85a', cesta: '#e0b070', okraj: '#a86a3a', cara: '#ffffff', nizky: '#8a5a2b', vysoky: '#ff7a3d', bedna: '#d08a4a', hory: '#9fc08a', mlha: '#fff1d0', vzor: 'hlina', horyV: [20, 50] },
  { jmeno: 'EGYPT', nahore: '#58b4ff', dole: '#fff0c0', zem: '#f2cf7a', cesta: '#e8b860', okraj: '#b98a3c', cara: '#fff0c8', nizky: '#a8763f', vysoky: '#2f8fe0', bedna: '#d6a052', hory: '#f0c87a', mlha: '#fff0c0', vzor: 'pisek', horyV: [10, 26] },
  { jmeno: 'AMAZONIE', nahore: '#4aa88a', dole: '#d8f5c8', zem: '#2f7a3a', cesta: '#8a6a40', okraj: '#4a3420', cara: '#e8d6a0', nizky: '#6a3a1a', vysoky: '#ffcc2f', bedna: '#8a5a2a', hory: '#1f5a3a', mlha: '#bfe8b0', vzor: 'hlina' },
  // 9. 12. odpoledne: Japonsko (6. level zdarma) a kapitola 3 „Velké finále“ (Antarktida, Paříž, Island, New York)
  { jmeno: 'JAPONSKO', nahore: '#7fc4ff', dole: '#ffe8f0', zem: '#7cc06a', cesta: '#c9b896', okraj: '#8a6a4a', cara: '#ffffff', nizky: '#8a5a2b', vysoky: '#e2362f', bedna: '#b07a4a', hory: '#8fb8a0', mlha: '#ffe8f0', vzor: 'hlina', horyV: [18, 44] },
  { jmeno: 'ANTARKTIDA', nahore: '#3f9cf0', dole: '#dff1ff', zem: '#f8fcff', cesta: '#cfe9fb', okraj: '#9cc8e6', cara: '#ffffff', nizky: '#9fe0ff', vysoky: '#ff6b3d', bedna: '#b8e4ff', hory: '#cfe6f7', mlha: '#d6ecfb', vzor: 'led', snih: true, horyV: [14, 36] },
  { jmeno: 'PAŘÍŽ', nahore: '#8ac6ff', dole: '#fff2e0', zem: '#8fbf6a', cesta: '#b9b2a6', okraj: '#7d7468', cara: '#ffffff', nizky: '#6a4a35', vysoky: '#3d6bff', bedna: '#c9a27a', hory: '#b8c8b0', mlha: '#fff2e0', vzor: 'dlazba', horyV: [8, 20] },
  { jmeno: 'ISLAND', nahore: '#081830', dole: '#1f5a6a', zem: '#3f5a3a', cesta: '#34343a', okraj: '#1a1a1e', cara: '#9fffd0', nizky: '#3a3a40', vysoky: '#3dffb0', bedna: '#5a5a62', hory: '#24343a', mlha: '#173f4f', vzor: 'asfalt', tmavy: true, horyV: [30, 70] },
  { jmeno: 'NEW YORK', nahore: '#ff9a5a', dole: '#ffe0b8', zem: '#6a9a5a', cesta: '#55555f', okraj: '#3a3a44', cara: '#ffd23f', nizky: '#7a5a3a', vysoky: '#ffd23f', bedna: '#c97a3a', hory: '#8a8aa0', mlha: '#ffd8b0', vzor: 'asfalt', horyV: [8, 18] },
];
// Každý level přidá jednu novinku: nejdřív jen uhýbání, pak skok, dřep, nízká gravitace, jezdící bedny, tma, dvojité řady.
// typy = jaké řady překážek se losují, hustota < 1 = řady blíž u sebe, navod = pohyb, který se v levelu naučí s panáčkem.
const T_VSE = ['blok1', 'blok1', 'blok2', 'nizkyVse', 'nizkyVse', 'vysokyVse', 'vysokyVse', 'nizky1', 'vysoky1', 'mince', 'mix'];
const ZB = { hustota: 1, gravitace: 31, jezdi: 0, dvojita: 0, tma: 0, navod: [], lehke: ['mince', 'blok1'] };
// bez 'mix' (dvě různé překážky v jedné řadě) — to byl ve 4. levelu největší zabiják
const T_STREDNI = ['blok1', 'blok1', 'blok2', 'nizkyVse', 'nizkyVse', 'vysokyVse', 'vysokyVse', 'nizky1', 'vysoky1', 'mince', 'mince'];
// Brána se zvířaty (9. 12.): v půlce levelu tři cedule nad drahami, dítě vběhne pod zvíře, které na tom místě žije.
// navnady = zvířata, která tam opravdu nežijí (pozor: velbloud žije i v Číně, krokodýl i v Indii, kozorožec i v Egyptě…).
const BRANA_ZVIRAT = false;   // vypnuto rozhodnutím Vasiliho 9. 12. — vzdělávání jinak
const KVIZ = {
  Kanada: ['los', ['velbloud', 'klokan', 'panda', 'tukan', 'slon']],
  Alpy: ['kozorozec', ['velbloud', 'klokan', 'tukan', 'krokodyl', 'slon']],
  Sahara: ['velbloud', ['los', 'panda', 'tukan', 'kozorozec', 'zelva']],
  Havaj: ['zelva', ['los', 'velbloud', 'panda', 'kozorozec', 'klokan']],
  'Měsíc': ['raketa', ['los', 'slon', 'panda', 'klokan', 'tukan']],
  'Austrálie': ['klokan', ['los', 'panda', 'kozorozec', 'tukan', 'slon']],
  'Čína': ['panda', ['klokan', 'los', 'tukan']],
  Indie: ['slon', ['los', 'klokan', 'tukan']],
  Egypt: ['krokodyl', ['los', 'panda', 'klokan', 'tukan']],
  Amazonie: ['tukan', ['los', 'panda', 'klokan', 'velbloud', 'kozorozec']],
};
const michej = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const LEVELY = [
  // 1. level hned naučí všechny čtyři pohyby (doleva/doprava, skok, dřep), ale pomalu a s velkými mezerami
  { ...ZB, jmeno: 'Kanada', svet: 0, cil: 300, rychlost: [9, 11], typy: ['mince', 'blok1', 'blok1', 'blok2', 'nizkyVse', 'nizky1', 'vysokyVse', 'vysoky1'], hustota: 1.25, navod: ['krok', 'skok', 'drep'] },
  // 8. 12.: 2. a 3. level si prohodily krajinu (trasa kolem světa jde Kanada → Alpy → Sahara), obtížnost zůstala podle pořadí
  { ...ZB, jmeno: 'Alpy', svet: 2, cil: 380, rychlost: [10, 12.5], hustota: 1.1, typy: ['mince', 'blok1', 'blok2', 'nizkyVse', 'nizky1', 'vysokyVse', 'vysoky1'] },
  { ...ZB, jmeno: 'Sahara', svet: 1, cil: 450, rychlost: [10, 13], hustota: 1.05, typy: ['mince', 'blok1', 'blok2', 'nizkyVse', 'nizky1', 'vysokyVse', 'vysokyVse', 'vysoky1', 'mix'] },
  // 7. 12. zlehčeno podle statistik (4. 12.: ve 4. levelu 5 výher / 16 proher — skok obtížnosti oproti Alpám byl moc velký):
  // kratší trať, pomalejší, víc místa mezi řadami a bez řad „mix“. Dřív: Havaj 550 m [11, 14] T_VSE, Měsíc 600 m [11, 14.5] T_VSE.
  // 9. 12. odpoledne: zdarma je 6 levelů (kapitola 1). Každý přidá jednu novinku:
  // Kanada pohyby → Alpy sníh → Sahara dvě překážky v řadě → Japonsko jezdící bedna → Havaj dvě řady za sebou → Měsíc nízká gravitace.
  { ...ZB, jmeno: 'Japonsko', svet: 14, cil: 440, rychlost: [10, 12.5], hustota: 1.15, typy: [...T_STREDNI, 'jezdi'] },
  { ...ZB, jmeno: 'Havaj', svet: 8, cil: 470, rychlost: [10, 13], hustota: 1.1, typy: T_STREDNI, dvojita: 0.12 },
  { ...ZB, jmeno: 'Měsíc', svet: 4, cil: 520, rychlost: [10.5, 13.5], hustota: 1.05, typy: T_STREDNI, gravitace: 16 },
  // 9. 12. kapitola 2 „Závod domů“ — místo starých levelů Les/Noc/Bouře/Ledovec/Finále (byly moc rychlé, 14–19 m/s).
  // Obtížnost jen o kousek nad Měsícem a roste pomalu; novinka je bedna, která jezdí mezi drahami.
  { ...ZB, jmeno: 'Austrálie', svet: 9, cil: 520, rychlost: [10.5, 13.5], hustota: 1.05, typy: T_STREDNI },
  { ...ZB, jmeno: 'Čína', svet: 10, cil: 550, rychlost: [10.5, 14], hustota: 1.05, typy: [...T_STREDNI, 'jezdi'] },
  { ...ZB, jmeno: 'Indie', svet: 11, cil: 570, rychlost: [11, 14], hustota: 1.0, typy: [...T_STREDNI, 'jezdi'] },
  { ...ZB, jmeno: 'Egypt', svet: 12, cil: 600, rychlost: [11, 14.5], hustota: 1.0, typy: [...T_STREDNI, 'jezdi'] },
  { ...ZB, jmeno: 'Amazonie', svet: 13, cil: 640, rychlost: [11, 14.5], hustota: 1.0, typy: [...T_STREDNI, 'jezdi', 'jezdi'] },
  // kapitola 3 „Velké finále“ (placená): přes led a velká města zpátky do cíle v New Yorku
  { ...ZB, jmeno: 'Antarktida', svet: 15, cil: 640, rychlost: [11, 14.5], hustota: 1.0, typy: [...T_STREDNI, 'jezdi'], dvojita: 0.12 },
  { ...ZB, jmeno: 'Paříž', svet: 16, cil: 660, rychlost: [11, 15], hustota: 1.0, typy: [...T_STREDNI, 'jezdi', 'jezdi'], dvojita: 0.15 },
  { ...ZB, jmeno: 'Island', svet: 17, cil: 680, rychlost: [11, 15], hustota: 1.0, typy: [...T_STREDNI, 'jezdi', 'jezdi'], dvojita: 0.15 },
  { ...ZB, jmeno: 'New York', svet: 18, cil: 720, rychlost: [11.5, 15], hustota: 0.95, typy: [...T_STREDNI, 'jezdi', 'jezdi', 'mix'], dvojita: 0.2 },
];
export const NEKONECNY = { ...ZB, typy: T_VSE, jmeno: 'Nekonečný běh', svet: 0, cil: Infinity, rychlost: [10, 18], nekonecny: true };
// Obtížnost nekonečného běhu (27. 11.): čím dál běžíš, tím je rychlejší, překážky hustší a častěji dvě řady za sebou.
// start/max = rychlost na začátku a nejvyšší, rampa = o kolik se zrychlí za metr, hustota → hustotaMin (menší = řady blíž),
// dvojMax = nejvyšší šance na dvojitou řadu (roste s ujetými metry), typy = jaké řady se losují.
export const OBTIZNOSTI = {
  // 9. 12.: přitvrzuje jen lehce (Vasilii) — dřív lehký 8→14 m/s, střední 10→18, těžký 12→22 a rychleji
  lehky: { start: 8, max: 12, rampa: 0.0025, hustota: 1.3, hustotaMin: 1.15, dvojMax: 0, typy: ['mince', 'mince', 'blok1', 'blok1', 'nizky1', 'vysoky1', 'nizkyVse', 'vysokyVse'] },
  stredni: { start: 10, max: 15, rampa: 0.004, hustota: 1.1, hustotaMin: 0.95, dvojMax: 0.15, typy: T_VSE },
  tezky: { start: 11, max: 18, rampa: 0.006, hustota: 1.0, hustotaMin: 0.85, dvojMax: 0.3, typy: [...T_VSE, 'jezdi', 'jezdi', 'mix'] },
};
export const KROKU_NA_METR = 1.4;   // děti při běhu udělají zhruba 1,4 kroku na metr
const DRAHY = [-2.3, 0, 2.3];

export function vytvorBeh(ctx) {
  const scene = new THREE.Scene();
  // modely přírody se načtou na pozadí; jakmile jsou, okolí se postaví znovu už z nich
  nactiPrirodu().then(() => { if (dekorace.length) vycistiDekorace(); });
  scene.fog = new THREE.Fog('#cdeeff', 45, 150);
  const camera = novaKamera(62);
  const KAM = new THREE.Vector3(0, 3.6, 6.6);
  const nebe = vytvorNebe(scene);
  const { hemi, slunce } = svetla(scene);
  const jiskry = castice(scene);

  // ---- povrch a cesta ----
  const zemMat = new THREE.MeshToonMaterial({ color: '#78c850' });
  const zem = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), zemMat);
  zem.rotation.x = -Math.PI / 2; zem.position.set(0, -0.02, -120); zem.receiveShadow = true; scene.add(zem);
  const platno = document.createElement('canvas'); platno.width = 256; platno.height = 512;
  const cestaTex = new THREE.CanvasTexture(platno);
  cestaTex.wrapS = cestaTex.wrapT = THREE.RepeatWrapping; cestaTex.repeat.set(1, 30); cestaTex.colorSpace = THREE.SRGBColorSpace;
  cestaTex.anisotropy = 8;
  const cesta = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 300), new THREE.MeshToonMaterial({ map: cestaTex }));
  cesta.rotation.x = -Math.PI / 2; cesta.position.set(0, 0, -120); cesta.receiveShadow = true; scene.add(cesta);
  // obrubníky
  const obrubaMat = new THREE.MeshToonMaterial({ color: '#a87b4f' });
  for (const sx of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 300), obrubaMat); o.position.set(sx * 3.85, 0.1, -120); o.receiveShadow = true; scene.add(o); }

  // vzdálené kulisy (hory, sopka, planeta) — nemění se během běhu
  const kulisy = new THREE.Group(); scene.add(kulisy);
  const hvezdy = (() => {
    const g = new THREE.BufferGeometry(), p = [];
    for (let i = 0; i < 700; i++) p.push(nahoda(-500, 500), nahoda(30, 300), nahoda(-600, -150));
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, fog: false, sizeAttenuation: false }));
    scene.add(m); return m;
  })();

  let svet = SVETY[0], svetIndex = 0;
  const cil = { nahore: new THREE.Color(), dole: new THREE.Color(), zem: new THREE.Color(), mlha: new THREE.Color() };
  function nakresliCestu() {
    const c = platno.getContext('2d'), R = Math.random;
    c.fillStyle = svet.cesta; c.fillRect(0, 0, 256, 512);
    const flek = (barva, n, w, h = w) => { c.fillStyle = barva; for (let i = 0; i < n; i++) c.fillRect(R() * 256, R() * 512, w * (0.5 + R()), h * (0.5 + R())); };
    switch (svet.vzor) {
      case 'hlina': flek('rgba(0,0,0,.07)', 260, 7); flek('rgba(255,255,255,.12)', 60, 5); break;            // udusaná hlína s kamínky
      case 'pisek': for (let y = 0; y < 512; y += 18) { c.fillStyle = 'rgba(160,100,40,.12)'; c.fillRect(0, y + R() * 6, 256, 4); } flek('rgba(255,255,255,.15)', 80, 3); break;   // písečné vlnky
      case 'snih': flek('rgba(255,255,255,.55)', 160, 10); flek('rgba(120,170,220,.18)', 50, 14, 4); break;   // ujetý sníh
      case 'lava': c.strokeStyle = '#ff7a1a'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { c.beginPath(); let x = R() * 256, y = R() * 512; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += R() * 40 - 20; y += R() * 40 - 10; c.lineTo(x, y); } c.stroke(); } flek('rgba(0,0,0,.15)', 120, 9); break;   // čedič s rozžhavenými prasklinami
      case 'panely': c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let y = 0; y < 512; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); } flek('rgba(255,255,255,.18)', 40, 6); break;   // kovové panely
      case 'dlazba': c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2; for (let y = 0; y < 512; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); for (let x = (y / 16) % 2 ? 8 : 0; x < 256; x += 16) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } flek('rgba(255,255,255,.08)', 80, 5); break;   // pařížská dlažba
      case 'asfalt': flek('rgba(255,255,255,.06)', 400, 3); flek('rgba(0,0,0,.12)', 120, 6); break;
      case 'listi': flek('rgba(0,0,0,.08)', 200, 7); for (const b of ['#e0892c', '#c9561e', '#e8c03a', '#7aa83a']) flek(b, 22, 7, 5); break;   // cestička s listím
      case 'led': c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { c.beginPath(); const x = R() * 256, y = R() * 512; c.moveTo(x, y); c.lineTo(x + R() * 60 - 30, y + R() * 60 - 30); c.stroke(); } flek('rgba(255,255,255,.35)', 40, 18, 6); break;   // led s odlesky a prasklinkami
      default: flek('rgba(0,0,0,.07)', 300, 7);
    }
    c.fillStyle = svet.okraj; c.fillRect(0, 0, 16, 512); c.fillRect(240, 0, 16, 512);
    c.fillStyle = svet.cara;
    for (const x of [256 / 3, 512 / 3]) for (let y = 0; y < 512; y += 128) c.fillRect(x - 4, y + 20, 8, 70);
    cestaTex.needsUpdate = true;
  }
  function postavKulisy() {
    kulisy.clear();
    const m = toon(svet.hory, { fog: false });
    for (let i = 0; i < 16; i++) {
      const x = (i - 7.5) * 60 + nahoda(-20, 20);
      if (Math.abs(x) < 25) continue;
      const v = nahoda(...(svet.horyV || [40, 110]));   // horyV = nízké kopce, ať je vidět stavba v pozadí
      const h = new THREE.Mesh(new THREE.ConeGeometry(nahoda(35, 60), v, 6), m);
      h.position.set(x, v / 2 - 5, nahoda(-330, -270)); h.rotation.y = Math.random() * 3; kulisy.add(h);
      if (svet.snih || (svetIndex === 0 && v > 90)) { const s = new THREE.Mesh(new THREE.ConeGeometry(v * 0.18, v * 0.3, 6), toon('#ffffff', { fog: false })); s.position.set(x, v - 5 - v * 0.15, h.position.z); kulisy.add(s); }
    }
    if (svetIndex === 3) {
      const sopka = new THREE.Mesh(new THREE.CylinderGeometry(30, 110, 150, 8), toon('#2a1c1c', { fog: false })); sopka.position.set(-40, 70, -360); kulisy.add(sopka);
      const lava = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff6a00', fog: false })); lava.position.set(-40, 146, -360); kulisy.add(lava);
    }
    if (svetIndex === 4) {
      const planeta = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), toon('#6d8bff', { fog: false })); planeta.position.set(120, 140, -420); kulisy.add(planeta);
      const prstenec = new THREE.Mesh(new THREE.TorusGeometry(95, 5, 4, 40), toon('#c9b8ff', { fog: false })); prstenec.position.copy(planeta.position); prstenec.rotation.x = 1.2; kulisy.add(prstenec);
    }
    pamatky();
    hvezdy.visible = !!svet.tmavy;
  }
  // známá stavba / místo daleko v pozadí (9. 12.): podle ní dítě pozná, kde běží
  function pamatky() {
    const T = (b, o = {}) => toon(b, { fog: false, ...o }), Z = -240;   // před horami z postavKulisy (ty jsou -330…-270)
    const pridejK = (m, x, y, z = Z) => { m.position.set(x, y, z); kulisy.add(m); return m; };
    switch (svetIndex) {
      case 8: {   // Havaj: zelená sopka s obláčkem kouře, ne černá
        pridejK(new THREE.Mesh(new THREE.CylinderGeometry(18, 90, 80, 9), T('#4f9a4f')), -110, 35);
        pridejK(new THREE.Mesh(new THREE.CylinderGeometry(16, 19, 5, 9), T('#7a5a3a')), -110, 76);
        for (let i = 0; i < 4; i++) pridejK(new THREE.Mesh(new THREE.SphereGeometry(9 + i * 3, 10, 8), T('#ffffff')), -110 + i * 11, 88 + i * 11);
        break;
      }
      case 9: {   // Austrálie: Uluru, velká červená skála
        const u = pridejK(new THREE.Mesh(new THREE.SphereGeometry(60, 18, 10), T('#c8401a')), 50, 0); u.scale.set(2.0, 0.75, 0.8);
        break;
      }
      case 10: {   // Čína: Velká čínská zeď přes kopce, s věžemi
        // zelený hřbet kopců a na něm světlá zeď se zuby a věžemi
        const m = T('#e2cf9a'), v = T('#c9ad74'), kopec = T('#4f8a5a');
        for (let i = 0; i < 32; i++) {
          const x = -310 + i * 20, y = 22 + Math.sin(i * 0.5) * 16 + Math.sin(i * 0.19) * 10, z = Z - 20;
          pridejK(new THREE.Mesh(new THREE.BoxGeometry(21, y, 30), kopec), x, y / 2 - 3, z);
          pridejK(new THREE.Mesh(new THREE.BoxGeometry(21, 7, 6), m), x, y, z + 6);
          for (const dx of [-7, 0, 7]) pridejK(new THREE.Mesh(new THREE.BoxGeometry(3.5, 3, 6), m), x + dx, y + 5, z + 6);
          if (i % 5 === 2) pridejK(new THREE.Mesh(new THREE.BoxGeometry(11, 14, 11), v), x, y + 5, z + 6);
        }
        break;
      }
      case 11: {   // Indie: Tádž Mahal
        const b = T('#fbf6ee'), x = 40;
        pridejK(new THREE.Mesh(new THREE.BoxGeometry(80, 6, 60), b), x, 3);
        pridejK(new THREE.Mesh(new THREE.BoxGeometry(52, 36, 40), b), x, 24);
        pridejK(new THREE.Mesh(new THREE.SphereGeometry(19, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), b), x, 42);
        pridejK(new THREE.Mesh(new THREE.ConeGeometry(3, 12, 8), T('#e8c35a')), x, 66);
        for (const dx of [-36, 36]) {
          pridejK(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 56, 10), b), x + dx, 30, Z + 22);
          pridejK(new THREE.Mesh(new THREE.SphereGeometry(4, 10, 8), b), x + dx, 60, Z + 22);
        }
        break;
      }
      case 12: {   // Egypt: tři pyramidy
        const m = T('#e8bf6a');
        [[-30, 70], [60, 95], [140, 55]].forEach(([x, v]) => { const p = pridejK(new THREE.Mesh(new THREE.ConeGeometry(v * 0.8, v, 4), m), x, v / 2 - 4); p.rotation.y = Math.PI / 4; });
        break;
      }
      case 13: {   // Amazonie: obří stromy pralesa
        for (let i = 0; i < 9; i++) {
          const x = -240 + i * 60 + nahoda(-15, 15), v = nahoda(60, 100);
          pridejK(new THREE.Mesh(new THREE.CylinderGeometry(3, 5, v, 6), T('#5a3a22')), x, v / 2 - 5, Z + 20);
          pridejK(new THREE.Mesh(new THREE.SphereGeometry(nahoda(22, 32), 9, 7), T(vyber(['#2f7a3a', '#3f8f3f', '#1f6a34']))), x, v, Z + 20);
        }
        break;
      }
      case 14: {   // Japonsko: hora Fudži se sněhovou čepicí, červená brána torii a pagoda
        pridejK(new THREE.Mesh(new THREE.ConeGeometry(80, 95, 18), T('#6f8fb8')), 30, 40, Z - 40);
        pridejK(new THREE.Mesh(new THREE.ConeGeometry(25.5, 30, 18), T('#ffffff')), 30, 72.6, Z - 39);
        const cer = T('#e2362f'), x = -70, z = Z + 60;
        for (const dx of [-11, 11]) pridejK(new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 26, 10), cer), x + dx, 13, z);
        pridejK(new THREE.Mesh(new THREE.BoxGeometry(34, 2.6, 3), cer), x, 26, z);
        pridejK(new THREE.Mesh(new THREE.BoxGeometry(28, 1.6, 2), cer), x, 21, z);
        const px = -150, dr = T('#c9453a'), st = T('#3a3a44');
        for (let k = 0; k < 4; k++) {
          const w = 16 - k * 3, y = 4 + k * 10;
          pridejK(new THREE.Mesh(new THREE.BoxGeometry(w, 7, w), dr), px, y, Z + 20);
          const r = pridejK(new THREE.Mesh(new THREE.ConeGeometry(w * 0.95, 4, 4), st), px, y + 5, Z + 20); r.rotation.y = Math.PI / 4;
        }
        break;
      }
      case 15: {   // Antarktida: ledové hory, plovoucí kry a malá červená výzkumná stanice
        const led = [T('#ffffff'), T('#a8dcfa'), T('#7fc4f0')];
        for (let i = 0; i < 7; i++) { const v = nahoda(30, 70), k = pridejK(new THREE.Mesh(new THREE.CylinderGeometry(nahoda(10, 20), nahoda(25, 40), v, 5), led[i % 3]), -260 + i * 85 + nahoda(-15, 15), v / 2 - 3); k.rotation.y = Math.random() * 3; }
        const sx = -45, sz = Z + 100;   // výzkumná stanice: červené domky a anténa
        for (const [dx, w] of [[0, 18], [22, 12]]) { pridejK(new THREE.Mesh(new THREE.BoxGeometry(w, 8, 10), T('#e23b3b')), sx + dx, 4, sz); pridejK(new THREE.Mesh(new THREE.BoxGeometry(w + 1, 1.2, 11), T('#f4f4f8')), sx + dx, 8.6, sz); }
        pridejK(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 20, 6), T('#4a4a58')), sx - 12, 10, sz);
        pridejK(new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), T('#ff3b2f')), sx - 12, 20.5, sz);
        break;
      }
      case 16: {   // Paříž: Eiffelova věž a řada domů se šedými střechami
        const z = T('#8a6a4a', { side: THREE.DoubleSide }), x = 0;
        const noha = (rt, rb, h, y) => { const m = pridejK(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 4, 1, true), z), x, y); m.rotation.y = Math.PI / 4; };
        noha(14, 30, 34, 17); pridejK(new THREE.Mesh(new THREE.BoxGeometry(30, 3, 30), z), x, 35);
        noha(7, 14, 40, 55); pridejK(new THREE.Mesh(new THREE.BoxGeometry(16, 2.5, 16), z), x, 76);
        noha(1.5, 7, 52, 102); pridejK(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1, 12, 6), z), x, 134);
        const dum = T('#f3e6cc'), str = T('#7c8796');
        for (let i = 0; i < 12; i++) {
          const dx = -300 + i * 50; if (Math.abs(dx - x) < 40) continue;
          const v = nahoda(18, 26);
          pridejK(new THREE.Mesh(new THREE.BoxGeometry(44, v, 20), dum), dx, v / 2, Z + 50);
          pridejK(new THREE.Mesh(new THREE.BoxGeometry(44, 7, 17), str), dx, v + 3, Z + 50);
        }
        break;
      }
      case 17: {   // Island: gejzír, tmavé hory a polární záře
        const pas = new THREE.MeshBasicMaterial({ color: '#3dffb0', transparent: true, opacity: 0.32, side: THREE.DoubleSide, fog: false, depthWrite: false });
        for (let i = 0; i < 3; i++) { const z = pridejK(new THREE.Mesh(new THREE.PlaneGeometry(460, 30 - i * 7, 24, 1), pas), -40 + i * 60, 78 + i * 14, Z - 60 - i * 20); z.rotation.z = 0.12 - i * 0.1; const g = z.geometry.attributes.position; for (let k = 0; k < g.count; k++) g.setY(k, g.getY(k) + Math.sin(g.getX(k) * 0.02 + i) * 14); g.needsUpdate = true; }
        const pa = T('#ffffff', { transparent: true, opacity: 0.85 }), gx = -90, gz = Z + 70;
        pridejK(new THREE.Mesh(new THREE.CylinderGeometry(2, 4, 26, 10), pa), gx, 13, gz);
        for (let i = 0; i < 4; i++) pridejK(new THREE.Mesh(new THREE.SphereGeometry(5 + i * 2, 10, 8), pa), gx + nahoda(-4, 4), 27 + i * 4.5, gz);
        pridejK(new THREE.Mesh(new THREE.CylinderGeometry(12, 14, 2, 14), T('#5ab8d8')), gx, 1, gz);
        break;
      }
      case 18: {   // New York: mrakodrapy a Socha svobody
        const barvy = ['#6a7a96', '#8a96b0', '#52607a', '#a0a8bc', '#7a6a8a'];
        for (let i = 0; i < 22; i++) {
          const x = -320 + i * 30 + nahoda(-6, 6), v = nahoda(40, 110), s = nahoda(16, 26);
          pridejK(new THREE.Mesh(new THREE.BoxGeometry(s, v, s), T(vyber(barvy))), x, v / 2 - 3, Z - 10 + nahoda(-15, 15));
        }
        pridejK(new THREE.Mesh(new THREE.BoxGeometry(20, 140, 20), T('#b8bccc')), 120, 67, Z - 20);   // Empire State
        pridejK(new THREE.Mesh(new THREE.BoxGeometry(12, 20, 12), T('#b8bccc')), 120, 147, Z - 20);
        pridejK(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.5, 22, 6), T('#b8bccc')), 120, 168, Z - 20);
        const zel = T('#5fb8a0'), sx = -110, sz = Z + 80;
        pridejK(new THREE.Mesh(new THREE.BoxGeometry(14, 16, 14), T('#c9b896')), sx, 8, sz);
        pridejK(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 5, 22, 10), zel), sx, 27, sz);
        pridejK(new THREE.Mesh(new THREE.SphereGeometry(3, 12, 10), zel), sx, 40.5, sz);
        for (let k = 0; k < 7; k++) { const c = pridejK(new THREE.Mesh(new THREE.ConeGeometry(0.7, 3, 5), zel), sx + Math.sin(k - 3) * 2.6, 43.5, sz); c.rotation.z = -(k - 3) * 0.3; }
        const ruka = pridejK(new THREE.Mesh(new THREE.CylinderGeometry(1, 1.2, 12, 8), zel), sx + 3.5, 41, sz); ruka.rotation.z = -0.25;
        pridejK(new THREE.Mesh(new THREE.ConeGeometry(1.8, 3, 8), T('#ffd23f')), sx + 5, 49, sz);
        break;
      }
    }
  }
  function prepniSvet(i, hned = false) {
    svetIndex = i % SVETY.length; svet = SVETY[svetIndex];
    cil.nahore.set(svet.nahore); cil.dole.set(svet.dole); cil.zem.set(svet.zem); cil.mlha.set(svet.mlha);
    nakresliCestu(); postavKulisy(); obrubaMat.color.set(svet.okraj);
    hemi.groundColor.set(svet.tmavy ? '#5a3a6a' : '#6a8a5a');
    hemi.intensity = svet.tmavy ? 0.95 : 1.25;
    if (hned) { nebe.nastav(svet.nahore, svet.dole); zemMat.color.copy(cil.zem); scene.fog.color.copy(cil.mlha); }
  }

  // ---- tvary překážek a sběru ----
  const G = {
    kmen: new THREE.CylinderGeometry(0.42, 0.42, 2.0, 12).rotateZ(Math.PI / 2),
    sloup: new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8),
    stit: new THREE.BoxGeometry(2.05, 1.2, 0.2),
    tyc: new THREE.BoxGeometry(2.05, 0.42, 0.3),
    tram: new THREE.CylinderGeometry(0.24, 0.24, 2.15, 10).rotateZ(Math.PI / 2),
    rampouch: new THREE.ConeGeometry(0.07, 0.36, 5).rotateX(Math.PI),
    bedna: new THREE.BoxGeometry(1.85, 1.95, 1.85),
    mince: new THREE.CylinderGeometry(0.36, 0.36, 0.12, 20).rotateX(Math.PI / 2),
    branaSloup: new THREE.BoxGeometry(0.5, 5, 0.5),
    branaTyc: new THREE.BoxGeometry(8.4, 1.0, 0.5),
  };
  // Mince se strukturou (22. 11.): vystouplý okraj, propadlá plocha a vyražené „M“ (Move It) se stínem,
  // ať je mince vidět jako opravdová i na světlé cestě. Okraj je soustružený profil, líc a rub mají obrázek.
  const minceDily = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(46, 40, 8, 64, 64, 64);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.55, '#ffc928'); g.addColorStop(1, '#e8901a');
    x.fillStyle = g; x.beginPath(); x.arc(64, 64, 64, 0, Math.PI * 2); x.fill();
    // vnitřní vyražený kroužek: tmavá linka a pod ní světlá (vypadá jako prohloubení)
    x.lineWidth = 5; x.strokeStyle = '#c96d10'; x.beginPath(); x.arc(64, 64, 49, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 3; x.strokeStyle = 'rgba(255,248,200,.9)'; x.beginPath(); x.arc(64, 66, 46, 0, Math.PI * 2); x.stroke();
    // „M“: stín dole vpravo, pak světlý obrys nahoře vlevo, pak samotné písmeno
    x.font = '900 64px "Arial Black", "Baloo 2", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#b8600c'; x.fillText('M', 68, 72);
    x.fillStyle = '#fff8d0'; x.fillText('M', 62, 65);
    x.fillStyle = '#f5a623'; x.fillText('M', 64, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const lic = new THREE.MeshToonMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.32, gradientMap: gradient });
    // okraj: profil (poloměr, výška) — tlustší val na kraji, plocha uvnitř trochu propadlá
    const pr = [[0, 0.045], [0.27, 0.045], [0.3, 0.07], [0.35, 0.075], [0.38, 0.05], [0.385, 0], [0.38, -0.05], [0.35, -0.075], [0.3, -0.07], [0.27, -0.045], [0, -0.045]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    const okrajGeo = new THREE.LatheGeometry(pr, 28).rotateX(Math.PI / 2);
    const okraj = new THREE.MeshToonMaterial({ color: '#f0a020', emissive: '#ff9a00', emissiveIntensity: 0.22, gradientMap: gradient });
    const licGeo = new THREE.CircleGeometry(0.3, 28);
    return { lic, okraj, okrajGeo, licGeo };
  })();
  function novaMince() {
    const m = new THREE.Group();
    m.add(new THREE.Mesh(minceDily.okrajGeo, minceDily.okraj));
    const a = new THREE.Mesh(minceDily.licGeo, minceDily.lic); a.position.z = 0.047; m.add(a);
    const b = new THREE.Mesh(minceDily.licGeo, minceDily.lic); b.position.z = -0.047; b.rotation.y = Math.PI; m.add(b);
    return m;
  }
  const hvezdaGeo = (() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.22 : 0.52, a = i / 10 * Math.PI * 2 + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false }); g.center(); return g;
  })();
  const bednaTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 10; x.strokeRect(5, 5, 118, 118);
    x.lineWidth = 8; x.beginPath(); x.moveTo(10, 10); x.lineTo(118, 118); x.stroke();
    x.lineWidth = 3; for (let y = 32; y < 128; y += 32) { x.beginPath(); x.moveTo(10, y); x.lineTo(118, y); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const bednaMat = {};
  // záře kolem mincí a hvězd, aby byly vidět i z dálky a na světlé cestě
  // (22. 11.) slabší než dřív — přepalovala; mince zlatá záře, hvězda růžovofialová, ať se nepletou
  const zareTex = (stred, okraj) => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, stred); g.addColorStop(0.35, okraj); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const zareMat = {
    mince: new THREE.SpriteMaterial({ map: zareTex('rgba(255,230,140,.55)', 'rgba(255,190,40,.25)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }),
    hvezda: new THREE.SpriteMaterial({ map: zareTex('rgba(255,170,240,.7)', 'rgba(200,80,255,.3)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }),
  };
  const zare = (velikost, druh = 'mince') => { const z = new THREE.Sprite(zareMat[druh]); z.scale.setScalar(velikost); z.userData.bezObrysu = true; return z; };

  // ---- stav ----
  const hrac = { draha: 1, x: 0, y: 0, vy: 0, drep: false, drepKlavesa: 0, nesmrtelny: 0, srdce: 3, faze: 0 };
  let level = LEVELY[0], postava = null, rezim = 'klavesy';
  let rychlost = 0, vzdalenost = 0, mince = 0, casHry = 0, dalsiRada = 0, otres = 0, branaPostavena = false, konecHlasen = false, kviz = null;
  const texZvirat = {};
  const texZvirete = id => texZvirat[id] ||= new THREE.TextureLoader().load('mapa/zvire-' + id + '.webp', t => { t.colorSpace = THREE.SRGBColorSpace; });
  let obt = OBTIZNOSTI.stredni;
  const objekty = [], dekorace = [];
  let dalsiDekorace = 0;

  // ---- překážky podle světa ----
  // Tvar říká, co dělat: vysoká věc = uhni, nízká věc přes celou dráhu = skoč, tyč nahoře = dřepni.
  // Modely přírody (Kenney); dokud se nenačtou, jednoduché tvary z kódu.
  const RUDA = { dirt: '#b8562a', grass: '#d9733a', _defaultMat: '#a8482a', stone: '#c2502a', stoneDark: '#8a3a1c' };   // rudá země Austrálie
  const SAND = { dirt: '#d9a35a', grass: '#e8c07a', _defaultMat: '#c98f4f', stone: '#e0b070', stoneDark: '#b8803f' };
  const LAVA = { barvy: { dirt: '#2a1f1f', _defaultMat: '#3a2a2a' }, sviti: { grass: '#ff6a00' } };
  const MESIC = { barvy: { dirt: '#7c7a93', _defaultMat: '#5e5c74' }, sviti: { grass: '#c58bff' } };
  const LED = { stone: '#bfe6ff', _defaultMat: '#ffffff' };
  const SNIH = { stone: '#dfe9f5', _defaultMat: '#ffffff' };
  const CEDIC = { dirt: '#2a2a30', _defaultMat: '#3a3a42', stone: '#3a3a42', stoneDark: '#26262c', grass: '#4f6a3a' };   // černý čedič Islandu
  const ledMat = toon('#a9ddff'), snihMat = toon('#ffffff');
  const obal = m => { const g = new THREE.Group(); g.add(m); return g; };
  function bednaSveta() {
    const a = Math.random() < 0.5;
    switch (svetIndex) {
      case 0: return a ? kus('rock_tallA', { vyska: 1.95, sirka: 1.9 }) : kus('stump_oldTall', { vyska: 1.95, sirka: 1.6 });
      case 1: case 8: case 12: return kus('rock_tallB', { vyska: 1.95, sirka: 1.9, barvy: SAND });   // 9. 12.: kaktusy rostou v Americe, ne na Sahaře (vzdělávací hra)
      case 9: return kus('rock_tallB', { vyska: 1.95, sirka: 1.9, barvy: RUDA });
      case 10: case 11: return a ? null : kus('stump_oldTall', { vyska: 1.95, sirka: 1.7 });
      case 13: return a ? kus('stump_oldTall', { vyska: 1.95, sirka: 1.7, barvy: { woodBark: '#5a3a22' } }) : kus('mushroom_redTall', { vyska: 2.3, sirka: 1.8 });
      case 2: if (a) return kus('stone_tallA', { vyska: 1.95, sirka: 1.9, barvy: SNIH }); else { const g = snehulak(); g.scale.setScalar(1.05); return g; }
      case 3: return kus('rock_tallB', { vyska: 1.95, sirka: 1.9, ...LAVA });
      case 4: if (a) return kus('rock_tallA', { vyska: 1.95, sirka: 1.9, ...MESIC }); else { const g = krystal(); g.scale.setScalar(1.25); return g; }
      case 5: return a ? null : kus('tent_detailedClosed', { vyska: 1.7, sirka: 1.95 });   // null = klasická bedna
      case 6: return a ? kus('stump_oldTall', { vyska: 1.95, sirka: 1.7, barvy: { woodBark: '#6a4a2a' } }) : kus('mushroom_redTall', { vyska: 2.3, sirka: 1.8 });
      case 7: case 15: if (a) return kus('stone_tallA', { vyska: 1.95, sirka: 1.9, barvy: LED }); else { const m = new THREE.Mesh(G.bedna, ledMat); m.position.y = 0.97; return obal(m); }
      case 14: return a ? null : kus('stone_tallA', { vyska: 1.95, sirka: 1.9 });   // kamenná lucerna
      case 17: return kus('rock_tallB', { vyska: 1.95, sirka: 1.9, barvy: CEDIC });
    }
    return null;   // null = klasická bedna v barvě světa (Paříž, New York)
  }
  function nizkySveta() {
    switch (svetIndex) {
      case 0: case 5: case 6: case 10: case 11: case 13: case 14: return kus('log_large', { vyska: 0.84, sirka: 2.1 });
      case 17: return kus('rock_largeB', { vyska: 0.8, sirka: 2.1, barvy: CEDIC });
      case 1: case 8: case 12: return kus('stone_largeC', { vyska: 0.7, sirka: 2.1, barvy: SAND });
      case 9: return kus('stone_largeC', { vyska: 0.7, sirka: 2.1, barvy: RUDA });
      case 2: { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.2, 4, 10), snihMat); m.rotation.z = Math.PI / 2; m.position.y = 0.3; m.scale.y = 1.15; return obal(m); }   // sněhová závěj
      case 3: return kus('rock_largeB', { vyska: 0.8, sirka: 2.1, ...LAVA });
      case 4: return kus('rock_largeB', { vyska: 0.8, sirka: 2.1, ...MESIC });
      case 7: case 15: { const m = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 0.9), ledMat); m.position.y = 0.375; return obal(m); }   // ledová kra
    }
    return null;
  }
  // tyč na dřep: dřevěná v lese, ledová s rampouchy v horách, rozžhavená na sopce, neonová na Měsíci
  const STYL_TYCE = { 0: 'drevo', 6: 'drevo', 5: 'drevo', 2: 'led', 7: 'led', 3: 'lava', 4: 'neon', 1: 'pisek', 8: 'pisek', 9: 'pisek', 10: 'drevo', 11: 'drevo', 12: 'pisek', 13: 'drevo', 14: 'drevo', 15: 'led', 17: 'led' };
  // Nad tyčí je vysoký štít se šipkami dolů (22. 11.): dřív byla jen tyč a postava při skoku vypadala, že ji přeskočí.
  // Teď je z tvaru jasné, že jediná cesta je pod ní.
  const stitTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 150; const x = c.getContext('2d');
    x.fillStyle = '#2b2350'; x.fillRect(0, 0, 256, 150);
    x.fillStyle = '#ffd23f'; for (let i = -1; i < 12; i++) { x.beginPath(); x.moveTo(i * 26, 0); x.lineTo(i * 26 + 13, 0); x.lineTo(i * 26 - 2, 14); x.lineTo(i * 26 - 15, 14); x.fill(); }
    x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = '#ffd23f';
    for (const cx of [52, 128, 204]) for (const dy of [0, 34]) { x.beginPath(); x.moveTo(cx - 24, 46 + dy); x.lineTo(cx, 70 + dy); x.lineTo(cx + 24, 46 + dy); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const stitMat = new THREE.MeshToonMaterial({ map: stitTex, gradientMap: gradient, emissive: '#ffffff', emissiveMap: stitTex, emissiveIntensity: 0.25 });
  function vysokySveta() {
    const styl = STYL_TYCE[svetIndex] || 'klasik', m = new THREE.Group();
    const sloupBarva = { drevo: '#6a4325', led: '#ffffff', lava: '#2a1f1f', neon: '#c9b8ff', pisek: '#c98f4f' }[styl] || '#f4f4f4';
    for (const sx of [-1, 1]) { const s = new THREE.Mesh(G.sloup, toon(sloupBarva)); s.position.set(sx * 1.0, 1.6, 0); m.add(s); }
    const stit = new THREE.Mesh(G.stit, stitMat); stit.position.y = 2.5; m.add(stit);
    if (styl === 'drevo') {
      const t = new THREE.Mesh(G.tram, toon('#a8743f')); t.position.y = 1.66; m.add(t);
    } else {
      const barva = { led: '#3d8bff', lava: '#ff6a00', neon: '#ff3dd2', pisek: svet.vysoky }[styl] || svet.vysoky;
      const t = new THREE.Mesh(G.tyc, styl === 'lava' || styl === 'neon' ? svit(barva, 0.9) : toon(barva)); t.position.y = 1.66; m.add(t);
      if (styl === 'led') for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(G.rampouch, toon('#e6f6ff')); r.position.set(-0.9 + i * 0.3, 1.3, 0); r.scale.y = nahoda(0.7, 1.3); m.add(r); }
      if (styl === 'klasik' || styl === 'pisek') { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.43, 0.31), toon('#ffffff')); p.position.y = 1.66; m.add(p); }
    }
    return m;
  }

  function pridej(typ, draha, z, navic = null) {
    let m;
    if (typ === 'nizky') { m = nizkySveta(); if (!m) { m = new THREE.Mesh(G.kmen, toon(svet.nizky)); m.position.y = 0.42; } }
    else if (typ === 'vysoky') m = vysokySveta();
    else if (typ === 'bedna') {
      m = bednaSveta();
      if (!m) { m = new THREE.Mesh(G.bedna, bednaMat[svet.bedna] ??= new THREE.MeshToonMaterial({ map: bednaTex, color: svet.bedna })); m.position.y = 0.97; }
    } else if (typ === 'mince') { m = novaMince(); m.position.y = 0.85; m.scale.setScalar(1.35); m.add(zare(1.4)); }
    else if (typ === 'hvezda') { m = new THREE.Mesh(hvezdaGeo, svit('#ff5ad8', 0.4)); m.position.y = navic?.zem ? 0.85 : 2.75;   // hvězda buď nad překážkou (přeskočit), nebo dole na cestě (proběhnout), nikdy volně ve vzduchu (27. 11.)
      m.scale.setScalar(navic?.zem ? 0.85 : 1.25); m.add(zare(navic?.zem ? 1.8 : 2.6, 'hvezda')); }
    else if (typ === 'brana') {
      m = new THREE.Group();
      for (const sx of [-1, 1]) { const s = new THREE.Mesh(G.branaSloup, toon('#ffffff')); s.position.set(sx * 4.2, 2.5, 0); m.add(s); }
      const t = new THREE.Mesh(G.branaTyc, svit('#ff4d5e', 0.4)); t.position.y = 4.8; m.add(t);
      for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.52), toon(i % 2 ? '#111111' : '#ffffff')); f.position.set(-3.6 + i * 1.03, 4.8, 0.02); m.add(f); }
    }
    else if (typ === 'kviz') {
      // tři cedule nad drahami jako u dálnice; pod každou se dá proběhnout
      m = new THREE.Group(); navic.cedule = [];
      const tram = new THREE.Mesh(new THREE.BoxGeometry(DRAHY[2] - DRAHY[0] + 4.4, 0.25, 0.25), toon('#ffffff')); tram.position.y = 4.55; m.add(tram);
      for (const sx of [DRAHY[0] - 2.2, DRAHY[2] + 2.2]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 8), toon('#ffffff')); s.position.set(sx, 2.3, 0); m.add(s); }
      navic.volby.forEach((id, i) => {
        const c = new THREE.Group(); c.position.set(DRAHY[i], 3.35, 0);
        const deska = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 0.12), toon('#ffffff')); c.add(deska);
        const obr = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.85), new THREE.MeshBasicMaterial({ map: texZvirete(id), transparent: true, alphaTest: 0.1 })); obr.position.z = 0.07; c.add(obr);
        m.add(c); navic.cedule.push(c);
      });
    }
    if (typ !== 'mince' && typ !== 'hvezda' && typ !== 'kviz') { obrys(m, 1.04); stin(m); }
    m.position.x = typ === 'brana' || typ === 'kviz' ? 0 : DRAHY[draha]; m.position.z = z;
    scene.add(m);
    objekty.push({ mesh: m, typ, draha, z, hotovo: false, ...navic });
  }
  function rada(z, lehka = false, druha = false) {
    const typ = lehka ? vyber(level.lehke) : vyber(level.typy);
    if (!lehka && !druha && level.dvojita && Math.random() < level.dvojita) rada(z - 8, false, true);   // hned za ní další řada
    // Překážka míří hlavně do dráhy, kde hráč právě je (22. 11.): dřív se losovalo naslepo, a když bedna padla
    // do jiné dráhy, postava běžela rovně a dítě nemuselo nic dělat. Volná dráha je proto většinou jinde než hráč.
    const kde = hrac.draha, jinam = [0, 1, 2].filter(d => d !== kde), nahodna = Math.floor(Math.random() * 3);
    const volna = Math.random() < 0.75 ? vyber(jinam) : nahodna;
    const ostatni = [0, 1, 2].filter(d => d !== volna).sort((a, b) => (b === kde) - (a === kde));
    const vyzva = Math.random() < 0.75 ? kde : nahodna, vedle = [0, 1, 2].filter(d => d !== vyzva);
    const radaMinci = (d, n = 5) => { for (let i = 0; i < n; i++) pridej('mince', d, z - i * 2.2); };
    switch (typ) {
      case 'mince': radaMinci(volna, 6); if (Math.random() < 0.5) pridej('hvezda', vyber(ostatni), z - 6, { zem: true }); break;
      case 'blok1': pridej('bedna', ostatni[0], z); radaMinci(volna); break;
      case 'blok2': ostatni.forEach(d => pridej('bedna', d, z)); radaMinci(volna, 4); break;
      case 'nizkyVse': [0, 1, 2].forEach(d => pridej('nizky', d, z)); pridej('hvezda', 1, z); break;
      case 'vysokyVse': [0, 1, 2].forEach(d => pridej('vysoky', d, z)); radaMinci(volna, 3); break;
      case 'nizky1': pridej('nizky', vyzva, z); pridej('hvezda', vyzva, z); pridej('bedna', vyber(vedle), z - 1); break;
      case 'vysoky1': pridej('vysoky', vyzva, z); pridej('bedna', vedle[0], z); radaMinci(vedle[1], 4); break;
      case 'mix': pridej('nizky', ostatni[0], z); pridej('vysoky', ostatni[1], z); radaMinci(volna); break;
      case 'jezdi': { // bedna jezdí mezi dvěma drahami, třetí je volná
        const od = Math.random() < 0.5 ? 0 : 1;
        pridej('bedna', od, z, { jezdi: { od, do: od + 1, faze: Math.random() * 6 } });
        radaMinci(od === 0 ? 2 : 0, 4); break;
      }
    }
  }

  // ---- dekorace po stranách ----
  const M = n => toon(n);
  function strom(barva = '#3f9a3a', snih = false) {
    const g = new THREE.Group();
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.3, 6), M('#7a4a25')); k.position.y = 0.65; g.add(k);
    [[1.7, 1.45], [2.5, 1.15], [3.2, 0.8]].forEach(([y, r]) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, 1.45, 7), M(barva)); c.position.y = y; g.add(c);
      if (snih) { const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, 0.52, 7), M('#ffffff')); s.position.y = y + 0.5; g.add(s); }
    });
    return g;
  }
  function listnac() {
    const g = new THREE.Group();
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.6, 6), M('#7a4a25')); k.position.y = 0.8; g.add(k);
    const barva = vyber(['#4fb342', '#62c24c', '#3e9e3a']);
    [[0, 2.2, 0, 1.2], [0.6, 2.0, 0.2, 0.8], [-0.5, 2.5, -0.2, 0.85]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), M(barva)); s.position.set(x, y, z); g.add(s); });
    return g;
  }
  function kaktus() {
    const g = new THREE.Group(), z = M('#3f9e55');
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 2.6, 8), z); t.position.y = 1.3; g.add(t);
    for (const [sx, y] of [[-1, 1.2], [1, 1.7]]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.8, 7), z); r.position.set(sx * 0.6, y + 0.3, 0); g.add(r);
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 7), z); s.rotation.z = Math.PI / 2; s.position.set(sx * 0.4, y, 0); g.add(s);
    }
    return g;
  }
  function kamen(barva) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(nahoda(0.5, 1.3), 0), M(barva)); m.position.y = 0.3; m.rotation.set(Math.random(), Math.random(), 0); return m; }
  function snehulak() {
    const g = new THREE.Group(), b = M('#ffffff');
    [[0.55, 0.5], [0.4, 1.3], [0.28, 1.9]].forEach(([r, y]) => { const k = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), b); k.position.y = y; g.add(k); });
    const nos = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 6), M('#ff8a2f')); nos.rotation.x = Math.PI / 2; nos.position.set(0, 1.9, 0.3); g.add(nos);
    return g;
  }
  function lavovyKamen() {
    const g = new THREE.Group();
    g.add(kamen('#2a1f1f'));
    const z = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), svit('#ff5a00', 1)); z.position.set(0.3, 0.6, 0.2); g.add(z);
    return g;
  }
  function krystal() {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const k = new THREE.Mesh(new THREE.OctahedronGeometry(nahoda(0.4, 0.9), 0), svit(vyber(['#b06bff', '#4ff3ff', '#ff3dd2']), 0.7));
      k.scale.y = 2; k.position.set(nahoda(-0.6, 0.6), 0.8, nahoda(-0.6, 0.6)); k.rotation.y = Math.random() * 3; g.add(k);
    }
    return g;
  }
  function kvetiny() {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), M(vyber(['#ff6b9a', '#ffd23f', '#ffffff', '#b06bff']))); k.position.set(nahoda(-0.8, 0.8), 0.25, nahoda(-0.8, 0.8)); g.add(k); }
    return g;
  }
  // okolí trati: [funkce, váha]; kd = model přírody s náhodnou výškou. Bez načtených modelů staré tvary z kódu.
  const kd = (n, v, opt = {}) => () => kus(n, { vyska: v * nahoda(0.85, 1.2), ...opt });
  const taborak = () => { const g = kus('campfire_logs', { vyska: 0.35 }); if (!g) return null; const p = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 6), svit('#ffb000', 1)); p.position.y = 0.5; g.add(p); return g; };
  const ledKrystal = () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.OctahedronGeometry(nahoda(0.4, 0.9), 0), toon(vyber(['#bfe9ff', '#ffffff', '#8fd0ff']))); k.scale.y = 2; k.position.set(nahoda(-0.6, 0.6), 0.8, nahoda(-0.6, 0.6)); k.rotation.y = Math.random() * 3; g.add(k); } return g; };
  // bambus a lampion (Čína)
  const bambus = () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const v = nahoda(3.5, 6), k = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, v, 6), M('#7fbf4a')); k.position.set(nahoda(-0.5, 0.5), v / 2, nahoda(-0.5, 0.5)); g.add(k); const l = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 5), M('#5aa83a')); l.position.set(k.position.x, v, k.position.z); g.add(l); } return g; };
  const lampion = () => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), M('#5a3a22')); s.position.y = 1.3; g.add(s); const l = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), svit('#ff3b2f', 0.8)); l.scale.y = 1.25; l.position.y = 2.75; g.add(l); return g; };
  // pouliční lampa (Paříž, New York)
  const lampa = () => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 6), M('#2a2a32')); s.position.y = 1.6; g.add(s); const l = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), svit('#ffe28a', 0.9)); l.position.y = 3.3; g.add(l); return g; };
  const SAKURA = { leafsGreen: '#ffb7d5', leafsDark: '#ff9cc4' };
  const DEKORACE = {
    0: [[kd('tree_default', 4.4), 3], [kd('tree_oak', 3.8), 3], [kd('tree_detailed', 4.2), 2], [kd('tree_pineRoundA', 4.6), 2], [kd('plant_bushLarge', 0.9), 2], [kd('flower_redA', 0.7), 1], [kd('flower_yellowA', 0.55), 1], [kd('flower_purpleA', 0.6), 1], [kd('rock_smallA', 0.7), 1], [kd('mushroom_red', 0.6), 1]],
    1: [[kd('tree_palmTall', 5.5), 3], [kd('tree_palmBend', 5), 1], [kd('rock_largeA', 1.0, { barvy: SAND }), 2], [kd('statue_obelisk', 4.5, { barvy: SAND }), 1], [kd('statue_columnDamaged', 2.6, { barvy: SAND }), 1]],
    2: [[() => strom('#2f7a4a', true), 4], [kd('tree_pineTallA', 5, { barvy: { leafsDark: '#2f6a4a' } }), 2], [() => snehulak(), 1], [kd('stone_tallA', 2.2, { barvy: SNIH }), 1]],
    3: [[() => lavovyKamen(), 2], [kd('rock_tallB', 2.6, LAVA), 2], [kd('stump_oldTall', 2, { barvy: { woodBark: '#241a1a' } }), 1], [() => kamen('#3a2a2a'), 1]],
    4: [[() => krystal(), 3], [kd('rock_tallA', 2.2, MESIC), 2], [() => kamen('#6d6b82'), 1]],
    5: [[kd('tree_cone_dark', 5.2), 3], [kd('tree_pineTallC', 5.6), 2], [kd('tent_detailedClosed', 1.9), 1], [taborak, 1], [() => kamen('#3a3a4a'), 1]],
    6: [[kd('tree_tall_dark', 6.2), 3], [kd('tree_thin_dark', 5.2), 2], [kd('tree_fat', 4.2), 2], [kd('tree_plateau_fall', 4.6), 2], [kd('tree_default_fall', 5), 1], [kd('mushroom_redGroup', 1.1), 2], [kd('mushroom_tanTall', 1.4), 1], [kd('stump_roundDetailed', 0.6), 1], [kd('log_stack', 0.9), 1], [kd('grass_large', 0.6), 2]],
    8: [[kd('tree_palmTall', 5.5), 4], [kd('tree_palmBend', 5), 3], [() => kvetiny(), 2], [kd('plant_bushLarge', 0.9), 1], [kd('rock_largeA', 0.8, { barvy: SAND }), 1]],
    9: [[kd('rock_largeA', 1.2, { barvy: RUDA }), 3], [kd('plant_bushLarge', 0.8, { barvy: { leafsGreen: '#8a9a5a' } }), 2], [kd('tree_default', 4.2, { barvy: { leafsGreen: '#8fae7a' } }), 2], [() => kamen('#b8562a'), 1]],
    10: [[bambus, 4], [lampion, 2], [kd('tree_oak', 3.6), 1], [() => kvetiny(), 1]],
    11: [[kd('tree_palmTall', 5.5), 3], [kd('tree_fat', 4.2), 2], [() => kvetiny(), 2], [kd('plant_bushLarge', 0.9), 1]],
    12: [[kd('tree_palmTall', 5.5), 3], [kd('statue_obelisk', 4.5, { barvy: SAND }), 1], [kd('rock_largeA', 1.0, { barvy: SAND }), 2]],
    13: [[kd('tree_tall_dark', 6.2), 3], [kd('tree_fat', 4.6), 3], [kd('plant_bushLarge', 1.1), 2], [() => kvetiny(), 2], [kd('mushroom_redGroup', 1.1), 1]],
    14: [[kd('tree_default', 4.2, { barvy: SAKURA }), 4], [kd('tree_oak', 3.6, { barvy: SAKURA }), 2], [bambus, 1], [lampion, 1], [() => kvetiny(), 1]],
    15: [[ledKrystal, 3], [kd('stone_tallA', 2.4, { barvy: LED }), 2], [() => kamen('#dfe9f5'), 1]],
    16: [[kd('tree_oak', 3.8), 3], [kd('tree_default', 4.2), 2], [lampa, 2], [() => kvetiny(), 1]],
    17: [[kd('rock_tallB', 2.6, { barvy: CEDIC }), 2], [kd('plant_bushLarge', 0.7, { barvy: { leafsGreen: '#6a8a4a' } }), 2], [() => kamen('#3a3a42'), 2]],
    18: [[kd('tree_oak', 3.6), 2], [lampa, 3], [kd('plant_bushLarge', 0.9), 1]],
    7: [[kd('tree_pineSmallA', 3.2, { barvy: { leafsDark: '#cfe8f5', woodBarkDark: '#8aa8c0' } }), 2], [kd('stone_tallA', 2.4, { barvy: LED }), 2], [ledKrystal, 2], [() => snehulak(), 1]],
  };
  function dekorace1() {
    const seznam = DEKORACE[svetIndex];
    if (seznam) {
      let los = Math.random() * seznam.reduce((s, x) => s + x[1], 0);
      for (const [fn, vaha] of seznam) {
        los -= vaha;
        if (los <= 0) { const d = fn(); if (d) { if (d.children.length === 1 && d.children[0].isGroup) d.userData.model = true; return d; } break; }
      }
    }
    switch (svetIndex) {
      case 0: { const r = Math.random(); return r < 0.45 ? strom() : r < 0.75 ? listnac() : r < 0.9 ? kvetiny() : kamen('#8d8d8d'); }
      case 1: case 12: return kamen('#c98f4f');
      case 8: case 11: return Math.random() < 0.6 ? kvetiny() : kamen('#c9a86a');
      case 9: return kamen('#b8562a');
      case 10: return bambus();
      case 13: return Math.random() < 0.7 ? listnac() : strom('#1f6a34');
      case 2: return Math.random() < 0.78 ? strom('#2f7a4a', true) : snehulak();
      case 3: return Math.random() < 0.5 ? lavovyKamen() : kamen('#3a2a2a');
      case 5: return Math.random() < 0.7 ? strom('#1f4a3a') : kamen('#3a3a4a');
      case 6: return Math.random() < 0.7 ? listnac() : strom('#2f6a3a');
      case 7: return Math.random() < 0.7 ? strom('#9ec4dc', true) : ledKrystal();
      case 14: return Math.random() < 0.7 ? strom('#ffb7d5') : kvetiny();
      case 15: return Math.random() < 0.6 ? ledKrystal() : kamen('#dfe9f5');
      case 16: case 18: return Math.random() < 0.6 ? strom() : lampa();
      case 17: return kamen('#3a3a42');
      default: return Math.random() < 0.55 ? krystal() : kamen('#6d6b82');
    }
  }
  function pridejDekoraci(z) {
    for (const strana of [-1, 1]) {
      const d = dekorace1();
      if (!d.userData.kvetiny && !d.userData.model) obrys(d, 1.05);   // modely od Kenney obrys nepotřebují (šetří výkon)
      stin(d);
      if (!d.userData.model) d.scale.multiplyScalar(nahoda(0.8, 1.4));
      d.position.set(strana * nahoda(5.2, 18), d.position.y, z + nahoda(-1.5, 1.5));
      d.rotation.y = Math.random() * Math.PI * 2;
      scene.add(d); dekorace.push(d);
    }
  }
  function vycistiDekorace() { for (const d of dekorace) scene.remove(d); dekorace.length = 0; for (let z = 6; z > -140; z -= 3.2) pridejDekoraci(z); }

  // ---- rozpoznávání pohybu (měří se v šířkách ramen) ----
  const P = { baseX: 0.5, baseY: 0.4, sw: 0.15, kalibrace: null, draha: 1, nahore: false, drep: false, ruka: false, videt: false };
  const PRAH = { draha: 0.7, drahaZpet: 0.38, skok: 0.3, skokZpet: 0.13, drep: 0.5, drepZpet: 0.32 };
  function analyzuj(L) {
    const ok = i => L[i] && (L[i].visibility ?? 1) > 0.4;
    const rameno = i => L[i] && (L[i].visibility ?? 1) > 0.25;   // ramena bývají zakrytá vlasy — stačí menší jistota
    P.videt = rameno(11) && rameno(12);
    if (!P.videt) return false;
    const mx = 1 - (L[11].x + L[12].x) / 2, my = (L[11].y + L[12].y) / 2, sw = Math.max(0.04, Math.abs(L[11].x - L[12].x));
    const vrsek = ok(0) ? L[0].y : my - sw * 0.8;
    const l = ok(15) && L[15].y < vrsek, p = ok(16) && L[16].y < vrsek;
    P.ruka = l || p;
    if (P.kalibrace) { if (!(l && p)) P.kalibrace.push([mx, my, sw]); return false; }
    const posun = (mx - P.baseX) / P.sw, vyska = (P.baseY - my) / P.sw;
    if (posun < -PRAH.draha) P.draha = 0; else if (posun > PRAH.draha) P.draha = 2; else if (Math.abs(posun) < PRAH.drahaZpet) P.draha = 1;
    let skokTed = false;
    if (!P.nahore && vyska > PRAH.skok) { P.nahore = true; skokTed = true; } else if (P.nahore && vyska < PRAH.skokZpet) P.nahore = false;
    if (vyska < -PRAH.drep) P.drep = true; else if (vyska > -PRAH.drepZpet) P.drep = false;
    if (Math.abs(vyska) < 0.15 && !P.ruka) { P.baseY += (my - P.baseY) * 0.02; P.sw += (sw - P.sw) * 0.02; }
    // Zaseknutý dřep nebo skok (22. 11.): když dítě poodejde od kamery nebo k ní, ramena v obraze klesnou/stoupnou
    // a hra si myslela, že je pořád v dřepu. Skutečný dřep pod tyčí trvá pod sekundu — když „dřep“ nebo „nahoře“
    // trvá déle než 1,2 s, hra si novou polohu vezme jako výchozí (posune nulu k ramenům, plynule během ~1 s).
    const ted = performance.now(), krok = Math.min(0.1, (ted - (P.posledni || ted)) / 1000); P.posledni = ted;
    P.mimoT = (P.drep || P.nahore) ? (P.mimoT || 0) + krok : 0;
    if (P.mimoT > 1.2) { P.baseY += (my - P.baseY) * Math.min(1, krok * 3); P.sw += (sw - P.sw) * Math.min(1, krok * 3); }
    return skokTed;
  }
  function dokonciKalibraci() {
    const k = P.kalibrace; P.kalibrace = null;
    if (!k || k.length < 5) return false;
    const pr = i => k.reduce((s, v) => s + v[i], 0) / k.length;
    P.baseX = pr(0); P.baseY = pr(1); P.sw = pr(2); P.draha = 1; P.nahore = false; P.drep = false; P.mimoT = 0;
    return true;
  }

  const pocty = { skok: 0 };
  // Výška skoku je pevná (≈1,8 m), na Měsíci s nízkou gravitací jen o kousek vyšší, zato pomalejší (vznáší se).
  // Dřív stejná rychlost odrazu + poloviční gravitace = dvojnásobná výška, vypadalo to jako dvojskok.
  function skok() { if (hrac.y <= 0.001) { const g = level.gravitace || 31; hrac.vy = Math.sqrt(2 * g * (g < 25 ? 2.2 : 1.8)); SFX.skok(); pocty.skok++; jiskry.vystrel(new THREE.Vector3(hrac.x, 0.1, 0), '#ffffff', 6, 2, 0.4); } }

  // Světlý kruh a stín pod hráčem (27. 11.): postavy s pletí podobnou barvě cesty s ní splývaly.
  // Kruh je vidět na každé cestě, při skoku se zmenší a zprůhlední, takže je poznat i výška skoku.
  const podHracem = new THREE.Group();
  const kruhPod = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.86, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: 0.85, depthWrite: false }));
  const stinPod = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1b1430', transparent: true, opacity: 0.35, depthWrite: false }));
  kruhPod.position.y = 0.04; stinPod.position.y = 0.035; kruhPod.renderOrder = stinPod.renderOrder = 2;
  podHracem.add(stinPod, kruhPod); scene.add(podHracem);
  function obnovPodHracem(stav, cas) {
    podHracem.visible = stav !== 'nahled';
    const k = Math.max(0.45, 1 - hrac.y * 0.25);
    podHracem.position.set(hrac.x, 0, 0); podHracem.scale.setScalar(k);
    kruhPod.material.opacity = (0.65 + Math.sin(cas * 6) * 0.15) * k;
  }
  // Ve výběru postav kouká postavička k dítěti a jen se pohupuje ze strany na stranu (29. 11.: když se točila dokola,
  // začínala zády a obličej byl vidět jen chvilku).
  const NAHLED_UHEL = () => Math.PI + Math.sin(performance.now() / 1000 * 0.9) * 0.55;
  let konecAnim = null;   // 'cheer' / 'defeat' po konci levelu (hrdinové mají vlastní klipy)
  function animuj(dt, stav) {
    const g = postava.g;
    obnovPodHracem(stav, casHry);
    if (postava.kenney) {   // postava od Kenney.nl: hotové animace místo hýbání nohama v kódu
      if (stav === 'nahled') { g.position.set(0, 0, 0); g.rotation.set(0, NAHLED_UHEL(), 0); g.visible = true; }
      else { g.rotation.set(0, 0, (DRAHY[hrac.draha] - hrac.x) * -0.13); g.position.set(hrac.x, hrac.y, 0); g.visible = hrac.nesmrtelny > 0 ? Math.floor(hrac.nesmrtelny * 12) % 2 === 0 : true; }
      const ak = postava.akce;
      hrajAnimaci(postava, stav === 'nahled' ? (ak.wave ? 'wave' : 'idle') : stav === 'konec' && konecAnim && ak[konecAnim] ? konecAnim : stav !== 'hra' ? 'idle' : ak.hit && hrac.nesmrtelny > 1.15 ? 'hit' : hrac.y > 0.05 ? 'jump' : hrac.drep ? 'crouch' : 'sprint', 0.12);
      if (postava.mixer) postava.mixer.update(dt * (stav === 'hra' ? Math.max(1, rychlost / 9) : 1));
      // modely bez animace dřepu (dinosauři, robot) se při dřepu přimáčknou k zemi
      if (!postava.akce.crouch) {
        const cv = stav === 'hra' && hrac.drep && hrac.y < 0.3 ? 0.55 : 1;
        g.scale.y += (cv - g.scale.y) * Math.min(1, dt * 25); g.scale.x = g.scale.z = 1 + (1 - g.scale.y) * 0.35;
      }
      return;
    }
    if (stav === 'nahled') { g.position.set(0, 0, 0); g.rotation.set(0, NAHLED_UHEL(), 0); g.scale.setScalar(1); g.visible = true; hrac.faze += dt * 5; }
    else {
      g.rotation.y = 0; g.position.set(hrac.x, hrac.y, 0);
      g.rotation.z = (DRAHY[hrac.draha] - hrac.x) * -0.13;
      const cv = hrac.drep && hrac.y < 0.3 ? 0.55 : 1;
      g.scale.y += (cv - g.scale.y) * Math.min(1, dt * 25);
      g.scale.x = g.scale.z = 1 + (1 - g.scale.y) * 0.35;
      hrac.faze += dt * (stav === 'hra' ? rychlost * 1.25 : 4);
      g.visible = hrac.nesmrtelny > 0 ? Math.floor(hrac.nesmrtelny * 12) % 2 === 0 : true;
    }
    const vz = hrac.y > 0.05 && stav === 'hra', s = Math.sin(hrac.faze);
    postava.nohy[0].rotation.x = vz ? -0.7 : s * 0.9; postava.nohy[1].rotation.x = vz ? 0.4 : -s * 0.9;
    postava.ruce[0].rotation.x = vz ? -2.4 : -s * 0.8; postava.ruce[1].rotation.x = vz ? -2.4 : s * 0.8;
    if (postava.ocas) postava.ocas.rotation.y = Math.sin(hrac.faze * 0.5) * 0.35;
    if (postava.plameny) postava.plameny.forEach(p => { p.visible = vz; p.scale.y = 0.8 + Math.random() * 0.5; });
    if (postava.kridla) postava.kridla.forEach((k, i) => k.rotation.z = (i ? -1 : 1) * (vz ? Math.sin(hrac.faze * 2) * 0.6 : 0.15 + Math.sin(hrac.faze * 0.5) * 0.08));
  }

  // ---- příběhové scény (6. 12.): start Závodu kolem světa a cíl na Měsíci, hráčova postava + Liška ----
  // Čas scény počítá main.js (bubliny Mo); tady se jen hýbou postavy, cesta a kamera.
  let scena = null;
  const _kam = new THREE.Vector3(), _cilK = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
  const plynule = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
  // natočí postavu čelem k bodu (modely koukají při rotation.y = 0 dopředu po cestě, tj. k −z)
  const natoc = (g, x, z) => Math.atan2(-(x - g.position.x), -(z - g.position.z));
  const ZA_HRACEM = [new THREE.Vector3(0, 3.6, 6.6), new THREE.Vector3(0, 1.3, -6)];
  function kameraMezi(od, kam, k) {
    k = plynule(k);
    _kam.lerpVectors(od[0], kam[0], k); _cilK.lerpVectors(od[1], kam[1], k);
    camera.position.copy(_kam); camera.lookAt(_cilK);
  }
  // ---- lumpárny Lišky před levely 2–5 (7. 12.): krátká scéna, pak level začne ----
  // druh: 'pisek' (Sahara, hrabe písek na hráče), 'koule' (Alpy, koulovačka), 'lava' (Havaj, přeskočí lávu),
  // 'raketa' (Měsíc, uletí raketou). Časy bublin Mo jsou v pribeh.js (SCENY.z1–z4), délka 5,4 s.
  const LUMP_KAM = [new THREE.Vector3(3.4, 2.4, 5.6), new THREE.Vector3(0.2, 1.0, -2.2)];
  const LUMP_SIROKO = [new THREE.Vector3(6, 4.6, 10), new THREE.Vector3(0, 1.2, -3)];
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  // lp = barvy pro kapitolu 2 (pribeh.js ZASTAVKY[i].lp): stejná choreografie, jiné místo
  function rekvizity(druh, lp = {}) {
    const r = [];
    if (druh === 'koule') for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), mat(lp.barva || '#ffffff')); m.visible = false; m.userData.t0 = 1.4 + i * 0.6; r.push(m); }
    if (druh === 'lava') {
      const pas = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.5), new THREE.MeshBasicMaterial({ color: lp.barva || '#ff5a14' }));
      pas.rotation.x = -Math.PI / 2; pas.position.set(0, 0.04, -3.4);
      const zar = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.5), new THREE.MeshBasicMaterial({ color: lp.svit || '#ffd23f' }));
      zar.rotation.x = -Math.PI / 2; zar.position.set(0, 0.05, -3.4);
      r.push(pas, zar);
    }
    if (druh === 'raketa') {
      // R[0] = Liščina raketa (červená), R[1] = druhá raketa pro hráče (modrá) — „Naštěstí je tu druhá raketa!“
      const raketa = (barva, x, z) => {
        const g = new THREE.Group();
        const telo = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 2.2, 18), mat('#f4f4f8')); telo.position.y = 1.5;
        const spicka = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 18), mat(barva)); spicka.position.y = 3.05;
        const okno = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), mat('#4fb6f0')); okno.position.set(0, 1.9, 0.47);
        g.add(telo, spicka, okno);
        for (let i = 0; i < 3; i++) {
          const k = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.55), mat(barva));
          const u = i * Math.PI * 2 / 3; k.position.set(Math.sin(u) * 0.5, 0.65, Math.cos(u) * 0.5); k.rotation.y = u; g.add(k);
        }
        const plamen = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.1, 14), new THREE.MeshBasicMaterial({ color: '#ff9a1f' }));
        plamen.rotation.x = Math.PI; plamen.position.y = -0.1; plamen.visible = false; g.add(plamen);
        g.userData.plamen = plamen; g.position.set(x, 0, z);
        return g;
      };
      r.push(raketa('#e23b3b', 2.4, -5.2), raketa('#2f7fe0', -3.0, -4.6));
    }
    for (const m of r) scene.add(m);
    return r;
  }
  function lumparna(s, t, g, L, lg, dt) {
    const d = s.druh, ak = postava.akce, R = s.rekvizity, lp = s.lp || {};
    let posuv = 0;
    g.position.set(-1.15, 0, 0);
    const blizko = d === 'lava' || d === 'raketa';   // Liška začíná vedle hráče, jinak čeká kus před ním
    if (t < 1.3) {
      // Liška se ukáže a drze poskočí, hráč se na ni podívá
      if (blizko) lg.position.set(1.15, 0, 0); else lg.position.set(1.3, 0, -4.5);
      g.rotation.set(0, natoc(g, lg.position.x, lg.position.z), 0);
      lg.rotation.set(0, natoc(lg, g.position.x, g.position.z), 0);
      hrajAnimaci(postava, 'idle', 0.2);
      hrajAnimaci(L, t > 0.6 && t < 1.25 ? 'jump' : 'idle', 0.15);
      kameraMezi(LUMP_SIROKO, LUMP_KAM, t / 1.2);
      return 0;
    }
    if (t < 3.6) {
      camera.position.copy(LUMP_KAM[0]); camera.lookAt(LUMP_KAM[1]);
      if (d === 'pisek') {
        // otočí se zády a hrabe: písek letí na hráče
        lg.rotation.set(0, 0, 0); hrajAnimaci(L, 'sprint', 0.1);
        s.dalsiPisek = (s.dalsiPisek ?? 0) - dt;
        if (s.dalsiPisek <= 0) { jiskry.vystrel(new THREE.Vector3(lg.position.x - 0.4, 0.4, lg.position.z + 0.8), lp.barvy ? vyber(lp.barvy) : '#c98a3a', 24, 5.5, 0.8); s.dalsiPisek = 0.18; }
        hrajAnimaci(postava, t > 1.9 && ak.hit ? 'hit' : 'idle', 0.15);
      } else if (d === 'koule') {
        lg.rotation.set(0, natoc(lg, g.position.x, g.position.z), 0);
        hrajAnimaci(L, 'idle', 0.1);
        let hod = 0;
        for (const m of R) {
          const k = (t - m.userData.t0) / 0.6;
          if (k > -0.15 && k < 0) hod = 1;
          if (k < 0 || m.userData.hotovo) continue;
          if (k >= 1) { m.userData.hotovo = true; m.visible = false; jiskry.vystrel(m.position, lp.barva || '#ffffff', 16, 4, 0.5); continue; }
          m.visible = true;
          m.position.set(lg.position.x + (g.position.x - lg.position.x) * k, 1.1 + Math.sin(k * Math.PI) * 1.6, lg.position.z + (0.2 - lg.position.z) * k);
        }
        lg.position.y = hod * 0.35;   // při hodu poskočí
        hrajAnimaci(postava, t > 1.8 ? (ak.crouch ? 'crouch' : ak.hit ? 'hit' : 'idle') : 'idle', 0.12);
      } else if (d === 'lava') {
        // vyrazí dopředu, ladně přeskočí lávu a za ní se otočí a vyplázne jazyk
        const k = Math.min(1, (t - 1.3) / 1.5), z = -8.5 * k;
        lg.position.set(1.15, Math.max(0, Math.sin(Math.min(1, Math.max(0, (z + 2.2) / -2.4)) * Math.PI) * 1.3), z);
        if (k < 1) { lg.rotation.set(0, 0, 0); hrajAnimaci(L, lg.position.y > 0.1 ? 'jump' : 'sprint', 0.1); }
        else { lg.rotation.set(0, natoc(lg, g.position.x, g.position.z), 0); hrajAnimaci(L, t > 3.0 && t < 3.5 ? 'jump' : 'idle', 0.15); }
        s.dalsiPisek = (s.dalsiPisek ?? 0) - dt;
        if (s.dalsiPisek <= 0) { jiskry.vystrel(new THREE.Vector3((Math.random() - 0.5) * 6, 0.2, -3.4), lp.svit || '#ff8a1f', 6, 2.5, 0.5); s.dalsiPisek = 0.15; }
        g.rotation.set(0, natoc(g, lg.position.x, lg.position.z), 0);
        hrajAnimaci(postava, 'idle', 0.2);
      } else if (d === 'raketa') {
        // doběhne k raketě, zmizí v ní a raketa odstartuje
        const raketa = R[0], k = Math.min(1, (t - 1.3) / 0.9);
        if (k < 1) {
          lg.visible = true; lg.position.set(1.15 + (raketa.position.x - 1.15) * k, 0, -4.4 * k);
          lg.rotation.set(0, natoc(lg, raketa.position.x, raketa.position.z), 0); hrajAnimaci(L, 'sprint', 0.1);
        } else lg.visible = false;
        const start = t - 2.5;
        if (start > 0) {
          raketa.userData.plamen.visible = true; raketa.userData.plamen.scale.y = 0.8 + Math.random() * 0.6;
          raketa.position.y = start * start * 3.2; raketa.position.x = 2.4 + Math.sin(start * 30) * 0.03 * Math.max(0, 1 - start);
          s.dalsiPisek = (s.dalsiPisek ?? 0) - dt;
          if (s.dalsiPisek <= 0) { jiskry.vystrel(new THREE.Vector3(raketa.position.x, raketa.position.y, raketa.position.z), '#ffb03f', 10, 3, 0.5); s.dalsiPisek = 0.08; }
        }
        g.rotation.set(0, natoc(g, raketa.position.x, raketa.position.z), 0);
        hrajAnimaci(postava, start > 0.4 && ak.defeat ? 'defeat' : 'idle', 0.2);
      }
      return 0;
    }
    // MOVE IT! — Liška zdrhá po trati, hráč za ní, kamera za hráče
    const k = Math.min(1, (t - 3.6) / 1.8);
    if (!s.utek) s.utek = lg.position.clone();
    if (d !== 'raketa') { lg.visible = true; lg.position.set(s.utek.x, 0, s.utek.z - k * 24); lg.rotation.set(0, 0, 0); hrajAnimaci(L, 'sprint', 0.1); }
    else {
      // Liška je pryč, hráč doběhne k druhé raketě, nastoupí a letí za ní
      R[0].position.y += dt * 14; R[0].userData.plamen.visible = true;
      const r2 = R[1], kb = Math.min(1, (t - 3.6) / 0.8);
      g.position.set(-1.15 + (r2.position.x + 1.15) * kb, 0, r2.position.z * kb);
      g.rotation.set(0, natoc(g, r2.position.x, r2.position.z), 0); hrajAnimaci(postava, 'sprint', 0.15);
      g.visible = kb < 1;
      const st = t - 4.5;
      if (st > 0) {
        r2.userData.plamen.visible = true; r2.userData.plamen.scale.y = 0.8 + Math.random() * 0.6; r2.position.y = st * st * 3.2;
        s.dalsiPisek = (s.dalsiPisek ?? 0) - dt;
        if (s.dalsiPisek <= 0) { jiskry.vystrel(new THREE.Vector3(r2.position.x, r2.position.y, r2.position.z), '#ffb03f', 10, 3, 0.5); s.dalsiPisek = 0.08; }
      }
      camera.position.copy(LUMP_KAM[0]); camera.lookAt(LUMP_KAM[1]);
      return 0;
    }
    g.rotation.set(0, 0, 0); hrajAnimaci(postava, 'sprint', 0.15);
    posuv = 9 * plynule(k);
    kameraMezi(LUMP_KAM, ZA_HRACEM, (t - 3.6) / 1.4);
    return posuv;
  }
  function aktualizujScenu(dt) {
    const s = scena, t = (s.t += dt), g = postava.g, L = s.liska, lg = L.g;
    let posuv = 0;
    if (s.typ === 'start') {
      const BLIZKO = [new THREE.Vector3(2.4, 1.75, 4.6), new THREE.Vector3(0, 1.15, -0.4)];
      const SIROKO = [new THREE.Vector3(5.5, 4.2, 9), new THREE.Vector3(0, 1.2, -2)];
      g.position.set(-1.15, 0, 0);
      if (t < 5.6) {
        lg.position.set(1.15, 0, 0);
        const kCamere = t < 4.6;
        g.rotation.set(0, kCamere ? natoc(g, BLIZKO[0].x, BLIZKO[0].z) : 0, 0);
        // Liška se nejdřív podívá na kameru, pak se ušklíbne na hráče a poskočí, pak se otočí po trati
        lg.rotation.set(0, t > 2.8 && t < 4.6 ? natoc(lg, g.position.x, g.position.z) : kCamere ? natoc(lg, BLIZKO[0].x, BLIZKO[0].z) : 0, 0);
        hrajAnimaci(postava, t < 2.8 && postava.akce.wave ? 'wave' : 'idle', 0.2);
        hrajAnimaci(L, t > 3.1 && t < 3.9 ? 'jump' : 'idle', 0.15);
        kameraMezi(SIROKO, BLIZKO, t / 1.6);
      } else {
        // MOVE IT! — Liška vystřelí a uteče bokem zkratkou, hráč se rozběhne, kamera se vrátí za něj
        const k = Math.min(1, (t - 5.6) / 2);
        lg.position.set(1.15 + k * k * 8, 0, -k * 26); lg.rotation.set(0, -0.32, 0);
        g.rotation.set(0, 0, 0);
        hrajAnimaci(L, 'sprint', 0.1); hrajAnimaci(postava, 'sprint', 0.15);
        posuv = 9 * plynule(k);
        kameraMezi(BLIZKO, ZA_HRACEM, (t - 5.6) / 1.6);
      }
    } else if (s.typ === 'lumpar') {
      posuv = lumparna(s, t, g, L, lg, dt);
    } else {
      // cíl na Měsíci: hráč proběhne branou, otočí se a slaví, Liška doběhne druhá.
      // druh 'odveta' (konec kapitoly 1): Liška zadupe a chce odvetu; 'kamaradi' (úplný konec): omluví se a slaví spolu
      const kamaradi = s.druh === 'kamaradi';
      const PRED = [new THREE.Vector3(1.6, 2.3, 8.6), new THREE.Vector3(-0.3, 1.5, -0.5)];   // za cílovou branou, ať je v záběru
      g.position.set(0, 0, 0);
      const brana = s.brana;
      brana.position.z = Math.min(1.4, -14 + 10 * t);
      if (t < 1.6) {
        posuv = 10; g.rotation.set(0, 0, 0); hrajAnimaci(postava, 'sprint', 0.1);
        camera.position.copy(ZA_HRACEM[0]); camera.lookAt(ZA_HRACEM[1]);
      } else {
        kameraMezi(ZA_HRACEM, PRED, (t - 1.6) / 1.2);
        const ak = postava.akce;
        if (t < 4.2) {
          g.rotation.set(0, natoc(g, PRED[0].x, PRED[0].z), 0);
          hrajAnimaci(postava, ak.cheer ? 'cheer' : 'idle', 0.25);
          if (!ak.cheer) g.position.y = Math.abs(Math.sin((t - 1.6) * 5)) * 0.45;   // postavy bez oslavy aspoň poskakují
        } else if (t < 6.2) {
          // kamarádky: Liška se omlouvá, hráč zamává (= „jasně, poběž se mnou“); odveta: hráč se na ni jen podívá
          g.rotation.set(0, natoc(g, lg.position.x, lg.position.z), 0);
          hrajAnimaci(postava, kamaradi && ak.wave ? 'wave' : 'idle', 0.25);
        } else if (!kamaradi) {
          // odveta: hráč se otočí k divákům a slaví dál, Liška se uraženě otočí bokem
          g.rotation.set(0, natoc(g, PRED[0].x, PRED[0].z), 0);
          hrajAnimaci(postava, ak.cheer ? 'cheer' : 'idle', 0.25);
          if (!ak.cheer) g.position.y = Math.abs(Math.sin((t - 6.2) * 5)) * 0.45;
        } else {
          // kamarádky: obě čelem k divákům, dvakrát společně vyskočí, mezi nimi jiskry
          g.rotation.set(0, natoc(g, PRED[0].x, PRED[0].z), 0);
          const skok = (t > 6.3 && t < 7.1) || (t > 7.9 && t < 8.7);
          hrajAnimaci(postava, skok && ak.jump ? 'jump' : ak.cheer ? 'cheer' : 'idle', 0.12);
          if (!ak.jump && skok) g.position.y = Math.sin(((t > 7.9 ? t - 7.9 : t - 6.3) / 0.8) * Math.PI) * 0.7;
          if (t > 6.35 && !s.jiskra1) { s.jiskra1 = true; jiskry.vystrel(new THREE.Vector3(-1.1, 1.7, 0.2), '#ff5ad8', 30, 5, 1.0); }
          if (t > 7.95 && !s.jiskra2) { s.jiskra2 = true; jiskry.vystrel(new THREE.Vector3(-1.1, 1.9, 0.2), '#ffd23f', 40, 6, 1.1); }
        }
      }
      // Liška doběhne druhá levým pruhem (kamera je vpravo, takže hráče nezakryje), omluví se a přitočí se k hráči
      if (t < 2.4) lg.position.set(-2.6, 0, 30);
      else if (t < 6.2) {
        const k = Math.min(1, (t - 2.4) / 1.4);
        lg.position.set(-2.6, 0, 14 - 14.4 * k);
        if (k < 1) { lg.rotation.set(0, 0, 0); hrajAnimaci(L, 'sprint', 0.1); }
        else { lg.rotation.set(0, natoc(lg, g.position.x, g.position.z), 0); hrajAnimaci(L, !kamaradi && t > 4.4 && t < 5.2 ? 'jump' : 'idle', 0.2); }   // odveta: vztekle zadupe
      } else if (!kamaradi) {
        lg.rotation.set(0, -Math.PI / 2 - 0.3, 0); hrajAnimaci(L, 'idle', 0.2);   // uraženě se otočí bokem
      } else {
        const k = plynule((t - 6.2) / 0.4);
        lg.position.set(-2.6 + 0.4 * k, 0, -0.4 + 0.8 * k);
        lg.rotation.set(0, natoc(lg, PRED[0].x, PRED[0].z), 0);
        const skok = (t > 6.3 && t < 7.1) || (t > 7.9 && t < 8.7);
        hrajAnimaci(L, skok ? 'jump' : 'idle', 0.12);
      }
    }
    // cesta a okolí ubíhají, když se běží
    cestaTex.offset.y += posuv * dt / 10;
    dalsiDekorace -= posuv * dt;
    for (let i = dekorace.length - 1; i >= 0; i--) { const d = dekorace[i]; d.position.z += posuv * dt; if (d.position.z > 10) { scene.remove(d); dekorace.splice(i, 1); } }
    if (dalsiDekorace <= 0) { pridejDekoraci(-140); dalsiDekorace = 3.2; }
    if (postava.mixer) postava.mixer.update(dt); else { hrac.faze += dt * (posuv ? 12 : 3); }
    if (L.mixer) L.mixer.update(dt);
    if (!postava.kenney) {   // dino z kódu: nožičky
      const sn = Math.sin(hrac.faze); postava.nohy[0].rotation.x = posuv ? sn * 0.9 : 0; postava.nohy[1].rotation.x = posuv ? -sn * 0.9 : 0;
    }
    podHracem.visible = false;
    const k = Math.min(1, dt * 2.5);
    nebe.prechod(svet.nahore, svet.dole, k); zemMat.color.lerp(cil.zem, k); scene.fog.color.lerp(cil.mlha, k);
    camera.fov = 58; camera.updateProjectionMatrix();
    nebe.mesh.position.copy(camera.position);
    slunce.position.set(g.position.x + 7, 14, 6); slunce.target.position.set(0, 0, -4);
    jiskry.aktualizuj(dt, posuv * dt);
  }

  const api = {
    scene, camera, P, PRAH, analyzuj, dokonciKalibraci, pocty, trenink: false,
    // typ 'start' | 'cil'; svet = index prostředí (start v Kanadě, cíl na Měsíci)
    // typ 'lumpar' = lumpárna Lišky před levelem, druh viz lumparna()
    zacniScenu(typ, idPostavy, svetI, druh = null, lp = {}) {
      api.konecSceny();
      for (const o of objekty) scene.remove(o.mesh); objekty.length = 0;
      jiskry.skryj();
      Object.assign(hrac, { draha: 1, x: 0, y: 0, vy: 0, drep: false, drepKlavesa: 0, nesmrtelny: 0 });
      rychlost = 0; konecAnim = null;
      if (idPostavy === 'liska') idPostavy = BEZCI[0].id;   // Liška je soupeřka — ve scénách nikdy neběží proti sobě
      api.nastavPostavu(idPostavy); postava.g.scale.setScalar(1); postava.g.visible = true;
      prepniSvet(svetI, true); scene.fog.near = 45; scene.fog.far = 150; vycistiDekorace();
      const liska = (BEZCI.find(b => b.id === 'liska') || BEZCI[0]).vytvor();
      scene.add(liska.g);
      scena = { typ, druh, lp, t: 0, liska, brana: null, rekvizity: typ === 'lumpar' ? rekvizity(druh, lp) : [] };
      if (typ === 'cil') { pridej('brana', 1, -14); scena.brana = objekty[objekty.length - 1].mesh; }
    },
    konecSceny() {
      if (!scena) return;
      scene.remove(scena.liska.g);
      for (const m of scena.rekvizity) scene.remove(m);
      for (const o of objekty) scene.remove(o.mesh); objekty.length = 0;
      scena = null; podHracem.visible = true; postava.g.visible = true;
    },
    // konfety ze hvězd kolem hráče (oslava v cíli)
    ohnostroj() { jiskry.vystrel(new THREE.Vector3(postava.g.position.x, 2, 0), '#ffd23f', 40, 7, 1.2); jiskry.vystrel(new THREE.Vector3(postava.g.position.x, 2.4, 0), '#ff5ad8', 24, 6, 1.0); },
    drahaHrace: () => hrac.draha, drepHrace: () => hrac.drep,
    nastavPostavu(id) {
      if (postava) scene.remove(postava.g);
      postava = (BEZCI.find(b => b.id === id) || BEZCI[0]).vytvor();
      scene.add(postava.g);
    },
    pripravit(lv, idPostavy, rz) {
      level = lv; rezim = rz; konecAnim = null;
      if (lv.nekonecny) { obt = OBTIZNOSTI[api.obtiznost] || OBTIZNOSTI.stredni; level = { ...lv, typy: obt.typy, hustota: obt.hustota, dvojita: 0, rychlost: [obt.start, obt.max] }; }
      for (const o of objekty) scene.remove(o.mesh); objekty.length = 0;
      jiskry.skryj();
      Object.assign(hrac, { draha: 1, x: 0, y: 0, vy: 0, drep: false, drepKlavesa: 0, nesmrtelny: 0, srdce: 3 });
      rychlost = 0; vzdalenost = 0; mince = 0; casHry = 0; otres = 0; branaPostavena = false; konecHlasen = false;
      // Brána se zvířaty vypnutá (9. 12.): bez hlasu dítě neví, na co se hra ptá. Zapnout = BRANA_ZVIRAT na true.
      const kv = BRANA_ZVIRAT && !lv.nekonecny && KVIZ[lv.jmeno];
      kviz = kv ? { z: Math.round(lv.cil * 0.5), zvire: kv[0], volby: [kv[0], ...michej([...kv[1]]).slice(0, 2)], postaveno: false } : null;
      if (kviz) { michej(kviz.volby); kviz.volby.forEach(texZvirete); }
      api.nastavPostavu(idPostavy);
      postava.g.rotation.set(0, 0, 0); postava.g.scale.setScalar(1);
      prepniSvet(lv.svet, true);
      scene.fog.near = lv.tma ? lv.tma * 0.25 : 45; scene.fog.far = lv.tma || 150;
      vycistiDekorace();
      // první překážky už po 30 metrech
      rada(-30, true); rada(-52); rada(-76); rada(-100);
      dalsiRada = 14;
    },
    nahled(idPostavy) { api.nastavPostavu(idPostavy); prepniSvet(0, true); scene.fog.near = 45; scene.fog.far = 150; if (!dekorace.length) vycistiDekorace(); },
    zacatekOdpoctu() { if (rezim === 'kamera') P.kalibrace = []; },
    behemOdpoctu(zbyva) { if (rezim === 'kamera' && zbyva > 1.6) P.kalibrace = []; },
    konecOdpoctu() { return rezim !== 'kamera' || dokonciKalibraci(); },
    klavesa(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') hrac.draha = Math.max(0, hrac.draha - 1);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') hrac.draha = Math.min(2, hrac.draha + 1);
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') { skok(); e.preventDefault(); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { hrac.drepKlavesa = 0.7; if (hrac.y > 0) hrac.vy = Math.min(hrac.vy, -14); }
    },
    stavKamery() {
      if (!P.videt) return null;
      if (P.kalibrace) return t('pose.calib');
      if (P.nahore) return t('pose.jump');
      if (P.drep) return t('pose.duck');
      return t(['pose.left', 'pose.mid', 'pose.right'][P.draha]) + (P.ruka ? t('pose.hand') : '');
    },
    vodítko(kctx, w, h) { const cx = P.baseX * w, s = P.sw * w * PRAH.draha; kctx.fillStyle = 'rgba(79,243,255,.15)'; kctx.fillRect(cx - s, 0, s * 2, h); },
    hud() {
      return {
        vlevo: '❤'.repeat(Math.max(0, hrac.srdce)) + '♡'.repeat(Math.max(0, 3 - hrac.srdce)),
        stred: level.nekonecny ? '👣 ' + Math.floor(vzdalenost * KROKU_NA_METR) : Math.floor(vzdalenost) + ' m',
        stredPopis: level.nekonecny ? t('hud.steps') : t('hud.goal', { n: level.cil }),
        mince, postup: level.nekonecny ? null : Math.min(1, vzdalenost / level.cil),
      };
    },
    aktualizuj(dt, stav, snimek) {
      if (stav === 'scena') { if (scena) aktualizujScenu(dt); return; }
      if (snimek && snimek.novy && snimek.L && rezim === 'kamera') { if (analyzuj(snimek.L) && stav === 'hra') skok(); }
      else if (snimek && snimek.novy && !snimek.L) P.videt = false;

      if (stav === 'hra') {
        if (!api.trenink) casHry += dt;
        if (level.nekonecny && !api.trenink) {
          // nekonečný běh: těžší podle uběhnutých metrů
          rychlost = Math.min(obt.max, obt.start + vzdalenost * obt.rampa);
          level.hustota = Math.max(obt.hustotaMin, obt.hustota - vzdalenost * 0.0002);
          level.dvojita = Math.min(obt.dvojMax, vzdalenost * 0.0002);
        } else
        rychlost = api.trenink ? 0 : Math.min(level.rychlost[1], level.rychlost[0] + casHry * 0.12);   // start rychlejší než dřív (vypadal jako zpomalený záběr)   // v návodu stojí na místě
        const dz = rychlost * dt;
        vzdalenost += dz; cestaTex.offset.y += dz / 10;
        if (rezim === 'kamera') hrac.draha = P.draha;
        hrac.drepKlavesa = Math.max(0, hrac.drepKlavesa - dt);
        hrac.drep = (rezim === 'kamera' && P.drep) || hrac.drepKlavesa > 0;
        hrac.x += (DRAHY[hrac.draha] - hrac.x) * Math.min(1, dt * 18);
        hrac.vy -= (level.gravitace || 31) * dt; hrac.y = Math.max(0, hrac.y + hrac.vy * dt);
        if (hrac.y === 0) hrac.vy = Math.max(hrac.vy, 0);
        hrac.nesmrtelny = Math.max(0, hrac.nesmrtelny - dt);

        // nové řady, a před cílem brána
        const doCile = level.cil - vzdalenost;
        dalsiRada -= dz;
        const predKvizem = kviz && !kviz.postaveno && vzdalenost > kviz.z - 132;   // ~20 m volno před bránou se zvířaty
        if (dalsiRada <= 0 && doCile > 120 && !predKvizem) { rada(-110); dalsiRada = (nahoda(12, 17) + rychlost * 0.4) * level.hustota; }
        if (kviz && !kviz.postaveno && vzdalenost >= kviz.z - 110) {
          pridej('kviz', 1, -110, { volby: kviz.volby, spravna: kviz.volby.indexOf(kviz.zvire), zvire: kviz.zvire });
          kviz.postaveno = true; dalsiRada = Math.max(dalsiRada, 20);   // a ~20 m volno za ní
        }   // mezery kratší než dřív (15–22), bez hluchých úseků
        if (!branaPostavena && doCile <= 110) { pridej('brana', 1, -doCile); branaPostavena = true; }

        const ruka = rezim === 'kamera' && P.ruka;
        for (let i = objekty.length - 1; i >= 0; i--) {
          const o = objekty[i];
          o.z += dz; o.mesh.position.z = o.z;
          if (o.typ === 'mince' || o.typ === 'hvezda') o.mesh.rotation.y += dt * 2.5;   // pomaleji, ať je obrázek na minci vidět
          if (o.jezdi) { const k = (Math.sin(casHry * 2.2 + o.jezdi.faze) + 1) / 2; o.mesh.position.x = DRAHY[o.jezdi.od] + (DRAHY[o.jezdi.do] - DRAHY[o.jezdi.od]) * k; }
          if (o.typ === 'kviz') {
            if (!o.ohlaseno && o.z > -60) { o.ohlaseno = true; ctx.kviz?.({ faze: 'otazka', zvire: o.zvire, misto: level.jmeno }); }
            if (!o.hotovo && o.z > -0.3) {
              o.hotovo = true;
              const ok = hrac.draha === o.spravna;
              o.cedule.forEach((c, j) => { if (j === o.spravna) c.scale.setScalar(1.25); else c.visible = false; });
              if (ok) { mince += 5; SFX.hvezda(); jiskry.vystrel(new THREE.Vector3(DRAHY[o.spravna], 3.2, -0.5), '#ffd23f', 40, 7, 1.0); ctx.banner('+5', '#ffd23f'); }
              else SFX.tik?.();
              ctx.kviz?.({ faze: 'vysledek', ok, zvire: o.zvire, misto: level.jmeno });
            }
            if (o.hotovo) o.cedule[o.spravna].rotation.y += dt * 4;
          } else
          if (o.typ === 'brana') { if (o.z > 0 && !konecHlasen) { konecHlasen = true; konecAnim = 'cheer'; SFX.vyhra(); jiskry.vystrel(new THREE.Vector3(hrac.x, 2, -1), '#ffd23f', 40, 7, 1.2); ctx.konec({ vyhra: true, mince, srdce: hrac.srdce, vzdalenost }); } }
          else if (!o.hotovo && Math.abs(o.z) < 0.7 && Math.abs(hrac.x - o.mesh.position.x) < 1.0) {
            if (o.typ === 'mince' && hrac.y < 1.6) { o.hotovo = true; mince++; SFX.mince(); jiskry.vystrel(o.mesh.position, '#ffd23f', 6, 3, 0.4); scene.remove(o.mesh); }
            else if (o.typ === 'hvezda' && (o.zem || hrac.y > 0.7 || ruka)) { o.hotovo = true; mince += 3; SFX.hvezda(); jiskry.vystrel(o.mesh.position, '#ff9be8', 16, 5, 0.7); scene.remove(o.mesh); ctx.banner('+3', '#ff7ae0'); }
            else if (o.typ === 'nizky' || o.typ === 'vysoky' || o.typ === 'bedna') {
              const narazil = o.typ === 'nizky' ? hrac.y < 0.82 : o.typ === 'vysoky' ? !hrac.drep || hrac.y > 0.3 : true;
              if (narazil && hrac.nesmrtelny === 0) {
                o.hotovo = true; hrac.srdce--; hrac.nesmrtelny = 1.6; otres = 0.35; SFX.zasah(); ctx.zasah();
                jiskry.vystrel(new THREE.Vector3(hrac.x, 1, 0), '#ffffff', 14, 5, 0.5);
                if (hrac.srdce <= 0 && !konecHlasen) { konecHlasen = true; konecAnim = 'defeat'; SFX.prohra(); ctx.konec({ vyhra: false, mince, srdce: 0, vzdalenost }); }
              } else if (!narazil) o.hotovo = true;
            }
          }
          // mince a hvězdy, které dítě minulo, hned zmizí — jinak proletěly těsně u kamery a zakryly obraz (27. 11.)
          if (o.z > 9 || ((o.typ === 'mince' || o.typ === 'hvezda') && o.z > 1.2)) { scene.remove(o.mesh); objekty.splice(i, 1); }
        }
        if (level.nekonecny) {
          const ns = Math.floor(vzdalenost / 350) % SVETY.length;
          if (ns !== svetIndex) { prepniSvet(ns); SFX.svet(); ctx.banner(tn(svet.jmeno), '#ffffff'); }
        }
        jiskry.aktualizuj(dt, dz);
      } else jiskry.aktualizuj(dt, 0);

      const pohyb = stav === 'hra' ? rychlost * dt : (stav === 'konec' ? 0 : 3 * dt);
      if (stav !== 'hra' && stav !== 'konec') cestaTex.offset.y += pohyb / 10;
      dalsiDekorace -= pohyb;
      for (let i = dekorace.length - 1; i >= 0; i--) { const d = dekorace[i]; d.position.z += pohyb; if (d.position.z > 10) { scene.remove(d); dekorace.splice(i, 1); } }
      if (dalsiDekorace <= 0) { pridejDekoraci(-140); dalsiDekorace = 3.2; }

      const k = Math.min(1, dt * 2.5);
      nebe.prechod(svet.nahore, svet.dole, k); zemMat.color.lerp(cil.zem, k); scene.fog.color.lerp(cil.mlha, k);

      animuj(dt, stav === 'nahled' ? 'nahled' : stav);
      otres = Math.max(0, otres - dt);
      camera.position.set(KAM.x + hrac.x * 0.35 + (Math.random() - 0.5) * otres, KAM.y + hrac.y * 0.25 + (Math.random() - 0.5) * otres, KAM.z);
      camera.lookAt(hrac.x * 0.5, 1.3 + hrac.y * 0.3, -6);
      camera.fov = 62 + Math.max(0, rychlost - 9) * 0.6; camera.updateProjectionMatrix();
      nebe.mesh.position.copy(camera.position);
      slunce.position.set(hrac.x + 7, 14, 6); slunce.target.position.set(hrac.x, 0, -4);
    },
    skocNa(m) { vzdalenost = m; },
    // jen pro zkoušení: co je před hráčem
    ladeni: () => ({ x: hrac.x, y: hrac.y, draha: hrac.draha, srdce: hrac.srdce, vzdalenost, konec: konecHlasen, pred: objekty.filter(o => !o.hotovo && o.z < 0.7 && o.z > -30).map(o => ({ typ: o.typ, x: o.mesh.position.x, z: o.z, jezdi: !!o.jezdi, sp: o.spravna })) }),
    klavesaSim(code) { api.klavesa({ code, preventDefault() {} }); },
    ukoncit() { if (!konecHlasen) { konecHlasen = true; konecAnim = 'defeat'; SFX.prohra(); ctx.konec({ vyhra: false, mince, srdce: hrac.srdce, vzdalenost }); } },
  };
  prepniSvet(0, true);
  return api;
}
