// Příběh běhu „Závod kolem světa“ (6. 12. 2026): mapa světa se zastávkami, scény s Mo a Liškou, háček na další kapitolu.
// Mo závod pořádá (proto sám neběží), všechny postavy jsou závodníci, Liška Šibalka podvádí zkratkami.
// Konec kapitoly 1 (7. 12.): Liška prohraje a chce odvetu. Skamarádí se až úplně na konci příběhu (scéna 'finale',
// zatím se nehraje — přijde na konec kapitoly 2).
// 9. 12. odpoledne: kapitola 1 = 6 levelů zdarma (přibylo Japonsko). Kapitoly 2 a 3 + nekonečný běh = „plná verze“.
// Zámek zatím nic neprodává: rodič odpoví na příklad a plná verze se odemkne; měří se zájem (GoatCounter) — viz main.js.
// Skutečné placení: hra je veřejná na GitHubu, zámek v ní obejde každý → placená verze musí být zvlášť (soubor po zaplacení).
import { t, tn } from './i18n.js';
import { LEVELY } from './beh.js';

// x, y = místo na mapě (plátno 1000 × 560)
// Hra je pro celý svět: zastávky jsou místa, která pozná každý (7. 12.: Šumava → Kanada, Sopka → Havaj).
// Každý level na jiném kontinentu. 8. 12.: trasa jde jedním směrem na východ, opravdu kolem zeměkoule —
// Kanada → Alpy (Evropa) → Sahara (Afrika) → přes Asii a Tichý oceán na Havaj → raketou na Měsíc.
// pres = úsek vede přes okraj mapy (zeměkoule je kulatá): odejde vpravo a přijde zleva.
// Podklad je namalovaná mapa mapa/svet.webp (bez textu, ať funguje ve všech jazycích); souřadnice sedí na ni.
// ohyb = jak moc se trasa k zastávce prohne (záporně nahoru); karta = pohlednice v mapa/karta-*.webp;
// kp = kam se na mapě připne malá pohlednice (posun levého horního rohu od zastávky); hled = střed kroužku
// při hledání na mapě, když namalované místo není přesně pod zastávkou; sl = posun samolepky zvířete (výchozí vpravo nahoře).
export const START = { x: 300, y: 186 };
export const ZASTAVKY = [
  { level: 0, x: 215, y: 150, ikona: '🌲', ohyb: -30, karta: 'kanada', kontinent: 'story.amNorth', kp: [-112, -78] },
  { level: 1, x: 521, y: 206, ikona: '🏔️', ohyb: -60, karta: 'alpy', lumparna: 'koule', tx: 'z2', kontinent: 'story.europe', kp: [6, -96], sl: [-86, -44] },
  { level: 2, x: 475, y: 290, ikona: '🐪', ohyb: 10, karta: 'sahara', lumparna: 'pisek', tx: 'z1', kontinent: 'story.africa', kp: [-118, -4], sl: [-27, 52] },
  { level: 3, x: 868, y: 226, ikona: '🗻', ohyb: -30, karta: 'japonsko', lumparna: 'pisek', lp: { barvy: ['#ffb7d5', '#ff8fbf', '#ffffff'] }, tx: 'zjp', kontinent: 'story.asia', kp: [-36, 40], sl: [30, -66] },
  { level: 4, x: 62, y: 262, ikona: '🏝️', ohyb: -20, pres: 245, karta: 'havaj', lumparna: 'lava', tx: 'z3', kontinent: 'story.pacific', kp: [-40, 64] },
  { level: 5, x: 900, y: 104, ikona: '🌙', ohyb: -260, karta: 'mesic', lumparna: 'raketa', tx: 'z4', tx3: 'z4c', kontinent: 'story.space', kp: [-128, -86], hled: [936, 52] },
  // kapitola 2 „Závod domů“ (9. 12.): z Měsíce zpátky na Zemi a pořád na západ — Austrálie, Asie, Afrika, Jižní Amerika
  { level: 6, x: 842, y: 448, ikona: '🦘', ohyb: 0, karta: 'australie', lumparna: 'pisek', lp: { barvy: ['#c2502a', '#e07a3a'] }, tx: 'z5', kontinent: 'story.australia', kp: [-118, 10] },
  { level: 7, x: 772, y: 244, ikona: '🐼', ohyb: -10, karta: 'cina', lumparna: 'pisek', lp: { barvy: ['#ff3b5c', '#ffd23f', '#4ff3ff', '#b06bff'] }, tx: 'z6', kontinent: 'story.asia', kp: [36, -20] },
  { level: 8, x: 672, y: 300, ikona: '🐘', ohyb: -20, karta: 'indie', lumparna: 'koule', lp: { barva: '#ffb02e' }, tx: 'z7', kontinent: 'story.asia', kp: [-40, 40] },
  { level: 9, x: 566, y: 262, ikona: '🐊', ohyb: -20, karta: 'egypt', lumparna: 'lava', lp: { barva: '#2f9fe8', svit: '#7fd4ff' }, tx: 'z8', kontinent: 'story.africa', kp: [-10, 60] },
  { level: 10, x: 318, y: 346, ikona: '🦜', ohyb: 70, karta: 'amazonie', lumparna: 'koule', lp: { barva: '#7a4a25' }, tx: 'z9', kontinent: 'story.amSouth', kp: [-120, 10], sl: [22, 18] },
  // kapitola 3 „Velké finále“ (9. 12.): na jih do Antarktidy, pak přes Evropu a oceán do cíle v New Yorku (tam, kde závod začal)
  // Antarktida na malované mapě není (je pod spodním okrajem), proto zastávka u spodního okraje; ohybX = prohnutí trasy do strany
  { level: 11, x: 420, y: 532, ikona: '🐧', ohyb: 20, karta: 'antarktida', lumparna: 'koule', lp: { barva: '#dff4ff' }, tx: 'z10', kontinent: 'story.antarctica', kp: [26, -40], sl: [-80, -50], hled: [420, 516] },
  { level: 12, x: 468, y: 162, ikona: '🗼', ohyb: 0, ohybX: -90, karta: 'pariz', lumparna: 'koule', lp: { barva: '#d9a05a' }, tx: 'z11', kontinent: 'story.europe', kp: [-120, -60], sl: [-70, -10], popisNahore: true },
  { level: 13, x: 424, y: 112, ikona: '🌋', ohyb: -20, karta: 'island', lumparna: 'lava', tx: 'z12', kontinent: 'story.europe', kp: [-110, -70], sl: [20, -50] },
  { level: 14, x: 284, y: 228, ikona: '🗽', ohyb: -30, karta: 'newyork', lumparna: 'pisek', lp: { barvy: ['#ffd23f', '#ffffff', '#ff3b5c'] }, tx: 'z13', kontinent: 'story.amNorth', kp: [-60, 40], sl: [-76, -10] },
];
// zvíře / věc pro samolepku na mapě (mapa/zvire-*.webp), stejné pořadí jako ZASTAVKY
export const ZVIRATA_ZASTAVEK = ['los', 'kozorozec', 'velbloud', 'makak', 'zelva', 'raketa', 'klokan', 'panda', 'slon', 'krokodyl', 'tukan', 'tucnak', 'croissant', 'papuchalk', 'taxi'];
// kapitoly: od–do = indexy zastávek, cil = scéna na konci
// kapitola 3 končí scénou 'finale' (Liška se omluví a skamarádí). zdarma = jen kapitola 1.
export const KAPITOLY = [{ od: 0, do: 6, cil: 'cil', nazev: 'story.ch1' }, { od: 6, do: 11, cil: 'cil2', nazev: 'story.ch2' }, { od: 11, do: 15, cil: 'finale', nazev: 'story.ch3' }];
export const kapitolaZastavky = i => Math.max(0, KAPITOLY.findIndex(k => i >= k.od && i < k.do));

// Scény: t = vteřina, kdy se ukáže bublina Mo; mo = obrázek z mo/; akce = co se při tom stane (main.js)
export const SCENY = {
  start: { delka: 7.8, kroky: [
    { t: 0, text: 'story.s1', mo: 'mava' },
    { t: 2.8, text: 'story.s2', mo: 'krci-ramena' },
    { t: 4.6, text: 'story.s3', mo: 'ukazuje-na-divaka' },
    { t: 5.6, text: 'story.go', mo: 'skok-ruce-nahoru', akce: 'start' },
    { t: 6.5, text: 'story.s4', mo: 'ukazuje-na-divaka' },
  ] },
  // lumpárny Lišky před zastávkami 2+ (jen poprvé); choreografie v beh.js lumparna(), texty story.<tx>a / <tx>b
  // kapitoly 2 a 3 používají stejné choreografie jako kapitola 1, jen s jinými barvami a věcmi (ZASTAVKY[i].lp)
  ...Object.fromEntries(ZASTAVKY.map((z, i) => [z, i]).filter(([z]) => z.lumparna).map(([z, i]) => ['z' + i, { delka: 5.4, kroky: [
    { t: 0, text: `story.${z.tx}a`, mo: 'ukazuje-na-divaka' },
    { t: 1.5, text: `story.${z.tx}b`, mo: 'krci-ramena' },
    { t: 3.6, text: z.tx3 ? `story.${z.tx3}` : 'story.chase', mo: 'skok-ruce-nahoru', akce: 'start' },
  ] }])),
  // konec kapitoly 1: hráč vyhraje poctivě, Liška prohraje a chce odvetu
  cil: { delka: 8.6, kroky: [
    { t: 0, text: 'story.c1', mo: 'ukazuje-na-divaka' },
    { t: 1.8, text: 'story.c2', mo: 'oslava-konfety', akce: 'oslava' },
    { t: 4.0, text: 'story.c3r', mo: 'krci-ramena' },
    { t: 6.2, text: 'story.c4r', mo: 'ukazuje-na-divaka' },
  ] },
  // konec kapitoly 2 (Amazonie): Liška zase prohraje a slibuje velké finále
  cil2: { delka: 8.6, kroky: [
    { t: 0, text: 'story.c1', mo: 'ukazuje-na-divaka' },
    { t: 1.8, text: 'story.c2b', mo: 'oslava-konfety', akce: 'oslava' },
    { t: 4.0, text: 'story.c3r2', mo: 'krci-ramena' },
    { t: 6.2, text: 'story.c4r2', mo: 'ukazuje-na-divaka' },
  ] },
  // úplný konec příběhu (po kapitole 3): Liška se omluví a skamarádí
  finale: { delka: 10, kroky: [
    { t: 0, text: 'story.c1', mo: 'ukazuje-na-divaka' },
    { t: 1.8, text: 'story.c2', mo: 'oslava-konfety', akce: 'oslava' },
    { t: 4.0, text: 'story.c3', mo: 'palec-nahoru' },
    { t: 6.2, text: 'story.c4', mo: 'skok-ruce-nahoru', akce: 'liska' },
    { t: 7.9, text: 'story.c5', mo: 'oslava-konfety', akce: 'oslava' },
  ] },
};

const el = (svg, html) => { svg.insertAdjacentHTML('beforeend', html); return svg.lastElementChild; };
const pozice = i => i < 0 ? START : ZASTAVKY[i];
// cesta mezi dvěma místy: prohnutá čára (na Měsíc velký oblouk přes severní pól)
function usek(a, b) {
  if (b.pres) {
    // přes okraj mapy: první půlka k pravému okraji (oblouk přes Asii), druhá od levého okraje k cíli
    const R = 1040, L = -40, y = b.pres;
    return `M${a.x},${a.y} Q${(a.x + R) / 2},${(a.y + y) / 2 + (b.ohyb ?? -18)} ${R},${y} M${L},${y} Q${(L + b.x) / 2},${(y + b.y) / 2} ${b.x},${b.y}`;
  }
  const mx = (a.x + b.x) / 2 + (b.ohybX || 0), my = (a.y + b.y) / 2 + (b.ohyb ?? -18);
  return `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`;
}
// bod na cestě z a do b (e = 0…1); úsek přes okraj mapy jde vpravo ven a zleva zpátky
function naCeste(a, b, e, pres) {
  if (!pres) return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
  const R = 1060, L = -60;
  if (e < 0.5) { const k = e * 2; return { x: a.x + (R - a.x) * k, y: a.y + (pres - a.y) * k }; }
  const k = (e - 0.5) * 2; return { x: L + (b.x - L) * k, y: pres + (b.y - pres) * k };
}

/**
 * Nakreslí mapu. hotovo = kolik zastávek kapitoly 1 je dohraných; kdo = obrázek hráče (🧒…);
 * posun = index právě dohrané zastávky — hráč na ni přeskáče z předchozí (animace), jinak null.
 * karty = indexy zastávek, jejichž pohlednici už hráč připnul; naZastavku(i) = klik na dohranou nebo další zastávku.
 */
export function kresliMapu(svg, { hotovo, viditelne = KAPITOLY[0].do, kdo, posun = null, kamaradi = false, karty = [], naZastavku }) {
  svg.innerHTML = '';
  svg.setAttribute('viewBox', '0 0 1000 560');
  // namalovaná mapa světa (moře, kontinenty, les v Kanadě, poušť, Alpy, sopka na Havaji, Měsíc)
  el(svg, `<defs><clipPath id="mOkraj"><rect width="1000" height="560" rx="28"/></clipPath></defs>`);
  el(svg, `<image href="mapa/svet.webp" width="1000" height="560" preserveAspectRatio="xMidYMid slice" clip-path="url(#mOkraj)"/>`);

  // zamčené kapitoly: jen tečky se zámkem bez trasy (trasa by se křížila s odemčenou a mátla)
  const zamek = z => el(svg, `<g opacity=".7"><circle cx="${z.x}" cy="${z.y}" r="15" fill="#5d6a86" stroke="#fff" stroke-width="3"/><text x="${z.x}" y="${z.y + 5}" font-size="13" text-anchor="middle">🔒</text></g>`);
  if (viditelne < ZASTAVKY.length) ZASTAVKY.slice(viditelne).forEach(zamek);
  const kap = kapitolaZastavky(Math.min(hotovo, viditelne - 1));   // kapitola, která se právě hraje

  // trasa odemčených kapitol (dohraná část zlatě)
  for (let i = 0; i < viditelne; i++) {
    const a = pozice(i - 1), b = ZASTAVKY[i], hot = i < hotovo;
    const stara = i < KAPITOLY[kap].od;   // trasa dohraných kapitol jen slabě, ať se nekříží s novou
    el(svg, `<path d="${usek(a, b)}" fill="none" stroke="${hot ? '#ffd23f' : '#ffffff'}" stroke-width="${hot ? (stara ? 5 : 9) : 6}" stroke-dasharray="${hot ? '1 0' : '2 13'}" stroke-linecap="round" opacity="${stara ? 0.35 : 1}"/>`);
  }
  el(svg, `<text x="${START.x + 4}" y="${START.y - 16}" font-size="30" text-anchor="middle">🚩</text>`);
  el(svg, `<text class="mapaKapitola" x="${kap === 2 ? 210 : 330}" y="540" text-anchor="middle">${t(KAPITOLY[kap].nazev)}</text>`);
  // připnuté pohlednice (pod zastávkami, ať nezakrývají klikací body)
  for (const i of karty) {
    const z = ZASTAVKY[i]; if (!z) continue;
    const [dx, dy] = z.kp, r = (i % 2 ? 6 : -6);
    el(svg, `<g class="mapaKarta" transform="translate(${z.x + dx},${z.y + dy}) rotate(${r} 37 26)">
      <rect x="2" y="4" width="74" height="54" rx="5" fill="rgba(0,0,0,.25)"/><rect width="74" height="54" rx="5" fill="#fffdf6"/>
      <image href="mapa/karta-${z.karta}.webp" x="4" y="4" width="66" height="44" preserveAspectRatio="xMidYMid slice"/>
      <circle cx="37" cy="3" r="5" fill="#e23b3b" stroke="#fff" stroke-width="1.5"/></g>`);
  }
  // samolepka zvířete u dohrané zastávky (9. 12.): mapa se postupně zaplní zvířaty z celého světa
  for (let i = 0; i < Math.min(hotovo, viditelne); i++) {
    const z = ZASTAVKY[i], [sx, sy] = z.sl || [18, -64];
    if (!ZVIRATA_ZASTAVEK[i]) continue;
    el(svg, `<image class="mapaSamolepka" href="mapa/zvire-${ZVIRATA_ZASTAVEK[i]}.webp" x="${z.x + sx}" y="${z.y + sy}" width="54" height="54"/>`);
  }
  ZASTAVKY.slice(0, viditelne).forEach((z, i) => {
    const stav = i < hotovo ? 'hotovo' : i === hotovo ? 'dalsi' : 'zamceno';
    const c = i - KAPITOLY[kapitolaZastavky(i)].od + 1;   // číslo zastávky v kapitole
    const g = el(svg, `<g class="mapaBod ${stav}" data-i="${i}">
      <circle cx="${z.x}" cy="${z.y}" r="${stav === 'dalsi' ? 30 : 26}" fill="${stav === 'hotovo' ? '#ffd23f' : stav === 'dalsi' ? '#ffffff' : '#c9d3ea'}" stroke="${stav === 'zamceno' ? '#fff' : '#c4501a'}" stroke-width="4"/>
      <text x="${z.x}" y="${z.y + 10}" font-size="28" text-anchor="middle" opacity="${stav === 'zamceno' ? 0.55 : 1}">${z.ikona}</text>
      <text class="mapaPopis" x="${z.x}" y="${z.popisNahore ? z.y - 38 : z.y + 50}" text-anchor="middle">${c}. ${tn(LEVELY[z.level].jmeno)}</text></g>`);
    if (stav !== 'zamceno') { g.style.cursor = 'pointer'; g.addEventListener('click', () => naZastavku?.(i)); }
  });

  // figurky: hráč stojí na poslední dohrané zastávce, Liška je o zastávku napřed (po cíli stojí vedle hráče jako kamarádka)
  const hrac = el(svg, `<g class="figurka"><circle r="21" fill="#ff4d8d" stroke="#fff" stroke-width="4"/><text y="9" font-size="24" text-anchor="middle">${kdo || '🧒'}</text></g>`);
  const liska = el(svg, `<g class="figurka"><circle r="19" fill="#ff8a1f" stroke="#fff" stroke-width="4"/><text y="8" font-size="22" text-anchor="middle">🦊</text></g>`);
  const misto = (g, p, dx = 0, dy = 0) => g.setAttribute('transform', `translate(${p.x + dx},${p.y + dy})`);
  const hracNa = i => [pozice(i), -26, -30], liskaNa = i => kamaradi ? [pozice(i), 26, -30] : [pozice(Math.min(i + 1, viditelne - 1)), 24, -32];
  const konecne = hotovo - 1;
  if (posun === null) { misto(hrac, ...hracNa(konecne)); misto(liska, ...liskaNa(konecne)); return Promise.resolve(); }
  // animace: hráč přeskáče z předchozí zastávky na právě dohranou, Liška uteče o kus dál
  return new Promise(hotovoAnim => {
    const [a, adx, ady] = hracNa(posun - 1), [b, bdx, bdy] = hracNa(posun);
    const [la, ladx, lady] = liskaNa(posun - 1), [lb, lbdx, lbdy] = liskaNa(posun);
    const t0 = performance.now(), D = 1600;
    misto(hrac, a, adx, ady); misto(liska, la, ladx, lady);
    const krok = ted => {
      const k = Math.min(1, (ted - t0) / D), e = k * k * (3 - 2 * k), hop = -Math.abs(Math.sin(k * Math.PI * 4)) * 22;
      const ph = naCeste({ x: a.x + adx, y: a.y + ady }, { x: b.x + bdx, y: b.y + bdy }, e, b.pres && b !== a ? b.pres : 0);
      hrac.setAttribute('transform', `translate(${ph.x},${ph.y + hop})`);
      const kl = Math.min(1, Math.max(0, (ted - t0 - 500) / 900)), el2 = kl * kl * (3 - 2 * kl);
      const pl = naCeste({ x: la.x + ladx, y: la.y + lady }, { x: lb.x + lbdx, y: lb.y + lbdy }, el2, lb.pres && lb !== la ? lb.pres : 0);
      liska.setAttribute('transform', `translate(${pl.x},${pl.y - Math.abs(Math.sin(kl * Math.PI * 3)) * 16})`);
      if (k < 1 || kl < 1) requestAnimationFrame(krok); else hotovoAnim();
    };
    requestAnimationFrame(krok);
  });
}

// ---- Najdi na mapě (8. 12.): dítě samo najde, kam pohlednice patří ----
// Učí mapu světa bez čtení: na pohlednici je poušť / sníh / sopka a dítě hledá stejnou krajinu na namalované mapě.
// Na mapě zůstane jen malba a tři otazníky: správné místo a dvě místa s úplně jinou krajinou (aby šlo uhodnout podle obrázku).
const MISTA = { gronsko: { x: 380, y: 66 }, amazonie: { x: 312, y: 352 }, australie: { x: 858, y: 446 }, sahara: { x: 475, y: 290 }, kanada: { x: 215, y: 150 } };
const NAVNADY = { kanada: ['sahara', 'australie'], alpy: ['amazonie', 'australie'], sahara: ['gronsko', 'amazonie'], havaj: ['gronsko', 'sahara'], mesic: ['amazonie', 'australie'],
  australie: ['gronsko', 'amazonie'], cina: ['sahara', 'gronsko'], indie: ['gronsko', 'kanada'], egypt: ['gronsko', 'amazonie'], amazonie: ['sahara', 'gronsko'],
  japonsko: ['sahara', 'amazonie'], antarktida: ['sahara', 'amazonie'], pariz: ['australie', 'gronsko'], island: ['sahara', 'australie'], newyork: ['amazonie', 'australie'] };
/** Nakreslí hledání pro zastávku i. spravne(chyb) = našlo (chyb = kolikrát se spletlo), chyba() = ťuklo vedle. */
export function hledejNaMape(svg, i, { spravne, chyba }) {
  const z = ZASTAVKY[i];
  svg.innerHTML = '';
  svg.setAttribute('viewBox', '0 0 1000 560');
  el(svg, `<defs><clipPath id="mOkraj"><rect width="1000" height="560" rx="28"/></clipPath></defs>`);
  el(svg, `<image href="mapa/svet.webp" width="1000" height="560" preserveAspectRatio="xMidYMid slice" clip-path="url(#mOkraj)"/>`);
  const [hx, hy] = z.hled || [z.x, z.y];   // Měsíc je namalovaný kousek vedle zastávky
  const cile = [{ x: hx, y: hy, ok: true }, ...(NAVNADY[z.karta] || []).map(k => ({ ...MISTA[k], ok: false }))].sort(() => Math.random() - 0.5);
  let chyb = 0, hotovo = false;
  for (const c of cile) {
    // průhledný kroužek, ať je krajina pod ním vidět (podle ní se hádá), otazník jen malý v rohu
    // + neviditelný větší kruh: na telefonu je mapa malá a dětský prst netrefí jen ten kroužek
    const g = el(svg, `<g class="mapaHledej" style="cursor:pointer"><circle cx="${c.x}" cy="${c.y}" r="44" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="6" stroke-dasharray="14 8"/>
      <circle class="znacka" cx="${c.x + 34}" cy="${c.y - 34}" r="17" fill="#c4501a" stroke="#fff" stroke-width="3"/>
      <text x="${c.x + 34}" y="${c.y - 26}" font-size="22" font-weight="800" text-anchor="middle" fill="#fff">?</text>
      <circle class="dotyk" cx="${c.x}" cy="${c.y}" r="78" fill="transparent"/></g>`);
    g.addEventListener('click', () => {
      if (hotovo || g.classList.contains('vedle')) return;
      const kruh = g.querySelector('circle'), znacka = g.querySelector('.znacka'), znak = g.querySelector('text');
      if (c.ok) {
        hotovo = true; g.classList.add('trefa'); kruh.setAttribute('stroke', '#3fbf5f'); kruh.setAttribute('stroke-dasharray', '1 0'); kruh.setAttribute('fill', 'rgba(63,191,95,.18)');
        znacka.setAttribute('fill', '#3fbf5f'); znak.textContent = '✓';
        for (const jiny of svg.querySelectorAll('.mapaHledej:not(.trefa)')) jiny.style.opacity = '.2';   // ať vynikne správné místo
        spravne(chyb);
      } else {
        chyb++; g.classList.add('vedle'); kruh.setAttribute('stroke', '#ff6b6b'); znacka.setAttribute('fill', '#ff6b6b'); znak.textContent = '✗';
        chyba();
      }
    });
  }
}

// rodičovská brána: jednoduchý příklad, který malé dítě nespočítá (a + b, obě čísla 6–9)
export function novaOtazka() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), spravne = a + b;
  const moznosti = [spravne, spravne + 1 + Math.floor(Math.random() * 2), spravne - 1 - Math.floor(Math.random() * 2)].sort(() => Math.random() - 0.5);
  return { a, b, spravne, moznosti };
}
