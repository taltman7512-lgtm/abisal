// ================= «NEVER LEAVE YOUR SHOES OUTSIDE»: BRINDLEMOOR de noche (Hollowmere con sus colores cálidos de siempre) =================
// Reemplaza a _pueblo_rana.js (va en _armar_tej.py después de _lejos_tej.js). Sin paleta gris: el pueblo queda con sus muros, tejas y
// puertas de siempre, faroles cálidos y ventanas con vela. Todo propio y procedural (nada descargado). Prefijo PZ_.
// Lo que cuenta la regla sin cartel: estantes con zapatos y botas ADENTRO, recortados contra las ventanas encendidas; porches vacíos (solo
// un felpudo y el raspabotas); algunas puertas tapiadas con tablas. Charcos negros que reflejan (no manchas celestes).
// NUESTRA CASA (CASA_FAM_B, puerta oeste en x = −6,5, z 12,3–13,4): porche de madera con 2 escalones, baranda y farolito junto a la puerta.
// INTERIORES:
//  · el CUARTO de Toby y Mia: DENTRO del piso de arriba de la casa real, detrás de su ventana del medio (z = 14): lo que se ve por el
//    vidrio es la calle de verdad. Para eso los materiales de las casas y de la utilería (CASA_MATS, PB_M) descartan los fragmentos
//    adentro de unas cajas (PZ_CORTES): el volumen del piso de arriba y el túnel de la ventana. Desde afuera no cambia nada (la piel del
//    piso alto y el vidrio encendido de la ventana quedan fuera de las cajas). Mismo truco para vaciar el taller del sastre (maniquíes y
//    perchero) y el lugar de los porches.
//  · el TALLER DE TUCK (frente): es el taller del sastre de la calle (TALLER_B, x = 11, z = 1, vidriera al oeste) vestido de zapatero:
//    estantes llenos de zapatos, hormas, cueros colgados, herramientas, el banco, y «TUCK — COBBLER» pintado en la vidriera.
//  · el FONDO del taller (≈ 10 × 7 m, techo 4,2 m), la ESCALERA de nuestra casa y la ESCALERA DE MR. GABLE: sets aparte en x ≈ −620
//    (lejos de todo; cuando la cámara está allá el «sol» (luna) se muda al set para que las paredes den sombra: ver PZ_SOL).
// API (todo se limpia solo en cada cuadro desde utileriaReset; llamar en setScene cada cuadro): ver PZ = { … } al final.
// Prueba: ?probaPZ&pzv=vista1;vista2… (t = índice de la vista; nombres en PZ_VISTAS o x,y,z,tx,ty,tz,fov) · &pzEnv=interior · &pzRana

const PZ_QS = new URLSearchParams(location.search);
const PZ_e = x => x * x * (3 - 2 * x), PZ_P = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

// ---------- materiales propios (nunca se reusan los del mundo: esos descartan dentro de las cajas de corte)
const PZ_SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
const PZ_MAD = (c, o = {}) => new THREE.MeshStandardMaterial({ map: T_TABLA_N.c, bumpMap: T_TABLA_N.z, bumpScale: 3, roughness: .8, color: c, ...o });
const PZ_T_PAPEL = (fondo, dib, seed, raya) => { const t = tex(512, 512, (g, w, h) => { const r = rng(seed); g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  if (raya) for (let x = 0; x < w; x += 64) { g.fillStyle = raya; g.fillRect(x, 0, 18, h) }
  for (let y = 32; y < h; y += 64) for (let x = (y / 64 % 2) * 32 + 16; x < w; x += 64) { g.fillStyle = dib; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 5, 3, a, 0, 6.283) } g.fill(); g.fillStyle = "rgba(255,240,200,.5)"; g.beginPath(); g.arc(x, y, 3, 0, 6.283); g.fill() }
  for (let k = 0; k < 3000; k++) { g.fillStyle = r() < .5 ? "rgba(60,40,20,.05)" : "rgba(255,250,235,.05)"; g.fillRect(r() * w, r() * h, 2, 2) } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t };
const PZ_T_PELADO = tex(512, 512, (g, w, h) => { const r = rng(8811); g.fillStyle = "#8a6a44"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 48) { g.fillStyle = "#7a5a38"; g.fillRect(x, 0, 14, h) }
  for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(200,170,120,.25)"; g.beginPath(); g.arc(r() * w, r() * h, 6 + r() * 14, 0, 6.283); g.fill() }
  for (let k = 0; k < 14; k++) { const x = r() * w, y = r() * h; g.fillStyle = "#5a4a3a"; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 7; q++) g.lineTo(x + (r() - .3) * 70, y + (r() - .3) * 60); g.fill() }
  for (let k = 0; k < 4000; k++) { g.fillStyle = r() < .5 ? "rgba(30,20,10,.08)" : "rgba(255,230,190,.05)"; g.fillRect(r() * w, r() * h, 2, 2) } }); PZ_T_PELADO.wrapS = PZ_T_PELADO.wrapT = THREE.RepeatWrapping;
const PZ_T_CUERO = tex(256, 256, (g, w, h) => { const r = rng(8812); g.clearRect(0, 0, w, h); g.fillStyle = "#8a5430"; g.beginPath();
  const P = []; for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283, d = .38 + .08 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 7) + (Math.abs(Math.cos(a)) > .9 ? .06 : 0); P.push([w / 2 + Math.cos(a) * d * w, h / 2 + Math.sin(a) * d * h * 1.05]) }
  P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.save(); g.clip();
  for (let k = 0; k < 900; k++) { g.fillStyle = r() < .5 ? "rgba(40,20,8,.12)" : "rgba(220,160,100,.08)"; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 6.283); g.fill() }
  const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .5); gr.addColorStop(0, "rgba(255,200,140,.15)"); gr.addColorStop(1, "rgba(40,20,8,.45)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore() });
const PZ_M = {
  madera: PZ_MAD("#a07850"), maderaO: PZ_MAD("#5e3e28"), maderaC: PZ_MAD("#c8a070"), crema: PZ_MAD("#eadcc0", { roughness: .7 }), verde: PZ_MAD("#4a6a52"), rojo: PZ_MAD("#8a3a2a"),
  piso: PZ_MAD("#9a6a42", { roughness: .6 }), pisoO: PZ_MAD("#5a3a24", { roughness: .7 }), viga: PZ_MAD("#4e3424"), tabla: PZ_MAD("#b08a5c", { roughness: .85 }), tablaV: PZ_MAD("#8e7a62", { roughness: .9 }),
  papelC: new THREE.MeshStandardMaterial({ map: PZ_T_PAPEL("#efd9b0", "#7a9ab0", 8801, "rgba(200,150,110,.18)"), roughness: .9 }),
  papelH: new THREE.MeshStandardMaterial({ map: PZ_T_PAPEL("#4a6a50", "#c8a860", 8802, "rgba(30,50,36,.25)"), roughness: .9 }),
  papelG: new THREE.MeshStandardMaterial({ map: PZ_T_PELADO, roughness: .95 }),
  ladrillo: (() => { const [t, z] = T_LADRILLO(8803, ["#9a5a3e", "#8a4a30", "#a86a48", "#7a4028", "#b07050"], "#7a6e5e"); return new THREE.MeshStandardMaterial({ map: t, bumpMap: z, bumpScale: 4, roughness: .9 }) })(),
  hierro: PZ_SM("#2c2826", { roughness: .45, metalness: .7 }), laton: PZ_SM("#c8a050", { roughness: .3, metalness: .9 }), acero: PZ_SM("#9aa0a6", { roughness: .3, metalness: .85 }),
  luz: new THREE.MeshStandardMaterial({ color: "#ffe6b0", emissive: "#ffb850", emissiveIntensity: 1.8, roughness: .3 }),
  vidrio: new THREE.MeshStandardMaterial({ color: "#c8d8e0", roughness: .05, metalness: .2, transparent: true, opacity: .13, depthWrite: false }),
  oscuro: new THREE.MeshBasicMaterial({ color: "#0c0806" }), mostaza: PZ_SM("#c89a3a", { roughness: .9 }), azul: PZ_SM("#3e5a86", { roughness: .9 }), tela: PZ_SM("#efe6d4", { roughness: .95 }),
  telaR: PZ_SM("#a8443a", { roughness: .95 }), telaV: PZ_SM("#5a7a4a", { roughness: .95 }), cortina: PZ_SM("#c86a4a", { roughness: 1 }), cortinaA: PZ_SM("#6a86a8", { roughness: 1 }),
  acolchado: new THREE.MeshStandardMaterial({ map: T_ACOLCHADO, roughness: 1 }), alfombra: new THREE.MeshStandardMaterial({ map: T_ALFOMBRA, roughness: 1 }),
  colchaA: new THREE.MeshStandardMaterial({ map: tex(128, 128, (g, w, h) => { g.fillStyle = "#3e6a8a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8d8b0"; g.lineWidth = 6; for (let k = 0; k <= w; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke() } }, [2, 2]), roughness: 1 }),
  cueroH: new THREE.MeshStandardMaterial({ map: PZ_T_CUERO, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .7 }),
  papelito: PZ_SM("#f2ead8", { roughness: 1 }), cera: PZ_SM("#efe4c8", { roughness: .5, emissive: "#3a2808", emissiveIntensity: .3 }), negro: PZ_SM("#1a1614", { roughness: .6 }),
  suela: PZ_SM("#2a1d14", { roughness: .8 }), hueco: new THREE.MeshBasicMaterial({ color: "#120b06" }), horma: PZ_SM("#c09060", { roughness: .45 }), felpudo: PZ_SM("#8a6a3a", { roughness: 1 }),
  piedra: new THREE.MeshStandardMaterial({ map: T_ROCA.c, bumpMap: T_ROCA.z, bumpScale: 3, roughness: .9, color: "#b2a894" }) };
const PZ_CUEROS = ["#6a4024", "#3e2716", "#1e1a18", "#a8703e", "#6a2020", "#4a5040", "#5a8ad0", "#e07a2a", "#d8c8a8", "#c03030", "#2e3e5a", "#7a5a3a"];
PZ_CUEROS.forEach((c, i) => PZ_M["c" + i] = PZ_SM(c, { roughness: .42 }));
["#efe6d2", "#f0c830", "#2a2420"].forEach((c, i) => PZ_M["k" + i] = PZ_SM(c, { roughness: .8 }));
const PZ_fin = (L, G, sombra = true) => { const ms = L.fin(G, PZ_M); Object.values(ms).forEach(m => { m.castShadow = sombra; m.receiveShadow = true }); return ms };

// ---------- ZAPATOS (procedurales): 1 m de largo, punta hacia +z, origen en el piso. tipos: "zapato", "bota", "nino" (zapatilla de chico)
const PZ_anchoZ = u => .13 + .05 * Math.exp(-(((u - .72) / .2) ** 2)) - .012 * Math.exp(-(((u - .42) / .12) ** 2)) + .012 * (1 - u);
const PZ_GZ = (() => { const P = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, s = Math.sin(a); P.push(new THREE.Vector2(PZ_anchoZ((s + 1) / 2) * Math.cos(a), .5 * s)) }
  const suela = (alto) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: alto, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, alto, 0); return g };
  const capa = (alto, h0, punta) => { const g = new THREE.SphereGeometry(1, 22, 10, 0, 6.283, 0, Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), Z = z * .47 + .02, u = (Z + .5); p.setXYZ(i, x * PZ_anchoZ(Math.min(1, Math.max(0, u))) * .97, h0 + y * alto * (1 - punta * PZ_P(Z, -.1, .5)), Z) }
    g.computeVertexNormals(); return g };
  const altoEn = (alto, h0, punta, Z) => { const z = (Z - .02) / .47; return h0 + alto * Math.sqrt(Math.max(0, 1 - z * z)) * (1 - punta * PZ_P(Z, -.1, .5)) };
  const cordones = (alto, h0, punta, n, z0, z1) => { const L = []; for (let k = 0; k < n; k++) { const Z = lerp(z0, z1, k / Math.max(1, n - 1)), y = altoEn(alto, h0, punta, Z); L.push([new THREE.BoxGeometry(.12, .012, .022), TM(0, y + .002, Z, -.25, 0, 0)]) } return mergeG(L) };
  const boca = (alto, h0, punta, Z, rx, rz) => { const g = new THREE.CircleGeometry(1, 16); g.rotateX(-Math.PI / 2); g.scale(rx, 1, rz); g.translate(0, altoEn(alto, h0, punta, Z) + .004, Z); return g };
  const R = {};
  R.zapato = { suela: suela(.045), cuero: capa(.27, .045, .45), cordon: cordones(.27, .045, .45, 4, .02, .2), hueco: boca(.27, .045, .45, -.2, .085, .13) };
  R.nino = { suela: suela(.07), cuero: capa(.3, .06, .35), cordon: cordones(.3, .06, .35, 4, -.02, .2), hueco: boca(.3, .06, .35, -.2, .09, .13) };
  { const c = capa(.24, .06, .4), cana = new THREE.CylinderGeometry(.135, .145, .52, 16, 1, true); cana.translate(0, .06 + .26 + .06, -.17); const tapa = new THREE.CircleGeometry(.13, 16); tapa.rotateX(-Math.PI / 2); tapa.translate(0, .64, -.17);
    const cuero = mergeG([[c, new THREE.Matrix4()], [cana, new THREE.Matrix4()], [new THREE.TorusGeometry(.137, .012, 6, 18), TM(0, .64, -.17, Math.PI / 2)]]);
    R.bota = { suela: mergeG([[suela(.06), new THREE.Matrix4()], [new THREE.BoxGeometry(.2, .07, .2), TM(0, .035, -.36)]]), cuero, cordon: cordones(.24, .06, .4, 3, -.02, .15), hueco: tapa } }
  return R })();
// PZ_zap(L, M, tipo, cuero = "c0", cordon = "k0"): agrega un zapato (matriz M ya escalada al largo) al lote L
function PZ_zap(L, M, tipo = "zapato", cuero = "c0", cordon = "k0") { const G = PZ_GZ[tipo], horma = cuero === "horma"; L.add(horma ? "horma" : "suela", G.suela, M); L.add(cuero, G.cuero, M); if (!horma) { L.add(cordon, G.cordon, M); L.add("hueco", G.hueco, M) } }
// PZ_par(L, M, …): un par (M = centro del par en el piso, +z = punta), largo en metros
function PZ_par(L, M, tipo = "zapato", cuero = "c0", cordon = "k0", largo = .28, r = Math.random, juntos = 1) {
  for (const s of [-1, 1]) PZ_zap(L, M.clone().multiply(TM(s * largo * .2 * juntos, 0, (r() - .5) * largo * .08, 0, s * (.05 + r() * .06), 0, largo, largo, largo)), tipo, cuero, cordon) }
function PZ_nuevoPar(o = {}) { const G = new THREE.Group(), L = lote(); PZ_par(L, new THREE.Matrix4(), o.tipo || "zapato", o.cuero || "c0", o.cordon || "k0", o.largo || .28, rng(o.seed || 9)); PZ_fin(L, G); return G }

// ---------- llamas propias (instanciadas como las velas del mundo: GEO_VELA / GEO_LLAMA / M_LLAMA / halos M_HALO_B)
const PZ_M_VELA = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .45, emissive: "#40280c", emissiveIntensity: .35 });
function PZ_velas(par, lista) { const N = lista.length, cuerpo = new THREE.InstancedMesh(GEO_VELA, PZ_M_VELA, N), llama = new THREE.InstancedMesh(GEO_LLAMA, M_LLAMA, N), halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), M_HALO_B("#ffb460", 1.0), N), r = rng(8820), d = new THREE.Object3D();
  lista.forEach((v, i) => { const lamp = !!v.lamp, rr = lamp ? .02 : .022 + r() * .012, h = v.h ?? .15, [x, y, z] = v.p;
    d.position.set(x, y, z); d.rotation.set(0, r() * 6, 0); d.scale.set(lamp ? 0 : rr * 2, lamp ? 0 : h, lamp ? 0 : rr * 2); d.updateMatrix(); cuerpo.setMatrixAt(i, d.matrix);
    const fw = lamp ? .035 : .016 + rr * .3, fh = lamp ? .1 : .055 + rr * .6, yf = y + (lamp ? 0 : h) + .004; d.position.set(x, yf, z); d.rotation.set(0, 0, 0); d.scale.set(fw, fh, fw); d.updateMatrix(); llama.setMatrixAt(i, d.matrix);
    d.position.set(x, yf + fh * .4, z); d.scale.setScalar(v.halo ?? (lamp ? .7 : .3)); d.updateMatrix(); halo.setMatrixAt(i, d.matrix) });
  cuerpo.castShadow = false; cuerpo.receiveShadow = true; llama.frustumCulled = halo.frustumCulled = cuerpo.frustumCulled = false; halo.renderOrder = 5; par.add(cuerpo, llama, halo); return { cuerpo, llama, halo } }

// ---------- luces de los sets: entran y salen de LUCES_PUNTOS (una luz apagada igual ocuparía un lugar en lucesCerca)
const PZ_LUCES = {};
function PZ_luzSet(nombre, on) { const L = PZ_LUCES[nombre]; if (!L || L.on === !!on) return; L.on = !!on;
  if (on) LUCES_PUNTOS.push(...L.l); else L.l.forEach(l => { const i = LUCES_PUNTOS.indexOf(l); if (i >= 0) LUCES_PUNTOS.splice(i, 1) }) }
const PZ_luces = (nombre, lista) => { PZ_LUCES[nombre] = { l: lista, on: false } };

// ================= LOS CORTES: los materiales del mundo descartan los fragmentos dentro de unas cajas (en el shader; no se toca geometría)
const PZ_NCORTE = 10;
const PZ_CUT = { uPzN: { value: 0 }, uPzB: { value: Array.from({ length: PZ_NCORTE }, () => new THREE.Matrix4()) } };
function PZ_cortable(m) { if (!m || !m.isMaterial || m.userData.pzCut) return; m.userData.pzCut = 1; const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); sh.uniforms.uPzN = PZ_CUT.uPzN; sh.uniforms.uPzB = PZ_CUT.uPzB;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPzW;").replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 pzq = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\npzq = instanceMatrix * pzq;\n#endif\nvPzW = (modelMatrix * pzq).xyz; }");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vPzW; uniform int uPzN; uniform mat4 uPzB[${PZ_NCORTE}];`)
      .replace("void main() {", `void main() {\n  for (int pzi = 0; pzi < ${PZ_NCORTE}; pzi++) { if (pzi >= uPzN) break; vec3 pzc = (uPzB[pzi] * vec4(vPzW, 1.)).xyz; if (all(lessThan(abs(pzc), vec3(.5)))) discard; }`) };
  m.customProgramCacheKey = () => (prevKey ? prevKey.call(m) : "") + "|pzc"; m.needsUpdate = true }
// PZ_corte(Mbase, [x0,x1], [y0,y1], [z0,z1]): caja en coordenadas locales de Mbase (matriz de mundo)
function PZ_corte(Mb, X, Y, Z) { const i = PZ_CUT.uPzN.value; if (i >= PZ_NCORTE) throw new Error("PZ: demasiados cortes");
  PZ_CUT.uPzB.value[i].copy(Mb.clone().multiply(TM((X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, (Z[0] + Z[1]) / 2, 0, 0, 0, X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0]))).invert(); PZ_CUT.uPzN.value = i + 1 }
const PZ_dentroCortes = p => { const v = new THREE.Vector3(); for (let i = 0; i < PZ_CUT.uPzN.value; i++) { v.set(...p).applyMatrix4(PZ_CUT.uPzB.value[i]); if (Math.abs(v.x) < .5 && Math.abs(v.y) < .5 && Math.abs(v.z) < .5) return true } return false };
[...Object.values(CASA_MATS), ...Object.values(PB_M)].forEach(PZ_cortable);

// ================= 1. LA NOCHE DE BRINDLEMOOR
// ---------- charcos: agua negra que refleja (las escenas viejas los pintaban celestes de día: se restauran en cada cuadro)
const PZ_CHARCO0 = typeof M_CHARCO !== "undefined" ? { color: M_CHARCO.color.clone(), envMap: M_CHARCO.envMap, metal: M_CHARCO.metalness, rough: M_CHARCO.roughness, env: M_CHARCO.envMapIntensity } : null;
// (negro azulado con brillo: de arriba no es un agujero negro y al ras refleja los faroles sin volverse una mancha clara)
if (PZ_CHARCO0) Object.assign(PZ_CHARCO0, { color: new THREE.Color("#3a4250"), metal: .28, rough: .08, env: .6 });
function PZ_charcos() { if (!PZ_CHARCO0) return; const m = M_CHARCO; if (m.envMap !== PZ_CHARCO0.envMap || !m.color.equals(PZ_CHARCO0.color) || m.metalness !== PZ_CHARCO0.metal || m.envMapIntensity !== PZ_CHARCO0.env) {
  m.color.copy(PZ_CHARCO0.color); m.envMap = PZ_CHARCO0.envMap; m.metalness = PZ_CHARCO0.metal; m.roughness = PZ_CHARCO0.rough; m.envMapIntensity = PZ_CHARCO0.env; m.needsUpdate = true } }
PZ_charcos();

// ---------- faroles: titilan o se apagan (vidrio encendido, llama y halo de cada farol, y su luz puntual)
const PZ_FAR = (() => { const idx = [], luces = [];
  VELAS_B.forEach((v, i) => { if (v.g === 4 && FAROLES.some(f => Math.abs(f[0] - v.p[0]) < .05 && Math.abs(f[2] - v.p[2]) < .05)) idx.push(i) });
  LUCES_PUNTOS.forEach(l => { if (FAROLES.some(f => Math.abs(f[0] - l[0]) < .05 && Math.abs(f[2] - l[2]) < .05)) luces.push([l, l[3]]) });
  const base = {}; if (VELAS_M) idx.forEach(i => { base[i] = [new THREE.Matrix4(), new THREE.Matrix4()]; VELAS_M.llama.getMatrixAt(i, base[i][0]); VELAS_M.halo.getMatrixAt(i, base[i][1]) });
  return { idx, luces, base, luz0: CASA_MATS.luz.emissiveIntensity, sucio: false } })();
const PZ_h1 = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
function PZ_faroles(k = 1, t = null) { const F = PZ_FAR, m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  const corte = t == null ? 1 : (() => { const a = Math.floor(t * 9), f = PZ_h1(a), g = PZ_h1(a * .37 + 5); return f < .3 ? .08 + .25 * g : f < .45 ? .55 : 1 })();   // titileo común (de a 1/9 s)
  CASA_MATS.luz.emissiveIntensity = F.luz0 * k * corte;
  if (VELAS_M) { F.idx.forEach((i, j) => { const ki = t == null ? k : k * corte * (PZ_h1(Math.floor(t * 13) + j * 7.1) < .2 ? .45 : 1);
      for (const [n, B] of [["llama", 0], ["halo", 1]]) { F.base[i][B].decompose(p, q, s); s.multiplyScalar(n === "llama" ? Math.min(1, ki * 1.3) : ki); m.compose(p, q, s); VELAS_M[n].setMatrixAt(i, m) } });
    VELAS_M.llama.instanceMatrix.needsUpdate = VELAS_M.halo.instanceMatrix.needsUpdate = true }
  F.luces.forEach(([l, b], j) => l[3] = b * k * corte * (t == null ? 1 : (PZ_h1(Math.floor(t * 13) + j * 3.3) < .2 ? .5 : 1)));
  F.sucio = k !== 1 || t != null }
function PZ_farolesReset() { if (PZ_FAR.sucio) PZ_faroles(1, null); PZ_FAR.sucio = false }

// ---------- estantes con zapatos y botas ADENTRO, recortados contra las ventanas encendidas de abajo (calcomanía sobre el vidrio)
const PZ_T_ESTANTE = s => tex(256, 320, (g, w, h) => { const r = rng(8830 + s); g.clearRect(0, 0, w, h); const col = "rgb(20,11,5)";
  const filas = s % 3 === 2 ? [.72] : [.72, .42];
  g.fillStyle = col; for (const x of [.06, .94]) g.fillRect(x * w - 6, h * (filas[filas.length - 1] - .2), 12, h); filas.forEach(y => g.fillRect(w * .03, y * h, w * .94, 10));
  filas.forEach((y, fi) => { let x = w * .08; while (x < w * .86) { const bota = r() < (fi === 0 ? .6 : .35), an = bota ? 38 + r() * 8 : 44 + r() * 10, al = bota ? 64 + r() * 22 : 22 + r() * 6;
      for (let k = 0; k < 2; k++) { const xx = x + k * (an * .55); g.fillStyle = col; g.beginPath(); g.moveTo(xx, y * h); g.lineTo(xx + an, y * h); g.quadraticCurveTo(xx + an, y * h - al * .45, xx + an * .55, y * h - al * .5);
        if (bota) { g.lineTo(xx + an * .5, y * h - al); g.lineTo(xx + an * .08, y * h - al) } else g.quadraticCurveTo(xx + an * .2, y * h - al * 1.1, xx, y * h - al * .7); g.closePath(); g.fill();
        g.strokeStyle = "rgba(255,170,80,.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xx + 2, y * h - al * (bota ? 1 : .75)); g.lineTo(xx + an * .5, y * h - al * (bota ? 1 : .55)); g.stroke() }
      x += an * 1.6 + 8 + r() * 10 } });
  if (s % 3 === 1) { g.fillStyle = col; g.fillRect(w * .62, h * .04, 6, h * .26); g.beginPath(); g.ellipse(w * .63, h * .2, 26, 40, 0, 0, 6.283); g.fill() } });   // un abrigo colgado
const PZ_M_EST = [0, 1, 2].map(s => new THREE.MeshBasicMaterial({ map: PZ_T_ESTANTE(s), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
const PZ_ESTANTES = (() => { const G = new THREE.Group(), r = rng(8840); scene.add(G); let n = 0;
  VENT_B.forEach(v => { const e = v.M.elements, x = e[12], y = e[13], z = e[14]; if (v.simple || v.balcon || y > 2 || Math.abs(x) > 7.2 || z < -36 || z > 46) return; if (Math.abs(x + 6.5) < .3 && z > 10 && z < 18) return;
    if (r() > .72) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(v.an, 1.1), PZ_M_EST[n++ % 3]); m.matrixAutoUpdate = false; m.matrix.copy(v.M.clone().multiply(TM(0, .55, .03))); m.renderOrder = 2; G.add(m) });
  return G })();

// ---------- las casas de la calle: porches vacíos (felpudo y raspabotas, nada de zapatos) y puertas tapiadas con tablas
const PZ_CASA = (dx, dz) => CASAS_P.find(C => { if (C.o.simple || C.o.sinPuerta) return false; const e = C.HM.clone().multiply(C.F).elements; return Math.abs(e[12] - dx) < .3 && Math.abs(e[14] - dz) < .3 });
const PZ_PUERTA_M = C => C.HM.clone().multiply(C.F);   // origen al pie de la puerta, +z hacia la calle
const PZ_CALLE = (() => { const G = new THREE.Group(), L = lote(), r = rng(8850); scene.add(G);
  // porches vacíos: tarima baja de tablas (0,2 m), un escalón, felpudo, raspabotas de hierro y a veces un banquito vacío
  for (const [dx, dz] of [[-6.5, 20.2], [6.5, 7.84], [6.5, 26.59]]) { const C = PZ_CASA(dx, dz); if (!C) continue; const M = PZ_PUERTA_M(C), A = (...a) => M.clone().multiply(TM(...a)), an = 2.3, fo = 1.15, al = .2;
    PZ_corte(M, [-an / 2 - .05, an / 2 + .05], [-.3, 1.0], [.06, fo + .5]);
    L.add("tablaV", uvMuro(new THREE.BoxGeometry(an, .06, fo), 1.4), A(0, al - .03, .1 + fo / 2)); for (let k = 0; k < 8; k++) L.add("viga", new THREE.BoxGeometry(an, .008, .01), A(0, al + .001, .12 + k * fo / 8));
    for (const s of [-1, 1]) L.add("viga", new THREE.BoxGeometry(.06, al, fo), A(s * (an / 2 - .03), al / 2 - .03, .1 + fo / 2)); L.add("viga", new THREE.BoxGeometry(an, al, .06), A(0, al / 2 - .03, .1 + fo - .03));
    L.add("tablaV", uvMuro(new THREE.BoxGeometry(1.3, .1, .32), 1.4), A(0, .05, .1 + fo + .16));
    L.add("felpudo", RB1(.9, .025, .55, .01), A(0, al + .012, .55)); L.add("hierro", new THREE.BoxGeometry(.32, .02, .04), A(an / 2 - .35, al + .16, .4)); for (const s of [-1, 1]) L.add("hierro", new THREE.BoxGeometry(.02, .16, .02), A(an / 2 - .35 + s * .15, al + .08, .4));
    if (r() < .7) { L.add("madera", RB1(.9, .05, .3, .01), A(-an / 2 + .55, al + .42, .3)); for (const s of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.05, .42, .26), A(-an / 2 + .55 + s * .38, al + .21, .3)) } }
  // puertas tapiadas: dos tablas en cruz y dos atravesadas, con clavos
  for (const [dx, dz] of [[6.5, 20.39], [-6.5, -9.92], [6.5, -12.85]]) { const C = PZ_CASA(dx, dz); if (!C) continue; const M = PZ_PUERTA_M(C), A = (...a) => M.clone().multiply(TM(...a)), dw = C.dw, dh = C.dh;
    const tab = (y, ang, largo, z) => { L.add(r() < .5 ? "tabla" : "tablaV", uvMuro(new THREE.BoxGeometry(largo, .17, .035), 1.2), A(0, y, z, 0, 0, ang)); for (const s of [-1, 1]) L.add("hierro", new THREE.CylinderGeometry(.012, .012, .01, 6), A(Math.cos(ang) * s * (largo / 2 - .1), y + Math.sin(ang) * s * (largo / 2 - .1), z + .02, Math.PI / 2, 0, 0)) };
    tab(dh * .5, .92, 2.25, .19); tab(dh * .5, -.92, 2.25, .225); tab(dh * .78, .04, dw + .5, .26); tab(dh * .25, -.03, dw + .5, .26) }
  PZ_fin(L, G); return G })();

// ---------- Mr. Gable: la casa de enfrente (lado este, puerta en z ≈ 14,9). Sus botas secándose en el escalón (recuerdo)
const PZ_GABLE_C = PZ_CASA(6.5, 14.87);
const PZ_GABLE_M = PZ_GABLE_C ? PZ_PUERTA_M(PZ_GABLE_C) : TM(6.5, -.06, 14.87, 0, -Math.PI / 2, 0);
const PZ_BOTAS_G = (() => { const G = new THREE.Group(), L = lote(); PZ_par(L, TM(.3, .1, .33, 0, .7, 0), "bota", "c3", "k2", .36, rng(8860), 1.2); PZ_fin(L, G);
  G.matrixAutoUpdate = false; G.matrix.copy(PZ_GABLE_M); G.visible = false; scene.add(G); return G })();

// ================= 2. NUESTRA CASA: el PORCHE (frente a la puerta oeste) y el farolito
const PZ_FAM = CASA_FAM_B, PZ_FA = (...a) => PZ_FAM.at(...a), PZ_FY = .27;   // local: x a lo largo de la calle (+x = norte), +z hacia la calle, y desde y0
const PZ_PORCHE = { x0: -6.5, x1: -4.75, z0: 11.0, z1: 14.9, y: .3, zE: [12.1, 13.6] };   // mundo; piso a y = .3; escalones (2) en z 12,1–13,6
const PZ_PORCHE_G = (() => { const G = new THREE.Group(), L = lote(), r = rng(8870), P = PZ_PORCHE, x0 = P.x0 + .02, D = P.x1 - x0, cz = (P.z0 + P.z1) / 2, W = P.z1 - P.z0, y = P.y; scene.add(G);
  PZ_corte(new THREE.Matrix4(), [P.x0 + .04, P.x1 + .7], [-.3, 2.6], [P.z0 - .1, P.z1 + .1]);
  const nt = 12; for (let k = 0; k < nt; k++) { const xx = x0 + (k + .5) * D / nt; L.add(k % 3 ? "tabla" : "madera", uvMuro(new THREE.BoxGeometry(D / nt - .012, .045, W), 1.3, r(), r()), TM(xx, y - .0225, cz)) }
  L.add("viga", new THREE.BoxGeometry(D, .16, W - .1), TM(x0 + D / 2, y - .125, cz));
  for (const z of [P.z0 + .03, P.z1 - .03]) L.add("maderaO", new THREE.BoxGeometry(D, y - .02, .05), TM(x0 + D / 2, (y - .02) / 2, z));
  for (const [za, zb] of [[P.z0, P.zE[0]], [P.zE[1], P.z1]]) { L.add("maderaO", new THREE.BoxGeometry(.05, y - .02, zb - za), TM(P.x1 - .025, (y - .02) / 2, (za + zb) / 2)); for (let z = za + .08; z < zb - .05; z += .12) L.add("viga", new THREE.BoxGeometry(.02, y - .06, .05), TM(P.x1 + .002, (y - .02) / 2, z)) }
  const ze = (P.zE[0] + P.zE[1]) / 2, we = P.zE[1] - P.zE[0];
  L.add("tabla", uvMuro(new THREE.BoxGeometry(.32, .045, we), 1.3), TM(P.x1 + .16, .2 - .0225, ze)); L.add("maderaO", new THREE.BoxGeometry(.3, .155, we - .04), TM(P.x1 + .15, .2 - .045 - .078, ze));
  L.add("tabla", uvMuro(new THREE.BoxGeometry(.32, .045, we), 1.3), TM(P.x1 + .48, .1 - .0225, ze)); L.add("maderaO", new THREE.BoxGeometry(.3, .055, we - .04), TM(P.x1 + .47, .1 - .045 - .028, ze));
  for (const s of [-1, 1]) L.add("viga", new THREE.BoxGeometry(.66, .3, .05), TM(P.x1 + .3, .15, ze + s * (we / 2 + .02)));
  const hb = .92, poste = (x, z) => { L.add("crema", RB1(.1, hb + .12, .1, .015), TM(x, y + (hb + .12) / 2, z)); L.add("crema", RB1(.14, .05, .14, .015), TM(x, y + hb + .14, z)) };
  const tramo = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], Ln = Math.hypot(dx, dz), ang = Math.atan2(dx, dz), m = TM((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, 0, ang, 0);
    L.add("crema", RB1(.08, .05, Ln, .012), m.clone().multiply(TM(0, y + hb, 0))); L.add("crema", new THREE.BoxGeometry(.05, .04, Ln), m.clone().multiply(TM(0, y + .1, 0)));
    for (let u = .1; u < Ln - .05; u += .13) L.add("crema", new THREE.BoxGeometry(.035, hb - .12, .035), m.clone().multiply(TM(0, y + .1 + (hb - .12) / 2, -Ln / 2 + u))) };
  const xf = P.x1 - .05, xw = P.x0 + .08;
  [[xf, P.z0 + .05], [xf, P.zE[0] - .04], [xf, P.zE[1] + .04], [xf, P.z1 - .05], [xw, P.z0 + .05], [xw, P.z1 - .05]].forEach(([x, z]) => poste(x, z));
  tramo([xf, P.z0 + .05], [xf, P.zE[0] - .04]); tramo([xf, P.zE[1] + .04], [xf, P.z1 - .05]); tramo([xw, P.z0 + .05], [xf, P.z0 + .05]); tramo([xw, P.z1 - .05], [xf, P.z1 - .05]);
  L.add("felpudo", RB1(.55, .025, .95, .01), TM(-6.05, y + .012, 12.85)); L.add("madera", new THREE.BoxGeometry(.32, .06, 1.2), TM(-6.6, .23, 12.85));
  { const lx = -6.42, lz = 13.95, ly = 2.3; L.add("hierro", new THREE.BoxGeometry(.32, .035, .035), TM(lx + .14, ly + .18, lz)); L.add("hierro", new THREE.BoxGeometry(.05, .3, .1), TM(lx - .02, ly + .1, lz));
    L.add("hierro", new THREE.CylinderGeometry(.11, .085, .04, 6), TM(lx + .3, ly - .17, lz)); L.add("luz", new THREE.CylinderGeometry(.1, .075, .26, 6), TM(lx + .3, ly - .03, lz)); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; L.add("hierro", new THREE.BoxGeometry(.015, .28, .015), TM(lx + .3 + Math.cos(a) * .1, ly - .03, lz + Math.sin(a) * .1)) }
    L.add("hierro", new THREE.ConeGeometry(.17, .15, 6), TM(lx + .3, ly + .17, lz)); PZ_velas(G, [{ p: [lx + .3, ly - .12, lz], lamp: 1, halo: .9 }]); LUCES_PUNTOS.push([lx + .75, ly - .2, lz, 3.6, "#ffb468", 9]) }
  PZ_fin(L, G); return G })();
const PZ_porcheW = () => [-5.25, PZ_PORCHE.y, 14.25];
const PZ_puertaW = () => [-6.1, PZ_PORCHE.y, 12.85];

// ---------- adentro de nuestra casa, abajo: el zapatero con los zapatos de la familia detrás de la ventana del frente (se ve desde la calle)
{ const L = lote(), G = new THREE.Group(), r = rng(8875), A = (...a) => PZ_FA(...a), zf = PZ_FAM.fz - PZ_FAM.t - .32; scene.add(G);
  L.add("maderaO", RB1(1.25, .05, .3, .01), A(-2.0, PZ_FY + .05, zf)); for (const yy of [.42, .82]) L.add("maderaO", RB1(1.25, .03, .3, .01), A(-2.0, PZ_FY + yy, zf)); for (const s of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.04, 1.0, .3), A(-2.0 + s * .6, PZ_FY + .5, zf));
  [[.08, ["bota", "c1"], ["zapato", "c3"], ["bota", "c0"]], [.45, ["zapato", "c2"], ["nino", "c7", "k0"], ["zapato", "c4"]], [.85, ["nino", "c9", "k1"], ["zapato", "c11"]]].forEach(([yy, ...pares]) => pares.forEach(([tipo, c, k], i) =>
    PZ_par(L, A(-2.35 + i * .36 + (pares.length < 3 ? .15 : 0), PZ_FY + yy + .015, zf - .02), tipo, c, k || "k0", tipo === "nino" ? .2 : .26, r)));
  PZ_fin(L, G) }

const PZ_W3 = (M, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M).toArray();

// ================= 3a. EL CUARTO DE TOBY Y MIA: el piso de arriba de NUESTRA casa, detrás de la ventana del medio (local x = 0 → z = 14)
// Coordenadas locales de CASA_FAM_B (x a lo largo de la calle, +z hacia la calle, y desde y0). Piso a y = 3,0 (la cornisa del frente marca
// el piso alto en 2,95), techo a 6,25 (3,25 m). La ventana real del frente: y 3,75–4,85, ancho 0,92, cara en z = 4,1.
const PZ_CU = { x0: -3.15, x1: 3.15, z0: -3.65, z1: 3.65, y0: 3.0, y1: 6.25, vx: 0, vy0: 3.75, vy1: 4.85, van: .92, camas: [-1.55, 1.55], zc: -2.7 };
PZ_corte(PZ_FAM.M, [-3.52, 3.52], [2.9, 6.38], [-4.02, 4.02]);                                   // el volumen del piso de arriba
PZ_corte(PZ_FAM.M, [PZ_CU.vx - PZ_CU.van / 2, PZ_CU.vx + PZ_CU.van / 2], [PZ_CU.vy0, PZ_CU.vy1], [3.5, 4.215]);   // el túnel de la ventana
const PZ_T_DIBUJO = s => tex(128, 160, (g, w, h) => { g.fillStyle = "#f6f0e2"; g.fillRect(0, 0, w, h); g.lineWidth = 4; g.lineCap = "round";
  g.strokeStyle = "#e8b020"; g.beginPath(); g.arc(28, 30, 14, 0, 6.283); g.stroke(); g.strokeStyle = "#3a7a3a"; g.beginPath(); g.moveTo(0, 130); g.lineTo(w, 125); g.stroke();
  g.strokeStyle = s ? "#c03030" : "#2a5aa0"; g.strokeRect(58, 80, 46, 44); g.beginPath(); g.moveTo(52, 82); g.lineTo(81, 54); g.lineTo(110, 82); g.stroke();
  for (let k = 0; k < 2; k++) { const x = 20 + k * 22; g.strokeStyle = k ? "#e07a2a" : "#5a8ad0"; g.beginPath(); g.arc(x, 92, 7, 0, 6.283); g.moveTo(x, 99); g.lineTo(x, 116); g.moveTo(x - 8, 106); g.lineTo(x + 8, 106); g.moveTo(x, 116); g.lineTo(x - 6, 128); g.moveTo(x, 116); g.lineTo(x + 6, 128); g.stroke() } });
PZ_M.dibujo0 = new THREE.MeshStandardMaterial({ map: PZ_T_DIBUJO(0), roughness: .95 }); PZ_M.dibujo1 = new THREE.MeshStandardMaterial({ map: PZ_T_DIBUJO(1), roughness: .95 });
const PZ_CUARTO = (() => { const G = new THREE.Group(), L = lote(), A = PZ_FA, B = PZ_CU, W = B.x1 - B.x0, D = B.z1 - B.z0, H = B.y1 - B.y0, y0 = B.y0; scene.add(G);
  // piso (con vigas por debajo: es el techo del cuarto de abajo), paredes empapeladas con zócalo de madera, techo de tablas con vigas
  L.add("piso", uvMuro(new THREE.BoxGeometry(6.4, .14, 7.4), 1.6), A(0, 2.93, 0)); for (let k = 0; k < 6; k++) L.add("viga", new THREE.BoxGeometry(6.3, .16, .16), A(0, 2.78, -3.1 + k * 1.24));
  L.add("papelC", uvMuro(new THREE.BoxGeometry(W, H, .06), 1.6), A(0, y0 + H / 2, B.z0 - .03));
  for (const s of [-1, 1]) L.add("papelC", uvMuro(new THREE.BoxGeometry(.06, H, D), 1.6), A(s * (B.x1 + .03), y0 + H / 2, 0));
  muroHuecos(L, "papelC", A(0, y0, B.z1 + .03), W + .12, H, .06, [[B.vx - B.van / 2, B.vx + B.van / 2, B.vy0 - y0, B.vy1 - y0]], 1.6);
  const zoc = .72; L.add("madera", uvMuro(new THREE.BoxGeometry(W, zoc, .03), 1.4), A(0, y0 + zoc / 2, B.z0 + .015)); for (const s of [-1, 1]) L.add("madera", uvMuro(new THREE.BoxGeometry(.03, zoc, D), 1.4), A(s * (B.x1 - .015), y0 + zoc / 2, 0));
  L.add("madera", uvMuro(new THREE.BoxGeometry(W, zoc, .03), 1.4), A(0, y0 + zoc / 2, B.z1 - .015));
  L.add("maderaO", new THREE.BoxGeometry(W, .05, .05), A(0, y0 + zoc, B.z0 + .03)); for (const s of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.05, .05, D), A(s * (B.x1 - .03), y0 + zoc, 0));
  L.add("tabla", uvMuro(new THREE.BoxGeometry(W + .1, .08, D + .1), 1.6), A(0, B.y1 + .04, 0)); for (let k = 0; k < 5; k++) L.add("viga", new THREE.BoxGeometry(W, .18, .16), A(0, B.y1 - .09, B.z0 + .9 + k * 1.45));
  // la ventana por dentro: derrame de madera hasta el muro de verdad, alféizar, vidrio con cruz y cortinas
  { const { vx, van, vy0, vy1 } = B, vh = vy1 - vy0, vc = (vy0 + vy1) / 2, zr = (B.z1 + 4.06) / 2, dr = 4.06 - B.z1;
    for (const s of [-1, 1]) L.add("crema", new THREE.BoxGeometry(.05, vh + .1, dr + .02), A(vx + s * (van / 2 + .025), vc, zr)); L.add("crema", new THREE.BoxGeometry(van + .1, .05, dr + .02), A(vx, vy1 + .025, zr));
    L.add("crema", RB1(van + .3, .05, dr + .2, .01), A(vx, vy0 - .025, zr - .09)); L.add("vidrio", new THREE.PlaneGeometry(van, vh), A(vx, vc, 4.0));
    L.add("crema", new THREE.BoxGeometry(.04, vh, .04), A(vx, vc, 4.0)); L.add("crema", new THREE.BoxGeometry(van, .04, .04), A(vx, vc + .08, 4.0));
    for (const s of [-1, 1]) { L.add("cortinaA", RB1(.36, vh + .45, .05, .02), A(vx + s * (van / 2 + .22), vc + .12, B.z1 - .07)); for (let k = 0; k < 3; k++) L.add("cortinaA", new THREE.CylinderGeometry(.03, .03, vh + .44, 6), A(vx + s * (van / 2 + .1 + k * .12), vc + .12, B.z1 - .1)) }
    L.add("laton", new THREE.CylinderGeometry(.014, .014, van + 1.0, 8), A(vx, vy1 + .38, B.z1 - .09, 0, 0, Math.PI / 2)) }
  // las dos camitas (cabecera contra la pared de atrás): Toby (0, acolchado azul) y Mia (1, el de retazos)
  B.camas.forEach((cx, i) => { const zc = B.zc, an = .95, la = 1.75, M = A(cx, y0, zc);
    L.add("maderaC", new THREE.BoxGeometry(an + .06, .22, la + .06), M.clone().multiply(TM(0, .3, 0))); L.add("maderaC", RB1(an + .12, 1.0, .07, .02), M.clone().multiply(TM(0, .5, -la / 2 - .02))); L.add("maderaC", RB1(an + .12, .55, .07, .02), M.clone().multiply(TM(0, .275, la / 2 + .02)));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.07, .22, .07), M.clone().multiply(TM(sx * (an / 2 - .03), .11, sz * (la / 2 - .03))));
    L.add("maderaO", new THREE.BoxGeometry(an * .7, .05, .03), M.clone().multiply(TM(0, .85, -la / 2 + .02)));
    L.add("tela", RB1(an, .16, la, .05), M.clone().multiply(TM(0, .49, 0))); L.add(i ? "acolchado" : "colchaA", RB1(an + .06, .07, la * .7, .03), M.clone().multiply(TM(0, .585, la * .14, -.015, 0, 0)));
    L.add("tela", RB1(an + .07, .025, .22, .01), M.clone().multiply(TM(0, .615, -la * .2 + .06)));
    if (i === 1) L.add("papelito", RB1(.62, .13, .34, .06), M.clone().multiply(TM(0, .63, -la / 2 + .27, .12, 0, 0))) });
  // mesa de luz con lámpara (entre las camas), baúl de juguetes, ropero, silla junto a la ventana, la puerta a la escalera, alfombra, dibujos
  L.add("madera", RB1(.5, .55, .4, .02), A(0, y0 + .275, B.z0 + .25)); L.add("maderaO", RB1(.54, .04, .44, .01), A(0, y0 + .57, B.z0 + .25));
  L.add("laton", new THREE.CylinderGeometry(.07, .09, .04, 12), A(0, y0 + .61, B.z0 + .25)); L.add("luz", new THREE.CylinderGeometry(.045, .055, .16, 10), A(0, y0 + .71, B.z0 + .25)); L.add("crema", new THREE.CylinderGeometry(.08, .16, .16, 14, 1, true), A(0, y0 + .86, B.z0 + .25));
  L.add("rojo", RB1(.8, .45, .42, .03), A(B.camas[1], y0 + .225, B.zc + 1.2)); L.add("laton", new THREE.BoxGeometry(.82, .03, .44), A(B.camas[1], y0 + .38, B.zc + 1.2));
  L.add("verde", RB1(.55, 1.95, 1.1, .02), A(B.x1 - .3, y0 + .975, 1.7)); L.add("maderaO", new THREE.BoxGeometry(.01, 1.7, .02), A(B.x1 - .575, y0 + 1.0, 1.7)); for (const s of [-1, 1]) L.add("laton", new THREE.SphereGeometry(.025, 8, 6), A(B.x1 - .58, y0 + 1.0, 1.7 + s * .08));
  { const cx = -1.7, cz = 2.85; L.add("maderaC", RB1(.42, .04, .42, .01), A(cx, y0 + .45, cz)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.035, .45, .035), A(cx + sx * .17, y0 + .225, cz + sz * .17)); L.add("maderaC", RB1(.42, .5, .04, .01), A(cx, y0 + .72, cz - .19)) }
  { const pz = 1.0; L.add("oscuro", new THREE.PlaneGeometry(.86, 2.02), A(B.x0 + .065, y0 + 1.01, pz, 0, Math.PI / 2, 0)); L.add("maderaO", RB1(.04, 2.0, .84, .01), A(B.x0 + .09, y0 + 1.0, pz)); for (const s of [-1, 1]) L.add("crema", new THREE.BoxGeometry(.06, 2.1, .08), A(B.x0 + .06, y0 + 1.05, pz + s * .46)); L.add("crema", new THREE.BoxGeometry(.06, .08, 1.0), A(B.x0 + .06, y0 + 2.1, pz)); L.add("laton", new THREE.SphereGeometry(.03, 8, 6), A(B.x0 + .13, y0 + 1.0, pz + .32)) }
  L.add("alfombra", new THREE.BoxGeometry(2.2, .012, 1.7), A(0, y0 + .006, -.6));
  L.add("dibujo0", new THREE.PlaneGeometry(.3, .38), A(-1.2, y0 + 1.55, B.z0 + .005, 0, 0, .05)); L.add("dibujo1", new THREE.PlaneGeometry(.3, .38), A(1.3, y0 + 1.5, B.z0 + .005, 0, 0, -.06));
  L.add("dibujo1", new THREE.PlaneGeometry(.3, .38), A(B.x1 - .005, y0 + 1.6, -1.2, 0, -Math.PI / 2, .04));
  // apliques de pared a los costados (brazo de bronce y tubo de vidrio con llama)
  const apl = []; for (const s of [-1, 1]) { const ax = s * (B.x1 - .12), az = -.4, ay = y0 + 2.05; L.add("laton", new THREE.BoxGeometry(.2, .03, .03), A(ax, ay - .08, az)); L.add("laton", new THREE.CylinderGeometry(.05, .04, .03, 10), A(ax - s * .02, ay - .1, az)); L.add("luz", new THREE.CylinderGeometry(.035, .045, .14, 10), A(ax - s * .02, ay, az)); apl.push(PZ_W3(PZ_FAM.M, ax - s * .02, ay - .06, az)) }
  const W3a = (x, y, z) => PZ_W3(PZ_FAM.M, x, y, z);
  PZ_velas(G, [{ p: W3a(0, y0 + .68, B.z0 + .25), lamp: 1, halo: .5 }, ...apl.map(p => ({ p, lamp: 1, halo: .55 })), { p: W3a(B.vx + .3, B.vy0 + .005, B.z1 + .2), h: .12 }]);
  PZ_luces("cuarto", [[...W3a(0, y0 + 1.05, B.z0 + .5), 2.6, "#ffb468", 7], [...W3a(B.x1 - .45, y0 + 1.9, -.4), 2.8, "#ffbe78", 8], [...W3a(B.x0 + .45, y0 + 1.9, -.4), 2.8, "#ffbe78", 8], [...W3a(0, y0 + 2.6, 1.5), 1.6, "#ffcf98", 7]]);
  PZ_fin(L, G); G.visible = false; return G })();
// la almohada de Toby con sus zapatillas debajo (se levanta con PZ.almohada(u))
const PZ_ALMOHADA = (() => { const G = new THREE.Group(), L = lote(), B = PZ_CU, cx = B.camas[0], zl = B.zc - 1.75 / 2 + .27, yt = B.y0 + .57;
  PZ_par(L, PZ_FA(cx + .2, yt, zl + .02, 0, Math.PI / 2 + .12, 0), "nino", "c7", "k0", .21, rng(8885), .75); PZ_fin(L, G);
  const P = new THREE.Group(), LP = lote(); LP.add("papelito", RB1(.62, .14, .36, .06), TM(0, .07, .18)); PZ_fin(LP, P); P.matrixAutoUpdate = false; G.add(P); G.userData.P = P;
  G.userData.base = PZ_FA(cx - .03, yt + .045, zl - .18); P.matrix.copy(G.userData.base); PZ_CUARTO.add(G); return G })();
function PZ_almohada(u = 0) { const P = PZ_ALMOHADA.userData.P, e = PZ_e(Math.min(1, Math.max(0, u))); P.matrix.copy(PZ_ALMOHADA.userData.base).multiply(TM(0, .02 + .25 * e, .05 * e, -1.25 * e, .2 * e, 0)); P.matrixWorldNeedsUpdate = true }
PZ_almohada(0);
function PZ_cuarto(on = true) { PZ_reg(); PZ_CUARTO.visible = !!on; PZ_luzSet("cuarto", on); return PZ_CUARTO }
const PZ_cuW = (x, y, z) => PZ_W3(PZ_FAM.M, x, y, z);

// ================= 3c. EL TALLER DE TUCK: el FRENTE es el taller del sastre de la calle (TALLER_B), vestido de zapatero
const PZ_TB = TALLER_B, PZ_TA = (...a) => PZ_TB.at(...a);
{ const i0 = PZ_CUT.uPzN.value; PZ_corte(PZ_TB.M, [-3.55, -.7], [.3, 2.2], [2.6, 3.75]); PZ_corte(PZ_TB.M, [-4.12, -3.5], [.3, 2.55], [-3.75, 1.95]);   // maniquíes · perchero
  const caja = new THREE.Box3(), c = new THREE.Vector3(), v = new THREE.Vector3(), adentro = p => { for (let i = i0; i < i0 + 2; i++) { v.copy(p).applyMatrix4(PZ_CUT.uPzB.value[i]); if (Math.abs(v.x) < .5 && Math.abs(v.y) < .5 && Math.abs(v.z) < .5) return true } return false };
  scene.children.forEach(o => { if (!o.isGroup || !o.visible) return; caja.setFromObject(o); if (caja.isEmpty() || caja.getSize(v).length() > 3) return; caja.getCenter(c); if (adentro(c)) o.visible = false }) }   // los abrigos sueltos
const PZ_T_VIDRIERA = tex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; const f = (t, y, s, sp) => { g.font = "900 " + s + "px Georgia, serif"; if (g.letterSpacing !== undefined) g.letterSpacing = sp + "px";
    g.lineWidth = s * .16; g.strokeStyle = "rgba(30,16,6,.95)"; g.strokeText(t, w / 2, y); const gr = g.createLinearGradient(0, y - s / 2, 0, y + s / 2); gr.addColorStop(0, "#fff0b8"); gr.addColorStop(.5, "#e8b040"); gr.addColorStop(1, "#a8701c"); g.fillStyle = gr; g.fillText(t, w / 2, y) };
  f("TUCK", 92, 132, 18); f("— COBBLER —", 200, 62, 8) });
const PZ_T_CARTEL = tex(256, 192, (g, w, h) => { const r = rng(8895); g.fillStyle = "#2a3a2e"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c8a050"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = "#e8c070"; g.strokeStyle = "#1a120a"; g.lineWidth = 5; g.beginPath(); g.moveTo(70, 40); g.lineTo(118, 40); g.lineTo(118, 112); g.quadraticCurveTo(190, 112, 196, 140); g.lineTo(196, 152); g.lineTo(62, 152); g.lineTo(62, 130); g.quadraticCurveTo(70, 110, 70, 90); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#1a120a"; g.fillRect(62, 146, 134, 8); for (let k = 0; k < 300; k++) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(r() * w, r() * h, 3, 3) } });
if (PB_M.cartelSastre) { PB_M.cartelSastre.map = PZ_T_CARTEL; PB_M.cartelSastre.needsUpdate = true }
const PZ_TALLER = (() => { const G = new THREE.Group(), L = lote(), r = rng(8900), A = PZ_TA, FY = PZ_FY; scene.add(G);
  const TIPOS = [["zapato", .27], ["bota", .29], ["zapato", .26], ["nino", .2], ["bota", .3]], cuero = () => "c" + [0, 1, 2, 3, 4, 5, 8, 10, 11, 9][r() * 10 | 0], cord = () => "k" + (r() < .7 ? 0 : 2);
  // los estantes de la pared izquierda (donde estaba el perchero): seis tablas llenas de pares, punta hacia el cuarto
  { const x = -3.93, z0 = -2.35, z1 = 1.9, n = 6; L.add("maderaO", new THREE.BoxGeometry(.03, 2.6, z1 - z0), A(-4.11, FY + 1.3, (z0 + z1) / 2));
    for (const z of [z0, (z0 + z1) / 2, z1]) L.add("maderaO", new THREE.BoxGeometry(.36, 2.6, .05), A(x, FY + 1.3, z));
    for (let k = 0; k < n; k++) { const y = FY + .12 + k * .43; L.add("madera", RB1(.37, .035, z1 - z0, .008), A(x, y, (z0 + z1) / 2));
      for (let z = z0 + .3; z < z1 - .2; z += .44 + r() * .06) { if (Math.abs(z - (z0 + z1) / 2) < .2) continue; const [tipo, la] = TIPOS[(k < 2 ? r() * 2 : r() * 5) | 0]; PZ_par(L, A(x + .02, y + .018, z, 0, Math.PI / 2, 0), tipo, cuero(), cord(), Math.min(la, .3), r) } } }
  // la vitrina (donde estaban los maniquíes): tres gradas con zapatos de punta a la calle
  { const xa = -3.35, xb = -.95; [[3.5, .55], [3.2, .85], [2.9, 1.15]].forEach(([z, y], k) => { L.add(k % 2 ? "verde" : "maderaO", uvMuro(new THREE.BoxGeometry(xb - xa, y, .3), 1.4), A((xa + xb) / 2, FY + y / 2, z));
      L.add("madera", RB1(xb - xa + .04, .03, .32, .008), A((xa + xb) / 2, FY + y + .015, z)); for (let xx = xa + .3; xx < xb - .2; xx += .48) { const [tipo, la] = TIPOS[r() * 5 | 0]; PZ_par(L, A(xx, FY + y + .03, z, 0, (r() - .5) * .3, 0), tipo, cuero(), cord(), Math.min(la, .29), r) } }) }
  // la puerta al FONDO (pared de atrás, a la izquierda), con cortina corrida a medias
  { const px = -3.22, pz = -4.11; L.add("oscuro", new THREE.PlaneGeometry(.95, 2.1), A(px, FY + 1.05, pz)); for (const s of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.1, 2.2, .1), A(px + s * .52, FY + 1.1, pz + .02)); L.add("maderaO", new THREE.BoxGeometry(1.14, .12, .1), A(px, FY + 2.2, pz + .02));
    L.add("telaR", RB1(.55, 2.0, .04, .02), A(px - .22, FY + 1.06, pz + .1)); L.add("hierro", new THREE.CylinderGeometry(.012, .012, 1.1, 6), A(px, FY + 2.1, pz + .12, 0, 0, Math.PI / 2)) }
  // las HORMAS (dos repisas) y el tablero de herramientas, entre la puerta del fondo y la ventanita
  { const x = -2.05, z = -4.09; L.add("maderaO", new THREE.BoxGeometry(1.0, 2.0, .03), A(x, FY + 1.85, z));
    for (const y of [1.15, 1.6]) { L.add("madera", RB1(.98, .03, .2, .008), A(x, FY + y, z + .1)); for (let k = 0; k < 4; k++) PZ_zap(L, A(x - .36 + k * .24, FY + y + .015, z + .11, 0, (r() - .5) * .2, 0, .22, .2, .24), "zapato", "horma", "horma") }
    for (let k = 0; k < 4; k++) { const hx = x - .36 + k * .24, hy = FY + 2.45; L.add("maderaO", new THREE.CylinderGeometry(.013, .016, .26, 6), A(hx, hy - .12, z + .04)); L.add("acero", new THREE.BoxGeometry(.13, .035, .035), A(hx, hy + .02, z + .04)) }
    for (let k = 0; k < 5; k++) { const hx = x - .4 + k * .2, hy = FY + 2.2; L.add("maderaC", new THREE.SphereGeometry(.025, 8, 6), A(hx, hy + .05, z + .04, 0, 0, 0, 1, 1.3, 1)); L.add("acero", new THREE.CylinderGeometry(.004, .002, .14, 5), A(hx, hy - .04, z + .04)) }
    L.add("acero", new THREE.CircleGeometry(.08, 14, 0, Math.PI), A(x + .3, FY + 2.72, z + .04)); L.add("maderaC", new THREE.CylinderGeometry(.015, .015, .12, 6), A(x + .3, FY + 2.84, z + .04)) }
  // los CUEROS colgados de una vara (sogas al techo)
  { const z = -3.05, y = FY + 2.75; L.add("maderaO", new THREE.CylinderGeometry(.03, .03, 2.1, 8), A(-2.35, y, z, 0, 0, Math.PI / 2)); for (const x of [-3.3, -1.4]) L.add("felpudo", new THREE.CylinderGeometry(.008, .008, PZ_TB.H - .1 - y, 4), A(x, (PZ_TB.H - .1 + y) / 2, z));
    [[-2.95, .1], [-2.3, -.12], [-1.7, .15]].forEach(([x, a]) => L.add("cueroH", new THREE.PlaneGeometry(.8, 1.35), A(x, y - .66, z + .03, 0, a, 0))) }
  // el banco (la mesa de corte del sastre) con lo del zapatero: un zapato a medio hacer en su horma, martillo, leznas, chaira, cola, recortes
  { const mx = .2, mz = -.6, top = FY + .92 + .016; PZ_zap(L, A(mx - 1.0, top + .1, mz + .1, 0, .6, 0, .28, .28, .28), "zapato", "c3", "k0"); L.add("hierro", new THREE.CylinderGeometry(.02, .03, .1, 8), A(mx - 1.0, top + .05, mz + .1));
    L.add("maderaC", new THREE.CylinderGeometry(.015, .015, .28, 8), A(mx - .55, top + .016, mz + .35, 0, .4, Math.PI / 2)); L.add("acero", new THREE.BoxGeometry(.04, .04, .12), A(mx - .42, top + .02, mz + .29, 0, .4, 0));
    for (let k = 0; k < 3; k++) { L.add("maderaC", new THREE.SphereGeometry(.022, 8, 6), A(mx + .55 + k * .07, top + .022, mz + .3, 0, 0, 0, 1.4, 1, 1)); L.add("acero", new THREE.CylinderGeometry(.003, .002, .12, 5), A(mx + .55 + k * .07, top + .01, mz + .37, Math.PI / 2, 0, 0)) }
    L.add("rojo", new THREE.CylinderGeometry(.05, .045, .09, 12), A(mx + 1.1, top + .045, mz + .2)); L.add("mostaza", new THREE.CylinderGeometry(.045, .045, .01, 12), A(mx + 1.1, top + .092, mz + .2));
    for (let k = 0; k < 4; k++) L.add("cueroH", new THREE.PlaneGeometry(.3 + r() * .2, .25 + r() * .15), A(mx + .3 + (r() - .5) * .9, top + .004 + k * .002, mz - .3 + (r() - .5) * .3, -Math.PI / 2, 0, r() * 3)) }
  // un montón de botas en el piso junto a los estantes y pares debajo del banco
  for (let k = 0; k < 4; k++) PZ_par(L, A(-3.3 + (k % 2) * .2, FY, -2.95 + k * .35, 0, 1.3 + (r() - .5) * .6, 0), k % 2 ? "bota" : "zapato", cuero(), cord(), .29, r);
  for (let k = 0; k < 3; k++) PZ_par(L, A(1.3 + k * .4, FY, -.6 + (r() - .5) * .3, 0, 1.4 + (r() - .5) * .4, 0), "zapato", cuero(), cord(), .27, r);
  // lámpara colgada sobre los estantes (de aceite, como la del sastre)
  { const lx = -2.4, lz = .2, ly = FY + 2.5; L.add("felpudo", new THREE.CylinderGeometry(.008, .008, PZ_TB.H - .1 - ly - .4, 4), A(lx, (PZ_TB.H - .1 + ly + .4) / 2, lz)); L.add("hierro", new THREE.ConeGeometry(.36, .18, 16, 1, true), A(lx, ly + .34, lz)); L.add("laton", new THREE.SphereGeometry(.08, 10, 8), A(lx, ly + .06, lz)); L.add("luz", new THREE.CylinderGeometry(.04, .05, .16, 10), A(lx, ly + .2, lz));
    PZ_velas(G, [{ p: PZ_W3(PZ_TB.M, lx, ly + .14, lz), lamp: 1, halo: .7 }]); LUCES_PUNTOS.push([...PZ_W3(PZ_TB.M, lx, ly, lz), 3.4, "#ffc070", 9]) }
  // las letras en la vidriera (de adentro; se leen desde la calle)
  { const [x0, x1, y0, y1] = PZ_TB.VID; const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - .2, (x1 - x0 - .2) / 4), new THREE.MeshStandardMaterial({ map: PZ_T_VIDRIERA, transparent: true, alphaTest: .05, side: THREE.DoubleSide, roughness: .4, metalness: .3, emissive: "#ffcf70", emissiveMap: PZ_T_VIDRIERA, emissiveIntensity: .25 }));
    m.matrixAutoUpdate = false; m.matrix.copy(A((x0 + x1) / 2, y0 + (y1 - y0) * .72, PZ_TB.fz - .17)); G.add(m) }
  PZ_fin(L, G); return G })();

// ================= SETS APARTE (x ≈ −620): cuartos cerrados con piso, paredes y techo propios. La luna se muda al set (PZ_SOL)
const PZ_SETS = { escalera: [-620, 0], fondo: [-620, 40], gable: [-620, 80] };
// PZ_caja(L, x0, x1, z0, z1, alto, pared, o): piso de tablas, cuatro paredes (con su zócalo), techo de tablas con vigas
function PZ_caja(L, x0, x1, z0, z1, H, pared, o = {}) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0, t = .2;
  L.add(o.piso || "piso", uvMuro(new THREE.BoxGeometry(W + .4, .2, D + .4), 1.6), TM(cx, -.1, cz));
  for (const [x, z, w, d] of [[cx, z0 - t / 2, W + .4, t], [cx, z1 + t / 2, W + .4, t], [x0 - t / 2, cz, t, D], [x1 + t / 2, cz, t, D]]) L.add(pared, uvMuro(new THREE.BoxGeometry(w, H + .2, d), o.escala || 1.6), TM(x, H / 2, z));
  if (o.zoc !== false) { const zh = o.zoc || .8; for (const [x, z, w, d] of [[cx, z0 + .015, W, .03], [cx, z1 - .015, W, .03], [x0 + .015, cz, .03, D], [x1 - .015, cz, .03, D]]) L.add("madera", uvMuro(new THREE.BoxGeometry(w, zh, d), 1.4), TM(x, zh / 2, z)) }
  L.add(o.techo || "tabla", uvMuro(new THREE.BoxGeometry(W + .4, .2, D + .4), 1.6), TM(cx, H + .1, cz));
  if (o.vigas !== false) for (let x = x0 + .7; x < x1 - .3; x += 1.4) L.add("viga", new THREE.BoxGeometry(.18, .2, D), TM(x, H - .1, cz)) }
const PZ_lamparaColgada = (L, x, y, z, techo) => { L.add("hierro", new THREE.CylinderGeometry(.008, .008, techo - y - .3, 4), TM(x, (techo + y + .3) / 2, z)); L.add("hierro", new THREE.ConeGeometry(.34, .18, 16, 1, true), TM(x, y + .3, z)); L.add("laton", new THREE.SphereGeometry(.07, 10, 8), TM(x, y + .02, z)); L.add("luz", new THREE.CylinderGeometry(.04, .05, .16, 10), TM(x, y + .16, z)); return { p: [x, y + .1, z], lamp: 1, halo: .7 } };
const PZ_aplique = (L, x, y, z, ry) => { const M = TM(x, y, z, 0, ry, 0); L.add("laton", new THREE.BoxGeometry(.03, .03, .2), M.clone().multiply(TM(0, -.08, .1))); L.add("laton", new THREE.CylinderGeometry(.05, .04, .03, 10), M.clone().multiply(TM(0, -.1, .2))); L.add("luz", new THREE.CylinderGeometry(.035, .045, .14, 10), M.clone().multiply(TM(0, 0, .2))); return { p: PZ_W3(M, 0, -.06, .2), lamp: 1, halo: .55 } };

// ---------- 3b. LA ESCALERA DE NUESTRA CASA (hall a doble altura; la escalera sube pegada a la pared oeste hacia el norte; galería arriba)
const PZ_ESC = { x0: -623, x1: -616.5, z0: -3.5, z1: 6.0, H: 6.2, ex0: -623, ex1: -621.9, zPie: 1.4, n: 16, sube: .19, huella: .225 };
PZ_ESC.yArriba = PZ_ESC.n * PZ_ESC.sube; PZ_ESC.zArriba = PZ_ESC.zPie - (PZ_ESC.n - 1) * PZ_ESC.huella;
const PZ_ESCALERA = (() => { const G = new THREE.Group(), L = lote(), r = rng(8910), E = PZ_ESC, ew = E.ex1 - E.ex0, ec = (E.ex0 + E.ex1) / 2; scene.add(G);
  PZ_caja(L, E.x0, E.x1, E.z0, E.z1, E.H, "papelH", { zoc: .95 });
  // los escalones (macizos), con su nariz; la zanca del lado abierto
  for (let k = 0; k < E.n; k++) { const zf = E.zPie - k * E.huella, yt = (k + 1) * E.sube, zb = zf - E.huella;
    L.add("pisoO", uvMuro(new THREE.BoxGeometry(ew, yt, zf - zb), 1.4), TM(ec, yt / 2, (zf + zb) / 2)); L.add("maderaC", RB1(ew + .02, .04, E.huella + .04, .01), TM(ec, yt - .02, zf - E.huella / 2 + .02)) }
  L.add("maderaO", new THREE.BoxGeometry(.06, .3, Math.hypot(E.zPie - E.zArriba, E.yArriba)), TM(E.ex1 + .03, E.yArriba / 2 + .02, (E.zPie + E.zArriba) / 2 - .1, Math.atan2(E.yArriba, E.zPie - E.zArriba), 0, 0));
  // la galería de arriba (piso a la altura del último escalón) con baranda, y la puerta (encendida) al cuarto
  const zg = E.zArriba - E.huella; L.add("pisoO", uvMuro(new THREE.BoxGeometry(E.x1 - E.x0, .25, zg - E.z0), 1.4), TM((E.x0 + E.x1) / 2, E.yArriba - .125, (zg + E.z0) / 2));
  L.add("maderaO", new THREE.BoxGeometry(E.x1 - E.ex1, .3, .08), TM((E.ex1 + E.x1) / 2, E.yArriba - .15, zg));
  { const y = E.yArriba, hb = .95; L.add("maderaC", RB1(E.x1 - E.ex1, .06, .08, .01), TM((E.ex1 + E.x1) / 2, y + hb, zg - .05)); for (let x = E.ex1 + .1; x < E.x1 - .05; x += .14) L.add("crema", new THREE.BoxGeometry(.035, hb, .035), TM(x, y + hb / 2, zg - .05)) }
  { const px = -620.2, y = E.yArriba; L.add("luz", new THREE.PlaneGeometry(.9, 2.05), TM(px, y + 1.03, E.z0 + .02)); for (const s of [-1, 1]) L.add("crema", new THREE.BoxGeometry(.1, 2.2, .1), TM(px + s * .5, y + 1.1, E.z0 + .05)); L.add("crema", new THREE.BoxGeometry(1.1, .1, .1), TM(px, y + 2.2, E.z0 + .05));
    L.add("maderaO", RB1(.06, 2.0, .86, .01), TM(px - .42, y + 1.0, E.z0 + .45, 0, -1.2, 0)) }
  // pasamanos y balaustres del lado abierto, y el poste del pie (donde mamá clava las tablas)
  { const hb = .9, n = E.n; for (let k = 1; k < n; k += 1) { const z = E.zPie - k * E.huella + E.huella / 2, yb = k * E.sube; L.add("crema", new THREE.BoxGeometry(.035, hb, .035), TM(E.ex1 - .05, yb + hb / 2, z)) }
    const a = [E.ex1 - .05, E.sube + hb + .05, E.zPie + .05], b = [E.ex1 - .05, E.yArriba + hb, E.zArriba - .1], [g, m] = cilEntre(a, b, .035, 8); L.add("maderaC", g, m);
    L.add("maderaC", RB1(.14, 2.0, .14, .02), TM(E.ex1 - .05, 1.0, E.zPie + .07)); L.add("maderaC", new THREE.SphereGeometry(.09, 12, 8), TM(E.ex1 - .05, 2.07, E.zPie + .07)); L.add("maderaO", new THREE.BoxGeometry(.05, 2.0, .1), TM(E.ex0 + .03, 1.05, E.zPie + .05)) }
  // el hall: puerta de calle (sur), zapatero con los zapatos de todos, perchero con abrigos, mesita con lámpara, cuadro, alfombra, aplique
  { const px = -619.4; L.add("maderaO", RB1(1.0, 2.1, .08, .01), TM(px, 1.05, E.z1 - .04)); for (const s of [-1, 1]) L.add("crema", new THREE.BoxGeometry(.1, 2.25, .1), TM(px + s * .56, 1.12, E.z1 - .05)); L.add("crema", new THREE.BoxGeometry(1.22, .1, .1), TM(px, 2.25, E.z1 - .05)); L.add("laton", new THREE.SphereGeometry(.035, 8, 6), TM(px - .35, 1.0, E.z1 - .1));
    L.add("maderaO", RB1(1.1, .05, .32, .01), TM(-620.9, .06, E.z1 - .2)); L.add("maderaO", RB1(1.1, .04, .32, .01), TM(-620.9, .42, E.z1 - .2)); for (const s of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.04, .46, .32), TM(-620.9 + s * .53, .23, E.z1 - .2));
    [[.08, ["bota", "c1"], ["zapato", "c3"], ["bota", "c11"]], [.44, ["zapato", "c2"], ["nino", "c7"], ["zapato", "c4"]]].forEach(([y, ...P]) => P.forEach(([tipo, c], i) => PZ_par(L, TM(-621.25 + i * .35, y + .02, E.z1 - .2, 0, Math.PI, 0), tipo, c, "k0", tipo === "nino" ? .2 : .26, r)));
    L.add("maderaO", new THREE.BoxGeometry(1.2, .08, .05), TM(-620.9, 1.75, E.z1 - .05)); [["telaR", -621.3], ["azul", -620.9], ["telaV", -620.5]].forEach(([m, x]) => L.add(m, RB1(.42, .95, .14, .05), TM(x, 1.25, E.z1 - .12)));
    L.add("madera", RB1(.9, .05, .4, .01), TM(E.x1 - .22, .8, .6)); for (const s of [-1, 1]) for (const s2 of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.04, .78, .04), TM(E.x1 - .22 + s2 * .15, .39, .6 + s * .4));
    L.add("laton", new THREE.CylinderGeometry(.07, .09, .04, 12), TM(E.x1 - .22, .84, .6)); L.add("luz", new THREE.CylinderGeometry(.045, .055, .16, 10), TM(E.x1 - .22, .94, .6)); L.add("crema", new THREE.CylinderGeometry(.09, .17, .17, 14, 1, true), TM(E.x1 - .22, 1.1, .6));
    L.add("maderaO", new THREE.BoxGeometry(.04, .7, .9), TM(E.x1 - .02, 1.75, .6)); L.add("dibujo0", new THREE.PlaneGeometry(.8, .6), TM(E.x1 - .045, 1.75, .6, 0, -Math.PI / 2, 0));
    L.add("alfombra", new THREE.BoxGeometry(1.5, .012, 2.4), TM(-620.0, .006, 1.6)) }
  const luces = [{ p: [E.x1 - .22, .9, .6], lamp: 1, halo: .5 }, PZ_aplique(L, E.x1 - .02, 2.3, -1.2, -Math.PI / 2), PZ_aplique(L, E.ex0 + .02, 2.6, 2.6, Math.PI / 2), PZ_lamparaColgada(L, -620.6, 3.9, -.6, E.H), PZ_aplique(L, -619.0, E.yArriba + 1.9, E.z0 + .02, 0)];
  PZ_velas(G, luces); PZ_luces("escalera", [[E.x1 - .5, 1.3, .6, 2.6, "#ffb468", 7], [E.x1 - .5, 2.3, -1.2, 2.6, "#ffbe78", 8], [E.ex0 + .5, 2.5, 2.6, 2.6, "#ffbe78", 8], [-620.6, 3.6, -.6, 3.2, "#ffc888", 11], [-620.2, E.yArriba + 1.5, E.z0 + .8, 2.0, "#ffc070", 7]]);
  PZ_fin(L, G); G.visible = false; return G })();
// las tablas que clava mamá: seis (cuatro atravesadas y dos en cruz) entre la pared y el poste del pie, al frente del primer escalón
const PZ_TABLAS = (() => { const G = new THREE.Group(), E = PZ_ESC, x0 = E.ex0, x1 = E.ex1 + .02, xc = (x0 + x1) / 2, Ln = x1 - x0 + .25, z = E.zPie + .17, r = rng(8915); PZ_ESCALERA.add(G);
  const D = [[.45, .03], [.9, -.04], [1.35, .02], [1.15, .7], [1.15, -.7], [1.8, -.02]], out = [];
  D.forEach(([y, a], i) => { const T = new THREE.Group(), L = lote(), largo = Math.abs(a) > .3 ? Ln * 1.12 : Ln, zz = z + .03 + i * .004 + (Math.abs(a) > .3 ? .04 : 0);
    L.add(r() < .5 ? "tabla" : "tablaV", uvMuro(new THREE.BoxGeometry(largo, .16, .03), 1.2), new THREE.Matrix4()); for (const s of [-1, 1]) L.add("hierro", new THREE.CylinderGeometry(.012, .012, .01, 6), TM(s * (largo / 2 - .08), 0, .02, Math.PI / 2, 0, 0));
    PZ_fin(L, T); T.userData.base = TM(xc, y, zz, 0, 0, a); T.matrixAutoUpdate = false; T.matrix.copy(T.userData.base); T.visible = false; G.add(T); out.push(T) });
  return out })();
function PZ_tablas(u = 0) { const N = PZ_TABLAS.length; PZ_TABLAS.forEach((T, i) => { const q = Math.min(1, Math.max(0, u * N - i)); T.visible = q > 0; if (!T.visible) return; const e = PZ_e(PZ_P(q, 0, .45));
  T.matrix.copy(T.userData.base).multiply(TM(0, .12 * (1 - e), .28 * (1 - e), 0, 0, .25 * (1 - e))); T.matrixWorldNeedsUpdate = true }) }
function PZ_escalera(on = true) { PZ_reg(); PZ_ESCALERA.visible = !!on; PZ_luzSet("escalera", on); return PZ_ESCALERA }

// ---------- 3c. EL FONDO DEL TALLER (10 × 7 m, techo 4,2): lugar libre para los dos zapatos gigantes, el banco largo contra la pared norte
const PZ_FON = { x0: -625, x1: -615, z0: 36.5, z1: 43.5, H: 6.5, zapatos: [[-620, 39.7], [-620, 42.2]], banco: [-620, 37.05, .92] };
const PZ_FONDO = (() => { const G = new THREE.Group(), L = lote(), r = rng(8920), F = PZ_FON; scene.add(G);
  PZ_caja(L, F.x0, F.x1, F.z0, F.z1, F.H, "ladrillo", { piso: "pisoO", escala: 2.2 });
  // el banco largo (3,2 m) contra la pared norte, con cajones abiertos, cueros, herramientas, carreteles de hilo grueso y velas
  { const [bx, bz, bh] = F.banco; L.add("madera", RB1(3.2, .08, .8, .015), TM(bx, bh - .04, bz)); L.add("maderaO", new THREE.BoxGeometry(3.0, .14, .7), TM(bx, bh - .15, bz)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.09, bh - .1, .09), TM(bx + sx * 1.5, (bh - .1) / 2, bz + sz * .3));
    L.add("maderaO", new THREE.BoxGeometry(3.0, .05, .6), TM(bx, .25, bz)); for (let k = 0; k < 3; k++) PZ_par(L, TM(bx - 1.0 + k * .9, .275, bz, 0, (r() - .5) * .5, 0), k === 1 ? "bota" : "zapato", "c" + [0, 3, 1][k], "k0", .28, r);
    for (let k = 0; k < 3; k++) L.add("cueroH", new THREE.PlaneGeometry(.5 + r() * .3, .4 + r() * .2), TM(bx - .9 + k * .8, bh + .003 + k * .002, bz + (r() - .5) * .2, -Math.PI / 2, 0, r() * 3));
    L.add("maderaC", new THREE.CylinderGeometry(.018, .018, .3, 8), TM(bx + .4, bh + .02, bz + .15, 0, .5, Math.PI / 2)); L.add("acero", new THREE.BoxGeometry(.05, .05, .14), TM(bx + .56, bh + .025, bz + .07, 0, .5, 0));
    for (let k = 0; k < 4; k++) { L.add("mostaza", new THREE.CylinderGeometry(.05, .05, .1, 12), TM(bx + 1.0 + (k % 2) * .14, bh + .05 + (k > 1 ? .1 : 0), bz - .2)) }
    L.add("acero", new THREE.CircleGeometry(.09, 14, 0, Math.PI), TM(bx - .3, bh + .002, bz + .1, -Math.PI / 2, 0, 0)); L.add("maderaC", new THREE.CylinderGeometry(.016, .016, .14, 6), TM(bx - .3, bh + .016, bz + .01, Math.PI / 2, 0, 0));
    L.add("maderaO", RB1(.45, .45, .45, .02), TM(bx - 2.1, .225, bz + .4)); L.add("madera", RB1(.42, .04, .42, .01), TM(bx + .1, .48, bz + 1.0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.035, .46, .035), TM(bx + .1 + sx * .16, .23, bz + 1.0 + sz * .16)) }
  // tablero de herramientas sobre el banco (pared norte)
  { const z = F.z0 + .03, bx = F.banco[0]; L.add("maderaC", new THREE.BoxGeometry(2.6, 1.0, .03), TM(bx, 1.85, z));
    for (let k = 0; k < 6; k++) { const hx = bx - 1.1 + k * .44; L.add("maderaO", new THREE.CylinderGeometry(.014, .017, .3, 6), TM(hx, 1.75, z + .04)); L.add(k % 2 ? "acero" : "hierro", new THREE.BoxGeometry(k % 3 ? .15 : .04, .04, .04), TM(hx, 1.92, z + .04)) }
    for (let k = 0; k < 8; k++) { const hx = bx - 1.15 + k * .33; L.add("maderaC", new THREE.SphereGeometry(.028, 8, 6), TM(hx, 2.22, z + .04, 0, 0, 0, 1, 1.3, 1)); L.add("acero", new THREE.CylinderGeometry(.005, .002, .16, 5), TM(hx, 2.12, z + .04)) } }
  // cueros colgados en la pared oeste, rollos de cuero en el rincón, estante con hormas en la pared sur
  for (let k = 0; k < 4; k++) L.add("cueroH", new THREE.PlaneGeometry(1.2, 1.5), TM(F.x0 + .05, 2.2 + (k % 2) * .15, F.z0 + 1.2 + k * 1.45, 0, Math.PI / 2, (r() - .5) * .2));
  L.add("maderaO", new THREE.BoxGeometry(.06, .06, 6.2), TM(F.x0 + .08, 3.0, (F.z0 + F.z1) / 2)); for (let k = 0; k < 5; k++) L.add("maderaO", new THREE.BoxGeometry(10, .26, .22), TM(-620, F.H - .14, F.z0 + .8 + k * 1.5));
  for (let k = 0; k < 5; k++) L.add(["c0", "c3", "c1", "c11", "c4"][k], new THREE.CylinderGeometry(.13, .13, 1.1, 14), TM(F.x1 - .3 - (k % 3) * .28, .13 + (k > 2 ? .24 : 0), F.z1 - .9 + (k > 2 ? .1 : 0), 0, 0, Math.PI / 2));
  { const z = F.z1 - .2; for (const y of [1.2, 1.7]) { L.add("madera", RB1(2.4, .04, .3, .01), TM(-617.6, y, z)); for (let k = 0; k < 6; k++) PZ_zap(L, TM(-618.6 + k * .4, y + .02, z, 0, Math.PI + (r() - .5) * .2, 0, .22, .2, .24), "zapato", "horma", "horma") } }
  // la puerta al frente del taller (pared este), cerrada, con una cortina
  { const z = 38.2; L.add("maderaO", RB1(.08, 2.1, 1.0, .01), TM(F.x1 - .04, 1.05, z)); for (const s of [-1, 1]) L.add("maderaO", new THREE.BoxGeometry(.12, 2.25, .12), TM(F.x1 - .06, 1.12, z + s * .56)); L.add("maderaO", new THREE.BoxGeometry(.12, .12, 1.24), TM(F.x1 - .06, 2.25, z)) }
  // luces: tres lámparas colgadas (dos sobre el lugar de los zapatos y una sobre el banco), velas en el banco
  const luces = [PZ_lamparaColgada(L, -621.6, 4.4, 41.0, F.H), PZ_lamparaColgada(L, -618.4, 4.4, 41.0, F.H), PZ_lamparaColgada(L, F.banco[0], 3.9, F.banco[1] + .2, F.H), { p: [F.banco[0] - 1.35, F.banco[2], F.banco[1] - .2], h: .16 }, { p: [F.banco[0] + 1.3, F.banco[2], F.banco[1] + .1], h: .1 }];
  PZ_velas(G, luces); PZ_luces("fondo", [[-621.6, 4.1, 41.0, 3.8, "#ffc078", 13], [-618.4, 4.1, 41.0, 3.8, "#ffc078", 13], [F.banco[0], 3.6, F.banco[1] + .5, 3.0, "#ffb468", 9], [-623.8, 2.4, 38.0, 1.6, "#ffb060", 7]]);
  PZ_fin(L, G); G.visible = false; return G })();
function PZ_taller(on = true) { PZ_reg(); PZ_FONDO.visible = !!on; PZ_luzSet("fondo", on); return PZ_FONDO }

// ---------- 3d. LA ESCALERA DE MR. GABLE (recuerdo sepia): angosta y empinada entre dos paredes, una vela abajo, las botas arriba y su sombra
const PZ_GAB = { x0: -621.2, x1: -618.8, z0: 76.4, z1: 84.0, ew: .95, zPie: 81.5, n: 16, sube: .2, huella: .24 };
PZ_GAB.yArriba = PZ_GAB.n * PZ_GAB.sube; PZ_GAB.zArriba = PZ_GAB.zPie - PZ_GAB.n * PZ_GAB.huella;
const PZ_T_SOMBRA = tex(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, "rgba(8,4,2,.82)"); gr.addColorStop(.7, "rgba(8,4,2,.6)"); gr.addColorStop(1, "rgba(8,4,2,0)"); g.fillStyle = gr;
  for (const x of [38, 80]) { g.beginPath(); g.moveTo(x - 14, h); g.lineTo(x + 26, h); g.lineTo(x + 22, h - 46); g.lineTo(x + 12, h - 60); g.lineTo(x + 14, 0); g.lineTo(x - 12, 0); g.lineTo(x - 13, h - 60); g.closePath(); g.fill() } });
const PZ_GABLE = (() => { const G = new THREE.Group(), L = lote(), r = rng(8930), E = PZ_GAB, ex0 = -620 - E.ew / 2, ex1 = -620 + E.ew / 2; scene.add(G);
  // el hall de abajo (2,4 × 2,5, techo 2,9) y el hueco de la escalera (paredes a los costados de la escalera, techo inclinado)
  L.add("pisoO", uvMuro(new THREE.BoxGeometry(E.x1 - E.x0 + .4, .2, E.z1 - E.z0 + .4), 1.4), TM(-620, -.1, (E.z0 + E.z1) / 2));
  for (const [x, z, w, d, h] of [[-620, E.z1 + .1, E.x1 - E.x0 + .4, .2, 3.1], [E.x0 - .1, (E.zPie + E.z1) / 2, .2, E.z1 - E.zPie, 3.1], [E.x1 + .1, (E.zPie + E.z1) / 2, .2, E.z1 - E.zPie, 3.1],
    [ex0 - .1, (E.z0 + E.zPie) / 2, .2, E.zPie - E.z0, E.yArriba + 3.0], [ex1 + .1, (E.z0 + E.zPie) / 2, .2, E.zPie - E.z0, E.yArriba + 3.0], [-620, E.z0 - .1, E.ew + .4, .2, E.yArriba + 3.0]]) L.add("papelG", uvMuro(new THREE.BoxGeometry(w, h, d), 1.5), TM(x, h / 2, z));
  for (const s of [-1, 1]) L.add("papelG", uvMuro(new THREE.BoxGeometry((E.x1 - E.x0 - E.ew) / 2, 3.1, .2), 1.5), TM(-620 + s * (E.ew / 2 + (E.x1 - E.x0 - E.ew) / 4), 1.55, E.zPie - .1));
  L.add("tablaV", uvMuro(new THREE.BoxGeometry(E.x1 - E.x0, .15, E.z1 - E.zPie), 1.4), TM(-620, 2.97, (E.zPie + E.z1) / 2));
  { const Ln = Math.hypot(E.zPie - E.zArriba, E.yArriba), ang = Math.atan2(E.yArriba, E.zPie - E.zArriba); L.add("tablaV", new THREE.BoxGeometry(E.ew + .2, .12, Ln + .3), TM(-620, 2.9 + E.yArriba / 2 + .06, (E.zPie + E.zArriba) / 2, ang, 0, 0)) }
  L.add("tablaV", new THREE.BoxGeometry(E.ew + .2, .12, E.zArriba - E.z0 + .1), TM(-620, E.yArriba + 2.95, (E.zArriba + E.z0) / 2));
  // los escalones gastados, con un camino de alfombra raída
  for (let k = 0; k < E.n; k++) { const zf = E.zPie - k * E.huella, yt = (k + 1) * E.sube; L.add("maderaO", uvMuro(new THREE.BoxGeometry(E.ew, yt, E.huella), 1.4), TM(-620, yt / 2, zf - E.huella / 2)); L.add("tablaV", RB1(E.ew, .035, E.huella + .03, .01), TM(-620, yt - .017, zf - E.huella / 2 + .015)); L.add("telaR", new THREE.BoxGeometry(.5, .012, E.huella + .02), TM(-620, yt + .006, zf - E.huella / 2 + .01)) }
  L.add("maderaO", uvMuro(new THREE.BoxGeometry(E.ew, E.yArriba, E.zArriba - E.z0), 1.4), TM(-620, E.yArriba / 2, (E.zArriba + E.z0) / 2));
  { const y = E.yArriba; L.add("maderaO", RB1(.85, 2.0, .06, .01), TM(-620, y + 1.0, E.z0 + .03)); L.add("oscuro", new THREE.PlaneGeometry(.12, 1.95), TM(-619.6, y + 1.0, E.z0 + .065)); L.add("laton", new THREE.SphereGeometry(.03, 8, 6), TM(-620.3, y + 1.0, E.z0 + .08)) }
  // pasamanos de la pared derecha, zócalo, un cuadro torcido, la repisa con la vela al pie, un perchero vacío
  { const a = [ex1 - .04, .95, E.zPie + .1], b = [ex1 - .04, E.yArriba + .9, E.zArriba], [g, m] = cilEntre(a, b, .025, 8); L.add("maderaC", g, m) }
  L.add("maderaO", new THREE.BoxGeometry(.05, .8, .5), TM(E.x0 + .025, 1.6, 82.9, 0, 0, .06)); L.add("papelito", new THREE.PlaneGeometry(.4, .7), TM(E.x0 + .055, 1.6, 82.9, 0, Math.PI / 2, .06));
  L.add("maderaO", RB1(.22, .04, .4, .01), TM(E.x0 + .11, 1.05, 82.0)); L.add("laton", new THREE.CylinderGeometry(.05, .06, .03, 12), TM(E.x0 + .12, 1.085, 82.0)); L.add("laton", new THREE.CylinderGeometry(.015, .02, .08, 8), TM(E.x0 + .12, 1.14, 82.0));
  L.add("maderaO", new THREE.BoxGeometry(.6, .06, .05), TM(E.x1 - .03, 1.7, 83.0, 0, Math.PI / 2, 0)); for (let k = 0; k < 3; k++) L.add("hierro", new THREE.CylinderGeometry(.01, .01, .1, 5), TM(E.x1 - .08, 1.72, 82.8 + k * .2, 0, 0, Math.PI / 2));
  // las BOTAS en el escalón 10 (punta hacia abajo) y su sombra larga en la pared derecha
  const kb = 9, zb = E.zPie - kb * E.huella - E.huella / 2, yb = (kb + 1) * E.sube; PZ_par(L, TM(-620, yb, zb, 0, 0, 0), "bota", "c1", "k2", .33, r, 1.1);
  // (la vela está abajo: la sombra de las botas sube por la pared del fondo, sobre la puerta, y se estira por la pared derecha)
  L.add("sombra", new THREE.PlaneGeometry(1.1, 3.0), TM(-620.08, E.yArriba + 1.7, E.z0 + .07)); L.add("sombra", new THREE.PlaneGeometry(1.6, 3.2), TM(ex1 - .005, yb + 1.5, zb - .9, 0, -Math.PI / 2, 0));
  PZ_M.sombra = new THREE.MeshBasicMaterial({ map: PZ_T_SOMBRA, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  PZ_velas(G, [{ p: [E.x0 + .12, 1.1, 82.0], h: .16 }, { p: [-620.25, .2, E.zPie - .12], h: .1 }]);
  PZ_luces("gable", [[E.x0 + .4, 1.4, 82.0, 2.8, "#ffa850", 7], [-620.2, .7, E.zPie + .2, 1.6, "#ffa850", 5], [-620, E.yArriba + 1.2, E.zArriba - .5, 1.3, "#e8b080", 5]]);
  PZ_fin(L, G); G.visible = false; G.userData.botas = [-620, yb, zb]; return G })();
function PZ_gable(on = true) { PZ_reg(); PZ_GABLE.visible = !!on; PZ_luzSet("gable", on); return PZ_GABLE }

// ---------- la luna en los sets de x ≈ −620: el renderer llama a scene.onBeforeRender antes del mapa de sombras; ahí se muda el sol al set
const PZ_SOL = { on: true };
{ const prev = scene.onBeforeRender; scene.onBeforeRender = function (...a) { if (prev) prev.apply(this, a); if (!PZ_SOL.on || cam.position.x > -400) return;
  const p = cam.position, c = Object.values(PZ_SETS).reduce((b, s) => Math.hypot(s[0] - p.x, s[1] - p.z) < Math.hypot(b[0] - p.x, b[1] - p.z) ? s : b), A = ENV[ENVNOW] || {}, d = A.sol || [-.4, 1, .4], l = Math.hypot(d[0], d[1], d[2]);
  sun.position.set(c[0] + d[0] / l * 160, d[1] / l * 160, c[1] + d[2] / l * 160); sun.target.position.set(c[0], 0, c[1]); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
  const sc = sun.shadow.camera; if (sc.right !== 14) { sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.updateProjectionMatrix() } } }

// ================= 4. UTILERÍA: el martillo de mamá
const PZ_MARTILLO = (() => { const G = new THREE.Group(), L = lote(), S = 2.2, T = (...a) => TM(0, 0, 0, 0, 0, 0, S, S, S).multiply(TM(...a)); L.add("maderaC", new THREE.CylinderGeometry(.016, .019, .34, 8), T(0, .14, 0)); L.add("acero", new THREE.CylinderGeometry(.024, .024, .1, 10), T(0, .31, .045, Math.PI / 2, 0, 0));
  L.add("acero", new THREE.BoxGeometry(.04, .04, .05), T(0, .31, -.02)); for (const s of [-1, 1]) L.add("acero", new THREE.BoxGeometry(.012, .03, .09), T(s * .01, .3, -.075, -.4, 0, 0)); PZ_fin(L, G); G.matrixAutoUpdate = false; G.visible = false; scene.add(G); return G })();
// PZ.martillo(k, u, mano = "R"): u 0 → .45 levanta por arriba del hombro, .45 → .58 golpe rápido al frente (a la altura del pecho), .58 → 1 rebota
// mano "R" = k.armR/handR (en los avatares queda del lado +x local), "L" = k.armL/handL: elegir la que mira a la cámara
function PZ_martillo(k, u = 0, mano = "R") { PZ_reg(); if (k == null || u == null) { PZ_MARTILLO.visible = false; return null }
  const a = u < .45 ? lerp(-.3, 1.9, PZ_e(PZ_P(u, 0, .45))) : u < .58 ? lerp(1.9, -.05, Math.pow(PZ_P(u, .45, .58), 1.5)) : lerp(-.05, -.25, PZ_e(PZ_P(u, .58, 1)));
  const arm = mano === "L" ? k.armL : k.armR, hand = mano === "L" ? k.handL : k.handR; k.g.updateMatrixWorld(true); const bw = new THREE.Vector3().setFromMatrixPosition(k.body.matrixWorld), sh = arm.getWorldPosition(new THREE.Vector3());
  const F = new THREE.Vector3(0, 0, 1).transformDirection(k.body.matrixWorld).setY(0).normalize(), R = F.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), afuera = sh.clone().sub(bw).setY(0).normalize();
  const Aw = F.clone().multiplyScalar(Math.cos(a)).add(new THREE.Vector3(0, Math.sin(a), 0)).addScaledVector(afuera, .08).normalize();
  apuntar(k, arm, sh.clone().add(Aw)); k.g.updateMatrixWorld(true); const h = hand.getWorldPosition(new THREE.Vector3());
  const Hd = R.clone().cross(Aw).normalize(), X = Hd.clone().cross(Aw).normalize(); PZ_MARTILLO.matrix.makeBasis(X, Hd, Aw).setPosition(h); PZ_MARTILLO.matrixWorldNeedsUpdate = true; PZ_MARTILLO.visible = true;
  return PZ_W3(PZ_MARTILLO.matrix, 0, .68, .2) }

// ================= REGISTRO: el estado se limpia en cada cuadro (utileriaReset → PROPS_C)
const PZ_LIMPIAR = { set visible(v) { if (v) return; PZ_charcos(); PZ_farolesReset(); PZ_CUARTO.visible = false; PZ_luzSet("cuarto", false); PZ_ESCALERA.visible = false; PZ_luzSet("escalera", false);
  PZ_FONDO.visible = false; PZ_luzSet("fondo", false); PZ_GABLE.visible = false; PZ_luzSet("gable", false); PZ_BOTAS_G.visible = false; PZ_MARTILLO.visible = false; PZ_tablas(0); PZ_almohada(0) } };
let PZ_REG = false;
function PZ_reg() { if (PZ_REG) return true; try { if (typeof PROPS_C !== "undefined") { PROPS_C.push(PZ_LIMPIAR); PZ_REG = true } } catch (e) { } return PZ_REG }
(function rt(n) { if (!PZ_reg() && n > 0) setTimeout(() => rt(n - 1), 30) })(400);

// ================= API
const PZ_cam = (M, a, b, fov) => [...PZ_W3(M, ...a), ...PZ_W3(M, ...b), fov];
const PZ = {
  faroles: (k = 1, t = null) => { PZ_reg(); PZ_faroles(k, t) },
  porcheW: PZ_porcheW, puertaW: PZ_puertaW, porcheCam: () => [-1.4, 2.6, 17.6, -5.6, .6, 13.4, 50],
  cuarto: PZ_cuarto, almohada: u => { PZ_reg(); PZ_almohada(u) },
  camaW: i => PZ_cuW(PZ_CU.camas[i], PZ_CU.y0 + .59, PZ_CU.zc + .15), camaLadoW: i => PZ_cuW(PZ_CU.camas[i] * .42, PZ_CU.y0, PZ_CU.zc + .5),
  ventanaW: () => PZ_cuW(PZ_CU.vx, (PZ_CU.vy0 + PZ_CU.vy1) / 2, PZ_CU.z1 - .03), ventanaPieW: () => PZ_cuW(PZ_CU.vx, PZ_CU.y0, PZ_CU.z1 - .75), cuartoPisoW: () => PZ_cuW(0, PZ_CU.y0, 0),
  camCuarto: () => PZ_cam(PZ_FAM.M, [-2.55, PZ_CU.y0 + 2.2, 3.05], [.4, PZ_CU.y0 + .75, -2.4], 58),
  camVentana: () => [...PZ_cuW(.35, PZ_CU.y0 + 1.45, 1.7), 3, 5.2, 14.6, 48],
  escalera: PZ_escalera, tablas: u => { PZ_reg(); PZ_tablas(u) }, escaleraW: () => [-621.45, 0, PZ_ESC.zPie + 1.0], escaleraRy: Math.atan2(-.55, -.8), tablasW: () => [(PZ_ESC.ex0 + PZ_ESC.ex1) / 2, 1.15, PZ_ESC.zPie + .2],
  camEscalera: () => [-622.55, 2.75, 5.75, -621.9, 1.25, 1.6, 55], camEscaleraLado: () => [-617.0, 2.6, 4.4, -621.8, 1.3, 1.9, 52],
  taller: PZ_taller, tallerFondoW: i => [PZ_FON.zapatos[i][0], 0, PZ_FON.zapatos[i][1]], tallerFondoRy: Math.PI / 2, bancoW: () => [PZ_FON.banco[0], PZ_FON.banco[2], PZ_FON.banco[1]],
  bancoPieW: i => [PZ_FON.banco[0] + (i ? .8 : -.8), 0, PZ_FON.banco[1] + .85], camFondo: () => [-615.7, 2.9, 43.0, -620.6, .7, 39.3, 60],
  tallerFrenteW: i => PZ_W3(PZ_TB.M, ...[[.2, PZ_FY, -1.75], [1.3, PZ_FY, 3.1], [-3.0, PZ_FY, -.2]][i]), camTaller: () => PZ_cam(PZ_TB.M, [3.4, PZ_FY + 2.4, 3.5], [-2.4, PZ_FY + 1.1, -1.6], 58),
  tallerPuertaW: () => TALLER_V.puertaAfuera.slice(),
  gable: PZ_gable, escaleraGableW: () => [-620, 0, 82.7], escaleraGableArribaW: () => [-620, PZ_GAB.yArriba, PZ_GAB.zArriba - .45], gableBotasW: () => PZ_GABLE.userData.botas.slice(),
  camGable: () => [-620.15, 1.55, 83.75, -620, 3.0, 78.6, 55],
  martillo: PZ_martillo, botasGable: (on = true) => { PZ_reg(); PZ_BOTAS_G.visible = !!on }, gableCasaW: () => PZ_W3(PZ_GABLE_M, 0, .06, 1.0),
  nuevoPar: PZ_nuevoPar, CU: PZ_CU, ESC: PZ_ESC, FON: PZ_FON, GAB: PZ_GAB };

// ================= PRUEBA: ?probaPZ&pzv=vista1;vista2… (t = índice). Esconde la gente y la rana, prende lo que se nombre en &pzOn=cuarto,escalera,…
const PZ_VISTAS = { calle: () => [0, 1.7, 30, 0, 3.2, -10, 50], calleAlta: () => [9, 24, 46, -2, 0, 4, 50], porche: () => PZ.porcheCam(), cuarto: () => PZ.camCuarto(), ventana: () => PZ.camVentana(),
  escalera: () => PZ.camEscalera(), escaleraLado: () => PZ.camEscaleraLado(), taller: () => PZ.camTaller(), fondo: () => PZ.camFondo(), gable: () => PZ.camGable(), vidriera: () => [1.5, 1.7, 3.0, 8, 1.6, -.4, 50], gableCasa: () => [2.6, 1.3, 16.4, 6.3, .4, 15.0, 45], ventO: () => [3, 1.6, 23, -6.5, 1.2, 18.5, 50], ventE: () => [-3, 1.6, 9, 6.5, 1.3, 12.5, 50], fachada: () => [1.5, 3.2, 21, -6.5, 3.0, 13.5, 50],
  abajo: () => [-13.6, 2.0, 16.6, -7.5, 1.6, 12.2, 60], cuarto2: () => [-11.6, 4.85, 16.6, -6.85, 4.0, 13.6, 58], almohada: () => [-12.5, 4.3, 14.6, -13.8, 3.5, 15.5, 50], tallerCalle: () => [-1.5, 2.2, 7, 6.5, 1.8, .5, 50] };
function PZ_prueba(t, QS) { if (!QS.has("probaPZ")) return false;
  try { WORDS.length = 0 } catch (e) { }
  ALL.forEach(c => c.g.visible = false); if (typeof PUE !== "undefined" && PUE.globo) { }
  if (!QS.has("pzRana") && typeof RANA !== "undefined" && RANA.G) RANA.G.visible = false;
  if (typeof ELR !== "undefined" && ELR.GLOBO) ELR.GLOBO.visible = false; if (typeof RANA_GLOBO !== "undefined" && RANA_GLOBO && RANA_GLOBO.visible !== undefined) RANA_GLOBO.visible = false;
  const lista = (QS.get("pzv") || "").split(";").filter(Boolean); if (!lista.length) return false;
  const v = lista[Math.min(lista.length - 1, Math.floor(t + .001))], V = PZ_VISTAS[v] ? PZ_VISTAS[v]() : v.split(",").map(Number);
  if (QS.has("pzEnv")) setEnv(QS.get("pzEnv"));
  const on = (QS.get("pzOn") || "cuarto,escalera,taller,gable,botas").split(","); if (on.includes("cuarto")) PZ.cuarto(true); if (on.includes("escalera")) { PZ.escalera(true); PZ.tablas(+(QS.get("pzTablas") ?? .7)) }
  if (on.includes("taller")) PZ.taller(true); if (on.includes("gable")) PZ.gable(true); if (on.includes("botas")) PZ.botasGable(true); if (QS.has("pzAlmohada")) PZ.almohada(+QS.get("pzAlmohada"));
  if (QS.has("pzFaroles")) PZ.faroles(+QS.get("pzFaroles"), QS.has("pzTitila") ? t * 3.7 : null);
  if (QS.has("pzMama")) { const p = PZ.escaleraW(); enAire(MAMA, p, PZ.escaleraRy); setFace(MAMA, "determined"); PZ.martillo(MAMA, QS.get("pzMama") === "seq" ? [.15, .4, .52, .62, .85][Math.floor(t) % 5] : +QS.get("pzMama"), "L") }
  cam.position.set(V[0], V[1], V[2]); cam.lookAt(V[3], V[4], V[5]); cam.fov = V[6] || 50; cam.updateProjectionMatrix(); lights(lucesCerca(cam.position.toArray(), 6)); POST.tapa = null;
  return true }
if (PZ_QS.has("pzDebug")) Object.defineProperty(window, "MAPA", { get: () => () => { setScene(1.2); return { est: PZ_ESTANTES.children.length, estPos: PZ_ESTANTES.children.slice(0, 3).map(m => new THREE.Vector3().setFromMatrixPosition(m.matrix).toArray().map(v => +v.toFixed(2))), far: PZ_FAR.idx.length, farL: PZ_FAR.luces.length, cortes: PZ_CUT.uPzN.value, mart: PZ_martillo(MAMA, .5), mama: MAMA.g.position.toArray(), M: PZ_MARTILLO.matrix.elements.map(v => +v.toFixed(3)), vis: PZ_MARTILLO.visible, arm: MAMA.armR.getWorldPosition(new THREE.Vector3()).toArray(), body: new THREE.Vector3().setFromMatrixPosition(MAMA.body.matrixWorld).toArray(), hand: MAMA.handR.getWorldPosition(new THREE.Vector3()).toArray(), hijos: PZ_MARTILLO.children.length, par: !!PZ_MARTILLO.parent, } }, set: () => { }, configurable: true });
