// Cámara con las transiciones medidas en Volze (referencia/estilo-volze-medido.md), sin atravesar nada (pedido del dueño):
//  - "vuelo"   la cámara vuela de una toma a la otra en arco, por encima de los techos (8–27 cuadros a 30 fps, poco desenfoque)
//  - "barrido" giro rápido en el lugar (≈ 7 cuadros, desenfoque fuerte, frena sin rebote)
//  - "tapa"    algo cruza por delante del lente y lo tapa 3–4 cuadros (un paño, arena, la piel de la bestia): se sale en la toma nueva
//  - "sigue"   reencuadre continuo, sin transición
// Cada toma lo elige con { tr: "vuelo" | "barrido" | "tapa" | "sigue", col: "#c9a36a" } (cómo se ENTRA a esa toma). Sin `tr`, se decide
// por la distancia. Dentro de la toma la cámara entra ya en movimiento (recorrido lineal p → p1) y nunca queda quieta.
const V_ = (...a) => new THREE.Vector3(...a);
const bez3 = (p0, p1, p2, p3, e) => { const u = 1 - e; return p0.clone().multiplyScalar(u * u * u).add(p1.clone().multiplyScalar(3 * u * u * e)).add(p2.clone().multiplyScalar(3 * u * e * e)).add(p3.clone().multiplyScalar(e * e * e)) };
// Dentro de cada toma: menos empuje hacia adelante (Volze: ≈ +8 % por segundo) y más desplazamiento de costado (≈ 24 % del ancho
// por segundo): se recorre el 55 % del camino p → p1 y se suma una órbita lateral proporcional a la distancia al sujeto.
function camO(T, q) { const c = camAt(T, .45 + .55 * q); if (T.s.fijo) return c; const p = V_(...c.p), l = V_(...c.l), v = l.clone().sub(p), D = v.length(); v.setY(0).normalize();
  const side = V_(v.z, 0, -v.x), sg = (TOMAS.indexOf(T) % 2 ? 1 : -1) * (T.s.lado ?? 1), dur = Math.max(.3, T.b - T.a), k = (T.s.lat != null ? Math.max(T.s.lat * dur, Math.min(D * .13 * dur, D * .35)) : Math.min(D * .19 * dur, D * .5)) * (q - .5);
  p.addScaledVector(side, sg * k); p.y += Math.abs(k) * .06; l.addScaledVector(side, sg * k * .62); return { p: p.toArray(), l: l.toArray(), f: c.f } }
const TRINFO = new Map();
const trDe = (A, B) => { let r = TRINFO.get(B); if (r) return r; const ca = camO(A, 1), cb = camO(B, 0), d = V_(...ca.p).distanceTo(V_(...cb.p));
  const tipo = B.s.tr || (d < 7 ? "barrido" : "vuelo"), dur = tipo === "vuelo" ? cl(.3 + d / 160, .3, .85) : tipo === "barrido" ? .24 : tipo === "tapa" ? .3 : .5;
  r = { tipo, dur: Math.min(dur, (B.b - B.a) * .9, (A.b - A.a) * .9), d }; TRINFO.set(B, r); return r };
const enTransicion = t => { const k = tomaAt(t), T = TOMAS[k], N = TOMAS[k + 1];
  if (N) { const r = trDe(T, N); if (N.a - t < r.dur / 2) return [T, N, .5 - (N.a - t) / r.dur, r] }
  if (k > 0) { const r = trDe(TOMAS[k - 1], T); if (t - T.a < r.dur / 2) return [TOMAS[k - 1], T, .5 + (t - T.a) / r.dur, r] } return null };
window.SUBF = t => { const tr = enTransicion(t); return !tr ? 4 : tr[3].tipo === "barrido" ? 14 : tr[3].tipo === "tapa" ? 10 : 6 };
window.SHUTF = t => { const tr = enTransicion(t); return !tr ? .5 : tr[3].tipo === "barrido" ? 1 : .6 };
// altura del arco: pasa por encima de las casas (5), y más alto si el viaje es largo
const altura = (pa, pb) => { const d = pa.distanceTo(pb); if (d < 8) return d * .15; const pico = d < 30 ? 9 : d < 90 ? 16 : 30; return Math.max(d * .08, (pico - Math.min(pa.y, pb.y)) / .75, 0) };
let TEMBLOR = 0;   // lo pone la escena en los 1–2 golpes grandes (en unidades del mundo); decae sola en la escena
// ---------- RUTAS (28-nov-2026, skill «Cámara con movimientos reales, como Volze»): la cámara es UN recorrido con paradas.
// La escena define `RUTAS = [[parada, …], …]`; parada = { t: () => segundos, p, l, f, h } (p y l pueden ser funciones, que
// se evalúan en el instante actual; h = cuánto se queda cerca, en s). Cada parada se convierte en dos puntos (llega y se va,
// con una deriva chica hacia la próxima). Entre puntos: curva Catmull-Rom con frenado suave en cada punto (la velocidad
// baja al 40 % al llegar, sube en el medio), así se acerca a lo nombrado y sigue de largo sin cortar. Entre rutas: corte.
let RUTAS_T = null;
const rutasPrep = () => RUTAS_T ||= (typeof RUTAS === "undefined" ? [] : RUTAS).map(R => R.flatMap((q, i) => { const t = q.t(), h = Math.max(q.h ?? .6, .6), a = i ? t - h * .5 : t; return [{ t: a, q, i, k: 0 }, { t: a + h, q, i, k: 1 }] }).sort((a, b) => a.t - b.t)).filter(R => R.length).sort((a, b) => a[0].t - b[0].t);
const CATR = (a, b, c, d, u) => { const u2 = u * u, u3 = u2 * u; return b.clone().multiplyScalar(2).add(c.clone().sub(a).multiplyScalar(u)).add(a.clone().multiplyScalar(2).sub(b.clone().multiplyScalar(5)).add(c.clone().multiplyScalar(4)).sub(d).multiplyScalar(u2)).add(a.clone().negate().add(b.clone().multiplyScalar(3)).sub(c.clone().multiplyScalar(3)).add(d).multiplyScalar(u3)).multiplyScalar(.5) };
function rutaCam(t) { const RS = rutasPrep(); if (!RS.length) return null; let r = 0; RS.forEach((R, i) => { if (t >= R[0].t) r = i }); const R = RS[r];
  const pt = j => { const P = R[Math.max(0, Math.min(R.length - 1, j))], q = P.q, sig = R.find(x => x.i > q.i); let p = V_(...val(q.p, t)), l = V_(...val(q.l, t));
    if (P.k === 1 && sig) { const pn = V_(...val(sig.q.p, t)); p.lerp(pn, q.deriva ?? .07) } return { p, l, f: q.f ?? 55 } };
  let i = 0; for (let j = 0; j < R.length - 1; j++) if (t >= R[j].t) i = j;
  if (t <= R[0].t) { const a = pt(0); return { ...a, corte: r > 0 && t - R[0].t < .02 } }
  if (t >= R[R.length - 1].t) { const a = pt(R.length - 1), b = pt(R.length - 2), d = a.p.clone().sub(b.p), dt = Math.max(.2, R[R.length - 1].t - R[R.length - 2].t); return { p: a.p.clone().addScaledVector(d, Math.min(1.5, (t - R[R.length - 1].t) / dt) * .25), l: a.l, f: a.f } }
  const u = (t - R[i].t) / Math.max(1e-3, R[i + 1].t - R[i].t), mismo = R[i].q === R[i + 1].q, e = mismo ? u : u - .35 * Math.sin(2 * Math.PI * u) / (2 * Math.PI);
  const A = pt(i - 1), B = pt(i), C = pt(i + 1), D = pt(i + 2);
  return { p: CATR(A.p, B.p, C.p, D.p, e), l: CATR(A.l, B.l, C.l, D.l, e), f: lerp(B.f, C.f, e) } }
if (typeof RUTAS !== "undefined") window.SUBF = t => { const RS = rutasPrep(); for (const R of RS) if (Math.abs(t - R[0].t) < 1 / 60) return 1; for (let L = 1; L < S.length; L++) if (Math.abs(t - S[L]) < 1 / 60) return 1; return 5 };
// ---------- TOMAS DE VOLZE (29-nov-2026, medido a 30 fps en sus 10 videos más vistos): cada toma es UN movimiento continuo
// con perfil de velocidad en campana suave (0,75 al empezar → 1,3 en el medio → 0,75 al terminar; nunca se para), ≈ 40 % del
// ancho por segundo, empuje hacia adelante, tomas de ≈ 3–5 s. Entre tomas del mismo lugar: barrido de 0,2 s; si cambia el
// lugar, corte. La escena define `TOMASV = [{ t: () => s, p0, p1, l0, l1, f0, f1, tr }]` (p/l pueden ser funciones).
// TOMA «LLEGA» (dueño, 29-nov-2026): llegada rápida y frenada (≈ 0,4 s) que termina con zoom sobre lo que se nombra,
// y después, mientras se habla de eso, se aleja o lo rodea despacio. `{ beat, c, a0, a1, r0, r1, h0, h1, lo, fz, f1, ll, de, fd }`.
// Ajustes de Fable: llegada 0,28–0,5 s según el largo (≤ 25 % del plano), rebote a 0,95·r que se acomoda en 0,18 s,
// entrada desde 2,2·r, lado alternado (sw), y en la fase de habla «alejar» O «rodear» (el tamaño cambia ≤ 1,6×).
// SIN CORTES (dueño, 29-nov-2026: «sacá todos los cortes, que sea todo transiciones»): cada llegada sale de donde terminó la
// toma anterior (POSES, precalculadas) y vuela hasta el sujeto nuevo; si es lejos tarda más (≤ 0,85 s) y sube en arco sobre los techos.
let POSES = null, PREP = false;
function prepPoses() { const TS = tomasV(); PREP = true; POSES = [];
  TS.forEach((T, i) => { const prev = TS[i - 1];
    if (prev && T.beat && !T.de) { setScene(T.a + .002); T.cIni = V_(...val(T.c, 0)); T.relIni = T.rel ? T.rel.g.rotation.y : 0; const ini = camB({ ...T, lld: 1e-6 }, 1e-5).p; setScene(prev.b - .002); const d = camV(prev, 1).p.distanceTo(ini);
      T.dist = d; T.latigo = d < 8; if (d > 70) { const pp = camV(prev, 1).p; T.desde = ini.clone().add(pp.clone().sub(ini).setLength(22)); } const dv = T.desde ? 22 : d; T.lld = T.latigo ? .32 : Math.min(2.6, Math.max(.55, .55 + dv / 55));   // vuelos largos más lentos: a más de ≈ 60 m/s parecían teletransportes   // Fable: 10 m → 0,83 s, 60 m → 1,5 s, 150 m → 2,6 s
      T.a = Math.max(prev.a + .7, T.a - (T.latigo ? .15 : (T.pre ?? .75) * T.lld)); prev.b = T.a; T.lld = Math.min(T.lld, (T.b - T.a) * .7) }
    else if (T.beat) T.lld = Math.min(.5, Math.max(.28, .28 + .1 * (T.b - T.a - 1.2)), (T.b - T.a) * .25);
    if (prev) { setScene(prev.b - .002); POSES[i - 1] = camV(prev, 1) } });
  const U = TS[TS.length - 1]; setScene(U.b - .002); POSES[TS.length - 1] = camV(U, 1);
  PREP = false }
const camB = (T, u) => { const D = T.b - T.a, tt = u * D, ll = T.lld ?? T.ll ?? .4, C = (tt < ll && T.cIni && !T.de) ? T.cIni.clone() : V_(...val(T.c, u)), L = C.clone().add(V_(...(T.lo ?? [0, 0, 0])));
  const orb = (v, da = 0, kr = 1, dh = 0) => { const e = v * .6 + v * v * (3 - 2 * v) * .4, a = lerp(T.a0, T.a1 ?? T.a0, e) + da + (T.rel ? (tt < ll && T.relIni != null && !T.de ? T.relIni : T.rel.g.rotation.y) : 0), r = lerp(T.r0, T.r1 ?? T.r0, e) * kr, h = lerp(T.h0, T.h1 ?? T.h0, e) + dh; return V_(C.x + Math.sin(a) * r, C.y + h, C.z + Math.cos(a) * r) };
  if (tt >= ll) { const v = (tt - ll) / Math.max(.05, D - ll), s = Math.min(1, (tt - ll) / .18), k = .95 + .05 * s * s * (3 - 2 * s); return { p: orb(v, 0, k), l: L, f: lerp(T.fz ?? 40, T.f1 ?? 52, v * v * (3 - 2 * v)) - 1.6 * (1 - s) } }
  const x = tt / ll, P1 = orb(0, 0, .95), VIAJE = !T.de && !T.latigo && POSES && POSES[T.i - 1], e = VIAJE ? .85 * (1 - Math.cos(Math.PI * Math.pow(x, .75))) / 2 + .15 * x : 1 - Math.pow(1 - x, 3.2);
  const PV = !T.de && POSES && POSES[T.i - 1], P0 = T.de ? V_(...val(T.de, 0)) : T.desde ? T.desde.clone() : PV ? PV.p.clone() : orb(0, T.sw ?? .45, T.kr ?? 2.2, T.dh ?? T.r0 * .3);
  const mid = P0.clone().lerp(P1, .5).add(V_(0, T.arco ?? ((d => Math.max(Math.min(26, Math.max(3, d * .15)), d > 60 ? 2 * (25 - (P0.y + P1.y) / 2) : 0))(P0.distanceTo(P1))), 0)), p = P0.clone().multiplyScalar((1 - e) * (1 - e)).add(mid.multiplyScalar(2 * e * (1 - e))).add(P1.clone().multiplyScalar(e * e));
  const L0 = T.del ? V_(...val(T.del, 0)) : PV ? PV.l.clone() : L.clone(), el = VIAJE ? (q => q * q * (3 - 2 * q))(Math.min(1, x / (ll < 1 ? .5 : .65))) : 1 - Math.pow(1 - Math.min(1, x * 1.5), 3);
  return { p, l: L0.lerp(L, el), f: lerp(T.fd ?? (PV ? PV.f : (T.fz ?? 40) + 16), (T.fz ?? 40) - 1.6, e) } };
const camV = (T, u) => { if (T.beat) return camB(T, u); const e = (.75 * u + .55 * (1 - Math.cos(Math.PI * u)) / Math.PI) / (.75 + 1.1 / Math.PI);
  const p0 = V_(...val(T.p0, u)), p1 = V_(...val(T.p1 ?? T.p0, u)), l0 = V_(...val(T.l0, u)), l1 = V_(...val(T.l1 ?? T.l0, u));
  let p; if (T.orb) { const O = T.orb, c = V_(...val(O.c, u)), a = lerp(O.a0, O.a1, e), r = lerp(O.r0, O.r1 ?? O.r0, e), h = lerp(O.h0, O.h1 ?? O.h0, e); p = V_(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r) }   // órbita alrededor del sujeto
  else { const mid = p0.clone().lerp(p1, .5).add(V_(0, T.arco ?? 0, 0)); p = p0.clone().multiplyScalar((1 - e) * (1 - e)).add(mid.multiplyScalar(2 * e * (1 - e))).add(p1.clone().multiplyScalar(e * e)) }
  return { p, l: l0.lerp(l1, e), f: lerp(T.f0 ?? 55, T.f1 ?? T.f0 ?? 55, e) } };
let TV_CACHE = null;
const tomasV = () => TV_CACHE ||= TOMASV.map(T => ({ ...T, a: T.t() })).sort((x, y) => x.a - y.a).map((T, i, A) => ({ ...T, i, b: A[i + 1]?.a ?? DUR }));
function camaraV(t) { if (PREP) return; if (!POSES) { prepPoses(); setScene(t); return } const TS = tomasV(); let k = 0; TS.forEach((T, i) => { if (t >= T.a) k = i }); const T = TS[k], N = TS[k + 1];
  const u = cl((t - T.a) / Math.max(.05, T.b - T.a)), c = camV(T, u); let giro = 0; const BW = .22;
  if (N && N.tr === "barrido" && N.a - t < BW / 2) { const w = 1 - (N.a - t) / (BW / 2); giro = -(N.dir ?? 1) * w * w * 1.2 }
  if (T.tr === "barrido" && k > 0 && t - T.a < BW / 2) { const w = 1 - (t - T.a) / (BW / 2); giro = (T.dir ?? 1) * w * w * w * 1.2 }
  MA.lookAt(c.p, c.l, V_(0, 1, 0)); const quat = new THREE.Quaternion().setFromRotationMatrix(MA); if (giro) quat.premultiply(new THREE.Quaternion().setFromAxisAngle(V_(0, 1, 0), giro));
  const n1 = Math.sin(t * 5.3) + Math.sin(t * 8.1 + 1.3) * .6, n2 = Math.sin(t * 4.7 + 2) + Math.sin(t * 9.3 + .7) * .6; quat.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(n2 * (T.beat ? .0055 : .0018), n1 * (T.beat ? .0055 : .0018), 0)));
  if (TEMBLOR) { c.p.x += (Math.sin(t * 75) + Math.sin(t * 47 + 1) * .5) * TEMBLOR; c.p.y += Math.sin(t * 63 + 2) * TEMBLOR * 1.2 }
  window.CAM_L = c.l.toArray(); POST.tapa = null; cam.position.copy(c.p); cam.quaternion.copy(quat); if (cam.fov !== c.f) { cam.fov = c.f; cam.updateProjectionMatrix() } }
if (typeof TOMASV !== "undefined") window.SUBF = t => { const TS = tomasV(); for (let i = 0; i < TS.length; i++) if (TS[i].beat && (TS[i].de || TS[i].latigo) && t > TS[i].a - 1 / 60 && t < TS[i].a + (TS[i].lld ?? .42)) return 10; for (let i = 1; i < TS.length; i++) { const d = t - TS[i].a; if (Math.abs(d) < 1 / 60) return TS[i].tr === "barrido" ? 10 : 1; if (TS[i].tr === "barrido" && Math.abs(d) < .11) return 10 } return 5 };
function camara(t) { if (typeof TOMASV !== "undefined") return camaraV(t); const RC_ = rutaCam(t);
  const mira = (p, l) => { MA.lookAt(p, l, V_(0, 1, 0)); return new THREE.Quaternion().setFromRotationMatrix(MA) };
  if (RC_) { window.CAM_L = RC_.l.toArray(); const pos = RC_.p, quat = mira(pos, RC_.l);
    const n1 = Math.sin(t * 5.3) + Math.sin(t * 8.1 + 1.3) * .6 + Math.sin(t * 13.7 + .4) * .3, n2 = Math.sin(t * 4.7 + 2) + Math.sin(t * 9.3 + .7) * .6 + Math.sin(t * 15.1) * .3;
    quat.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(n2 * .0026, n1 * .0026, 0)));
    if (TEMBLOR) { pos.x += (Math.sin(t * 75) + Math.sin(t * 47 + 1) * .5) * TEMBLOR; pos.y += Math.sin(t * 63 + 2) * TEMBLOR * 1.2 }
    POST.tapa = null; cam.position.copy(pos); cam.quaternion.copy(quat); if (cam.fov !== RC_.f) { cam.fov = RC_.f; cam.updateProjectionMatrix() } return }
  const k = tomaAt(t), T = TOMAS[k], q = cl((t - T.a) / Math.max(.01, T.b - T.a)); const c = camO(T, q);
  let pos = V_(...c.p), lk = V_(...c.l), fov = c.f, giro = 0; POST.tapa = null;
  const tr = enTransicion(t);
  if (tr) { // la transición sale de donde está la toma A en ese instante y llega EXACTAMENTE a donde la toma B va a estar cuando termina
    // (antes llegaba al inicio de B, que ya iba avanzada: al terminar pegaba un salto, que el dueño marcó)
    const [A, B, u, r] = tr, qa = cl(1 - (r.dur / 2) / Math.max(.01, A.b - A.a)), qb = cl((r.dur / 2) / Math.max(.01, B.b - B.a)), ca = camO(A, qa), cb = camO(B, qb), pa = V_(...ca.p), pb = V_(...cb.p), la = V_(...ca.l), lb = V_(...cb.l);
    if (r.tipo === "vuelo") { const e = eIO(cl(u)), h = altura(pa, pb); pos = bez3(pa, pa.clone().add(V_(0, h, 0)), pb.clone().add(V_(0, h, 0)), pb, e); lk = la.clone().lerp(lb, e); fov = lerp(ca.f, cb.f, e) }
    else if (r.tipo === "sigue") { const e = eIO(cl(u)); pos = pa.clone().lerp(pb, e); lk = la.clone().lerp(lb, e); fov = lerp(ca.f, cb.f, e) }
    else if (r.tipo === "barrido") { const s = B.s.dir ?? ((TOMAS.indexOf(B) % 2) ? 1 : -1); giro = u < .5 ? -s * Math.pow(u / .5, 2) * 1.5 : s * Math.pow(1 - (u - .5) / .5, 3) * 1.5 }   // la cámara sigue el recorrido de su toma; solo se suma el giro, que termina en 0
    else { POST.tapa = { u, col: B.s.col || "#b8905a", dir: B.s.dir ?? 1 } } }
  let quat = mira(pos, lk); if (giro) quat.premultiply(new THREE.Quaternion().setFromAxisAngle(V_(0, 1, 0), giro));
  // pulso de cámara: nunca clavada (temblor medido en Volze ≈ 0,19 % del ancho entre cuadros)
  const n1 = Math.sin(t * 5.3) + Math.sin(t * 8.1 + 1.3) * .6 + Math.sin(t * 13.7 + .4) * .3, n2 = Math.sin(t * 4.7 + 2) + Math.sin(t * 9.3 + .7) * .6 + Math.sin(t * 15.1) * .3;
  quat.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(n2 * .0026, n1 * .0026, 0)));
  const sk = (T.s.shake || 0) * .35 + TEMBLOR; if (sk) { pos.x += (Math.sin(t * 75) + Math.sin(t * 47 + 1) * .5) * sk; pos.y += Math.sin(t * 63 + 2) * sk * 1.2 }
  cam.position.copy(pos); cam.quaternion.copy(quat); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix() } }
if (typeof TOMASV !== "undefined") window.SHUTF = t => { const TS = tomasV(); for (const T of TS) if (T.beat && !T.de && !T.latigo && t > T.a && t < T.a + (T.lld ?? 0)) return .3; return .45 };   // pasadas: obturador corto, se lee el mundo
