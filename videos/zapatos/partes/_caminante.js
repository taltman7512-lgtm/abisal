// ================= «NEVER LEAVE YOUR SHOES OUTSIDE»: EL CAMINANTE DE ZAPATOS (the Shoe Walker) — reemplaza a la rana =================
// Todo procedural y pintado en canvas (nada descargado). Norte = −z. Mira a +z local (como el elenco). Alto ≈ 22 m (como la iglesia).
// CUERPO: dos piernas larguísimas y finas (≈ 17 m, rodillas que doblan un poco hacia ATRÁS), torso corto encorvado de piel blanca-gris
//   con costillas, brazos larguísimos que llegan al piso, manos blancas de dedos larguísimos, cabeza chica sobre un cuello largo y fino:
//   casi sin cara, dos cuencas hondas con un brillito, una boquita triste. Pies descalzos blancos, largos (≈ 3,6 m), dedos largos.
//   Tubos que se reescriben cada cuadro sobre un esqueleto propio (IK de dos huesos en brazos y piernas).
// LAS PIERNAS están cubiertas de ≈ 970 ZAPATOS cosidos como escamas (botas, zapatillas, pantuflas, sandalias, zapatitos de nena,
//   zapatos de vestir; InstancedMesh por tipo, colores y tamaños variados) con puntadas gruesas de hilo. Entre ellos, en la canilla
//   IZQUIERDA a 6–7 m: los zapatitos AZULES de cordones AMARILLOS de Mia (si zapatosNinia(true)) y las botas de trabajo marrones de
//   Mr. Gable (siempre).
// LUZ: borde frío (rim) en la piel y en los zapatos para recortarlo contra el cielo, y un relleno tibio desde abajo (los faroles),
//   ambos en el shader (no gastan luces).
// API (el estado se limpia solo cada cuadro desde mundoReset; t en s, u 0..1; lado: "der"/+1 = derecho (x−), "izq"/−1 = izquierdo (x+)):
//   CAM.poner(x, z, ry)            lo muestra parado ahí (y = sueloT); ry como el elenco (0 = mira a +z, al sur)
//   CAM.caminar(t, vel = 2.2)      ciclo de zancos: cada paso levanta el pie bien alto (CAM.LIFT) con la punta hacia abajo. El que llama
//                                  avanza la raíz a vel m/s en la dirección ry (los pies no patinan; CAM.PASO = m por ciclo de 2 pasos)
//   CAM.agacharse(u)               se agacha despacio como un viejo (rodillas y espalda); con u = 1 la cabeza queda a ≈ 5 m
//   CAM.mano(lado, [x,y,z], u)     u 0 → .6 el brazo baja hasta el blanco (se inclina/agacha solo si no llega), .6 → 1 la mano se cierra.
//                                  Devuelve [x,y,z] del punto de pinza (entre pulgar e índice) → ahí van los zapatitos (CAM.zapMia)
//   CAM.mirar([x,y,z], u = 1)      gira cuello y cabeza hacia el punto
//   CAM.coser(t, u)                las dos manos a la canilla izquierda: una sostiene, la otra cose con aguja larga e hilo (ciclo 1,7 s)
//   CAM.zapatosNinia(on)           si los zapatitos de Mia están cosidos en la pierna (por defecto no)
//   CAM.gigantes(pos, ry, u = 1)   pone CAM_GIGANTES (el par de zapatos de ≈ 4 m) en pos [x,z] o [x,y,z]; u < 1 = sin terminar
//                                  (faltan puntadas, sin cuello ni cordones, recortes de cuero, aguja e hilo colgando)
//   CAM.calzar(lado, u)            mete el pie descalzo en el zapato gigante de ese lado (el zapato queda quieto en el piso):
//                                  u 0 → .45 levanta el pie y lo lleva sobre la boca (punta abajo), .4 → 1 lo baja adentro
//   CAM.puestos(on)                los zapatos gigantes van en los pies (para caminar con ellos después de calzar)
//   CAM.lluvia(t0, t, u, o = {})   todos los zapatos cosidos se sueltan y llueven sobre la calle, rebotan y quedan quietos.
//                                  u = fracción suelta (usar u = (t − t0) / 2,4 y después dejar 1); o.mia = [x, z] donde caen los de Mia;
//                                  o.donde = [x, z, ry] dónde estaba parado (por defecto donde está ahora; pasarlo si después se va)
//   CAM.zapatoNiniaW()             [x,y,z] donde caen (o cayeron) los zapatitos de Mia en la lluvia
//   CAM.zapMia(pos, ry)            CAM_ZAP_MIA (par azul de cordones amarillos, 0,2 m) en pos [x,z]/[x,y,z]; null lo esconde
//   cámara: CAM.cabezaW() centro de la cabeza · CAM.caraW(d) d m delante de la cara · CAM.manoW(lado) pinza · CAM.pieW(lado) centro de
//           la planta · CAM.zapatosNiniaW() / CAM.botasGableW() el par en la pierna (o cayendo) · CAM.rodillaW(lado) · CAM.alto() alto
//           de la coronilla sobre el piso · CAM.G el grupo
// Prueba: ?probaCam&… t 0…9 = vistas fijas (ver CAM_PRUEBA al final). ?camDbg → window.MAPA con medidas (render-gpu mapa).

const CAM_K = (() => {
  const L = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sst = sstH, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
  const h3 = (i, j, k) => { let n = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(k | 0, 1440662683)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 };
  const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w);
    return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) };
  const f3 = (x, y, z, o = 3) => { let s = 0, A = .5, F = 1, N = 0; for (let q = 0; q < o; q++) { s += A * n3(x * F + q * 31.7, y * F - q * 17.1, z * F + q * 7.3); N += A; A *= .5; F *= 2.07 } return s / N };
  // interpolación suave por llaves [[d, valor], …]
  const llaves = (K, d) => { if (d <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (d <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i], q = (d - a) / (b - a); return va + (vb - va) * q * q * (3 - 2 * q) } return K[K.length - 1][1] };
  // une geometrías [geo, matriz?] con color por vértice (blanco si no tienen) y uv
  const unir = list => { const gs = list.filter(Boolean).map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (!q.attributes.normal) q.computeVertexNormals();
      if (!q.attributes.color) q.setAttribute("color", new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(1), 3)); if (!q.attributes.uv) q.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q });
    const n = gs.reduce((a, q) => a + q.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
    gs.forEach(q => { pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); col.set(q.attributes.color.array, o * 3); uv.set(q.attributes.uv.array, o * 2); o += q.attributes.position.count });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g };
  const pintar = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), C = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(C, p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g };
  const color1 = (g, h) => { const c = new THREE.Color(h); return pintar(g, C => C.copy(c)) };
  // TUBO de radio variable que se reescribe en el lugar: NR anillos de M lados; an = 0 apunta a la «referencia» (el frente)
  const tuboGeo = (NR, M, colFn) => { const g = new THREE.BufferGeometry(), n = NR * (M + 1), idx = [], uv = new Float32Array(n * 2);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let i = 0; i < NR; i++) for (let j = 0; j <= M; j++) uv[(i * (M + 1) + j) * 2] = j / M; g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    if (colFn) { const c = new Float32Array(n * 3), C = new THREE.Color(); for (let i = 0; i < NR; i++) for (let j = 0; j <= M; j++) { C.setRGB(1, 1, 1); colFn(C, i / (NR - 1), j / M * TAU); const k = (i * (M + 1) + j) * 3; c[k] = C.r; c[k + 1] = C.g; c[k + 2] = C.b } g.setAttribute("color", new THREE.BufferAttribute(c, 3)) }
    for (let i = 0; i < NR - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b) } g.setIndex(idx); g.userData = { NR, M }; return g };
  const _T = V3(), _F = V3(), _B = V3();
  const tuboPon = (g, P, ref, rad, vlen = 4) => { const { NR, M } = g.userData, pos = g.attributes.position.array, uv = g.attributes.uv.array; let acc = 0;
    for (let i = 0; i < NR; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(NR - 1, i + 1)]; _T.subVectors(b, a); if (_T.lengthSq() < 1e-12) _T.set(0, -1, 0); _T.normalize();
      _F.copy(typeof ref === "function" ? ref(i / (NR - 1)) : ref); _F.addScaledVector(_T, -_F.dot(_T)); if (_F.lengthSq() < 1e-8) { _F.set(1, 0, 0).addScaledVector(_T, -_T.x) } _F.normalize(); _B.crossVectors(_T, _F);
      if (i) acc += P[i].distanceTo(P[i - 1]); const s = i / (NR - 1);
      for (let j = 0; j <= M; j++) { const an = j / M * TAU, r = rad(s, an, i), c = Math.cos(an), sn = Math.sin(an), k = i * (M + 1) + j;
        pos[k * 3] = P[i].x + (_F.x * c + _B.x * sn) * r; pos[k * 3 + 1] = P[i].y + (_F.y * c + _B.y * sn) * r; pos[k * 3 + 2] = P[i].z + (_F.z * c + _B.z * sn) * r; uv[k * 2 + 1] = acc / vlen } }
    g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.computeVertexNormals(); costura(g); g.computeBoundingSphere(); return acc };
  const costura = g => { const { NR, M } = g.userData, n = g.attributes.normal; for (let i = 0; i < NR; i++) { const a = i * (M + 1), b = a + M, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l) } n.needsUpdate = true };
  // polilínea por articulaciones con las esquinas redondeadas (Bézier) → puntos densos
  const cadena = (J, rr) => { const out = [];
    for (let i = 0; i < J.length - 1; i++) { const A = J[i], B = J[i + 1], lab = A.distanceTo(B) || 1e-6;
      const a0 = i === 0 ? A.clone() : A.clone().lerp(B, Math.min(.45, rr / lab)), b0 = i === J.length - 2 ? B.clone() : B.clone().lerp(A, Math.min(.45, rr / lab));
      const ns = Math.max(2, Math.ceil(a0.distanceTo(b0) / .2)); for (let k = 0; k <= ns; k++) out.push(a0.clone().lerp(b0, k / ns));
      if (i < J.length - 2) { const C = J[i + 2], c0 = B.clone().lerp(C, Math.min(.45, rr / (B.distanceTo(C) || 1e-6))); for (let k = 1; k < 12; k++) { const s = k / 12; out.push(V3().addScaledVector(b0, (1 - s) ** 2).addScaledVector(B, 2 * s * (1 - s)).addScaledVector(c0, s * s)) } } }
    return out };
  const remuestrear = (pts, out) => { const NR = out.length, lens = [0]; for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1])); const Lt = lens[lens.length - 1] || 1e-6; let j = 0;
    for (let i = 0; i < NR; i++) { const d = Lt * i / (NR - 1); while (j < pts.length - 2 && lens[j + 1] < d) j++; const k = cl((d - lens[j]) / Math.max(1e-9, lens[j + 1] - lens[j])); out[i].copy(pts[j]).lerp(pts[j + 1], k) } return Lt };
  const tileDo = (w, h, x, y, f) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) f(x + ox, y + oy) };
  return { L, cl, sst, V3, TAU, n3, f3, llaves, unir, pintar, color1, tuboGeo, tuboPon, cadena, remuestrear, tileDo };
})();

// borde frío (rim) + relleno tibio de faroles desde abajo, inyectados en el shader estándar (por material)
const CAM_LUZ = (m, rimK = 1, tibK = 1, rim = "#9cc0ff", tib = "#ffa860") => { const U = { uCamRim: { value: new THREE.Color(rim) }, uCamRimK: { value: rimK }, uCamTib: { value: new THREE.Color(tib) }, uCamTibK: { value: tibK } };
  m.userData.camU = U;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vCamY;").replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 cw = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n cw = instanceMatrix * cw;\n#endif\n cw = modelMatrix * cw; vCamY = cw.y; }");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vCamY; uniform vec3 uCamRim; uniform float uCamRimK; uniform vec3 uCamTib; uniform float uCamTibK;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  { vec3 vdC = normalize(vViewPosition); float frC = pow(1. - clamp(abs(dot(normal, vdC)), 0., 1.), 2.4);
    vec3 nWC = normalize((vec4(normal, 0.) * viewMatrix).xyz);
    totalEmissiveRadiance += uCamRim * frC * uCamRimK * (.45 + .55 * smoothstep(-.3, .7, nWC.y));
    float tbC = (.55 * max(0., -nWC.y) + .35 * abs(nWC.x) + .18) * exp(-max(vCamY, 0.) / 8.5) + .05;
    totalEmissiveRadiance += uCamTib * diffuseColor.rgb * tbC * uCamTibK; }`) };
  m.customProgramCacheKey = () => "camLuz"; return m };

// ================= TEXTURAS (canvas)
const CAM_TEX = (() => { const K = CAM_K;
  // piel: blanca-gris, manchas frías, venitas azul-gris, arrugas (relieve), agujeros de puntadas viejas
  const [piel, pielB] = pintarDoble(512, 1024, (c, z, w, h) => { const q = rng(9101); c.fillStyle = "#dedad3"; c.fillRect(0, 0, w, h); z.fillStyle = "#808080"; z.fillRect(0, 0, w, h);
    const cols = ["rgba(140,154,178,.11)", "rgba(214,176,168,.07)", "rgba(170,154,128,.08)", "rgba(246,244,240,.12)", "rgba(120,132,150,.08)"];
    for (let k = 0; k < 760; k++) { const x = q() * w, y = q() * h, s = 8 + q() * 74, col = cols[q() * cols.length | 0]; K.tileDo(w, h, x, y, (X, Y) => { const gr = c.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.beginPath(); c.arc(X, Y, s, 0, 7); c.fill() }) }
    for (let k = 0; k < 40; k++) { let x = q() * w, y = q() * h, a = q() * 6.283; const pts = [[x, y]]; for (let i = 0; i < 18; i++) { a += (q() - .5) * .8; x += Math.cos(a) * 8; y += Math.sin(a) * 8; pts.push([x, y]) } const lw = .7 + q() * 1.6;
      K.tileDo(w, h, 0, 0, (ox, oy) => { c.strokeStyle = "rgba(108,124,160,.24)"; c.lineWidth = lw; c.beginPath(); pts.forEach(([X, Y], i) => i ? c.lineTo(X + ox, Y + oy) : c.moveTo(X + ox, Y + oy)); c.stroke(); z.strokeStyle = "rgba(170,170,170,.45)"; z.lineWidth = lw + 1; z.beginPath(); pts.forEach(([X, Y], i) => i ? z.lineTo(X + ox, Y + oy) : z.moveTo(X + ox, Y + oy)); z.stroke() }) }
    for (let k = 0; k < 1500; k++) { const x = q() * w, y = q() * h, l = 6 + q() * 24, cu = (q() - .5) * 6; K.tileDo(w, h, x, y, (X, Y) => { z.strokeStyle = "rgba(50,50,50,.34)"; z.lineWidth = .8 + q() * .9; z.beginPath(); z.moveTo(X - l / 2, Y); z.quadraticCurveTo(X, Y + cu, X + l / 2, Y); z.stroke() }) }
    for (let k = 0; k < 2600; k++) { z.fillStyle = q() < .5 ? "rgba(60,60,60,.35)" : "rgba(200,200,200,.25)"; z.fillRect(q() * w, q() * h, 1.5, 1.5) }
    for (let k = 0; k < 150; k++) { const x = q() * w, y = q() * h, a = q() * 6.283; for (const s of [-1, 1]) { const X = x + Math.cos(a) * 6 * s, Y = y + Math.sin(a) * 6 * s;
      c.fillStyle = "rgba(190,140,140,.25)"; c.beginPath(); c.arc(X, Y, 3, 0, 7); c.fill(); c.fillStyle = "rgba(60,40,40,.6)"; c.beginPath(); c.arc(X, Y, 1.4, 0, 7); c.fill(); z.fillStyle = "rgba(20,20,20,.8)"; z.beginPath(); z.arc(X, Y, 1.6, 0, 7); z.fill() } }
    for (let k = 0; k < 90; k++) { c.fillStyle = "rgba(100,86,70,.12)"; c.beginPath(); c.arc(q() * w, q() * h, 2 + q() * 7, 0, 7); c.fill() } });
  [piel, pielB].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping });
  // grano de los zapatos chicos (gris claro, se tiñe por instancia): grano, arrugas y costuras de puntos en filas
  const [zap, zapB] = pintarDoble(256, 256, (c, z, w, h) => { const q = rng(9102); c.fillStyle = "#e8e4dc"; c.fillRect(0, 0, w, h); z.fillStyle = "#808080"; z.fillRect(0, 0, w, h);
    for (let k = 0; k < 2200; k++) { const v = q(); c.fillStyle = v < .5 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.08)"; c.fillRect(q() * w, q() * h, 2, 2); z.fillStyle = v < .5 ? "rgba(40,40,40,.3)" : "rgba(220,220,220,.3)"; z.fillRect(q() * w, q() * h, 2, 2) }
    for (let k = 0; k < 60; k++) { const x = q() * w, y = q() * h; c.strokeStyle = "rgba(40,30,20,.12)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y + (q() - .5) * 20, x + 24, y + (q() - .5) * 8); c.stroke() }
    for (const y of [h * .12, h * .62, h * .9]) for (let x = 0; x < w; x += 9) { c.fillStyle = "rgba(250,244,230,.55)"; c.fillRect(x, y, 5, 2); z.fillStyle = "rgba(230,230,230,.8)"; z.fillRect(x, y, 5, 2) }
    c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, h * .55, w, 3) });
  [zap, zapB].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping });
  // cuero marrón tibio de los zapatos gigantes: tono que varía, grano, pliegues, raspones
  const [cuero, cueroB] = pintarDoble(1024, 1024, (c, z, w, h) => { const q = rng(9103); c.fillStyle = "#8c5a30"; c.fillRect(0, 0, w, h); z.fillStyle = "#808080"; z.fillRect(0, 0, w, h);
    for (let k = 0; k < 260; k++) { const x = q() * w, y = q() * h, s = 40 + q() * 160, col = q() < .5 ? "rgba(90,52,24,.16)" : "rgba(176,116,62,.14)"; K.tileDo(w, h, x, y, (X, Y) => { const gr = c.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.beginPath(); c.arc(X, Y, s, 0, 7); c.fill() }) }
    for (let k = 0; k < 26000; k++) { const x = q() * w, y = q() * h, v = q(); z.fillStyle = v < .5 ? "rgba(50,50,50,.25)" : "rgba(210,210,210,.22)"; z.fillRect(x, y, 2, 2); if (q() < .3) { c.fillStyle = v < .5 ? "rgba(40,20,8,.08)" : "rgba(230,170,110,.06)"; c.fillRect(x, y, 2, 2) } }
    for (let k = 0; k < 160; k++) { let x = q() * w, y = q() * h, a = q() * 6.283; const lw = 1 + q() * 2.5; c.strokeStyle = "rgba(50,26,10,.28)"; z.strokeStyle = "rgba(30,30,30,.6)"; c.lineWidth = lw; z.lineWidth = lw + 1; c.beginPath(); z.beginPath(); c.moveTo(x, y); z.moveTo(x, y);
      for (let i = 0; i < 6; i++) { a += (q() - .5) * .6; x += Math.cos(a) * 14; y += Math.sin(a) * 14; c.lineTo(x, y); z.lineTo(x, y) } c.stroke(); z.stroke() }
    for (let k = 0; k < 120; k++) { c.fillStyle = "rgba(220,170,120,.13)"; c.beginPath(); c.ellipse(q() * w, q() * h, 6 + q() * 26, 2 + q() * 6, q() * 3, 0, 7); c.fill() } });
  [cuero, cueroB].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2) });
  return { piel, pielB, zap, zapB, cuero, cueroB };
})();

// ================= ZAPATOS: horma procedural (largo 1, talón z = −.5, punta z = +.5, suela abajo y = 0) y sus partes
const CAM_ZAP = (() => { const K = CAM_K, { L, sst, V3, TAU } = K;
  const TIPOS = {
    bota:     { ancho: .37, talon: .36, punta: .17, suela: .07, taco: .035, cana: .42, cordon: 6, hueco: .55 },
    zapa:     { ancho: .38, talon: .32, punta: .17, suela: .075, cordon: 5, hueco: .55, lengua: 1 },
    pantu:    { ancho: .42, talon: .2, punta: .19, suela: .045, hueco: .82 },
    sandalia: { ancho: .36, talon: .1, punta: .1, suela: .065, sandal: 1, hueco: 1 },
    nena:     { ancho: .42, talon: .27, punta: .2, suela: .05, hueco: .7, tira: 1 },
    vestir:   { ancho: .33, talon: .27, punta: .12, suela: .035, taco: .045, cordon: 3, hueco: .62, agudo: 1, lengua: 1 },
    ninaz:    { ancho: .42, talon: .34, punta: .2, suela: .09, cordon: 4, hueco: .58, lengua: 1 },          // los de Mia
    trabajo:  { ancho: .39, talon: .38, punta: .2, suela: .09, taco: .04, cana: .3, cordon: 6, hueco: .55 } // las de Mr. Gable
  };
  const W = (o, zn) => o.ancho * (.78 + .22 * sst(-1, -.15, zn)) * (1 - .25 * (o.agudo || 0) * sst(.4, 1, zn));
  const H = (o, zn) => o.punta + (o.talon - o.punta) * sst(.5, -.5, zn);
  const S0 = o => o.suela + (o.taco || 0);
  const horma = (o, xn, yn, zn, out) => out.set(xn * W(o, zn) / 2, S0(o) + (yn >= 0 ? Math.pow(yn, .8) * H(o, zn) : yn * .015), .5 * zn - .2 * sst(.3, 1, yn) * (o.talon > .15 ? 1 : 0));
  const capellada = (o, seg) => { const g = new THREE.SphereGeometry(1, seg[0], seg[1], 0, TAU, o.hueco, Math.PI - o.hueco), p = g.attributes.position, v = V3();
    for (let i = 0; i < p.count; i++) { horma(o, p.getX(i), p.getY(i), p.getZ(i), v); p.setXYZ(i, v.x, v.y, v.z) } g.computeVertexNormals(); g.userData.anillo = Array.from({ length: seg[0] + 1 }, (_, j) => V3(p.getX(j), p.getY(j), p.getZ(j))); return g };
  const suelaGeo = (o, n = 28, esc = 1.05, esp) => { const sh = new THREE.Shape(); for (let k = 0; k <= n; k++) { const a = k / n * TAU, zn = Math.cos(a), x = Math.sin(a) * W(o, zn) / 2 * esc, z = .5 * zn * 1.015; k ? sh.lineTo(x, z) : sh.moveTo(x, z) }
    const d = esp ?? o.suela, g = new THREE.ExtrudeGeometry(sh, { depth: d * .8, bevelEnabled: true, bevelThickness: d * .1, bevelSize: .008, bevelSegments: 1, curveSegments: 4 }); g.rotateX(Math.PI / 2); g.translate(0, (o.taco || 0) + d * .9, 0); return g };
  // las tres partes de un zapato chico: capellada (color del zapato), suela, «extra» (cordones/tiras con color; boca oscura)
  const partes = (o, seg = [14, 10]) => {
    const S = S0(o), UP = [], SO = [[suelaGeo(o)]], EX = [];
    if (o.taco) SO.push([new THREE.BoxGeometry(W(o, -.8) * .78, o.taco, .25), new THREE.Matrix4().makeTranslation(0, o.taco / 2, -.36)]);
    if (o.sandal) { // tiras en arco sobre el pie y la del talón
      for (const [z, r] of [[.24, .9], [-.04, .95]]) { const t = new THREE.TorusGeometry(W(o, z * 2) / 2 * r, .024, 6, 16, Math.PI); UP.push([t, new THREE.Matrix4().makeTranslation(0, S, z)]) }
      const th = new THREE.TorusGeometry(W(o, -.7) / 2 * .9, .022, 6, 16, Math.PI); th.rotateX(Math.PI / 2); th.rotateZ(Math.PI); UP.push([th, new THREE.Matrix4().makeTranslation(0, S + .07, -.3)]);
      return { up: K.unir(UP), sole: K.unir(SO), ext: null, o } }
    const up = capellada(o, seg), ring = up.userData.anillo; UP.push([up]);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, yt = 0; ring.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); yt += p.y / ring.length });
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
    const disco = (y, sx, sz, zc) => { const d = new THREE.CircleGeometry(1, 16); d.rotateX(-Math.PI / 2); d.scale(sx, 1, sz); d.translate(cx, y, zc); return [K.color1(d, "#2a1e16")] };
    if (o.cana) { const cy = new THREE.CylinderGeometry(1, 1.04, o.cana, 16, 1, true); cy.scale(hx * 1.12, 1, hz * .62); UP.push([cy, new THREE.Matrix4().makeTranslation(cx, yt + o.cana / 2 - .03, cz - hz * .3)]); EX.push(disco(yt + o.cana - .04, hx * 1.08, hz * .58, cz - hz * .3)) }
    else EX.push(disco(yt - .02, hx * .97, hz * .97, cz));
    if (o.lengua) { const t = new THREE.SphereGeometry(1, 12, 8); t.scale(hx * .82, .035, hz * .5); t.rotateX(-.22); UP.push([t, new THREE.Matrix4().makeTranslation(cx, yt + .005, cz + hz * .42)]) }
    if (o.cordon) { const n = o.cordon;
      for (let k = 0; k < n; k++) { const b = new THREE.BoxGeometry(hx * 1.55, .016, .022), rz = (k % 2 ? 1 : -1) * .28;
        if (o.cana && k >= 2) { const yy = yt + .04 + (k - 1) * (o.cana * .8 / (n - 1)); EX.push([K.color1(b, "#ffffff"), new THREE.Matrix4().compose(V3(cx, yy, cz - hz * .3 + hz * .62 + .01), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), V3(.7, 1, 1))]) }
        else { const zz = cz + hz * (.85 - k * (o.cana ? .3 : 1.0 / n)); EX.push([K.color1(b, "#ffffff"), new THREE.Matrix4().compose(V3(cx, yt + .035 - k * .004, zz), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.2, rz, 0)), V3(1, 1, 1))]) } } }
    if (o.tira) { const t = new THREE.TorusGeometry(hx * 1.18, .02, 6, 14, Math.PI); EX.push([K.color1(t, "#ffffff"), new THREE.Matrix4().makeTranslation(cx, yt - .06, cz + hz * .75)]); const bt = new THREE.SphereGeometry(.03, 8, 6); EX.push([K.color1(bt, "#ffffff"), new THREE.Matrix4().makeTranslation(cx + hx * 1.15, yt - .04, cz + hz * .75)]) }
    return { up: K.unir(UP), sole: K.unir(SO), ext: EX.length ? K.unir(EX) : null, o, cx, cz, hx, hz, yt } };
  const GEO = Object.fromEntries(Object.entries(TIPOS).map(([k, o]) => [k, partes(o)]));
  const M_UP = CAM_LUZ(new THREE.MeshStandardMaterial({ map: CAM_TEX.zap, bumpMap: CAM_TEX.zapB, bumpScale: .8, roughness: .66, side: THREE.DoubleSide }), .7, 1.1);
  const M_SUELA = CAM_LUZ(new THREE.MeshStandardMaterial({ roughness: .85 }), .5, 1.1);
  const M_EXT = CAM_LUZ(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), .4, 1.1);
  const M_HILO = CAM_LUZ(new THREE.MeshStandardMaterial({ color: "#e9e0c8", roughness: .8, emissive: "#3a3426", emissiveIntensity: .35 }), .6, 1);
  // puntada: arco que pasa por encima del borde del zapato (plano x-y, de abajo, por afuera, hacia arriba)
  const G_PUNTADA = new THREE.TorusGeometry(.075, .026, 5, 10, Math.PI);
  // un zapato suelto (mallas con materiales propios): cols { up, suela, ext, brillo }
  const uno = (tipo, cols, L = .26) => { const P = GEO[tipo], g = new THREE.Group();
    const mU = CAM_LUZ(new THREE.MeshStandardMaterial({ map: CAM_TEX.zap, bumpMap: CAM_TEX.zapB, bumpScale: .8, roughness: .6, color: cols.up, side: THREE.DoubleSide, emissive: cols.up, emissiveIntensity: cols.brillo || 0 }), .8, 1.1);
    const mS = CAM_LUZ(new THREE.MeshStandardMaterial({ color: cols.suela, roughness: .8 }), .6, 1.1);
    [[P.up, mU], [P.sole, mS], [P.ext, P.ext && CAM_LUZ(new THREE.MeshStandardMaterial({ vertexColors: true, color: cols.ext, roughness: .7, emissive: cols.ext, emissiveIntensity: cols.brilloExt || 0 }), .5, 1.1)]].forEach(([geo, m]) => { if (!geo) return; const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; g.add(me) });
    g.scale.setScalar(L); return g };
  return { TIPOS, GEO, W, H, S0, horma, capellada, suelaGeo, partes, M_UP, M_SUELA, M_EXT, M_HILO, G_PUNTADA, uno };
})();

// ================= LOS ZAPATITOS DE MIA (utilería): azules, cordones amarillos, 0,2 m — para el porche y la almohada
const CAM_ZAP_MIA = (() => { const G = new THREE.Group(); G.visible = false; scene.add(G); const cols = { up: "#2f6fe0", suela: "#f4f2ec", ext: "#ffd21e", brillo: .05, brilloExt: .25 };
  const a = CAM_ZAP.uno("ninaz", cols, .2), b = CAM_ZAP.uno("ninaz", cols, .2); a.position.set(-.075, 0, 0); b.position.set(.08, 0, .03); b.rotation.y = .32; G.add(a, b);
  G.poner = (p, ry = 0) => { if (!p) { G.visible = false; return } G.visible = true; const y = p.length === 3 ? p[1] : sueloT(p[0], p[1]), z = p.length === 3 ? p[2] : p[1]; G.position.set(p[0], y, z); G.rotation.set(0, ry, 0) };
  return G })();

// ================= EL PAR DE ZAPATOS GIGANTES (≈ 4 m, como canoas): cuero marrón tibio, costuras gruesas, cordones
const CAM_GIGANTES = (() => { const K = CAM_K, Z = CAM_ZAP, { L, sst, V3, TAU } = K, LZ = 4, G = new THREE.Group(); G.visible = false; scene.add(G);
  const o = { ancho: .36, talon: .34, punta: .21, suela: .1, taco: .05, hueco: .62, lengua: 1, cordon: 6 };
  const S = Z.S0(o) * LZ;                                  // alto de la plantilla (≈ .6 m)
  const M_CUERO = CAM_LUZ(new THREE.MeshStandardMaterial({ map: CAM_TEX.cuero, bumpMap: CAM_TEX.cueroB, bumpScale: 2.2, roughness: .5, color: "#ffe0c0", emissive: "#4a2210", emissiveIntensity: .35 }), .22, 1.6, "#d8c8b0", "#ffa050");
  const M_FORRO = new THREE.MeshStandardMaterial({ color: "#3a2618", roughness: .95, side: THREE.BackSide });
  const M_SUELA = CAM_LUZ(new THREE.MeshStandardMaterial({ color: "#4a2c1a", roughness: .75 }), .2, 1.4, "#d8c8b0");
  const M_RIBETE = CAM_LUZ(new THREE.MeshStandardMaterial({ map: CAM_TEX.cuero, color: "#a8683a", roughness: .55, emissive: "#3a1a08", emissiveIntensity: .3 }), .2, 1.5, "#d8c8b0");
  const M_HILO = CAM_LUZ(new THREE.MeshStandardMaterial({ color: "#efe2c0", roughness: .7, emissive: "#5a4a30", emissiveIntensity: .35 }), .4, .8);
  const M_CORDON = CAM_LUZ(new THREE.MeshStandardMaterial({ color: "#d8aa66", roughness: .7, emissive: "#3a2a10", emissiveIntensity: .3 }), .2, 1.3, "#d8c8b0");
  const M_OJAL = new THREE.MeshStandardMaterial({ color: "#c8a050", metalness: .8, roughness: .3, emissive: "#3a2a10", emissiveIntensity: .3 });
  // punto de la superficie (en metros) y su normal, desde la dirección (xn, yn, zn) de la esfera
  const sup = (xn, yn, zn) => { const d = V3(xn, yn, zn).normalize(), H = q => Z.horma(o, q.x, q.y, q.z, V3()).multiplyScalar(LZ), p = H(d), e = .004;
    const t1 = V3().crossVectors(d, Math.abs(d.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0)).normalize(), t2 = V3().crossVectors(d, t1);
    const n = V3().crossVectors(H(d.clone().addScaledVector(t1, e)).sub(p), H(d.clone().addScaledVector(t2, e)).sub(p)).normalize(); if (n.dot(p.clone().sub(V3(0, S + .5, 0))) < 0) n.negate(); return { p, n } };
  // puntadas en fila sobre una curva de puntos (cada una: capsulita a lo largo de la curva, asomada .03)
  const filaPuntadas = (pts, paso = .2) => { const out = []; let acc = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = a.p.distanceTo(b.p); acc += l; if (acc < paso) continue; acc = 0;
      const t = b.p.clone().sub(a.p).normalize(), m = new THREE.Matrix4().compose(b.p.clone().addScaledVector(b.n, .025), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), t), V3(1, 1, 1)); out.push(m) } return out };
  const zap = lado => { const g = new THREE.Group(); g.position.x = lado * 1.0; G.add(g);
    const up = Z.capellada(o, [80, 48]); up.scale(LZ, LZ, LZ); { const p = up.attributes.position; up.userData.anillo.forEach((v, j) => v.set(p.getX(j), p.getY(j), p.getZ(j))) } up.computeVertexNormals();
    const mUp = new THREE.Mesh(up, M_CUERO); mUp.castShadow = mUp.receiveShadow = true; g.add(mUp);
    const fo = up.clone(); { const p = fo.attributes.position, n = fo.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - n.getX(i) * .07, p.getY(i) - n.getY(i) * .07, p.getZ(i) - n.getZ(i) * .07) } g.add(new THREE.Mesh(fo, M_FORRO));
    const ring = up.userData.anillo, cRing = new THREE.CatmullRomCurve3(ring.slice(0, -1), true);
    const cuello = new THREE.Mesh(new THREE.TubeGeometry(cRing, 120, .1, 10, true), M_RIBETE); cuello.castShadow = true; g.add(cuello);
    const so = Z.suelaGeo(o, 64, 1.06, o.suela * LZ / LZ); so.scale(LZ, LZ, LZ); const mSo = new THREE.Mesh(so, M_SUELA); mSo.castShadow = mSo.receiveShadow = true; g.add(mSo);
    const taco = new THREE.Mesh(new THREE.BoxGeometry(Z.W(o, -.8) * LZ * .8, o.taco * LZ, 1.0), M_SUELA); taco.position.set(0, o.taco * LZ / 2, -1.45); taco.castShadow = true; g.add(taco);
    // vira (welt): cordón de cuero alrededor del borde de la suela
    const contorno = []; for (let k = 0; k < 120; k++) { const a = k / 120 * TAU, zn = Math.cos(a); contorno.push(V3(Math.sin(a) * Z.W(o, zn) / 2 * 1.03 * LZ, S + .02, .5 * zn * 1.01 * LZ)) }
    const vira = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(contorno, true), 160, .075, 8, true), M_RIBETE); vira.castShadow = true; g.add(vira);
    // lengüeta y cordones cruzados con ojales
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, yt = 0; ring.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); yt += p.y / ring.length });
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
    const len = new THREE.SphereGeometry(1, 32, 16); len.scale(hx * .86, .09, hz * .55); len.rotateX(-.28); const mLe = new THREE.Mesh(len, M_CUERO); mLe.position.set(cx, yt + .02, cz + hz * .38); mLe.castShadow = true; g.add(mLe);
    const OJ = [], NC = 6; for (let k = 0; k < NC; k++) for (const s of [-1, 1]) { const zz = cz + hz * (.86 - k * .13), xx = s * hx * .78 * (1 - .12 * k / NC); OJ.push(V3(xx, yt + .1 - k * .03 + (k === NC - 1 ? .02 : 0), zz)) }
    const gOj = new THREE.TorusGeometry(.06, .022, 6, 12); gOj.rotateX(Math.PI / 2); const ojales = new THREE.InstancedMesh(gOj, M_OJAL, OJ.length); OJ.forEach((p, i) => { dummy.position.copy(p); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); ojales.setMatrixAt(i, dummy.matrix) }); g.add(ojales);
    const CG = new THREE.Group(); g.add(CG);
    for (let k = 0; k < NC; k++) { const a = OJ[k * 2], b = OJ[k * 2 + 1], an = k + 1 < NC ? OJ[(k + 1) * 2 + 1] : null, bn = k + 1 < NC ? OJ[(k + 1) * 2] : null;
      const tramo = (p, q) => { const m = p.clone().add(q).multiplyScalar(.5).add(V3(0, .05, 0)), c = new THREE.QuadraticBezierCurve3(p, m, q); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 8, .035, 6), M_CORDON); t.castShadow = true; CG.add(t) };
      if (k === 0) tramo(a, b); if (an) { tramo(a, an); tramo(b, bn) } }
    { const top = OJ[(NC - 1) * 2].clone().add(OJ[(NC - 1) * 2 + 1]).multiplyScalar(.5).add(V3(0, .06, 0)); // moño
      for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([top, top.clone().add(V3(s * .35, .18, .05)), top.clone().add(V3(s * .55, -.05, .12)), top.clone().add(V3(s * .2, -.05, .05)), top]); const t = new THREE.Mesh(new THREE.TubeGeometry(c, 20, .033, 6), M_CORDON); CG.add(t);
        const c2 = new THREE.CatmullRomCurve3([top, top.clone().add(V3(s * .25, -.25, .25)), top.clone().add(V3(s * .4, -.7, .35))]); CG.add(new THREE.Mesh(new THREE.TubeGeometry(c2, 12, .03, 6), M_CORDON)) } }
    // costuras (en orden: vira, puntera, talón, cuello, palas) → se muestran hasta la fracción u
    const filas = [];
    filas.push(contorno.map(p => ({ p: p.clone().add(V3(0, .06, 0)), n: V3(p.x, 0, p.z).normalize() })).concat([{ p: contorno[0].clone().add(V3(0, .06, 0)), n: V3(contorno[0].x, 0, contorno[0].z).normalize() }]));
    { const f = []; for (let k = 0; k <= 60; k++) { const a = L(-1.35, 1.35, k / 60); f.push(sup(Math.sin(a), Math.cos(a) * .9 + .05, .55 + .25 * Math.cos(a))) } filas.push(f) }
    { const f = []; for (let k = 0; k <= 30; k++) f.push(sup(0, L(-.05, .8, k / 30), -1)); filas.push(f) }
    filas.push(ring.slice(0, -1).map(p => { const c = V3(cx, p.y, cz), n = p.clone().sub(c).setY(0).normalize(); return { p: p.clone().addScaledVector(n, .08).add(V3(0, -.22, 0)), n } }));
    for (const s of [-1, 1]) { const f = []; for (let k = 0; k <= 30; k++) { const zn = L(.5, -.35, k / 30); f.push(sup(s * .62, .78, zn)) } filas.push(f) }
    const MP = filas.flatMap(f => filaPuntadas(f, .17)), gP = new THREE.CapsuleGeometry(.028, .1, 3, 6), pun = new THREE.InstancedMesh(gP, M_HILO, MP.length); MP.forEach((m, i) => pun.setMatrixAt(i, m)); pun.castShadow = true; g.add(pun);
    // tirita del talón
    const tir = new THREE.Mesh(new THREE.TorusGeometry(.16, .045, 6, 14, Math.PI), M_RIBETE); const ph = sup(0, .86, -1); tir.position.copy(ph.p).add(V3(0, .1, -.06)); tir.rotation.y = Math.PI / 2; g.add(tir);
    // aguja e hilo en la última puntada (solo sin terminar)
    const aguja = new THREE.Mesh(new THREE.CylinderGeometry(.018, .005, .9, 6), new THREE.MeshStandardMaterial({ color: "#dfe4ea", metalness: .9, roughness: .25, emissive: "#3a4050", emissiveIntensity: .4 })); g.add(aguja);
    const hilo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V3(), V3(0, 1, 0)), 1, .012, 4), M_HILO); g.add(hilo);
    return { g, pun, NP: MP.length, MP, cuello, CG, aguja, hilo, mUp };
  };
  const ZS = [zap(-1), zap(1)];   // [derecho (x−), izquierdo (x+)]
  // recortes de cuero en el piso, carretel
  const REC = (() => { const q = rng(9150), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.5, .35, 1, 0); sh.quadraticCurveTo(.55, .18, 0, 0); const gR = new THREE.ShapeGeometry(sh, 8); gR.rotateX(-Math.PI / 2);
    const m = new THREE.InstancedMesh(gR, new THREE.MeshStandardMaterial({ map: CAM_TEX.cuero, color: "#b07a48", roughness: .6, side: THREE.DoubleSide }), 14);
    for (let i = 0; i < 14; i++) { const a = q() * TAU, r = 2.6 + q() * 1.6; dummy.position.set(Math.cos(a) * r * .8, .02 + i * .002, Math.sin(a) * r); dummy.rotation.set(0, q() * TAU, 0); dummy.scale.setScalar(.5 + q() * .9); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix) } m.receiveShadow = true; G.add(m);
    const car = new THREE.Group(); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .32, 16), M_HILO), c2 = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .04, 16), new THREE.MeshStandardMaterial({ color: "#6a4a2a", roughness: .7 }));
    const c3 = c2.clone(); c2.position.y = .18; c3.position.y = -.18; car.add(c1, c2, c3); car.rotation.z = Math.PI / 2; car.position.set(2.4, .2, 1.2); G.add(car); return { m, car } })();
  const st = { u: 1, worn: [false, false] };
  const API = { G, ZS, LZ, S, o,
    ocultar() { G.visible = false; st.worn = [false, false]; ZS.forEach(z => { z.g.matrixAutoUpdate = true; z.g.position.set(z === ZS[0] ? -1 : 1, 0, 0); z.g.rotation.set(0, 0, 0); z.g.scale.setScalar(1) }) },
    poner(pos, ry = 0, u = 1) { G.visible = true; const y = pos.length === 3 ? pos[1] : sueloT(pos[0], pos[1]), z = pos.length === 3 ? pos[2] : pos[1]; G.position.set(pos[0], y, z); G.rotation.set(0, ry, 0); API.terminado(u); G.updateMatrixWorld(true) },
    terminado(u) { u = Math.max(0, Math.min(1, +u)); st.u = u; const fin = u >= .999;
      ZS.forEach(z => { z.pun.count = Math.round(z.NP * Math.min(1, u * 1.08)); z.cuello.visible = u >= .72; z.CG.visible = u >= .9; z.aguja.visible = z.hilo.visible = !fin;
        if (!fin) { const k = Math.max(0, z.pun.count - 1), m = z.MP[k], p = V3().setFromMatrixPosition(m); z.aguja.position.copy(p).add(V3(.25, .42, .1)); z.aguja.rotation.set(.4, 0, -.5);
          const car = REC.car.position.clone().sub(z.g.position), a = p.clone(), d = car.clone().sub(a); z.hilo.position.copy(a); z.hilo.scale.set(1, d.length(), 1); z.hilo.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()) } });
      REC.m.visible = REC.car.visible = !fin },
    // matriz de mundo donde va el TOBILLO de ese lado adentro del zapato (s 0 = derecho, 1 = izquierdo)
    tobilloW(s, ANK) { G.updateMatrixWorld(true); const z = ZS[s].g; z.updateMatrixWorld(true); return z.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(0, S + ANK + .02, -1.25)) },
    // los zapatos se van con los pies: se pasa la matriz de mundo del tobillo
    seguir(s, Mtob, ANK) { const z = ZS[s].g; if (!G.visible) { G.visible = true; REC.m.visible = REC.car.visible = false } st.worn[s] = true;
      G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(); z.matrixAutoUpdate = false; z.matrix.copy(inv.multiply(Mtob).multiply(new THREE.Matrix4().makeTranslation(0, -(S + ANK + .02), 1.25))); z.matrixWorldNeedsUpdate = true; z.updateMatrixWorld(true) } };
  API.ocultar(); return API })();

// ================= EL CAMINANTE
const CAM = (() => { const K = CAM_K, Z = CAM_ZAP, { L, cl, sst, V3, TAU } = K;
  const HIP = 16.9, HIPC = 7.4, L1 = 8.45, L2 = 8.45, ANK = .55, CAD = .55, PIE_X = 1.0, UA = 8.6, FA = 8.5, STRIDE = 9.2, DUTY = .62, LIFT = 1.6, LEGX = .35;
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const M_PIEL = CAM_LUZ(new THREE.MeshStandardMaterial({ map: CAM_TEX.piel, bumpMap: CAM_TEX.pielB, bumpScale: 1.3, roughness: .62, vertexColors: true, color: "#e4e0da" }), .85, .8);
  const M_PIEL_L = CAM_LUZ(new THREE.MeshStandardMaterial({ map: CAM_TEX.piel, bumpMap: CAM_TEX.pielB, bumpScale: 1.0, roughness: .62, vertexColors: true, color: "#e4e0da" }), .85, .8);
  const M_PIERNA = CAM_LUZ(new THREE.MeshStandardMaterial({ map: CAM_TEX.piel, bumpMap: CAM_TEX.pielB, bumpScale: 1.3, roughness: .6, vertexColors: true }), .85, .8);
  const col = (C, h, k) => C.lerp(new THREE.Color(h), k);
  // ---------- tubos
  const LEG_KEYS = [[0, .1], [.12, .26], [.35, .32], [1.6, .25], [4, .21], [LEGX + L1 - .7, .19], [LEGX + L1, .27], [LEGX + L1 + .8, .2], [LEGX + L1 + 4, .16], [LEGX + L1 + L2 - .3, .17], [LEGX + L1 + L2 + .05, .23], [LEGX + L1 + L2 + .25, .1]];
  const LEG_LEN = LEGX + L1 + L2 + .25;
  const piernas = [0, 1].map(s => { const g = K.tuboGeo(80, 16, (C, sv) => { const d = sv * LEG_LEN; col(C, "#cfd6e2", .5 * Math.exp(-(((d - LEGX - L1) / .7) ** 2))); col(C, "#b8ab9a", .6 * sst(LEGX + L1 + 5, LEG_LEN, d)) });
    const m = new THREE.Mesh(g, M_PIERNA); m.castShadow = m.receiveShadow = true; G.add(m); return { g, m, P: Array.from({ length: 80 }, () => V3()) } });
  const ARM_KEYS = [[0, .08], [.2, .28], [.9, .26], [2.6, .2], [.2 + UA - .4, .16], [.2 + UA, .2], [.2 + UA + .7, .16], [.2 + UA + FA - .5, .11], [.2 + UA + FA, .115], [.2 + UA + FA + .15, .08]];
  const ARM_LEN = .2 + UA + FA + .15;
  const brazos = [0, 1].map(s => { const g = K.tuboGeo(72, 12, (C, sv) => { const d = sv * ARM_LEN; col(C, "#cfd4dc", .45 * Math.exp(-(((d - .2 - UA) / .5) ** 2))); col(C, "#d4cbc2", .4 * sst(ARM_LEN - 2, ARM_LEN, d)) });
    const m = new THREE.Mesh(g, M_PIEL); m.castShadow = m.receiveShadow = true; G.add(m); return { g, m, P: Array.from({ length: 72 }, () => V3()) } });
  const TOR_RX = [[0, 0], [.1, .42], [.5, .6], [.95, .56], [1.45, .5], [2.45, .97], [2.95, .95], [3.35, .44], [3.6, .27], [5.4, .21], [5.75, .16], [5.95, .05]];
  const TOR_RZ = [[0, 0], [.1, .3], [.5, .46], [.95, .42], [1.45, .4], [2.45, .66], [2.95, .6], [3.35, .36], [3.6, .27], [5.4, .21], [5.75, .16], [5.95, .05]];
  const torso = (() => { const g = K.tuboGeo(64, 28, (C, sv, an) => { const d = sv * 5.95; col(C, "#c9cdd6", .25 * sst(3.4, 5, d)); col(C, "#d8d2cc", .3 * sst(.8, -.3, Math.cos(an)) * sst(1.2, 2.6, d)) });
    const m = new THREE.Mesh(g, M_PIEL); m.castShadow = m.receiveShadow = true; G.add(m); return { g, m, P: Array.from({ length: 64 }, () => V3()) } })();
  const radTorso = Lt => (s, an) => { const d = s * Lt, rx = K.llaves(TOR_RX, d), rz = K.llaves(TOR_RZ, d), c = Math.cos(an), sn = Math.sin(an); let r = 1 / Math.sqrt((c / Math.max(rz, 1e-3)) ** 2 + (sn / Math.max(rx, 1e-3)) ** 2);
    if (rx < .06) return r; const back = Math.max(0, -c), front = Math.max(0, c), lado = Math.abs(sn);
    r += .14 * Math.exp(-(((d - 2.5) / .55) ** 2)) * back;                                                      // joroba
    const rib = Math.pow(Math.max(0, Math.cos((d - 1.55 + .22 * front) / .25 * Math.PI)), 4);          // costillas (bajan hacia adelante)
    r += .032 * rib * sst(.45, .9, lado) * (1 - .9 * back) * sst(1.5, 1.8, d) * sst(2.9, 2.55, d);
    r -= .07 * Math.exp(-(((d - 1.35) / .3) ** 2)) * front;                                                    // panza hundida
    r += .05 * Math.pow(Math.max(0, Math.cos(d / .19 * Math.PI)), 6) * Math.exp(-(((an - Math.PI) / .2) ** 2)) * sst(.6, 1, d);   // vértebras
    r += .05 * Math.exp(-(((d - 3.02) / .09) ** 2)) * sst(.3, .9, lado) * front;                                 // clavículas
    r += .028 * (Math.exp(-(((an - .6) / .2) ** 2)) + Math.exp(-(((an - TAU + .6) / .2) ** 2))) * sst(3.5, 3.9, d) * sst(5.6, 5.2, d);   // tendones del cuello
    return r };
  // ---------- cabeza: chica, casi sin cara, cuencas hondas, boquita triste
  const CAB = (() => { const g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position, C = [], c = new THREE.Color();
    const def = (x, y, z) => { const f = sst(.15, .7, z); let X = x * .5 * L(.7, 1, sst(-.75, .2, y)), Y = y * .72, Z = z * .58 * L(.82, 1, sst(-.6, .3, y));
      Z -= .07 * sst(0, .8, -z) * sst(-.3, .6, y); Y += .05 * sst(.3, 1, y);
      let ojo = 0; for (const s of [-1, 1]) { const d2 = ((x - s * .37) / .2) ** 2 + ((y - .08) / .17) ** 2; ojo = Math.max(ojo, Math.exp(-d2 * 1.5)) } Z -= .19 * ojo * f;
      Z += .035 * Math.exp(-(((y - .3) / .07) ** 2)) * Math.exp(-((x / .5) ** 2)) * f;
      for (const s of [-1, 1]) Z -= .05 * Math.exp(-((((x - s * .36) / .15) ** 2) + (((y + .2) / .15) ** 2))) * f;
      Z += .035 * Math.exp(-((x / .07) ** 2) - (((y + .06) / .16) ** 2)) * f;
      const my = -.44 - .07 * (x / .1) ** 2, boca = Math.exp(-(((y - my) / .022) ** 2)) * Math.exp(-((x / .11) ** 4)); Z -= .025 * boca * f;
      return { v: V3(X, Y + .6, Z + .14), ojo: ojo * f, boca: boca * f } };
    for (let i = 0; i < p.count; i++) { const r = def(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, r.v.x, r.v.y, r.v.z); c.set("#f2f0ec"); col(c, "#c6ccd8", .35 * sst(.6, -.2, p.getZ(i) / .7)); col(c, "#2a2c34", sst(.2, .55, r.ojo)); col(c, "#050507", sst(.62, .95, r.ojo)); col(c, "#5a5458", .8 * r.boca); C.push(c.r, c.g, c.b) }
    g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M_PIEL_L); m.castShadow = true; m.matrixAutoUpdate = false; G.add(m);
    const brillo = new THREE.MeshBasicMaterial({ color: "#b8cdf4", transparent: true, opacity: .9 });
    for (const s of [-1, 1]) { const q = def(s * .37, .06, Math.sqrt(1 - .37 * .37 - .06 * .06)).v, b = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), brillo); b.position.copy(q).add(V3(-s * .01, -.02, .035)); m.add(b) }
    return m })();
  // ---------- manos: palma + 4 dedos larguísimos + pulgar (tubos que se rearman al cerrar)
  const DEDOS = [[.17, 1.35, .9], [.06, 1.5, .92], [-.06, 1.42, .91], [-.17, 1.12, .86]];   // x (lado del pulgar = +), largo, z de la raíz
  const manos = [0, 1].map(s => { const sg = s ? -1 : 1, g = new THREE.Group(); g.matrixAutoUpdate = false; G.add(g);   // s 0 derecha: pulgar a +x local; 1 izquierda: a −x
    const pa = new THREE.SphereGeometry(1, 28, 18), p = pa.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * .27 * L(.62, 1, sst(-1, -.1, z)), y * .07 + .02 * Math.exp(-(((z - .85) / .12) ** 2)) * (y > 0 ? 1 : 0), z * .48 + .47) }
    pa.computeVertexNormals(); K.pintar(pa, (c, x, y) => c.set(y < 0 ? "#e2d8d2" : "#f2efea")); const palma = new THREE.Mesh(pa, M_PIEL_L); palma.castShadow = true; g.add(palma);
    const fcol = (C, sv) => { col(C, "#d4ccc0", .5 * sst(.78, 1, sv)); col(C, "#c8c0b8", .4 * (Math.exp(-(((sv - .44) / .04) ** 2)) + Math.exp(-(((sv - .76) / .04) ** 2)))) };
    const ded = [...DEDOS.map(() => K.tuboGeo(26, 12, fcol)), K.tuboGeo(20, 12, fcol)].map(gd => { const m = new THREE.Mesh(gd, M_PIEL_L); m.castShadow = true; g.add(m); return { g: gd, m, P: Array.from({ length: gd.userData.NR }, () => V3()) } });
    return { g, sg, ded, key: "", pinza: V3(), puntas: [] } });
  const dedoPts = (sg, k, c) => { const [x, len, z0] = DEDOS[k], fr = [.44, .32, .24]; let P = V3(sg * x, 0, z0); const pts = [P.clone().add(V3(0, 0, -.12)), P.clone()];
    const dir = V3(sg * (1.5 - k) * .13 * (1 - .6 * c), 0, 1).normalize(); const ang = [.12 + .85 * c, .18 + 1.0 * c, .14 + .7 * c];
    for (let i = 0; i < 3; i++) { dir.applyAxisAngle(V3(1, 0, 0), ang[i]); P = P.clone().addScaledVector(dir, len * fr[i]); pts.push(P) } return pts };
  const pulgarPts = (sg, c) => { const P0 = V3(sg * .2, -.05, .28), d0 = V3(sg * L(.75, .3, c), L(-.2, -.7, c), .62).normalize(), d1 = V3(sg * L(.45, -.45, c), L(-.2, -.6, c), L(.85, .45, c)).normalize(), P1 = P0.clone().addScaledVector(d0, .5);
    return [P0.clone().add(V3(-sg * .06, 0, -.1)), P0, P1, P1.clone().addScaledVector(d1, .45)] };
  const radDedo = (r0, r1) => s => (L(r0, r1, s) + .014 * (Math.exp(-(((s - .44) / .05) ** 2)) + Math.exp(-(((s - .76) / .05) ** 2)))) * (s > .94 ? Math.sqrt(Math.max(0, 1 - ((s - .94) / .06) ** 2)) : 1);
  const armarMano = (M, c) => { const key = c.toFixed(3); if (M.key === key) return; M.key = key; M.puntas = [];
    for (let k = 0; k < 4; k++) { const D = M.ded[k], pts = dedoPts(M.sg, k, c); K.remuestrear(K.cadena(pts, .12), D.P); K.tuboPon(D.g, D.P, V3(0, 1, 0), radDedo(.064, .04), 1); M.puntas.push(D.P[D.P.length - 1].clone()) }
    const D = M.ded[4], pts = pulgarPts(M.sg, c); K.remuestrear(K.cadena(pts, .1), D.P); K.tuboPon(D.g, D.P, V3(0, 1, 0), radDedo(.08, .05), 1); M.puntas.push(D.P[D.P.length - 1].clone());
    M.pinza.copy(M.puntas[0]).add(M.puntas[4]).multiplyScalar(.5) };
  const pinzaLocal = (s, c) => { const M = { sg: s ? -1 : 1 }; const a = dedoPts(M.sg, 0, c), b = pulgarPts(M.sg, c); return a[a.length - 1].clone().add(b[b.length - 1]).multiplyScalar(.5) };
  // ---------- pies descalzos: largos, blancos, dedos largos (origen = tobillo; +z = adelante; la planta en y = −ANK)
  const pies = [0, 1].map(s => { const g = new THREE.Group(); g.matrixAutoUpdate = false; G.add(g);
    const Wp = zn => .34 + .2 * sst(-.6, .75, zn) - .04 * sst(.85, 1, zn), Hp = zn => L(ANK + .3, .24, sst(-.55, .95, zn));
    const pg = new THREE.SphereGeometry(1, 48, 28), p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const xn = p.getX(i), yn = p.getY(i), zn = p.getZ(i), x = xn * Wp(zn);
      let y = yn < 0 ? -ANK + .1 * (1 + yn) : -ANK + .1 + yn * (Hp(zn) - .1); if (yn > 0) { let t = 0; for (let k = 0; k < 5; k++) { const xk = L(-.36, .36, k / 4) * L(.25, 1, sst(-.5, .9, zn)); t += Math.exp(-(((x - xk) / .045) ** 2)) } y += .035 * t * sst(-.4, .3, zn) * yn }
      const z = .9 + zn * 1.45; p.setXYZ(i, x + .09 * Math.exp(-((z / .3) ** 2)) * Math.sign(xn) * sst(.1, .5, yn), y, z) }
    pg.computeVertexNormals(); K.pintar(pg, (c, x, y, z) => { c.set("#f0ede8"); col(c, "#7c7268", sst(-ANK + .09, -ANK + .02, y)); col(c, "#cfc8c0", .4 * sst(1.6, 2.3, z)); col(c, "#c6ccd6", .3 * sst(.1, -.4, z)) });
    const L_ = [[pg]];
    [[-.34, .62, .095], [-.17, .7, .085], [0, .72, .085], [.17, .66, .08], [.34, .78, .11]].forEach(([xx, ln, r]) => { const xr = (s ? -1 : 1) * xx, root = V3(xr, -ANK + .15, 2.2), pts = [root.clone().add(V3(0, 0, -.25)), root, root.clone().add(V3(xr * .08, .06, ln * .5)), root.clone().add(V3(xr * .12, -.08, ln))];
      const tg = K.tuboGeo(16, 8, (C, sv) => { C.set("#efebe6"); col(C, "#a89c8c", .6 * sst(.8, 1, sv)); col(C, "#d8cdb0", .3 * sst(.9, 1, sv)) }), P = Array.from({ length: 16 }, () => V3()); K.remuestrear(K.cadena(pts, .15), P);
      K.tuboPon(tg, P, V3(0, 1, 0), sv => (r + .015 * Math.exp(-(((sv - .55) / .08) ** 2))) * (sv > .9 ? Math.sqrt(Math.max(0, 1 - ((sv - .9) / .1) ** 2)) : 1) * (sv < .08 ? .7 + sv * 3.7 : 1), 1); L_.push([tg]) });
    const m = new THREE.Mesh(K.unir(L_), M_PIEL_L); m.castShadow = m.receiveShadow = true; g.add(m); return { g } });
  // ---------- aguja larga e hilo (coser)
  const AGUJA = new THREE.Mesh(new THREE.CylinderGeometry(.026, .006, 1.3, 8), new THREE.MeshStandardMaterial({ color: "#e4e8ee", metalness: .9, roughness: .22, emissive: "#40485a", emissiveIntensity: .6 })); AGUJA.visible = false; AGUJA.matrixAutoUpdate = false; G.add(AGUJA);
  const HILO = { g: K.tuboGeo(24, 5), P: Array.from({ length: 24 }, () => V3()) }; HILO.m = new THREE.Mesh(HILO.g, Z.M_HILO); HILO.m.visible = false; G.add(HILO.m);

  // ---------- ZAPATOS COSIDOS EN LAS PIERNAS (instanciados por tipo; viven en el mundo para poder caer)
  const Q = rng(9300), MEZCLA = [["bota", .2], ["zapa", .28], ["pantu", .11], ["sandalia", .09], ["nena", .2], ["vestir", .12]];
  const PAL = { bota: ["#5a3a22", "#3a2a1e", "#6e4a2a", "#1e1a18", "#8a6236", "#4a1e1a", "#2a2a2c"], zapa: ["#b02a24", "#22345a", "#d8d4cc", "#2e6a3a", "#d8b02a", "#7a7a80", "#d87a9a", "#5a8ac8", "#e8e4da", "#3a3a40"],
    pantu: ["#d89aa8", "#8a2a2a", "#8a8a90", "#9a8ab8", "#d8ccb0", "#6a8a6a"], sandalia: ["#9a6a3a", "#5a3a22", "#c8a070", "#2a2a2a"], nena: ["#c22a2a", "#18181c", "#e08aa8", "#e0b830", "#3a8a4a", "#7a3a8a", "#e8e0d0"], vestir: ["#141414", "#3a2416", "#5a2a1a", "#2a2a2a"] };
  const SUELAS = { bota: ["#2a1e16", "#1a1a1a", "#4a3020"], zapa: ["#f0ece4", "#e8e4dc", "#2a2a2a", "#d8c8a0"], pantu: ["#b8b0a6", "#6a5a4a"], sandalia: ["#3a2a1e", "#6a4a2a"], nena: ["#f0ece4", "#2a2a2a", "#c8a070"], vestir: ["#1a1412", "#3a2416"] };
  const CORD = ["#f0ece4", "#1a1a1a", "#c8a070", "#d84040", "#f0d040", "#5a8ac8"];
  const ZAPS = [];   // { leg, seg, v, an, tipo, L, roll, tilt, flip, rr, vel, ... }
  const ESP = { leg: 1, seg: 1, v: .245, an: -.6 };   // zona de los especiales (canilla izquierda, adelante-afuera)
  for (let leg = 0; leg < 2; leg++) for (let seg = 0; seg < 2; seg++) { const LL = seg ? L2 : L1, filas = Math.floor(LL / .155), porFila = seg ? 11 : 12;
    for (let f = 0; f < filas; f++) for (let k = 0; k < porFila; k++) { const v = (f + .5 + (Q() - .5) * .35) / filas, an = (k + (f % 2) * .5 + (Q() - .5) * .4) / porFila * TAU;
      if (leg === ESP.leg && seg === ESP.seg && Math.abs(v - ESP.v) * LL < .55) { const da = Math.abs(((an - ESP.an) % TAU + TAU + Math.PI) % TAU - Math.PI); if (da < .8) continue }
      let r = Q(), tipo = "zapa"; for (const [t, p] of MEZCLA) { if (r < p) { tipo = t; break } r -= p }
      const L0 = { bota: [.29, .37], zapa: [.26, .33], pantu: [.26, .31], sandalia: [.24, .3], nena: [.17, .23], vestir: [.28, .33] }[tipo];
      const mq = Q(), modo = mq < .3 ? 0 : mq < .62 ? 4 : mq < .82 ? 1 : mq < .88 ? 2 : 3;   // 0 perfil colgando, 4 perfil parado (como en un estante), 1 boca afuera, 2 suela afuera, 3 punta afuera
      ZAPS.push({ leg, seg, v, an, tipo, L: L(L0[0], L0[1], Q()), modo, lr: Q() < .5 ? 1 : -1, roll: (Q() - .5) * .6, tilt: .12 + Q() * .45, giro: (Q() - .5) * .5, flip: Q() < .16 ? -1 : 1,
        cU: PAL[tipo][Q() * PAL[tipo].length | 0], cS: SUELAS[tipo][Q() * SUELAS[tipo].length | 0], cE: tipo === "nena" ? (Q() < .5 ? "#e8e0d0" : "#1a1a1a") : tipo === "pantu" ? "#ffffff" : CORD[Q() * CORD.length | 0], var: .78 + Q() * .3,
        rr: Q() * .7 + .3 * (1 - (seg ? (1 - v) * .5 : .5 + (1 - v) * .5)), vel: .5 + Q() * 1.7, vt: (Q() - .5) * 1.2, vy: .2 + Q() * 1.3, w: 4 + Q() * 8, ax: V3(Q() - .5, Q() - .5, Q() - .5).normalize(), ladoR: Q() < .3, yawR: Q() * TAU, rolR: Q() < .5 ? 1 : -1 }) } }
  const POR_TIPO = {}; ZAPS.forEach((zp, i) => { (POR_TIPO[zp.tipo] = POR_TIPO[zp.tipo] || []).push(i); zp.k = POR_TIPO[zp.tipo].length - 1 });
  const INST = Object.fromEntries(Object.entries(POR_TIPO).map(([t, lst]) => { const P = Z.GEO[t], ms = [[P.up, Z.M_UP, "cU"], [P.sole, Z.M_SUELA, "cS"], [P.ext, Z.M_EXT, "cE"]].filter(([g]) => g).map(([geo, mat, ck]) => {
      const m = new THREE.InstancedMesh(geo, mat, lst.length), c = new THREE.Color(); lst.forEach((i, k) => { const zp = ZAPS[i]; c.set(zp[ck]).multiplyScalar(ck === "cU" ? zp.var : 1); m.setColorAt(k, c) }); m.instanceColor.needsUpdate = true;
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); return m });
    return [t, ms] }));
  // puntadas: 3 por zapato (dos en los costados del talón, una en la punta)
  const PUNT_LOC = [[-1, -.32], [1, -.32], [1, .3]].map(([sx, zz]) => ({ sx, zz }));
  const PUNT = new THREE.InstancedMesh(Z.G_PUNTADA, Z.M_HILO, ZAPS.length * 3); PUNT.frustumCulled = false; PUNT.visible = false; PUNT.castShadow = true; scene.add(PUNT);
  const PUNT_M = ZAPS.map(zp => PUNT_LOC.map(({ sx, zz }) => { const o = Z.TIPOS[zp.tipo], w = Z.W(o, zz * 2) / 2 * 1.02; return new THREE.Matrix4().compose(V3(sx * w, Z.S0(o) * .5, zz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -sx * Math.PI / 2)), V3(1, 1, 1)) }));
  // los ESPECIALES: zapatitos de Mia (par azul, cordones amarillos) y botas de Mr. Gable (par marrón gastado)
  const especial = (tipo, cols, Lz, sep) => { const g = new THREE.Group(); g.matrixAutoUpdate = false; g.visible = false; scene.add(g); const a = Z.uno(tipo, cols, Lz), b = Z.uno(tipo, cols, Lz); a.position.z = -sep * .53; b.position.set(.015, .01, sep * .53); b.rotation.x = -.08; g.add(a, b);
    const mh = CAM_LUZ(new THREE.MeshStandardMaterial({ color: "#f6f0e0", roughness: .6, emissive: "#6a6250", emissiveIntensity: .5 }), .6, 1);
    for (const sh of [a, b]) for (const { sx, zz } of PUNT_LOC) { const o = Z.TIPOS[tipo], w = Z.W(o, zz * 2) / 2 * 1.02, m = new THREE.Mesh(Z.G_PUNTADA, mh); m.position.set(sx * w, Z.S0(o) * .5, zz); m.rotation.z = -sx * Math.PI / 2; m.scale.setScalar(1.3); sh.add(m) }
    return g };
  const MIA = especial("ninaz", { up: "#1d5cf0", suela: "#f4f2ec", ext: "#ffd21e", brillo: .2, brilloExt: .6 }, .2, .21);
  const GABLE = especial("trabajo", { up: "#7a4c28", suela: "#2a1e16", ext: "#d0a870", brillo: .04 }, .3, .32);
  const ESPS = [{ g: MIA, tilt: -.75, hw: .045, hh: .035, v: .2, an: -.5, L: .2, rr: .35, vel: 1.2, vt: .2, vy: .6, w: 5, ax: V3(.3, 1, .2).normalize(), yawR: .4 }, { g: GABLE, tilt: -.2, hw: .06, hh: .06, v: .29, an: -.68, L: .3, rr: .42, vel: 1.4, vt: -.3, vy: .5, w: 4, ax: V3(1, .4, .1).normalize(), yawR: 2.2 }];

  // ---------- ESTADO
  const st = {};
  const reset = () => Object.assign(st, { on: false, x: 0, z: 0, ry: 0, walk: null, ag: 0, agAuto: 0, mano: [null, null], mira: null, miraU: 0, coser: null, mia: false, calz: [0, 0], puestos: false, gig: false, lluvia: null, sucio: true });
  reset();
  const J = { pie: [{}, {}], cadera: [V3(), V3()], rodilla: [V3(), V3()], tobillo: [V3(), V3()], hombro: [V3(), V3()], codo: [V3(), V3()], muneca: [V3(), V3()], qMano: [new THREE.Quaternion(), new THREE.Quaternion()], curl: [.25, .25] };
  const Qa = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax, a), XA = V3(1, 0, 0), YA = V3(0, 1, 0), ZA = V3(0, 0, 1);
  const ik = (S, T, a, b, pole, oE, oW) => { const d = T.clone().sub(S), dn = d.clone().normalize(); const D = cl(d.length(), Math.abs(a - b) + .05, (a + b) * .9995), x = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - x * x));
    const pp = pole.clone().addScaledVector(dn, -pole.dot(dn)); if (pp.lengthSq() < 1e-8) pp.set(0, 0, -1); pp.normalize(); oE.copy(S).addScaledVector(dn, x).addScaledVector(pp, h); oW.copy(S).addScaledVector(dn, D) };
  const ladoS = l => l === "izq" || l === "L" || l === "left" || l === -1 ? 1 : 0;   // −1/"izq" = izquierdo (x+), +1/"der" = derecho (x−)
  const aLocal = p => G.worldToLocal(V3(p[0], p[1], p[2]));
  // marco de una pierna (para coser zapatos): punto, tangente, frente, binormal en (seg, v)
  const marcoPierna = (leg, seg, v, Jx = J) => { const A = seg ? Jx.rodilla[leg] : Jx.cadera[leg], B = seg ? Jx.tobillo[leg] : Jx.rodilla[leg], T = B.clone().sub(A).normalize(), F = Jx.fwd.clone().addScaledVector(T, -Jx.fwd.dot(T)).normalize(), Bn = V3().crossVectors(T, F);
    const d = LEGX + (seg ? L1 + v * L2 : v * L1); return { p: A.clone().lerp(B, v), T, F, B: Bn, r: K.llaves(LEG_KEYS, d) } };
  const matZapato = (zp, Jx, out) => { const M = marcoPierna(zp.leg, zp.seg, zp.v, Jx), c = Math.cos(zp.an), s = Math.sin(zp.an), rad = M.F.clone().multiplyScalar(c).addScaledVector(M.B, s), al = M.T.clone().multiplyScalar(zp.flip || 1);
    let xA, yA, zA = al.clone(); const m = zp.modo || 0;
    if (m === 0) { xA = rad.clone().multiplyScalar(zp.lr); yA = V3().crossVectors(zA, xA) } else if (m === 1) { yA = rad.clone(); xA = V3().crossVectors(yA, zA) } else if (m === 2) { yA = rad.clone().negate(); xA = V3().crossVectors(yA, zA) }
    else if (m === 4) { yA = al.clone().negate(); zA = V3().crossVectors(al, rad).normalize().multiplyScalar(zp.lr || 1); xA = V3().crossVectors(yA, zA) }
    else { zA = rad.clone().multiplyScalar(.8).addScaledVector(al, .6).normalize(); yA = al.clone().negate().addScaledVector(zA, zA.dot(al)).normalize(); xA = V3().crossVectors(yA, zA) }
    if (m !== 3) { const ax = V3().crossVectors(rad, al).normalize(), q = Qa(ax, -(zp.tilt || 0)); xA.applyQuaternion(q); yA.applyQuaternion(q); zA.applyQuaternion(q) }
    const qr = Qa(rad, zp.giro || 0).multiply(Qa(zA.clone(), zp.roll || 0)); xA.applyQuaternion(qr); yA.applyQuaternion(qr); zA.applyQuaternion(qr);
    const o = zp.tipo ? Z.TIPOS[zp.tipo] : null, hw = o ? Z.W(o, 0) / 2 : (zp.hw || .06), hh = o ? (Z.S0(o) + Z.H(o, 0)) / 2 : (zp.hh || .03), Lz = zp.L;
    const prof = (Math.abs(xA.dot(rad)) * hw + Math.abs(yA.dot(rad)) * hh + Math.abs(zA.dot(rad)) * .5) * Lz;
    const p = M.p.clone().addScaledVector(rad, M.r * .88 + prof * (zp.tipo ? .45 : .8)).addScaledVector(yA, -hh * Lz);
    return out.makeBasis(xA.normalize().multiplyScalar(Lz), yA.normalize().multiplyScalar(Lz), zA.normalize().multiplyScalar(Lz)).setPosition(p) };

  // ---------- EL ESQUELETO (puro: depende solo de st). Coordenadas locales de G.
  function esqueleto() {
    const W = st.walk; let ph0 = 0; if (W) ph0 = ((W.t * W.vel / STRIDE) % 1 + 1) % 1;
    const agC = st.coser ? .28 * sst(0, 1, st.coser.u) : 0, ag = cl(st.ag + st.agAuto + agC), e = ag * ag * (3 - 2 * ag);
    const INS = CAM_GIGANTES.S;
    // pies
    for (let s = 0; s < 2; s++) { const sx = s ? 1 : -1, P = J.pie[s]; P.p = V3(sx * PIE_X, ANK, 0); P.pitch = 0; P.yaw = sx * -.05; P.alza = 0;
      if (W) { const ph = ((ph0 + s * .5) % 1 + 1) % 1, A = STRIDE * DUTY / 2; if (ph < DUTY) P.p.z = A - 2 * A * ph / DUTY; else { const k = (ph - DUTY) / (1 - DUTY), kk = k * k * (3 - 2 * k); P.p.z = -A + 2 * A * kk; P.alza = Math.pow(Math.sin(Math.PI * k), .85); P.p.y += LIFT * P.alza; P.pitch = .55 * Math.sin(Math.PI * k) - .1 * Math.sin(TAU * k) } }
      if (st.puestos) P.p.y += INS;
      const u = st.calz[s]; if (u > 0 && st.gig) { const Mw = CAM_GIGANTES.tobilloW(s, ANK), Ml = G.matrix.clone().invert().multiply(Mw), T = V3().setFromMatrixPosition(Ml), fz = V3(0, 0, 1).transformDirection(Ml), yawT = Math.atan2(fz.x, fz.z);
        const k1 = sst(0, .45, u), k2 = sst(.4, 1, u), arriba = T.clone().add(V3(0, 2.7, 0)).addScaledVector(fz, -.7);
        P.p.lerp(arriba, k1).lerp(T, k2); P.pitch = L(L(P.pitch, .8, k1), 0, k2); P.yaw = L(P.yaw, yawT, k1); P.calz = k2 } else P.calz = 0 }
    const pie = J.pie;
    // cadera y torso
    let bob = 0, sway = 0, yawW = 0, rollW = 0; if (W) { bob = -.32 * (.5 + .5 * Math.cos(4 * Math.PI * (ph0 - .06))); sway = -.3 * Math.cos(TAU * (ph0 - .31)); yawW = .06 * Math.sin(TAU * ph0); rollW = .045 * Math.cos(TAU * (ph0 - .31)) }
    const sube = s => st.puestos ? INS : pie[s].calz * INS;
    let hx = (pie[0].p.x + pie[1].p.x) / 2 + sway, hz = (pie[0].p.z + pie[1].p.z) / 2 * .5;
    for (let s = 0; s < 2; s++) { const u = st.calz[s]; if (u > 0 && u < 1) hx += (pie[1 - s].p.x - hx) * .4 * Math.sin(Math.PI * u) }
    const H = V3(hx, (sube(0) + sube(1)) / 2 + L(HIP, HIPC, e) + bob * (1 - e), hz - .5 * e);
    const lean = st.lean || { yaw: 0, roll: 0, pitch: 0 };
    const qP = Qa(YA, yawW + lean.yaw).multiply(Qa(XA, .12 + .78 * e + lean.pitch)).multiply(Qa(ZA, rollW + lean.roll));
    const qA = qP.clone().multiply(Qa(XA, .25 + .3 * e + agC * .5)), S1 = H.clone().add(V3(0, 1.3, 0).applyQuaternion(qA));
    const qB = qA.clone().multiply(Qa(XA, .35 + .25 * e + agC * .5)).multiply(Qa(YA, -yawW * .6)), C = S1.clone().add(V3(0, 1.3, 0).applyQuaternion(qB));
    const Nb = C.clone().add(V3(0, .15, .2).applyQuaternion(qB)), qN1 = qB.clone().multiply(Qa(XA, .3 + .15 * e)), N1 = Nb.clone().add(V3(0, 1.1, 0).applyQuaternion(qN1));
    let qN2 = qN1.clone().multiply(Qa(XA, -.55 + .45 * e)), Hb = N1.clone().add(V3(0, 1.1, 0).applyQuaternion(qN2)), qH = qN2.clone().multiply(Qa(XA, -.38 - .05 * e));
    if (st.mira && st.miraU > 0) { const T = aLocal(st.mira), Hc = Hb.clone().add(V3(0, .6, .14).applyQuaternion(qH)), fw = ZA.clone().applyQuaternion(qH), want = T.sub(Hc).normalize();
      let qr = new THREE.Quaternion().setFromUnitVectors(fw, want); const an = 2 * Math.acos(cl(qr.w, -1, 1)); if (an > 1.3) qr = new THREE.Quaternion().slerp(qr, 1.3 / an); qr = new THREE.Quaternion().slerp(qr, cl(st.miraU));
      const qh = new THREE.Quaternion().slerp(qr, .45); qN2 = qh.clone().multiply(qN2); Hb = N1.clone().add(V3(0, 1.1, 0).applyQuaternion(qN2)); qH = qr.clone().multiply(qH) }
    Object.assign(J, { H, qP, qA, qB, S1, C, Nb, N1, qN1, qN2, Hb, qH, e, fwd: ZA.clone().applyQuaternion(Qa(YA, yawW + lean.yaw)), bottom: H.clone().add(V3(0, -.55, 0).applyQuaternion(qP)) });
    // piernas
    const qYaw = Qa(YA, yawW + lean.yaw);
    for (let s = 0; s < 2; s++) { const sx = s ? 1 : -1; J.cadera[s].copy(H).add(V3(sx * CAD, -.15, 0).applyQuaternion(qP)); const pole = V3(sx * .15, .05, -1).applyQuaternion(qYaw);
      ik(J.cadera[s], pie[s].p, L1, L2, pole, J.rodilla[s], J.tobillo[s]) }
    // brazos
    for (let s = 0; s < 2; s++) { const sx = s ? 1 : -1; J.hombro[s].copy(C).add(V3(sx * 1.0, -.3, -.05).applyQuaternion(qB));
      const sw = W ? .2 * Math.sin(TAU * ph0 + (s ? 0 : Math.PI)) : 0; let v = V3(sx * .07, -1, .08).normalize().applyAxisAngle(XA, -sw).applyQuaternion(qYaw);
      let Wt = J.hombro[s].clone().addScaledVector(v, (UA + FA) * .985), hd = v.clone().applyAxisAngle(V3(1, 0, 0).applyQuaternion(qYaw), -.6), curl = .28;
      if (e > 0) { const g = V3(sx * 1.9, 1.15, 3.6).applyQuaternion(qYaw).add(V3(H.x, 0, H.z)); Wt.lerp(g, e); hd.lerp(V3(sx * .15, -.45, 1).applyQuaternion(qYaw).normalize(), e).normalize(); curl = L(curl, .12, e) }
      let pole = V3(sx * .6, .3 + 1.2 * e, -1).applyQuaternion(qYaw);
      // coser: la izquierda sostiene la canilla, la derecha cose
      if (st.coser && st.coser.u > 0) { const k = sst(0, .7, st.coser.u), M = marcoPierna(ESP.leg, ESP.seg, s ? .1 : ESPS[0].v, J), rad = M.F.clone().multiplyScalar(Math.cos(ESPS[0].an)).addScaledVector(M.B, Math.sin(ESPS[0].an));
        let tg, dir; if (s) { tg = M.p.clone().addScaledVector(rad, M.r + .55).addScaledVector(M.F, .1); dir = rad.clone().negate().add(V3(0, -.5, 0)).normalize() }
        else { const c = ((st.coser.t / 1.7) % 1 + 1) % 1, pin = c < .35 ? sst(0, .35, c) : c < .5 ? 1 : 1 - sst(.5, 1, c), arco = c >= .5 ? Math.sin(Math.PI * sst(.5, 1, c)) : 0;
          const P0 = M.p.clone().addScaledVector(rad, M.r + .85), out = M.p.clone().addScaledVector(rad, M.r + 1.6 + 1.4 * arco).add(V3(0, .9 * arco, 0)).addScaledVector(M.T, -.3 * arco);
          tg = out.lerp(P0, pin); dir = rad.clone().negate().lerp(rad.clone().add(V3(0, .6, 0)), c >= .5 ? .7 : 0).normalize(); J.coserC = c; J.coserP = P0; J.coserRad = rad }
        J.coserPunto = M.p.clone().addScaledVector(rad, M.r);
        const q = new THREE.Quaternion().setFromRotationMatrix(manoBase(dir, J.fwd)), wr = tg.clone().sub(pinzaLocal(s, s ? .7 : .85).applyQuaternion(q));
        Wt.lerp(wr, k); hd.lerp(dir, k).normalize(); curl = L(curl, s ? .7 : .85, k); pole.lerp(V3(sx * 1.2, 1.4, .2).applyQuaternion(qYaw), k) }
      const mn = st.mano[s]; if (mn && mn.u > 0) { const k = sst(0, .6, mn.u), cc = L(.08, .68, sst(.6, 1, mn.u)), T = aLocal(mn.p), dr = T.clone().sub(J.hombro[s]).setY(0).normalize(), dir = dr.clone().multiplyScalar(.45).add(V3(0, -1, 0)).normalize();
        const q = new THREE.Quaternion().setFromRotationMatrix(manoBase(dir, J.fwd)), wr = T.clone().sub(pinzaLocal(s, cc).applyQuaternion(q));
        Wt.lerp(wr, k); hd.lerp(dir, k).normalize(); curl = L(curl, cc, k); pole.lerp(V3(sx * 1.2, 1.1, -.4).applyQuaternion(qYaw), k); J.manoT = J.manoT || []; J.manoT[s] = wr }
      J.qMano[s].setFromRotationMatrix(manoBase(hd, J.fwd)); J.curl[s] = curl;
      ik(J.hombro[s], Wt, UA, FA, pole, J.codo[s], J.muneca[s]) }
  }
  const manoBase = (dir, fwd) => { const z = dir.clone().normalize(), x0 = V3(0, 1, 0).cross(fwd).normalize(); if (Math.abs(x0.dot(z)) > .95) x0.copy(fwd); const y = V3().crossVectors(z, x0).normalize(), x = V3().crossVectors(y, z).normalize(); return new THREE.Matrix4().makeBasis(x, y, z) };
  // resuelve: si una mano no llega, se inclina/agacha solo
  function resolver() { st.agAuto = 0; st.lean = { yaw: 0, roll: 0, pitch: 0 }; esqueleto();
    for (let s = 0; s < 2; s++) { const mn = st.mano[s]; if (!mn || mn.u <= 0) continue; const k = sst(0, .6, mn.u), T = aLocal(mn.p), dx = T.x - J.H.x, dz = T.z - J.H.z;
      st.lean.yaw += cl(Math.atan2(dx, Math.max(.5, dz + 3)) * .5, -.7, .7) * k; st.lean.roll += cl(-dx * .05, -.3, .3) * k;
      for (let it = 0; it < 14; it++) { esqueleto(); if (J.manoT && J.manoT[s] && J.manoT[s].distanceTo(J.hombro[s]) < (UA + FA) * .985) break; st.agAuto += .08 * k } }
    esqueleto(); st.sucio = true }

  // ---------- MALLAS (se rearman justo antes de dibujar, una vez por cambio)
  const _m4 = new THREE.Matrix4(), _m4b = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = V3(), _s = V3(), CERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const mundoDe = (Mloc, out) => out.multiplyMatrices(G.matrixWorld, Mloc);
  // lluvia: caída analítica con dos rebotes y reposo
  const caida = (dt, p0, vx, vz, vy0, yg) => { const g = 9.8, h = Math.max(0, p0.y - yg), T1 = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h)) / g, vI = g * T1 - vy0, b1 = .3 * vI, T2 = 2 * b1 / g, b2 = .3 * b1, T3 = 2 * b2 / g, TS = .35;
    let y, d; if (dt < T1) { y = p0.y + vy0 * dt - .5 * g * dt * dt; d = dt } else if (dt < T1 + T2) { const t = dt - T1; y = yg + b1 * t - .5 * g * t * t; d = T1 + .45 * t } else if (dt < T1 + T2 + T3) { const t = dt - T1 - T2; y = yg + b2 * t - .5 * g * t * t; d = T1 + .45 * T2 + .2 * t }
    else { const t = Math.min(TS, dt - T1 - T2 - T3); y = yg; d = T1 + .45 * T2 + .2 * T3 + .08 * (t - t * t / (2 * TS)) }
    return { p: V3(p0.x + vx * d, Math.max(yg, y), p0.z + vz * d), T1, Tf: T1 + T2 + T3, F: T1 + .45 * T2 + .2 * T3 + .08 * TS / 2 } };
  const MDONDE = new THREE.Matrix4();
  let J0 = null;   // esqueleto de reposo (para la lluvia)
  const asegurarJ0 = () => { if (J0) return; const keep = { ...st }; reset(); st.on = true; esqueleto(); J0 = { cadera: J.cadera.map(v => v.clone()), rodilla: J.rodilla.map(v => v.clone()), tobillo: J.tobillo.map(v => v.clone()), fwd: J.fwd.clone() }; Object.assign(st, keep); esqueleto() };
  const lluviaZ = (Mloc, zp, rest, out, L_ = 1) => { // Mloc: matriz local de reposo del zapato; devuelve la matriz de mundo cayendo (o null si sigue cosido)
    const R = st.lluvia; if (!R || R.u < zp.rr) return null; const dt = Math.max(0, R.t - R.t0 - zp.rr * R.dur);
    _m4b.multiplyMatrices(MDONDE, Mloc); const p0 = V3().setFromMatrixPosition(_m4b), q0 = new THREE.Quaternion(), s0 = V3(); _m4b.decompose(_v, q0, s0);
    const out0 = V3().setFromMatrixColumn(_m4b, 1).setY(0); if (out0.lengthSq() < 1e-6) out0.set(1, 0, 0); out0.normalize(); const tg = V3(-out0.z, 0, out0.x);
    let vx = out0.x * zp.vel + tg.x * zp.vt, vz = out0.z * zp.vel + tg.z * zp.vt; const yR = rest ? rest : 0, yg = sueloT(p0.x, p0.z) + yR;
    let c = caida(1e9, p0, vx, vz, zp.vy, yg);
    if (zp.dest) { vx = (zp.dest[0] - p0.x) / c.F; vz = (zp.dest[1] - p0.z) / c.F } else if (Math.abs(R.dx) < 6.5) { const xf = c.p.x; if (Math.abs(xf) > 5.4) { const k = Math.max(0, (Math.sign(xf) * 5.4 - p0.x) / (xf - p0.x || 1e-6)); vx *= k; vz *= k } }
    c = caida(dt, p0, vx, vz, zp.vy, yg); const kR = sst(c.T1 - .1, c.Tf + .25, dt), qt = q0.clone().multiply(Qa(zp.ax, zp.w * Math.min(dt, c.T1 + .35))), qr = Qa(YA, zp.yawR);
    if (zp.ladoR) qr.multiply(Qa(ZA, zp.rolR * Math.PI / 2)); qt.slerp(qr, kR);
    out.compose(c.p, qt, s0); return { M: out, dt, fin: c.p } };
  const mallas = () => { if (!st.sucio) return; st.sucio = false;
    const vis = st.on, R = st.lluvia; G.visible = vis;
    Object.values(INST).forEach(ms => ms.forEach(m => m.visible = vis || !!R)); PUNT.visible = vis; MIA.visible = (vis || !!R) && st.mia; GABLE.visible = vis || !!R;
    if (!vis && !R) return;
    G.updateMatrixWorld(true);
    { const des = R ? sst(.15, 1, R.u) * sst(0, 1.2, R.t - R.t0 - .6) : 0; M_PIERNA.color.set("#5e564e").lerp(new THREE.Color("#ffffff"), des); M_PIERNA.userData.camU.uCamRimK.value = L(.35, .85, des) }
    if (R) { const [x, z, ry] = R.donde; MDONDE.compose(V3(x, sueloT(x, z), z), Qa(YA, ry), V3(1, 1, 1)); R.dx = x }
    if (vis) {
      // piernas
      for (let s = 0; s < 2; s++) { const Pn = piernas[s], up = J.cadera[s].clone().sub(J.rodilla[s]).normalize(), pts = K.cadena([J.cadera[s].clone().addScaledVector(up, LEGX), J.cadera[s], J.rodilla[s], J.tobillo[s], J.tobillo[s].clone().add(V3(0, -.25, 0))], .8);
        K.remuestrear(pts, Pn.P); K.tuboPon(Pn.g, Pn.P, J.fwd, (sv) => { const d = sv * LEG_LEN; let r = K.llaves(LEG_KEYS, d); return r }) }
      // brazos
      for (let s = 0; s < 2; s++) { const B = brazos[s], dA = J.codo[s].clone().sub(J.hombro[s]).normalize(), dF = J.muneca[s].clone().sub(J.codo[s]).normalize(), pts = K.cadena([J.hombro[s].clone().addScaledVector(dA, -.2), J.hombro[s], J.codo[s], J.muneca[s], J.muneca[s].clone().addScaledVector(ZA.clone().applyQuaternion(J.qMano[s]), .15)], .5);
        K.remuestrear(pts, B.P); const sx = s ? 1 : -1; K.tuboPon(B.g, B.P, V3(sx, 0, 0).applyQuaternion(J.qP), sv => K.llaves(ARM_KEYS, sv * ARM_LEN) * (1 + .12 * Math.exp(-(((sv * ARM_LEN - .2 - UA) / .3) ** 2)))) }
      // torso
      { const top = J.Hb.clone().add(V3(0, .3, .05).applyQuaternion(J.qH)), cu = new THREE.CatmullRomCurve3([J.bottom, J.H, J.S1, J.C, J.Nb, J.N1, J.Hb, top], false, "centripetal"), pts = cu.getPoints(160);
        const Lt = K.remuestrear(pts, torso.P), fP = ZA.clone().applyQuaternion(J.qP), fC = ZA.clone().applyQuaternion(J.qB), fH = ZA.clone().applyQuaternion(J.qH);
        K.tuboPon(torso.g, torso.P, s => s < .55 ? fP.clone().lerp(fC, s / .55) : fC.clone().lerp(fH, (s - .55) / .45), radTorso(Lt), 4) }
      // cabeza, manos, pies
      CAB.matrix.compose(J.Hb, J.qH, V3(1, 1, 1)); CAB.matrixWorldNeedsUpdate = true;
      for (let s = 0; s < 2; s++) { const M = manos[s]; armarMano(M, J.curl[s]); M.g.matrix.compose(J.muneca[s], J.qMano[s], V3(1, 1, 1)); M.g.matrixWorldNeedsUpdate = true;
        const P = J.pie[s]; pies[s].g.matrix.compose(J.tobillo[s], Qa(YA, P.yaw).multiply(Qa(XA, P.pitch)), V3(1, 1, 1)); pies[s].g.matrixWorldNeedsUpdate = true }
      // aguja e hilo
      const co = st.coser && st.coser.u > .3; AGUJA.visible = HILO.m.visible = !!co;
      if (co) { const pz = manos[0].pinza.clone().applyMatrix4(manos[0].g.matrix), c = J.coserC, d = c < .5 ? J.coserRad.clone().negate() : J.coserRad.clone().add(V3(0, .4, 0)).normalize();
        AGUJA.matrix.compose(pz.clone().addScaledVector(d, .3), new THREE.Quaternion().setFromUnitVectors(YA, d), V3(1, 1, 1)); AGUJA.matrixWorldNeedsUpdate = true;
        const ojo = pz.clone().addScaledVector(d, -.33), a = J.coserPunto, m = ojo.clone().add(a).multiplyScalar(.5).add(V3(0, -.25 - .3 * ojo.distanceTo(a) * .2, 0));
        new THREE.QuadraticBezierCurve3(ojo, m, a).getPoints(23).forEach((p, i) => HILO.P[i].copy(p)); K.tuboPon(HILO.g, HILO.P, YA, () => .016, 1) }
      G.updateMatrixWorld(true) }
    // zapatos cosidos (o lloviendo)
    asegurarJ0();
    const MT = new THREE.Matrix4(), MW = new THREE.Matrix4(), M0 = new THREE.Matrix4(), MP = new THREE.Matrix4();
    ZAPS.forEach((zp, i) => { const ms = INST[zp.tipo]; let suelto = null;
      if (R) { matZapato(zp, J0, M0); const o = Z.TIPOS[zp.tipo]; suelto = lluviaZ(M0, zp, zp.ladoR ? Z.W(o, 0) / 2 * zp.L * .95 : 0, MW) }
      if (suelto) { if (vis && suelto.dt < .25) { matZapato(zp, J, MT); mundoDe(MT, MP); const k = sst(0, .25, suelto.dt), pa = V3().setFromMatrixPosition(MP); const pb = V3(), qb = new THREE.Quaternion(), sb = V3(); MW.decompose(pb, qb, sb); const qa = new THREE.Quaternion().setFromRotationMatrix(_m4.extractRotation(MP)); MW.compose(pa.lerp(pb, k), qa.slerp(qb, k), sb) }
        ms.forEach(m => m.setMatrixAt(zp.k, MW)); for (let j = 0; j < 3; j++) PUNT.setMatrixAt(i * 3 + j, CERO) }
      else if (vis) { matZapato(zp, J, MT); mundoDe(MT, MW); ms.forEach(m => m.setMatrixAt(zp.k, MW)); for (let j = 0; j < 3; j++) PUNT.setMatrixAt(i * 3 + j, _m4.multiplyMatrices(MW, PUNT_M[i][j])) }
      else ms.forEach(m => m.setMatrixAt(zp.k, CERO)) });
    Object.values(INST).forEach(ms => ms.forEach(m => m.instanceMatrix.needsUpdate = true)); PUNT.instanceMatrix.needsUpdate = true;
    ESPS.forEach((E, k) => { if (k === 0 && !st.mia) return; const zp = { leg: ESP.leg, seg: ESP.seg, v: E.v, an: E.an, L: 1, modo: 4, lr: 1, roll: 0, tilt: E.tilt, giro: 0, flip: 1, tipo: null, hw: E.hw, hh: E.hh };
      let MWe = null; if (R) { matZapato(zp, J0, M0); E.dest = k === 0 ? R.mia : null; const r = lluviaZ(M0, { ...E, dest: E.dest }, 0, MW); if (r) { MWe = MW; E.fin = r.fin } }
      if (!MWe) { if (!vis) { E.g.visible = false; return } matZapato(zp, J, MT); MWe = mundoDe(MT, MW) }
      E.g.matrix.copy(MWe); E.g.matrixWorldNeedsUpdate = true; E.g.updateMatrixWorld(true) });
    // zapatos gigantes puestos
    for (let s = 0; s < 2; s++) if (vis && (st.puestos || (J.pie[s].calz > .999 && st.gig))) { pies[s].g.updateMatrixWorld(true); CAM_GIGANTES.seguir(s, pies[s].g.matrixWorld.clone(), ANK) } };
  { const _ob = scene.onBeforeRender; scene.onBeforeRender = function (...a) { if (_ob) _ob.apply(this, a); try { mallas() } catch (err) { console.error("CAM mallas", err) } } }

  // ---------- API
  const W3 = v => G.localToWorld(v.clone()).toArray();
  const API = { G, PASO: STRIDE, LIFT, ALTO: 22, J,
    reset() { reset(); G.visible = false; CAM_GIGANTES.ocultar(); CAM_ZAP_MIA.poner(null); st.sucio = true; resolver() },
    poner(x, z, ry = 0) { st.on = true; st.x = x; st.z = z; st.ry = ry; G.position.set(x, sueloT(x, z), z); G.rotation.set(0, ry, 0); G.updateMatrixWorld(true); resolver() },
    caminar(t, vel = 2.2) { st.walk = { t: +t || 0, vel }; resolver() },
    agacharse(u) { st.ag = cl(+u || 0); resolver() },
    mano(l, p, u = 1) { const s = ladoS(l); st.mano[s] = p ? { p: p.slice(), u: cl(+u || 0) } : null; resolver(); return API.manoW(l) },
    mirar(p, u = 1) { st.mira = p && p.length === 3 ? p.slice() : null; st.miraU = cl(+u); resolver() },
    coser(t, u = 1) { st.coser = { t: +t || 0, u: cl(+u) }; resolver() },
    zapatosNinia(on) { st.mia = !!on; st.sucio = true },
    gigantes(pos, ry = 0, u = 1) { if (!pos) { CAM_GIGANTES.ocultar(); st.gig = false } else { CAM_GIGANTES.poner(pos, ry, u); st.gig = true } resolver() },
    calzar(l, u) { st.calz[ladoS(l)] = cl(+u || 0); resolver() },
    puestos(on) { st.puestos = !!on; resolver() },
    lluvia(t0, t, u, o = {}) { st.lluvia = { t0: +t0, t: +t, u: cl(+u), dur: o.dur || 2.4, mia: o.mia || null, donde: o.donde || [st.x, st.z, st.ry], dx: 0 }; st.sucio = true },
    zapatoNiniaW() { const E = ESPS[0], keep = st.lluvia, R = keep || { t0: 0, mia: null, donde: [st.x, st.z, st.ry] }; st.lluvia = { ...R, t: 1e4, u: 1, dur: 2.4, dx: R.donde[0] };
      MDONDE.compose(V3(R.donde[0], sueloT(R.donde[0], R.donde[1]), R.donde[1]), Qa(YA, R.donde[2]), V3(1, 1, 1)); asegurarJ0();
      const M0 = matZapato({ leg: ESP.leg, seg: ESP.seg, v: E.v, an: E.an, L: 1, modo: 4, lr: 1, roll: 0, tilt: E.tilt, giro: 0, flip: 1, tipo: null, hw: E.hw, hh: E.hh }, J0, new THREE.Matrix4()), r = lluviaZ(M0, { ...E, dest: R.mia, rr: 0 }, 0, new THREE.Matrix4());
      st.lluvia = keep; st.sucio = true; return [r.fin.x, sueloT(r.fin.x, r.fin.z), r.fin.z] },
    zapMia(p, ry = 0) { CAM_ZAP_MIA.poner(p, ry) },
    // getters de cámara (mundo)
    cabezaW() { return W3(J.Hb.clone().add(V3(0, .6, .14).applyQuaternion(J.qH))) },
    caraW(d = 3, ang = 0, dy = 0) { const c = J.Hb.clone().add(V3(0, .6, .14).applyQuaternion(J.qH)), f = V3(Math.sin(ang), 0, Math.cos(ang)).applyQuaternion(J.qH); f.y = 0; f.normalize(); return W3(c.addScaledVector(f, d).add(V3(0, dy, 0))) },
    manoW(l = "der") { const s = ladoS(l), M = manos[s]; armarMano(M, J.curl[s]); return W3(M.pinza.clone().applyQuaternion(J.qMano[s]).add(J.muneca[s])) },
    pieW(l = "der") { const s = ladoS(l), P = J.pie[s]; return W3(J.tobillo[s].clone().add(V3(0, -ANK, 1.1).applyQuaternion(Qa(YA, P.yaw).multiply(Qa(XA, P.pitch))))) },
    rodillaW(l = "der") { return W3(J.rodilla[ladoS(l)]) },
    zapatosNiniaW() { if (st.lluvia && st.mia && st.lluvia.u >= ESPS[0].rr) { st.sucio = true; mallas(); return MIA.getWorldPosition(V3()).toArray() } const M = marcoPierna(ESP.leg, ESP.seg, ESPS[0].v); return W3(M.p.addScaledVector(M.F.clone().multiplyScalar(Math.cos(ESPS[0].an)).addScaledVector(M.B, Math.sin(ESPS[0].an)), M.r + .12)) },
    botasGableW() { if (st.lluvia && st.lluvia.u >= ESPS[1].rr) { st.sucio = true; mallas(); return GABLE.getWorldPosition(V3()).toArray() } const M = marcoPierna(ESP.leg, ESP.seg, ESPS[1].v); return W3(M.p.addScaledVector(M.F.clone().multiplyScalar(Math.cos(ESPS[1].an)).addScaledVector(M.B, Math.sin(ESPS[1].an)), M.r + .15)) },
    alto() { return J.Hb.clone().add(V3(0, 1.35, .1).applyQuaternion(J.qH)).y },
    _st: st, _mallas: () => { st.sucio = true; mallas() } };
  API.reset(); return API })();

// el estado se limpia en cada cuadro (los cuadros se renderizan desordenados): se cuelga de mundoReset
{ const _mr0 = mundoReset; mundoReset = function () { _mr0(); CAM.reset() } }

// alto REAL del piso en (x, z) (veredas, porches, escalones): rayo hacia abajo contra el mundo, sin el Caminante ni sus utilerías
const CAM_PISO = (x, z) => { const rc = new THREE.Raycaster(new THREE.Vector3(x, 30, z), new THREE.Vector3(0, -1, 0), 0, 45); rc.camera = cam; const fuera = [CAM.G, CAM_ZAP_MIA, CAM_GIGANTES.G];
  const vis = o => { for (let q = o; q; q = q.parent) { if (!q.visible || fuera.includes(q)) return false } return true };
  const h = rc.intersectObjects(scene.children, true).find(h => h.object.isMesh && !h.object.isInstancedMesh && vis(h.object) && !(h.object.material && h.object.material.transparent) && h.point.y < 6);
  return h ? h.point.y : sueloT(x, z) };
// ================= PRUEBA (?probaCam): t = 0…9 elige una vista fija («vista=x,y,z,tx,ty,tz,fov» la pisa)
function CAM_PRUEBA(t, Q) { const k = Math.floor(t + 1e-4), f = (n, d) => Q.has(n) ? +Q.get(n) : d;
  ALL.forEach(c => { c.g.visible = false }); const pon = (c, x, z, ry, cara) => { ponerP(c, x, z, ry); setFace(c, cara) };
  const chicos = (cara = "terror") => { pon(ME, CASA[0], CASA[1], Math.PI, cara); pon(TIB, -.4, 16.6, Math.PI, "shock") };
  let V = null, foco = [0, 0, 0];
  const PORCHE = [-5.55, 13.2];
  switch (k) {
    case 0: { CAM.poner(7, -60, 0); CAM.mirar([-1.6, 1.5, 16], .7); chicos(); V = [[-1.6, 1.75, 16], [2.5, 10.5, -50], 52]; foco = [7, 8, -60]; break }        // tan alto como la iglesia
    case 1: { const tt = t * 1.0; CAM.poner(.3, -7 + 0 * tt, 0); CAM.caminar(1.15, 2.2); CAM.zapatosNinia(true); chicos(); V = [[-1.6, 1.5, 16], [0, 12.5, -7], 64]; foco = [0, 6, -7]; break }   // en la calle, caminando hacia la casa
    case 2: { CAM.poner(0, 0, 0); CAM.zapatosNinia(true); const m = CAM.zapatosNiniaW(), g = CAM.botasGableW(); const c = [(m[0] + g[0]) / 2, (m[1] + g[1]) / 2, (m[2] + g[2]) / 2]; V = [[c[0] + 2.2, c[1] + .6, c[2] + 2.6], c, 46]; foco = c; break }   // piernas de cerca
    case 3: { CAM.poner(-.6, 6.5, 0); const u = f("cu", .64), tg = [PORCHE[0], CAM_PISO(PORCHE[0], PORCHE[1]) + .01, PORCHE[1]]; const h = CAM.mano("der", tg, u); CAM.mirar(tg, 1); CAM.zapMia(u < .95 ? [h[0] + .05, tg[1], h[2] + .1] : [h[0], h[1] - .12, h[2]], .4);
      pon(ME, -1.2, 18.6, Math.PI - .5, "terror"); V = [[-2.9, 1.1, 16.6], [-5.4, 1.3, 13.2], 50]; foco = tg; break }   // la mano agarra los zapatitos del porche
    case 4: { CAM.poner(0, 4, 0); CAM.gigantes([0, 4], 0, 1); CAM.calzar("der", f("cc", 1)); CAM.calzar("izq", f("cc", 1)); CAM.agacharse(f("ca", 1)); CAM.zapatosNinia(true); CAM.mirar([-1.6, 1.5, 16], .5);
      chicos("shock"); V = [[2.2, 2.0, 22.5], [0, 4.6, 3], 62]; foco = [0, 4, 4]; break }   // agachado, con los pies en los zapatos gigantes
    case 5: { CAM.poner(0, -2, 0); CAM.gigantes([0, -2], 0, 1); CAM.calzar("der", 1); CAM.calzar("izq", 1); CAM.zapatosNinia(true); const tt = f("ct", 1.5); CAM.lluvia(0, tt, Math.min(1, tt / 2.4), { mia: [-.6, 14.8] });
      pon(ME, -3.4, 15.2, Math.PI, "terror"); pon(TIB, -.6, 15.4, Math.PI, "shock"); V = [[1.2, 1.5, 21], [0, 8.5, -2], 64]; foco = [0, 6, -2]; break }   // la lluvia de zapatos
    case 6: { CAM.poner(0, -4, 0); CAM.caminar(.6, 2.2); CAM.zapatosNinia(true); chicos(); V = [[14, 30, 20], [0, 9, -4], 52]; foco = [0, 8, -4]; break }   // vista alta
    case 7: { CAM.poner(0, -2, 0); CAM.gigantes([0, -2], 0, 1); CAM.calzar("der", 1); CAM.calzar("izq", 1); CAM.zapatosNinia(true); CAM.lluvia(0, 8, 1, { mia: [-.6, 14.8] }); const m = CAM.zapatoNiniaW();
      pon(TIB, m[0] - .1, m[2] + .65, Math.PI, "shock"); pon(ME, CASA[0] - .6, CASA[1] + .9, Math.PI, "shock"); V = [[1.6, 2.4, 22], [-.5, 1.6, 10], 56]; foco = m; break }   // después de la lluvia
    case 8: { CAM.poner(0, 0, 0); CAM.zapatosNinia(true); CAM.coser(t * 1.7, 1); const p = CAM.zapatosNiniaW(); CAM.mirar(p, 1); V = [[p[0] + 3.4, p[1] + .9, p[2] + 3.6], [p[0] - .2, p[1] + .7, p[2]], 52]; foco = p; break }   // cose los zapatitos
    case 9: { CAM.poner(0, -2, 0); CAM.caminar(f("cw", 1.35), 2.2); CAM.zapatosNinia(true); V = [[5.6, 1.6, 21], [0, 8.5, -3], 62]; foco = [0, 6, -2]; break }   // zancada de costado
    default: { CAM.poner(0, 0, 0); V = [[0, 12, 40], [0, 10, 0], 55] }
  }
  const VQ = Q.get("vista"); if (VQ) { const v = VQ.split(",").map(Number); V = [v.slice(0, 3), v.slice(3, 6), v[6] || 50] }
  cam.position.set(...V[0]); cam.lookAt(...V[1]); cam.fov = V[2]; cam.updateProjectionMatrix();
  const LX = [...lucesCerca(foco, 4), ...lucesCerca(cam.position.toArray(), 3)]; lights(LX); POST.tapa = null; return true }
if (new URLSearchParams(location.search).has("camDbg")) setTimeout(() => window.MAPA = () => { const o = {}; mundoReset(); CAM.poner(0, 0, 0); o.parado = { alto: CAM.alto(), cabeza: CAM.cabezaW(), manoD: CAM.manoW("der"), pieI: CAM.pieW("izq"), rodI: CAM.rodillaW("izq"), mia: CAM.zapatosNiniaW(), gable: CAM.botasGableW() };
  mundoReset(); CAM.poner(0, 0, 0); CAM.agacharse(1); o.agachado = { alto: CAM.alto(), cabeza: CAM.cabezaW(), manoD: CAM.manoW("der") };
  mundoReset(); CAM.poner(0, 0, 0); CAM.gigantes([0, 0], 0, 1); CAM.calzar("der", 1); CAM.calzar("izq", 1); CAM.agacharse(1); o.agachadoZap = { alto: CAM.alto(), cabeza: CAM.cabezaW(), pieD: CAM.pieW("der") };
  mundoReset(); CAM.poner(-.6, 6.5, 0); o.mano = CAM.mano("der", [-5.55, 0, 13.2], 1);
  mundoReset(); CAM.poner(0, -2, 0); o.miaCae = CAM.zapatoNiniaW(); return o }, 0);
