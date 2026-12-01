// Režim LET: proleť kruhy na trati. Mávnutí = vzlet, náklon rukou = zatáčka, roztažené ruce = plachtění,
// ruce u těla dolů = střemhlav, „kuře“ (dlaně u ramen, mávání lokty) = turbo.
import { THREE, nahoda, omez, toon, svit, obrys, stin, vytvorNebe, svetla, castice, novaKamera, SFX } from './zaklad.js';
import { dilyProInstance } from './priroda.js';
import { LETCI, KOSTATA } from './postavy.js';
import { t } from './i18n.js';

// ---- šum pro krajinu ----
function hash(ix, iy) { let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 5; i++) { s += a * noise(x * f, y * f); f *= 2; a *= 0.5; } return s / 0.96875; }
const smooth = (a, b, x) => { const t = omez((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Každý level přidá jednu novinku a pomoc s mířením postupně slábne.
// kanon/jeskyne/sloupy = prostředí, vitr = boční vítr, pohyb = kruhy se hýbou, velikost = velikost kruhů,
// pomoc = jak moc hra sama stáčí k dalšímu kruhu (1 = hodně), navod = pohyby, které se v levelu naučí s panáčkem.
const Z = { typ: 'kruhy', more: 0, vlny: 14, vitr: 0, pohyb: 0, velikost: 1, pomoc: 1, rychlost: 30, navod: [] };
export const LEVELY = [
  { ...Z, jmeno: 'Údolí', kruhu: 8, potreba: 5, posun: 0, nahore: '#3f9cff', dole: '#d6f0ff', amp: 22, vyska: 55, velikost: 1.25, rychlost: 28, navod: ['mav', 'zatacka'] },
  { ...Z, jmeno: 'Jezera', kruhu: 10, potreba: 6, posun: 37, more: 22, nahore: '#4a8dff', dole: '#e2f3ff', amp: 40, vyska: 42, vlny: 24, velikost: 1.1, pomoc: 0.9, navod: ['strmhlav'] },
  { ...Z, jmeno: 'Kaňon', kanon: true, kruhu: 11, potreba: 8, posun: 81, nahore: '#ff9e5a', dole: '#ffe1b8', amp: 14, vyska: 32, velikost: 1.05, pomoc: 0.85 },
  { ...Z, jmeno: 'Jeskyně', jeskyne: true, kruhu: 11, potreba: 8, posun: 120, nahore: '#7a6cff', dole: '#e0dcff', amp: 0, vyska: 45, vlny: 0, pomoc: 0.8 },
  { ...Z, jmeno: 'Sloupy', sloupy: true, kruhu: 12, potreba: 9, posun: 201, more: 8, nahore: '#2f86ff', dole: '#cfeaff', amp: 35, vyska: 50, pomoc: 0.7, navod: ['kure'] },
  { ...Z, vlny: 20, strmost: 1.3, jmeno: 'Vítr', kruhu: 12, potreba: 9, posun: 640, nahore: '#5fa8ff', dole: '#e8f6ff', amp: 30, vyska: 50, vitr: 9, pomoc: 0.6 },
  { ...Z, vlny: 22, strmost: 1.4, jmeno: 'Tančící kruhy', kruhu: 12, potreba: 9, posun: 333, nahore: '#ff7fb0', dole: '#ffe6f2', amp: 35, vyska: 50, pohyb: 9, pomoc: 0.55, dravec: [4, 10] },
  { ...Z, vlny: 22, strmost: 1.5, jmeno: 'Malé kruhy', kruhu: 14, potreba: 10, posun: 410, more: 10, nahore: '#2b7bff', dole: '#d3ecff', amp: 38, vyska: 48, velikost: 0.8, pomoc: 0.45, rychlost: 33 },
  { ...Z, vlny: 20, strmost: 1.5, jmeno: 'Bouře', kanon: true, kruhu: 13, potreba: 10, posun: 470, nahore: '#34405e', dole: '#a4b0c8', amp: 16, vyska: 34, vitr: 7, pohyb: 6, velikost: 0.9, pomoc: 0.45, dravec: [3, 10] },
  { ...Z, vlny: 24, strmost: 1.4, jmeno: 'Finále', sloupy: true, jeskyne: true, kruhu: 15, potreba: 12, posun: 700, nahore: '#ffb347', dole: '#fff0d6', amp: 18, vyska: 50, vitr: 6, pohyb: 7, velikost: 0.85, pomoc: 0.35, rychlost: 34 },
  // bonus (26. 11.): svítící mřížka v noci, honička s dravcem — nenáročné na výkon (žádné stromy ani terén)
  { ...Z, vlny: 22, strmost: 1.5, jmeno: 'Neon', neon: true, kruhu: 14, potreba: 10, posun: 900, nahore: '#12002e', dole: '#3d0b5c', amp: 30, vyska: 40, pohyb: 4, velikost: 0.9, pomoc: 0.45, rychlost: 33, dravec: [3, 11] },
];
export const VOLNY = { ...Z, jmeno: 'Volný let', typ: 'volny', kruhu: Infinity, potreba: 0, posun: 0, more: 0, nahore: '#3f9cff', dole: '#d6f0ff', amp: 0, vyska: 70 };

// Režim KOŠTĚ: stejný motor, ale závod se soupeři. Kruh = zrychlení, balónky se sestřelují kouzlem.
// souperu = kolik jezdců závodí proti tobě; vyhráváš, když nejsi poslední (hvězdy podle místa).
const ZK = { ...Z, potreba: 0, souperu: 3, rychlost: 30 };
export const LEVELY_KOSTE = [
  { ...ZK, jmeno: 'Kouzelná louka', kruhu: 10, souperu: 2, posun: 0, nahore: '#3f9cff', dole: '#d6f0ff', amp: 22, vyska: 55, velikost: 1.3, rychlost: 28, navod: ['naklon', 'nahoru', 'turboKoste'] },
  { ...ZK, jmeno: 'Jezerní závod', kruhu: 11, souperu: 2, posun: 37, more: 22, nahore: '#4a8dff', dole: '#e2f3ff', amp: 40, vyska: 42, vlny: 24, velikost: 1.15, pomoc: 0.9 },
  { ...ZK, jmeno: 'Kaňon', kanon: true, kruhu: 12, posun: 81, nahore: '#ff9e5a', dole: '#ffe1b8', amp: 14, vyska: 32, velikost: 1.1, pomoc: 0.85 },
  { ...ZK, jmeno: 'Kamenné sloupy', sloupy: true, kruhu: 12, posun: 201, more: 8, nahore: '#2f86ff', dole: '#cfeaff', amp: 35, vyska: 50, pomoc: 0.75 },
  { ...ZK, vlny: 18, strmost: 1.4, jmeno: 'Větrná pláň', kruhu: 13, posun: 640, nahore: '#5fa8ff', dole: '#e8f6ff', amp: 30, vyska: 50, vitr: 7, pomoc: 0.65 },
  { ...ZK, vlny: 20, strmost: 1.5, jmeno: 'Tančící kruhy', kruhu: 13, posun: 333, nahore: '#ff7fb0', dole: '#ffe6f2', amp: 35, vyska: 50, pohyb: 7, pomoc: 0.6 },
  { ...ZK, vlny: 20, strmost: 1.5, jmeno: 'Bouřkový kaňon', kanon: true, kruhu: 13, posun: 470, nahore: '#34405e', dole: '#a4b0c8', amp: 16, vyska: 34, vitr: 6, velikost: 0.95, pomoc: 0.5 },
  { ...ZK, vlny: 22, strmost: 1.5, jmeno: 'Velké finále', sloupy: true, kruhu: 15, posun: 700, nahore: '#ffb347', dole: '#fff0d6', amp: 18, vyska: 50, pohyb: 5, velikost: 0.95, pomoc: 0.45, rychlost: 32 },
];
export const VOLNY_KOSTE = { ...VOLNY, jmeno: 'Volné létání', souperu: 0 };
// Obtížnost volného letu a volného létání (27. 11.): s každým kruhem rychlejší, kruhy menší a dál od sebe do stran.
// rychlost = na začátku, zrychleni = o kolik za kruh (strop +16), polomer = velikost kruhu na začátku, zuzeni = o kolik menší za kruh,
// rozptyl = jak daleko do stran se kruhy objevují, pomoc = jak moc hra sama stáčí ke kruhu
export const OBTIZNOSTI_LET = {
  lehky: { rychlost: 24, zrychleni: 0.12, polomer: 13, zuzeni: 0.03, rozptyl: 35, pomoc: 0.8 },
  stredni: { rychlost: 30, zrychleni: 0.25, polomer: 10, zuzeni: 0.06, rozptyl: 60, pomoc: 0.5 },
  tezky: { rychlost: 33, zrychleni: 0.4, polomer: 9, zuzeni: 0.08, rozptyl: 90, pomoc: 0.3 },
};

// Udělá z postavičky průhledného „ducha“: vlastní kopie materiálů (sdílené se nesmí měnit), bez obrysu a stínu.
function zduchovat(g) {
  g.traverse(o => {
    if (!o.isMesh || o.userData.duch) return;
    o.userData.duch = true; o.castShadow = false;
    if (o.userData.bezObrysu) { o.visible = false; return; }
    o.material = [].concat(o.material).map(m => { const c = m.clone(); c.transparent = true; c.opacity = 0.38; c.depthWrite = false; if (c.color) c.color.lerp(new THREE.Color('#bfe9ff'), 0.45); return c; });
    if (o.material.length === 1) o.material = o.material[0];
  });
}

export function vytvorLet(ctx, varianta = 'let') {
  const KOSTE = varianta === 'koste';          // závod na koštěti: jiné ovládání, soupeři, balónky, kouzlo
  const SKINY = KOSTE ? KOSTATA : LETCI;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#d6f0ff', 350, 1500);
  const camera = novaKamera(70);
  const nebe = vytvorNebe(scene);
  const { slunce } = svetla(scene);
  slunce.shadow.camera.left = slunce.shadow.camera.bottom = -25; slunce.shadow.camera.right = slunce.shadow.camera.top = 25;
  const jiskry = castice(scene, 160);
  const ohnostroj = castice(scene, 420, 1.3, 7);   // velké jiskry na oslavu v cíli
  const voda = new THREE.Mesh(new THREE.PlaneGeometry(20000, 20000), new THREE.MeshToonMaterial({ color: '#3a9be0', transparent: true, opacity: 0.88 }));
  voda.rotation.x = -Math.PI / 2; scene.add(voda);

  let level = LEVELY[0], svetSkupina = null, vyskaTerenu = () => 0;
  let drahaX = () => 0, drahaY = () => 50;
  const kruhy = [], sloupy = [], tunely = [];
  let dalsiKruh = 0, sebrano = 0, konecT = -1, rezim = 'klavesy', postava = null, cas = 0;
  let cekaVysledek = null, zCil = -Infinity, cilBrana = null, vyhraTed = false, dalsiRachejtle = 0, vTunelu = 0;
  // čas levelu a záznam dráhy pro „ducha“ (průhledný pták, který letí tvůj nejlepší let)
  let casLevelu = 0, zaznam = [], zaznamT = 0, duch = null, duchStopa = null, duchKontrola = 0, nejlepsi = 0;
  const KROK_ZAZNAMU = 0.1;
  const T_POLOMER = 18, T_DRZI = 12.5;            // trubice: poloměr stěny a kde tě začne jemně držet
  // směr trati v místě z (úhel, kterým se letí „správně“ dopředu)
  const smerTrati = z => Math.atan2(-(drahaX(z - 5) - drahaX(z + 5)), 10);
  // šachovnice na cílovou bránu
  const sachTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 16; const k = c.getContext('2d');
    for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { k.fillStyle = (x + y) % 2 ? '#111111' : '#ffffff'; k.fillRect(x * 4, y * 4, 4, 4); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  function postavCil(z) {
    const g = new THREE.Group();
    const x = drahaX(z), y = drahaY(z);
    const kruh = new THREE.Mesh(new THREE.TorusGeometry(15, 1.8, 14, 48), new THREE.MeshBasicMaterial({ map: sachTex }));
    g.add(kruh);
    const zare = new THREE.Mesh(new THREE.TorusGeometry(17.2, 0.6, 8, 48), svit('#ffd23f', 1)); g.add(zare);
    // dvě tyče se šachovnicovými vlajkami po stranách
    for (const sx of [-1, 1]) {
      const tyc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 40, 8), toon('#ffffff')); tyc.position.set(sx * 19.5, 0, 0); g.add(tyc);
      const vl = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshBasicMaterial({ map: sachTex.clone(), side: THREE.DoubleSide }));
      vl.material.map.repeat.set(1.4, 1.5); vl.position.set(sx * 16, 17, 0); vl.userData.vlajka = sx; g.add(vl);
    }
    g.position.set(x, y, z);
    g.rotation.y = smerTrati(z);
    return g;
  }

  // ---- svět levelu ----
  function postavSvet(lv) {
    if (svetSkupina) { scene.remove(svetSkupina); svetSkupina.traverse(o => { if (o.geometry && o.geometry !== kruhGeo) o.geometry.dispose?.(); }); }
    svetSkupina = new THREE.Group(); scene.add(svetSkupina);
    kruhy.length = 0; sloupy.length = 0; tunely.length = 0; zCil = -Infinity; cilBrana = null;
    nebe.nastav(lv.nahore, lv.dole); scene.fog.color.set(lv.dole);
    scene.fog.near = lv.neon ? 180 : 350; scene.fog.far = lv.neon ? 1100 : 1500;
    voda.visible = !lv.neon; vlnky.visible = !lv.neon;
    const o = lv.posun;
    if (lv.neon) return postavNeon(lv);
    vyskaTerenu = (x, z) => {
      const d = Math.hypot(x, z), ostrov = 1 - smooth(500, 1400, d);
      const zaklad = (fbm(x * 0.003 + o, z * 0.003 + o) - 0.42) * 90 - lv.more;
      const hory = Math.pow(fbm(x * 0.0015 + 50 + o, z * 0.0015 + 50 + o), 2.5) * 260;
      let h = (zaklad + hory) * ostrov + (ostrov - 1) * 30;
      if (lv.kanon) h = Math.min(h, 12) * ostrov + (ostrov - 1) * 30; // dno kaňonu
      return h;
    };
    if (lv.typ === 'volny') { drahaX = () => 0; drahaY = () => lv.vyska; }
    else {
      const f = 0.55 + (o % 7) * 0.05;
      drahaX = z => lv.amp * Math.sin(z * 0.009 * f + o) + lv.amp * 0.5 * Math.sin(z * 0.021 + o * 2);
      drahaY = z => Math.max(lv.vyska + lv.vlny * Math.sin(z * 0.012 * (lv.strmost || 1) + o), vyskaTerenu(drahaX(z), z) + 22);   // strmost: pozdější levely prudší
    }
    // terén s plochými trojúhelníky a barvou podle výšky
    const g = new THREE.PlaneGeometry(3000, 3000, 190, 190); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, vyskaTerenu(p.getX(i), p.getZ(i)));
    const geo = g.toNonIndexed(); g.dispose();
    const pos = geo.attributes.position, barvy = new Float32Array(pos.count * 3), c = new THREE.Color();
    const pisek = lv.kanon ? '#e8b77a' : '#ead79c', trava1 = lv.kanon ? '#d9965a' : '#7cc84f', trava2 = lv.kanon ? '#c47a45' : '#56a23e';
    for (let i = 0; i < pos.count; i += 3) {
      const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      c.set(y < 0 ? '#c9b47a' : y < 2.5 ? pisek : y < 38 ? trava1 : y < 75 ? trava2 : y < 135 ? '#8c8577' : '#f6f6f6');
      c.offsetHSL(0, 0, (hash(i, 7) - 0.5) * 0.05);
      for (let k = 0; k < 3; k++) barvy.set([c.r, c.g, c.b], (i + k) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(barvy, 3)); geo.computeVertexNormals();
    const teren = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); teren.receiveShadow = true;
    svetSkupina.add(teren);
    // stromy: modely přírody od Kenney (několik druhů, každý jako InstancedMesh); bez nich staré kužely
    const N = lv.kanon ? 300 : 1600;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), osaY = new THREE.Vector3(0, 1, 0);
    const mista = []; let pokus = 0;
    while (mista.length < N && pokus < 50000) {
      pokus++;
      const x = (hash(pokus + o, 1) - 0.5) * 2600, z = (hash(pokus + o, 2) - 0.5) * 2600, h = vyskaTerenu(x, z);
      if (h < 3 || h > 75) continue;
      if (lv.jeskyne && Math.abs(x - drahaX(z)) < 40 && z < 800 && z > -1200) continue;   // stromy nesmí prorůst do trubice
      mista.push([x, h, z, 0.7 + hash(pokus, 3) * 0.9, hash(pokus, 4), hash(pokus, 5)]);
    }
    const druhy = (lv.kanon
      ? [['cactus_tall', 13], ['tree_palmTall', 16], ['rock_tallB', 7, { dirt: '#c96f3c', grass: '#e0a060', _defaultMat: '#b05a30' }]]
      : [['tree_default', 15], ['tree_oak', 12], ['tree_pineRoundA', 16], ['tree_detailed', 13], ['tree_plateau_fall', 13],
         // barevné koruny pro veselejší krajinu (podle Sky Pecku): růžová, tyrkysová, oranžová
         ['tree_default', 14, { leafsGreen: '#ff8fc4' }], ['tree_oak', 12, { leafsGreen: '#4fd6c4' }], ['tree_detailed', 13, { leafsGreen: '#ffb03f' }]])
      .map(([n, vys, barvy]) => ({ dily: dilyProInstance(n, barvy || null), vys })).filter(d => d.dily);
    if (druhy.length) {
      const sady = druhy.map(d => ({ ...d, mista: [] }));
      mista.forEach((m, i) => sady[Math.floor(m[4] * sady.length) % sady.length].mista.push(m));
      for (const sada of sady) for (const dil of sada.dily) {
        const im = new THREE.InstancedMesh(dil.geo, dil.mat, Math.max(1, sada.mista.length));
        sada.mista.forEach(([x, h, z, k, , r], j) => { q.setFromAxisAngle(osaY, r * 6.28); const vel = sada.vys * k; m4.compose(v.set(x, h - 0.3, z), q, s.set(vel, vel, vel)); im.setMatrixAt(j, m4); });
        im.count = sada.mista.length; svetSkupina.add(im);
      }
    } else {
      const stromy = new THREE.InstancedMesh(new THREE.ConeGeometry(2.8, 10, 6), toon(lv.kanon ? '#4d8a3a' : '#2f7a33'), N);
      const kmeny = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.7, 3, 5), toon('#6b4423'), N);
      mista.forEach(([x, h, z, k], n) => {
        m4.compose(v.set(x, h + 6 * k, z), q, s.set(k, k, k)); stromy.setMatrixAt(n, m4);
        m4.compose(v.set(x, h + 1.2 * k, z), q, s.set(k, k, k)); kmeny.setMatrixAt(n, m4);
      });
      stromy.count = kmeny.count = mista.length; svetSkupina.add(stromy, kmeny);
    }
    // mraky
    const mrakMat = toon('#ffffff');
    for (let i = 0; i < 70; i++) {
      const mrak = new THREE.Group();
      for (let k = 0; k < 4; k++) { const r = 10 + hash(i, k + 10) * 14; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mrakMat); b.position.set(k * 16 - 24, hash(i, k + 20) * 7, hash(i, k + 30) * 10); mrak.add(b); }
      mrak.position.set((hash(i + o, 40) - 0.5) * 3000, 170 + hash(i, 41) * 100, (hash(i + o, 42) - 0.5) * 3000);
      svetSkupina.add(mrak);
    }
    // trať
    if (lv.typ === 'volny') return;
    const roztec = lv.jeskyne ? 75 : 85;
    const z0 = 650;
    for (let i = 0; i < lv.kruhu; i++) {
      const z = z0 - i * roztec;
      const x = drahaX(z), y = drahaY(z);
      const smer = new THREE.Vector3(drahaX(z - 5) - drahaX(z + 5), drahaY(z - 5) - drahaY(z + 5), -10).normalize();
      const m = new THREE.Mesh(kruhGeo, svit('#ffc928', 0.5)); m.position.set(x, y, z);
      m.lookAt(m.position.clone().add(smer));
      svetSkupina.add(m);
      kruhy.push({ mesh: m, smer, stav: 0, predchozi: null, zaklad: m.position.clone(), faze: i * 1.7 });
    }
    // cíl: velká šachovnicová brána kus za posledním kruhem
    zCil = z0 - (lv.kruhu - 1) * roztec - 110;
    cilBrana = postavCil(zCil); svetSkupina.add(cilBrana);
    // speciality
    const kamenMat = toon(lv.kanon ? '#c96f3c' : '#8d8a96');
    if (lv.kanon) {
      for (let z = z0 + 150; z > z0 - lv.kruhu * roztec - 260; z -= 14) {
        for (const sx of [-1, 1]) {
          const v2 = nahoda(70, 120), sir = nahoda(16, 26);
          const st = new THREE.Mesh(new THREE.BoxGeometry(sir, v2, 16), kamenMat);
          st.position.set(drahaX(z) + sx * (24 + sir / 2 + nahoda(0, 4)), v2 / 2 - 10, z); st.rotation.y = nahoda(-0.15, 0.15);
          svetSkupina.add(st);
        }
      }
    }
    if (lv.jeskyne) {
      // trubice vede přesně po trati (dřív to byl rovný válec a kruhy mohly být mimo něj)
      const tunelMat = new THREE.MeshToonMaterial({ color: '#4a3a6a', side: THREE.BackSide });
      const plastMat = toon('#6a5a7a', { side: THREE.FrontSide });
      for (const [od, po] of [[2, 4], [6, 9], [10, 13], [15, 18]].filter(([, po]) => po < lv.kruhu)) {
        const zA = z0 - od * roztec + 40, zB = z0 - po * roztec - 40;
        const body = []; for (let z = zA; z >= zB - 0.1; z -= 10) body.push(new THREE.Vector3(drahaX(z), drahaY(z), z));
        const krivka = new THREE.CatmullRomCurve3(body);
        const seg = Math.max(8, body.length * 2);
        svetSkupina.add(new THREE.Mesh(new THREE.TubeGeometry(krivka, seg, T_POLOMER, 20, false), tunelMat));
        svetSkupina.add(new THREE.Mesh(new THREE.TubeGeometry(krivka, seg, T_POLOMER + 4, 12, false), plastMat));
        for (let k = 0; k < 18; k++) { // svítící krystaly uvnitř
          const a = nahoda(0, Math.PI * 2), zk = nahoda(zB, zA);
          const kr = new THREE.Mesh(new THREE.OctahedronGeometry(nahoda(1, 2.2), 0), svit(['#4ff3ff', '#ff3dd2', '#b06bff'][k % 3], 1));
          kr.position.set(drahaX(zk) + Math.cos(a) * (T_POLOMER - 1), drahaY(zk) + Math.sin(a) * (T_POLOMER - 1), zk); svetSkupina.add(kr);
        }
        tunely.push({ zA, zB });
      }
    }
    if (lv.sloupy) {
      for (let i = 0; i < lv.kruhu - 1; i++) {
        const z = z0 - i * roztec - roztec / 2;
        if (tunely.some(t => z < t.zA + 20 && z > t.zB - 20)) continue;   // sloup nesmí proříznout trubici
        const strana = i % 2 ? 1 : -1;
        const x = drahaX(z) + strana * nahoda(10, 14), vy = vyskaTerenu(x, z);
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 160, 8), kamenMat);
        sl.position.set(x, vy + 70, z); svetSkupina.add(obrys(stin(sl), 1.03));
        const cepice = new THREE.Mesh(new THREE.ConeGeometry(6, 8, 8), toon('#ff4d5e')); cepice.position.set(x, vy + 154, z); svetSkupina.add(cepice);
        sloupy.push({ x, z, r: 5 });
      }
    }
  }
  const kruhGeo = new THREE.TorusGeometry(9, 1.0, 10, 36);

  // NEON: tmavá noc, svítící mřížka na zemi, po stranách trati červené svítící dráhy a sloupky
  function postavNeon(lv) {
    const o = lv.posun, f = 0.55 + (o % 7) * 0.05;
    vyskaTerenu = () => -40;
    drahaX = z => lv.amp * Math.sin(z * 0.009 * f + o) + lv.amp * 0.5 * Math.sin(z * 0.021 + o * 2);
    drahaY = z => Math.max(lv.vyska + lv.vlny * Math.sin(z * 0.012 * (lv.strmost || 1) + o), 18);
    const podlaha = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: '#0a0018' }));
    podlaha.rotation.x = -Math.PI / 2; podlaha.position.y = -0.2; svetSkupina.add(podlaha);
    const mrizka = new THREE.GridHelper(4000, 200, '#4ff3ff', '#2a8cff'); mrizka.material.transparent = true; mrizka.material.opacity = 0.55; svetSkupina.add(mrizka);
    const roztec = 85, z0 = 650, zKonec = z0 - lv.kruhu * roztec - 300;
    const draha = new THREE.MeshBasicMaterial({ color: '#ff2a4a' }), draha2 = new THREE.MeshBasicMaterial({ color: '#ff6a2a', transparent: true, opacity: 0.35 });
    for (const sx of [-1, 1]) {
      const body = []; for (let z = z0 + 200; z >= zKonec; z -= 12) body.push(new THREE.Vector3(drahaX(z) + sx * 26, drahaY(z) - 8 + Math.sin(z * 0.03) * 3, z));
      const k = new THREE.CatmullRomCurve3(body);
      svetSkupina.add(new THREE.Mesh(new THREE.TubeGeometry(k, body.length * 2, 0.7, 6, false), draha));
      svetSkupina.add(new THREE.Mesh(new THREE.TubeGeometry(k, body.length * 2, 2.2, 6, false), draha2));   // záře kolem
    }
    const sloupek = new THREE.BoxGeometry(2, 1, 2);
    for (let z = z0 + 150, i = 0; z > zKonec; z -= 60, i++) for (const sx of [-1, 1]) {
      const v = nahoda(30, 120), m = new THREE.Mesh(sloupek, new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff3dd2' : '#4ff3ff' }));
      m.scale.y = v; m.position.set(drahaX(z) + sx * nahoda(45, 90), v / 2, z); svetSkupina.add(m);
    }
    // trať: kruhy a cíl stejně jako jinde
    for (let i = 0; i < lv.kruhu; i++) {
      const z = z0 - i * roztec, x = drahaX(z), y = drahaY(z);
      const smer = new THREE.Vector3(drahaX(z - 5) - drahaX(z + 5), drahaY(z - 5) - drahaY(z + 5), -10).normalize();
      const m = new THREE.Mesh(kruhGeo, svit('#ffc928', 0.5)); m.position.set(x, y, z); m.lookAt(m.position.clone().add(smer));
      svetSkupina.add(m); kruhy.push({ mesh: m, smer, stav: 0, predchozi: null, zaklad: m.position.clone(), faze: i * 1.7 });
    }
    zCil = z0 - (lv.kruhu - 1) * roztec - 110;
    cilBrana = postavCil(zCil); svetSkupina.add(cilBrana);
  }

  // bílé vlnky na vodě (jako ve Sky Pecku): pár set plochých kousků kolem hráče, pomalu se nadouvají
  const VLNEK = 260, vlnky = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.2, 0.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }), VLNEK);
  vlnky.frustumCulled = false; scene.add(vlnky);
  const vlnkyPos = Array.from({ length: VLNEK }, () => ({ x: 1e9, z: 1e9, r: Math.random() * 6.28, f: Math.random() * 6.28, ok: false }));
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _osa = new THREE.Vector3(0, 1, 0);
  function aktualizujVlnky() {
    if (!vlnky.visible) return;
    for (let i = 0; i < VLNEK; i++) {
      const w = vlnkyPos[i];
      if (Math.abs(w.x - hrac.pos.x) > 320 || Math.abs(w.z - hrac.pos.z) > 320) {
        // nové místo kolem hráče, jen nad vodou
        for (let pokus = 0; pokus < 6; pokus++) { w.x = hrac.pos.x + nahoda(-300, 300); w.z = hrac.pos.z + nahoda(-300, 300); if (vyskaTerenu(w.x, w.z) < -1.5) break; }
        w.ok = vyskaTerenu(w.x, w.z) < -1.5;
      }
      const k = w.ok ? 0.6 + 0.6 * Math.max(0, Math.sin(cas * 1.3 + w.f)) : 0;
      _q.setFromAxisAngle(_osa, w.r); _m4.compose(_p.set(w.x, 0.25, w.z), _q, _s.set(k, 1, k)); vlnky.setMatrixAt(i, _m4);
    }
    vlnky.instanceMatrix.needsUpdate = true;
  }

  // ---- hráč ----
  const hrac = { pos: new THREE.Vector3(), yaw: 0, vy: 0, rychlost: 30, naklon: 0, turbo: 0, otres: 0 };
  const vstup = { vzlet: 0, naklon: 0, plachti: false, strmhlav: false, kridla: 0.1, mavT: 0, smer: 0 };
  const dopredu = () => new THREE.Vector3(-Math.sin(hrac.yaw), 0, -Math.cos(hrac.yaw));
  const KLIDNY = () => !KOSTE && api.klidny;      // klidný let (volba na obrazovce levelů): pomalejší, drží výšku, víc pomáhá

  // ---- HONIČKA: v některých levelech tě kus trati honí dravec ----
  // Letí o kousek rychleji než ty v klidu, takže mu uletíš máváním, střemhlavem nebo turbem.
  // Když tě dožene, zpomalí tě a odletí kus dozadu. Na výhru to nemá vliv, jen to zdrží.
  const dr = { stav: 'ne', vzad: 60, model: null, t: 0, barva: 0 };
  function pripravDravce(idHrace) {
    if (dr.model) scene.remove(dr.model.g);
    dr.model = null; dr.stav = 'ne';
    if (!level.dravec || KLIDNY()) return;
    // vždycky orel (ztmavený do červena, takže se od hráčova orla liší); vážka nebo drak by vypadali divně
    const sablona = SKINY.find(s => s.id === 'orel') || SKINY[0];
    dr.model = sablona.vytvor(); dr.model.g.scale.multiplyScalar(1.3); dr.model.g.visible = false; scene.add(dr.model.g);
    dr.barva = 0;
  }
  function aktualizujDravce(dt) {
    if (!dr.model) return;
    const [od, po] = level.dravec;
    if (dr.stav === 'ne' && dalsiKruh >= od && konecT < 0) { dr.stav = 'honi'; dr.vzad = 70; ctx.banner('⚠ 🦅', '#ff4d5e'); SFX.zasah(); }
    if (dr.stav === 'honi' && (dalsiKruh >= po || konecT >= 0)) { dr.stav = 'pryc'; dr.t = 0; }
    dr.model.g.visible = dr.stav !== 'ne' && !(dr.stav === 'pryc' && dr.t > 4);
    if (!dr.model.g.visible) return;
    // přebarvení na tmavého dravce (modely ze souboru se načítají později, proto opakovaně)
    dr.barva -= dt;
    if (dr.barva <= 0) {
      dr.barva = 0.5;
      dr.model.g.traverse(o => {
        if (!o.isMesh || o.userData.dravec || o.userData.bezObrysu) return;
        o.userData.dravec = true;
        o.material = [].concat(o.material).map(m => { const c = m.clone(); if (c.color) { if (c.vertexColors) c.color.set('#b8405a'); else c.color.lerp(new THREE.Color('#8a0a22'), 0.6); } return c; });   // barvy z vrcholů se násobí barvou materiálu
        if (o.material.length === 1) o.material = o.material[0];
      });
    }
    dr.t += dt;
    if (dr.stav === 'honi') {
      const rychlostDravce = (level.rychlost || 30) * 1.12;
      dr.vzad = Math.min(95, dr.vzad - (rychlostDravce - hrac.rychlost) * dt);
      if (dr.vzad < 3) {
        dr.vzad = 55; hrac.rychlost *= 0.55; hrac.otres = 0.5;
        SFX.zasah(); ctx.zasah(); ctx.banner('🦅 !!!', '#ff4d5e');
        jiskry.vystrel(hrac.pos.clone(), '#ffffff', 30, 8, 0.8);
      }
    } else dr.vzad += 25 * dt;
    const f = dopredu(), bok = new THREE.Vector3(-f.z, 0, f.x);
    // kamera je 17 za hráčem: dravec letící „přes kameru“ by zakryl celou obrazovku. Proto: dokud je dál než 12 m,
    // drží se za kamerou (je vidět jen v ukazateli 🦅 m); blíž se objeví vedle ptáka 3–8 m za ním.
    const viz = dr.vzad > 12 || dr.stav === 'pryc' ? dr.vzad + 12 : 3 + (dr.vzad - 3) * (5 / 9);
    dr.model.g.position.copy(hrac.pos).addScaledVector(f, -viz).addScaledVector(bok, 6 + Math.sin(dr.t * 1.3) * 2)
      .add(new THREE.Vector3(0, 3 + Math.sin(dr.t * 2) * 1.2 + (dr.stav === 'pryc' ? dr.t * 12 : 0), 0));
    dr.model.g.rotation.set(-0.1, hrac.yaw, Math.sin(dr.t * 1.3) * 0.2);
    dr.model.kridla(Math.sin(dr.t * 11) * 0.9, cas);
  }
  const sipka = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.2, 4), svit('#4ff3ff', 0.8));
  sipka.geometry.rotateX(-Math.PI / 2); scene.add(sipka);
  const kamPos = new THREE.Vector3();
  // vítr: fouká do boku a čas od času otočí směr; proužky vzduchu ukazují kam
  let vitrTed = 0, vitrSmer = 1, vitrZmena = 6;
  const vitrMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, fog: false });
  const proudky = [];
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(10, 0.28, 0.28), vitrMat); m.visible = false; scene.add(m); proudky.push(m); }
  function umistiProudek(m, nahodne) {
    const f = dopredu(), bok = new THREE.Vector3(-f.z, 0, f.x);
    m.position.copy(hrac.pos).addScaledVector(f, nahoda(-10, 60)).addScaledVector(bok, nahodne ? nahoda(-45, 45) : -vitrSmer * 45).add(new THREE.Vector3(0, nahoda(-12, 14), 0));
    m.rotation.set(0, hrac.yaw + Math.PI / 2, 0);
  }

  // ---- rozpoznávání pohybu ----
  const poza = { zdvih: 0, nahoru: true, max: 0, min: 0, loket: 0, lNahoru: true, lMax: 0, lMin: 0, stav: 'pose.fly', videt: false };
  // méně náročné na ruce: stačí menší mávnutí a jedno mávnutí unese ptáka déle
const MAV = { prah: 0.35, zaklad: 16, zaKus: 6, navrat: 0.3 };
  const TIZE = 10, PLACHTI = -3.5, DOLU = -11;   // klesání bez mávání, při plachtění a s rukama dole
  // KOŠTĚ: hráč drží neviditelnou násadu oběma rukama před sebou a řídí tím, jak s ní hýbe.
  // Hra si během odpočtu zapamatuje, kde má ruce (každé dítě je drží jinak), a počítá jen malé posuny od toho místa:
  // násada doleva/doprava (nebo náklon těla) = zatáčka, násada kousek nahoru/dolů = stoupá/klesá.
  // Jedna ruka pustí násadu a zvedne se nad hlavu jako hůlka = kouzlo. Nic se nedrží nad hlavou, ruce se neunaví.
  const rameno = (L, i) => L[i] && (L[i].visibility ?? 1) > 0.25;   // ramena bývají zakrytá vlasy — stačí menší jistota
  const kz = { kal: false, y0: -1, x0: 0, hulka: false };
  function analyzujKoste(L, dt) {
    const ok = i => L[i] && (L[i].visibility ?? 1) > 0.3;
    poza.videt = rameno(L, 11) && rameno(L, 12);
    if (!poza.videt) { vstup.smer = 0; return; }
    const sw = Math.max(0.05, Math.abs(L[11].x - L[12].x));
    const ramenaX = 1 - (L[11].x + L[12].x) / 2, ramenaY = (L[11].y + L[12].y) / 2;
    const hlava = ok(0) ? L[0].y : ramenaY - sw * 0.9;
    // kouzlo: jedno zápěstí nad hlavou (hůlka), druhé dole u násady
    const nad = w => ok(w) && L[w].y < hlava - sw * 0.15;
    const hulka = nad(15) !== nad(16) || (nad(15) && nad(16));
    if (hulka && !kz.hulka && stavTed === 'hra') turbo();   // ruka nahoru = TURBO (27. 11.: dřív kouzlo, dětem nebylo jasné)
    kz.hulka = hulka;
    // ruce na násadě: ta, která není nahoře (když jsou obě dole, průměr obou)
    const ruce = [15, 16].filter(w => ok(w) && !nad(w));
    let n = ((L[12].y - L[11].y) / sw) * 2.2;          // náklon těla
    if (ruce.length) {
      const rx = ruce.reduce((a, w) => a + (1 - L[w].x), 0) / ruce.length;
      const ry = ruce.reduce((a, w) => a + L[w].y, 0) / ruce.length;
      const x = (rx - ramenaX) / sw, y = (ramenaY - ry) / sw;      // x > 0 = násada doprava, y > 0 = výš
      if (stavTed === 'odpocet' || !kz.kal) {
        // zapamatuj si, kde dítě ruce drží (během odpočtu plynule, jinak z prvního snímku)
        kz.y0 = kz.kal ? kz.y0 * 0.85 + y * 0.15 : y; kz.x0 = kz.kal ? kz.x0 * 0.85 + x * 0.15 : x; kz.kal = true;
      }
      if (!hulka) {
        n += (x - kz.x0) * 2.4;
        poza.zdvih = poza.zdvih * 0.5 + (y - kz.y0) * 0.5;
        // citlivější (27. 11.): menší mrtvá zóna a plná rychlost stoupání už při menším posunu rukou
        const d = poza.zdvih, mrtva = 0.07;
        vstup.smer = Math.abs(d) < mrtva ? 0 : omez((d - Math.sign(d) * mrtva) / 0.22, -1, 1);
      }
    }
    if (hulka) vstup.smer = 0;          // při kouzlu koště drží výšku
    const cilN = Math.abs(n) < 0.1 ? 0 : omez((n - Math.sign(n) * 0.1) / 0.9, -1, 1);
    vstup.naklon += (cilN - vstup.naklon) * omez(0.3 + Math.abs(cilN - vstup.naklon) * 1.1, 0.3, 0.85);
    poza.stav = hulka ? 'pose.turbo' : vstup.smer > 0.3 ? 'pose.up' : vstup.smer < -0.3 ? 'pose.down' : 'pose.broom';
  }
  function analyzuj(L, dt) {
    if (KOSTE) return analyzujKoste(L, dt);
    const ok = i => L[i] && (L[i].visibility ?? 1) > 0.3;
    poza.videt = rameno(L, 11) && rameno(L, 12);
    if (!poza.videt) { vstup.plachti = true; vstup.strmhlav = false; return; }
    const sw = Math.max(0.05, Math.abs(L[11].x - L[12].x));
    const ruka = (s, e, w) => ok(w) ? (L[s].y - L[w].y) / sw : ok(e) ? (L[s].y - L[e].y) / sw * 1.8 : null;
    const l = ruka(11, 13, 15), r = ruka(12, 14, 16);
    if (l === null && r === null) { poza.videt = false; return; }
    const zdvih = l === null ? r : r === null ? l : (l + r) / 2;
    poza.zdvih = poza.zdvih * 0.4 + zdvih * 0.6;
    // „kuře“: dlaně u ramen, mávají lokty → turbo
    const uRamene = (w, s) => ok(w) && Math.hypot(L[w].x - L[s].x, L[w].y - L[s].y) < sw * 0.85;
    const kure = uRamene(15, 11) && uRamene(16, 12) && ok(13) && ok(14);
    if (kure) {
      const e = ((L[11].y - L[13].y) + (L[12].y - L[14].y)) / 2 / sw;
      poza.loket = poza.loket * 0.4 + e * 0.6;
      if (poza.lNahoru) { poza.lMax = Math.max(poza.lMax, poza.loket); if (poza.lMax - poza.loket > 0.3) { turbo(); poza.lNahoru = false; poza.lMin = poza.loket; } }
      else { poza.lMin = Math.min(poza.lMin, poza.loket); if (poza.loket - poza.lMin > 0.25) { poza.lNahoru = true; poza.lMax = poza.loket; } }
      vstup.plachti = false; vstup.strmhlav = false; vstup.kridla = 0.3 + Math.sin(cas * 30) * 0.5; poza.stav = 'pose.turbo';
    } else {
      if (poza.nahoru) { poza.max = Math.max(poza.max, poza.zdvih); if (poza.max - poza.zdvih > MAV.prah) { mav(MAV.zaklad); poza.nahoru = false; poza.min = poza.zdvih; } }
      else { if (poza.zdvih < poza.min) { vstup.vzlet += (poza.min - poza.zdvih) * MAV.zaKus; poza.min = poza.zdvih; } if (poza.zdvih - poza.min > MAV.navrat) { poza.nahoru = true; poza.max = poza.zdvih; } }
      const [iL, iR] = ok(15) && ok(16) ? [15, 16] : [13, 14];
      let n = ((L[iR].y - L[iL].y) / sw) * (iL === 15 ? 0.9 : 1.6);
      // zatáčet jde i nakloněním těla (ramena), takže ruce nemusí být pořád ve vzduchu
      n += ((L[12].y - L[11].y) / sw) * 2.6;
      // malé chvění těla nic nedělá a náklon se mění plynule (dřív cukal hned doprava/doleva)
      const cilN = Math.abs(n) < 0.12 ? 0 : omez((n - Math.sign(n) * 0.12) / 0.88, -1, 1);
      // vyhlazení podle rychlosti pohybu (26. 11.): velký rychlý náklon platí skoro hned, malé chvění se vyhladí.
      // Dřív pevně 0.25 za snímek kamery + další pomalé dorovnání v letu = zatáčka se ozvala až po ~0,5 s.
      vstup.naklon += (cilN - vstup.naklon) * omez(0.3 + Math.abs(cilN - vstup.naklon) * 1.1, 0.3, 0.85);
      const sirka = Math.abs(L[iL].x - L[iR].x) / sw;
      vstup.plachti = sirka > (iL === 15 ? 2.2 : 1.5) && Math.abs(poza.zdvih) < 0.7;
      // ruce dole u těla = odpočinek: pták klesá (ne střemhlav jako dřív), dítě si může ruce spustit
      vstup.strmhlav = poza.zdvih < -1.1 && sirka < 1.8;
      vstup.kridla = vstup.strmhlav ? -0.9 : omez(poza.zdvih * 0.7, -0.9, 1.1);
      poza.stav = vstup.mavT > 0 ? 'pose.flap' : vstup.strmhlav ? 'pose.dive' : vstup.plachti ? 'pose.glide' : 'pose.fly';
    }
  }
  const pocty = { mav: 0, turbo: 0, kouzlo: 0 };   // pro návod: kolikrát dítě mávlo / dalo turbo
  function mav(sila) { vstup.vzlet += sila; vstup.mavT = 0.3; SFX.mav(); pocty.mav++; }
  function turbo() {
    if (hrac.turbo > 0.25) return;
    hrac.turbo = 1.2; hrac.rychlost = Math.min(62, hrac.rychlost + 9); SFX.turbo(); ctx.banner('TURBO!', '#4ff3ff'); pocty.turbo++;
  }

  // ---- KOŠTĚ: soupeři, balónky, kouzlo ----
  const souperi = [], balonky = [], strely = [];
  let dojeli = 0, kouzloT = 0, stavTed = 'nahled', balonkuSebrano = 0, mistoVCili = 0;
  const BARVY_BAL = ['#ff4d5e', '#ffd23f', '#4ff3ff', '#7dff6b', '#ff8ad0', '#b06bff', '#ff9b2f'];
  function postavSoupere(lv, idHrace, zStart) {
    souperi.length = 0; dojeli = 0;
    const vyber = SKINY.filter(k => k.id !== idHrace);
    const boky = [-7, 7, -3.5, 3.5];
    for (let i = 0; i < (lv.souperu || 0); i++) {
      const k = vyber[(i * 3 + 1) % vyber.length], p = k.vytvor();
      svetSkupina.add(p.g);
      souperi.push({ p, z: zStart - 5 - i * 3, bok: boky[i % 4], faze: i * 2.1, t: 0, sila: [0.97, 1.0, 0.94][i % 3], zasah: 0, cil: false, poradi: 0 });
    }
  }
  function postavBalonky(lv, z0, roztec) {
    balonky.length = 0;
    for (let i = 0; i < lv.kruhu - 1; i++) {
      const z = z0 - i * roztec - roztec / 2 + nahoda(-12, 12);
      if (lv.sloupy) continue;          // u sloupů by se pletly
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.SphereGeometry(1.7, 14, 12), toon(BARVY_BAL[i % BARVY_BAL.length])); b.scale.y = 1.15; g.add(b);
      const uzel = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.5, 8), toon(BARVY_BAL[i % BARVY_BAL.length])); uzel.position.y = -2.05; uzel.rotation.x = Math.PI; g.add(uzel);
      const prov = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.5, 4), toon('#ffffff')); prov.position.y = -3.9; g.add(prov);
      const odl = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); odl.position.set(-0.6, 0.7, 1.2); odl.userData.bezObrysu = true; g.add(odl);
      obrys(g, 1.06);
      g.position.set(drahaX(z) + (i % 2 ? 1 : -1) * nahoda(5, 10), drahaY(z) + nahoda(-2, 4), z);
      svetSkupina.add(g);
      balonky.push({ g, ziv: true, faze: i * 1.3, y0: g.position.y });
    }
  }
  function prasknout(bal) {
    if (!bal.ziv) return;
    bal.ziv = false; bal.g.visible = false; balonkuSebrano++;
    jiskry.vystrel(bal.g.position.clone(), '#ffffff', 26, 10, 0.8); SFX.koupe();
  }
  const strelaMat = svit('#fff3a0', 1);
  function kouzlo() {
    if (kouzloT > 0 || stavTed !== 'hra' || konecT >= 0) return;
    kouzloT = 0.8; pocty.kouzlo++;
    const f = dopredu(); let cil = null, nej = 170;
    const zkus = (pos, co) => { const d = pos.clone().sub(hrac.pos), dd = d.length(); if (dd < nej && d.dot(f) > dd * 0.75) { nej = dd; cil = co; } };
    for (const b of balonky) if (b.ziv) zkus(b.g.position, { bal: b });
    for (const so of souperi) if (!so.cil) zkus(so.p.g.position, { souper: so });
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), strelaMat); m.userData.bezObrysu = true;
    m.position.copy(hrac.pos).add(new THREE.Vector3(0, 2.5, 0)); scene.add(m);
    strely.push({ m, cil, t: 0, odkud: m.position.clone(), smer: f.clone() });
    SFX.turbo(); ctx.banner('✨', '#fff3a0');
  }
  function aktualizujStrely(dt) {
    for (let i = strely.length - 1; i >= 0; i--) {
      const st = strely[i]; st.t += dt / 0.45;
      const kam = st.cil ? (st.cil.bal ? st.cil.bal.g.position : st.cil.souper.p.g.position) : st.odkud.clone().addScaledVector(st.smer, 140);
      st.m.position.lerpVectors(st.odkud, kam, Math.min(1, st.t)); st.m.position.y += Math.sin(Math.min(1, st.t) * Math.PI) * 4;
      st.m.rotation.y += dt * 12;
      jiskry.vystrel(st.m.position.clone(), '#fff3a0', 1, 1.5, 0.4);
      if (st.t >= 1) {
        if (st.cil?.bal) prasknout(st.cil.bal);
        else if (st.cil?.souper) { st.cil.souper.zasah = 1.6; jiskry.vystrel(kam.clone(), '#b06bff', 30, 10, 0.9); SFX.zasah(); ctx.banner('ZÁSAH!', '#b06bff'); }
        scene.remove(st.m); strely.splice(i, 1);
      }
    }
  }
  function aktualizujSoupere(dt, bezi) {
    for (const so of souperi) {
      so.t += dt;
      if (bezi && !so.cil) {
        const naskok = hrac.pos.z - so.z;          // > 0 = soupeř je před tebou
        let v = (level.rychlost || 30) * so.sila * (1 - omez(naskok / 240, -0.35, 0.22));
        if (so.zasah > 0) v *= 0.35;
        so.z -= v * dt;
        if (so.z < zCil) { so.cil = true; so.poradi = ++dojeli; }
      } else if (so.cil) so.z -= 12 * dt;
      so.zasah = Math.max(0, so.zasah - dt);
      let x = drahaX(so.z) + so.bok + Math.sin(so.t * 0.8 + so.faze) * 2.5 + (so.uhyb || 0);
      const y = drahaY(so.z) + Math.sin(so.t * 1.1 + so.faze) * 2;
      // soupeř nesmí vletět do hráče (splynuli by): uhne do strany a pak se pomalu vrátí
      const dx = x - hrac.pos.x;
      if (Math.abs(so.z - hrac.pos.z) < 7 && Math.abs(dx) < 5.5) so.uhyb = omez((so.uhyb || 0) + Math.sign(dx || so.bok) * dt * 14, -9, 9);
      else so.uhyb = (so.uhyb || 0) * (1 - Math.min(1, dt * 0.6));
      x = drahaX(so.z) + so.bok + Math.sin(so.t * 0.8 + so.faze) * 2.5 + so.uhyb;
      so.p.g.position.set(x, y, so.z);
      so.p.g.rotation.set(-0.05, smerTrati(so.z), so.zasah > 0 ? so.zasah * 7 : Math.sin(so.t * 0.8 + so.faze) * 0.12);
      so.p.kridla(0, cas + so.faze);
    }
  }
  const mistoTed = () => 1 + souperi.filter(so => so.cil || so.z < hrac.pos.z).length;

  // ---- klávesnice ----
  const klavesy = {};
  let mavKlT = 0;
  addEventListener('keyup', e => { klavesy[e.code] = false; });

  let obtL = OBTIZNOSTI_LET.stredni, polomerVolny = 10;
  function umistiVolnyKruh(k) {
    const f = dopredu(), bok = new THREE.Vector3(-f.z, 0, f.x);
    const p = hrac.pos.clone().addScaledVector(f, nahoda(160, 380)).addScaledVector(bok, nahoda(-obtL.rozptyl, obtL.rozptyl));
    k.mesh.scale.setScalar(polomerVolny / 9);
    p.y = Math.min(220, Math.max(vyskaTerenu(p.x, p.z) + 20, hrac.pos.y + nahoda(-25, 25)));
    k.mesh.position.copy(p); k.mesh.rotation.set(0, hrac.yaw, 0);
    k.smer = f.clone(); k.stav = 0; k.predchozi = null;
  }

  function vysledek(vyhra) {
    if (konecT >= 0) return;
    konecT = 0;
    const pocet = level.kruhu, vyh = vyhra ?? sebrano >= level.potreba;
    vyhraTed = vyh; dalsiRachejtle = 0;
    const zavod = KOSTE && level.typ !== 'volny';
    if (zavod) { /* zvuk podle místa níž */ } else if (vyh) { SFX.vyhra(); jiskry.vystrel(hrac.pos.clone(), '#ffd23f', 50, 10, 1.3); } else SFX.prohra();
    if (KOSTE && level.typ !== 'volny') {
      // závod: rozhoduje místo v cíli; poslední nevyhrává
      const misto = 1 + souperi.filter(so => so.cil).length; mistoVCili = misto;
      const vyhK = misto <= souperi.length;
      vyhraTed = vyhK;
      if (vyhK) { SFX.vyhra(); jiskry.vystrel(hrac.pos.clone(), '#ffd23f', 50, 10, 1.3); } else SFX.prohra();
      const mince = sebrano + balonkuSebrano * 2 + ([10, 6, 3][misto - 1] || 0);
      cekaVysledek = { data: { vyhra: vyhK, mince, kruhy: sebrano, hvezdy: vyhK ? Math.max(1, 4 - misto) : 0, misto, hracu: souperi.length + 1, balonky: balonkuSebrano, cas: Math.round(casLevelu * 10) / 10 }, za: vyhK ? 2.8 : 1.0 };
      return;
    }
    const zbytek = pocet - level.potreba;
    const hvezdy = !vyh ? 0 : sebrano >= pocet ? 3 : sebrano >= level.potreba + Math.ceil(zbytek / 2) ? 2 : 1;
    // výhra: chvíli ohňostroj a postavička udělá kotrmelec, pak teprve obrazovka s výsledkem
    cekaVysledek = { data: { vyhra: vyh, mince: sebrano * 2, kruhy: sebrano, hvezdy, cas: level.typ === 'volny' ? 0 : Math.round(casLevelu * 10) / 10, stopa: level.typ === 'volny' ? null : zaznam }, za: vyh && level.typ !== 'volny' ? 2.8 : 1.0 };
  }
  function rachejtle() {
    const barvy = ['#ffd23f', '#ff4d8d', '#4ff3ff', '#7dff6b', '#ff8a1f', '#b06bff'];
    const f = dopredu(), bok = new THREE.Vector3(-f.z, 0, f.x);
    const p = hrac.pos.clone().addScaledVector(f, nahoda(15, 35)).addScaledVector(bok, nahoda(-22, 0)); p.y += nahoda(8, 22);
    const b = barvy[Math.floor(Math.random() * barvy.length)];
    ohnostroj.vystrel(p, b, 45, nahoda(14, 22), 1.5);
    SFX.tik();
  }

  const api = {
    scene, camera, analyzuj, poza, vstup, pocty, trenink: false,
    nastavPostavu(id) { if (postava) scene.remove(postava.g); postava = (SKINY.find(l => l.id === id) || SKINY[0]).vytvor(); scene.add(postava.g); },
    // duch = tvůj nejlepší let v tomhle levelu (stopa: [x, y, z, yaw, náklon, křídla] po 0,1 s); null = žádný
    nastavDucha(stopa, idPostavy, cas = 0) {
      if (duch) { scene.remove(duch.g); duch = null; }
      duchStopa = stopa && stopa.length > 5 ? stopa : null; nejlepsi = cas || 0;
      if (!duchStopa || KOSTE) return;
      duch = (SKINY.find(l => l.id === idPostavy) || SKINY[0]).vytvor();
      zduchovat(duch.g); scene.add(duch.g); duchKontrola = 0;
    },
    // pro šipku na obrazovce: kde je další kruh
    dalsiCil() { const k = level.typ === 'volny' ? null : kruhy[dalsiKruh]; return k && konecT < 0 ? { cil: k.mesh.position, hrac: hrac.pos } : null; },
    pripravit(lv, idPostavy, rz) {
      level = lv; rezim = rz; konecT = -1; cekaVysledek = null; sebrano = 0; dalsiKruh = 0; balonkuSebrano = 0; kouzloT = 0;
      casLevelu = 0; zaznam = []; zaznamT = 0; api.nastavDucha(null);
      strely.forEach(st => scene.remove(st.m)); strely.length = 0; souperi.length = 0; balonky.length = 0;
      postavSvet(lv); api.nastavPostavu(idPostavy); jiskry.skryj();
      if (lv.typ === 'volny') {
        obtL = OBTIZNOSTI_LET[api.obtiznost] || OBTIZNOSTI_LET.stredni; polomerVolny = obtL.polomer;
        level = { ...lv, rychlost: obtL.rychlost, pomoc: obtL.pomoc };
        hrac.pos.set(0, 120, 950); hrac.yaw = 0;
        for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(kruhGeo, svit('#ffc928', 0.5)); svetSkupina.add(m); const k = { mesh: m, smer: new THREE.Vector3(), stav: 0 }; kruhy.push(k); umistiVolnyKruh(k); }
      } else {
        const k0 = kruhy[0].mesh.position;
        hrac.pos.set(drahaX(k0.z + 130), drahaY(k0.z + 130), k0.z + 130); hrac.yaw = 0;
        if (KOSTE) { postavSoupere(lv, idPostavy, hrac.pos.z); postavBalonky(lv, k0.z, kruhy.length > 1 ? k0.z - kruhy[1].mesh.position.z : 85); }
      }
      Object.assign(hrac, { vy: 0, rychlost: level.rychlost || 30, naklon: 0, turbo: 0, otres: 0 });
      vitrTed = 0; vitrSmer = Math.random() < 0.5 ? -1 : 1; vitrZmena = 7;
      pripravDravce(idPostavy);
      proudky.forEach(m => { m.visible = !!lv.vitr; if (lv.vitr) umistiProudek(m, true); });
      Object.assign(vstup, { vzlet: 0, naklon: 0, plachti: true, strmhlav: false, kridla: 0.1, smer: 0 });
      kamPos.copy(hrac.pos).add(new THREE.Vector3(0, 9, 17));
    },
    nahled(idPostavy) { if (!svetSkupina) postavSvet(LEVELY[0]); api.nastavPostavu(idPostavy); hrac.pos.set(0, 90, 700); hrac.yaw = 0; kamPos.copy(hrac.pos).add(new THREE.Vector3(0, 9, 17)); },
    zacatekOdpoctu() { kz.kal = false; kz.hulka = false; }, behemOdpoctu() {}, konecOdpoctu: () => true,
    klavesa(e) {
      klavesy[e.code] = true;
      if (KOSTE) { if (e.code === 'Space' && !e.repeat) { turbo(); e.preventDefault(); } return; }
      if (e.code === 'Space' && !e.repeat) { mav(12); mavKlT = 0.55; e.preventDefault(); }
      if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) turbo();
    },
    stavKamery() { return poza.videt ? t(poza.stav) : null; },
    vodítko() {},
    hud() {
      if (KOSTE && level.typ !== 'volny') {
        const m = konecT >= 0 && mistoVCili ? mistoVCili : mistoTed();
        return { vlevo: '🏁 ' + m + '. / ' + (souperi.length + 1), stred: m + '.', stredPopis: t('hud.place'), mince: sebrano + balonkuSebrano * 2, postup: dalsiKruh / level.kruhu, cas: casLevelu, nejlepsi };
      }
      if (level.typ === 'volny') return { vlevo: '◯ ' + sebrano, stred: sebrano, stredPopis: t('hud.rings'), mince: sebrano * 2, postup: null, obtiznost: api.obtiznost };
      return { vlevo: '◯ ' + sebrano + ' / ' + level.kruhu, stred: sebrano + ' / ' + level.kruhu, stredPopis: t('hud.need', { n: level.potreba }), mince: sebrano * 2, postup: dalsiKruh / level.kruhu, cas: casLevelu, nejlepsi, dravec: dr.stav === 'honi' ? Math.max(0, Math.round(dr.vzad)) : null };
    },
    ukoncit() { if (level.typ === 'volny') vysledek(true); },
    // jen pro zkoušení: přeskoč na místo z (a nastav počet sebraných kruhů)
    skocNa(z, s = sebrano) { hrac.pos.set(drahaX(z), drahaY(z), z); hrac.yaw = smerTrati(z); kamPos.copy(hrac.pos).add(new THREE.Vector3(0, 9, 17)); sebrano = s; dalsiKruh = Math.max(dalsiKruh, kruhy.findIndex(k => k.mesh.position.z < z)); if (dalsiKruh < 0) dalsiKruh = kruhy.length; },
    ladeni: () => ({ yaw: hrac.yaw, x: hrac.pos.x, z: hrac.pos.z, konecT, y: hrac.pos.y, cilX: kruhy[dalsiKruh]?.mesh.position.x ?? null, cilZ: kruhy[dalsiKruh]?.mesh.position.z ?? null, cilY: kruhy[dalsiKruh]?.mesh.position.y ?? null, sebrano, dalsiKruh }),
    aktualizuj(dt, stav, snimek) {
      cas += dt; stavTed = stav; kouzloT = Math.max(0, kouzloT - dt);
      if (snimek && snimek.novy && snimek.L && rezim === 'kamera') analyzuj(snimek.L, dt);
      else if (snimek && snimek.novy && !snimek.L) poza.videt = false;
      vstup.mavT = Math.max(0, vstup.mavT - dt);

      if (rezim === 'klavesy' || stav !== 'hra') {
        const cilN = (klavesy.ArrowRight || klavesy.KeyD ? 1 : 0) - (klavesy.ArrowLeft || klavesy.KeyA ? 1 : 0);
        if (rezim === 'klavesy') {
          vstup.naklon += (cilN - vstup.naklon) * Math.min(1, dt * 5);
          vstup.plachti = !!(klavesy.ArrowUp || klavesy.KeyW);
          vstup.strmhlav = !!(klavesy.ArrowDown || klavesy.KeyS);
          if (KOSTE) { vstup.smer = (vstup.plachti ? 1 : 0) - (vstup.strmhlav ? 1 : 0); vstup.plachti = vstup.strmhlav = false; }
          mavKlT = Math.max(0, mavKlT - dt);
          vstup.kridla = vstup.strmhlav ? -0.9 : mavKlT > 0 ? Math.cos((0.55 - mavKlT) / 0.55 * Math.PI * 2) * 0.9 : vstup.plachti ? 0 : 0.15 + Math.sin(cas * 3) * 0.1;
        }
      }
      if (stav === 'nahled' || stav === 'odpocet') {
        // ukázka / odpočet: letec mává na místě
        const u = Math.sin(cas * 5) * 0.6;
        postava.kridla(stav === 'nahled' ? u : vstup.kridla, cas);
        postava.g.position.copy(hrac.pos).add(new THREE.Vector3(0, Math.sin(cas * 2) * 0.6, 0));
        postava.g.rotation.set(0, stav === 'nahled' ? Math.PI + Math.sin(cas * 0.9) * 0.55 : 0, 0);   // ve výběru zepředu (29. 11.)
        vstup.vzlet = 0;
      }
      if (stav === 'hra' && api.trenink) {
        // návod: pták visí na místě, ale na pohyby reaguje (nahoru, dolů, náklon, turbo), ať dítě vidí, co dělá
        const vz = Math.min(vstup.vzlet, 30); vstup.vzlet = 0;
        if (KOSTE) hrac.vy += (vstup.smer * 22 - hrac.vy) * Math.min(1, dt * 5);
        else {
          hrac.vy += vz - TIZE * dt;
          if (vstup.strmhlav) hrac.vy += (DOLU - hrac.vy) * Math.min(1, dt * 3); else if (vstup.plachti) hrac.vy = Math.max(hrac.vy, PLACHTI);
        }
        hrac.vy = omez(hrac.vy, -30, 24); hrac.pos.y += hrac.vy * dt;
        const y0 = drahaY(hrac.pos.z);
        if (hrac.pos.y > y0 + 9) { hrac.pos.y = y0 + 9; hrac.vy = Math.min(hrac.vy, 0); }
        if (hrac.pos.y < y0 - 9) { hrac.pos.y = y0 - 9; hrac.vy = Math.max(hrac.vy, 0); }
        hrac.naklon += (vstup.naklon - hrac.naklon) * Math.min(1, dt * 4);
        hrac.turbo = Math.max(0, hrac.turbo - dt); hrac.rychlost = 30; hrac.yaw = smerTrati(hrac.pos.z);
        postava.g.position.copy(hrac.pos);
        postava.g.rotation.set(omez(hrac.vy * 0.02, vstup.strmhlav ? -0.6 : -0.2, 0.4), hrac.yaw, -hrac.naklon * 0.7);
        postava.kridla(hrac.turbo > 0.8 ? Math.sin(cas * 40) * 0.6 : vstup.kridla, cas);
        if (hrac.turbo > 0) jiskry.vystrel(hrac.pos.clone().addScaledVector(dopredu(), -2), '#4ff3ff', 2, 2, 0.4);
      }
      if (stav === 'hra' && konecT < 0 && !api.trenink) {
        casLevelu += dt; zaznamT += dt;
        if (zaznamT >= KROK_ZAZNAMU && zaznam.length < 3000) {
          zaznamT -= KROK_ZAZNAMU;
          const r = x => Math.round(x * 10) / 10;
          zaznam.push([r(hrac.pos.x), r(hrac.pos.y), r(hrac.pos.z), Math.round(hrac.yaw * 100) / 100, Math.round(hrac.naklon * 100) / 100, Math.round(vstup.kridla * 10) / 10]);
        }
        const vz = Math.min(vstup.vzlet, 30); vstup.vzlet = 0;
        if (KOSTE) hrac.vy += (vstup.smer * 22 - hrac.vy) * Math.min(1, dt * 5);   // koště drží výšku samo; rychlejší odezva (27. 11.)
        else {
          hrac.vy += vz; hrac.rychlost += vz * 0.12;
          hrac.vy -= TIZE * (KLIDNY() ? 0.55 : 1) * dt;          // klidný let: pták padá skoro o polovinu pomaleji
          if (vstup.strmhlav) { hrac.vy += (DOLU - hrac.vy) * Math.min(1, dt * 3); hrac.rychlost += 8 * dt; }
          else if (vstup.plachti) hrac.vy = Math.max(hrac.vy, KLIDNY() ? 0 : PLACHTI);   // klidný let: roztažené ruce drží výšku
        }
        hrac.vy = omez(hrac.vy, -30, 24);
        hrac.turbo = Math.max(0, hrac.turbo - dt);
        hrac.rychlost += ((level.rychlost || 30) * (KLIDNY() ? 0.85 : 1) - hrac.rychlost) * dt * (hrac.turbo > 0 ? 0.05 : 0.45);
        hrac.rychlost = Math.min(62, hrac.rychlost);
        hrac.naklon += (vstup.naklon - hrac.naklon) * Math.min(1, dt * (rezim === 'kamera' ? 6 : 2.5));   // kamera: rychlejší odezva (dřív 2,5 = zpoždění ~0,4 s)
        // Zatáčení do stran (1. 12.): dřív náklon stáčel jen 1,1 rad/s a pomoc ke kruhu ho stáčela zpátky skoro stejně
        // silně — dítě se naklánělo a pták letěl dál rovně. Teď zatáčí rychleji, při náklonu navíc rovnou uhne
        // do strany (hned vidět reakci) a pomoc ke kruhu ustoupí, dokud hráč sám zatáčí.
        hrac.yaw -= hrac.naklon * 1.6 * dt;
        const ridi = Math.min(1, Math.abs(hrac.naklon) * 1.6);
        // jemná pomoc k dalšímu kruhu (děti)
        const cilK = level.typ === 'volny' ? null : kruhy[dalsiKruh];
        if (cilK) {
          const d = cilK.mesh.position.clone().sub(hrac.pos);
          let rozdil = Math.atan2(-d.x, -d.z) - hrac.yaw; rozdil = Math.atan2(Math.sin(rozdil), Math.cos(rozdil));
          const pomoc = KLIDNY() ? Math.min(1, level.pomoc + 0.35) : level.pomoc;
          if (Math.abs(rozdil) < 1.2) hrac.yaw += rozdil * 1.2 * pomoc * (1 - ridi) * dt;
          if (Math.abs(rozdil) > 1.6) hrac.yaw += Math.sign(rozdil) * 0.6 * dt;   // když letí úplně jinam, stočí ho zpátky
          // výškový magnet: u blížícího se kruhu ho jemně přitáhne do jeho výšky
          const vzd = Math.hypot(d.x, d.z);
          if (vzd < 230) hrac.pos.y += omez(d.y / 15, -1, 1) * (KOSTE && !vstup.smer ? 15 : 9) * pomoc * (1 - vzd / 260) * dt;
        } else if (level.typ === 'volny' && Math.hypot(hrac.pos.x, hrac.pos.z) > 1250) {
          let rozdil = Math.atan2(hrac.pos.x, hrac.pos.z) - hrac.yaw; rozdil = Math.atan2(Math.sin(rozdil), Math.cos(rozdil));
          hrac.yaw += omez(rozdil, -1, 1) * 0.9 * dt;
        }
        // na trati se nejde otočit: víc než asi 35° od směru trati tě hra plynule vrací, víc než 60° nepustí
        if (level.typ !== 'volny') {
          const ts = smerTrati(hrac.pos.z);
          let r = Math.atan2(Math.sin(hrac.yaw - ts), Math.cos(hrac.yaw - ts));
          if (Math.abs(r) > 0.6) r -= Math.sign(r) * (Math.abs(r) - 0.6) * Math.min(1, dt * 2.5);
          hrac.yaw = ts + omez(r, -1.05, 1.05);
        }
        const f = dopredu();
        hrac.pos.addScaledVector(f, hrac.rychlost * dt); hrac.pos.y += hrac.vy * dt;
        hrac.pos.addScaledVector(new THREE.Vector3(-f.z, 0, f.x), hrac.naklon * 12 * dt);   // úkrok do strany podle náklonu
        if (level.vitr) {
          vitrZmena -= dt;
          if (vitrZmena <= 0) { vitrSmer = -vitrSmer; vitrZmena = nahoda(6, 9); ctx.banner(vitrSmer > 0 ? '💨 ➜' : '⬅ 💨', '#ffffff'); }
          vitrTed += (vitrSmer * level.vitr * (0.75 + 0.25 * Math.sin(cas * 2.3)) - vitrTed) * Math.min(1, dt * 1.5);
          hrac.pos.addScaledVector(new THREE.Vector3(-f.z, 0, f.x), vitrTed * dt);
        }
        const zem = Math.max(vyskaTerenu(hrac.pos.x, hrac.pos.z), 0) + 2.5;
        if (hrac.pos.y < zem) { hrac.pos.y = zem; hrac.vy = Math.max(hrac.vy, 0); hrac.rychlost *= 1 - dt * 0.8; }
        if (hrac.pos.y > 320) { hrac.pos.y = 320; hrac.vy = Math.min(hrac.vy, 0); }
        // kaňon: stěny tě nepustí ven
        // (stěna tě jen zastaví a natočí podél trati — dřív tě točila dokola a šlo letět pozpátku)
        if (level.kanon) { const dx = hrac.pos.x - drahaX(hrac.pos.z); if (Math.abs(dx) > 21) { hrac.pos.x = drahaX(hrac.pos.z) + Math.sign(dx) * 21; const ts = smerTrati(hrac.pos.z); hrac.yaw += (ts - hrac.yaw) * Math.min(1, dt * 3); hrac.naklon *= 1 - Math.min(1, dt * 3); } if (hrac.pos.y > 95) hrac.pos.y = 95; }
        // jeskyně: trubice tě drží měkce (pružně), ne tvrdým vracením každý snímek — to sekalo
        for (const t of tunely) if (hrac.pos.z < t.zA && hrac.pos.z > t.zB) {
          const cx = drahaX(hrac.pos.z), cy = drahaY(hrac.pos.z);
          const dx = hrac.pos.x - cx, dy = hrac.pos.y - cy, r = Math.hypot(dx, dy);
          if (r > T_DRZI) {
            const nove = Math.min(T_POLOMER - 3, T_DRZI + (r - T_DRZI) * (1 - Math.min(1, dt * 8)));
            hrac.pos.x = cx + dx / r * nove; hrac.pos.y = cy + dy / r * nove;
            if (hrac.vy * dy > 0) hrac.vy *= 1 - Math.min(1, dt * 10);     // ven ze stěny už nestoupá
          }
        }
        // sloupy: náraz odrazí
        for (const s of sloupy) {
          const dx = hrac.pos.x - s.x, dz = hrac.pos.z - s.z, r = Math.hypot(dx, dz);
          if (r < s.r + 2.5) {
            hrac.pos.x = s.x + dx / r * (s.r + 2.6); hrac.pos.z = s.z + dz / r * (s.r + 2.6);
            if (hrac.otres <= 0) { hrac.otres = 0.4; hrac.rychlost *= 0.6; SFX.zasah(); ctx.zasah(); }
          }
        }
        hrac.otres = Math.max(0, hrac.otres - dt);

        // kruhy
        if (level.typ === 'volny') {
          for (const k of kruhy) {
            const od = hrac.pos.clone().sub(k.mesh.position);
            if (od.length() < polomerVolny + 0.5) {
              sebrano++; SFX.kruh(); jiskry.vystrel(k.mesh.position, '#ffd23f', 20, 8, 0.8);
              // těžší s každým kruhem
              level.rychlost = Math.min(obtL.rychlost + 16, obtL.rychlost + sebrano * obtL.zrychleni);
              polomerVolny = Math.max(6, obtL.polomer - sebrano * obtL.zuzeni);
              umistiVolnyKruh(k); continue;
            }
            if (od.dot(dopredu()) > 60 || od.length() > 800) umistiVolnyKruh(k);
          }
        } else {
          for (let i = dalsiKruh; i < Math.min(kruhy.length, dalsiKruh + 3); i++) {
            const k = kruhy[i], od = hrac.pos.clone().sub(k.mesh.position), pred = od.dot(k.smer);
            if (k.predchozi !== null && k.predchozi < 0 && pred >= 0) {
              const vRovine = od.clone().addScaledVector(k.smer, -pred).length();
              if (vRovine < 10.5 * level.velikost) {
                k.stav = 1; sebrano++; SFX.kruh(); jiskry.vystrel(k.mesh.position, '#ffd23f', 24, 9, 0.9); k.mesh.material = svit('#4dff88', 0.6);
                if (KOSTE) { hrac.turbo = Math.max(hrac.turbo, 0.45); hrac.rychlost = Math.min(42, hrac.rychlost + 5); }   // kruh = zrychlení
              }
              else { k.stav = -1; k.mesh.material = toon('#888888'); }
              dalsiKruh = i + 1;
            }
            k.predchozi = pred;
          }
          // když kruh úplně mine stranou, po chvíli ho počítá jako minutý
          const k = kruhy[dalsiKruh];
          if (k && hrac.pos.z < k.mesh.position.z - 40) { k.stav = -1; k.mesh.material = toon('#888888'); dalsiKruh++; }
          // level končí vždycky proletem cílovou bránou
          if (hrac.pos.z < zCil) vysledek();
        }
        if (KOSTE) for (const b of balonky) if (b.ziv && b.g.position.distanceTo(hrac.pos) < 5.5) prasknout(b);   // balónky se praskají proletem
        postava.g.position.copy(hrac.pos);
        postava.g.rotation.set(omez(hrac.vy * 0.02, vstup.strmhlav ? -0.6 : -0.2, 0.4), hrac.yaw, -hrac.naklon * 0.7);
        postava.kridla(hrac.turbo > 0.8 ? Math.sin(cas * 40) * 0.6 : vstup.kridla, cas);
        if (postava.stopa) jiskry.vystrel(hrac.pos.clone().addScaledVector(dopredu(), KOSTE ? -6 : -2.5), postava.stopa, postava.ohen ? 3 : 1, 1.2, 0.5);
        if (hrac.turbo > 0) jiskry.vystrel(hrac.pos.clone().addScaledVector(dopredu(), -2), '#4ff3ff', 2, 2, 0.4);
      }
      // po cíli: pták dolétá zpomaleně, při výhře kotrmelec a ohňostroj
      if (konecT >= 0 && stav === 'hra') {
        konecT += dt;
        hrac.rychlost += (14 - hrac.rychlost) * Math.min(1, dt * 2);
        hrac.vy *= 1 - Math.min(1, dt * 3);
        hrac.pos.addScaledVector(dopredu(), hrac.rychlost * dt); hrac.pos.y += (vyhraTed ? 6 : 0) * dt;
        const kotrmelec = vyhraTed && konecT > 0.3 && konecT < 1.5 ? (konecT - 0.3) / 1.2 * Math.PI * 2 : 0;
        postava.g.position.copy(hrac.pos);
        postava.g.rotation.set(vyhraTed ? -0.25 : 0, hrac.yaw, kotrmelec);
        postava.kridla(Math.sin(cas * (vyhraTed ? 14 : 5)) * 0.8, cas);
        if (vyhraTed) { dalsiRachejtle -= dt; if (dalsiRachejtle <= 0) { rachejtle(); dalsiRachejtle = 0.28; } }
      }
      // výsledek se ukáže podle herního času (ne podle hodin), aby oslava vždycky doběhla celá
      if (cekaVysledek && konecT >= cekaVysledek.za) { const v = cekaVysledek.data; cekaVysledek = null; ctx.konec(v); }
      if (cilBrana) cilBrana.children.forEach(o => { if (o.userData.vlajka) o.rotation.y = Math.sin(cas * 4 + o.userData.vlajka) * 0.35; });
      ohnostroj.aktualizuj(dt, 0);
      if (stav === 'hra' && !api.trenink) aktualizujDravce(dt);
      aktualizujVlnky();
      if (duch) {
        // duch letí podle záznamu; ukáže se až po startu a zmizí na konci své dráhy
        const i = casLevelu / KROK_ZAZNAMU, a = duchStopa[Math.min(duchStopa.length - 1, Math.floor(i))], b = duchStopa[Math.min(duchStopa.length - 1, Math.floor(i) + 1)], k = i - Math.floor(i);
        duch.g.visible = stav === 'hra' && !api.trenink && i < duchStopa.length - 1;
        if (duch.g.visible) {
          duch.g.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
          duch.g.rotation.set(-0.05, a[3] + (b[3] - a[3]) * k, -(a[4] + (b[4] - a[4]) * k) * 0.7);
          duch.kridla(a[5], cas);
        }
        duchKontrola -= dt; if (duchKontrola <= 0) { duchKontrola = 0.5; zduchovat(duch.g); }   // modely z souboru se načítají později
      }
      if (KOSTE) {
        aktualizujSoupere(dt, stav === 'hra' && !api.trenink);
        aktualizujStrely(dt);
        balonky.forEach(b => { if (b.ziv) { b.g.position.y = b.y0 + Math.sin(cas * 1.6 + b.faze) * 0.8; b.g.rotation.y = Math.sin(cas + b.faze) * 0.4; } });
      }
      // zvýraznění dalšího kruhu a šipka k němu
      const dalsi = level.typ === 'volny' ? null : kruhy[dalsiKruh];
      if (level.pohyb && level.typ !== 'volny') kruhy.forEach(k => { if (k.stav === 0) k.mesh.position.set(k.zaklad.x + Math.sin(cas * 0.9 + k.faze) * level.pohyb, k.zaklad.y + Math.sin(cas * 1.3 + k.faze * 1.3) * level.pohyb * 0.8, k.zaklad.z); });
      kruhy.forEach((k, i) => { if (k.stav === 0 && level.typ !== 'volny') { const akt = i === dalsiKruh; k.mesh.scale.setScalar((akt ? 1 + Math.sin(cas * 6) * 0.08 : 0.85) * level.velikost); k.mesh.material = akt ? svit('#ffd23f', 0.9) : svit('#ffc928', 0.3); } });
      // proužky větru letí ve směru větru
      if (level.vitr && stav === 'hra') {
        const f2 = dopredu(), bok2 = new THREE.Vector3(-f2.z, 0, f2.x);
        for (const m of proudky) {
          m.position.addScaledVector(bok2, vitrSmer * 70 * dt); m.rotation.y = hrac.yaw + Math.PI / 2;
          const od = m.position.clone().sub(hrac.pos);
          if (Math.abs(od.dot(bok2)) > 50 || od.dot(f2) < -20 || od.dot(f2) > 80) umistiProudek(m, false);
        }
      }
      if (dalsi && stav === 'hra') {
        sipka.visible = true;
        sipka.position.copy(hrac.pos).add(new THREE.Vector3(0, 4.5, 0)).addScaledVector(dopredu(), 3);
        sipka.lookAt(dalsi.mesh.position);
      } else sipka.visible = false;

      // kamera za letcem
      const f = dopredu();
      // v trubici (a kousek před ní) jde kamera blíž a níž, aby zůstala uvnitř a neviděla přes stěnu
      const zKam = hrac.pos.z + 20;
      const blizkoTunelu = tunely.some(t => zKam < t.zA + 25 && hrac.pos.z > t.zB - 5);
      vTunelu += ((blizkoTunelu ? 1 : 0) - vTunelu) * Math.min(1, dt * 3);
      const zpet = (KOSTE ? 9.5 : 17) - 8 * vTunelu, nahoru = (KOSTE ? 5.5 : 9) - 6 * vTunelu;   // na koštěti kamera blíž, jezdec je víc vidět
      let cilKam = hrac.pos.clone().addScaledVector(f, -zpet).add(new THREE.Vector3(0, nahoru, 0));
      if (konecT >= 0 && vyhraTed) {
        // oslava: kamera přeletí dopředu a dívá se na postavičku zepředu z boku
        const bok = new THREE.Vector3(-f.z, 0, f.x), k = Math.min(1, konecT / 1.2);
        cilKam = hrac.pos.clone().addScaledVector(f, -17 + 15 * k).addScaledVector(bok, 25 * k).add(new THREE.Vector3(0, 9 - 3 * k, 0));
      }
      kamPos.lerp(cilKam, 1 - Math.exp(-5.5 * dt));   // kamera za letcem dotahuje rychleji, zatáčka je vidět dřív
      // kamera nesmí vyjet ze stěny trubice
      for (const t of tunely) if (kamPos.z < t.zA && kamPos.z > t.zB) {
        const cx = drahaX(kamPos.z), cy = drahaY(kamPos.z), dx = kamPos.x - cx, dy = kamPos.y - cy, r = Math.hypot(dx, dy);
        if (r > T_POLOMER - 3) { kamPos.x = cx + dx / r * (T_POLOMER - 3); kamPos.y = cy + dy / r * (T_POLOMER - 3); }
      }
      camera.position.copy(kamPos).add(new THREE.Vector3((Math.random() - 0.5) * hrac.otres * 2, (Math.random() - 0.5) * hrac.otres * 2, 0));
      camera.lookAt(konecT >= 0 && vyhraTed ? hrac.pos.clone().addScaledVector(f, 8).add(new THREE.Vector3(0, 5, 0)) : hrac.pos.clone().addScaledVector(f, 12));
      camera.fov = 68 + (hrac.rychlost - 30) * 0.55 + hrac.turbo * 6; camera.updateProjectionMatrix();
      nebe.mesh.position.copy(camera.position);
      voda.position.set(hrac.pos.x, 0, hrac.pos.z);
      slunce.position.copy(hrac.pos).add(new THREE.Vector3(30, 60, 20)); slunce.target.position.copy(hrac.pos);
      jiskry.aktualizuj(dt, 0);
    },
  };
  return api;
}
