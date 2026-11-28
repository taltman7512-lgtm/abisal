//@@LUGAR
// «We Pay The Mountain In Teeth» — escenas (reglas «Romper el techo»: de día, criatura a plena luz desde el segundo 0,
// planos claros en tercera persona, cámara lenta con RUTAS; Toby = ME, Ollie = TIB, Doctor Pell = PAPA).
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
const EL = { ME, TIB, PELL: PAPA };
const FRC2 = (n, d, ang, dy) => () => FRC(EL[n], d, ang, dy)();
const HD2 = (n, dy = -.25) => () => HD(EL[n], dy)();
const BOCAM = (o = [0, 0, 0]) => () => add(MONTE.bocaW(), o);
const CARAM = (o = [0, 0, 0]) => () => add(MONTE.caraW(), o);
const LABIOM = (o = [0, 0, 0]) => () => add(MONTE.labioW(0), o);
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
const PINZA_W = () => PINZA.getWorldPosition(new THREE.Vector3()).toArray();
const TOMASV = [
  // «The MOUNTAIN opened its mouth» — desde la calle, vuelo rápido hacia la boca y se aleja
  // (A = rodea con radio fijo y FOV +7°; B = se aleja 1,5× con FOV fijo; se alternan; sw = lado de llegada, alternado)
  LL("open", 0, BOCAM(), { a0: .04, a1: -.01, r0: 150, r1: 200, h0: -36, h1: -36, fz: 36, f1: 36, ll: .5, de: [2.5, 1.7, 44], fd: 62 }),   // B
  // «my BROTHER'S last tooth» — Ollie de frente, zoom a la cara y lo rodea
  LL("open", 9, () => add(headW(TIB).toArray(), [-.65, -.45, 0]), { a0: Math.PI + .1, a1: Math.PI - .3, r0: 4, h0: 1.3, h1: 1.5, fz: 40, f1: 47, sw: -.5 }),   // A
  // «In GUMRIDGE» — cae desde lo alto sobre el pueblo y se aleja
  LL("rule", 1, [0, 0, -10], { arco: 34, a0: .5, a1: .3, r0: 44, r1: 64, h0: 28, h1: 36, fz: 46, f1: 46, sw: .4 }),   // B
  // «one BABY tooth» — la gente de la plaza con sus collares, la rodea
  LL("rule", 8, [0, 1.6, -47], { a0: Math.PI + .35, a1: Math.PI - .4, r0: 6.5, h0: .6, h1: 1, fz: 44, f1: 51, sw: -.5 }),   // A
  // «FORGET, and it leans down» — la cara gigante, se aleja mientras se inclina
  LL("cost", 0, CARAM([0, -20, 0]), { a0: .04, a1: -.04, r0: 112, r1: 165, h0: -40, h1: -50, fz: 40, f1: 40, sw: .3 }),   // B
  // «our TEETH on strings» — zoom a los collares y los rodea
  LL("smile", 4, () => add(headW(VECINOS[1]).toArray(), [0, -.7, 0]), { a0: Math.PI + .3, a1: Math.PI - .45, r0: 2.3, h0: .3, h1: .5, fz: 40, f1: 47, sw: -.4 }),   // A
  // «NOBODY smiles» — se aleja de la gente triste
  LL("smile", 8, [0, 1.6, -47], { a0: Math.PI + .3, a1: Math.PI + .05, r0: 6.5, r1: 9, h0: 1.6, h1: 2.2, fz: 46, f1: 46, sw: .35, kr: 1.8 }),   // B
  // «DR. Pell collects the teeth» — llega a la cara de Pell y lo rodea
  LL("pell", 0, HD2("PELL", -.35), { a0: .4, a1: -.45, r0: 2.7, h0: 0, h1: .3, fz: 40, f1: 47, sw: .5 }),   // A
  // «the only one who SMILES» — zoom a la sonrisa y se aleja
  LL("pell", 9, HD2("PELL", -.3), { a0: -.2, a1: .05, r0: 2, r1: 3, h0: .05, h1: .2, fz: 38, f1: 38, sw: -.45 }),   // B
  // «my brother OLLIE» — Ollie en la calle, lo rodea
  LL("ollie", 2, HD2("TIB", -.35), { a0: .95, a1: .2, r0: 2.7, h0: .05, h1: .3, fz: 40, f1: 47, sw: -.4 }),   // A
  // «one TOOTH left» — zoom a la boca de Ollie y se aleja
  LL("ollie", 5, HD2("TIB", -.15), { a0: .5, a1: .7, r0: 2, r1: 3, h0: .1, h1: .25, fz: 36, f1: 36, sw: .4 }),   // B
  // «PELL came for it» — Pell llega por la calle, lo rodea
  LL("pliers", 1, HD2("PELL", -.35), { a0: .35, a1: -.45, r0: 2.7, h0: .05, h1: .3, fz: 40, f1: 47, sw: -.5 }),   // A
  // «with PLIERS» — zoom a la pinza y se aleja
  LL("pliers", 7, () => PINZA_W(), { a0: .9, a1: .7, r0: 3.2, r1: 4.2, h0: 1.5, h1: 1.7, fz: 42, f1: 42, sw: .45 }),   // B
  // «his BAG» — zoom a la bolsa en la mano de Toby y la rodea
  LL("bag", 3, () => add(headW(ME).toArray(), [0, -1, 0]), { a0: 2, a1: 2.35, r0: 3.5, h0: 1.7, h1: 1.9, fz: 44, f1: 51, sw: -.4 }),   // A
  // el oro y el hambre
  TT("gold", 0, [2, 12, -24], [1.2, 5, -42], BOCAM([0, -6, 0]), [2, 1.6, -58], 60, 54),
  TT("hungry", 0, [0, 22, -46], [0, 31, -80], CARAM(), CARAM([0, 8, 0]), 54, 44),
  // se inclina sobre la calle y todos corren (una toma larga que retrocede delante de la gente)
  TT("rumble", 0, [3.5, 1.6, 40], [2, 1.4, 25], CARAM([0, -6, 0]), CARAM([0, -14, 0]), 58, 66),
  TT("run", 0, [3, 2.2, 24], [3.6, 2.4, 36], [0, 1.5, 15], [0, 1.5, 24], 60, 56, { tr: "barrido" }),
  // el labio: trepa y vuelca (una toma que rodea)
  TT("climb", 0, LABIOM([30, 5, 30]), LABIOM([12, 1.8, 12]), LABIOM([3, 1, -3]), LABIOM([3, .8, -3]), 52, 44),
  TT("pour", 0, LABIOM([15, 1.8, 14]), LABIOM([9, 2.4, 9]), LABIOM([3, 0, -3]), LABIOM([2, -1, -5]), 46, 52, { tr: "barrido" }),
  // mastica, se duerme y vuelve a subir (una sola toma que se aleja)
  TT("chew", 0, [0, 19, -56], [1.5, 14, -30], BOCAM(), CARAM([0, 6, 0]), 54, 58),
  // Ollie le sonríe → la montaña le devuelve la sonrisa → loop
  OR("smiled", 0, PIE(TIB), -.9, -.15, 5.5, 3.4, 1.7, 1.45, HD2("TIB", -.25), HD2("TIB", -.2), 56, 48),
  TT("back", 0, [3, 1.4, 28], [1.4, 1.6, 20], BOCAM([0, 6, 0]), BOCAM([0, 3, 0]), 56, 48, { tr: "barrido" }),
  TT("end", 0, [2.4, 1.6, 46], [1.4, 1.7, 30], BOCAM([0, 9, 0]), BOCAM([0, 5, 0]), 60, 52),
];
const RUTA_DE = {}; ORDEN.forEach((n, L) => { RUTAS.forEach((R, i) => { if (R.some(p => p._n === n)) RUTA_DE[L] = i }) });
const SHOTS = Object.fromEntries(ORDEN.map((n, i) => [i, [sh(0, [0, 10, 40], [0, 10, 40], [0, 0, 0], null, 50)]]));
// utilería: la bolsa de dientes y la pinza
const BOLSA = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: "#8a5a2c", roughness: .8 }), s = new THREE.Mesh(new THREE.SphereGeometry(.32, 16, 12), m); s.scale.set(1, 1.15, .9); BOLSA.add(s);
  const nudo = new THREE.Mesh(new THREE.CylinderGeometry(.06, .12, .16, 10), m); nudo.position.y = .38; BOLSA.add(nudo);
  const dm = new THREE.MeshStandardMaterial({ color: "#f6f2e6", roughness: .35 }); for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.07, .09, .06), dm); d.position.set(Math.sin(i * 2.4) * .12, .3 + (i % 3) * .03, Math.cos(i * 2.4) * .1); BOLSA.add(d) } scene.add(BOLSA) }
const PINZA = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: "#b8bcc4", metalness: .7, roughness: .3 }); for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .34, .03), m); b.position.set(s * .03, 0, 0); b.rotation.z = s * .12; PINZA.add(b) } scene.add(PINZA) }
const BOLSA_W = () => BOLSA.getWorldPosition(new THREE.Vector3()).toArray();
const propMano = (obj, k, dy = -.15) => { k.g.updateMatrixWorld(true); const p = k.handR.getWorldPosition(new THREE.Vector3()); obj.position.set(p.x, p.y + dy, p.z); obj.visible = true };

//@@ESCENA
const QS = new URLSearchParams(location.search), VISTA = QS.get("vista") ? QS.get("vista").split(",").map(Number) : null;
let ENV_OK = false;
window.MAPA = () => RECTS.map(R => [R.x, R.z, R.w, R.d, R.ry || 0]);
function setScene(t) {
  t_ = t; POST = { flash: 0, sepia: 0 };
  if (!ENV_OK) { Object.assign(ENV, ENV_HOLLOW); ENV.dia = { ...ENV.dia, exp: 1.95, hemi: 1.75, grade: ["#ffa850", .17] }; if (typeof M_CHARCO !== "undefined") { M_CHARCO.color.set("#8fb2d4"); M_CHARCO.envMap = null; M_CHARCO.metalness = .15; M_CHARCO.roughness = .12; M_CHARCO.needsUpdate = true } ENV_OK = true }   // luz como Volze (medida: brillo .49, negros 2 %, calidez .12)
  const L = lineAt(t), N = ORDEN[L], lt = t - s(L), len = (S[L + 1] ?? DUR) - s(L), k = P(lt, 0, len), dW = kk => wt(L, kk) - s(L);
  mundoReset(); utileriaReset(); lejosReset(); TEJEDORA.ocultar(); if (typeof sallowR !== "undefined") sallowR.ocultar(); TEMBLOR = 0;
  ALL.forEach(c => { c.g.visible = false; pose(c, t, {}); quieto(c, t); setFace(c, "neutral") });
  BOLSA.visible = false; PINZA.visible = false;
  setEnv(QS.get("env") || "dia"); ambiente(t);
  const V = VECINOS, mira = (c, x, z, tx, tz, cara) => { ponerP(c, x, z, ryA(x, z, tx, tz)); if (cara) setFace(c, cara) };
  const hermanos = (caraT = "worried", caraO = "worried") => { mira(ME, CASA[0], CASA[1], 0, -160, caraT); mira(TIB, OLL[0], OLL[1], 0, -160, caraO) };
  const gentePlaza = (cara = "worried") => [[-4, -44], [-1.5, -46], [1.6, -45], [4, -47], [-3, -49], [2.5, -50], [-5.5, -51], [5.4, -52]].forEach(([x, z], i) => mira(V[i], x, z, 0, -160, cara));
  MONTE.ojos(.12);
  switch (N) {
    case "open": case "end": hermanos("shock", "terror"); MONTE.boca(eIO(P(lt, .2, Math.min(len, 2.6)))); MONTE.ojos(.6); TEMBLOR = .01 * P(lt, 0, 1.2); break;
    case "rule": gentePlaza("worried"); MONTE.boca(.15); break;
    case "cost": { const u = Math.sin(Math.PI * P(lt, 0, len)); MONTE.inclinar(.45 * u); MONTE.boca(.6 * u); MONTE.ojos(.5); TEMBLOR = MONTE.temblor(t) * u; break }
    case "smile": gentePlaza("sad"); break;
    case "pell": mira(PAPA, 1.5, -45, 1.5, -20, "sonrisaFalsa"); gentePlaza("worried"); BOLSA.visible = true; propMano(BOLSA, PAPA); break;
    case "ollie": hermanos("worried", "worried"); TIB.g.rotation.y = ryA(OLL[0], OLL[1], 2.6, 21); ME.g.rotation.y = ryA(CASA[0], CASA[1], OLL[0], OLL[1]); break;
    case "pliers": { hermanos("terror", "terror"); TIB.g.rotation.y = ryA(OLL[0], OLL[1], .6, 13.4); const z = 10.5 + 2.6 * eIO(P(lt, 0, len * .7)); mira(PAPA, .6, z, OLL[0], OLL[1], "sonrisaFalsa"); if (lt < len * .7) andar(PAPA, t); PINZA.visible = true; propMano(PINZA, PAPA, -.05); BOLSA.visible = false; break }
    case "bag": case "never": hermanos(N === "never" ? "horrified" : "determined", "scared"); mira(PAPA, .6, 13.4, CASA[0], CASA[1], N === "never" ? "enojo" : "shock"); ME.g.rotation.y = ryA(CASA[0], CASA[1], .6, 13.4); BOLSA.visible = true; propMano(BOLSA, ME, -.1); break;
    case "gold": { MONTE.boca(.5); MONTE.escupirOro(t, P(lt, 0, len)); mira(PAPA, 2, -60, 0, -160, "happy"); senalarArriba(PAPA, t); gentePlaza("worried"); break }
    case "hungry": MONTE.ojos(1); MONTE.boca(.3); MONTE.mirar([0, 30, -60], 1); break;
    case "rumble": { MONTE.inclinar(eIO(P(lt, 0, len))); MONTE.boca(.4); MONTE.ojos(1); TEMBLOR = MONTE.temblor(t); hermanos("terror", "terror"); break }
    case "run": { MONTE.inclinar(1); MONTE.boca(.5); MONTE.ojos(1); TEMBLOR = MONTE.temblor(t) * .6;
      [[-3, 14], [2.5, 12], [-1, 9], [3.5, 7], [-2.5, 5], [1, 3]].forEach(([x, z], i) => { const zz = z + 3.2 * lt; ponerP(V[i], x, zz, 0); correrV(V[i], t + i * .2); setFace(V[i], "terror") });
      const zp = 8 + 4.6 * lt; ponerP(PAPA, .5, zp, 0); correrV(PAPA, t); setFace(PAPA, "terror"); break }
    case "climb": case "pour": { MONTE.inclinar(0); MONTE.boca(.55); MONTE.ojos(1); const lb = MONTE.labioW(6), u = N === "climb" ? P(lt, 0, len) : 1;
      enAire(ME, [lb[0] + 1.8 * (1 - u), lb[1] - 1.4 * (1 - u), lb[2] + 3 * (1 - u)], Math.PI); if (N === "climb") trepar(ME, t, {}); else setFace(ME, "determined"); setFace(ME, "determined");
      BOLSA.visible = true; propMano(BOLSA, ME, N === "pour" ? .1 : -.1); if (N === "pour") { BOLSA.rotation.x = -1.6 * P(lt, .3, 1.4) } else BOLSA.rotation.x = 0; break }
    case "chew": MONTE.inclinar(1 - .3 * P(lt, 0, len)); MONTE.masticar(t, 1); MONTE.ojos(.7); break;
    case "sleep": { const u = eIO(P(lt, 0, len)); MONTE.inclinar(.7 * (1 - u)); MONTE.ojos(.7 * (1 - P(lt, 0, 1.2))); MONTE.boca(.1); break }
    case "smiled": hermanos("happy", "happy"); MONTE.ojos(.3); break;
    case "back": hermanos("happy", "happy"); MONTE.ojos(.6); MONTE.sonreir(eIO(P(lt, 0, len * .8))); MONTE.boca(.2); break;
  }
  BOLSA.rotation.x = (N === "pour") ? BOLSA.rotation.x : 0;
  lejos(t);
  if (VISTA) { cam.position.set(VISTA[0], VISTA[1], VISTA[2]); cam.lookAt(VISTA[3], VISTA[4], VISTA[5]); cam.fov = VISTA[6] || 50; cam.updateProjectionMatrix(); lights(lucesCerca(cam.position.toArray(), 6)); POST.tapa = null; return }
  camara(t); let LX = lucesCerca(cam.position.toArray(), 4);
  if (window.CAM_L) { const l = new THREE.Vector3(...window.CAM_L), dv = l.clone().sub(cam.position).setY(0).normalize(), rim = l.clone().addScaledVector(dv, 1.8).add(new THREE.Vector3(0, 1.1, 0)); LX = [[rim.toArray(), 2.4, "#ffe2b8", 7], ...LX] }   // contraluz cálido de sol
  lights(LX);
}
// ---------- chequeo de choques (dueño, 29-nov-2026: «la cámara atraviesa las estructuras»): recorre cada toma cuadro a
// cuadro y avisa si la cámara entra en la huella de una casa (alto supuesto 16 m, campanario 24) o queda bajo el piso.
const dentroRect = (R, x, z, m = .5) => { const c = Math.cos(-(R.ry || 0)), s = Math.sin(-(R.ry || 0)), dx = x - R.x, dz = z - R.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < R.w / 2 + m && Math.abs(lz) < R.d / 2 + m };
window.CHEQUEO = () => { const TS = tomasV(), malas = [];
  TS.forEach((T, i) => { const pasos = Math.max(12, Math.round((T.b - T.a) * 90)); let peor = null;
    for (let j = 0; j <= pasos; j++) { const u = j / pasos, t = Math.min(DUR - .01, T.a + u * (T.b - T.a)); setScene(t); const p = camV(T, u).p;
      const piso = PISO(p.x, p.z); if (p.y < piso + .3) { peor = peor || { u: +u.toFixed(2), que: "bajo el piso", p: p.toArray().map(v => +v.toFixed(1)) }; continue }
      const gente = ALL.find(k => k.g.visible && Math.hypot(k.g.position.x - p.x, k.g.position.z - p.z) < .75 && p.y < k.g.position.y + 2.4); if (gente) { peor = peor || { u: +u.toFixed(2), que: "adentro de un personaje", p: p.toArray().map(v => +v.toFixed(1)) }; continue }
      for (const R of RECTS) { if (R.monte) continue; const alto = R.alto ?? (R.w * R.d < 4 ? 4 : R.w * R.d > 120 ? 24 : 16); if (p.y - piso < alto && dentroRect(R, p.x, p.z)) { peor = peor || { u: +u.toFixed(2), que: "adentro de una casa", rect: [R.x, R.z, R.w, R.d].map(v => +(+v).toFixed(1)), p: p.toArray().map(v => +v.toFixed(1)) }; break } } }
    if (peor) malas.push({ toma: i, frase: ORDEN[lineAt(T.a + .01)], ...peor }) });
  return malas };
if (QS.has("chequeo")) window.MAPA = () => window.CHEQUEO();
if (QS.has("pos")) window.MAPA = () => { setScene(1); return { boca: MONTE.bocaW(), cara: MONTE.caraW(), labio: MONTE.labioW(0) } };
