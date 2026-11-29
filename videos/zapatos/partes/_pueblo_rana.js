// ================= «NOBODY WEARS RED»: PUDDLEWICK, el pueblo GRIS (Hollowmere repintado de día) =================
// Nada en el pueblo es rojo: paredes, techos, puertas y postigos van en grises claros, cálidos y azulados (con su textura).
// Detalles que cuentan la regla sin cartel: rosas grises en jardineras, un puesto con manzanas y frutillas pintadas de gris, y el
// balde de pintura gris con su pincel junto a la puerta de la familia.
// PUE.rojo(u): 0 = gris → 1 = TODO el pueblo rojo vivo con molduras blancas. La pintura se esparce desde la casa (CASA) hacia afuera
// y trepa las paredes: es un frente por píxel en el shader (uniformes), sin rehacer geometría ni clonar en cada cuadro.
// Utilería con API: globo rojo, escoba de mamá, la mesa de Mrs. Pike, manzanas rojas en la mano.
// TODO el estado de la API se limpia en cada cuadro (como la utilería del elenco): llamar desde setScene en cada cuadro.
// Va en _armar_tej.py después de _lejos_tej.js (antes de _montana_tej.js y del elenco: lo del elenco se usa recién en tiempo de cuadro).

// ---------- la pintura: uniformes compartidos (centro, radio del frente, piso) y el parche del shader
const PUE_C0 = [-1.6, 16];                                   // de dónde arranca la pintura (la puerta de la familia)
const PUE_U = { uPueRad: { value: -50 }, uPueC: { value: new THREE.Vector2(PUE_C0[0], PUE_C0[1]) }, uPueY0: { value: ALT_T(PUE_C0[0], PUE_C0[1]) } };
const PUE_MATS = [];
// luminancia media (lineal) de la textura × el color del material: para normalizar (una pared oscura y una clara llegan al mismo gris)
const PUE_lumMap = (() => { const cache = new Map(), cv = document.createElement("canvas"); cv.width = cv.height = 24; const g = cv.getContext("2d", { willReadFrequently: true });
  return t => { if (!t || !t.image) return 1; if (cache.has(t)) return cache.get(t); let L = .2;
    try { g.clearRect(0, 0, 24, 24); g.drawImage(t.image, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let s = 0, n = 0; const lin = v => Math.pow(v / 255, 2.2);
      for (let i = 0; i < d.length; i += 4) { s += .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]); n++ } L = s / n } catch (e) { }
    cache.set(t, L); return L } })();
const PUE_lumCol = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
// PUE_pintable(mat, gris, rojo, { det, detR }): parchea el material (en el lugar) → color = tinte × detalle de la textura normalizado
function PUE_pintable(m, gris, rojo, o = {}) {
  const L = Math.max(.008, PUE_lumMap(m.map) * PUE_lumCol(m.color) * (m.vertexColors ? 1 : 1));
  const U = { uPueG: { value: new THREE.Color(gris) }, uPueR: { value: new THREE.Color(rojo) }, uPueK: { value: 1 / L }, uPueD: { value: o.det ?? .7 }, uPueDR: { value: o.detR ?? .45 } };
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); Object.assign(sh.uniforms, PUE_U, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPueW;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 pq = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\npq = instanceMatrix * pq;\n#endif\nvPueW = (modelMatrix * pq).xyz; }");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPueW; uniform float uPueRad, uPueY0, uPueK, uPueD, uPueDR; uniform vec2 uPueC; uniform vec3 uPueG, uPueR;")
      .replace("#include <color_fragment>", `#include <color_fragment>
{ float pl = clamp(dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)) * uPueK, .2, 2.4);
  vec3 pg = uPueG * mix(1., pl, uPueD), pr = uPueR * mix(1., pl, uPueDR);
  float pn = sin(vPueW.x * 1.7 + vPueW.z * .9) * .7 + sin(vPueW.z * 2.3 - vPueW.y * 1.3) * .5 + sin((vPueW.x - vPueW.z) * 5.1 + vPueW.y * 3.) * .3;
  float pd = length(vPueW.xz - uPueC) + max(vPueW.y - uPueY0, 0.) * .7 + pn;
  float pf = 1. - smoothstep(uPueRad - .25, uPueRad + .25, pd);
  diffuseColor.rgb = mix(pg, pr, pf); }`) };
  m.customProgramCacheKey = () => (prevKey ? prevKey.call(m) : "") + "|pue";
  m.needsUpdate = true; m.userData.pue = U; PUE_MATS.push(m); return m }

// ---------- paleta. Gris = claro, cálido, azulado (variado para que no se vea triste); rojo = rojo vivo de fiesta, molduras blancas
const PUE_PAL = {
  pared: { g: ["#c9c8c3", "#b8b0a6", "#a9b3bd", "#d3d1cb", "#a0a7ae", "#c0b8ad", "#b9c0c6", "#aea79e"], r: ["#d81e28", "#cc1824", "#e02630", "#d42a2a"] },
  techo: { g: ["#6f757d", "#807b76", "#626c78", "#8b8d90"], r: ["#8a0c13", "#980f17", "#7e0a10"] },
  puerta: { g: ["#7b838b", "#918a83", "#6a7682", "#9ba1a7", "#86807a", "#747b80"], r: ["#b30f1b", "#c4141f"] },
  moldura: { g: ["#d9d9d4"], r: ["#f7f4ee"] },
  viga: { g: ["#8a8c8f"], r: ["#f3f0e9"] },
  base: { g: ["#9c9a95"], r: ["#ece8e0"] },
  maceta: { g: ["#8e8c8a"], r: ["#c8202a"] } };
const PUE_ROL = k => /^(muro|lad|rev|tabla)\d|^(sillarC|hollin|muroT|sillar|sillarO)$/.test(k) ? "pared" : /^(piz|teja)\d|^chapa$|^piz$/.test(k) ? "techo" : /^col\d/.test(k) ? "puerta"
  : /^(madera|maderaV|blanco)$/.test(k) ? "moldura" : k === "viga" ? "viga" : /^(zocalo|piedraC|corona)$/.test(k) ? "base" : k === "terracota" ? "maceta" : null;
const PUE_hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) };

// ---------- se repinta el pueblo: cada lote de casas recibe su propio clon del material (la utilería suelta queda aparte)
const PUE_PUEBLO = (() => { const clon = new Map(), mallas = [];
  const conRol = (lotes, prefijo) => { for (const k in lotes) { const me = lotes[k], rol = PUE_ROL(k); if (!rol || !me || !me.material) continue; const key = me.material.uuid + rol;
      if (!clon.has(key)) { const P = PUE_PAL[rol], h = PUE_hash(k), m = me.material.clone(); PUE_pintable(m, P.g[h % P.g.length], P.r[h % P.r.length], rol === "pared" ? { det: .75, detR: .5 } : rol === "techo" ? { det: .8, detR: .6 } : {}); clon.set(key, m) }
      me.material = clon.get(key); mallas.push(me) } };
  conRol(CASAS_M, "casa"); conRol(CASAS_LEJOS_M, "lejos"); conRol(PIEDRA_M, "piedra");
  // la utilería suelta del detalle (hojas de puerta que se abren, carros, flores, ropa tendida…): lo pintado va gris → rojo; la madera cruda no se toca
  const enCasas = new Set(mallas), propio = new Map(), FLORES = typeof PB_M !== "undefined" ? Object.keys(PB_M).filter(k => /^flor\d/.test(k)).map(k => PB_M[k]) : [];
  const ROPA = typeof M_ROPA !== "undefined" ? M_ROPA : [], PUERTAS = M_PUERTA;
  scene.traverse(o => { if (!o.isMesh || enCasas.has(o) || Array.isArray(o.material)) return; const m0 = o.material; let rol = null;
    if (PUERTAS.includes(m0)) rol = "puerta"; else if (FLORES.includes(m0)) rol = "flor"; else if (ROPA.includes(m0)) rol = "ropa"; else if (m0 === M_TERRACOTA) rol = "maceta"; else if (m0 === M_CHAPA) rol = "techo";
    if (!rol) return;
    if (!propio.has(m0)) { const m = m0.clone(); if (m0.onBeforeCompile && rol === "ropa") m.onBeforeCompile = m0.onBeforeCompile; if (m0.customProgramCacheKey && rol === "ropa") m.customProgramCacheKey = m0.customProgramCacheKey; m.userData = { ...m0.userData };
      const h = PUE_hash(m0.uuid); PUE_pintable(m, rol === "flor" ? "#a9a9a7" : rol === "ropa" ? ["#c8c8c4", "#a8b0b8", "#b8b2aa"][h % 3] : PUE_PAL[rol].g[h % PUE_PAL[rol].g.length], rol === "flor" ? "#dc1a2a" : rol === "ropa" ? ["#e02630", "#f6f2ec"][h % 2] : PUE_PAL[rol].r[0], { det: .6, detR: .5 }); propio.set(m0, m) }
    o.material = propio.get(m0) });
  // hasta dónde tiene que llegar el frente para que TODO quede rojo
  let rmax = 60; RECTS.forEach(R => { if (R.monte) return; rmax = Math.max(rmax, Math.hypot(R.x - PUE_C0[0], R.z - PUE_C0[1]) + Math.hypot(R.w, R.d) / 2) });
  return { mallas, rmax: rmax + 30 } })();

// ---------- los charcos de día (no negros) y sin montaña (esta historia no la tiene)
if (typeof M_CHARCO !== "undefined") { M_CHARCO.color.set("#8fb2d4"); M_CHARCO.envMap = null; M_CHARCO.metalness = .15; M_CHARCO.roughness = .12; M_CHARCO.needsUpdate = true }
let PUE_MONTE_OK = false;
function PUE_sinMontana() { try { if (MONTE && MONTE.G) { MONTE.G.visible = false; PUE_MONTE_OK = true } } catch (e) { } return PUE_MONTE_OK }   // (MONTE se declara después: en la carga se reintenta)
(function reintento(n) { if (!PUE_sinMontana() && n > 0) setTimeout(() => reintento(n - 1), 30) })(400);

// ---------- las siluetas lejanas de día (lomas, montes, cordillera de _lejos_tej.js): verde azulado claro con aire, nunca manchas oscuras
const PUE_SILU = new URLSearchParams(location.search).get("pueSilu")?.split(",").map(c => "#" + c) || ["#8fae90", "#b3c8cc", "#d2dee7"];
if (typeof LEJOS_T !== "undefined" && LEJOS_T.BANDAS) LEJOS_T.BANDAS.forEach(({ m, U }, k) => { U.uPueCol = { value: new THREE.Color(PUE_SILU[k] || PUE_SILU[2]).multiplyScalar([1.15, 1.35, 1.05][k]) }; U.uPueMix = { value: 1 };   // (la banda sale más oscura que el color pedido: se compensa)
  m.material.fragmentShader = m.material.fragmentShader.replace("uniform float uFog;", "uniform float uFog; uniform vec3 uPueCol; uniform float uPueMix;")
    .replace("c = mix(c, uHor, uFog);", "c = mix(c, uPueCol * mix(.9, 1.06, smoothstep(-30., 60., y)), uPueMix); c = mix(c, uHor, uFog * .6);"); m.material.needsUpdate = true });

// ---------- geometrías chicas (rosa, hoja, manzana, frutilla)
const PUE_geoRosa = (() => { const L = [[new THREE.SphereGeometry(.035, 8, 6), TM(0, .015, 0, 0, 0, 0, 1, .8, 1)]]; for (let i = 0; i < 6; i++) { const a = i * 1.047; L.push([new THREE.SphereGeometry(.04, 7, 5), TM(Math.cos(a) * .035, 0, Math.sin(a) * .035, 0, -a, .5, 1, .55, .8)]) }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; L.push([new THREE.SphereGeometry(.036, 7, 5), TM(Math.cos(a) * .018, .022, Math.sin(a) * .018, 0, -a, .9, 1, .6, .7)]) } return mergeG(L) })();
const PUE_geoHoja = (() => { const g = new THREE.SphereGeometry(.05, 7, 4); g.scale(1, .18, .5); g.translate(.03, 0, 0); return g })();
const PUE_geoManzana = (() => { const P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI, r = Math.sin(a) * (1 + .12 * Math.cos(a)) * .5 * (1 - .18 * Math.pow(Math.sin(a * 2), 2) * (a > 2.4 ? 1 : 0)); P.push(new THREE.Vector2(Math.max(r, .001), -Math.cos(a) * .44 - (a < .5 ? .06 * (1 - a / .5) : 0) * -1)) }
  P[0].y = -.38; P[P.length - 1].y = .36; const g = new THREE.LatheGeometry(P, 16); g.scale(.18, .18, .18); return g })();
const PUE_geoFrutilla = (() => { const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push(new THREE.Vector2(Math.max(.001, Math.sin(u * Math.PI * .62) * (1 - .25 * u) * .5), u * 1.1 - .55)) } const g = new THREE.LatheGeometry(P, 10); g.rotateX(Math.PI); g.scale(.06, .06, .06); return g })();
const PUE_M_HOJA = new THREE.MeshStandardMaterial({ color: "#5f8a48", roughness: .75 }), PUE_M_HOJA_G = new THREE.MeshStandardMaterial({ color: "#7d8a78", roughness: .8 });
const PUE_M_TALLO = new THREE.MeshStandardMaterial({ color: "#5a4028", roughness: .8 });
// materiales que se repintan con PUE.rojo (gris → rojo)
const PUE_M_ROSA = PUE_pintable(new THREE.MeshStandardMaterial({ color: "#bdbdbd", roughness: .55 }), "#8e9094", "#e3122a", { det: .6, detR: .5 });
const PUE_M_FRUTA = PUE_pintable(new THREE.MeshStandardMaterial({ color: "#bdbdbd", roughness: .38 }), "#a4a6a8", "#d8121e", { det: 0, detR: 0 });
const PUE_M_FRUTILLA = PUE_pintable(new THREE.MeshStandardMaterial({ color: "#bdbdbd", roughness: .45 }), "#9a9c9e", "#e01428", { det: 0, detR: 0 });
const PUE_M_JARD = PUE_pintable(new THREE.MeshStandardMaterial({ map: T_TABLA_N.c, bumpMap: T_TABLA_N.z, bumpScale: 2.5, roughness: .85, color: "#9a9a9a" }), "#8e9399", "#f2efe8", { det: .8, detR: .5 });
const PUE_M_TIERRA = new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 1 });

// ---------- JARDINERAS con rosas GRISES bajo las ventanas de las casas cercanas (las ventanas las guarda casaP en VENT_B)
const PUE_JARD = (() => { const r = rng(7701), V = (typeof VENT_B !== "undefined" ? VENT_B : []).filter(v => !v.simple && !v.balcon && Math.abs(v.M.elements[12]) < 30 && v.M.elements[14] > -80 && v.M.elements[14] < 70 && r() < .62);
  const nR = V.length * 6, nH = V.length * 8, cajas = new THREE.InstancedMesh(RB1(1, .2, .24, .02), PUE_M_JARD, V.length), tierra = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .02, .2), PUE_M_TIERRA, V.length);
  const rosas = new THREE.InstancedMesh(PUE_geoRosa, PUE_M_ROSA, nR), hojas = new THREE.InstancedMesh(PUE_geoHoja, PUE_M_HOJA_G, nH), cc = new THREE.Color();
  let ir = 0, ih = 0; V.forEach((v, i) => { const an = v.an + .12, B = v.M.clone().multiply(TM(0, -.2, .2));
    cajas.setMatrixAt(i, B.clone().multiply(TM(0, 0, 0, 0, 0, 0, an, 1, 1))); tierra.setMatrixAt(i, B.clone().multiply(TM(0, .095, 0, 0, 0, 0, an - .06, 1, 1)));
    for (let q = 0; q < 8; q++) { const x = (q / 7 - .5) * (an - .15); hojas.setMatrixAt(ih++, B.clone().multiply(TM(x + (r() - .5) * .05, .12 + r() * .06, (r() - .5) * .12, (r() - .5) * .8, r() * 6.3, (r() - .5) * .6, 2 + r() * .6))) }
    for (let q = 0; q < 6; q++) { const x = (q / 5 - .5) * (an - .25) + (r() - .5) * .06; rosas.setMatrixAt(ir, B.clone().multiply(TM(x, .2 + r() * .1, (r() - .5) * .08, -.5 + (r() - .5) * .5, r() * 6.3, (r() - .5) * .5, 1.8 + r() * .6)));
      rosas.setColorAt(ir++, cc.setScalar(.85 + r() * .3)) } });
  [cajas, tierra, rosas, hojas].forEach(m => { m.instanceMatrix.needsUpdate = true; m.receiveShadow = true; m.castShadow = m === cajas; scene.add(m) }); if (rosas.instanceColor) rosas.instanceColor.needsUpdate = true;
  return { n: V.length, cajas, rosas, hojas } })();

// ---------- el PUESTO del mercado (en nuestra calle, lado este, mirando a la calle): cajones con manzanas y frutillas pintadas de gris,
// toldo a rayas gris y blanco (rojo y blanco al final), cartelito sin letras, balanza
const PUE_PUESTO_P = [4.1, 23.2];
const PUE_M_TOLDO = (() => { const t = tex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4f2ec" : "#7a7a7a"; g.fillRect(i * w / 8, 0, w / 8, h) } g.fillStyle = "rgba(0,0,0,.08)"; for (let i = 0; i < 300; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 1) });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: THREE.DoubleSide });
  // rayas: el gris pasa a rojo y el blanco queda blanco → tinte por canal (la parte clara se mantiene)
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, PUE_U); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPueW;").replace("#include <project_vertex>", "#include <project_vertex>\nvPueW = (modelMatrix * vec4(transformed, 1.)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPueW; uniform float uPueRad, uPueY0; uniform vec2 uPueC;").replace("#include <color_fragment>", `#include <color_fragment>
{ float pd = length(vPueW.xz - uPueC) + max(vPueW.y - uPueY0, 0.) * .7; float pf = 1. - smoothstep(uPueRad - .25, uPueRad + .25, pd); float cl = smoothstep(.3, .7, diffuseColor.g);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.72, .02, .03), diffuseColor.rgb, cl), pf); }`) };
  m.customProgramCacheKey = () => "pueToldo"; return m })();
const PUE_PUESTO = (() => { const G = new THREE.Group(), [px, pz] = PUE_PUESTO_P, r = rng(7702); G.position.set(px, ALT_T(px, pz), pz); G.rotation.y = -Math.PI / 2; scene.add(G);   // +z local = hacia el oeste (la calle)
  const mad = PUE_pintable(new THREE.MeshStandardMaterial({ map: T_TABLA_N.c, bumpMap: T_TABLA_N.z, bumpScale: 3, roughness: .85, color: "#a0a0a0" }), "#94989c", "#f0ece4", { det: .85, detR: .5 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; G.add(m); return m };
  add(RB1(2.6, .08, 1.1, .02), mad, 0, .9, 0);                                                         // el mostrador
  add(RB1(2.6, .85, .06, .02), mad, 0, .45, .52);                                                      // el frente
  for (const sx of [-1.25, 1.25]) for (const sz of [-.5, .5]) add(new THREE.BoxGeometry(.08, 2.5, .08), mad, sx, 1.25, sz);   // postes
  const toldo = add(new THREE.PlaneGeometry(2.9, 1.5, 8, 2), PUE_M_TOLDO, 0, 2.45, .2, -1.2); toldo.castShadow = true;   // toldo inclinado hacia la calle
  { const fl = add(new THREE.PlaneGeometry(2.9, .22), PUE_M_TOLDO, 0, 2.05, .86); fl.castShadow = false }   // faldón del toldo
  // cajones (inclinados hacia la calle) con fruta
  const cajon = (x, cz, ang, geo, mat, n, esc, filas = 3) => { const C = new THREE.Group(); C.position.set(x, .98, cz); C.rotation.x = ang; G.add(C);
    const p = new THREE.Mesh(RB1(.78, .16, .52, .015), mad); p.position.y = .02; p.castShadow = p.receiveShadow = true; C.add(p);
    const I = new THREE.InstancedMesh(geo, mat, n); let k = 0; for (let f = 0; f < filas; f++) for (let c = 0; k < n && c < Math.ceil(n / filas); c++) { const xx = (c / (Math.ceil(n / filas) - 1) - .5) * .62 + (r() - .5) * .03, zz = (f / (filas - 1) - .5) * .36 + (r() - .5) * .03;
      I.setMatrixAt(k++, TM(xx, .13 + r() * .03, zz, (r() - .5) * .6, r() * 6.3, (r() - .5) * .6, esc * (.9 + r() * .2))) } I.count = k; I.castShadow = true; I.receiveShadow = true; C.add(I); return I };
  const manz = [cajon(-.85, .05, .25, PUE_geoManzana, PUE_M_FRUTA, 15, 1, 3), cajon(.85, .05, .25, PUE_geoManzana, PUE_M_FRUTA, 15, .95, 3)];
  const frut = cajon(0, .05, .25, PUE_geoFrutilla, PUE_M_FRUTILLA, 40, 1, 5);
  // cabitos de las manzanas y hojitas de las frutillas (verdes: la planta no se pinta)
  // balanza y pincel/lata de pintura gris sobre el mostrador (la regla: hasta la fruta se pinta)
  const lata = new THREE.Group(); lata.position.set(1.05, .94, -.3); G.add(lata);
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .16, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#c8ccd0", metalness: .7, roughness: .35, side: THREE.DoubleSide })); m.position.y = .08; lata.add(m);
    const s = new THREE.Mesh(new THREE.CircleGeometry(.088, 16), PUE_M_PINTURA_F()); s.rotation.x = -Math.PI / 2; s.position.y = .14; lata.add(s) }
  return { G, manz, frut } })();
function PUE_M_PINTURA_F() { return PUE_M_PINTURA || (PUE_M_PINTURA = PUE_pintable(new THREE.MeshStandardMaterial({ color: "#a0a0a0", roughness: .15 }), "#8f9296", "#d0101c", { det: 0, detR: 0 })) }
var PUE_M_PINTURA;

// ---------- el BALDE de pintura gris con su pincel, junto a la puerta de la familia (fachada x = −6,5, puerta z ≈ 12,3…13,4)
const PUE_BALDE = (() => { const G = new THREE.Group(), x = -6.05, z = 14.15; G.position.set(x, ALT_T(x, z), z); scene.add(G);
  const lat = new THREE.MeshStandardMaterial({ color: "#b4b9be", metalness: .75, roughness: .32, side: THREE.DoubleSide }), pin = PUE_M_PINTURA_F();
  const m = (geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; G.add(o); return o };
  m(new THREE.CylinderGeometry(.17, .14, .34, 20, 1, true), lat, 0, .17, 0); m(new THREE.CircleGeometry(.14, 20), lat, 0, .005, 0, -Math.PI / 2);
  m(new THREE.TorusGeometry(.17, .008, 6, 24), lat, 0, .34, 0, Math.PI / 2);
  m(new THREE.CircleGeometry(.165, 20), pin, 0, .3, 0, -Math.PI / 2);                                       // la pintura adentro
  for (let i = 0; i < 5; i++) { const a = .5 + i * .45, h = .06 + (i % 3) * .05; m(new THREE.CapsuleGeometry(.012, h, 3, 6), pin, Math.cos(a) * .168, .33 - h / 2, Math.sin(a) * .168) }   // chorreaduras
  m(new THREE.TorusGeometry(.16, .006, 5, 20, Math.PI), new THREE.MeshStandardMaterial({ color: "#5c6064", metalness: .8, roughness: .4 }), 0, .34, 0, 0, 0, .35);   // el asa
  // pincel apoyado en el borde (cerdas pintadas)
  const P = new THREE.Group(); P.position.set(.05, .33, .02); P.rotation.set(.2, .4, -1.05); G.add(P);
  { const mango = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, .3, 8), new THREE.MeshStandardMaterial({ color: "#8a6a4a", roughness: .7 })); mango.position.y = .22; P.add(mango);
    const vir = new THREE.Mesh(new THREE.BoxGeometry(.075, .05, .025), lat); vir.position.y = .06; P.add(vir); const cer = new THREE.Mesh(RB1(.07, .09, .022, .008), pin); cer.position.y = -.01; P.add(cer); [mango, vir, cer].forEach(o => o.castShadow = true) }
  // un trapo gris y un par de manchas grises en el piso
  m(new THREE.CircleGeometry(.12, 12), pin, .28, .012, .12, -Math.PI / 2); m(new THREE.CircleGeometry(.07, 10), pin, -.25, .012, .2, -Math.PI / 2);
  return { G, p: [x, ALT_T(x, z), z] } })();

// ================= UTILERÍA CON API (se esconde sola en cada cuadro) =================
const PUE_PROPS = [];
const PUE_prop = g => { g.visible = false; PUE_PROPS.push(g); scene.add(g); return g };
let PUE_REG = false;
const PUE_LIMPIAR = { set visible(v) { if (!v) { PUE_U.uPueRad.value = -50; PUE_U.uPueC.value.set(PUE_C0[0], PUE_C0[1]); PUE_sinMontana() } } };
function PUE_reg() { if (PUE_REG) return; try { if (typeof PROPS_C !== "undefined") { PROPS_C.push(PUE_LIMPIAR, ...PUE_PROPS); PUE_REG = true } } catch (e) { } }

// ---------- PUE_GLOBO: globo rojo brillante (látex con barniz), nudito, hilo blanco
const PUE_GLOBO = PUE_prop(new THREE.Group());
const PUE_M_GLOBO = new THREE.MeshPhysicalMaterial({ color: "#e8101e", roughness: .22, clearcoat: 1, clearcoatRoughness: .08, sheen: .3, sheenColor: new THREE.Color("#ff8080"), emissive: "#5a0006", emissiveIntensity: .35 });
const PUE_M_HILO = new THREE.MeshStandardMaterial({ color: "#f8f8f6", roughness: .6, emissive: "#ffffff", emissiveIntensity: .15 });
{ const P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI, r = Math.sin(a) * (1 - .16 * Math.pow(Math.max(0, -Math.cos(a) * 1.4 - .2), 1.5)) * .5; P.push(new THREE.Vector2(Math.max(r, .002), -Math.cos(a) * .6 + (a < 1 ? 0 : 0))) }
  const g = new THREE.LatheGeometry(P, 32); g.scale(.62, .62, .62); const b = new THREE.Mesh(g, PUE_M_GLOBO); b.castShadow = true; PUE_GLOBO.add(b);
  const n = new THREE.Mesh(new THREE.ConeGeometry(.04, .07, 10), PUE_M_GLOBO); n.position.y = -.39; PUE_GLOBO.add(n); }
const PUE_HILO = PUE_prop(new THREE.Group()), PUE_HILO_N = 10;
for (let i = 0; i < PUE_HILO_N; i++) { const geo = new THREE.CylinderGeometry(.006, .006, 1, 5, 1, true); geo.translate(0, -.5, 0); const s = new THREE.Mesh(geo, PUE_M_HILO); s.castShadow = false; PUE_HILO.add(s) }
const _pueA = new THREE.Vector3(), _pueB = new THREE.Vector3(), _pueC = new THREE.Vector3(), _pueD = new THREE.Vector3(), _pueAB = new THREE.Vector3(0, -1, 0);
// hilo de a (nudo) hasta b (punta), con comba suave hacia un costado
function PUE_hilo(a, b, comba = .12) { PUE_HILO.visible = true; const L = a.distanceTo(b);
  for (let i = 0; i < PUE_HILO_N; i++) { const p = (u, out) => { out.lerpVectors(a, b, u); const s = Math.sin(u * Math.PI) * comba * L; out.x += s * .7; out.z += s * .4; return out };
    p(i / PUE_HILO_N, _pueC); p((i + 1) / PUE_HILO_N, _pueD); const seg = PUE_HILO.children[i]; seg.position.copy(_pueC); _pueA.copy(_pueD).sub(_pueC); const l = _pueA.length(); seg.quaternion.setFromUnitVectors(_pueAB, _pueA.normalize()); seg.scale.set(1, Math.max(l, .001), 1) } }
const PUE_GLOBO_HILO = 1.25;   // largo del hilo (m)
// PUE.globo(pos | null, { hasta: [x,y,z] }) : el centro del globo en pos; el hilo cuelga (o va hasta «hasta», p. ej. la mano)
function PUE_globo(pos, o = {}) { PUE_reg(); if (!pos) { PUE_GLOBO.visible = PUE_HILO.visible = false; return null }
  PUE_GLOBO.visible = true; PUE_GLOBO.position.set(pos[0], pos[1], pos[2]); PUE_GLOBO.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  PUE_GLOBO.updateMatrixWorld(true); const nudo = new THREE.Vector3(0, -.43, 0).applyMatrix4(PUE_GLOBO.matrixWorld);
  const fin = o.hasta ? new THREE.Vector3(...o.hasta) : nudo.clone().add(new THREE.Vector3(.1, -PUE_GLOBO_HILO, .05)); PUE_hilo(nudo, fin, o.hasta ? .06 : .1); return pos }
// PUE.globoMano(k, pos?, t?): el hilo termina en la mano derecha de k; sin pos el globo flota arriba de la mano (se mece con t)
function PUE_globoMano(k, pos = null, t = 0) { PUE_reg(); k.g.updateMatrixWorld(true); const h = k.handR.getWorldPosition(new THREE.Vector3());
  const p = pos || [h.x + .12 * Math.sin(t * 1.3), h.y + PUE_GLOBO_HILO + .38, h.z + .1 * Math.sin(t * 1.1 + 1)];
  return PUE_globo(p, { hasta: [h.x, h.y - .05, h.z], rz: pos ? 0 : -.08 * Math.sin(t * 1.3), rx: pos ? 0 : .06 * Math.sin(t * 1.1 + 1) }) }
const PUE_globoW = () => PUE_GLOBO.position.toArray();

// ---------- PUE_ESCOBA: la escoba de mamá (palo de madera gris, paja atada con hilo)
const PUE_ESCOBA = PUE_prop(new THREE.Group());   // origen = la mano de arriba; el palo baja por −y hasta la paja
{ const mad = new THREE.MeshStandardMaterial({ map: T_TABLA_N.c, roughness: .7, color: "#b0aca6" }), paja = new THREE.MeshStandardMaterial({ color: "#c8b47a", roughness: .95 }), hilo = new THREE.MeshStandardMaterial({ color: "#6a6e72", roughness: .8 });
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(.022, .025, 1.45, 8), mad); palo.position.y = -.5; PUE_ESCOBA.add(palo);
  const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push(new THREE.Vector2(.04 + .2 * Math.pow(u, .8), -u * .42)) } const pg = new THREE.LatheGeometry(P, 14); pg.scale(1, 1, .38);
  const pj = new THREE.Mesh(pg, paja); pj.position.y = -1.2; PUE_ESCOBA.add(pj);
  const r = rng(7703); for (let i = 0; i < 26; i++) { const a = r() * 6.3, rr = .05 + r() * .17, b = new THREE.Mesh(new THREE.CylinderGeometry(.006, .004, .18, 3), paja); b.position.set(Math.cos(a) * rr, -1.58 - r() * .05, Math.sin(a) * rr * .38); b.rotation.set((r() - .5) * .4, 0, (r() - .5) * .4); PUE_ESCOBA.add(b) }
  for (const y of [-1.22, -1.3]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.06 + (y + 1.2) * -1.5, .008, 5, 16), hilo); t.rotation.x = Math.PI / 2; t.scale.set(1, .4, 1); t.position.y = y; PUE_ESCOBA.add(t) }
  PUE_ESCOBA.traverse(o => { if (o.isMesh) o.castShadow = true }) }
const _pueQ = new THREE.Quaternion();
// PUE.escoba(k, u): u 0→1 = un escobazo (0–.3 levanta por arriba del hombro, .3–.55 golpe rápido hacia adelante, .55–1 vuelve). null = sin escoba
function PUE_escoba(k, u = 0) { PUE_reg(); if (k == null || u == null) { PUE_ESCOBA.visible = false; return } const e = x => x * x * (3 - 2 * x), P_ = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const phi = u < .3 ? lerp(1.3, 3.55, e(P_(u, 0, .3))) : u < .55 ? lerp(3.55, 1.0, Math.pow(P_(u, .3, .55), 1.6)) : lerp(1.0, 1.45, e(P_(u, .55, 1)));
  const tw = u < .3 ? lerp(0, .35, e(P_(u, 0, .3))) : u < .55 ? lerp(.35, -.25, P_(u, .3, .55)) : lerp(-.25, 0, e(P_(u, .55, 1)));   // giro de cintura
  k.body.rotation.y = tw;
  const sx = u < .3 ? lerp(.1, .6, e(P_(u, 0, .3))) : u < .55 ? lerp(.6, -.45, P_(u, .3, .55)) : lerp(-.45, .1, e(P_(u, .55, 1)));   // de arriba del hombro derecho hacia abajo a la izquierda
  const sy = (k._p0 && k._p0.armY) || 1.45, D = new THREE.Vector3(sx, -Math.cos(phi), Math.sin(phi)).normalize();
  const piv = new THREE.Vector3(.24, sy - .45, .34);   // en el cuerpo, adelante del pecho
  const aR = bW(k, piv.x, piv.y, piv.z), aL = bW(k, piv.x + D.x * .4 - .12, piv.y + D.y * .4, piv.z + D.z * .4);
  apuntar(k, k.armR, aR); apuntar(k, k.armL, aL); k.g.updateMatrixWorld(true);
  const h = k.handR.getWorldPosition(new THREE.Vector3()), dW = D.clone().transformDirection(k.body.matrixWorld);
  PUE_ESCOBA.visible = true; PUE_ESCOBA.scale.setScalar(1.35); PUE_ESCOBA.position.copy(h); PUE_ESCOBA.quaternion.setFromUnitVectors(_pueAB, dW); return PUE_ESCOBA }
const PUE_escobaW = () => { PUE_ESCOBA.updateMatrixWorld(true); return new THREE.Vector3(0, -1.35, 0).applyMatrix4(PUE_ESCOBA.matrixWorld).toArray() };   // la paja

// ---------- PUE_MESA: la mesa de Mrs. Pike, afuera frente a su casa (lado oeste de nuestra calle, al norte de la nuestra), cuatro sillas y
// cuatro platos: el de la cabecera norte (silla 3) es el plato DE MÁS que pone todas las noches (servilleta doblada y vaso sin usar)
const PUE_MESA_P = [-4.35, 33.5];
const PUE_MESA = PUE_prop(new THREE.Group());
const PUE_SILLAS = [[-.62, -.5, 1], [-.62, .5, 1], [.62, .5, -1], [.62, -.5, -1]];   // [dx, dz, mira +x (1) o −x (−1)] (local de la mesa)
{ const G = PUE_MESA, [mx, mz] = PUE_MESA_P; G.position.set(mx, ALT_T(mx, mz), mz);
  const mad = PUE_pintable(new THREE.MeshStandardMaterial({ map: T_TABLA_N.c, bumpMap: T_TABLA_N.z, bumpScale: 2.5, roughness: .8, color: "#a0a0a0" }), "#8f9398", "#c81a24", { det: .8, detR: .5 });
  const mantel = new THREE.MeshStandardMaterial({ map: tex(128, 128, (g, w, h) => { g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(150,155,160,.35)"; for (let i = 0; i < w; i += 32) { g.fillRect(i, 0, 14, h); g.fillRect(0, i, w, 14) } }, [3, 3]), roughness: .9 });
  const loza = new THREE.MeshStandardMaterial({ color: "#fbfaf6", roughness: .25 }), vidrio = new THREE.MeshStandardMaterial({ color: "#dfe8ec", roughness: .05, metalness: .1, transparent: true, opacity: .45 }), metal = new THREE.MeshStandardMaterial({ color: "#c8ccd0", metalness: .9, roughness: .25 });
  const m = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; G.add(o); return o };
  m(RB1(.95, .06, 2.1, .02), mad, 0, .76, 0); for (const sx of [-.4, .4]) for (const sz of [-.95, .95]) m(new THREE.BoxGeometry(.07, .74, .07), mad, sx, .37, sz);
  m(new THREE.BoxGeometry(1.05, .012, 2.2), mantel, 0, .796, 0); for (const sx of [-1, 1]) m(new THREE.PlaneGeometry(2.2, .22), mantel, sx * .526, .69, 0, 0, sx * Math.PI / 2);
  PUE_SILLAS.forEach(([dx, dz, s], i) => { const cx = dx * 1.05, S = new THREE.Group(); S.position.set(cx, 0, dz); S.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; G.add(S);
    const c = (geo, x, y, z) => { const o = new THREE.Mesh(geo, mad); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; S.add(o) };
    c(RB1(.44, .05, .42, .015), 0, .46, 0); for (const a of [-.19, .19]) for (const b of [-.18, .18]) c(new THREE.BoxGeometry(.045, .46, .045), a, .23, b);
    for (const a of [-.19, .19]) c(new THREE.BoxGeometry(.045, .55, .045), a, .74, -.18); c(RB1(.42, .16, .035, .01), 0, .9, -.18); c(new THREE.BoxGeometry(.38, .04, .03), 0, .66, -.18);
    // plato, cubiertos, vaso
    const px = dx * .62 * .55, pz = dz; m(new THREE.CylinderGeometry(.13, .09, .02, 24), loza, px, .81, pz); m(new THREE.CylinderGeometry(.09, .08, .012, 20), loza, px, .823, pz);
    for (const o of [-.17, .17]) m(new THREE.BoxGeometry(.015, .006, .18), metal, px, .806, pz + o);
    m(new THREE.CylinderGeometry(.035, .03, .1, 12), vidrio, px - Math.sign(dx) * .16, .85, pz + .16);
    if (i === 3) { const sv = m(new THREE.BoxGeometry(.12, .015, .12), new THREE.MeshStandardMaterial({ color: "#dfe4ea", roughness: .9 }), px, .838, pz, 0, .78, 0); sv.scale.y = 1 } });
  // centro: pan, jarra y una vela
  m(new THREE.SphereGeometry(.11, 12, 8), new THREE.MeshStandardMaterial({ color: "#c8955a", roughness: .8 }), 0, .83, -.05).scale.set(1.4, .55, .9);
  m(new THREE.CylinderGeometry(.06, .075, .2, 14), loza, .1, .9, .32);
  m(new THREE.CylinderGeometry(.022, .022, .16, 10), new THREE.MeshStandardMaterial({ color: "#f4efe2", roughness: .5 }), -.12, .88, .3);
  const ll = m(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(3, 2, .9) }), -.12, .98, .3); ll.scale.y = 1.8; ll.castShadow = false }
const PUE_mesa = (on = true) => { PUE_reg(); PUE_MESA.visible = !!on; return PUE_MESA };
const PUE_mesaW = () => { const [x, z] = PUE_MESA_P; return [x, ALT_T(x, z) + .8, z] };
// asiento i (0–3): [x, y del piso, z] donde se para/sienta el personaje; PUE.sillaRy(i) = hacia dónde mira (hacia la mesa)
const PUE_sillaW = i => { const [dx, dz] = PUE_SILLAS[i], [x, z] = PUE_MESA_P, X = x + dx * 1.05, Z = z + dz; return [X, ALT_T(X, Z), Z] };
const PUE_sillaRy = i => PUE_SILLAS[i][2] > 0 ? Math.PI / 2 : -Math.PI / 2;

// ---------- manzanas ROJAS para llevar (de la cueva de la rana): una por personaje, en la mano derecha
const PUE_M_MANZANA = new THREE.MeshPhysicalMaterial({ color: "#d8101c", roughness: .28, clearcoat: .7, clearcoatRoughness: .2, emissive: "#3a0004", emissiveIntensity: .3 });
function PUE_nuevaManzana() { const G = new THREE.Group(), a = new THREE.Mesh(PUE_geoManzana, PUE_M_MANZANA); a.scale.setScalar(2.1); a.castShadow = true; G.add(a);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.01, .014, .09, 5), PUE_M_TALLO); c.position.y = .15; c.rotation.z = .25; G.add(c);
  const h = new THREE.Mesh(PUE_geoHoja, PUE_M_HOJA); h.position.set(.03, .17, 0); h.scale.setScalar(1.6); h.rotation.set(0, .5, .5); G.add(h); return G }
const PUE_MANZANAS = new Map();
function PUE_manzana(k, on = true) { PUE_reg(); let A = PUE_MANZANAS.get(k); if (!A) { A = PUE_prop(PUE_nuevaManzana()); PUE_MANZANAS.set(k, A); if (PUE_REG) PROPS_C.push(A) }
  if (!on) { A.visible = false; return A } k.g.updateMatrixWorld(true); const h = k.handR.getWorldPosition(new THREE.Vector3()); const ry = k.g.rotation.y; A.position.set(h.x + Math.sin(ry) * .12, h.y - .3, h.z + Math.cos(ry) * .12); A.rotation.set(0, ry, 0); A.visible = true; return A }

// ---------- API
const PUE = {
  rojo(u, centro = null) { PUE_reg(); if (centro) PUE_U.uPueC.value.set(centro[0], centro[1]); const r = PUE_PUEBLO.rmax; PUE_U.uPueRad.value = u <= 0 ? -50 : u >= 1 ? 1e5 : u * r; return u },
  globo: PUE_globo, globoMano: PUE_globoMano, globoW: PUE_globoW,
  escoba: PUE_escoba, escobaW: PUE_escobaW,
  mesa: PUE_mesa, mesaW: PUE_mesaW, sillaW: PUE_sillaW, sillaRy: PUE_sillaRy,
  manzana: PUE_manzana,
  puestoW: () => { const [x, z] = PUE_PUESTO_P; return [x, ALT_T(x, z) + 1, z] }, baldeW: () => PUE_BALDE.p.slice(), casa: PUE_C0.slice(),
  sinMontana: PUE_sinMontana, mats: PUE_MATS, U: PUE_U };

// ---------- pruebas (solo con ?pue…): pose fija para mirar el pueblo y la utilería
//  ?pueRojo=0.5   ?pueProps   ?pueSinGente
function PUE_prueba(t) { const QP = new URLSearchParams(location.search); if (![...QP.keys()].some(k => k.startsWith("pue"))) return;
  PUE_sinMontana(); if (QP.has("pueRojo")) PUE.rojo(+QP.get("pueRojo"));
  if (QP.has("pueSinGente")) ALL.forEach(c => c.g.visible = false);
  if (QP.has("pueProps")) { ALL.forEach(c => c.g.visible = false);
    const vec = (typeof VECINOS !== "undefined" && VECINOS.length) ? VECINOS : [];
    ponerP(ME, 1.4, 19.5, ryA(1.4, 19.5, 4, 23)); setFace(ME, "happy"); PUE.manzana(ME, true);
    ponerP(TIB, -.6, 18.6, ryA(-.6, 18.6, 1.5, 24)); setFace(TIB, "excited"); PUE.globoMano(TIB, null, t);
    if (vec[0]) { const k = vec[0]; ponerP(k, -2.6, 20.2, ryA(-2.6, 20.2, -1, 27)); setFace(k, "angry"); PUE.escoba(k, +(QP.get("pueEscoba") || .3)) }
    PUE.mesa(true); if (QP.has("pueMesaGente")) [1, 2].forEach((j, i) => { const k = vec[j]; if (!k) return; const p = PUE.sillaW(i * 2); ponerP(k, p[0], p[2], PUE.sillaRy(i * 2)); setFace(k, "happy") }) } }
