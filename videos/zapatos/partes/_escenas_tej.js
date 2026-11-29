//@@LUGAR
// «Never Leave Your Shoes Outside» — escenas (terror de noche, largo, cámara «llega» con pasadas, 29-nov-2026).
// Toby = ME, Mia = TIB, Mamá = MAMA, Grandpa Tuck = PAPA, Mr. Gable = ELR.GABLE. El Caminante: CAM (_caminante.js); pueblo e interiores: PZ (_brindle.js).
const LUGAR = L => RUTA_DE[L] ?? 0;
const PISO = (x, z) => sueloT(x, z);
const ponerP = (k, x, z, ry = 0) => { k.g.visible = true; k.g.position.set(x, PISO(x, z), z); k.g.rotation.set(0, ry, 0) };
const enAire = (k, p, ry = 0) => { k.g.visible = true; k.g.position.set(p[0], p[1], p[2]); k.g.rotation.set(0, ry, 0) };
const ryA = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const P2 = a => a.length === 3 ? [a[0], a[2]] : a;

//@@SHOTS
let t_ = 0;
const HD = (k, dy = -.2) => () => add(headW(k).toArray(), [0, dy, 0]);
const FRC = (k, d0 = 2.6, ang = 0, dy0 = .1) => () => { const d = Math.max(d0, 2.6), dy = dy0 + .35, h = headW(k), a = k.g.rotation.y + ang; return [h.x + Math.sin(a) * d, h.y + dy, h.z + Math.cos(a) * d] };
const EL = { ME, TIB, TOBY: ME, MIA: TIB, MOM: MAMA, TUCK: PAPA, GABLE: ELR.GABLE };
const FRC2 = (n, d, ang, dy) => () => FRC(EL[n], d, ang, dy)();
const HD2 = (n, dy = -.25) => () => HD(EL[n], dy)();
const BOCAR = (o = [0, 0, 0]) => () => add(RANA.bocaW(), o);
const CABEZAR = (o = [0, 0, 0]) => () => add(RANA.cabezaW(), o);
const TW = (n, w = 0) => () => w ? wt(I[n], w) - .15 : S[I[n]] + .001;
const PA = (n, w, p, l, f = 55, o = {}) => ({ t: TW(n, w), p, l, f, _n: n, ...o });
// la calle donde viven Toby y Ollie (mirando al norte, a la montaña)
const CASA = [-1.6, 16], OLL = [-.3, 16.4];
const RUTAS = [];
// TOMAS DE VOLZE: una toma = un movimiento continuo (campana de velocidad), cortes solo al cambiar de lugar
const TT = (n, w, p0, p1, l0, l1, f0, f1, o = {}) => ({ t: TW(n, w), p0, p1, l0, l1, f0, f1, ...o });
const OR = (n, w, c, a0, a1, r0, r1, h0, h1, l0, l1, f0, f1, o = {}) => ({ t: TW(n, w), orb: { c, a0, a1, r0, r1, h0, h1 }, p0: [0, 0, 0], l0, l1, f0, f1, ...o });
const PIE = k => () => k.g.position.toArray();
// TABLA DE PLANOS «LLEGA» (dueño, 29-nov-2026): por cada cosa que se nombra, llegada rápida + zoom, y mientras se habla
// de eso la cámara se aleja o lo rodea. LL(frase, palabra, centro, { a0→a1 ángulo, r0→r1 radio, h0→h1 alto, fz→f1 FOV }).
const LL = (n, w, c, o) => ({ t: TW(n, w), beat: true, c, ...o });
// TABLA DE PLANOS (cámara «llega» aprobada): pasada → zoom → rodea (A, FOV +7) o se aleja (B, radio ×1,5). rel = ángulos
// relativos a hacia dónde mira el personaje (0 = de frente).
const GLW = () => ELR.GLOBO.getWorldPosition(new THREE.Vector3()).toArray();
const PUNTA = (dy = 0) => () => add(RANA.lenguaPunto(1), [0, dy, 0]);
const DEN = (f, o = [0, 0, 0]) => () => add(RANA_DENTRO[f](), o);
// TABLA DE PLANOS «Never Leave Your Shoes Outside» (cámara «llega» con pasadas). VTT = plano fijo de un interior que empuja
// despacio (los interiores lejanos entran con corte: cambio de lugar). dentro: 1 = el plano está adentro de una casa real.
const CWR = (o = [0, 6, 0]) => () => add(CAM.G.position.toArray(), o);
const CW = (f, a, o) => () => typeof a === "string" ? add(CAM[f](a), o || [0, 0, 0]) : add(CAM[f](), a || [0, 0, 0]);
const PZW = (f, a, o = [0, 0, 0]) => () => add(a === undefined ? PZ[f]() : PZ[f](a), o);
const VTT = (n, w, g, o = {}) => { const v = () => PZ[g](), q = (k, i) => () => { const V = v(); return i ? [V[3], V[4], V[5]] : [V[0] + (V[3] - V[0]) * k, V[1] + (V[4] - V[1]) * k, V[2] + (V[5] - V[2]) * k] };
  return { t: TW(n, w), p0: q(0, 0), p1: q(o.k ?? .18, 0), l0: q(0, 1), l1: q(0, 1), f0: o.f ?? 52, f1: (o.f ?? 52) - 4, ...o } };
const TOMASV = [
  // «Something TALL is wearing my sister's shoes» — desde los chicos en la calle, la criatura enorme viniendo
  LL("open", 1, CW("cabezaW", [0, -4, 0]), { a0: .02, a1: .05, r0: 46, h0: -15, h1: -14.5, fz: 40, f1: 46, de: [-3.2, 1.6, 21], fd: 58 }),
  // «my SISTER'S shoes» — los zapatitos azules cosidos en la pierna
  LL("open", 5, CWR([0, 6.5, 0]), { a0: .55, a1: .8, r0: 9, h0: 0, h1: .5, fz: 44, f1: 50 }),
  // «In BRINDLEMOOR» — el pueblo de noche desde arriba
  LL("rule", 1, [0, 0, -10], { a0: .3, a1: .2, r0: 46, r1: 64, h0: 36, h1: 44, fz: 50, f1: 50 }),
  // «Not on the PORCH» — un porche vacío
  LL("rule", 11, [-5.6, 1, 20.2], { a0: 1.35, a1: 1.05, r0: 4.2, h0: .8, h1: 1.2, fz: 44, f1: 51 }),
  // «the SHOE WALKER comes down from the hills»
  LL("comes", 4, CW("cabezaW", [0, -6, 0]), { a0: .1, a1: .02, r0: 70, r1: 100, h0: -10, h1: -6, fz: 40, f1: 40 }),
  // «as tall as the CHURCH»
  LL("look", 5, [3, 11, -70], { a0: .02, a1: -.04, r0: 52, r1: 70, h0: -8, h1: -6, fz: 44, f1: 44 }),
  // «Its LEGS are thin as broom handles»
  LL("look", 7, CW("rodillaW", "izq"), { a0: .6, a1: 1.1, r0: 9, h0: -2, h1: -1, fz: 44, f1: 51 }),
  // «covered in SHOES. Hundreds of them» — la pierna de cerca
  LL("look", 17, CW("botasGableW", [0, 1.5, 0]), { a0: .9, a1: .7, r0: 3.6, r1: 5.4, h0: .3, h1: .6, fz: 42, f1: 42 }),
  // «It TAKES every shoe left outside» — la mano baja a un porche
  LL("sews", 1, [5.4, 1.2, 7.8], { a0: -.95, a1: -.7, r0: 7, h0: 1.5, h1: 2.2, fz: 46, f1: 53 }),
  // «and SEWS it onto its legs»
  LL("sews", 7, CW("rodillaW", "der", [0, -3, 0]), { a0: -.3, a1: -.15, r0: 7, r1: 10, h0: 0, h1: .5, fz: 44, f1: 44 }),
  // «Right up to your BED» — la cara pegada a la ventana de arriba
  VTT("bed", 9, "camCuarto", { de: 1, dentro: 1, k: .12 }),
  // «Old Mr. GABLE left his boots out» (recuerdo sepia) — Gable y sus botas en el escalón
  LL("gable", 2, [6, 1, 14.9], { a0: -1.2, a1: -1.45, r0: 4.6, h0: .5, h1: .8, fz: 46, f1: 52, de: [1.5, 2.6, 21], fd: 56 }),
  // «heavy boots on his STAIRS» — la escalera de Gable
  VTT("stairs", 0, "camGable", { de: 1 }),
  // «every kid sleeps with their shoes under the PILLOW»
  VTT("pillow", 0, "camCuarto", { de: 1, dentro: 1, k: .15 }),
  // «MINE smell terrible» — la almohada levantada
  VTT("pillow", 12, "camCuarto", { dentro: 1, k: .45 }),
  // «GRANDPA TUCK is the town cobbler» — Tuck en su mesa
  VTT("tuck", 0, "camTaller", { de: 1, dentro: 1, k: .2 }),
  // «He keeps them in the BACK» — los zapatos gigantes en el fondo
  VTT("big", 11, "camFondo", { de: 1 }),
  // «My sister MIA is six»
  LL("mia", 0, HD2("MIA", -.6), { rel: TIB, a0: -.5, a1: .1, r0: 4, h0: .5, h1: .7, fz: 44, f1: 50, de: [2.5, 2.4, 21], fd: 56 }),
  // «She KICKS them off everywhere»
  LL("mia", 9, HD2("MIA", -.7), { rel: TIB, a0: .7, a1: .45, r0: 2.6, r1: 3.8, h0: .2, h1: .4, fz: 42, f1: 42 }),
  // «she kicked them off on the PORCH. Little BLUE shoes»
  LL("porch", 8, PZW("porcheW", undefined, [0, .3, 0]), { a0: 1.6, a1: 1.2, r0: 3.2, h0: 1.4, h1: 1.6, fz: 44, f1: 51 }),
  LL("porch", 10, PZW("porcheW", undefined, [0, .1, 0]), { a0: 1.3, a1: 1.15, r0: 1.1, r1: 1.7, h0: .45, h1: .6, fz: 38, f1: 38 }),
  // «NOBODY noticed» — la casa con la puerta cerrada y los zapatos afuera
  LL("nobody", 0, [-5.6, 2.2, 13.2], { a0: 1.2, a1: .9, r0: 7, h0: 1, h1: 1.6, fz: 46, f1: 46 }),
  // «the street LAMPS flickered»
  LL("midnight", 4, [3.6, 3.4, 4], { a0: -.5, a1: -.2, r0: 6, h0: -.8, h1: -.4, fz: 46, f1: 53 }),
  // «CLACK. Clack. Clack» — los pies llenos de zapatos golpeando la calle
  LL("clack", 4, CWR([0, 2, 0]), { a0: .25, a1: .1, r0: 9, r1: 13, h0: .5, h1: 1, fz: 46, f1: 46 }),
  // «I looked out the WINDOW» — desde la calle entra por la ventana del cuarto
  LL("window", 1, () => add(headW(ME).toArray(), [0, -.3, 0]), { rel: ME, a0: Math.PI - .8, a1: Math.PI - .55, r0: 2.4, h0: .25, h1: .35, fz: 46, f1: 52, dentro: 1, de: () => add(headW(ME).toArray(), [-2.4, .5, -1.4]), fd: 56 }),
  // «Its LEGS went past the glass» — mirando afuera por la ventana
  VTT("window", 6, "camVentana", { k: .1, dentro: 1 }),
  // «A long white HAND came down onto our porch»
  LL("hand", 3, CW("manoW", "der"), { a0: 1.9, a1: 1.6, r0: 6, h0: 2, h1: 2.4, fz: 44, f1: 51, de: [-1, 4, 23], fd: 56 }),
  // «and picked up MIA'S shoes»
  LL("hand", 12, PZW("porcheW", undefined, [0, .5, 0]), { a0: 1.45, a1: 1.25, r0: 3, r1: 4.5, h0: 1, h1: 1.4, fz: 42, f1: 42 }),
  // «I watched it SEW them on» / «Mr. GABLE'S boots»
  LL("sewn", 3, CW("zapatosNiniaW"), { a0: .8, a1: 1.3, r0: 4.5, h0: .4, h1: .8, fz: 42, f1: 49 }),
  LL("sewn", 15, CW("botasGableW"), { a0: 1, a1: .8, r0: 3, r1: 4.5, h0: .3, h1: .6, fz: 40, f1: 40 }),
  // «In the morning, MIA was crying»
  LL("morning", 3, HD2("MIA", -.2), { rel: TIB, a0: -.4, a1: .3, r0: 2.6, h0: .3, h1: .5, fz: 42, f1: 49 }),
  // «nailing BOARDS over the stairs»
  VTT("boards", 0, "camEscaleraLado", { de: 1 }),
  // «To Mia's BED» — la cama vacía de Mia
  VTT("tonight", 0, "camCuarto", { de: 1, dentro: 1, k: .3 }),
  // «So I RAN to Grandpa Tuck's shop» — Toby corriendo por la calle de día
  LL("run", 0, () => add(headW(ME).toArray(), [0, -.4, 0]), { rel: ME, a0: .5, a1: .2, r0: 4, r1: 6, h0: .6, h1: 1, fz: 44, f1: 44, de: [2.5, 2.4, 6], fd: 56 }),
  // «two GIANT shoes. Each one as long as a canoe»
  VTT("back", 0, "camFondo", { de: 1, k: .25 }),
  // «Grandpa Tuck didn't look SURPRISED»
  LL("trying", 3, () => add(headW(PAPA).toArray(), [0, -.4, 0]), { rel: PAPA, a0: .35, a1: -.15, r0: 3, h0: .3, h1: .5, fz: 44, f1: 50, dentro: 1 }),
  // «It was a KID once» (sepia) — un chico descalzo que se va a los cerros
  LL("child", 0, () => add(headW(VECINOS[0]).toArray(), [0, -.6, 0]), { a0: .2, a1: .05, r0: 5, r1: 8, h0: 1.5, h1: 2.5, fz: 44, f1: 44, de: [0, 9, -126], fd: 56 }),
  // «looking for shoes that FIT» — los zapatos gigantes sin terminar
  VTT("fit", 0, "camFondo", { de: 1, k: .3 }),
  // «I never finished these. HELP me»
  VTT("finish", 4, "camFondo", { k: .4 }),
  // «Grandpa CUT. I STITCHED»
  LL("work", 5, () => add(headW(PAPA).toArray(), [0, -.6, 0]), { rel: PAPA, arco: 3, a0: -.4, a1: -.2, r0: 2.8, h0: .5, h1: .7, fz: 44, f1: 50, dentro: 1 }),
  LL("work", 7, () => add(headW(ME).toArray(), [0, -.6, 0]), { rel: ME, arco: 2.5, a0: -.5, a1: -.2, r0: 2.6, h0: .5, h1: .7, fz: 44, f1: 50, dentro: 1 }),
  // «At midnight, the LAMPS flickered again»
  LL("again", 0, [3.6, 3.4, 4], { a0: -.3, a1: -.05, r0: 6, h0: -.8, h1: -.4, fz: 46, f1: 53, de: [2.5, 2.6, 24], fd: 56 }),
  // «It was COMING up our street. In Mia's tiny SHOES»
  LL("coming", 5, CW("cabezaW", [0, -6, 0]), { a0: .05, a1: .02, r0: 40, r1: 52, h0: -12, h1: -10, fz: 44, f1: 44 }),
  LL("coming", 11, CWR([0, 6.5, 0]), { a0: .45, a1: .6, r0: 9, h0: -1, h1: -.6, fz: 44, f1: 48 }),
  // «We DRAGGED the giant shoes onto our porch»
  LL("place", 1, [1.2, 1.2, 18.2], { a0: .25, a1: .1, r0: 7, h0: 1.4, h1: 1.8, fz: 48, f1: 54 }),
  // «It STOPPED. It looked down at them»
  LL("stop", 1, CW("cabezaW", [0, -5, 0]), { a0: .12, a1: .05, r0: 22, r1: 32, h0: -8, h1: -6, fz: 44, f1: 44 }),
  // «Then it BENT down. Slowly»
  LL("bend", 2, CW("cabezaW", [0, -2, 0]), { a0: .1, a1: .2, r0: 17, h0: 3, h1: 4, fz: 46, f1: 50 }),
  // «It slipped one long white FOOT into the first shoe»
  LL("slip", 5, CW("pieW", "der", [0, .8, 0]), { a0: .5, a1: .35, r0: 4, r1: 5.5, h0: 1.6, h1: 1.9, fz: 44, f1: 44 }),
  // «They FIT» — la cara de cerca
  LL("fits", 1, CW("cabezaW"), { a0: .2, a1: -.1, r0: 5, h0: 0, h1: .2, fz: 40, f1: 47 }),
  // «Every shoe on its legs FELL off. Hundreds of them, raining»
  LL("rain", 5, CW("rodillaW", "izq"), { a0: .15, a1: .05, r0: 18, r1: 27, h0: -2, h1: 1, fz: 46, f1: 46 }),
  // «Mia's little blue shoes LANDED right at her feet»
  LL("landed", 2, [-2.4, .8, 19.6], { arco: 0, a0: .25, a1: -.1, r0: 2.6, h0: -.35, h1: -.2, fz: 52, f1: 56 }),
  // «walked back into the HILLS. Quietly»
  LL("walk", 5, CWR([0, 11, 0]), { a0: .04, a1: .02, r0: 20, r1: 30, h0: -5, h1: -3, fz: 46, f1: 46 }),
  // «Mr. Gable KNOCKED on his own front door. Barefoot»
  LL("knock", 0, [5.4, 1.1, 14.87], { a0: -.45, a1: -.6, r0: 3.6, h0: .4, h1: .6, fz: 48, f1: 54, de: [2, 2.4, 22], fd: 56 }),
  LL("knock", 11, () => add(ELR.GABLE.g.position.toArray(), [0, .4, 0]), { a0: -.75, a1: -.65, r0: 2.4, r1: 3.2, h0: .3, h1: .5, fz: 44, f1: 44 }),
  // «every kid leaves one pair of shoes on the PORCH»
  LL("now", 0, PZW("porcheW", undefined, [0, .3, 0]), { a0: 1.4, a1: 1.15, r0: 3.4, r1: 5, h0: 1.2, h1: 1.6, fz: 44, f1: 44 }),
  // «Last night, MIA left hers too» / «something TALL is wearing them» (loop con el arranque)
  LL("end", 2, HD2("MIA", -.3), { rel: TIB, de: [-.5, 2, 18], fd: 56, a0: -.5, a1: -.2, r0: 3, h0: .4, h1: .6, fz: 42, f1: 49 }),
  LL("end", 8, CW("cabezaW", [0, -4, 0]), { a0: .02, a1: .02, r0: 46, h0: -14.5, h1: -14.5, fz: 46, f1: 40 }),
];
TOMASV.forEach(T => { if (T.beat && T.rel && T.r0 < 3.6) { const k = 3.6 / T.r0; T.r0 *= k; if (T.r1) T.r1 *= k } if (T.beat && T.rel && T.fz < 46) { T.f1 = (T.f1 ?? T.fz) + 46 - T.fz; T.fz = 46 } });
const RUTA_DE = {}; ORDEN.forEach((n, L) => { RUTAS.forEach((R, i) => { if (R.some(p => p._n === n)) RUTA_DE[L] = i }) });
const SHOTS = Object.fromEntries(ORDEN.map((n, i) => [i, [sh(0, [0, 10, 40], [0, 10, 40], [0, 0, 0], null, 50)]]));
const propMano = (obj, k, dy = -.15) => { k.g.updateMatrixWorld(true); const p = k.handR.getWorldPosition(new THREE.Vector3()); obj.position.set(p.x, p.y + dy, p.z); obj.visible = true };
const ZP_OTRO = PZ.nuevoPar({ tipo: "bota" }); ZP_OTRO.visible = false; scene.add(ZP_OTRO);
// utilería del recuerdo (frase «cost»): el granero rojo de Mr. Pike en la loma al este del estanque, y la brocha de mamá
const GRANERO_M = (() => { const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: "#c42a2a", roughness: .6 }), wh = new THREE.MeshStandardMaterial({ color: "#f3efe6", roughness: .6 }), tj = new THREE.MeshStandardMaterial({ color: "#5a5a60", roughness: .7 });
  const B = (w, h, d, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; g.add(o); return o };
  B(6, 4, 7, red, 0, 2, 0); B(6.2, .25, 7.2, wh, 0, .12, 0); [-1, 1].forEach(s => B(3.9, .3, 7.6, tj, s * 1.55, 5.1, 0, -s * .62));
  const fr = new THREE.Shape(); fr.moveTo(-3, 0); fr.lineTo(3, 0); fr.lineTo(0, 2.3); fr.lineTo(-3, 0);
  [-3.51, 3.51].forEach(z => { const m = new THREE.Mesh(new THREE.ShapeGeometry(fr), red); m.position.set(0, 4, z); if (z < 0) m.rotation.y = Math.PI; g.add(m) });
  B(2.4, 2.8, .12, wh, 0, 1.4, 3.56); B(2.1, .16, .14, red, 0, 1.4, 3.6, .86); B(2.1, .16, .14, red, 0, 1.4, 3.6, -.86); B(.9, .9, .12, wh, 0, 4.6, 3.56);
  g.visible = false; scene.add(g); return g })();
const GRANERO_P = [50, -130], GRANERO_W = () => GRANERO_M.position.toArray();
const BROCHA = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: "#8a6a44", roughness: .7 }), c = new THREE.MeshStandardMaterial({ color: "#9a9aa0", roughness: .5 }); const a = new THREE.Mesh(new THREE.BoxGeometry(.05, .3, .05), m); a.position.y = .15; const b = new THREE.Mesh(new THREE.BoxGeometry(.14, .12, .06), c); b.position.y = -.05; BROCHA.add(a, b); BROCHA.visible = false; scene.add(BROCHA) }

//@@ESCENA
const QS = new URLSearchParams(location.search), VISTA = QS.get("vista") ? QS.get("vista").split(",").map(Number) : null;
let ENV_OK = false;
window.MAPA = () => RECTS.map(R => [R.x, R.z, R.w, R.d, R.ry || 0]);
function setScene(t) {
  t_ = t; POST = { flash: 0, sepia: 0 };
  if (!ENV_OK) { Object.assign(ENV, ENV_HOLLOW); ENV.dia = { ...ENV.dia, exp: 1.95, hemi: 1.75, grade: ["#ffa850", .17] }; if (typeof M_CHARCO !== "undefined") { M_CHARCO.color.set("#8fb2d4"); M_CHARCO.envMap = null; M_CHARCO.metalness = .15; M_CHARCO.roughness = .12; M_CHARCO.needsUpdate = true } cam.far = 3000; cam.updateProjectionMatrix(); LEJOS_T.BANDAS.forEach((B, k) => { if (k > 0) B.m.visible = false }); ENV_OK = true }   // luz como Volze (medida: brillo .49, negros 2 %, calidez .12)
  const L = lineAt(t), N = ORDEN[L], lt = t - s(L), len = (S[L + 1] ?? DUR) - s(L), k = P(lt, 0, len), dW = kk => wt(L, kk) - s(L);
  mundoReset(); utileriaReset(); lejosReset(); TEJEDORA.ocultar(); if (typeof sallowR !== "undefined") sallowR.ocultar(); TEMBLOR = 0;
  ALL.forEach(c => { c.g.visible = false; pose(c, t, {}); quieto(c, t); setFace(c, "neutral") });
  GRANERO_M.visible = false; BROCHA.visible = false; ZP_OTRO.visible = false; if (ELR.vestirReset) ELR.vestirReset();
  setEnv(QS.get("env") || "noche"); ambiente(t);
  const V = VECINOS, mira = (c, x, z, tx, tz, cara) => { ponerP(c, x, z, ryA(x, z, tx, tz)); if (cara) setFace(c, cara) };
  const chicosCalle = (caraT = "scared", caraM = "scared", z0 = 12.6) => { mira(ME, -3.6, z0 + 1.5, 0, -60, caraT); mira(TIB, -3.2, z0, 0, -60, caraM); ELR.descalza(TIB, true) };
  const noche = (k = 1) => { setEnv(QS.get("env") || "noche"); ambiente(t); PZ.faroles(k, t) };
  const dia = () => { setEnv("amanecer"); ambiente(t); PZ.faroles(0, t) }, adentro = () => { setEnv("interior"); ambiente(t); PZ.faroles(1, t) };
  const anda = (x, z0, vel, ry = 0, ninia = false) => { const z = z0 + (ry === 0 ? 1 : -1) * vel * lt; CAM.poner(x, z, ry); CAM.caminar(t, vel); if (ninia) CAM.zapatosNinia(true); return z };
  const GIG = [-.4, 13.6];   // donde quedan los zapatos gigantes, en la calle frente al porche (la criatura se para ahí)
  const flick = 1 - .55 * Math.max(0, Math.sin(t * 23) * Math.sin(t * 7.3));
  noche(1);
  switch (N) {
    case "open": { chicosCalle("terrified", "shock"); anda(.6, -30, 1.9, 0, true); CAM.mirar([-3.4, 1.4, 13.3], .6); break }
    case "rule": { noche(1); break }
    case "comes": { anda(1, -168, 2.2, 0); CAM.mirar([0, 3, 16], .4); break }
    case "look": { CAM.poner(3, -70, 0); CAM.mirar([0, 3, 16], .5); break }
    case "sews": { CAM.poner(1.6, 3, 0); const zp = [5.5, CAM_PISO(5.5, 7.8) + .01, 7.8]; const u = P(lt, .1, dW(6)); const h = CAM.mano("der", zp, Math.min(1, u * 1.05));
      ZP_OTRO.visible = true; if (u < .95) ZP_OTRO.position.set(...zp); else ZP_OTRO.position.set(h[0], h[1] - .15, h[2]); if (lt > dW(7)) { CAM.coser(t, 1); const h = CAM.manoW("der"); ZP_OTRO.position.set(h[0], h[1] - .15, h[2]) } break }
    case "bed": { const ub = P(lt, 0, dW(9)); if (lt > dW(9)) { PZ.cuarto(true); const c = PZ.camaW(0), c1 = PZ.camaW(1); enAire(ME, c, Math.PI / 2); ELR.dormido(ME, t); setFace(ME, "dormido"); enAire(TIB, c1, Math.PI / 2); ELR.dormido(TIB, t); setFace(TIB, "dormido") } if (ub < 1) { CAM.poner(1.6 - 3.2 * ub, 3 + 11 * ub, 0); CAM.caminar(t, 4.6) } else { CAM.poner(-1.6, 14, -Math.PI / 2); CAM.agacharse(.75 * P(lt, dW(9), len)) } CAM.mirar([-8, 4, 14], 1); break }
    case "gable": { dia(); POST.sepia = 1; mira(ELR.GABLE, 5.7, 14.87, 1, 14.87, "warm"); PZ.botasGable(true); break }
    case "stairs": { dia(); POST.sepia = 1; PZ.gable(true); break }
    case "pillow": { PZ.cuarto(true); const c = PZ.camaW(0); enAire(ME, c, Math.PI / 2); ELR.dormido(ME, t); setFace(ME, "dormido"); PZ.almohada(lt > dW(12) ? P(lt, dW(12), dW(12) + .6) : 0); const c1 = PZ.camaW(1); enAire(TIB, c1, Math.PI / 2); ELR.dormido(TIB, t); setFace(TIB, "dormido"); break }
    case "tuck": { const V = PZ.camTaller(), b = [V[3], 0, V[5]], dx = b[0] - V[0], dz = b[2] - V[2], dl = Math.hypot(dx, dz), p = [b[0] + dx / dl * .85, 0, b[2] + dz / dl * .85]; ponerP(PAPA, p[0], p[2], ryA(p[0], p[2], V[0], V[2])); ELR.cortarCuero(PAPA, t); setFace(PAPA, "tuck"); break }
    case "big": { PZ.taller(true); const g = PZ.tallerFondoW(0); CAM.gigantes([g[0], g[1], g[2]], PZ.tallerFondoRy, .82); break }
    case "mia": { mira(TIB, -3.6, 17.2, 2, 19.5, "happy"); if (lt > dW(8)) ELR.patear(TIB, P(lt, dW(8), dW(8) + .8), t); mira(ME, -5.2, 19.6, -3.6, 17.2, "warm"); break }
    case "porch": { CAM.zapMia([PZ.porcheW()[0], PZ.porcheW()[1], PZ.porcheW()[2]], .6); mira(TIB, -3.6, 17.2, 2, 19.5, "happy"); ELR.descalza(TIB, true); if (lt < dW(4)) ELR.patear(TIB, .5 + .5 * P(lt, 0, dW(4)), t); break }
    case "nobody": { CAM.zapMia(PZ.porcheW(), .6); const d = PZ.puertaW(); mira(MAMA, d[0] + .5, d[2] - .3 - .4 * P(lt, 0, len), d[0] - 1, d[2], "neutral"); mira(ME, d[0] + 1.6, d[2] + .5 - .4 * P(lt, 0, len), d[0] - 1, d[2], "neutral"); andar(MAMA, t); andar(ME, t + .3); break }
    case "midnight": { noche(flick); CAM.zapMia(PZ.porcheW(), .6); break }
    case "clack": { noche(.8); CAM.zapMia(PZ.porcheW(), .6); anda(1.3, 3.8, 2.4, 0); break }
    case "window": { PZ.cuarto(true); noche(.8); CAM.zapMia(PZ.porcheW(), .6); const v = PZ.ventanaPieW(); ponerP(ME, v[0], v[2] + .9, Math.PI / 2); ME.g.position.y = v[1]; ELR.mirarVentana(ME, t); setFace(ME, "terrified"); anda(1.3, 11, 2.3, 0); break }
    case "hand": { noche(.8); CAM.poner(-.4, 17.6, Math.PI); const pw = PZ.porcheW(), tg = [pw[0], pw[1] + .01, pw[2]], u = P(lt, .2, dW(12) + .3); const h = CAM.mano("der", tg, u); CAM.mirar(tg, 1); CAM.zapMia(u < .95 ? tg : [h[0], h[1] - .12, h[2]], .6); break }
    case "sewn": { noche(.8); CAM.poner(-.4, 17.6, Math.PI); const pw = PZ.porcheW(), sube = eIO(P(lt, 0, 1.1));
      if (sube < 1) { CAM.zapatosNinia(false); const tg = [pw[0] + (CAM.zapatosNiniaW()[0] - pw[0]) * sube, pw[1] + 1.2 + (CAM.zapatosNiniaW()[1] - pw[1] - 1.2) * sube, pw[2] + (CAM.zapatosNiniaW()[2] - pw[2]) * sube]; const h = CAM.mano("der", tg, 1); CAM.zapMia([h[0], h[1] - .12, h[2]], .6) }
      else if (lt < dW(7)) { CAM.coser(t, 1); CAM.zapatosNinia(false); const h = CAM.manoW("der"); CAM.zapMia([h[0], h[1] - .12, h[2]], .6) }
      else { CAM.coser(t, 1); CAM.zapatosNinia(true); CAM.zapMia(null) } CAM.mirar(CAM.zapatosNiniaW(), .8); break }
    case "morning": { dia(); mira(TIB, -4.2, 13.4, 2, 13.4, "llanto"); ELR.descalza(TIB, true); ELR.llorar(TIB, t, { manos: "cara" }); mira(ME, -3, 15, -4.2, 13.4, "sad"); break }
    case "boards": { adentro(); PZ.escalera(true); const e = PZ.escaleraW(); enAire(MAMA, e, PZ.escaleraRy); ELR.martillar(MAMA, t); PZ.martillo(MAMA, (t / .62) % 1, "L"); PZ.tablas(P(lt, .3, len)); setFace(MAMA, "determined"); break }
    case "tonight": { noche(1); PZ.cuarto(true); const c1 = PZ.camaW(1); enAire(TIB, c1, Math.PI / 2); ELR.dormido(TIB, t); setFace(TIB, "sleepy"); break }
    case "run": { dia(); ponerP(ME, -1, 6 + 4.2 * lt, 0); ELR.correr(ME, t); setFace(ME, "determined"); break }
    case "back": case "trying": case "child": case "fit": case "finish": case "work": {
      adentro(); R.toneMappingExposure *= .62; PZ.taller(true); const g = PZ.tallerFondoW(0), b = PZ.bancoPieW ? PZ.bancoPieW(0) : g; CAM.gigantes([g[0], g[1], g[2]], PZ.tallerFondoRy, N === "work" ? .82 + .18 * P(lt, 0, len) : .82);
      const bt = PZ.bancoPieW(0), bm = PZ.bancoPieW(1); enAire(PAPA, [bt[0] - .2, bt[1], bt[2] - .5], .8); enAire(ME, [bm[0] + 1.7, bm[1], bm[2] + .5], .3);
      if (N !== "work" && N !== "back") ME.g.visible = false; if (N === "work") { ELR.cortarCuero(PAPA, t); ELR.coser(ME, t); setFace(ME, "focused") } else { ELR.explicar(PAPA, t); setFace(PAPA, N === "trying" ? "calm" : "tuck"); setFace(ME, "shock") }
      if (N === "child") { dia(); POST.sepia = 1; ALL.forEach(c => c.g.visible = false); ponerP(V[0], .5, -134 - 1.1 * lt, Math.PI); andar(V[0], t); ELR.descalza(V[0], true); PZ.taller(false); CAM.gigantes(null) } break }
    case "again": { noche(flick); CAM.zapMia(null); break }
    case "coming": { noche(.85); anda(.4, -16, 2.4, 0, true); break }
    case "place": { noche(.9); CAM.zapatosNinia(true); CAM.poner(-.4, -8.7 + 6 * lt, 0); CAM.caminar(t, 3); const u = P(lt, 0, len); CAM.gigantes([GIG[0] + 4 * (1 - u), GIG[1]], 0, 1); mira(ME, GIG[0] + 1.6 * (1 - u) - 1.2, GIG[1] + 3.6, 0, 40, "determined"); ELR.arrastrar(ME, t); mira(PAPA, GIG[0] + 1.6 * (1 - u) + 1.2, GIG[1] + 3.8, 0, 40, "determined"); ELR.arrastrar(PAPA, t); break }
    case "stop": case "bend": case "slip": case "fits": { noche(.9); const zs = N === "stop" ? Math.min(GIG[1], 6.3 + 7 * lt) : GIG[1]; CAM.poner(GIG[0], zs, 0); if (zs < GIG[1]) CAM.caminar(t, 3); CAM.gigantes(GIG, 0, 1); CAM.zapatosNinia(true); CAM.mirar([GIG[0], 0, GIG[1] + 1], 1);
      if (N !== "stop") CAM.agacharse(N === "bend" ? eIO(P(lt, 0, len)) : 1); if (N === "slip") { CAM.calzar("der", P(lt, 0, dW(10))); CAM.calzar("izq", P(lt, dW(10), len)) } if (N === "fits") { CAM.calzar("der", 1); CAM.calzar("izq", 1) }
      mira(ME, -3.4, 18.6, GIG[0], GIG[1], "shock"); mira(TIB, -2.4, 19.2, GIG[0], GIG[1], "scared"); ELR.descalza(TIB, true); mira(PAPA, 1.6, 19.4, GIG[0], GIG[1], "calm"); break }
    case "rain": case "landed": { noche(1); CAM.poner(GIG[0], GIG[1], 0); CAM.gigantes(GIG, 0, 1); CAM.calzar("der", 1); CAM.calzar("izq", 1); if (N === "rain") CAM.agacharse(1 - eIO(P(lt, 0, 1.6))); CAM.zapatosNinia(true); const tt = t - s(I.rain); CAM.lluvia(0, tt, Math.min(1, tt / 2.4), { mia: [-2.4, 19.9] });
      mira(ME, -4.4, 19.8, GIG[0], GIG[1], N === "rain" ? "shock" : "happy"); mira(TIB, -2.4, 19.2, -2.4, N === "rain" ? 18.4 : 26, N === "rain" ? "scared" : "happy"); ELR.descalza(TIB, true); mira(PAPA, 1.6, 19.4, GIG[0], GIG[1], "warm"); break }
    case "walk": { noche(1); const z = GIG[1] - 1.6 * lt; CAM.poner(GIG[0], z, Math.PI); CAM.caminar(t, 1.6); CAM.gigantes(GIG, 0, 1); CAM.puestos(true); CAM.lluvia(0, 9, 1, { mia: [-2.4, 19.9], donde: [GIG[0], GIG[1], 0] });
      mira(ME, -4.4, 19.8, 0, -40, "warm"); mira(TIB, -2.4, 19.2, 0, -40, "happy"); mira(PAPA, 1.6, 19.4, 0, -40, "warm"); break }
    case "knock": { dia(); mira(ELR.GABLE, 5.7, 14.87, 6.6, 14.87, "warm"); ELR.descalza(ELR.GABLE, true); ELR.golpearPuerta(ELR.GABLE, t); break }
    case "now": { dia(); CAM.zapMia(PZ.porcheW(), .6); break }
    case "end": { noche(1); chicosCalle("warm", "happy"); CAM.poner(.6, -6 - 1.2 * lt, Math.PI); CAM.caminar(t, 1.2); CAM.zapatosNinia(true); break }
  }
  lejos(t);
  if (QS.has("probaRana") && RANA_PRUEBA(t, QS)) return;   // prueba de la rana (solo con ?probaRana)
  if (VISTA) { cam.position.set(VISTA[0], VISTA[1], VISTA[2]); cam.lookAt(VISTA[3], VISTA[4], VISTA[5]); cam.fov = VISTA[6] || 50; cam.updateProjectionMatrix(); lights(lucesCerca(cam.position.toArray(), 6)); POST.tapa = null; return }
  camara(t); let LX = lucesCerca(cam.position.toArray(), 4);
  if (window.CAM_L && Math.abs(cam.position.x) < 400) { const l = new THREE.Vector3(...window.CAM_L), dv = l.clone().sub(cam.position).setY(0).normalize(), rim = l.clone().addScaledVector(dv, 1.8).add(new THREE.Vector3(0, 1.1, 0)); LX = [[rim.toArray(), 2.4, "#ffe2b8", 7], ...LX] }   // contraluz cálido de sol
  lights(LX);
}
// ---------- chequeo de choques v2 (dueño, 29-nov-2026: «que la cámara no se meta en ningún objeto», «chequeá superposiciones»).
// Recorre cada toma a 90 muestras/s. Avisa si la cámara: queda bajo el piso; entra o roza un personaje; entra en una casa (alto
// REAL medido con un rayo desde arriba, no supuesto); roza o entra en la rana; sale de la cueva o roza sus paredes y cosas;
// roza la lengua o el globo. Aparte, cada 0,2 s, avisa si dos personajes visibles quedan encimados.
const dentroRect = (R, x, z, m = .5) => { const c = Math.cos(-(R.ry || 0)), s = Math.sin(-(R.ry || 0)), dx = x - R.x, dz = z - R.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < R.w / 2 + m && Math.abs(lz) < R.d / 2 + m };
const CH_RC = new THREE.Raycaster(); CH_RC.camera = cam;
const CH_DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [.7, .7, 0], [-.7, .7, 0], [0, .7, .7], [0, .7, -.7]].map(d => new THREE.Vector3(...d).normalize());
const chVisible = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true };
const chHits = (obj, p, dir, far) => { CH_RC.set(p, dir); CH_RC.near = 0; CH_RC.far = far; return CH_RC.intersectObject(obj, true).filter(h => h.object.isMesh && chVisible(h.object) && !(h.object.material && h.object.material.transparent && h.object.material.opacity < .9)) };
const chCerca = (obj, p, far) => CH_DIRS.some(d => chHits(obj, p, d, far).length);
const chTecho = (x, z) => { const h = chHits(scene, new THREE.Vector3(x, 46, z), new THREE.Vector3(0, -1, 0), 60).find(h => !ALL.some(k => { for (let q = h.object; q; q = q.parent) if (q === k.g) return true; return false })); return h ? h.point.y : -1e9 };
const chCaja = new THREE.Box3();
function chProblema(p, T = {}) {
  const r = v => +v.toFixed(1), P_ = p.toArray().map(r);
  const piso = Math.abs(p.x) > 400 ? -1e9 : PISO(p.x, p.z); if (p.y < piso + .3) return { que: "bajo el piso", p: P_ };
  for (const k of ALL) { if (!k.g.visible) continue; const g = k.g.position, hd = headW(k); if ((Math.hypot(g.x - p.x, g.z - p.z) < .7 && p.y > g.y - .1 && p.y < hd.y + .6) || hd.distanceTo(p) < 1.05) return { que: "pegada o adentro de un personaje", p: P_ } }
  if (Math.abs(p.x) < 400 && !T.dentro) for (const R of RECTS) { if (R.monte || !dentroRect(R, p.x, p.z)) continue; const y = chTecho(p.x, p.z); if (p.y < y + 2.5) return { que: "adentro o pegada a una casa", techo: r(y), rect: [R.x, R.z, R.w, R.d].map(v => r(+v)), p: P_ } }
  if (CAM.G && chVisible(CAM.G) && p.distanceTo(new THREE.Vector3(...CAM.cabezaW())) < 45) { if (chCerca(CAM.G, p, 1)) return { que: "pegada a la criatura", p: P_ } }
  return null }
window.CHEQUEO = () => { const TS = tomasV(), malas = [];
  TS.forEach((T, i) => { const pasos = Math.max(12, Math.round((T.b - T.a) * 90)); let peor = null;
    for (let j = 0; j <= pasos && !peor; j++) { const u = j / pasos, t = Math.min(DUR - .01, T.a + u * (T.b - T.a)); setScene(t); const pr = chProblema(camV(T, u).p, T); if (pr) peor = { u: +u.toFixed(2), t: +t.toFixed(2), ...pr } }
    if (peor) malas.push({ toma: i, frase: ORDEN[lineAt(T.a + .01)], a: +T.a.toFixed(2), ll: +(T.lld ?? 0).toFixed(2), ...peor }) });
  const NOM = k => Object.keys(ELENCO_N || {}).find(n => ELENCO_N[n] === k) || "?", vistos = new Set();
  for (let t = 0; t < DUR; t += .2) { setScene(t); const V_ = ALL.filter(k => k.g.visible);
    for (let a = 0; a < V_.length; a++) for (let b = a + 1; b < V_.length; b++) { const A = V_[a].g.position, B = V_[b].g.position;
      if (Math.hypot(A.x - B.x, A.z - B.z) < .6 && Math.abs(A.y - B.y) < 1) { const key = ORDEN[lineAt(t)] + ":" + NOM(V_[a]) + "+" + NOM(V_[b]); if (!vistos.has(key)) { vistos.add(key); malas.push({ encimados: key, t: +t.toFixed(1) }) } } } }
  return malas };
if (QS.has("chequeo")) window.MAPA = () => window.CHEQUEO();
if (QS.has("frases")) window.MAPA = () => ORDEN.map((n, i) => [n, +S[i].toFixed(2)]);
if (QS.has("frases")) window.MAPA = () => ORDEN.map((n, i) => [n, +S[i].toFixed(2)]);
if (QS.has("camdbg")) window.MAPA = () => [12.3, 15.6, 18.6, 21.1, 24, 42.2, 48.1, 54.2, 56.8, 90.1, 94.3, 98.7].map(t => { setScene(t); return [t, cam.position.toArray().map(v => +v.toFixed(1)), (window.CAM_L || []).map(v => +(+v).toFixed(1)), +(+cam.fov).toFixed(0), CAM.G ? CAM.G.visible : null] });
if (QS.has("camdbg2")) window.MAPA = () => { setScene(12.3); const TS = tomasV(); const r = { cab: CAM.cabezaW(), botas: CAM.botasGableW(), rod: CAM.rodillaW("izq"), mano: CAM.manoW("der"), poses: POSES ? POSES.map((P, i) => [i, TS[i].a.toFixed(1), isNaN(P.p.x) ? "NaN" : "ok", isNaN(P.f) ? "fNaN" : P.f.toFixed(0)]) : null }; return r };
if (QS.has("taller")) window.MAPA = () => { setScene(66); return { fondo: PZ.camFondo(), z0: PZ.tallerFondoW(0), z1: PZ.tallerFondoW(1), banco: [PZ.bancoPieW(0), PZ.bancoPieW(1)], tuck: PAPA.g.position.toArray(), lado: PZ.camEscaleraLado(), vent: PZ.camVentana(), ventPie: PZ.ventanaPieW(), cuarto: PZ.camCuarto() } };

// ---------- teletransportes (dueño, 30-nov-2026: «arreglá bugs, teletransportaciones»): un personaje o la criatura que salta de
// lugar entre dos cuadros seguidos estando a la vista, o la cámara que salta sin ser un corte buscado («de»).
if (QS.has("tele")) window.MAPA = () => { const TS = tomasV(), out = [], prev = new Map(), NOM = k => Object.keys(ELENCO_N || {}).find(n => ELENCO_N[n] === k) || "?", fr = new THREE.Frustum(), M = new THREE.Matrix4();
  let pc = null; const enVista = v => { M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(M); return fr.containsPoint(v) };
  for (let t = 0; t < DUR - .02; t += 1 / 30) { setScene(t); cam.updateMatrixWorld(); const L = ORDEN[lineAt(t)];
    const cosas = ALL.filter(k => k.g.visible).map(k => [NOM(k), k.g.position.clone().add(new THREE.Vector3(0, 1, 0))]); const cb = CAM.cabezaW(); if (cb && cb[1] > 5) cosas.push(["CAMINANTE", new THREE.Vector3(...cb)]);
    for (const [n, v] of cosas) { const a = prev.get(n); if (a && a.v.distanceTo(v) > (n === "CAMINANTE" ? 1.5 : .45) && (enVista(v) || a.vis)) out.push({ t: +t.toFixed(2), frase: L, quien: n, de: a.v.toArray().map(x => +x.toFixed(1)), a: v.toArray().map(x => +x.toFixed(1)) }); prev.set(n, { v, vis: enVista(v) }) }
    for (const n of [...prev.keys()]) if (!cosas.some(c => c[0] === n)) prev.delete(n);
    const c = cam.position.clone(); if (pc && pc.distanceTo(c) > 2.5) { const T = TS.find(T => Math.abs(T.a - t) < .05); if (!(T && (T.de || !T.beat))) out.push({ t: +t.toFixed(2), frase: L, quien: "CAMARA", salto: +pc.distanceTo(c).toFixed(1) }) } pc = c }
  return out };
if (QS.has("manodbg")) window.MAPA = () => [51.6, 52.4, 53.2, 54.2].map(t => { setScene(t); return [t, CAM.manoW("der").map(v => +v.toFixed(2)), CAM_ZAP_MIA.visible, CAM_ZAP_MIA.getWorldPosition ? CAM_ZAP_MIA.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)) : null] });
