// ================= «NOBODY WEARS RED»: EL ESTANQUE Y LA RANA GIGANTE (al norte de Puddlewick) — y el INTERIOR DE LA BOCA =================
// Todo procedural y pintado en canvas, nada descargado. Ejes: norte = −z; el pueblo mira al norte, al estanque.
// ESTANQUE: centro (0, −175), radio ≈ 38 m, agua verde-azulada saturada con reflejo de cielo de día (envMap propio), olas animadas,
//   nenúfares (algunos con flor), juncos y totoras alrededor de la orilla, orilla de barro mojado y pasto. RANA_YW = nivel del agua.
// LA RANA (RANA): orgánica (malla de ≈ 64 mil vértices sacada de una SDF suave: lomo, cabeza, papada, montículos de los ojos, ancas),
//   piel verde mojada (clearcoat) con verrugas, manchas oscuras, franja clara a los costados, panza y papada amarillo pálido,
//   ojos dorados enormes con pupila horizontal y párpados, tímpanos, narinas, brazos y manos de dedos con ventosas, una boca ancha
//   (labios) que se abre mostrando el interior rojo-rosado, y la LENGUA rosada pegajosa (tubo con punta gorda) que llega ≈ 200 m.
// API (todo seguro de llamar cada cuadro; el estado se limpia solo cada cuadro desde mundoReset — llamar lengua() AL FINAL):
//   RANA.asomar(u)      0 = solo los ojos sobre el agua … 1 = cabeza y lomo afuera (≈ 28 m sobre el agua), con goteo y ondas
//   RANA.boca(u)        0 cerrada … 1 bien abierta (la mandíbula baja ≈ 40° y la cabeza se echa un poco atrás)
//   RANA.ojos(u)        0 cerrados … 1 abiertos (por defecto 1) · RANA.parpadeo(t) parpadeo automático (cada ≈ 3,4 s)
//   RANA.mirar([x,y,z], u)  gira los ojos hacia un punto (u = cuánto, 0 … 1)
//   RANA.garganta(t, u) infla la papada (u = fuerza; late con t)
//   RANA.lengua(u, [x,y,z], enrollar = 0, { alto, radio } = {})  u 0 … 1 estira la lengua de la boca al blanco por un arco que pasa
//       por arriba de los techos (alto del medio = max(26, punta + 8) m, o el que se pase); enrollar 0 … 1 enrosca la punta alrededor
//       del blanco (radio ≈ 1,15 m). Si la boca está casi cerrada la abre a .5. Devuelve [x,y,z] de la punta.
//   RANA.lenguaPunto(s) [x,y,z] a la fracción s (0 boca … 1 punta) del largo de la lengua de este cuadro (para colgar personajes)
//   cámara: RANA.cabezaW() centro de la cabeza · RANA.bocaW() centro de la boca (entre los labios) · RANA.ojoW(lado) frente del ojo
//           (lado −1 oeste, +1 este) · RANA.alto() alto actual de la cabeza sobre el agua (≈ 28 con asomar 1) · RANA.YW, RANA.G
// INTERIOR (RANA_DENTRO): set aparte en (600, 0, 0) con piso propio (OJO: ahí sueloT/PISO no sirven: usar RANA_DENTRO.pisoY y enAire).
//   Cueva de carne roja-rosada brillante ≈ 30 m de ancho, paladar con costillas, brillo rojo cálido; montaña de manzanas rojas, rosas,
//   bufandas y juguetes rojos, un GRANERO ROJO de verdad (techo a la holandesa, guardas blancas), silla y mesita de Mr. Pike.
//   RANA_DENTRO.mostrar(true) (oculto por defecto, se limpia cada cuadro) · sillaW() asiento (sillaRy = 0: mira a +z, a la entrada)
//   entradaW() donde caen Toby y Mia · graneroW() frente del granero · manzanasW() cima de la montaña de manzanas · pisoY(x, z)
//   (no mover SOL hasta allá: la cueva no proyecta sombra a propósito, así el sol la sigue iluminando)
// RANA_GLOBO: globo rojo de prueba (RANA_GLOBO.poner([x,y,z], manoXYZ?)); oculto cada cuadro.
// Prueba: ?probaRana&t… (ver RANA_PRUEBA al final: t 0…9 = vistas fijas; ra rb rg rl re pisan asomar/boca/garganta/lengua/enrollar).
// Además: ENV "dia" (mañana dorada, cielo azul saturado) y nubes blancas de día en lejos() (antes venían con la montaña).
const RANA_POZO = { x: 0, z: -175, R: 38 };
const RANA_YW = (() => { let m = 1e9; for (let k = 0; k < 96; k++) { const a = k / 96 * 6.283; m = Math.min(m, ALT_T(RANA_POZO.x + Math.cos(a) * (RANA_POZO.R + 6), RANA_POZO.z + Math.sin(a) * (RANA_POZO.R + 6))) } return m - .5 })();
const RANA_K = (() => {
  const L = (a, b, k) => a + (b - a) * k;
  const h3 = (i, j, k) => { let n = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(k | 0, 1440662683)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 };
  const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w);
    return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) };
  const f3 = (x, y, z, o = 4) => { let s = 0, A = .5, F = 1, N = 0; for (let q = 0; q < o; q++) { s += A * n3(x * F + q * 31.7, y * F - q * 17.1, z * F + q * 7.3); N += A; A *= .5; F *= 2.07 } return s / N };
  // une geometrías [geo, matriz?] conservando color por vértice (las que no tienen color van en blanco)
  const unirC = list => { const gs = list.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (!q.attributes.normal) q.computeVertexNormals();
      if (!q.attributes.color) q.setAttribute("color", new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(1), 3)); if (!q.attributes.uv) q.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q });
    const n = gs.reduce((a, q) => a + q.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
    gs.forEach(q => { pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); col.set(q.attributes.color.array, o * 3); uv.set(q.attributes.uv.array, o * 2); o += q.attributes.position.count });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g };
  const pintar = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), C = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(C, p.getX(i), p.getY(i), p.getZ(i), i); c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g };
  const color1 = (g, h) => { const c = new THREE.Color(h); return pintar(g, C => C.copy(c)) };
  // UV en metros por proyección según la cara (para cajas y extrusiones con texturas que se repiten)
  const uvCaja = (g0, tile = 1) => { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v; if (ax >= ay && ax >= az) { u = p.getZ(i); v = p.getY(i) } else if (az >= ay) { u = p.getX(i); v = p.getY(i) } else { u = p.getX(i); v = p.getZ(i) } uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g };
  // tubo de radio variable que se reescribe en el lugar (lengua, brazos, labios): NR anillos de M lados
  const tuboGeo = (NR, M, conColor) => { const g = new THREE.BufferGeometry(), n = NR * (M + 1), idx = [], uv = new Float32Array(n * 2);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let i = 0; i < NR; i++) for (let j = 0; j <= M; j++) { const k = i * (M + 1) + j; uv[k * 2] = j / M; uv[k * 2 + 1] = i / 4 }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); if (conColor) g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    for (let i = 0; i < NR - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b) } g.setIndex(idx); g.userData = { NR, M }; return g };
  const _T = new THREE.Vector3(), _N = new THREE.Vector3(), _B = new THREE.Vector3(), _D = new THREE.Vector3(), _P = new THREE.Vector3();
  const tuboEscribir = (g, P, rad) => { const { NR, M } = g.userData, pos = g.attributes.position.array, nor = g.attributes.normal.array; let Np = null;
    for (let i = 0; i < NR; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(NR - 1, i + 1)]; _T.subVectors(b, a); if (_T.lengthSq() < 1e-10) _T.set(0, 0, 1); _T.normalize();
      if (!Np) { _N.set(0, 1, 0); if (Math.abs(_T.y) > .9) _N.set(1, 0, 0); _N.addScaledVector(_T, -_N.dot(_T)).normalize(); Np = _N.clone() } else { _N.copy(Np).addScaledVector(_T, -Np.dot(_T)); if (_N.lengthSq() < 1e-8) _N.set(1, 0, 0); _N.normalize(); Np.copy(_N) }
      _B.crossVectors(_T, _N); const s = i / (NR - 1);
      for (let j = 0; j <= M; j++) { const an = j / M * 6.283185, r = rad(s, an, i); _D.copy(_N).multiplyScalar(Math.cos(an)).addScaledVector(_B, Math.sin(an)); _P.copy(P[i]).addScaledVector(_D, r); const k = (i * (M + 1) + j) * 3;
        pos[k] = _P.x; pos[k + 1] = _P.y; pos[k + 2] = _P.z; nor[k] = _D.x; nor[k + 1] = _D.y; nor[k + 2] = _D.z } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); return g };
  // mapa de normales a partir de una altura pintada (tileable)
  const normalDe = (N, dibujar, S = 5, rep = [1, 1]) => { const c = mk(N, N), g = c.getContext("2d"); dibujar(g, N); const d = g.getImageData(0, 0, N, N).data, H = (x, y) => d[((((y % N) + N) % N) * N + (((x % N) + N) % N)) * 4] / 255;
    const o = mk(N, N), go = o.getContext("2d"), im = go.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * S, dy = (H(x, y + 1) - H(x, y - 1)) * S, l = Math.hypot(dx, dy, 1), k = (y * N + x) * 4;
      im.data[k] = (-dx / l * .5 + .5) * 255; im.data[k + 1] = (dy / l * .5 + .5) * 255; im.data[k + 2] = (1 / l * .5 + .5) * 255; im.data[k + 3] = 255 }
    go.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t };
  // dibuja una mancha repetida en los bordes (para texturas tileables)
  const tile = (g, N, x, y, f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) f(x + ox, y + oy) };
  return { L, n3, f3, unirC, pintar, color1, uvCaja, tuboGeo, tuboEscribir, normalDe, tile, V3: (x, y, z) => new THREE.Vector3(x, y, z), col: h => new THREE.Color(h) };
})();
// cielo de día para los reflejos (agua, piel mojada, ojos): degradé azul saturado, nubes blancas, sol cálido, abajo pasto
const RANA_CIELO = (() => { const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uS: { value: new THREE.Vector3(.7, .4, .6).normalize() } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `uniform vec3 uS; varying vec3 vD; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
      void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(vec3(.50, .74, .98), vec3(.08, .32, .86), smoothstep(0., .55, y));
        vec2 q = d.xz / (abs(y) + .25) * 2.; float cl = n(q) * .5 + n(q * 2.1 + 3.) * .3 + n(q * 4.3 + 7.) * .2; cl = smoothstep(.56, .78, cl) * smoothstep(.03, .22, y); c = mix(c, vec3(1., .99, .96), cl * .85);
        float m = max(dot(d, uS), 0.); c += vec3(1., .88, .66) * (pow(m, 500.) * 10. + pow(m, 24.) * .22);
        c = mix(c, vec3(.22, .40, .16), smoothstep(.0, -.1, y)); gl_FragColor = vec4(c, 1.); }` })));
  const pm = new THREE.PMREMGenerator(R), rt = pm.fromScene(es, 0, .1, 100); pm.dispose(); return rt.texture })();

// ================= EL ESTANQUE: orilla (barro → pasto), agua, nenúfares, juncos y totoras
const RANA_ESTANQUE = (() => { const K = RANA_K, { x: PX, z: PZ, R: RR } = RANA_POZO, YW = RANA_YW, sst = sstH, G = new THREE.Group(); scene.add(G);
  const orillaY = (x, z) => { const d = Math.hypot(x - PX, z - PZ), tg = ALT_T(x, z); if (d < RR - 3) return YW - 3; if (d < RR) return K.L(YW - 3, YW - .25, sst(RR - 3, RR, d));
    const sh = YW - .25 + 1.0 * sst(RR, RR + 5, d) + .12 * Math.sin(Math.atan2(z - PZ, x - PX) * 7); return K.L(sh, tg + .1, sst(RR + 4, RR + 24, d)) };
  // el piso del pueblo se hunde bajo la orilla (la malla del pueblo es de 4 m acá)
  { const p = TERRENO.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x - PX, z - PZ) < RR + 21) p.setY(i, Math.min(p.getY(i), orillaY(x, z) - .4)) }
    p.needsUpdate = true; TERRENO.geometry.computeVertexNormals() }
  // lo que el pueblo ya había puesto sobre el piso viejo (pasto, piedras, árboles secos…) baja con la orilla o se esconde si queda en el agua
  { const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), cero = new THREE.Vector3(0, 0, 0), saltar = new Set([TERRENO, LEJOS_T.G, G]);
    const nuevoY = (x, z, y) => { const d = Math.hypot(x - PX, z - PZ); if (d > RR + 24) return null; const oy = orillaY(x, z); if (d < RR + 1.8 || oy < YW + .12) return -1e9; return y + (oy + .4 - ALT_T(x, z)) * (1 - sst(RR + 20, RR + 24, d)) };
    scene.children.forEach(o => { if (saltar.has(o)) return; o.traverse(m => { if (m.isInstancedMesh) { m.updateWorldMatrix(true, false); if (!m.matrixWorld.equals(new THREE.Matrix4())) return; let cambio = false;
        for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); m4.decompose(p, q4, s4); const ny = nuevoY(p.x, p.z, p.y); if (ny === null) continue; cambio = true; if (ny < -1e8) m4.compose(p, q4, cero); else { p.y = ny; m4.compose(p, q4, s4) } m.setMatrixAt(i, m4) } if (cambio) m.instanceMatrix.needsUpdate = true }
      else if ((m.isMesh || m.isSprite) && m.parent === scene && (m.position.x || m.position.z)) { const ny = nuevoY(m.position.x, m.position.z, m.position.y); if (ny === null) return; if (ny < -1e8) m.visible = false; else m.position.y = ny } });
      if (o.isGroup && o !== G && (o.position.x || o.position.z)) { const ny = nuevoY(o.position.x, o.position.z, o.position.y); if (ny !== null) { if (ny < -1e8) o.visible = false; else o.position.y = ny } } }) }
  // malla polar de la orilla (misma textura que el piso; color: barro mojado → pasto verde fuerte → el color del piso)
  { const RS = []; for (let d = RR - 4; d < RR + 9; d += .45) RS.push(d); for (let d = RR + 9; d <= RR + 27; d += 1) RS.push(d);
    const NA = 400, pos = [], col = [], uv = [], idx = [], cM = K.col("#4a3826"), cM2 = K.col("#6e5536"), cP = K.col("#4e9a2a"), cP2 = K.col("#7cbc3c"), c = new THREE.Color(), cs = new THREE.Color();
    RS.forEach(d => { for (let j = 0; j <= NA; j++) { const a = j / NA * 6.283, x = PX + Math.cos(a) * d, z = PZ + Math.sin(a) * d, y = orillaY(x, z); pos.push(x, y, z); uv.push(x / 6, z / 6);
      const n1 = K.f3(x * .08, 0, z * .08, 3), n2 = K.f3(x * .3, 5, z * .3, 2), lim = RR + 2.2 + 1.6 * (n1 - .5) * 2;
      c.copy(cM).lerp(cM2, sst(RR, lim, d) * .8 + (n2 - .5) * .3); const pa = sst(lim - .6, lim + 1.2, d); c.lerp(n2 > .5 ? cP2 : cP, pa);
      const sc = colorSueloT(x, z); cs.setRGB(sc[0], sc[1], sc[2]); c.lerp(cs, sst(RR + 12, RR + 26, d)); col.push(c.r, c.g, c.b) } });
    for (let i = 0; i < RS.length - 1; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b) }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(Math.floor(RS.length / 2) * (NA + 1)) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t } g.computeVertexNormals() }
    const m = new THREE.Mesh(g, M_TIERRA); m.receiveShadow = true; G.add(m);
    // franja de barro mojado (brilla) justo en la orilla
    const gb = new THREE.RingGeometry(RR - .5, RR + 3.2, 200, 6); gb.rotateX(-Math.PI / 2); const pb = gb.attributes.position; for (let i = 0; i < pb.count; i++) { const x = pb.getX(i) + PX, z = pb.getZ(i) + PZ; pb.setXYZ(i, x, orillaY(x, z) + .04, z) } gb.computeVertexNormals();
    const mb = new THREE.Mesh(gb, new THREE.MeshStandardMaterial({ color: "#5a4430", roughness: .25, metalness: 0, transparent: true, opacity: .55, envMap: RANA_CIELO, envMapIntensity: .6, depthWrite: false })); mb.renderOrder = 1; G.add(mb) }
  // el agua: verde-azulada saturada, olas finas animadas (mapa de normales), reflejo del cielo
  const T_OLAS = K.normalDe(512, (g, N) => { const q = rng(7101); g.fillStyle = "#808080"; g.fillRect(0, 0, N, N);
    for (let k = 0; k < 900; k++) { const x = q() * N, y = q() * N, s = 5 + q() * 34, cl = q() < .5; K.tile(g, N, x, y, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, cl ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.22)"); gr.addColorStop(1, "rgba(128,128,128,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(X, Y, s, s * .6, .3, 0, 7); g.fill() }) } }, 3, [5, 5]);
  const M_AGUA = new THREE.MeshStandardMaterial({ color: "#0f8c80", roughness: .07, metalness: .02, envMap: RANA_CIELO, envMapIntensity: .62, normalMap: T_OLAS, normalScale: new THREE.Vector2(.16, .16), emissive: "#06584e", emissiveIntensity: .3 });
  const AG = new THREE.Mesh(new THREE.CircleGeometry(RR + 3.2, 160), M_AGUA); AG.rotation.x = -Math.PI / 2; AG.position.set(PX, YW, PZ); AG.receiveShadow = true;
  AG.onBeforeRender = () => { const t = AMB.t || 0; T_OLAS.offset.set(t * .012, t * .007) }; G.add(AG);
  // NENÚFARES (hoja con la muesca, nervaduras) y algunas flores rosadas; lejos del cuerpo de la rana
  const enRana = (x, z) => ((x - PX) / 27) ** 2 + ((z - (PZ + 5)) / 31) ** 2 < 1;
  { const T_HOJA = tex(256, 256, (g, w, h) => { const q = rng(7110); const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, "#5fae2c"); gr.addColorStop(.8, "#3f8a22"); gr.addColorStop(1, "#8cc43e"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(170,220,110,.55)"; g.lineWidth = 2; for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283; g.beginPath(); g.moveTo(w / 2, h / 2); g.quadraticCurveTo(w / 2 + Math.cos(a + .2) * w * .25, h / 2 + Math.sin(a + .2) * h * .25, w / 2 + Math.cos(a) * w * .5, h / 2 + Math.sin(a) * h * .5); g.stroke() }
      for (let k = 0; k < 300; k++) { g.fillStyle = q() < .5 ? "rgba(30,70,15,.18)" : "rgba(200,240,120,.15)"; g.beginPath(); g.arc(q() * w, q() * h, 2 + q() * 6, 0, 7); g.fill() } });
    const gH = new THREE.CircleGeometry(1, 30, .35, 2 * Math.PI - .7); gH.rotateX(-Math.PI / 2); { const p = gH.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, .05 * r * r) } gH.computeVertexNormals() }
    const q = rng(7111), L = []; for (let k = 0; k < 4000 && L.length < 95; k++) { const a = q() * 6.283, d = RR * (.35 + .62 * Math.sqrt(q())), x = PX + Math.cos(a) * d, z = PZ + Math.sin(a) * d; if (enRana(x, z)) continue; if (K.f3(x * .07, 2, z * .07, 2) < .42) continue; if (L.some(([X, Z, s]) => Math.hypot(X - x, Z - z) < s + 1.2)) continue; L.push([x, z, .9 + q() * 1.5]) }
    const iH = new THREE.InstancedMesh(gH, new THREE.MeshStandardMaterial({ map: T_HOJA, roughness: .32, envMap: RANA_CIELO, envMapIntensity: .5, side: THREE.DoubleSide }), L.length), cc = new THREE.Color();
    L.forEach(([x, z, s], i) => { dummy.position.set(x, YW + .04, z); dummy.rotation.set(0, q() * 6.283, 0); dummy.scale.set(s, s, s); dummy.updateMatrix(); iH.setMatrixAt(i, dummy.matrix); const v = .85 + q() * .3; iH.setColorAt(i, cc.setRGB(v, v * (.95 + q() * .1), v * .9)) }); iH.receiveShadow = true; G.add(iH);
    // flores: dos coronas de pétalos (conos) rosado-blancas con centro amarillo
    const gP = new THREE.SphereGeometry(1, 8, 6); gP.scale(.12, .05, .32); gP.translate(0, 0, .28); const FL = [];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) FL.push([K.color1(gP.clone(), r ? "#ffd6e6" : "#ff8fbf"), TM(0, .06 + r * .07, 0, -.55 - r * .35, k / 8 * 6.283 + r * .4, 0, 1 - r * .25)]);
    FL.push([K.color1(new THREE.SphereGeometry(.11, 10, 8), "#ffd23a"), TM(0, .16, 0)]); const gF = K.unirC(FL);
    const NF = Math.min(14, L.length), iF = new THREE.InstancedMesh(gF, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: "#ff9ac0", emissiveIntensity: .12 }), NF);
    for (let i = 0; i < NF; i++) { const [x, z, s] = L[(i * 7) % L.length]; dummy.position.set(x + .2 * s, YW + .07, z + .1 * s); dummy.rotation.set(0, q() * 6, 0); dummy.scale.setScalar(2.6 + q()); dummy.updateMatrix(); iF.setMatrixAt(i, dummy.matrix) } G.add(iF) }
  // JUNCOS (hojas finas dobladas) y TOTORAS (tallo + salchicha marrón) en grupos alrededor de la orilla
  { const gJ = new THREE.PlaneGeometry(.12, 1, 1, 5); gJ.translate(0, .5, 0); { const p = gJ.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * .92)); p.setZ(i, .18 * y * y) } gJ.computeVertexNormals() }
    const q = rng(7120), PJ = [], PT = []; for (let k = 0; k < 60000 && PJ.length < 4200; k++) { const a = q() * 6.283, d = RR + (q() - .45) * 5, x = PX + Math.cos(a) * d, z = PZ + Math.sin(a) * d, cl = K.f3(Math.cos(a) * 9, 1, Math.sin(a) * 9, 3);
      if (cl < .46) continue; const sur = z > PZ + RR * .55 && Math.abs(x - PX) < 22; if (sur && q() < .6) continue; const yb = Math.max(YW - .3, Math.min(orillaY(x, z), YW + 1.2)); PJ.push([x, yb, z, (1.4 + q() * 1.9) * (sur ? .7 : 1)]); if (q() < .07) PT.push([x, yb, z, 2.2 + q() * 1.1]) }
    const iJ = new THREE.InstancedMesh(gJ, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .6, side: THREE.DoubleSide }), PJ.length), cc = new THREE.Color();
    PJ.forEach(([x, y, z, h], i) => { dummy.position.set(x, y, z); dummy.rotation.set((q() - .5) * .3, q() * 6.283, (q() - .5) * .3); dummy.scale.set(1 + q() * .8, h, 1); dummy.updateMatrix(); iJ.setMatrixAt(i, dummy.matrix); const v = q(); iJ.setColorAt(i, cc.set(v < .4 ? "#4f9a2c" : v < .8 ? "#6db53a" : "#a8b84a")) }); iJ.castShadow = true; G.add(iJ);
    const gT = new THREE.CylinderGeometry(.035, .05, 1, 5); gT.translate(0, .5, 0); const gC = new THREE.CapsuleGeometry(.12, .5, 4, 10); gC.translate(0, 1.02, 0);
    const iT = new THREE.InstancedMesh(gT, new THREE.MeshStandardMaterial({ color: "#5d9a32", roughness: .7 }), PT.length), iC = new THREE.InstancedMesh(gC, new THREE.MeshStandardMaterial({ color: "#7a4a22", roughness: .85 }), PT.length);
    PT.forEach(([x, y, z, h], i) => { dummy.position.set(x, y, z); dummy.rotation.set((q() - .5) * .16, q() * 6, (q() - .5) * .16); dummy.scale.set(1, h, 1); dummy.updateMatrix(); iT.setMatrixAt(i, dummy.matrix); dummy.scale.set(1, 1, 1); dummy.position.y = y + h - 1.02 + .02; dummy.updateMatrix(); iC.setMatrixAt(i, dummy.matrix) }); G.add(iT, iC) }
  // los pinos del bosque de lejos que caían en el estanque o tapaban la vista desde la calle se esconden
  { const m4 = new THREE.Matrix4(), p = new THREE.Vector3(); LEJOS_T.pinos.forEach(m => { for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); p.setFromMatrixPosition(m4);
      if (Math.hypot(p.x - PX, p.z - PZ) < RR + 30 || (Math.abs(p.x - PX) < 48 && p.z < -122 && p.z > PZ - RR - 10)) { m4.scale(new THREE.Vector3(0, 0, 0)); m.setMatrixAt(i, m4) } } m.instanceMatrix.needsUpdate = true }) }
  return { G, AG, orillaY, YW };
})();

// ================= LA RANA
const RANA = (() => { const K = RANA_K, V3 = K.V3, L = K.L, sst = sstH, { f3, n3 } = K, YW = RANA_YW, SC = 1.12, FX = RANA_POZO.x, FZ = RANA_POZO.z + 3;
  // ---------- la forma (unión suave de elipsoides; unidades locales, y = 0 = el agua con asomar 1; +z = hacia el pueblo)
  const sdE = (px, py, pz, cx, cy, cz, rx, ry, rz) => { const x = (px - cx) / rx, y = (py - cy) / ry, z = (pz - cz) / rz, k0 = Math.hypot(x, y, z), k1 = Math.hypot(x / rx, y / ry, z / rz); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1 };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25 };
  const OJO_C = [8.9, 20.0, 5.9], OJO_R = 4.4;
  const sdf = (x, y, z) => { const ax = Math.abs(x); let d = sdE(x, y, z, 0, 5, -13, 15.5, 10.5, 17);
    d = smin(d, sdE(x, y, z, 0, 13, 3.5, 15, 8, 12.5), 6); d = smin(d, sdE(x, y, z, 0, 8.6, 4, 12.5, 5.5, 10.5), 4);
    d = smin(d, sdE(ax, y, z, 8.6, 18.4, 4.8, 5.5, 4.8, 5.6), 3); d = smin(d, sdE(ax, y, z, 14.5, 3.5, -19, 7.5, 7, 11.5), 5); return d };
  const grad = (x, y, z) => { const e = .05; return V3(sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)).normalize() };
  const rayo = (o, d, rmax = 45) => { let r = rmax; for (; r > 0; r -= .5) if (sdf(o.x + d.x * r, o.y + d.y * r, o.z + d.z * r) < 0) break; let lo = Math.max(0, r), hi = r + .5; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (sdf(o.x + d.x * m, o.y + d.y * m, o.z + d.z * m) < 0) lo = m; else hi = m } return o.clone().addScaledVector(d, lo) };
  const yM = z => 9.6 + 1.3 * sst(-3, 15, z);                    // la línea de la boca (alto según z)
  const HY = 10.2, HZ = -5;                                      // la bisagra de la mandíbula (eje x)
  const wJ = (y, z, abajo) => (abajo ?? y < yM(z)) ? sst(-6, 1, z) : 0;
  const zGarg = (x, y, z, ny) => Math.exp(-((x / 9.5) ** 2 + ((y - 6.5) / 4.2) ** 2 + ((z - 5.5) / 8) ** 2)) * sst(.25, -.45, ny);
  const xCresta = z => 10.6 - .06 * (z + 6), cresta = (x, z) => Math.exp(-(((Math.abs(x) - xCresta(z)) / .9) ** 2)) * sst(-27, -20, z) * sst(4, -1, z);
  const C = { verde: K.col("#2a8418"), verde2: K.col("#4fa824"), oscuro: K.col("#164a0c"), borde: K.col("#8cc83a"), panza: K.col("#e8d470"), lado: K.col("#9cbc3c"), labioI: K.col("#d4bc58"), labioS: K.col("#2c7a1e"),
    verruga: K.col("#94d84e"), verrugaO: K.col("#2e6a1a"), carne: K.col("#e2465e"), carneC: K.col("#ff7f96"), carneO: K.col("#8a1c30"), lengua: K.col("#ff6f9c") };
  const G = new THREE.Group(), GP = new THREE.Group(), GI = new THREE.Group(), PIV = V3(0, 5, -12); G.add(GP); GP.add(GI); GP.position.copy(PIV); GI.position.copy(PIV).negate(); G.scale.setScalar(SC); G.position.set(FX, YW, FZ); scene.add(G);
  // ---------- texturas: piel granulada (relieve), ojo dorado con pupila horizontal, lengua con papilas, tímpano
  const [T_PIEL, T_PIEL_B] = pintarDoble(512, 512, (c, z, w, h) => { const q = rng(7201); c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); z.fillStyle = "#808080"; z.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const x = q() * w, y = q() * h, s = 1.5 + q() * 5.5; K.tile(z, w, x, y, (X, Y) => { const gr = z.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(128,128,128,0)"); z.fillStyle = gr; z.beginPath(); z.arc(X, Y, s, 0, 7); z.fill() });
      if (q() < .3) { c.fillStyle = q() < .5 ? "rgba(40,80,20,.10)" : "rgba(255,255,220,.12)"; c.beginPath(); c.arc(x, y, s * 1.4, 0, 7); c.fill() } } });
  [T_PIEL, T_PIEL_B].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 13) });
  const T_OJO = tex(512, 512, (g, w, h) => { const q = rng(7202), cx = w / 2, cy = h / 2; g.fillStyle = "#8a5a14"; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(cx, cy, 20, cx, cy, 250); gr.addColorStop(0, "#fff0a0"); gr.addColorStop(.3, "#ffd23c"); gr.addColorStop(.7, "#f2a81a"); gr.addColorStop(.92, "#b86a0e"); gr.addColorStop(1, "#6a3a0a"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 250, 0, 7); g.fill();
    for (let k = 0; k < 260; k++) { const a = q() * 6.283, r0 = 60 + q() * 40, r1 = 150 + q() * 100; g.strokeStyle = q() < .5 ? "rgba(150,80,10,.35)" : "rgba(255,245,170,.35)"; g.lineWidth = 1 + q() * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a + (q() - .5) * .2) * r1, cy + Math.sin(a) * r1); g.stroke() }
    for (let k = 0; k < 90; k++) { let x = cx + (q() - .5) * 420, y = cy + (q() - .5) * 420; if (Math.hypot(x - cx, y - cy) > 235) continue; g.strokeStyle = "rgba(70,30,6,.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 4; i++) { x += (q() - .5) * 26; y += (q() - .5) * 26; g.lineTo(x, y) } g.stroke() }
    g.fillStyle = "#c07a12"; g.beginPath(); g.ellipse(cx, cy, 138, 60, 0, 0, 7); g.fill();
    g.fillStyle = "#1c1008"; g.beginPath(); g.ellipse(cx, cy, 124, 46, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(cx - 70, cy - 105, 34, 20, -.4, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(cx + 80, cy + 95, 14, 9, -.4, 0, 7); g.fill() });
  const [T_LENG, T_LENG_B] = pintarDoble(256, 256, (c, z, w, h) => { const q = rng(7203); c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); z.fillStyle = "#606060"; z.fillRect(0, 0, w, h);
    for (let k = 0; k < 1400; k++) { const x = q() * w, y = q() * h, s = 1 + q() * 3; z.fillStyle = "rgba(255,255,255,.7)"; z.beginPath(); z.arc(x, y, s, 0, 7); z.fill(); if (q() < .4) { c.fillStyle = q() < .5 ? "rgba(255,190,210,.5)" : "rgba(200,40,90,.18)"; c.beginPath(); c.arc(x, y, s * 1.3, 0, 7); c.fill() } } });
  [T_LENG, T_LENG_B].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 30) });
  const M_PIEL = new THREE.MeshPhysicalMaterial({ vertexColors: true, map: T_PIEL, bumpMap: T_PIEL_B, bumpScale: 1.1, roughness: .42, clearcoat: .75, clearcoatRoughness: .16, envMap: RANA_CIELO, envMapIntensity: .32 });
  const M_CARNE = new THREE.MeshPhysicalMaterial({ vertexColors: true, map: T_LENG, bumpMap: T_LENG_B, bumpScale: .6, roughness: .3, clearcoat: .8, clearcoatRoughness: .2, envMap: RANA_CIELO, envMapIntensity: .4, emissive: "#6a0c1e", emissiveIntensity: .45, side: THREE.BackSide });
  const M_LENGUA = new THREE.MeshPhysicalMaterial({ color: "#f03a78", map: T_LENG, bumpMap: T_LENG_B, bumpScale: .8, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, envMap: RANA_CIELO, envMapIntensity: .3, emissive: "#6a0c30", emissiveIntensity: .15 });
  const M_OJO = new THREE.MeshPhysicalMaterial({ map: T_OJO, emissiveMap: T_OJO, emissive: "#ffffff", emissiveIntensity: .07, roughness: .12, clearcoat: 1, clearcoatRoughness: .04, envMap: RANA_CIELO, envMapIntensity: .45 });
  const DEF = [];   // mallas que se deforman con la boca y la papada: { g, P0, N0, W, Gp }
  const regDef = (g, W, Gp) => { DEF.push({ g, P0: Float32Array.from(g.attributes.position.array), N0: Float32Array.from(g.attributes.normal.array), W, Gp }); return g };

  // ================= LA PIEL (64 mil vértices): rayos desde adentro hasta la superficie de la SDF
  const piel = (() => { const NU = 320, NV = 200, g = new THREE.SphereGeometry(1, NU, NV); g.rotateY(-Math.PI / 2); const p = g.attributes.position, O = V3(0, 10, -4), d = V3(0, 0, 0);
    for (let i = 0; i < p.count; i++) { d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const s = rayo(O, d); p.setXYZ(i, s.x, s.y, s.z) }
    const costura = () => { const n = g.attributes.normal; for (let r = 0; r <= NV; r++) { const a = r * (NU + 1), b = a + NU; if (r === 0 || r === NV) { const v = V3(0, 0, 0); for (let j = 0; j <= NU; j++) v.add(V3(n.getX(a + j), n.getY(a + j), n.getZ(a + j))); v.normalize(); for (let j = 0; j <= NU; j++) n.setXYZ(a + j, v.x, v.y, v.z) }
      else { const x = (n.getX(a) + n.getX(b)) / 2, y = (n.getY(a) + n.getY(b)) / 2, z = (n.getZ(a) + n.getZ(b)) / 2, l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l) } } n.needsUpdate = true };
    g.computeVertexNormals(); costura(); const N = g.attributes.normal;
    // verrugas (más en el lomo y en fila sobre la cresta de los costados), ninguna cerca de ojos y boca
    const q = rng(7210), WART = []; for (let k = 0; k < 60000 && WART.length < 1300; k++) { const i = q() * p.count | 0, fila = Math.floor(i / (NU + 1)); if (fila < 4 || fila > NV - 4) continue; const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = N.getY(i); if (ny < -.2) continue; if (WART.some(w => Math.abs(w[0] - x) + Math.abs(w[1] - y) + Math.abs(w[2] - z) < .3)) continue;
      if (Math.hypot(Math.abs(x) - OJO_C[0], y - OJO_C[1], z - OJO_C[2]) < 6.4) continue; if (z > -5 && Math.abs(y - yM(z)) < 1.6) continue; if (z > 13 && y > 9) continue;
      const pr = .25 + .55 * sst(-.1, .7, ny) + 1.2 * cresta(x, z); if (q() > pr) continue; const big = cresta(x, z) > .5; WART.push([x, y, z, big ? .7 + q() * .6 : .3 + Math.pow(q(), 2.2) * 1.2]) }
    const CEL = 3, H = new Map(), key = (a, b, c) => a + "," + b + "," + c; WART.forEach(w => { const k = key(Math.floor(w[0] / CEL), Math.floor(w[1] / CEL), Math.floor(w[2] / CEL)); if (!H.has(k)) H.set(k, []); H.get(k).push(w) });
    const WV = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), cx = Math.floor(x / CEL), cy = Math.floor(y / CEL), cz = Math.floor(z / CEL); let dsp = 0, wv = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const l = H.get(key(cx + a, cy + b, cz + c)); if (l) for (const [X, Y, Z, r] of l) { const d2 = (x - X) ** 2 + (y - Y) ** 2 + (z - Z) ** 2; if (d2 < r * r) { const t = 1 - d2 / (r * r); dsp += r * .5 * t * t; wv = Math.max(wv, t) } } }
      dsp += (f3(x * .3, y * .3, z * .3, 2) - .5) * .5 + .35 * cresta(x, z) * sst(0, .6, N.getY(i)); WV[i] = wv; p.setXYZ(i, x + N.getX(i) * dsp, y + N.getY(i) * dsp, z + N.getZ(i) * dsp) }
    g.computeVertexNormals(); costura();
    // colores
    K.pintar(g, (c, x, y, z, i) => { const ny = N.getY(i), n1 = f3(x * .06, y * .06, z * .06, 3), n2 = f3(x * .16 + 7, y * .16, z * .16, 3), bl = f3(x * .085 + 3, y * .085 - 2, z * .085 + 5, 3), dors = sst(-.3, .35, ny);
      c.copy(C.verde).lerp(C.verde2, sst(.3, .75, n1));
      if (bl > .6) c.lerp(C.oscuro, dors * sst(.6, .655, bl) * .92); else c.lerp(C.borde, dors * sst(.53, .6, bl) * (1 - sst(.6, .61, bl)) * .35);
      c.lerp(C.borde, cresta(x, z) * sst(-.1, .5, ny) * .7);
      c.lerp(C.lado, sst(.2, -.2, ny + (n2 - .5) * .3) * .7); c.lerp(C.panza, Math.max(sst(-.1, -.55, ny + (n2 - .5) * .25), zGarg(x, y, z, ny) * 1.4));
      if (z > -5) { const dy = y - yM(z), k = sst(-5, -1, z); if (dy < 0 && dy > -1.8) c.lerp(C.labioI, (1 + dy / 1.8) * .85 * k); if (dy >= 0 && dy < 1.1) c.lerp(C.labioS, (1 - dy / 1.1) * .55 * k) }
      if (WV[i] > .05) c.lerp(n2 > .45 ? C.verruga : C.verrugaO, Math.min(1, WV[i] * 1.3) * .65 * dors) });
    // pesos de la mandíbula y de la papada; se corta la piel en la línea de la boca
    const W = new Float32Array(p.count), Gp = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); W[i] = wJ(y, z); Gp[i] = zGarg(x, y, z, N.getY(i)) }
    const ix = g.index.array, nuevo = []; for (let k = 0; k < ix.length; k += 3) { const a = ix[k], b = ix[k + 1], c = ix[k + 2], mx = Math.max(W[a], W[b], W[c]), mn = Math.min(W[a], W[b], W[c]); if (mx - mn > .3) continue; nuevo.push(a, b, c) } g.setIndex(nuevo);
    regDef(g, W, Gp); const m = new THREE.Mesh(g, M_PIEL); m.castShadow = true; m.receiveShadow = true; GI.add(m); return { g, m, N, p } })();

  // ================= LOS LABIOS (arriba fijo; abajo con la mandíbula) a lo largo de la línea de la boca
  const LAB = (() => { const PTS = []; for (let k = 0; k <= 90; k++) { const th = -2.05 + 4.1 * k / 90, d = V3(Math.sin(th), 0, Math.cos(th)); let s = V3(0, 10, 3); for (let it = 0; it < 3; it++) s = rayo(V3(0, yM(s.z), 3), d, 30); PTS.push(s) }
    const hacer = (abajo, rad, color) => { const pts = PTS.map(s => { const n = grad(s.x, s.y, s.z); return s.clone().addScaledVector(n, -.22).add(V3(0, abajo ? -.34 : .34, 0)) }), NR = pts.length, g = K.tuboGeo(NR, 14, true);
      K.tuboEscribir(g, pts, (t) => rad * Math.pow(Math.sin(Math.PI * t), .35)); const c = K.col(color); K.pintar(g, C => C.copy(c)); g.computeVertexNormals();
      const p = g.attributes.position, W = new Float32Array(p.count); if (abajo) for (let i = 0; i < p.count; i++) W[i] = wJ(p.getY(i), p.getZ(i), true); if (abajo) regDef(g, W, null);
      const m = new THREE.Mesh(g, M_PIEL); m.castShadow = true; GI.add(m); return m };
    return { sup: hacer(false, .55, "#3a8a24"), inf: hacer(true, .52, "#b4b048"), PTS } })();

  // ================= EL INTERIOR DE LA BOCA: bolsa roja-rosada (paladar con costillas, piso, garganta) + la lengua en reposo
  { const g = new THREE.SphereGeometry(1, 110, 70), p = g.attributes.position, c0 = V3(0, 9.8, 3.6);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i) * 12.2, y = p.getY(i) * 4.4, z = p.getZ(i) * 9.6; if (y > 0) { const rib = Math.pow(Math.abs(Math.cos(z * 1.25)), 8) * sst(.3, 3, y); y -= rib * .55; x *= 1 - rib * .02 }
      let X = c0.x + x, Y = c0.y + y, Z = c0.z + z; for (let it = 0; it < 40 && sdf(X, Y, Z) > -.5; it++) { X = c0.x + (X - c0.x) * .96; Y = c0.y + (Y - c0.y) * .96; Z = c0.z + (Z - c0.z) * .96 } p.setXYZ(i, X, Y, Z) }
    g.computeVertexNormals(); K.pintar(g, (c, x, y, z) => { const up = y > c0.y; c.copy(up ? C.carne : C.carneC).lerp(C.carneO, sst(0, -8, z) * .75); if (up) c.lerp(C.carneC, Math.pow(Math.abs(Math.cos(z * 1.25)), 8) * .45) });
    const W = new Float32Array(p.count); for (let i = 0; i < p.count; i++) W[i] = sst(c0.y + .4, c0.y - .9, p.getY(i)) * sst(-6, 1, p.getZ(i)); regDef(g, W, null); GI.add(new THREE.Mesh(g, M_CARNE)) }
  const LENGUA_R = (() => { const g = new THREE.SphereGeometry(1, 48, 24); g.scale(5, 1.15, 6.2); g.translate(0, 6.4, 5.4); const p = g.attributes.position, W = new Float32Array(p.count); for (let i = 0; i < p.count; i++) W[i] = sst(-6, 1, p.getZ(i)); regDef(g, W, null);
    const m = new THREE.Mesh(g, M_LENGUA); GI.add(m); return m })();

  // ================= OJOS: globo dorado con pupila horizontal, párpados de piel con borde, en el montículo
  const OJOS = [-1, 1].map(lado => { const c = V3(lado * OJO_C[0], OJO_C[1], OJO_C[2]), dir = V3(lado * .55, .26, .8).normalize(), E = new THREE.Group(); E.position.copy(c);
    const zA = dir, xA = new THREE.Vector3().crossVectors(V3(0, 1, 0), zA).normalize(), yA = new THREE.Vector3().crossVectors(zA, xA); E.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA)); GI.add(E);
    const gb = new THREE.SphereGeometry(OJO_R, 64, 48), pb = gb.attributes.position, uv = gb.attributes.uv; for (let i = 0; i < pb.count; i++) { const x = pb.getX(i) / OJO_R, y = pb.getY(i) / OJO_R, z = pb.getZ(i) / OJO_R; if (z > 0) uv.setXY(i, .5 + x * .49, .5 + y * .49); else uv.setXY(i, .02, .02) } uv.needsUpdate = true;
    const bola = new THREE.Mesh(gb, M_OJO); E.add(bola);
    const parpado = arriba => { const rr = OJO_R + .3, gs = new THREE.SphereGeometry(rr, 56, 16, 0, 2 * Math.PI, arriba ? 0 : Math.PI / 2, Math.PI / 2), gt = new THREE.TorusGeometry(rr, .42, 10, 64); gt.rotateX(Math.PI / 2);
      const gg = K.unirC([[gs], [gt]]); K.pintar(gg, (cc, x, y, z) => { cc.copy(C.verde).lerp(C.verde2, f3(x * .4, y * .4, z * .4, 2)); if (Math.abs(y) < .5) cc.lerp(arriba ? C.oscuro : C.labioI, .55); if (arriba && y > 2.5 && f3(x * .3 + 9, y * .3, z * .3, 2) > .55) cc.lerp(C.oscuro, .7) });
      const P = new THREE.Group(), m = new THREE.Mesh(gg, M_PIEL); m.castShadow = true; P.add(m); E.add(P); return P };
    return { E, bola, sup: parpado(true), inf: parpado(false), lado } });
  // tímpanos (disco dorado-marrón detrás del ojo) y narinas
  { const T_TIMP = tex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, "#d8a040"); gr.addColorStop(.7, "#a8701e"); gr.addColorStop(.9, "#5a7a20"); gr.addColorStop(1, "#3c8a26"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,240,190,.5)"; g.beginPath(); g.ellipse(w * .4, h * .38, 20, 12, -.5, 0, 7); g.fill() });
    const mT = new THREE.MeshPhysicalMaterial({ map: T_TIMP, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, envMap: RANA_CIELO, envMapIntensity: .6 });
    for (const s of [-1, 1]) { const d = V3(s * .95, .28, -.12).normalize(), sp = rayo(V3(s * 6, 15.2, -1.5), d, 25), n = grad(sp.x, sp.y, sp.z), gT = new THREE.SphereGeometry(2.7, 40, 20); gT.scale(1, 1, .22);
      const m = new THREE.Mesh(gT, mT); m.position.copy(sp).addScaledVector(n, -.15); m.quaternion.setFromUnitVectors(V3(0, 0, 1), n); GI.add(m);
      const nn = rayo(V3(s * 2.3, 15.2, 4), V3(s * .1, .25, 1).normalize(), 25), nnN = grad(nn.x, nn.y, nn.z), gN = new THREE.SphereGeometry(.55, 16, 10); gN.scale(1, .55, .5);
      const mN = new THREE.Mesh(gN, new THREE.MeshStandardMaterial({ color: "#1f4a16", roughness: .4 })); mN.position.copy(nn).addScaledVector(nnN, -.12); mN.quaternion.setFromUnitVectors(V3(0, 0, 1), nnN); GI.add(mN) } }

  // ================= BRAZOS Y MANOS (dedos con ventosas, apoyados en el agua)
  { const L2 = []; for (const s of [-1, 1]) { const cu = new THREE.CatmullRomCurve3([V3(s * 11.5, 8, -2), V3(s * 15.5, 4.6, 2.2), V3(s * 17.2, 2.2, 6), V3(s * 15.8, .5, 11.2)]), NR = 44, pts = Array.from({ length: NR }, (_, i) => cu.getPointAt(i / (NR - 1)));
      const g = K.tuboGeo(NR, 20, true); K.tuboEscribir(g, pts, t => L(3.6, 1.55, Math.pow(t, .8)) * (1 + .12 * Math.sin(t * 9)));
      K.pintar(g, (c, x, y, z, i) => { const ny = g.attributes.normal.getY(i), bl = f3(x * .2, y * .2, z * .2, 2); c.copy(C.verde).lerp(C.verde2, bl); if (bl > .62) c.lerp(C.oscuro, .8 * sst(-.2, .3, ny)); c.lerp(C.panza, sst(-.1, -.6, ny) * .85) }); L2.push([g]);
      const w = pts[NR - 1]; [-.85, -.3, .25, .78].forEach((a, k) => { const ang = a + s * .3, dir = V3(Math.sin(ang) * (s > 0 ? 1 : 1), -.08, Math.cos(ang)).normalize(), len = 2.6 + (k === 1 || k === 2 ? .7 : 0);
        const gd = new THREE.CapsuleGeometry(.52, len, 6, 14); gd.translate(0, len / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir), M4 = new THREE.Matrix4().compose(w, q, V3(1, 1, 1));
        L2.push([K.pintar(gd, (c, x, y) => c.copy(C.verde).lerp(C.lado, sst(0, len, y) * .5)), M4]);
        const gv = new THREE.SphereGeometry(.85, 16, 12); gv.scale(1, .7, 1); const tip = w.clone().addScaledVector(dir, len + .45); L2.push([K.color1(gv, "#c4d860"), new THREE.Matrix4().makeTranslation(tip.x, tip.y, tip.z)]) }) }
    const m = new THREE.Mesh(K.unirC(L2), M_PIEL); m.castShadow = true; GI.add(m) }

  // ================= LA LENGUA LARGA (en el mundo): tubo de radio variable + punta gorda
  const LG = (() => { const NR = 240, M = 16, g = K.tuboGeo(NR, M, false), m = new THREE.Mesh(g, M_LENGUA); m.frustumCulled = false; m.castShadow = true; m.visible = false; scene.add(m);
    const gb = new THREE.SphereGeometry(1, 32, 24); gb.scale(1.0, .85, 1.2); const pb = gb.attributes.position; for (let i = 0; i < pb.count; i++) { const x = pb.getX(i), y = pb.getY(i), z = pb.getZ(i), n = 1 + .08 * (n3(x * 2, y * 2, z * 2) - .5); pb.setXYZ(i, x * n, y * n, z * n) } gb.computeVertexNormals();
    const bulbo = new THREE.Mesh(gb, M_LENGUA); bulbo.castShadow = true; bulbo.visible = false; scene.add(bulbo); return { NR, M, g, m, bulbo, P: Array.from({ length: NR }, () => V3(0, 0, 0)), on: false } })();

  // ================= GOTEO y ONDAS (en el mundo)
  const T_ONDA = tex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (const [r, a, lw] of [[118, .9, 7], [98, .5, 4], [80, .3, 3]]) { g.strokeStyle = `rgba(235,255,250,${a})`; g.lineWidth = lw; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke() } });
  const ONDAS = [0, 1, 2].map(k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: T_ONDA, transparent: true, depthWrite: false, opacity: 0, color: "#e8fff8" })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.visible = false; scene.add(m); return m });
  const GOTAS = (() => { const q = rng(7230), src = []; const p = piel.p, N = piel.N; for (let k = 0; k < 40000 && src.length < 26; k++) { const i = q() * p.count | 0, y = p.getY(i), z = p.getZ(i); if (N.getY(i) > -.35 || y < 3 || z < -8) continue; src.push([p.getX(i), y, z, q(), .9 + q() * .5]) }
    LAB.PTS.forEach((s, k) => { if (k % 12 === 0) src.push([s.x, s.y - .6, s.z, q(), .9 + q() * .5]) });
    const gG = new THREE.SphereGeometry(.075, 8, 6); gG.scale(1, 2, 1); const m = new THREE.InstancedMesh(gG, new THREE.MeshPhysicalMaterial({ color: "#dff6ff", roughness: .05, transmission: 0, clearcoat: 1, envMap: RANA_CIELO, envMapIntensity: 1.2, emissive: "#3a7890", emissiveIntensity: .1, transparent: true, opacity: .8 }), src.length * 2);
    m.count = 0; m.frustumCulled = false; scene.add(m); return { m, src } })();

  // ================= ESTADO Y API
  const st = { as: 0, boca: 0, garg: 0, ojos: 1, blink: 1, mira: null, miraU: 0 }; let hecho = "";
  const _v = V3(0, 0, 0);
  const aplicarG = () => { const e = st.as * st.as * (3 - 2 * st.as), be = st.boca * st.boca * (3 - 2 * st.boca); G.position.set(FX, YW + L(-25.0, .6, e), FZ); GP.rotation.set(L(0, -.04, e) - .17 * be, 0, 0); G.updateMatrixWorld(true) };
  const aplicarJ = () => { const be = st.boca * st.boca * (3 - 2 * st.boca), A = .72 * be, pf = 2.9 * st.garg, k = A.toFixed(4) + "|" + pf.toFixed(3); if (k === hecho) return; hecho = k;
    DEF.forEach(({ g, P0, N0, W, Gp }) => { const pos = g.attributes.position.array, nor = g.attributes.normal.array, n = P0.length / 3;
      for (let i = 0; i < n; i++) { let x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2], nx = N0[i * 3], ny = N0[i * 3 + 1], nz = N0[i * 3 + 2]; if (Gp && pf) { const d = pf * Gp[i]; x += nx * d; y += ny * d; z += nz * d }
        const a = A * W[i]; if (a) { const c = Math.cos(a), s = Math.sin(a), yy = y - HY, zz = z - HZ; y = HY + yy * c - zz * s; z = HZ + yy * s + zz * c; const n1 = ny * c - nz * s, n2 = ny * s + nz * c; ny = n1; nz = n2 }
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = nx; nor[i * 3 + 1] = ny; nor[i * 3 + 2] = nz }
      g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere() }) };
  const mandibula = (x, y, z) => { const be = st.boca * st.boca * (3 - 2 * st.boca), a = .72 * be * sst(-6, 1, z), c = Math.cos(a), s = Math.sin(a), yy = y - HY, zz = z - HZ; return V3(x, HY + yy * c - zz * s, HZ + yy * s + zz * c) };
  const aW = v => GI.localToWorld(v.clone());
  const aplicarOjos = () => { const u = Math.max(0, Math.min(1, st.ojos * st.blink)); OJOS.forEach(o => { o.sup.rotation.set(L(.92, -.78, u), 0, 0); o.inf.rotation.set(L(-.74, .62, u), 0, 0);
    if (st.mira && st.miraU > 0) { G.updateMatrixWorld(true); const tl = o.E.worldToLocal(V3(...st.mira)).normalize(), ang = Math.acos(Math.max(-1, Math.min(1, tl.z))), lim = Math.min(.4, ang), ax = V3(-tl.y, tl.x, 0);
      if (ax.lengthSq() > 1e-8) o.bola.quaternion.setFromAxisAngle(ax.normalize(), lim * st.miraU); else o.bola.quaternion.identity() } else o.bola.quaternion.identity() }) };
  const efectos = () => { let t = 0; try { t = AMB.t || 0 } catch (e) { } const fuerza = sst(.05, .5, st.as), cx = G.position.x, cz = G.position.z + 4;
    ONDAS.forEach((m, k) => { const ph = ((t * .35 + k / 3) % 1 + 1) % 1, s = 21 + 17 * ph; m.visible = fuerza > 0; m.position.set(cx, YW + .06 + k * .01, cz); m.scale.set(s, s * 1.25, 1); m.material.opacity = (1 - ph) * .28 * Math.max(fuerza, .35) });
    const { m, src } = GOTAS; let n = 0; if (fuerza > .02) { const nmax = Math.round(src.length * 2 * Math.min(1, fuerza * 1.3)); for (let k = 0; k < nmax; k++) { const [x, y, z, ph0, sp] = src[k >> 1], w = aW(_v.set(x, y, z)); const h = w.y - YW; if (h < .3) continue;
      const T = Math.sqrt(2 * h / 9.8), ph = ((t * sp / T + ph0 + (k & 1) * .5) % 1 + 1) % 1, tt = ph * T, yy = w.y - 4.9 * tt * tt; dummy.position.set(w.x, yy, w.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1 + 2.5 * ph, 1); dummy.updateMatrix(); m.setMatrixAt(n++, dummy.matrix) } }
    m.count = n; m.instanceMatrix.needsUpdate = true };
  const bocaL = () => { const up = V3(0, yM(15.2) + .35, 15.4), lo = mandibula(0, yM(15.2) - .5, 15.2); return up.add(lo).multiplyScalar(.5) };
  const API = { G, YW, CX: FX, CZ: FZ, SC, _piel: piel,
    reset() { st.as = 0; st.boca = 0; st.garg = 0; st.ojos = 1; st.blink = 1; st.mira = null; st.miraU = 0; LG.m.visible = LG.bulbo.visible = false; LG.on = false; LENGUA_R.visible = true; aplicarG(); aplicarJ(); aplicarOjos(); efectos() },
    asomar(u) { st.as = Math.max(0, Math.min(1, +u || 0)); aplicarG(); efectos() },
    boca(u) { st.boca = Math.max(0, Math.min(1, +u || 0)); aplicarG(); aplicarJ(); efectos() },
    garganta(t, u) { const k = Math.max(0, Math.min(1, +u || 0)); st.garg = k * (.55 - .45 * Math.cos(6.283 * (+t || 0) * .9)); aplicarJ() },
    ojos(u) { st.ojos = Math.max(0, Math.min(1, +u || 0)); aplicarOjos() },
    parpadeo(t) { const T = 3.4, ph = (((+t || 0) % T) + T) % T, b1 = ph < .24 ? Math.sin(Math.PI * ph / .24) : 0, ph2 = ((((+t || 0) + 1.7) % (T * 2)) + T * 2) % (T * 2), b2 = ph2 < .2 ? Math.sin(Math.PI * ph2 / .2) : 0; st.blink = 1 - Math.max(b1, b2); aplicarOjos() },
    mirar(p, u = 1) { st.mira = p && p.length === 3 ? p : null; st.miraU = Math.max(0, Math.min(1, +u || 0)); aplicarOjos() },
    lengua(u, target, enrollar = 0, o = {}) { u = Math.max(0, Math.min(1, +u || 0)); const e = Math.max(0, Math.min(1, +enrollar || 0)) * sst(.9, 1, u);
      if (u <= 0 || !target) { LG.m.visible = LG.bulbo.visible = false; LG.on = false; LENGUA_R.visible = true; return API.bocaW() }
      if (st.boca < .5) API.boca(Math.max(st.boca, .5 * sst(0, .04, u)));
      const B = aW(mandibula(0, 8.1, 9.5)), T = V3(...target), rc = o.radio ?? 1.0, Ymid = o.alto ?? Math.max(26, Math.max(B.y, T.y) + 8);
      const hz = V3(B.x - T.x, 0, B.z - T.z); if (hz.lengthSq() < 1e-6) hz.set(0, 0, -1); hz.normalize(); const phi0 = Math.atan2(hz.z, hz.x), HS = 1.6 * Math.PI * e;
      const hel = a => V3(T.x + Math.cos(phi0 + a) * rc, T.y - .55 + 1.1 * (a / (1.6 * Math.PI)), T.z + Math.sin(phi0 + a) * rc);
      const A = T.clone().lerp(hel(0), e), Cc = B.clone().add(A).multiplyScalar(.5); Cc.y = 2 * Ymid - (B.y + A.y) / 2;
      const arco = []; for (let i = 0; i <= 200; i++) { const s = i / 200, a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; arco.push(V3(B.x * a + Cc.x * b + A.x * c, B.y * a + Cc.y * b + A.y * c, B.z * a + Cc.z * b + A.z * c)) }
      const lens = [0]; for (let i = 1; i < arco.length; i++) lens.push(lens[i - 1] + arco[i].distanceTo(arco[i - 1])); const Larc = lens[lens.length - 1], Lv = u * Larc;
      let vis = [arco[0]]; for (let i = 1; i < arco.length; i++) { if (lens[i] <= Lv) vis.push(arco[i]); else { const k = (Lv - lens[i - 1]) / (lens[i] - lens[i - 1]); vis.push(arco[i - 1].clone().lerp(arco[i], k)); break } }
      if (e > 0 && u >= .999) for (let k = 1; k <= 48; k++) vis.push(hel(HS * k / 48));
      // remuestreo uniforme por largo
      const lv = [0]; for (let i = 1; i < vis.length; i++) lv.push(lv[i - 1] + vis[i].distanceTo(vis[i - 1])); const Lt = Math.max(1e-3, lv[lv.length - 1]); let j = 0;
      for (let i = 0; i < LG.NR; i++) { const d = Lt * i / (LG.NR - 1); while (j < vis.length - 2 && lv[j + 1] < d) j++; const k = Math.min(1, Math.max(0, (d - lv[j]) / Math.max(1e-6, lv[j + 1] - lv[j]))); LG.P[i].copy(vis[j]).lerp(vis[j + 1], k) }
      const tf = Math.min(1, Lt / 12);
      K.tuboEscribir(LG.g, LG.P, (s, an) => { const base = L(.9, .46, s) * (1 + .05 * Math.sin(s * 90 + an * 2)); return base * (s < .02 ? L(.75, 1, s / .02) : 1) * (s > .985 ? L(1, .55, (s - .985) / .015) : 1) * L(.7, 1, tf) });
      LG.m.visible = true; LG.on = true; LENGUA_R.visible = false; const tip = LG.P[LG.NR - 1], pre = LG.P[LG.NR - 4]; LG.bulbo.visible = true; LG.bulbo.position.copy(tip); LG.bulbo.quaternion.setFromUnitVectors(V3(0, 0, 1), tip.clone().sub(pre).normalize()); LG.bulbo.scale.setScalar(L(.55, 1, tf));
      return tip.toArray() },
    lenguaPunto(s) { if (!LG.on) return API.bocaW(); const f = Math.max(0, Math.min(1, +s || 0)) * (LG.NR - 1), i = Math.min(LG.NR - 2, Math.floor(f)); return LG.P[i].clone().lerp(LG.P[i + 1], f - i).toArray() },
    cabezaW() { return aW(V3(0, 15.5, 6)).toArray() },
    bocaW() { return aW(bocaL()).toArray() },
    ojoW(lado = 1) { const o = OJOS[lado < 0 ? 0 : 1]; G.updateMatrixWorld(true); return o.E.localToWorld(V3(0, 0, OJO_R + .2)).toArray() },
    alto() { G.updateMatrixWorld(true); let m = -1e9; OJOS.forEach(o => { m = Math.max(m, o.E.localToWorld(V3(0, 0, 0)).y) }); return m + (OJO_R + .5) * SC - YW },
    sdf };
  API.reset(); return API })();

// ================= EL INTERIOR DE LA BOCA (set aparte, lejos del pueblo)
const RANA_DENTRO = (() => { const K = RANA_K, V3 = K.V3, L = K.L, sst = sstH, f3 = K.f3, DX = 600, DZ = 0, G = new THREE.Group(); G.position.set(DX, 0, DZ); G.visible = false; scene.add(G);
  const prof = z => z < -14 ? L(1, .32, sst(-14, -31, z)) : z > 13 ? L(1, .78, sst(13, 18, z)) : 1;
  const Wz = z => 15 * prof(z);
  const pisoL = (x, z) => { const w = Wz(z), ax = Math.abs(x); if (ax > w + .6) return -3; return .36 * (f3(x * .25, 3, z * .25, 3) - .5) + .9 * (f3(x * .06, 1, z * .06, 2) - .5) - .25 * Math.exp(-((x / 1.3) ** 2)) + 1.5 * sst(w - 4.5, w, ax) };
  // texturas: carne con venitas y brillo húmedo; papilas del piso; tablas rojas del granero; tejas; madera; tejido de bufanda
  const [T_CARNE, T_CARNE_B] = pintarDoble(512, 512, (c, z, w, h) => { const q = rng(7301); c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); z.fillStyle = "#808080"; z.fillRect(0, 0, w, h);
    for (let k = 0; k < 500; k++) { const x = q() * w, y = q() * h, s = 10 + q() * 50; K.tile(c, w, x, y, (X, Y) => { const gr = c.createRadialGradient(X, Y, 0, X, Y, s); gr.addColorStop(0, q() < .5 ? "rgba(255,200,210,.25)" : "rgba(150,20,50,.18)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.beginPath(); c.arc(X, Y, s, 0, 7); c.fill() }) }
    for (let k = 0; k < 70; k++) { let x = q() * w, y = q() * h, a = q() * 6.283; const lw = .8 + q() * 2.2; c.strokeStyle = `rgba(140,20,70,${.25 + q() * .25})`; c.lineWidth = lw; z.strokeStyle = "rgba(200,200,200,.6)"; z.lineWidth = lw + 1; c.beginPath(); z.beginPath();
      for (let i = 0; i < 26; i++) { a += (q() - .5) * .8; x += Math.cos(a) * 8; y += Math.sin(a) * 8; c.lineTo(x, y); z.lineTo(x, y) } c.stroke(); z.stroke() }
    for (let k = 0; k < 2200; k++) { const x = q() * w, y = q() * h, s = 1 + q() * 3; z.fillStyle = "rgba(255,255,255,.5)"; z.beginPath(); z.arc(x, y, s, 0, 7); z.fill() } });
  [T_CARNE, T_CARNE_B].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping });
  const M_CUEVA = new THREE.MeshPhysicalMaterial({ vertexColors: true, map: T_CARNE, bumpMap: T_CARNE_B, bumpScale: 1.2, roughness: .26, clearcoat: .9, clearcoatRoughness: .15, envMap: RANA_CIELO, envMapIntensity: .15, emissive: "#7a1424", emissiveIntensity: .22, side: THREE.DoubleSide });
  // ---------- la cueva (arco de carne a lo largo de z con costillas en el paladar, se cierra en la garganta)
  { const NT = 130, NZ = 180, Z0 = -31, Z1 = 18.2, pos = [], col = [], uv = [], idx = [], c = new THREE.Color(), cB = K.col("#e8506c"), cC = K.col("#ff8ea2"), cO = K.col("#a8243e"), cG = K.col("#6a1424"), cS = K.col("#ff6c8a");
    for (let iz = 0; iz <= NZ; iz++) for (let it = 0; it <= NT; it++) { const th = it / NT * Math.PI, z = L(Z0, Z1, iz / NZ), pr = prof(z), cs = Math.cos(th), sn = Math.sin(th);
      let X = 15 * pr * Math.sign(cs) * Math.pow(Math.abs(cs), .8), Y = 16 * pr * Math.pow(sn, .9) - .8; const top = sst(.4, 1.1, th) * sst(.4, 1.1, Math.PI - th), rib = Math.pow(Math.abs(Math.cos(Math.PI * z / 2.5)), 10) * top * sst(-26, -18, z) * sst(16, 11, z);
      const lump = (f3(X * .12, Y * .12, z * .12, 3) - .5) * 1.8, raf = .45 * Math.exp(-(((th - Math.PI / 2) / .05) ** 2)) * top, off = rib * 1.0 + lump - raf; const dx = X, dy = Y - 2, dl = Math.hypot(dx, dy) || 1; X -= dx / dl * off; Y -= dy / dl * off;
      pos.push(X, Y, z); uv.push(th * 7, z / 3); c.copy(cB).lerp(cS, 1 - top).lerp(cC, rib * .55).lerp(cO, raf * 1.2 + sst(.5, .9, f3(X * .2, Y * .2, z * .2, 2)) * .3).lerp(cG, sst(-16, -30, z) * .8); col.push(c.r, c.g, c.b) }
    for (let iz = 0; iz < NZ; iz++) for (let it = 0; it < NT; it++) { const a = iz * (NT + 1) + it, b = a + NT + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    G.add(new THREE.Mesh(g, M_CUEVA));
    // el fondo de la garganta (rojo oscuro con brillo, no negro)
    const gf = new THREE.CircleGeometry(5.2, 40); const mf = new THREE.Mesh(gf, new THREE.MeshStandardMaterial({ color: "#7a1626", emissive: "#5a0c18", emissiveIntensity: .8, roughness: .4 })); mf.position.set(0, 1.6, -30.6); G.add(mf);
    // el piso: la lengua (rosada, con papilas y un surco al medio)
    const gp = new THREE.PlaneGeometry(32, 50, 128, 200); gp.rotateX(-Math.PI / 2); gp.translate(0, 0, -6.5); const pp = gp.attributes.position; for (let i = 0; i < pp.count; i++) pp.setY(i, pisoL(pp.getX(i), pp.getZ(i))); gp.computeVertexNormals();
    K.pintar(gp, (cc, x, y, z) => cc.copy(K.col("#ff8aa2")).lerp(K.col("#e85a78"), sst(.4, .7, f3(x * .15, 0, z * .15, 3))).lerp(K.col("#c03a58"), Math.exp(-((x / 1.2) ** 2)) * .6).lerp(cG, sst(-16, -30, z) * .7));
    const [TP, TPB] = pintarDoble(256, 256, (cx, zx, w, h) => { const q = rng(7302); cx.fillStyle = "#ffffff"; cx.fillRect(0, 0, w, h); zx.fillStyle = "#505050"; zx.fillRect(0, 0, w, h); for (let k = 0; k < 1800; k++) { const x = q() * w, y = q() * h, s = 1.5 + q() * 3; zx.fillStyle = "rgba(255,255,255,.75)"; zx.beginPath(); zx.arc(x, y, s, 0, 7); zx.fill(); if (q() < .3) { cx.fillStyle = "rgba(255,210,220,.45)"; cx.beginPath(); cx.arc(x, y, s, 0, 7); cx.fill() } } });
    [TP, TPB].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 22) });
    const mp = new THREE.Mesh(gp, new THREE.MeshPhysicalMaterial({ vertexColors: true, map: TP, bumpMap: TPB, bumpScale: 1, roughness: .3, clearcoat: .9, clearcoatRoughness: .12, envMap: RANA_CIELO, envMapIntensity: .15, emissive: "#6a1020", emissiveIntensity: .12 })); mp.receiveShadow = true; G.add(mp);
    // los labios de la entrada (arco de arriba amarillo-verdoso y labio de abajo) y la luz del día afuera
    const arcoP = []; for (let k = 0; k <= 60; k++) { const th = k / 60 * Math.PI, cs = Math.cos(th), pr = prof(18); arcoP.push(V3(15 * pr * Math.sign(cs) * Math.pow(Math.abs(cs), .8) * .97, 16 * pr * Math.pow(Math.sin(th), .9) - .8, 18)) }
    const gl = K.tuboGeo(arcoP.length, 18, false); K.tuboEscribir(gl, arcoP, () => 1.25); const mL = new THREE.MeshPhysicalMaterial({ color: "#cfd65a", roughness: .3, clearcoat: 1, clearcoatRoughness: .1, envMap: RANA_CIELO, envMapIntensity: .5 }); G.add(new THREE.Mesh(gl, mL));
    const inf = []; for (let k = 0; k <= 40; k++) { const x = L(-11.4, 11.4, k / 40); inf.push(V3(x, pisoL(x, 17.6) + .25, 17.6)) } const gi = K.tuboGeo(inf.length, 14, false); K.tuboEscribir(gi, inf, s => .95 * Math.pow(Math.sin(Math.PI * s), .3)); G.add(new THREE.Mesh(gi, mL));
    const T_DIA = tex(256, 256, (gg, w, h) => { const gr = gg.createRadialGradient(w / 2, h * .62, 10, w / 2, h * .62, w * .7); gr.addColorStop(0, "#f6e8c8"); gr.addColorStop(.45, "#cfe6f2"); gr.addColorStop(1, "#7fb6e4"); gg.fillStyle = gr; gg.fillRect(0, 0, w, h); const g2 = gg.createLinearGradient(0, h * .72, 0, h); g2.addColorStop(0, "rgba(60,150,120,0)"); g2.addColorStop(.2, "rgba(60,150,120,.9)"); g2.addColorStop(1, "rgba(50,120,60,1)"); gg.fillStyle = g2; gg.fillRect(0, h * .72, w, h * .28) });
    const md = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), new THREE.MeshBasicMaterial({ map: T_DIA, toneMapped: false, fog: false })); md.rotation.y = Math.PI; md.position.set(0, 9, 23); G.add(md) }
  // ---------- luces (siempre en la escena, con alcance corto: no tocan el pueblo, y así no cambian los shaders al mostrar el set)
  [[0, 13, -3, 26, "#ffd2c4", 50], [-9, 6.5, -6, 12, "#ffb89c", 26], [11, 9, 6, 5, "#ffc0a8", 18], [0, 8, 15, 13, "#fff0dc", 30], [0, 4, -20, 10, "#ff7a6a", 25]].forEach(([x, y, z, I, c, d]) => { const l = new THREE.PointLight(c, I, d, 1.3); l.position.set(DX + x, y, DZ + z); scene.add(l) });
  // ---------- montañas: manzanas (con cabito y hojita), rosas; alturas para apoyar bufandas y juguetes
  const MZ = { x: -7, z: -4, R: 4.8, H: 2.8 }, RS = { x: -10, z: 4.5, R: 2.9, H: 1.3 };
  const montonY = (M, x, z) => { const d = Math.hypot(x - M.x, z - M.z) / M.R; return d < 1 ? M.H * Math.pow(1 - d * d, .8) : 0 };
  const alturaL = (x, z) => pisoL(x, z) + Math.max(montonY(MZ, x, z), montonY(RS, x, z));
  const M_ROJO = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .28, clearcoat: 1, clearcoatRoughness: .08, envMap: RANA_CIELO, envMapIntensity: .5 });
  { const gA = new THREE.SphereGeometry(1, 22, 16), pa = gA.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), r2 = x * x + z * z; pa.setXYZ(i, x, y * .9 - .28 * Math.exp(-r2 / .07) * (y > 0 ? 1 : -.5), z) } gA.computeVertexNormals();
    K.pintar(gA, (c, x, y, z) => c.copy(K.col("#c00812")).lerp(K.col("#80060e"), sst(.45, .8, f3(x * 3 + 4, y * 3, z * 3, 2))).lerp(K.col("#ff5a3a"), sst(.5, .9, y) * .25));
    const gS = K.color1(new THREE.CylinderGeometry(.05, .07, .45, 6), "#6a4320"); gS.translate(0, .82, 0); gS.rotateZ(.15); const gH = K.color1(new THREE.SphereGeometry(.22, 8, 6), "#3e9a2a"); gH.scale(1, .25, .55); gH.translate(.18, .82, 0);
    const gM = K.unirC([[gA], [gS], [gH]]), q = rng(7310), PM = [];
    for (let k = 0; k < 1700; k++) { const a = q() * 6.283, d = MZ.R * Math.sqrt(q()), x = MZ.x + Math.cos(a) * d, z = MZ.z + Math.sin(a) * d, r = .22 + q() * .06; PM.push([x, pisoL(x, z) + montonY(MZ, x, z) - q() * .35 * (d < MZ.R * .9 ? 1 : 0) + r * .6, z, r]) }
    for (let k = 0; k < 90; k++) { const a = q() * 6.283, d = MZ.R + q() * 3.6, x = MZ.x + Math.cos(a) * d, z = MZ.z + Math.sin(a) * d, r = .22 + q() * .05; PM.push([x, pisoL(x, z) + r * .85, z, r]) }
    for (let k = 0; k < 40; k++) { const a = q() * 6.283, d = RS.R * Math.sqrt(q()), x = RS.x + Math.cos(a) * d, z = RS.z + Math.sin(a) * d, r = .22; PM.push([x, alturaL(x, z) + .1, z, r]) }
    const iM = new THREE.InstancedMesh(gM, M_ROJO, PM.length), cc = new THREE.Color(); PM.forEach(([x, y, z, r], i) => { dummy.position.set(x, y, z); dummy.rotation.set((q() - .5) * 1.4, q() * 6.283, (q() - .5) * 1.4); dummy.scale.setScalar(r); dummy.updateMatrix(); iM.setMatrixAt(i, dummy.matrix); const v = .82 + q() * .22; iM.setColorAt(i, cc.setRGB(v, v * (.9 + q() * .15), v)) });
    iM.castShadow = true; iM.receiveShadow = true; G.add(iM) }
  { // rosas: pétalos en espiral (cuencos), sépalos verdes, tallo con hoja
    const R0 = [], q0 = rng(7320); for (let k = 0; k < 11; k++) { const r = .35 + k * .07, gp = new THREE.SphereGeometry(r, 10, 6, 0, 2.4, 0, 1.75); K.pintar(gp, (c, x, y) => c.copy(K.col("#d0101e")).lerp(K.col("#7a0610"), sst(r * .2, -r * .6, y) * .6)); R0.push([gp, TM(0, .55 - k * .025, 0, (q0() - .5) * .3, k * 2.35, (q0() - .5) * .2)]) }
    for (let k = 0; k < 5; k++) { const gs = K.color1(new THREE.ConeGeometry(.14, .5, 4), "#2f7a22"); gs.translate(0, .25, 0); R0.push([gs, TM(0, .2, 0, 1.9, k * 1.256, 0)]) }
    const gt = K.color1(new THREE.CylinderGeometry(.04, .05, 2.4, 5), "#3a8a2a"); gt.translate(0, -1.0, 0); R0.push([gt]); const gh = K.color1(new THREE.SphereGeometry(.3, 8, 6), "#3e9a2a"); gh.scale(1, .2, .5); R0.push([gh, TM(.25, -.8, 0, 0, 0, .4)]);
    const gR = K.unirC(R0), q = rng(7321), PR = []; for (let k = 0; k < 520; k++) { const a = q() * 6.283, d = RS.R * Math.sqrt(q()), x = RS.x + Math.cos(a) * d, z = RS.z + Math.sin(a) * d; PR.push([x, alturaL(x, z) - q() * .3, z, .28 + q() * .1]) }
    for (let k = 0; k < 110; k++) { const a = q() * 6.283, d = MZ.R * Math.sqrt(q()), x = MZ.x + Math.cos(a) * d, z = MZ.z + Math.sin(a) * d; PR.push([x, alturaL(x, z) + .05, z, .28]) }
    const iR = new THREE.InstancedMesh(gR, M_ROJO, PR.length); PR.forEach(([x, y, z, s], i) => { dummy.position.set(x, y, z); dummy.rotation.set((q() - .5) * 2.6, q() * 6.283, (q() - .5) * 2.6); dummy.scale.setScalar(s); dummy.updateMatrix(); iR.setMatrixAt(i, dummy.matrix) }); iR.castShadow = true; G.add(iR) }
  { // bufandas rojas tejidas (cintas que siguen la forma de las montañas)
    const T_BUF = tex(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 8) { g.fillStyle = (y / 8) % 6 < 4 ? "#d41a26" : "#9a0e18"; g.fillRect(0, y, w, 8) } for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 6) { g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x, y, 3, 2) } for (const y0 of [0, h - 14]) for (let x = 2; x < w; x += 5) { g.fillStyle = "#e8303a"; g.fillRect(x, y0, 2, 14) } });
    const mB = new THREE.MeshStandardMaterial({ map: T_BUF, roughness: .9, side: THREE.DoubleSide }), q = rng(7330);
    for (let k = 0; k < 16; k++) { const enRosas = k > 11, M = enRosas ? RS : MZ, a0 = q() * 6.283, d0 = q() * M.R * .5, x0 = M.x + Math.cos(a0) * d0, z0 = M.z + Math.sin(a0) * d0, dir = q() * 6.283, Lb = 2.4 + q() * 1.4, N = 40, pos = [], uv = [], idx = [];
      for (let i = 0; i <= N; i++) { const s = i / N * Lb, ang = dir + .6 * Math.sin(s * 1.3 + k), x = x0 + Math.cos(dir) * s + Math.cos(ang + 1.57) * .25 * Math.sin(s * 2), z = z0 + Math.sin(dir) * s + Math.sin(ang + 1.57) * .25 * Math.sin(s * 2), px = -Math.sin(dir) * .2, pz = Math.cos(dir) * .2;
        for (const sg of [-1, 1]) { const X = x + px * sg, Z = z + pz * sg; pos.push(X, alturaL(X, Z) + .2 + .06 * Math.sin(s * 5), Z); uv.push(sg < 0 ? 0 : 1, i / N) } }
      for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mB); m.castShadow = true; G.add(m) } }
  { // juguetes rojos: pelotas, autito, camión de bomberos, carrito, osito, tambor, cubos con letras, barrilete
    const Lj = [], pz = (g, c, M) => Lj.push([K.color1(g, c), M]), rojo = "#d8141e", rojoO = "#9a0c14", gris = "#3a3a40";
    const rueda = (x, y, z, r = .17) => { const g = new THREE.CylinderGeometry(r, r, .1, 16); g.rotateZ(Math.PI / 2); pz(g, gris, TM(x, y, z)); const h = new THREE.CylinderGeometry(r * .45, r * .45, .12, 10); h.rotateZ(Math.PI / 2); pz(h, "#c8c8cc", TM(x, y, z)) };
    const auto = (x, z, ry, largo = 1.1, bomberos = false) => { const y0 = pisoL(x, z), B = new THREE.Matrix4().compose(V3(x, y0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V3(1, 1, 1)), at = (...a) => B.clone().multiply(TM(...a));
      pz(new THREE.BoxGeometry(.55, .36, largo), rojo, at(0, .34, 0)); pz(new THREE.BoxGeometry(.5, .32, .55), rojo, at(0, .66, bomberos ? largo * .3 : -.05)); pz(new THREE.BoxGeometry(.52, .2, .4), "#9fd8ff", at(0, .68, bomberos ? largo * .3 : -.05));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) Lj.push(...[]), rueda(sx * .3, .17, sz * largo * .32, .17), Lj.slice(-2).forEach(e => e[1] = B.clone().multiply(e[1]));
      if (bomberos) { pz(new THREE.BoxGeometry(.12, .06, largo * .9), "#d8d8dc", at(-.12, .86, -.1)); pz(new THREE.BoxGeometry(.12, .06, largo * .9), "#d8d8dc", at(.12, .86, -.1)); for (let k = 0; k < 6; k++) pz(new THREE.BoxGeometry(.24, .04, .04), "#d8d8dc", at(0, .87, -.1 - largo * .4 + k * largo * .16)) } };
    const carrito = (x, z, ry) => { const y0 = pisoL(x, z), B = new THREE.Matrix4().compose(V3(x, y0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V3(1, 1, 1)), at = (...a) => B.clone().multiply(TM(...a));
      pz(new THREE.BoxGeometry(.7, .08, 1.2), rojo, at(0, .3, 0)); pz(new THREE.BoxGeometry(.06, .3, 1.2), rojo, at(-.35, .45, 0)); pz(new THREE.BoxGeometry(.06, .3, 1.2), rojo, at(.35, .45, 0)); pz(new THREE.BoxGeometry(.7, .3, .06), rojo, at(0, .45, .6)); pz(new THREE.BoxGeometry(.7, .3, .06), rojo, at(0, .45, -.6));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { rueda(sx * .38, .16, sz * .42, .16); Lj.slice(-2).forEach(e => e[1] = B.clone().multiply(e[1])) }
      pz(new THREE.CylinderGeometry(.03, .03, 1.1, 6), "#2a2a30", at(0, .45, .98, 1.1, 0, 0)); pz(new THREE.CylinderGeometry(.04, .04, .4, 6), "#2a2a30", at(0, .66, 1.48, 0, 0, Math.PI / 2)) };
    const pelota = (x, z, r) => { const g = new THREE.SphereGeometry(r, 24, 16); K.pintar(g, (c, X, Y) => c.set(Math.abs(Y) < r * .14 ? "#f2eee4" : rojo)); Lj.push([g, TM(x, pisoL(x, z) + r, z, .3, 0, .4)]) };
    const osito = (x, z, ry) => { const y0 = alturaL(x, z), B = new THREE.Matrix4().compose(V3(x, y0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.25, ry, 0)), V3(1, 1, 1)), at = (...a) => B.clone().multiply(TM(...a)), osa = "#c41c28";
      const s = (r, c, M, sc = [1, 1, 1]) => { const g = new THREE.SphereGeometry(r, 16, 12); g.scale(...sc); pz(g, c, M) };
      s(.42, osa, at(0, .45, 0), [1, 1.1, .9]); s(.32, osa, at(0, 1.05, .02)); s(.11, osa, at(-.24, 1.3, 0)); s(.11, osa, at(.24, 1.3, 0)); s(.13, "#ff8a8a", at(0, 1.0, .28)); s(.04, "#2a1a14", at(-.11, 1.12, .27)); s(.04, "#2a1a14", at(.11, 1.12, .27)); s(.035, "#2a1a14", at(0, 1.03, .4));
      s(.15, osa, at(-.42, .55, .1), [1, 1.6, 1]); s(.15, osa, at(.42, .55, .1), [1, 1.6, 1]); s(.17, osa, at(-.22, .12, .25), [1, .8, 1.5]); s(.17, osa, at(.22, .12, .25), [1, .8, 1.5]) };
    const tambor = (x, z) => { const y0 = pisoL(x, z); pz(new THREE.CylinderGeometry(.36, .36, .42, 24), rojo, TM(x, y0 + .21, z)); for (const yy of [.02, .4]) { const t = new THREE.TorusGeometry(.36, .035, 6, 24); t.rotateX(Math.PI / 2); pz(t, "#f2eee4", TM(x, y0 + yy, z)) } pz(new THREE.CylinderGeometry(.34, .34, .02, 24), "#f4ead6", TM(x, y0 + .43, z));
      pz(new THREE.CylinderGeometry(.02, .02, .5, 6), "#b88a4a", TM(x + .1, y0 + .48, z, 0, 0, 1.2)); pz(new THREE.SphereGeometry(.04, 6, 4), "#f2eee4", TM(x + .32, y0 + .58, z)) };
    const barrilete = (x, z, ry) => { const y0 = alturaL(x, z), sh = new THREE.Shape([new THREE.Vector2(0, 1.1), new THREE.Vector2(.55, .2), new THREE.Vector2(0, -.7), new THREE.Vector2(-.55, .2)]), g = new THREE.ShapeGeometry(sh); pz(g, rojo, TM(x, y0 + .95, z, -.5, ry, 0));
      pz(new THREE.BoxGeometry(.03, 1.8, .03), "#d8c08a", TM(x, y0 + .95, z + .01, -.5, ry, 0)); for (let k = 0; k < 4; k++) pz(new THREE.BoxGeometry(.22, .1, .02), k % 2 ? "#f2eee4" : rojo, TM(x + Math.sin(ry) * .1, y0 + .1 + k * .02, z + .5 + k * .35, -1.4, ry, k * .5)) };
    auto(-3.4, 7.2, .5); auto(-6.4, 10.2, 2.2, 1.6, true); carrito(-1.4, 9.6, -.5); pelota(-5.6, 8.6, .48); pelota(3.6, 9.4, .32); pelota(-11.4, -.8, .4); osito(-9.4, 2.2, .3); tambor(-4.6, 3.4); barrilete(-8.8, -8.6, .7);
    const jg = K.unirC(Lj), mj = new THREE.Mesh(jg, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .32, clearcoat: .7, clearcoatRoughness: .15, envMap: RANA_CIELO, envMapIntensity: .4 })); mj.castShadow = true; mj.receiveShadow = true; G.add(mj);
    ["A", "B", "C"].forEach((ch, k) => { const T = tex(128, 128, (g, w, h) => { g.fillStyle = "#d4141e"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f2eee4"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#f2eee4"; g.font = "bold 84px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, w / 2, h / 2 + 4) });
      const mt = new THREE.MeshStandardMaterial({ map: T, roughness: .45 }); [[-2.2, 5.4, 0], [-1.7, 5.9, 1], [-2.0, 5.6, 2]].forEach(([x, z, n], j) => { if ((j + k) % 3) return; const b = new THREE.Mesh(new THREE.BoxGeometry(.42, .42, .42), mt); b.position.set(x + k * .48, pisoL(x, z) + .21 + (n === 2 ? .42 : 0), z); b.rotation.y = k * .4 + j; b.castShadow = true; G.add(b) }) }) }
  // ---------- el GRANERO ROJO (techo a la holandesa, guardas blancas, portones con cruz, altillo, cúpula con veleta)
  const GR = { x: 5.2, z: -9, ry: -.32, W: 10, D: 13 };
  { const T_TAB = tex(256, 256, (g, w, h) => { const q = rng(7340); g.fillStyle = "#c22226"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = `rgba(${q() < .5 ? "255,120,110" : "90,10,10"},${.06 + q() * .08})`; g.fillRect(x, 0, 32, h); g.fillStyle = "rgba(70,8,8,.55)"; g.fillRect(x, 0, 2, h) }
      for (let k = 0; k < 500; k++) { g.strokeStyle = q() < .5 ? "rgba(120,14,14,.25)" : "rgba(255,150,140,.15)"; g.lineWidth = 1; const x = q() * w, y = q() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q() - .5) * 3, y + 10 + q() * 30); g.stroke() } }, [1, 1]);
    const T_TEJ = tex(256, 256, (g, w, h) => { const q = rng(7341); g.fillStyle = "#5a5350"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 12; x < w; x += 24) { const v = 70 + q() * 40 | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 10})`; g.fillRect(x + 1, y + 1, 22, 14); g.fillStyle = "rgba(20,18,16,.45)"; g.fillRect(x, y + 14, 24, 2) } }, [1, 1]);
    const mR = new THREE.MeshStandardMaterial({ map: T_TAB, bumpMap: T_TAB, bumpScale: .8, roughness: .72 }), mT = new THREE.MeshStandardMaterial({ map: T_TEJ, bumpMap: T_TEJ, bumpScale: .8, roughness: .8 }), mB = new THREE.MeshStandardMaterial({ color: "#ebe6dc", roughness: .55 }), mP = new THREE.MeshStandardMaterial({ map: T_TAB, color: "#d8b0b0", roughness: .75 });
    const B = new THREE.Group(); B.position.set(GR.x, pisoL(GR.x, GR.z) - .15, GR.z); B.rotation.y = GR.ry; G.add(B); const { W, D } = GR, HW = 5, perfil = [[-5, 0], [5, 0], [5, 5], [3.55, 7.95], [0, 9.6], [-3.55, 7.95], [-5, 5]];
    const add = (g, m, ...a) => { const o = new THREE.Mesh(g, m); o.applyMatrix4(TM(...a)); o.castShadow = o.receiveShadow = true; B.add(o); return o };
    const sh = new THREE.Shape(perfil.map(([x, y]) => new THREE.Vector2(x, y))), eg = new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }); const ego = K.uvCaja(eg, 2.4); ego.translate(0, 0, -.15);
    add(ego, mR, 0, 0, D / 2 - .15); add(ego.clone(), mR, 0, 0, -D / 2 + .15);
    for (const s of [-1, 1]) add(K.uvCaja(new THREE.BoxGeometry(.3, HW, D), 2.4), mR, s * (W / 2 - .15), HW / 2, 0);
    const tramos = [[[5, 5], [3.55, 7.95]], [[3.55, 7.95], [0, 9.6]]]; for (const s of [-1, 1]) tramos.forEach(([[x1, y1], [x2, y2]]) => { x1 *= s; x2 *= s; const dx = x2 - x1, dy = y2 - y1, Lr = Math.hypot(dx, dy), a = Math.atan2(dy, dx), mx = (x1 + x2) / 2, my = (y1 + y2) / 2; let nx = -dy / Lr, ny = dx / Lr; if (nx * mx + ny * (my - 4) < 0) { nx = -nx; ny = -ny }
      add(K.uvCaja(new THREE.BoxGeometry(Lr + .45, .24, D + .9), 1.6), mT, mx + nx * .14, my + ny * .14, 0, 0, 0, a);
      for (const zz of [D / 2 + .05, -D / 2 - .05]) add(new THREE.BoxGeometry(Lr + .4, .3, .14), mB, mx + nx * .05, my + ny * .05, zz + Math.sign(zz) * .03, 0, 0, a) });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(.36, HW + .1, .36), mB, sx * (W / 2 - .1), HW / 2, sz * (D / 2 - .1));
    const fz = D / 2 + .05; for (const s of [-1, 1]) { add(new THREE.BoxGeometry(2.25, 3.9, .14), mP, s * 1.15, 1.95, fz); add(new THREE.BoxGeometry(.2, 4.1, .1), mB, s * 2.3, 2.05, fz + .08); add(new THREE.BoxGeometry(.16, 4.1, .1), mB, s * .02, 2.05, fz + .08);
      for (const d of [-1, 1]) add(new THREE.BoxGeometry(.18, Math.hypot(2.1, 3.7), .08), mB, s * 1.15, 1.95, fz + .12, 0, 0, d * Math.atan2(2.1, 3.7)); add(new THREE.BoxGeometry(2.3, .18, .1), mB, s * 1.15, 3.95, fz + .1); add(new THREE.BoxGeometry(2.3, .18, .1), mB, s * 1.15, .09, fz + .1) }
    add(new THREE.BoxGeometry(1.9, 1.7, .12), mP, 0, 6.5, fz); for (const d of [-1, 1]) add(new THREE.BoxGeometry(.14, 2.4, .08), mB, 0, 6.5, fz + .1, 0, 0, d * Math.atan2(1.8, 1.6)); for (const [w, h, x, y] of [[2.2, .2, 0, 7.45], [2.2, .2, 0, 5.55], [.2, 2.1, -1.05, 6.5], [.2, 2.1, 1.05, 6.5]]) add(new THREE.BoxGeometry(w, h, .1), mB, x, y, fz + .1);
    for (const s of [-1, 1]) { add(new THREE.BoxGeometry(1.1, 1.1, .06), new THREE.MeshStandardMaterial({ color: "#a8cce0", roughness: .1, metalness: .2, envMap: RANA_CIELO }), s * 3.6, 3.0, fz + .02); for (const [w, h, x, y] of [[1.35, .15, 0, .6], [1.35, .15, 0, -.6], [.15, 1.35, -.6, 0], [.15, 1.35, .6, 0], [.08, 1.1, 0, 0], [1.1, .08, 0, 0]]) add(new THREE.BoxGeometry(w, h, .08), mB, s * 3.6 + x, 3.0 + y, fz + .07) }
    add(new THREE.BoxGeometry(10.4, .22, .1), mB, 0, .11, fz + .06); add(new THREE.BoxGeometry(10.4, .22, .1), mB, 0, .11, -fz - .06);
    add(K.uvCaja(new THREE.BoxGeometry(1.3, 1.2, 1.3), 2.4), mR, 0, 10.0, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(.14, 1.2, .14), mB, sx * .62, 10.0, sz * .62);
    const cono = new THREE.ConeGeometry(1.15, .9, 4); cono.rotateY(Math.PI / 4); add(cono, mT, 0, 11.05, 0); add(new THREE.CylinderGeometry(.03, .03, 1.1, 6), new THREE.MeshStandardMaterial({ color: "#3a3a40", metalness: .6, roughness: .4 }), 0, 12.0, 0);
    add(new THREE.BoxGeometry(.9, .06, .06), new THREE.MeshStandardMaterial({ color: "#3a3a40", metalness: .6, roughness: .4 }), 0, 12.35, 0, 0, .6, 0); const gal = new THREE.ConeGeometry(.12, .3, 4); gal.rotateZ(-Math.PI / 2); add(gal, new THREE.MeshStandardMaterial({ color: "#3a3a40", metalness: .6, roughness: .4 }), .5 * Math.cos(.6), 12.35, -.5 * Math.sin(.6), 0, .6, 0);
    // fardos de heno al pie
    const mH = new THREE.MeshStandardMaterial({ color: "#e0b84a", roughness: 1, bumpMap: T_TEJ, bumpScale: .5 }); [[-4.2, .45, 7.6, .2], [-3.0, .45, 7.9, -.1], [-3.6, 1.35, 7.7, .05]].forEach(([x, y, z, r]) => add(new THREE.BoxGeometry(1.2, .9, .8), mH, x, y, z, 0, r, 0)) }
  // ---------- la silla y la mesita de Mr. Pike (mirando a la entrada), con plato, manzana y taza
  const SILLA = { x: 1.0, z: 3.2, ry: 0 }, MESA = { x: 2.3, z: 3.9 };
  { const T_MAD = tex(128, 128, (g, w, h) => { const q = rng(7350); g.fillStyle = "#9a6434"; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.strokeStyle = q() < .5 ? "rgba(70,40,18,.35)" : "rgba(200,150,90,.25)"; g.lineWidth = 1 + q() * 2; const y = q() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (q() - .5) * 8, w * .6, y + (q() - .5) * 8, w, y + (q() - .5) * 6); g.stroke() } }, [1, 1]);
    const mM = new THREE.MeshStandardMaterial({ map: T_MAD, roughness: .6 }), add = (g, m, ...a) => { const o = new THREE.Mesh(K.uvCaja(g, .8), m); o.applyMatrix4(TM(...a)); o.castShadow = o.receiveShadow = true; G.add(o); return o };
    const { x, z } = SILLA, y0 = pisoL(x, z); add(new THREE.BoxGeometry(.62, .08, .6), mM, x, y0 + .5, z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(.07, .5, .07), mM, x + sx * .26, y0 + .25, z + sz * .25);
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.07, .65, .07), mM, x + sx * .26, y0 + .86, z - .26); for (const yy of [.7, .88, 1.06]) add(new THREE.BoxGeometry(.56, .09, .04), mM, x, y0 + yy, z - .27);
    const mx = MESA.x, mz = MESA.z, y1 = pisoL(mx, mz); add(new THREE.CylinderGeometry(.5, .5, .06, 28), mM, mx, y1 + .78, mz); add(new THREE.CylinderGeometry(.06, .06, .76, 10), mM, mx, y1 + .39, mz); add(new THREE.CylinderGeometry(.28, .32, .05, 18), mM, mx, y1 + .03, mz);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(.22, .15, .04, 24), new THREE.MeshStandardMaterial({ color: "#efe8da", roughness: .3 })); pl.position.set(mx - .1, y1 + .83, mz + .05); G.add(pl);
    const ap = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 12), new THREE.MeshPhysicalMaterial({ color: "#d8141e", roughness: .25, clearcoat: 1 })); ap.position.set(mx - .1, y1 + .95, mz + .05); G.add(ap);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(.07, .065, .14, 16), new THREE.MeshStandardMaterial({ color: "#3a6ab8", roughness: .4 })); mug.position.set(mx + .22, y1 + .88, mz - .12); G.add(mug) }
  const aW = (x, y, z) => [DX + x, y, DZ + z];
  return { G, C: [DX, 0, DZ],
    mostrar(b = true) { G.visible = !!b }, reset() { G.visible = false },
    pisoY(x, z) { return pisoL(x - DX, z - DZ) },
    sillaW() { return aW(SILLA.x, pisoL(SILLA.x, SILLA.z) + .54, SILLA.z) }, sillaRy: SILLA.ry, mesaW() { return aW(MESA.x, pisoL(MESA.x, MESA.z) + .81, MESA.z) },
    entradaW() { return aW(0, pisoL(0, 12.5), 12.5) },
    graneroW() { const d = GR.D / 2 + .3; return aW(GR.x + Math.sin(GR.ry) * d, 2.0 + pisoL(GR.x, GR.z), GR.z + Math.cos(GR.ry) * d) },
    manzanasW() { return aW(MZ.x, pisoL(MZ.x, MZ.z) + MZ.H + .3, MZ.z) } };
})();

// globo rojo (para la prueba y para la escena del globo): esfera estirada con nudo y piolín
const RANA_GLOBO = (() => { const G = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: "#e8141e", roughness: .18, clearcoat: 1, clearcoatRoughness: .05, envMap: RANA_CIELO, envMapIntensity: .7, emissive: "#5a0408", emissiveIntensity: .2 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 24), m); b.scale.set(1, 1.18, 1); G.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(.08, .14, 10), m); n.position.y = -.62; n.rotation.x = Math.PI; G.add(n);
  const hilo = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1, 5), new THREE.MeshStandardMaterial({ color: "#f4f0e8", roughness: .8 })); G.add(hilo); G.visible = false; scene.add(G);
  G.poner = (p, mano) => { G.visible = true; G.position.set(p[0], p[1], p[2]); if (mano) { const a = new THREE.Vector3(...mano).sub(G.position), l = a.length(); hilo.visible = true; hilo.scale.set(1, Math.max(.01, l - .65), 1); hilo.position.copy(a.clone().setLength(.65).add(a.clone().setLength(l - .65).multiplyScalar(.5))); hilo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().normalize()) } else hilo.visible = false };
  return G })();
// el estado se limpia en cada cuadro (los cuadros se renderizan desordenados): se cuelga de mundoReset
{ const _mr0 = mundoReset; mundoReset = function () { _mr0(); RANA.reset(); RANA_DENTRO.reset(); RANA_GLOBO.visible = false } }

// ================= CLIMA «dia»: mañana dorada (sol bajo del sudeste), cielo azul saturado, niebla muy leve; nubes blancas de día
ENV_HOLLOW.dia = { top: "#1f6fd8", hor: "#b4dcf6", fog: .0011, hemi: 1.15, hemiG: "#8a6a40", sun: 3.5, sunCol: "#ffd496", exp: 1.02, grade: ["#ffb060", .05], sol: [.7, .4, .6], sombra: 90,
  velas: 0, ventanas: 0, tiembla: .3, estrellas: 0, luna: 0, niebla: 0, polvo: .35, humo: "#e0d8d0", luces: 0, cielo: 0, nubes: .75 };
{ const _lejos0 = lejos; lejos = function (t) { _lejos0(t);
    if (ENVNOW === "dia") { const U = LEJOS_T.nub.material.uniforms; U.uLit.value.set("#ffffff"); U.uDark.value.set("#c4d4ea"); U.uOp.value = .9;
      LEJOS_T.BANDAS.forEach(({ U }, k) => { U.uCol.value.set(["#4f7446", "#6f92ae", "#9cb9d6"][k]); U.uHor.value.set(["#8fb0a0", "#a9c8e0", "#b8d8f2"][k]); U.uFog.value = [.08, .2, .35][k]; U.uRim.value.set("#000000") }) } } }

// ================= PRUEBA (?probaRana): t = 0…9 elige una vista fija; ra rb rg rl re pisan asomar/boca/garganta/lengua/enrollar
function RANA_PRUEBA(t, Q) { const k = Math.floor(t + 1e-4), f = (n, d) => Q.has(n) ? +Q.get(n) : d, GL = [-.3, 3.6, 16.4];
  ALL.forEach(c => { c.g.visible = false }); const pon = (c, x, z, ry, cara) => { ponerP(c, x, z, ry); setFace(c, cara) };
  const calle = () => { pon(ME, CASA[0], CASA[1], Math.PI, "terror"); pon(TIB, OLL[0], OLL[1], Math.PI, "shock"); TIB.g.updateMatrixWorld(true); const h = TIB.handR.getWorldPosition(new THREE.Vector3()).toArray(); RANA_GLOBO.poner(GL, h) };
  const V = { 0: [[3.4, 2.1, 27], [-1, 10, -40], 60], 1: [[-2.6, 1.7, 21], [0, 17, -170], 34], 2: [[75, 100, -30], [0, 6, -140], 55], 3: [[34, 26, -118], [0, 19, -168], 42], 4: [[0, RANA_YW + 7, -118], [0, RANA_YW + 1, -165], 34],
    5: [[2.6, 3.4, 21.6], [-.3, 3.4, 16.4], 50], 6: [[600, 4.2, 17], [600.5, 3.2, -6], 64], 7: [[597.6, 2.4, 9.5], [602.5, 2.2, -3], 56], 8: [[0, 150, -100], [0, 0, -172], 50], 9: [[62, 18, -148], [0, 14, -168], 48] }[k] || [[0, 12, 50], [0, 4, 0], 55];
  const VQ = Q.get("vista"); if (VQ) { const v = VQ.split(",").map(Number); V[0] = v.slice(0, 3); V[1] = v.slice(3, 6); V[2] = v[6] || 50 }
  let as = 1, bo = .55, ga = 0, lu = 0, en = 0, tg = GL;
  if (k === 0 || k === 2 || k === 5) { lu = 1; en = 1; calle() } else if (k === 1) { lu = .55; calle() } else if (k === 3) { bo = .85; ga = .8 } else if (k === 4) { as = 0; bo = 0 } else if (k === 8) { as = .4; bo = 0; calle() } else if (k === 9) { lu = .18; calle() }
  as = f("ra", as); bo = f("rb", bo); ga = f("rg", ga); lu = f("rl", lu); en = f("re", en);
  RANA.asomar(as); RANA.boca(bo); RANA.garganta(t, ga); RANA.ojos(1); RANA.parpadeo(t + .5); RANA.mirar(k >= 6 ? null : tg, 1);
  if (lu > 0) RANA.lengua(lu, tg, en);
  if (k === 6 || k === 7) { RANA_DENTRO.mostrar(true); const e = RANA_DENTRO.entradaW(), s = RANA_DENTRO.sillaW(); enAire(ME, [e[0] - .9, e[1], e[2]], 0); setFace(ME, "shock"); enAire(TIB, [e[0] + .7, e[1], e[2] + .3], -.3); setFace(TIB, "happy"); enAire(PAPA, [s[0] + .7, s[1] - .54, s[2] + .6], 0); setFace(PAPA, "happy") }
  cam.position.set(...V[0]); cam.lookAt(...V[1]); cam.fov = V[2]; cam.updateProjectionMatrix(); lights(lucesCerca(cam.position.toArray(), 6)); POST.tapa = null; return true }
if (new URLSearchParams(location.search).has("ranaDbg")) setTimeout(() => window.MAPA = () => { mundoReset(); const o = {}; for (const u of [0, 1]) { mundoReset(); RANA.asomar(u); o["as" + u] = { cabeza: RANA.cabezaW(), boca: RANA.bocaW(), ojoE: RANA.ojoW(1), ojoO: RANA.ojoW(-1), alto: RANA.alto(), lengua0: RANA.lengua(0, [0, 3, 16]) } }
  mundoReset(); RANA.asomar(1); RANA.boca(.6); o.punta = RANA.lengua(1, [-.3, 3.6, 16.4], 1); o.medio = RANA.lenguaPunto(.5); o.yw = RANA.YW; o.dentro = { silla: RANA_DENTRO.sillaW(), entrada: RANA_DENTRO.entradaW(), granero: RANA_DENTRO.graneroW(), manzanas: RANA_DENTRO.manzanasW() }; return o }, 0);
