//@@LUGAR
// «Nobody Wears Red» — escenas (reglas «Romper el techo» + cámara «llega» con pasadas, 29-nov-2026).
// Toby = ME, Mia = TIB, Mamá = MAMA, Mr. Pike = PAPA, Mrs. Pike = ELR.MRS_PIKE. La rana: RANA; adentro de la boca: RANA_DENTRO (x 600).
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
const EL = { ME, TIB, PELL: PAPA, TOBY: ME, MIA: TIB, MOM: MAMA, PIKE: PAPA, MRS_PIKE: ELR.MRS_PIKE };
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
const TOMASV = [
  // «The FROG just lifted its head» — desde atrás de los chicos en la calle, la rana gigante al fondo (zoom por FOV)
  LL("open", 0, [0, 22.4, -165.8], { a0: .012, a1: -.01, r0: 190, h0: -20.6, h1: -20.2, fz: 32, f1: 38, ll: .5, de: [2.6, 2.8, 32], fd: 52 }),
  // «my SISTER'S balloon» — Mia con el globo, de frente, la rodea
  LL("open", 14, HD2("MIA", .1), { rel: TIB, a0: -.85, a1: -.35, r0: 2.8, h0: .4, h1: .6, fz: 42, f1: 49 }),
  // «In PUDDLEWICK» — aéreo sobre el pueblo gris, se aleja
  // «No red APPLES» — el puesto con las manzanas grises
  LL("rule", 6, () => PUE.puestoW(), { a0: -1.3, a1: -1.75, r0: 2.8, h0: .8, h1: 1, fz: 42, f1: 49 }),
  LL("rule", 1, [0, 0, -30], { a0: .25, a1: .15, r0: 62, r1: 88, h0: 52, h1: 60, fz: 50, f1: 50 }),
  // «the frog's TONGUE» — la boca con la lengua afuera, se aleja
  LL("cost", 4, BOCAR(), { a0: .15, a1: .05, r0: 55, r1: 82, h0: 10, h1: 14, fz: 42, f1: 42 }),
  // «It TOOK Mr. Pike's red barn. With Mr. Pike inside» — el granero rojo (recuerdo) que la lengua levanta, se aleja
  LL("cost", 7, () => add(GRANERO_W(), [0, 3, 0]), { a0: -1.2, a1: -1.05, r0: 24, r1: 30, h0: 2, h1: 5, fz: 44, f1: 44 }),
  // «MRS. Pike still sets his plate» — la señora Pike en la mesa, de frente, se aleja
  LL("plate", 0, () => add(PUE.mesaW(), [0, .5, -.5]), { pre: .15, a0: .75, a1: .45, r0: 3.6, h0: .8, h1: 1, fz: 44, f1: 51 }),
  // «MOM checks us» — mamá revisando en la puerta, la rodea
  LL("check", 3, [-4.8, 1.6, 13], { a0: -.2, a1: .25, r0: 3.8, h0: .3, h1: .5, fz: 42, f1: 49 }),
  // «Not RED?» — Mia revisada, se aleja
  LL("check", 10, [-4.6, 1.6, 13.4], { a0: .75, a1: .55, r0: 3.4, r1: 3.3, h0: .5, h1: .7, fz: 40, f1: 40 }),
  // «She PAINTS everything grey» — mamá con el balde de pintura gris, la rodea
  LL("grey", 1, HD2("MOM", -.4), { a0: .5, a1: .85, r0: 3, h0: .4, h1: .6, fz: 42, f1: 49 }),
  // «even the STRAWBERRIES» — las frutillas grises del puesto, se aleja
  LL("grey", 6, () => PUE.puestoW(), { a0: -1.6, a1: -1.4, r0: 1.7, r1: 2.6, h0: .5, h1: .8, fz: 38, f1: 38 }),
  // «my HOODIE is orange» — Toby, lo rodea
  LL("hoodie", 1, [-4.4, 1.4, 12.5], { a0: .25, a1: -.05, r0: 4.6, h0: .8, h1: 1, fz: 42, f1: 49 }),
  // «my sister MIA» — Mia, la rodea
  LL("mia", 2, HD2("MIA", -.3), { rel: TIB, a0: -.75, a1: -.3, r0: 2.9, h0: .3, h1: .5, fz: 42, f1: 49 }),
  // «a red BALLOON came over the hill» — el globo contra el cielo, lo rodea
  LL("balloon", 3, () => PUE.globoW() || [0, 8, 0], { a0: .5, a1: -.1, r0: 5, h0: -1.2, h1: -.8, fz: 44, f1: 51 }),
  // «MIA caught it» — Mia agarra el globo, se aleja
  LL("balloon", 8, HD2("MIA", .4), { rel: TIB, a0: -.6, a1: -.35, r0: 3, r1: 4.5, h0: -.2, h1: .2, fz: 42, f1: 42 }),
  // «The POND bubbled» — el estanque y los ojos de la rana, se aleja
  LL("bubble", 1, () => [0, RANA.YW + 4, -158], { a0: .12, a1: .04, r0: 62, r1: 85, h0: 16, h1: 22, fz: 42, f1: 42 }),
  // «the TONGUE shot out» — la lengua sobre los techos, la sigue rodeando
  LL("bubble", 4, [0, 24, -72], { a0: 1.05, a1: .7, r0: 30, h0: -2, h1: 0, fz: 50, f1: 57 }),
  // «It WRAPPED the balloon» — la punta enrollada en el globo, la rodea
  LL("grab", 1, PUNTA(-2.2), { a0: Math.PI - .25, a1: Math.PI + .2, r0: 7.5, h0: -.6, h1: -.3, fz: 42, f1: 49 }),
  // «MOM screamed and swung a broom» — mamá con la escoba, la rodea
  LL("scream", 0, HD2("MOM", -.5), { rel: MAMA, a0: 1.25, a1: .7, r0: 3.4, h0: 1.2, h1: 1.4, fz: 42, f1: 49 }),
  // «the tongue didn't even NOTICE her» — la lengua y Mia colgando, se aleja
  LL("scream", 12, PUNTA(-2.8), { a0: Math.PI + .35, a1: Math.PI + .15, r0: 6.5, r1: 9.5, h0: -.6, h1: -.2, fz: 44, f1: 44 }),
  // «I GRABBED Mia» — Toby colgado de Mia, los rodea
  LL("pull", 1, PUNTA(-3.6), { a0: Math.PI + .3, a1: Math.PI - .1, r0: 6.5, h0: -.3, h1: .2, fz: 44, f1: 51 }),
  // «OVER the roofs» — los persigue sobre los techos
  LL("mouth", 0, PUNTA(-3.5), { a0: Math.PI + .2, a1: Math.PI + .38, r0: 11, h0: 2, h1: 3.5, fz: 50, f1: 54 }),
  // «straight into its MOUTH» — empuja hasta adentro de la boca
  LL("mouth", 6, BOCAR(), { a0: .08, a1: .02, r0: 26, r1: 5, h0: 8, h1: 1, fz: 46, f1: 60 }),
  // «INSIDE, everything was red» — aparece adentro de la cueva roja (sigue el empuje), se abre
  LL("inside", 0, DEN("graneroW", [-3, 1.5, 5]), { a0: .1, a1: .25, r0: 9, r1: 13, h0: .8, h1: 1.6, fz: 46, f1: 46, de: DEN("entradaW", [0, 2.2, 1.5]), fd: 62 }),
  // «APPLES» — la montaña de manzanas, la rodea
  LL("inside", 4, DEN("manzanasW"), { a0: .8, a1: .2, r0: 5, h0: .4, h1: .8, fz: 42, f1: 49 }),
  // «the BARN» — el granero rojo, se aleja
  LL("inside", 7, DEN("graneroW", [0, 2.5, 0]), { a0: .25, a1: .4, r0: 12, r1: 17, h0: 1, h1: 1.5, fz: 46, f1: 46 }),
  // «and MR. PIKE, eating an apple» — Mr. Pike sentado comiendo, lo rodea
  LL("inside", 9, HD2("PIKE", -.6), { rel: PAPA, a0: .45, a1: -.3, r0: 3.9, h0: .2, h1: .4, fz: 42, f1: 49 }),
  // «NOBODY got eaten» — Toby y Mia aliviados, se aleja
  LL("keep", 0, DEN("entradaW", [.5, 1.2, -5]), { a0: .35, a1: .2, r0: 8, r1: 11.5, h0: 1.6, h1: 2.4, fz: 46, f1: 46 }),
  // «Mr. Pike explained it with his MOUTH full» — primer plano de Pike masticando, lo rodea
  LL("full", 1, HD2("PIKE", -.5), { rel: PAPA, a0: -.25, a1: .35, r0: 3.3, h0: .5, h1: .6, fz: 38, f1: 45 }),
  // «The FROG only sees red» — sale por la boca hasta el ojo de la rana, se aleja
  LL("see", 1, () => RANA.ojoW(1), { a0: .65, a1: .45, r0: 50, r1: 66, h0: 1, h1: 2, fz: 40, f1: 40, de: BOCAR([0, 0, 3]), fd: 60 }),
  // «we were INVISIBLE to it» — la calle con la gente gris y la rana al fondo, se aleja
  LL("years", 5, [0, 1.5, 14], { a0: -.5, a1: -.35, r0: 22, r1: 33, h0: 18, h1: 24, fz: 46, f1: 46 }),
  // «It just wanted to SEE someone» — el ojo de la rana, triste, lo rodea
  LL("years", 12, () => RANA.ojoW(-1), { a0: -.6, a1: -.2, r0: 34, h0: .5, h1: 1, fz: 38, f1: 45 }),
  // «we WALKED out with red apples» — Toby, Mia y Pike caminando con manzanas, los rodea
  LL("paint", 2, HD2("TOBY", -.5), { rel: ME, a0: .35, a1: -.3, r0: 3.6, h0: .4, h1: .6, fz: 44, f1: 51 }),
  // «PAINTED the whole town red» — aéreo, el rojo se extiende, se aleja
  LL("paint", 8, [0, 0, 12], { a0: .3, a1: .2, r0: 48, r1: 70, h0: 42, h1: 52, fz: 50, f1: 50 }),
  // «Mrs. PIKE'S extra plate finally got used» — la mesa con los dos Pike, la rodea
  LL("supper", 2, () => add(PUE.mesaW(), [-.6, .7, 0]), { a0: 1.15, a1: .85, r0: 3.8, h0: .6, h1: .8, fz: 42, f1: 49 }),
  // «The FROG finally sees us» — el ojo de la rana contento, se aleja
  LL("end", 1, () => RANA.cabezaW(), { a0: .3, a1: .2, r0: 62, r1: 80, h0: 8, h1: 12, fz: 40, f1: 40 }),
  // «it LIFTED its head out of the pond» — igual que el arranque: detrás de los chicos, la rana se asoma (loop)
  LL("end", 10, [0, 22.4, -165.8], { a0: .012, a1: -.008, r0: 190, h0: -19.4, h1: -19.2, fz: 36, f1: 32 }),
];
const RUTA_DE = {}; ORDEN.forEach((n, L) => { RUTAS.forEach((R, i) => { if (R.some(p => p._n === n)) RUTA_DE[L] = i }) });
const SHOTS = Object.fromEntries(ORDEN.map((n, i) => [i, [sh(0, [0, 10, 40], [0, 10, 40], [0, 0, 0], null, 50)]]));
const propMano = (obj, k, dy = -.15) => { k.g.updateMatrixWorld(true); const p = k.handR.getWorldPosition(new THREE.Vector3()); obj.position.set(p.x, p.y + dy, p.z); obj.visible = true };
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
  GRANERO_M.visible = false; BROCHA.visible = false;
  setEnv(QS.get("env") || "dia"); ambiente(t);
  const V = VECINOS, mira = (c, x, z, tx, tz, cara) => { ponerP(c, x, z, ryA(x, z, tx, tz)); if (cara) setFace(c, cara) };
  const hermanos = (caraT = "worried", caraM = "curious") => { mira(ME, CASA[0], CASA[1], 0, -160, caraT); mira(TIB, OLL[0], OLL[1], 0, -160, caraM) };
  const puerta = (caraM = "estricta") => { mira(MAMA, -5.7, 12.9, -3.1, 13, caraM); mira(ME, -3.1, 12.1, -5.7, 12.9, "worried"); mira(TIB, -3.2, 13.9, -5.7, 12.9, "curious") };
  const vecinos = (cara = "worried", n = 6) => [[-3.5, 30], [3, 26], [-2.4, 6], [2.6, 2], [-4, -6], [3.4, -12]].slice(0, n).forEach(([x, z], i) => { ponerP(V[i], x, z + (i % 2 ? -1 : 1) * .9 * (t % 20), i % 2 ? Math.PI : 0); andar(V[i], t + i * .3); setFace(V[i], cara) });
  const PIKE_SEAT = () => { const sw = RANA_DENTRO.sillaW(), y0 = RANA_DENTRO.pisoY(sw[0], sw[2]); enAire(PAPA, [sw[0], y0, sw[2]], 0); ELR.comerManzana(PAPA, t, { sentado: true, alto: sw[1] - y0 }) };
  const NIN_DENTRO = (caraT, caraM) => { const e = RANA_DENTRO.entradaW(); enAire(ME, [e[0] - .7, e[1], e[2]], Math.PI); enAire(TIB, [e[0] + .6, e[1], e[2] - .2], Math.PI); setFace(ME, caraT); setFace(TIB, caraM) };
  const colgados = (tip, conToby) => { TIB.g.visible = true; if (conToby) ME.g.visible = true; ELR.agarrarse(TIB, t, { punto: add(tip, [0, -1.9, 0]), una: true }); setFace(TIB, "terrified"); PUE.globo(add(tip, [0, .35, 0])); if (conToby) { ELR.colgadoDe(ME, TIB, t); setFace(ME, "determined") } };
  const LLEGA = (u0 = 0) => RANA.asomar(u0);
  RANA.ojos(1); RANA.parpadeo(t); RANA.mirar([0, 3, 16], .6); PUE.rojo(0);
  switch (N) {
    case "open": { hermanos("shock", "curious"); ELR.sostenerGlobo(TIB, t); RANA.asomar(.5 + .5 * eIO(P(lt, 0, 1.3))); RANA.mirar([-.3, 4.5, 16.4], 1); RANA.garganta(t, .5); TEMBLOR = .008 * P(lt, 0, 1); break }
    case "rule": vecinos("worried"); LLEGA(.3); break;
    case "cost": { POST.sepia = 1; LLEGA(1); RANA.mirar([GRANERO_P[0], 3, GRANERO_P[1]], 1); const y0 = PISO(GRANERO_P[0], GRANERO_P[1]), sube = eIO(P(lt, 1.9, len)), ext = eIO(P(lt, .15, 1.1));
      const u = ext * (1 - .75 * sube), tip = RANA.lengua(Math.max(.02, u), [GRANERO_P[0], y0 + 6.2, GRANERO_P[1]], P(lt, 1.1, 1.6));
      GRANERO_M.visible = true; GRANERO_M.rotation.y = -1.2; if (sube > 0) GRANERO_M.position.set(tip[0], tip[1] - 6.2, tip[2]); else GRANERO_M.position.set(GRANERO_P[0], y0, GRANERO_P[1]);
      const pp = GRANERO_M.localToWorld(new THREE.Vector3(0, 0, 4.3)); enAire(PAPA, pp.toArray(), -1.2); setFace(PAPA, lt < 1.9 ? "shock" : "terrified"); if (lt > 1.9) ELR.agarrarse(PAPA, t, { punto: GRANERO_M.localToWorld(new THREE.Vector3(0, 2.6, 3.7)).toArray() }); break }
    case "plate": { LLEGA(.3); PUE.mesa(true); mira(ELR.MRS_PIKE, -4.35, 32.25, -2, 37); setFace(ELR.MRS_PIKE, "kindSad"); break }
    case "check": puerta("estricta"); ELR.revisar(MAMA, t); LLEGA(.3); break;
    case "grey": { LLEGA(.3); puerta("estrictaTierna"); mira(MAMA, -5.6, 14.3, -3.8, 16.6, "estrictaTierna"); ELR.revisar(MAMA, t, { cara: "estrictaTierna" }); propMano(BROCHA, MAMA, -.1); BROCHA.rotation.z = Math.sin(t * 9) * .5; break }
    case "hoodie": puerta("estricta"); TIB.g.visible = false; ME.g.rotation.y = 0; ELR.revisar(MAMA, t); MAMA.g.rotation.y = ryA(-5.7, 12.9, -3.1, 12.1); setFace(ME, "worried"); LLEGA(.3); break;
    case "mia": hermanos("warm", "curious"); ME.g.position.set(-2.7, PISO(-2.7, 17.8), 17.8); LLEGA(.3); break;
    case "balloon": { hermanos("curious", "curious"); ME.g.position.set(-2.7, PISO(-2.7, 17.8), 17.8); LLEGA(.3); const tc = dW(9);
      if (lt < tc) { const u = P(lt, 0, tc), a = [2.5, 24, -22], b = [-.3, 4.3, 16.4]; PUE.globo([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * 9) * .8, a[2] + (b[2] - a[2]) * u]); setFace(TIB, "shock") }
      else { ELR.sostenerGlobo(TIB, t); setFace(TIB, "happy") } break }
    case "bubble": { hermanos("terror", "curious"); ELR.sostenerGlobo(TIB, t); RANA.asomar(.35 + .65 * eIO(P(lt, 0, .8))); RANA.garganta(t, 1); TEMBLOR = .006;
      const u = eIO(P(lt, dW(4) - .1, len)); if (u > .01) RANA.lengua(u, GLW(), 0); break }
    case "grab": { RANA.asomar(1); hermanos("terror", "terrified"); const tip = RANA.lengua(1, [-.3, 4.3 + .8 * P(lt, .3, len), 16.4], P(lt, 0, .5)); if (lt < .5) ELR.sostenerGlobo(TIB, t); else colgados(tip, false); break }
    case "scream": { RANA.asomar(1); hermanos("terror", "terrified"); const tip = RANA.lengua(1, [-.3, 5.1, 16.4], 1); colgados(tip, false); mira(MAMA, 1.8, 18.2, -.3, 16.4, "terrified"); ELR.barrer(MAMA, (lt / .75) % 1, t); break }
    case "pull": { RANA.asomar(1); const tip = RANA.lengua(1, [-.3, 5.1 + 2.4 * eIO(P(lt, .4, len)), 16.4], 1); colgados(tip, true); mira(MAMA, 1.8, 18.2, -.3, 16.4, "terrified"); break }
    case "mouth": { RANA.asomar(1); RANA.boca(1); const u = 1 - eIO(P(lt, 0, len - .1)); const tip = RANA.lengua(Math.max(.02, u), [-.3, 7.5, 16.4], 1); colgados(tip, true); setFace(ME, "terrified"); break }
    case "inside": case "keep": case "full": { RANA.asomar(1); RANA_DENTRO.mostrar(true); R.toneMappingExposure *= .64; PIKE_SEAT(); NIN_DENTRO(N === "inside" ? "shock" : "warm", N === "inside" ? "shock" : "happy"); if (N === "full") setFace(PAPA, "mouthFull"); break }
    case "see": RANA.asomar(1); RANA.ojos(1); RANA.mirar([0, 3, 16], 1); break;
    case "years": vecinos("sad"); [[ME, -1.4], [TIB, .3], [PAPA, 1.9]].forEach(([k, x]) => { ponerP(k, x, 4, 0); k.g.visible = false }); RANA.asomar(1); RANA.ojos(.75); RANA.mirar([0, 3, 16], 1); break;
    case "paint": { PUE.rojo(P(lt, .7, len + .4)); LLEGA(1); RANA.mirar([0, 3, 16], 1);
      [[ME, -1.4], [TIB, .3], [PAPA, 1.9]].forEach(([k, x]) => { ponerP(k, x, 4 + 1.2 * lt, 0); ELR.caminarConManzana(k, t, { dos: k !== PAPA }); setFace(k, "happy") }); break }
    case "supper": { PUE.rojo(1); LLEGA(.6); PUE.mesa(true); { const a = PUE.sillaW(1); ponerP(ELR.MRS_PIKE, a[0], a[2], PUE.sillaRy(1)); ELR.sentado(ELR.MRS_PIKE, t, { manos: "rodillas" }); setFace(ELR.MRS_PIKE, "happy") } { const b = PUE.sillaW(0); ponerP(PAPA, b[0], b[2], PUE.sillaRy(0)); ELR.comerManzana(PAPA, t, { sentado: true }) } break }
    case "end": { PUE.rojo(1); hermanos("happy", "happy"); ELR.sostenerGlobo(TIB, t, { globo: false }); mira(MAMA, -3.4, 18, 0, -160, "warm"); RANA.asomar(lt < dW(9) ? 1 : .35 + .65 * eIO(P(lt, dW(9), len))); RANA.mirar([0, 3, 16], 1); RANA.garganta(t, .4); break }
  }
  lejos(t);
  if (QS.has("probaRana") && RANA_PRUEBA(t, QS)) return;   // prueba de la rana (solo con ?probaRana)
  if (VISTA) { cam.position.set(VISTA[0], VISTA[1], VISTA[2]); cam.lookAt(VISTA[3], VISTA[4], VISTA[5]); cam.fov = VISTA[6] || 50; cam.updateProjectionMatrix(); lights(lucesCerca(cam.position.toArray(), 6)); POST.tapa = null; return }
  camara(t); let LX = lucesCerca(cam.position.toArray(), 4);
  if (window.CAM_L && cam.position.x < 400) { const l = new THREE.Vector3(...window.CAM_L), dv = l.clone().sub(cam.position).setY(0).normalize(), rim = l.clone().addScaledVector(dv, 1.8).add(new THREE.Vector3(0, 1.1, 0)); LX = [[rim.toArray(), 2.4, "#ffe2b8", 7], ...LX] }   // contraluz cálido de sol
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
function chProblema(p) {
  const r = v => +v.toFixed(1), P_ = p.toArray().map(r);
  const piso = p.x > 400 ? RANA_DENTRO.pisoY(p.x, p.z) : PISO(p.x, p.z); if (p.y < piso + .3) return { que: "bajo el piso", p: P_ };
  for (const k of ALL) { if (!k.g.visible) continue; const g = k.g.position, hd = headW(k); if ((Math.hypot(g.x - p.x, g.z - p.z) < .7 && p.y > g.y - .1 && p.y < hd.y + .6) || hd.distanceTo(p) < 1.05) return { que: "pegada o adentro de un personaje", p: P_ } }
  if (p.x < 400) for (const R of RECTS) { if (R.monte || !dentroRect(R, p.x, p.z)) continue; const y = chTecho(p.x, p.z); if (p.y < y + 2.5) return { que: "adentro o pegada a una casa", techo: r(y), rect: [R.x, R.z, R.w, R.d].map(v => r(+v)), p: P_ } }
  if (RANA.G && chVisible(RANA.G) && p.distanceTo(new THREE.Vector3(...RANA.cabezaW())) < 70) {
    if (chCerca(RANA.G, p, 1.2)) return { que: "pegada a la rana", p: P_ };
    chCaja.setFromObject(RANA.G); if (chCaja.containsPoint(p) && !CH_DIRS.some(d => chHits(RANA.G, p, d, 80).length)) return { que: "adentro de la rana", p: P_ } }
  if (p.x > 400) { if (!chHits(RANA_DENTRO.G, p, new THREE.Vector3(0, 1, 0), 80).length) return { que: "fuera de la cueva", p: P_ };
    if (chCerca(RANA_DENTRO.G, p, .6)) return { que: "pegada a la cueva o a algo de adentro", p: P_ } }
  const l0 = RANA.lenguaPunto(0), l1 = RANA.lenguaPunto(1); if (Math.hypot(l1[0] - l0[0], l1[1] - l0[1], l1[2] - l0[2]) > 1) for (let s = 0; s <= 1; s += .02) { const q = RANA.lenguaPunto(s); if (Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z) < 1.6) return { que: "pegada a la lengua", p: P_ } }
  for (const G of [ELR.GLOBO, typeof RANA_GLOBO !== "undefined" ? RANA_GLOBO : null]) if (G && chVisible(G) && G.getWorldPosition(new THREE.Vector3()).distanceTo(p) < 1.1) return { que: "pegada al globo", p: P_ };
  const gw = PUE.globoW && PUE.globoW(); if (gw && Math.hypot(gw[0] - p.x, gw[1] - p.y, gw[2] - p.z) < 1.1) return { que: "pegada al globo", p: P_ };
  return null }
window.CHEQUEO = () => { const TS = tomasV(), malas = [];
  TS.forEach((T, i) => { const pasos = Math.max(12, Math.round((T.b - T.a) * 90)); let peor = null;
    for (let j = 0; j <= pasos && !peor; j++) { const u = j / pasos, t = Math.min(DUR - .01, T.a + u * (T.b - T.a)); setScene(t); const pr = chProblema(camV(T, u).p); if (pr) peor = { u: +u.toFixed(2), t: +t.toFixed(2), ...pr } }
    if (peor) malas.push({ toma: i, frase: ORDEN[lineAt(T.a + .01)], a: +T.a.toFixed(2), ll: +(T.lld ?? 0).toFixed(2), ...peor }) });
  const NOM = k => Object.keys(ELENCO_N || {}).find(n => ELENCO_N[n] === k) || "?", vistos = new Set();
  for (let t = 0; t < DUR; t += .2) { setScene(t); const V_ = ALL.filter(k => k.g.visible);
    for (let a = 0; a < V_.length; a++) for (let b = a + 1; b < V_.length; b++) { const A = V_[a].g.position, B = V_[b].g.position;
      if (Math.hypot(A.x - B.x, A.z - B.z) < .6 && Math.abs(A.y - B.y) < 1) { const key = ORDEN[lineAt(t)] + ":" + NOM(V_[a]) + "+" + NOM(V_[b]); if (!vistos.has(key)) { vistos.add(key); malas.push({ encimados: key, t: +t.toFixed(1) }) } } } }
  return malas };
if (QS.has("chequeo")) window.MAPA = () => window.CHEQUEO();
if (QS.has("pos")) window.MAPA = () => { setScene(1); return { boca: RANA.bocaW(), cabeza: RANA.cabezaW(), ojo: RANA.ojoW(1), alto: RANA.alto() } };
if (QS.has("frases")) window.MAPA = () => ORDEN.map((n, i) => [n, +S[i].toFixed(2)]);
if (QS.has("datos")) window.MAPA = () => { setScene(49); return { sillas: [0, 1, 2, 3].map(i => [PUE.sillaW(i).map(v => +v.toFixed(2)), +PUE.sillaRy(i).toFixed(2)]), mesa: PUE.mesaW(), far: cam.far, near: cam.near } };
