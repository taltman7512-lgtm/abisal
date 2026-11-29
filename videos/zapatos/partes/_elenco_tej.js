// ================= ELENCO DE «NOBODY ANSWERS THE KNOCK»: personajes, caras, utilería y poses =================
// Va DESPUÉS de _volze_personajes.js (usa caraV, CARAS_CAT, trazoC, ojo*, ceja, ojeras, parpado, medialuna, boca*, estampa, sombra2D,
// anteojosV, accMat, bloque, gema). Estilo: bloques de plástico mate con bisel chico, ropa PINTADA (calcomanía), cabeza recta, caras v2.
// En 3D solo pelo (con textura de hebras y trenzas de eslabones), gorras, anteojos, y los accesorios que cuentan algo:
// la cinta métrica y las tijeras del sastre, el muñeco de Tib, los hilos de Marga, el llavero de Crane, los abrigos.
//
// QUIÉN ES QUIÉN (instancias del motor reutilizadas + 6 nuevas)
//   ME     = el narrador, sastre adolescente (escala .9): camisa blanca, chaleco azul marino con alfileres, cinta métrica al cuello,
//            tijeras grandes colgando del cinto, pelo castaño despeinado.
//   TIB    = el hermano chico (escala .74): pijama celeste con estrellitas, pelo rubio revuelto, muñeco de trapo en la mano izquierda.
//   MAMA   = muda, ojos tristes (cara de reposo «tristeMudo»): vestido lavanda floreado, trenza negra larga. abrigoRojo(MAMA, true) al final.
//   PAPA   = cansado (cara de reposo «cansado»): camisa a cuadros verde, overol de jean, gorra roja.
//   MARGA  = vieja (escala .9, encorvada): chal rosa, rodete gris, anteojos, hilos de colores al cuello.
//   CRANE  = Father Crane: ≈ 1,3 × más alto que un adulto, flaco, sotana negra con botonera, cuello clerical blanco, pelo gris
//            engominado, llavero en el cinto; cara de reposo «crane» (sonrisa de costado, no parpadea). abrigoPuesto(CRANE, "crane").
//   VECINOS[0..9] (abrigados, colores distintos) · NOVIO · NOVIA (velo) · CORO[0..3] (túnicas bordó con esclavina blanca)
//   ELENCO_V = todos en orden · ELENCO_N = { ME, TIB, MAMA, PAPA, MARGA, CRANE, NOVIO, NOVIA, V0..V9, C0..C3 }
//
// CONVENCIONES: las poses se llaman DESPUÉS de ponerP/enAire y de pose() del motor (que limpia todo y esconde la utilería por cuadro).
// k.g es el punto de los pies; el personaje mira a +z local. t = segundos (para ciclos), u = 0..1 (avance de una acción).
// setFace(k, "neutral") pone la cara de reposo del personaje (k.caraBase: Crane «crane», Mamá «tristeMudo», Papá «cansado»).
//
// API (todas devuelven algo útil o nada):
//   caras nuevas: crane, sonrisaFalsa, ternura, tristeMudo, llora, tapada, tos, habla, cansado, concentrado, canta, miedo, tristeza,
//     alivio, susto, enojo (+ todas las del catálogo v2: happy, warm, sad, worried, scared, terrified, horrified, shock, relieved,
//     determined, suspicious, gloomy, listen, frio, desprecio, aguanta, esfuerzo, terror, grito…)
//   quieto(k,t) · andar(k,t,{vel}) · correrV(k,t,{fuerte}) · mirarArriba(k,t,u) · senalar(k,t,u,{alto,mano}) · retroceder(k,t,u)
//   abrazarse(k,t) · boda(novio,novia,t) · ladear(k,t,u,{lado}) · caerAtras(k,t,u) · gesto(k,t,t0,tipo) · caer · saltar
//   taparBoca(a,b,u,{colocar=true,cara="tapada"})   A (a la derecha de B, de costado) le tapa la boca a B con la mano; el otro brazo
//                                                   por la espalda. colocar = pone a A junto a B (B ya puesto). B se agarra del brazo.
//   hablarManos(k,t,{vel=1})                        lengua de señas: las dos manos cambian de seña cada ≈ .45 s, golpecitos y giros
//   coser(k,t,{punto=null, tela=true})              aguja con hilo: tira el hilo en lazos; tela = retazo en la mano izquierda;
//                                                   punto = Vector3 del mundo donde entra la aguja (p. ej. un abrigo de la escena)
//   cortarTijera(k,t,{a=null, sobre=false, vel=1})  las tijeras grandes en la mano derecha, abren y cierran; a = punto a cortar (mundo);
//                                                   sobre = true: solo mueve el brazo derecho (llamarla después de trepar). Devuelve la
//                                                   punta (Vector3 mundo).
//   trepar(k,t,{h=0, vel=1})                        trepa la tela (la cara a +z, pegada a la pared de abrigos ≈ .45·s adelante)
//   levantarAbrigo(k,u,{tipo="rojo"})               se agacha y levanta el abrigo del piso (estaba 0,9·s adelante) hasta el pecho
//   toser(k,t,{cara="tos"})                         tose con el puño en la boca, sacudones
//   llorarMudo(k,t,{cara="llora"})                  llora sin ruido: cabeza gacha, hombros que tiemblan, lágrimas 3D que caen
//   asentir(k,t,{vel=1, fuerza=1})                  asiente («sí» sin voz, las bodas)
//   empujarRopero(k,u,{pasos=3})                    empuja con las dos manos (la cara de atrás del ropero a ≈ .95·s adelante);
//                                                   la escena mueve k.g y el ropero con u
//   tocarCampana(k,t,{periodo=2.4, cuerda=true, alto=8})  tira de la cuerda (dibuja la cuerda hasta `alto` m arriba). Devuelve el tirón 0..1
//   colgarAbrigo(k,u,{tipo="tib", gancho=null})     lleva el abrigo en la mano derecha hasta el gancho (Vector3 mundo; por defecto
//                                                   ≈ 2,5·s arriba y .9·s adelante) y lo deja colgado desde u = .75
//   abrigoEnMano(k, tipo|null, {mano="R", doblado=true})   tipo: "tib" (chico, azul) · "crane" (negro largo) · "rojo"
//   abrigoPuesto(k, tipo|null, on=true)             se lo pone (cáscara pintada sobre torso, mangas y faldón). Persistente.
//   abrigoRojo(k, on)                               = abrigoPuesto(k, "rojo", on)
//   abrigoColgado(tipo, pos, ry=0)                  el abrigo colgado en un gancho del mundo (pos = el gancho; cuelga hacia abajo)
//   abrigoEnPiso(tipo, pos, ry=0)                   el abrigo tirado en el piso (la calle)
//   lista(k, on, {leer=true})                       el papel con nombres y deudas en las dos manos, leyendo (cabeza gacha)
//   listaEn(pos, ry, rx)                            el papel solo en el mundo (planos de detalle)
//   saludarBuenasNoches(k,t,{hablar=true})          saludo chiquito con la mano, cabeza ladeada, boca que habla
//   escuchar(k,t)                                   la oreja contra la puerta (la puerta ≈ .5·s adelante), manos apoyadas
//   asustado(k,t,{u=1, cara="terror"})              encogido, manos en el pecho, tiembla
//   salirVentana(k,u,{alto=1, fondo=.55})           sale por la ventana (alféizar a `alto` m, `fondo` adelante): pierna arriba, se
//                                                   sube agachado, pasa y cae del otro lado. Termina parado ≈ 1,5·s adelante.
//   muneco(k, modo)                                 Tib: "mano" (por defecto, colgando de la mano izq.) · "abrazo" · null (sin muñeco)
//   tijeraCuelga(k, on)                             las tijeras colgadas del cinto del sastre (se esconden solas mientras corta)
//   ojosW(k) → [Vector3, Vector3] · bocaW(k) → Vector3   (centros de los ojos y de la boca en el mundo, para la cámara)
const H_CAD = 1.02, A_BRAZO = .42, F30 = 1 / 30;
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
const _ABAJO = new THREE.Vector3(0, -1, 0), _mb = new THREE.Matrix4(), _ax = new THREE.Vector3(), _ay = new THREE.Vector3(), _az = new THREE.Vector3();
const _frac = x => x - Math.floor(x), _suave = q => { q = cl(q); return q * q * (3 - 2 * q) };
const HC = k => k.hcad ?? H_CAD, AB = k => k.brazoA ?? A_BRAZO;   // alto de la cadera y ángulo de los brazos en «A» de cada uno (Sallow los tiene distintos)
function caraDz(kind, cerr = false) { return caraV(kind, cerr) }   // la reasigna _volze_personajes.js: la declaración tiene que existir

// ================= CARAS EXTRA del elenco: con las piezas de la v2 del integrador (_volze_personajes.js: trazoC, ojoSolido, ojoAnillo, ojoMedio,
// parpado, ojeras, ceja, medialuna, bocaSusto, bocaU, bocaArcoInv, bocaRecta, bocaO; EX, EY, MY, ERX, ERY). Misma complejidad que el catálogo:
// cejas que se afinan, ojeras en miedo/cansancio, medialuna rellena en risa/grito, labio bajo la boca triste, brillo en ojos asustados.
// dientes apretados: rectángulo redondeado negro con la fila de dientes blanca al medio y una raya
const dientesApret = (g, w = 100, h = 30) => { g.fillStyle = TINTA; g.beginPath(); g.roundRect(256 - w / 2, MY - h / 2, w, h, h * .35); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(256 - w / 2 + 7, MY - h / 2 + 6, w - 14, h - 12, 5); g.fill(); g.fillStyle = TINTA; g.fillRect(256 - w / 2 + 7, MY - 1.5, w - 14, 3) };
const dosE = (g, f) => [-1, 1].forEach(s => f(256 + s * EX, s));
// «frio»: mirada fija con cejas rectas y bajas, boca recta finita
CARAS_CAT.frio = g => { dosE(g, (x, s) => { ojoSolido(g, x, .85); trazoC(g, [[x - 28, EY - ERY - 16], [x, EY - ERY - 18], [x + 28, EY - ERY - 16 + s * 3]], 12, { ini: .35, fin: .35 }) }); bocaRecta(g, .11) };
// «desprecio»: un ojo entornado, una ceja alzada, media sonrisa torcida
CARAS_CAT.desprecio = g => { dosE(g, (x, s) => { if (s < 0) ojoMedio(g, x, s); else { ojoSolido(g, x); ceja(g, x, s, "duda") } }); trazoC(g, [[256 - 34, MY + 6], [256 + 6, MY + 6], [256 + 40, MY - 12]], 13, { ini: .35, fin: .3 }) };
// «aguanta»: cejas de enojo, dientes apretados (medialuna chata con dientes)
CARAS_CAT.aguanta = g => { dosE(g, (x, s) => { ojoSolido(g, x, .9); ceja(g, x, s, "enojo") }); dientesApret(g, 100, 30) };
// «esfuerzo»: ojos apretados, cejas de enojo, dientes apretados más anchos, ojeras de cansancio
CARAS_CAT.esfuerzo = g => { dosE(g, (x, s) => { ojoApret(g, x, s); ceja(g, x, s, "enojo"); ojeras(g, x, s, 1) }); dientesApret(g, 120, 36) };
// «wow»: asombro feliz, ojos grandes con brillo, cejas altas, medialuna con dientes
CARAS_CAT.wow = g => { dosE(g, (x, s) => { ojoSolido(g, x, 1.2, { brillo: true }); ceja(g, x, s, "alta") }); medialuna(g, 130, 64, { dientes: true }) };
// «mira»: mirando algo arriba, ojos con brillo, cejas altas, «o» chica
CARAS_CAT.mira = g => { dosE(g, (x, s) => { ojoSolido(g, x, 1.05, { brillo: true, dy: -4 }); ceja(g, x, s, "alta") }); bocaO(g, 10, 13) };
// «furia»: cejas de enojo bien marcadas, ojos chicos, grito con dientes (boca hacia abajo)
CARAS_CAT.furia = g => { dosE(g, (x, s) => { ojoSolido(g, x, .85); ceja(g, x, s, "enojo") }); bocaSusto(g, 78, 58) };
// «grito» (pisa la del catálogo: es NELL llamando «Say my name»): ojos apretados, cejas de pena, boca enorme abierta con dientes
CARAS_CAT.grito = g => { dosE(g, (x, s) => { ojoApret(g, x, s); ceja(g, x, s, "pena") }); bocaSusto(g, 92, 92) };
// «terror»: ojos enormes con brillo, párpado alto, cejas de pena, doble ojera, boca de susto con dientes
CARAS_CAT.terror = g => { dosE(g, (x, s) => { ojoSolido(g, x, 1.25, { brillo: true }); ceja(g, x, s, "pena"); ojeras(g, x, s, 2) }); bocaSusto(g, 86, 88) };
// «educada»: Nell mirando a un extraño: ojos un poco chicos sin cejas, una sonrisita chata de compromiso
CARAS_CAT.educada = g => { dosE(g, x => ojoSolido(g, x, .88)); bocaU(g, .13, 10) };
// «vacia»: los olvidados. Sin rasgos.
CARAS_CAT.vacia = g => { };
// «sallow» (no se usa: hay un Sallow nuevo): ojos chiquitos fijos con ojeras, sin cejas, una U finísima demasiado ancha
CARAS_CAT.sallow = g => { dosE(g, (x, s) => { ojoSolido(g, x - s * 14, .5); ojeras(g, x - s * 14, s, 2) }); trazoC(g, [[256 - 150, MY - 50], [256 - 130, MY + 60], [256 + 130, MY + 60], [256 + 150, MY - 50]], 9, { ini: .2, fin: .2 }) };
// ---------- caras de «Nobody Answers The Knock»
// «crane»: la cara de reposo de Father Crane: ojos chicos y quietos (los ojos NO sonríen), párpado bajo, una sonrisa de costado que sube
// solo del lado derecho, con un hoyuelo en la punta
CARAS_CAT.crane = g => { dosE(g, (x, s) => { ojoSolido(g, x, .78); trazoC(g, [[x - 26, EY - ERY * .55], [x, EY - ERY * .75], [x + 26, EY - ERY * .55]], 9, { ini: .3, fin: .3 }) });
  trazoC(g, [[256 - 72, MY + 6], [256 - 10, MY + 16], [256 + 50, MY + 4], [256 + 84, MY - 24]], 13, { ini: .3, fin: .45 }); trazoC(g, [[256 + 80, MY - 34], [256 + 92, MY - 22], [256 + 88, MY - 10]], 6, { ini: .2, fin: .2 }) };
// «sonrisaFalsa»: Crane sonriendo a alguien: medialuna torcida (más alta a la derecha), ojos medio cerrados sin brillo, una ceja alzada
CARAS_CAT.sonrisaFalsa = g => { dosE(g, (x, s) => { ojoMedio(g, x, s); if (s > 0) ceja(g, x, s, "duda") });
  g.save(); g.translate(256, MY); g.rotate(-.16); g.translate(-256, -MY); medialuna(g, 150, 46, { dientes: true, curva: 8 }); g.restore() };
// «ternura»: ojos cerrados contentos (arcos), cejas apenas de pena, sonrisa chica
CARAS_CAT.ternura = g => { dosE(g, (x, s) => { ojoArco(g, x, true); trazoC(g, [[x - s * 24, EY - ERY - 22], [x + s * 4, EY - ERY - 30], [x + s * 26, EY - ERY - 24]], 10, { ini: .4, fin: .3 }) }); bocaU(g, .2, 26) };
// «tristeMudo»: la madre: párpados caídos de pena, doble ojera, boca cerrada en arco chato (sin labio: no habla)
CARAS_CAT.tristeMudo = g => { dosE(g, (x, s) => { ojoSolido(g, x, .9, { dy: 5 }); parpado(g, x, s, "pena"); ojeras(g, x, s, 2) }); bocaArcoInv(g, .12, 8, false) };
// «llora»: ojos apretados, cejas de pena, ojeras, boca temblando en arco con labio (las lágrimas son 3D: llorarMudo)
CARAS_CAT.llora = g => { dosE(g, (x, s) => { ojoApret(g, x, -s); ceja(g, x, s, "pena"); ojeras(g, x, s, 2) }); bocaArcoInv(g, .18, 20) };
// «tapada»: le taparon la boca: ojos enormes con brillo, cejas de pena, sin boca (la tapa la mano)
CARAS_CAT.tapada = g => { dosE(g, (x, s) => { ojoSolido(g, x, 1.25, { brillo: true }); ceja(g, x, s, "pena"); ojeras(g, x, s, 1) }) };
// «tos»: ojos apretados, boca «o» abierta
CARAS_CAT.tos = g => { dosE(g, (x, s) => { ojoApret(g, x, s); ceja(g, x, s, "pena") }); bocaO(g, 20, 26) };
// «habla»: hablando bajito (Tib: «goodnight»): ojos normales, medialuna chica abierta
CARAS_CAT.habla = g => { dosE(g, x => ojoSolido(g, x)); medialuna(g, 70, 34, { curva: 4 }) };
// «cansado»: el padre: ojos a media asta, ojeras dobles, boca recta un poco caída a un lado
CARAS_CAT.cansado = g => { dosE(g, (x, s) => { ojoMedio(g, x, s); ojeras(g, x, s, 2) }); bocaRecta(g, .13, -5) };
// «concentrado»: cosiendo: mirada abajo, una ceja de duda, boca corta torcida
CARAS_CAT.concentrado = g => { dosE(g, (x, s) => { ojoSolido(g, x, .9, { dy: 9 }); if (s < 0) ceja(g, x, s, "duda") }); bocaRecta(g, .08, 6) };
// «canta»: el coro: ojos cerrados para arriba, boca abierta redonda grande
CARAS_CAT.canta = g => { dosE(g, (x, s) => { ojoArco(g, x, false); ceja(g, x, s, "alta") }); bocaO(g, 24, 32) };
// ---------- caras de «Nobody Wears Red»
// «curious» (pisa la del catálogo): ojos GRANDES con brillo (Mia), una ceja de duda, «o» chica
CARAS_CAT.curious = g => { dosE(g, (x, s) => { ojoSolido(g, x, 1.2, { brillo: true }); ceja(g, x, s, "duda") }); bocaO(g, 10, 13) };
// «mouthFull»: el señor Pike masticando la manzana: ojos contentos entornados, cachetes inflados (dos arcos hacia afuera), boca cerrada ondulada
CARAS_CAT.mouthFull = g => { dosE(g, (x, s) => { ojoArco(g, x, true); trazoC(g, [[256 + s * 92, MY - 44], [256 + s * 132, MY + 2], [256 + s * 96, MY + 44]], 11, { ini: .2, fin: .2 }) });
  trazoC(g, [[256 - 42, MY + 6], [256 - 14, MY - 8], [256 + 14, MY + 10], [256 + 42, MY - 4]], 13, { ini: .35, fin: .35 }) };
// «estricta»: mamá en la puerta («Not red? Not red.»): mirada firme, cejas rectas un poco en V, boca recta apretada
CARAS_CAT.estricta = g => { dosE(g, (x, s) => { ojoSolido(g, x, .92); trazoC(g, [[x + s * 30, EY - ERY - 34], [x, EY - ERY - 26], [x - s * 28, EY - ERY - 18]], 13, { ini: .35, fin: .5 }) }); bocaRecta(g, .17) };
// «estrictaTierna»: estricta pero con cariño: las mismas cejas firmes con una media sonrisa de costado
CARAS_CAT.estrictaTierna = g => { dosE(g, (x, s) => { ojoSolido(g, x, .92); trazoC(g, [[x + s * 30, EY - ERY - 32], [x, EY - ERY - 26], [x - s * 28, EY - ERY - 20]], 12, { ini: .35, fin: .5 }) });
  trazoC(g, [[256 - 46, MY + 2], [256, MY + 10], [256 + 40, MY + 2], [256 + 56, MY - 12]], 13, { ini: .35, fin: .35 }) };
// «kindSad» (la señora Pike): ojos con párpado de pena, cejas de pena, una sonrisita chica y triste
CARAS_CAT.kindSad = g => { dosE(g, (x, s) => { ojoSolido(g, x, .95, { dy: 4 }); ceja(g, x, s, "pena"); ojeras(g, x, s, 1) }); bocaU(g, .14, 12) };
// alias en castellano (los nombres que usa el guion)
Object.assign(CARAS_CAT, { miedo: CARAS_CAT.scared, tristeza: CARAS_CAT.sad, alivio: CARAS_CAT.relieved, susto: CARAS_CAT.horrified, enojo: CARAS_CAT.angry, alegre: CARAS_CAT.happy,
  boquita: CARAS_CAT.mouthFull, strict: CARAS_CAT.estricta, strictWarm: CARAS_CAT.estrictaTierna, tiernaTriste: CARAS_CAT.kindSad });
const SIN_PARPADEO = new Set(["relieved", "alivio", "paz", "cerrados", "sopla", "esfuerzo", "happyD", "grito", "sallow", "vacia", "vuelve", "terror", "ternura", "llora", "tos", "canta", "mouthFull", "boquita"]);
// UN parpadeo de 4 cuadros (a 30 fps) cada 1,2–1,6 s, desfasado por personaje (Crane no parpadea nunca: k.sinParpadeo)
function parpadeo(k, t) { if (k.caraFija || k.sinParpadeo) return false; const T = 1.2 + .4 * _frac(k.idx * .618 + .31), ph = (t + T * _frac(k.idx * .377 + .15)) % T;
  if (ph < 4 * F30 && k.cara && !SIN_PARPADEO.has(k.cara)) { const m = caraV(k.cara, true); if (k.decal.material.map !== m) { k.decal.material.map = m; k.decal.material.needsUpdate = true } return true } return false }
// setFace: Sallow siempre con su sonrisa (k.caraFija); los olvidados (k.sinCara) quedan «vacia» cuando la escena pide «neutral»
{ const sf0 = setFace; setFace = (k, f) => sf0(k, k.caraFija || (f === "neutral" && k.caraBase ? k.caraBase : k.sinCara && f === "neutral" ? "vacia" : f)) }
// caraVuelve(k, u, cara): la cara de un olvidado vuelve: u = 0 lisa («vacia») … 1 la cara pedida (por defecto «neutral»). 11 pasos cacheados.
const CARA_VUELVE = {};
function caraVuelve(k, u, cara = "neutral") { const q = Math.round(cl(u) * 10) / 10, m = k.decal.material; let t;
  if (q <= 0) t = caraV("vacia"); else if (q >= 1) t = caraV(cara);
  else t = CARA_VUELVE[cara + q] ||= tex(512, 384, g => { g.globalAlpha = 1 - q; g.drawImage(caraV("vacia").image, 0, 0); g.globalAlpha = q; g.drawImage(caraV(cara).image, 0, 0); g.globalAlpha = 1 });
  k.cara = q >= 1 ? cara : "vuelve"; if (m.map !== t) { m.map = t; m.needsUpdate = true } return t }

// ================= ROPA PINTADA (texturas planas con sombreado suave): estampados de colores, cera, quemaduras =================
const ROPAC = {};
// manchas de grasa/hollín: gotas negras irregulares con un brillo chico (sembradas: siempre las mismas)
function manchasG(g, w, h, n, seed, y0 = 0) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = y0 + r() * (h - y0), R = 8 + r() * 16; g.fillStyle = "rgba(22,18,14,.86)"; g.beginPath();
    for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, rr = R * (.65 + r() * .55); g.lineTo(x + Math.cos(a) * rr * 1.7, y + Math.sin(a) * rr * .6) } g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.ellipse(x - R * .25, y - R * .25, R * .22, R * .12, -.5, 0, 7); g.fill() } }
// chorreadas de CERA: gota de cera clara con un hilo que cae y termina en una bolita, brillo arriba
function manchasCera(g, w, h, n, seed, y0 = 0, col = "rgba(222,200,140,.8)") { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = y0 + r() * (h - y0) * .85, R = 4 + r() * 9;
    g.fillStyle = col; g.beginPath(); for (let j = 0; j < 11; j++) { const a = j / 11 * 6.283, rr = R * (.55 + r() * .7); g.lineTo(x + Math.cos(a) * rr * 1.3, y + Math.sin(a) * rr * .8) } g.closePath(); g.fill();   // salpicón irregular
    for (let d = 0, nd = 1 + (r() * 2 | 0); d < nd; d++) { const xd = x + (r() - .5) * R * 1.4, L = R * (1 + r() * 3.2), wd = R * (.18 + r() * .2); g.beginPath(); g.moveTo(xd - wd, y); g.lineTo(xd + wd, y); g.lineTo(xd + wd * .7, y + L); g.arc(xd, y + L, wd * 1.25, 0, Math.PI); g.closePath(); g.fill() }   // chorritos que caen
    for (let d = 0; d < 4; d++) { g.beginPath(); g.arc(x + (r() - .5) * R * 4, y + (r() - .5) * R * 3, 1 + r() * 2.5, 0, 7); g.fill() }   // gotitas sueltas
    g.fillStyle = "rgba(255,250,230,.35)"; g.beginPath(); g.ellipse(x - R * .3, y - R * .2, R * .3, R * .16, 0, 0, 7); g.fill() } }
// quemaduras de cera en la piel: manchas rojizas con el centro rosado y una ampollita
function quemadurasG(g, x0, y0, w, h, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, R = 4 + r() * 7;
    g.fillStyle = "rgba(170,70,58,.45)"; g.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, rr = R * (.6 + r() * .7); g.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr) } g.closePath(); g.fill();
    g.fillStyle = "rgba(226,140,120,.55)"; g.beginPath(); g.ellipse(x + R * .2, y, R * .6, R * .4, r() * 3, 0, 7); g.fill(); if (r() < .5) { g.fillStyle = "rgba(255,236,214,.6)"; g.beginPath(); g.arc(x - R * .2, y - R * .1, R * .22, 0, 7); g.fill() } } }
// remiendo: un parche de otro color con puntadas
function remiendoG(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(x, y + h - 6, w, 6); g.setLineDash([10, 8]); g.strokeStyle = "rgba(240,230,210,.75)"; g.lineWidth = 4; g.strokeRect(x + 7, y + 7, w - 14, h - 14); g.setLineDash([]) }
// estampados nuevos (además de los de estampa(): rayas, franjas, rombos, zigzag, guarda, lunares):
//   floreado (flores grandes de 5 pétalos con hojitas) · florecitas (chiquitas, sin hojas) · cuadros (vichy) · rayitas (finas)
// esc = escala del dibujo (.5 en brazos y piernas, que tienen la mitad de píxeles por metro que el torso)
function estampaC(g, w, h, kind, base, alt, alt2, esc = 1) { g.save(); if (esc !== 1) g.scale(esc, esc); const W = w / esc, H = h / esc;
  if (kind === "floreado" || kind === "florecitas") { const big = kind === "floreado", R = big ? 30 : 15, paso = big ? 118 : 64, r = rng(big ? 77 : 31);
    for (let y = paso * .45, f = 0; y < H + R; y += paso * .78, f++) for (let x = (f % 2) * paso / 2 + paso * .2; x < W + R; x += paso) { const xx = x + (r() - .5) * paso * .25, yy = y + (r() - .5) * paso * .25, rot = r() * 6;
      if (big) { g.fillStyle = "#5e8a52"; for (const a of [rot + 2.2, rot + 4.1]) { g.beginPath(); g.ellipse(xx + Math.cos(a) * R * 1.05, yy + Math.sin(a) * R * 1.05, R * .5, R * .22, a, 0, 7); g.fill() } }
      g.fillStyle = alt; for (let p = 0; p < 5; p++) { const a = rot + p / 5 * 6.283; g.beginPath(); g.ellipse(xx + Math.cos(a) * R * .55, yy + Math.sin(a) * R * .55, R * .45, R * .32, a, 0, 7); g.fill() }
      g.fillStyle = alt2 || "#f2c230"; g.beginPath(); g.arc(xx, yy, R * .27, 0, 7); g.fill() } }
  else if (kind === "cuadros") { g.fillStyle = alt; g.globalAlpha = .55; for (let x = 0; x < W; x += 56) g.fillRect(x, 0, 26, H); for (let y = 0; y < H; y += 56) g.fillRect(0, y, W, 26); g.globalAlpha = 1 }
  else if (kind === "rayitas") { g.fillStyle = alt; for (let x = 10; x < W; x += 34) g.fillRect(x, 0, 9, H) }
  else if (kind === "estrellitas") { const r = rng(404), estrella = (x, y, R, a) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5, rr = i % 2 ? R * .45 : R; g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr) } g.closePath(); g.fill() };
    for (let y = 40, f = 0; y < H + 30; y += 92, f++) for (let x = (f % 2) * 60 + 30; x < W + 30; x += 120) { const xx = x + (r() - .5) * 40, yy = y + (r() - .5) * 30;
      if (r() < .7) { g.fillStyle = r() < .5 ? alt : (alt2 || "#f4e27a"); estrella(xx, yy, 13 + r() * 6, r() * 6) } else { g.fillStyle = alt2 || "#f4e27a"; g.beginPath(); g.arc(xx, yy, 14, 0, 7); g.fill(); g.fillStyle = base; g.beginPath(); g.arc(xx + 7, yy - 4, 12, 0, 7); g.fill() } } }
  else estampa(g, W, H, kind, base, alt);
  g.restore() }
const patronC = (g, w, h, o, base) => { g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); estampaC(g, w, h, o.kind, base, o.alt || "#efe6d2", o.alt2, .5); g.restore() };
// frente/espalda del torso. o: { col, kind, alt, alt2, levita: [col, chaleco, camisa, corbata], cadena: col, chaleco: [col, botón], panuelo: col, cuello: col,
//   botones: col, delantal: [col, borde, "cuero"?], chal: [col, guarda], traje: [camisa, moño, flor], encaje: col, faja: [col, vivo], tirantes: col,
//   remiendos: [col, …], manchas: n (grasa), cera: n (chorreadas de cera), seed }
function torsoC(o, back = false) { const key = "t" + JSON.stringify(o) + back; return ROPAC[key] ||= tex(512, 512, (g, w, h) => {
  g.fillStyle = o.col; g.fillRect(0, 0, w, h); if (o.kind) estampaC(g, w, h, o.kind, o.col, o.alt || "#efe6d2", o.alt2);
  if (o.tejido) { const [c1, c2] = o.tejido; g.fillStyle = c1; for (let y = 70; y < h; y += 150) g.fillRect(0, y, w, 26); g.fillStyle = c2; for (let y = 130, f = 0; y < h; y += 150, f++) for (let x = (f % 2) * 30 + 15; x < w; x += 60) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill() }
    g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 2; for (let y = 8; y < h; y += 16) for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 8); g.lineTo(x + 16, y); g.stroke() } }
  if (o.cuelloR && !back) { g.strokeStyle = o.cuelloR; g.lineWidth = 22; g.beginPath(); g.arc(256, -30, 120, .25, Math.PI - .25); g.stroke() }
  if (o.overol) { g.fillStyle = o.overol; g.fillRect(0, 300, w, h - 300); if (!back) { g.fillRect(150, 190, 212, 120); g.fillRect(150, 0, 40, 200); g.fillRect(322, 0, 40, 200); g.fillStyle = "#f2d060"; for (const x of [170, 342]) { g.beginPath(); g.arc(x, 200, 11, 0, 7); g.fill() } g.strokeStyle = "rgba(255,255,255,.5)"; g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeRect(160, 200, 192, 100); g.setLineDash([]) } else { g.save(); g.lineWidth = 40; g.strokeStyle = o.overol; g.beginPath(); g.moveTo(120, 0); g.lineTo(380, 310); g.moveTo(392, 0); g.lineTo(132, 310); g.stroke(); g.restore() } }
  if (o.escudo && !back) { const [c1, c2] = o.escudo, x = 256, y = 250; g.fillStyle = c1; g.beginPath(); g.moveTo(x - 60, y - 60); g.lineTo(x + 60, y - 60); g.lineTo(x + 60, y + 10); g.quadraticCurveTo(x + 50, y + 60, x, y + 80); g.quadraticCurveTo(x - 50, y + 60, x - 60, y + 10); g.closePath(); g.fill(); g.fillStyle = c2; g.font = "bold 80px sans-serif"; g.textAlign = "center"; g.fillText("7", x, y + 38) }
  if (o.cuello && !back) { g.fillStyle = o.cuello; g.beginPath(); g.moveTo(160, 0); g.lineTo(256, 110); g.lineTo(352, 0); g.closePath(); g.fill() }
  if (o.chaleco) { g.fillStyle = o.chaleco[0]; if (back) g.fillRect(0, 0, w, h); else { g.beginPath(); g.moveTo(0, 0); g.lineTo(196, 0); g.lineTo(256, 150); g.lineTo(256, h); g.lineTo(0, h); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(316, 0); g.lineTo(256, 150); g.lineTo(256, h); g.lineTo(w, h); g.closePath(); g.fill();
      g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(253, 150, 6, h - 150); if (o.chaleco[1]) { g.fillStyle = o.chaleco[1]; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(276, 200 + i * 80, 12, 0, 7); g.fill() } } } }
  if (o.levita) { const [lc, ch, cam, cor] = o.levita; g.fillStyle = lc; if (back) { g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(250, 300, 10, h - 300); for (const x of [200, 312]) { g.fillStyle = "#4a4440"; g.beginPath(); g.arc(x, 410, 11, 0, 7); g.fill() } }
    else { g.fillStyle = ch; g.fillRect(150, 0, 212, h); g.fillStyle = cam; g.beginPath(); g.moveTo(186, 0); g.lineTo(256, 120); g.lineTo(326, 0); g.closePath(); g.fill(); g.fillStyle = cor; g.beginPath(); g.moveTo(232, 14); g.lineTo(280, 14); g.lineTo(268, 112); g.lineTo(256, 126); g.lineTo(244, 112); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(256, 180 + i * 78, 10, 0, 7); g.fill() }
      g.fillStyle = lc; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 256, 0); g.lineTo(256 + s * 66, 0); g.lineTo(256 + s * 150, 210); g.lineTo(256 + s * 106, 260); g.lineTo(256 + s * 106, h); g.lineTo(256 + s * 256, h); g.closePath(); g.fill() }
      g.fillStyle = "rgba(255,255,255,.08)"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 66, 0); g.lineTo(256 + s * 150, 210); g.lineTo(256 + s * 120, 236); g.lineTo(256 + s * 96, 0); g.closePath(); g.fill() } }
    // gastada: brillos de uso y deshilachado en los bordes
    g.fillStyle = "rgba(160,150,140,.10)"; const r = rng(91 + (back ? 1 : 0)); for (let i = 0; i < 26; i++) g.fillRect(r() * w, r() * h, 6 + r() * 30, 2 + r() * 4) }
  if (o.cadena && !back) { g.strokeStyle = o.cadena; g.lineWidth = 9; g.setLineDash([12, 6]); g.beginPath(); g.moveTo(262, 260); g.quadraticCurveTo(300, 330, 352, 300); g.stroke(); g.setLineDash([]) }
  if (o.tirantes) { g.fillStyle = o.tirantes; g.fillRect(130, 0, 34, h); g.fillRect(348, 0, 34, h) }
  if (o.chal) { const V = (d, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = "miter"; g.beginPath(); g.moveTo(-10, 250 - d); g.lineTo(256, 470 - d); g.lineTo(522, 250 - d); g.stroke() };
    g.fillStyle = o.chal[0]; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, 250); g.lineTo(256, 470); g.lineTo(0, 250); g.closePath(); g.fill(); estampa(g, w, 250, "rombos", o.chal[0], oscV(o.chal[0], .82)); if (o.chal[1]) V(40, 18, o.chal[1]) }
  if (o.traje && !back) { const [cam, mo, flor] = o.traje; g.fillStyle = cam; g.beginPath(); g.moveTo(186, 0); g.lineTo(326, 0); g.lineTo(256, 230); g.closePath(); g.fill();
    g.fillStyle = "rgba(0,0,0,.35)"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 70, 0); g.lineTo(256 + s * 96, 0); g.lineTo(256 + s * 8, 250); g.lineTo(256, 236); g.closePath(); g.fill() }
    g.fillStyle = mo; g.beginPath(); g.moveTo(256, 44); g.lineTo(222, 26); g.lineTo(222, 64); g.closePath(); g.fill(); g.beginPath(); g.moveTo(256, 44); g.lineTo(290, 26); g.lineTo(290, 64); g.closePath(); g.fill(); g.fillRect(248, 36, 16, 16);
    if (flor) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.fillStyle = "#f6f2ea"; g.beginPath(); g.arc(140 + Math.cos(a) * 15, 110 + Math.sin(a) * 15, 11, 0, 7); g.fill() } g.fillStyle = flor; g.beginPath(); g.arc(140, 110, 9, 0, 7); g.fill() } }
  if (o.delantal) { const [dc, db, tipo] = o.delantal; g.fillStyle = dc; g.fillRect(0, 226, w, 22); if (!back) { g.fillRect(150, 60, 212, 180); g.fillRect(96, 236, 320, h - 236); g.fillRect(156, 0, 18, 64); g.fillRect(338, 0, 18, 64);
      g.strokeStyle = db; g.lineWidth = 8; g.strokeRect(186, 340, 140, 80); g.fillStyle = db; g.fillRect(96, h - 30, 320, 12);
      if (tipo === "cuero") { g.setLineDash([9, 7]); g.strokeStyle = "rgba(240,220,180,.6)"; g.lineWidth = 3; g.strokeRect(160, 70, 192, 160); g.strokeRect(106, 246, 300, h - 290); g.setLineDash([]);
        g.fillStyle = "rgba(0,0,0,.18)"; for (const [x, y, ww, hh] of [[110, 300, 60, 6], [330, 380, 70, 5], [200, 450, 90, 6]]) g.fillRect(x, y, ww, hh);   // marcas y rayones del cuero
        g.fillStyle = "rgba(255,240,210,.14)"; g.fillRect(150, 60, 212, 14) } } }
  // «Nobody Wears Red»: mancha de pintura gris sobre el delantal de mamá (pincelada gruesa de bordes ásperos, con chorritos)
  if (o.pintura && !back) { const r = rng(o.seed || 61), col = o.pintura; g.fillStyle = col; g.strokeStyle = col; g.lineCap = "round";
    for (let i = 0; i < 5; i++) { g.lineWidth = 26 + r() * 16; g.beginPath(); const y = 330 + i * 9 + r() * 6; g.moveTo(168 + r() * 20, y + 20); g.quadraticCurveTo(250, y - 22 + r() * 14, 336 - r() * 24, y - 6); g.stroke() }
    for (let i = 0; i < 4; i++) { const x = 190 + i * 38 + r() * 12, L = 20 + r() * 46; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 360 + L); g.stroke(); g.beginPath(); g.arc(x, 360 + L, 7, 0, 7); g.fill() }
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(160 + r() * 200, 290 + r() * 30, 3 + r() * 5, 0, 7); g.fill() }
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(200, 322, 90, 6) }
  // «Nobody Wears Red»: UNA margarita grande impresa en el pecho (Mia): pétalos blancos, centro amarillo
  if (o.flor && !back) { const [pc, cc] = o.flor, x = 256, y = 250, R = 62; g.fillStyle = pc; for (let p = 0; p < 8; p++) { const a = p / 8 * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * R * .62, y + Math.sin(a) * R * .62, R * .42, R * .2, a, 0, 7); g.fill() }
    g.fillStyle = cc; g.beginPath(); g.arc(x, y, R * .3, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(x - 6, y - 6, R * .1, 0, 7); g.fill() }
  if (o.encaje) { g.fillStyle = o.encaje; for (let x = 0; x < w + 32; x += 40) { g.beginPath(); g.arc(x, 0, 22, 0, Math.PI); g.fill() } }
  if (o.faja) { g.fillStyle = o.faja[0]; g.fillRect(0, h - 104, w, 54); if (o.faja[1]) { g.fillStyle = o.faja[1]; g.fillRect(0, h - 84, w, 12) } }
  if (o.panuelo) { g.fillStyle = o.panuelo; g.fillRect(96, 0, 320, 40); if (!back) { g.beginPath(); g.moveTo(150, 24); g.lineTo(256, 190); g.lineTo(362, 24); g.closePath(); g.fill(); g.fillStyle = "rgba(255,255,255,.55)"; for (const [x, y] of [[210, 60], [300, 60], [256, 120], [236, 90], [276, 90]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill() } g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(96, 36, 320, 6) } }
  if (o.corazon && !back) { const x = 330, y = 300, r = 34; g.fillStyle = o.corazon; g.beginPath(); g.moveTo(x, y + r * 1.4); g.bezierCurveTo(x - r * 2.2, y + r * .2, x - r * 1.1, y - r * 1.4, x, y - r * .35); g.bezierCurveTo(x + r * 1.1, y - r * 1.4, x + r * 2.2, y + r * .2, x, y + r * 1.4); g.fill() }
  if (o.bufanda) { const [b1, b2] = o.bufanda; for (let x = 0; x < w; x += 64) { g.fillStyle = (x / 64) % 2 ? b2 : b1; g.fillRect(x, 0, 64, 70) } if (!back) for (let y = 70; y < 330; y += 52) { g.fillStyle = ((y - 70) / 52) % 2 ? b2 : b1; g.fillRect(320, y, 74, 52) } }
  // sotana: botonera larga de botoncitos al medio (y la costura)
  if (!back && o.botonera) { g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(250, 0, 12, h); for (let i = 0; i < 11; i++) { const y = 70 + i * 42; g.fillStyle = o.botonera; g.beginPath(); g.arc(256, y, 8, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(253, y - 3, 3, 0, 7); g.fill() } }
  // cuello clerical: banda blanca arriba con la lengüeta cuadrada al medio
  if (o.clerical) { g.fillStyle = o.clerical; g.fillRect(150, 0, 212, 22); if (!back) { g.fillRect(232, 0, 48, 52); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(232, 48, 48, 4) } }
  // esclavina del coro: capa corta blanca sobre los hombros con el borde en ondas y un ribete
  if (o.esclavina) { const [c1, c2] = o.esclavina, yb = back ? 150 : 175; g.fillStyle = c1; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, yb - 40);
    for (let x = w; x >= 0; x -= 32) g.quadraticCurveTo(x - 16, yb + 26 - Math.abs(x - 256) * .12, x - 32, yb - 40 + (back ? 0 : 0)); g.closePath(); g.fill();
    if (c2) { g.strokeStyle = c2; g.lineWidth = 8; g.beginPath(); g.moveTo(0, yb - 58); g.lineTo(w, yb - 58); g.stroke() } if (!back && o.cruz) { g.fillStyle = o.cruz; g.fillRect(250, 60, 12, 60); g.fillRect(234, 78, 44, 12) } }
  // alfileres clavados en el pecho (cabezas de colores con la aguja plateada), y un carretel de hilo pintado en el bolsillo
  if (!back && o.alfileres) { const r = rng(o.seed || 31), cols = ["#e8403a", "#f2d040", "#4a8ae0", "#f4f4f4", "#5ab05a", "#e870b0"];
    for (let i = 0; i < o.alfileres; i++) { const x = 330 + r() * 120, y = 120 + r() * 120, a = -.6 + r() * 1.2, L = 34 + r() * 14;
      g.strokeStyle = "#d8dce2"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * L, y + Math.cos(a) * L); g.stroke(); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.arc(x - 3, y - 3, 2.5, 0, 7); g.fill() }
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(70, 300, 110, 6); g.fillStyle = "#c9a26a"; g.fillRect(96, 262, 20, 44); g.fillStyle = "#d8403a"; g.fillRect(100, 270, 12, 28); g.fillStyle = "#8a6238"; g.fillRect(92, 260, 28, 6); g.fillRect(92, 302, 28, 6) }
  if (!back && o.botones) { g.fillStyle = o.botones; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(256, 150 + k * 82, 11, 0, 7); g.fill() } }
  if (o.remiendos) o.remiendos.forEach((c, i) => back ? remiendoG(g, i ? 300 : 70, i ? 120 : 300, 120, 100, c) : remiendoG(g, i ? 70 : 340, i ? 330 : 380, 110, 96, c));
  if (o.manchas) manchasG(g, w, h, o.manchas, (o.seed || 7) + (back ? 50 : 0), 120);
  if (o.cera) manchasCera(g, w, h, back ? Math.ceil(o.cera / 3) : o.cera, (o.seed || 7) + (back ? 60 : 0), back ? 120 : 190);
  { const gp = (x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r) };   // pliegues pintados
    gp(0, 140, 150, .16); gp(w, 140, 150, .16); gp(256, h, 220, .12); g.strokeStyle = "rgba(0,0,0,.06)"; g.lineWidth = 14; g.lineCap = "round"; for (const [x0, y0, x1, y1] of [[60, 200, 180, 330], [452, 210, 340, 340], [200, 420, 300, 460]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 20, (y0 + y1) / 2, x1, y1); g.stroke() }
    const br = g.createRadialGradient(200, 160, 0, 200, 160, 200); br.addColorStop(0, "rgba(255,255,255,.10)"); br.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = br; g.fillRect(0, 0, w, h) }
  sombra2D(g, w, h, .12) }) }
const torsoLadoC = o => ROPAC["l" + JSON.stringify(o)] ||= tex(64, 64, (g, w, h) => { g.fillStyle = o.levita ? o.levita[0] : o.chaleco ? o.chaleco[0] : o.chal ? o.chal[0] : o.col; g.fillRect(0, 0, w, h);
  if (o.kind && !o.levita && !o.chaleco && !o.chal) estampaC(g, w, h, o.kind, o.col, o.alt || "#efe6d2", o.alt2, .125);
  if (o.delantal) { g.fillStyle = o.delantal[0]; g.fillRect(0, 28, w, 3) } if (o.faja) { g.fillStyle = o.faja[0]; g.fillRect(0, h - 13, w, 7) } if (o.panuelo) { g.fillStyle = o.panuelo; g.fillRect(0, 0, w, 5) } sombra2D(g, w, h, .12) });
// brazo: manga hasta `manga` (0 sin manga … 1 larga) con estampado (kind/alt/alt2), puño (punoH = alto: arremangado grueso), rayas, guante (y guanteDesde),
// manchas, cera, quemaduras (n, en la piel), remiendo; el resto es la mano color piel
// manos con color de piel (pedido del dueño, 28-nov-2026): la manga nunca llega a la punta; queda un 24 % de mano
const brazoC = o => ROPAC["b" + JSON.stringify(o)] ||= tex(128, 256, (g, w, h) => { const y = h * Math.min(o.manga ?? .82, .76); g.fillStyle = o.skin; g.fillRect(0, 0, w, h); g.fillStyle = o.col; g.fillRect(0, 0, w, y);
  if (o.kind) patronC(g, w, y, o, o.col);
  if (o.rayas) { g.fillStyle = o.rayas; for (let yy = 34; yy < y - 34; yy += 54) g.fillRect(0, yy, w, 16) }
  if (o.puno) { const ph = o.punoH || 20; g.fillStyle = o.puno; g.fillRect(0, y - ph - 6, w, ph); if (o.punoH) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y - ph / 2 - 6, w, 3) } }
  if (o.remiendo) remiendoG(g, 18, h * .3, 92, 60, o.remiendo);
  if (o.alfiletero) { const yy = y - 46; g.fillStyle = "#6a4a2a"; g.fillRect(0, yy - 4, w, 10); g.fillStyle = o.alfiletero; g.beginPath(); g.ellipse(64, yy - 16, 30, 24, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; for (const a of [-.8, 0, .8]) { g.beginPath(); g.moveTo(64, yy - 40); g.quadraticCurveTo(64 + a * 40, yy - 16, 64, yy + 8); g.stroke() }
    const cols = ["#f2d040", "#f4f4f4", "#4a8ae0", "#5ab05a"]; [[50, -30], [76, -34], [60, -22], [84, -18]].forEach(([x, dy], i) => { g.strokeStyle = "#d8dce2"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, yy + dy); g.lineTo(x - 6, yy + dy - 22); g.stroke(); g.fillStyle = cols[i]; g.beginPath(); g.arc(x - 6, yy + dy - 22, 5, 0, 7); g.fill() }) }
  if (o.manchas) manchasG(g, w, y, o.manchas, o.seed || 3);
  if (o.cera) manchasCera(g, w, y, o.cera, (o.seed || 3) + 20, 10);
  g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, y, w, 4);
  if (o.quemaduras) quemadurasG(g, 10, y + 16, w - 20, h * .95 - y - 16, o.quemaduras, (o.seed || 3) + 40);
  if (o.guante) { const yg = h * (o.guanteDesde ?? .76); g.fillStyle = o.guante; g.fillRect(0, yg, w, h - yg); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, yg + 6, w, 7); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, yg, w, 5) }
  sombra2D(g, w, h, .1) });
// pierna: pantalón hasta `largo` (debajo, media o piel) con estampado, pollera/levita pintada arriba hasta `falda` (con estampado si hay kind);
// zapato = franja oscura abajo (cana = alto), gastado = raspones; frente = 1 → la cara de adelante (delantalP: el delantal sigue hasta la rodilla; cera)
const piernaC = o => ROPAC["p" + JSON.stringify(o)] ||= tex(128, 256, (g, w, h) => { const L = h * (o.largo ?? .87);
  g.fillStyle = o.media || o.skin; g.fillRect(0, 0, w, h); g.fillStyle = o.col; g.fillRect(0, 0, w, L);
  if (o.rayado) { g.fillStyle = o.rayado; for (let x = 10; x < w; x += 26) g.fillRect(x, 0, 6, L) }
  if (o.kind && !o.falda) patronC(g, w, L, o, o.col);
  if (o.denim) { const r = rng(o.seed || 5); for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.08)"; g.fillRect(r() * w, r() * L, 1 + r() * 3, 1) }
    const kn = g.createRadialGradient(w / 2, L * .5, 4, w / 2, L * .5, 60); kn.addColorStop(0, "rgba(255,255,255,.12)"); kn.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = kn; g.fillRect(0, 0, w, L);
    g.strokeStyle = "rgba(230,190,110,.35)"; g.setLineDash([5, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(8, 0); g.lineTo(8, L); g.stroke(); g.setLineDash([]); g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(0, L - 16, w, 5) }
  if (!o.falda) { g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(w / 2 - 2, 0, 4, L * .9) }
  if (o.remiendo) remiendoG(g, 20, h * .42, 86, 56, o.remiendo);
  if (o.manchas) manchasG(g, w, L, o.manchas, o.seed || 5, 20);
  if (o.falda) { const yf = h * o.falda; g.fillStyle = o.faldaCol || o.col; g.fillRect(0, 0, w, yf); if (o.kind) patronC(g, w, yf, o, o.faldaCol || o.col); if (o.ruedo) { g.fillStyle = o.ruedo; g.fillRect(0, yf - 24, w, 14) } if (o.remiendoF) remiendoG(g, 24, yf * .35, 80, 50, o.remiendoF); g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, yf, w, 5) }
  if (o.frente && o.delantalP) { const yd = h * .5; g.fillStyle = o.delantalP; g.fillRect(0, 0, w, yd); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, yd - 6, w, 6) }
  if (o.frente && o.cera) manchasCera(g, w, L, o.cera, (o.seed || 5) + 9, 10);
  if (L < h * .86) { g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, L, w, 4) }
  const zb = h * (1 - (o.cana ?? .13)); g.fillStyle = o.zapato || "#2a2220"; g.fillRect(0, zb, w, h - zb); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(0, zb, w, 4);
  // «Never Leave Your Shoes Outside»: suela clara, cordones cruzados en el frente (Mia: zapatitos azules con cordones amarillos), pies descalzos
  if (o.suela) { g.fillStyle = o.suela; g.fillRect(0, h - 11, w, 11); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, h - 13, w, 3) }
  if (o.cordones && o.frente) { const y0 = zb + 6, y1 = h - (o.suela ? 15 : 6), n = 3, dy = (y1 - y0) / n; g.strokeStyle = o.cordones; g.lineWidth = 7; g.lineCap = "round";
    for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(34, y0 + i * dy); g.lineTo(94, y0 + (i + 1) * dy - 3); g.moveTo(94, y0 + i * dy); g.lineTo(34, y0 + (i + 1) * dy - 3); g.stroke() }
    g.fillStyle = o.cordones; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(64 + s * 15, y0 - 1, 14, 7, s * .5, 0, 7); g.fill() } g.beginPath(); g.arc(64, y0, 5, 0, 7); g.fill(); g.lineCap = "butt" }
  if (o.pies) { const gr = g.createLinearGradient(0, zb - 14, 0, h); gr.addColorStop(0, "rgba(230,120,100,0)"); gr.addColorStop(1, "rgba(220,110,95,.25)"); g.fillStyle = gr; g.fillRect(0, zb - 14, w, h - zb + 14);
    g.fillStyle = "rgba(150,80,60,.35)"; g.fillRect(0, zb - 4, w, 3);   // el tobillo
    if (o.frente) { const ht = (h - zb) * .58, yb = h - 3; let x = 6; g.lineWidth = 3; g.strokeStyle = "rgba(140,70,55,.7)";
      for (const ww of [30, 23, 21, 19, 17]) { const hh = ht * (ww / 30) ** .5, y0 = yb - hh; g.fillStyle = "rgba(255,200,180,.35)"; g.beginPath(); g.roundRect(x, y0, ww, hh, [ww * .45, ww * .45, 3, 3]); g.fill(); g.stroke();
        g.fillStyle = "rgba(255,240,232,.9)"; g.beginPath(); g.ellipse(x + ww / 2, y0 + hh * .32, ww * .28, hh * .2, 0, 0, 7); g.fill(); x += ww + 2 } } }
  if (o.gastado) { g.fillStyle = "rgba(200,190,170,.3)"; for (let i = 0; i < 8; i++) g.fillRect(6 + (i * 37) % (w - 30), zb + 8 + (i * 13) % Math.max(4, h - zb - 14), 12 + (i * 7) % 16, 3) }
  sombra2D(g, w, h, .1) });

// ================= PELO COMO EL DE VOLZE: pieza esculpida con mechones, surcos y textura de hebras =================
// Base: un casco continuo (caja redondeada alrededor de la cabeza) que cubre arriba, costados y nuca hasta la línea de cada estilo y se hunde
// en la cabeza debajo de esa línea. Encima: surcos irregulares entre mechones grandes (desplazamiento + oclusión en el color de vértice: crestas
// claras, surcos oscuros), ruido de volumen asimétrico, mechones sueltos en lágrima (flequillo de 3–5, puntas que salen), trenzas de eslabones
// alternados, rodete de vueltas. Material: textura de hebras finas a lo largo del peinado (mapa de color) + bump con los surcos (1024 px).
// Estilos: "despeinado" · "trenzas" · "coletas" · "atras" · "melena" · "rodete" · "coleta" · "jopo" · "corto" · "rulos" · "calvo". Colores PELO_COL.
const PELO_COL = { rubio: "#e6b340", choco: "#5b3a24", castano: "#8a5a34", rojo: "#b2502a", gris: "#cfcfd3", negro: "#2a2422", blanco: "#ecebe6" };
const _sst = (a, b, v) => { const q = cl((v - a) / (b - a)); return q * q * (3 - 2 * q) };
// hebras: líneas finas onduladas a lo largo de v (mapa de color) y, en el bump, surcos más anchos cada tanto
const [T_HEBRAS_C, T_HEBRAS_B] = (() => { const W = 1024, H = 1024, r = rng(90210), c = mk(W, H), b = mk(W, H), g = c.getContext("2d"), z = b.getContext("2d");
  g.fillStyle = "#e8e8e8"; g.fillRect(0, 0, W, H); z.fillStyle = "#808080"; z.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { const x = r() * W, a = 4 + r() * 10, ph = r() * 6, dark = r() < .55, lw = .7 + r() * 2.2;
    g.strokeStyle = dark ? `rgba(0,0,0,${.08 + r() * .16})` : `rgba(255,255,255,${.2 + r() * .35})`; z.strokeStyle = dark ? `rgba(0,0,0,${.15 + r() * .2})` : `rgba(255,255,255,${.15 + r() * .2})`;
    g.lineWidth = z.lineWidth = lw; g.beginPath(); z.beginPath(); for (let y = 0; y <= H; y += 32) { const xx = x + a * Math.sin(y / H * 6.283 * 1.5 + ph); y ? (g.lineTo(xx, y), z.lineTo(xx, y)) : (g.moveTo(xx, y), z.moveTo(xx, y)) } g.stroke(); z.stroke() }
  for (let x = 0; x < W;) { const w = 10 + r() * 16, ph = r() * 6; for (const [ctx, col] of [[g, "rgba(0,0,0,.14)"], [z, "rgba(0,0,0,.55)"]]) { ctx.strokeStyle = col; ctx.lineWidth = w * (ctx === z ? .5 : .35); ctx.beginPath(); for (let y = 0; y <= H; y += 32) { const xx = x + 6 * Math.sin(y / H * 9 + ph); y ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y) } ctx.stroke() } x += 40 + r() * 60 }
  return [c, b].map(cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t }) })();
T_HEBRAS_C.colorSpace = THREE.SRGBColorSpace;
const M_PELO2 = {}; const matPelo = (col, rep = 3, brillo = 0) => M_PELO2[col + rep + (brillo ? "b" : "")] ||= (() => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: brillo ? .2 : .42, metalness: brillo ? .15 : 0, vertexColors: true, map: T_HEBRAS_C.clone(), bumpMap: T_HEBRAS_B.clone(), bumpScale: 2.2, side: THREE.DoubleSide });
  [m.map, m.bumpMap].forEach(t => { t.repeat.set(rep, 1); t.needsUpdate = true }); return m })();
// color de vértice: degradé suave por alto × oclusión (ao 0 = cresta, 1 = surco)
const _colorPelo = (G, ao = null, y0 = .1, y1 = 1) => { const P = G.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const s = (.82 + .18 * _sst(y0, y1, P.getY(i))) * (1 - .55 * (ao ? ao[i] : 0)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = s } G.setAttribute("color", new THREE.BufferAttribute(c, 3)); return G };
// mechón suelto: lágrima aplastada contra el cráneo (la textura de hebras corre a lo largo)
const GEO_MECHON = (() => { const pr = [[.001, 0], [.62, .06], [.86, .26], [.8, .52], [.5, .8], [.18, .95], [.001, 1]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(pr, 12) })();
const _CEN_P = new THREE.Vector3(0, .5, -.05);
function mechonG(b, d, L, r, ap = .42) { const B = new THREE.Vector3(...b), Y = new THREE.Vector3(...d).normalize(), Z = B.clone().sub(_CEN_P).normalize(); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z);
  const g = GEO_MECHON.clone(); g.applyMatrix4(new THREE.Matrix4().makeBasis(X.multiplyScalar(r), Y.multiplyScalar(L), Z.multiplyScalar(r * ap)).setPosition(B)); return _colorPelo(g, null, -.3, 1) }
// cfg: frente/lado/nuca = borde del pelo (coords de la cabeza: .05 mentón … .71 coronilla) · fleqBaja: [x, ancho, cuánto] · largo: estira costados y nuca
// surcos: { n, prof, modo: "a" (alrededor) | "x" (peinado atrás), seed } · raya: x de la raya (surco hondo de adelante a atrás) · vol, asim (ruido de volumen)
// bultos: [[azimut, alto, ancho, cuánto]] · mechones: [[base, dir, largo, grosor]] · trenzas: { r, n } · rodete: [x, y, z, r] · cola: [base, dir, r, largo]
function cascoPeloV(cfg) { const G = new THREE.SphereGeometry(1, 80, 56), P = G.attributes.position, C = new THREE.Vector3(0, .41, -.02), E = [.43, .42 + (cfg.alto || 0), .42], v = new THREE.Vector3(), ao = new Float32Array(P.count);
  const S = cfg.surcos || { n: 0 }, r = rng(S.seed || 7), L = cfg.largo || 1, fl = cfg.fleqBaja;
  const surcos = Array.from({ length: S.n || 0 }, (_, i) => [(i + .5 + (r() - .5) * .6) / S.n, .25 + r() * .5, .6 + r() * .8]);   // [posición 0..1, ancho relativo, hondura relativa]
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < P.count; i++) { v.set(P.getX(i), P.getY(i), P.getZ(i)); const a = Math.atan2(v.x, v.z), t = Math.abs(a) / Math.PI;
    const q = [v.x, v.y, v.z].map((u, j) => Math.sign(u) * Math.pow(Math.abs(u), .36) * E[j]); let x = q[0], y = q[1], z = q[2];
    if (L > 1 && y < 0 && t > .22) y *= lerp(1, L, _sst(.22, .45, t));
    const Y = C.y + y;
    let yB = t < .5 ? lerp(cfg.frente, cfg.lado, _sst(.12, .5, t)) : lerp(cfg.lado, cfg.nuca, _sst(.5, .88, t));
    if (fl && t < .3) yB -= fl[2] * Math.exp(-(((x - fl[0]) / fl[1]) ** 2)) * (1 - _sst(.15, .3, t));
    yB += .025 * Math.sin(a * 7 + ph[0]) + .015 * Math.sin(a * 13 + ph[1]);   // borde despar
    const vis = _sst(yB - .03, yB + .03, Y), arriba = _sst(.45, .75, Y);
    let f = 1 + (cfg.vol || 0) * arriba + (cfg.asim ?? .03) * (Math.sin(a * 2 + ph[2]) * .7 + Math.sin(a * 5 + ph[3]) * .3) * arriba, dip = 0;
    if (surcos.length) { const u = S.modo === "x" ? (x / E[0] + 1) / 2 : (a / Math.PI + 1) / 2; for (const [p, w, h] of surcos) { const d = Math.abs(u - p), dd = Math.min(d, 1 - d) * S.n; dip += h * Math.exp(-((dd / (w * .35)) ** 2)) } dip = Math.min(1, dip) * _sst(.45, .7, Y) }
    if (cfg.raya != null) { const dr = (x - cfg.raya) / .03; const rr = Math.exp(-dr * dr) * _sst(.6, .8, Y) * (z > -.1 ? 1 : _sst(-.4, -.1, z)); dip = Math.max(dip, rr) }
    f -= (S.prof || .04) * dip; (cfg.bultos || []).forEach(([ba, by, bw, bk]) => { const da = Math.atan2(Math.sin(a - ba), Math.cos(a - ba)); f += bk * Math.exp(-((da / bw) ** 2) - (((Y - by) / (bw * .5)) ** 2)) });
    ao[i] = dip * vis; f = lerp(.76, f, vis); P.setXYZ(i, C.x + x * f, C.y + y * f, C.z + z * f) }
  G.computeVertexNormals(); return _colorPelo(G, ao) }
const ESTILOS_PELO = {
  despeinado: { frente: .68, lado: .4, nuca: .26, vol: .05, asim: .05, surcos: { n: 9, prof: .05, modo: "a", seed: 3 }, bultos: [[.5, .86, .5, .07], [-.7, .82, .4, .04], [2.6, .8, .6, .05]],
    mechones: [[[-.26, .8, .3], [.3, -.6, .5], .24, .12], [[-.08, .82, .31], [.45, -.6, .45], .27, .13], [[.12, .8, .3], [.55, -.5, .4], .22, .11], [[.27, .78, .28], [.6, -.35, .3], .2, .1],
      [[.1, .9, -.05], [.7, .3, .6], .22, .12], [[-.2, .89, .02], [-.6, .25, .7], .2, .11], [[.43, .62, -.1], [.3, -.8, -.2], .2, .09], [[-.15, .7, -.44], [-.3, -.8, -.4], .2, .1]] },
  trenzas: { frente: .62, lado: .42, nuca: .3, raya: 0, surcos: { n: 10, prof: .035, modo: "x", seed: 11 },
    mechones: [[[-.2, .82, .3], [-.25, -.7, .55], .2, .12], [[-.05, .84, .31], [-.1, -.7, .55], .19, .11], [[.07, .84, .31], [.12, -.7, .55], .19, .11], [[.21, .82, .3], [.28, -.7, .5], .2, .12]],
    trenzas: { r: .085, n: 7, base: [.42, .5, -.1] } },
  coletas: { frente: .62, lado: .42, nuca: .3, raya: 0, surcos: { n: 8, prof: .035, modo: "x", seed: 5 }, cola2: 1 },
  atras: { frente: .75, lado: .42, nuca: .28, vol: .04, asim: .02, surcos: { n: 11, prof: .055, modo: "x", seed: 21 }, bultos: [[0, .84, .5, .04], [.9, .7, .4, .03]],
    mechones: [[[.4, .5, .16], [0, -1, .05], .14, .06], [[-.4, .5, .16], [0, -1, .05], .14, .06], [[.1, .9, -.38], [.1, -.4, -1], .18, .1]] },
  melena: { frente: .64, lado: -.18, nuca: -.2, largo: 1.75, fleqBaja: [-.16, .2, .08], raya: .12, surcos: { n: 8, prof: .045, modo: "a", seed: 13 }, bultos: [[1.3, .2, .6, .05], [-1.3, .15, .6, .07]],
    mechones: [[[-.26, .78, .29], [-.5, -.6, .4], .26, .12], [[-.08, .8, .31], [-.3, -.7, .5], .24, .11], [[.43, .1, .05], [.15, -1, .1], .22, .1], [[-.44, .05, -.05], [-.2, -1, 0], .24, .1]] },
  rodete: { frente: .66, lado: .42, nuca: .32, raya: -.08, surcos: { n: 10, prof: .04, modo: "x", seed: 17 }, rodete: [0, .9, -.24, .17],
    mechones: [[[.2, .8, .29], [.5, -.6, .4], .2, .1], [[.33, .74, .25], [.4, -.8, .2], .2, .08], [[-.42, .58, .05], [-.1, -1, .1], .16, .07]] },
  coleta: { frente: .66, lado: .42, nuca: .32, raya: .1, surcos: { n: 9, prof: .04, modo: "x", seed: 19 }, cola: [[0, .76, -.42], [0, -.85, -.5], .12, .42],
    mechones: [[[-.18, .8, .3], [-.4, -.6, .45], .22, .11], [[0, .82, .31], [-.2, -.7, .5], .2, .1]] },
  jopo: { frente: .72, lado: .44, nuca: .3, surcos: { n: 8, prof: .045, modo: "x", seed: 23 }, bultos: [[0, .82, .55, .14]],
    mechones: [[[-.12, .86, .26], [.1, .4, .9], .22, .13], [[.1, .87, .24], [.2, .45, .85], .2, .12], [[.3, .62, .1], [0, -1, .1], .14, .07], [[-.3, .62, .1], [0, -1, .1], .14, .07]] },
  corto: { frente: .7, lado: .44, nuca: .32, asim: .03, surcos: { n: 10, prof: .035, modo: "a", seed: 29 }, bultos: [[.4, .84, .5, .04]],
    mechones: [[[-.22, .82, .29], [.7, -.4, .4], .2, .1], [[-.05, .84, .3], [.75, -.35, .35], .2, .1], [[.13, .82, .29], [.8, -.3, .3], .18, .09]] },
  rulos: { frente: .68, lado: .4, nuca: .3, vol: .06, surcos: { n: 14, prof: .07, modo: "a", seed: 31 }, rulos: 1 },
  // coletasG (Mia, «Nobody Wears Red»): dos coletas GRANDES que salen a los costados y caen, flequillo de 4 mechones gruesos
  coletasG: { frente: .64, lado: .44, nuca: .3, raya: 0, vol: .03, surcos: { n: 8, prof: .035, modo: "x", seed: 5 }, cola2: { r: .2, L: .56, x: .47, y: .6, abre: 1.6, sube: .3 },
    mechones: [[[-.2, .82, .3], [-.25, -.7, .55], .2, .12], [[-.05, .84, .31], [-.1, -.7, .55], .19, .11], [[.08, .84, .31], [.12, -.7, .55], .19, .11], [[.21, .82, .3], [.28, -.7, .5], .2, .12]] },
  // ---- estilos de «Nobody Answers The Knock»
  // revuelto (Tib, recién levantado): casco con bultos desparejos y mechones que salen PARA ARRIBA y a los costados (remolino atrás)
  revuelto: { frente: .66, lado: .4, nuca: .28, vol: .07, asim: .07, surcos: { n: 11, prof: .06, modo: "a", seed: 41 }, bultos: [[.3, .88, .45, .08], [-1.1, .84, .5, .06], [2.8, .82, .5, .07]],
    mechones: [[[-.2, .84, .26], [-.3, .25, .9], .2, .11], [[.02, .87, .26], [.15, .3, .9], .22, .12], [[.22, .83, .24], [.6, .1, .7], .2, .1], [[-.05, .91, -.12], [-.15, .5, -.8], .2, .11],
      [[.18, .88, -.22], [.5, .35, -.7], .18, .1], [[-.32, .8, -.1], [-.9, .25, -.2], .18, .09], [[.4, .68, -.05], [.9, .05, -.1], .17, .08], [[-.08, .78, -.4], [-.2, .1, -1], .18, .09], [[.3, .78, .24], [.5, -.4, .6], .16, .08]] },
  // engominado (Crane): peinado para atrás, pegado y brillante, surcos de peine parejos, raya al costado y un rulito de frente que se le escapa
  engominado: { frente: .76, lado: .46, nuca: .3, vol: .01, asim: .01, raya: -.15, brillo: 1, surcos: { n: 18, prof: .045, modo: "x", seed: 43 }, bultos: [[0, .86, .5, .03]],
    mechones: [[[.06, .78, .3], [.4, -.7, .2], .14, .06]] },
  // trenzaLarga (la madre): raya al medio, pelo tirante a los costados y UNA trenza larga de eslabones que cae por la espalda
  trenzaLarga: { frente: .64, lado: .4, nuca: .26, raya: 0, surcos: { n: 12, prof: .04, modo: "x", seed: 47 },
    mechones: [[[-.2, .8, .3], [-.5, -.55, .3], .2, .1], [[.2, .8, .3], [.5, -.55, .3], .2, .1]],
    trenzas: { r: .095, n: 13, base: [0, .42, -.36], lados: [1], dir: [.05, -1, -.18] } } };
// peloC(estilo, col, { lazo }): devuelve un Group (casco + mechones + trenzas/rodete/cola) para k.peloG. lazo = color del moño (trenzas/coletas)
function peloC(estilo, col, op = {}) { if (estilo === "calvo") return null; const cfg = ESTILOS_PELO[estilo] || ESTILOS_PELO.corto, G = new THREE.Group(), m = matPelo(col, 3, cfg.brillo), mS = matPelo(col, 1, cfg.brillo);
  const add = (geo, mat = m) => { const me = new THREE.Mesh(geo, mat); me.castShadow = me.receiveShadow = true; me.userData.pelo = 1; G.add(me); return me };
  add(cascoPeloV(cfg)); const extra = [];
  (cfg.mechones || []).forEach(([b, d, L, r]) => extra.push(mechonG(b, d, L, r)));
  if (cfg.rulos) { const rr = rng(5); for (let i = 0; i < 26; i++) { const u = i / 26, a = i * 2.4, R = .12 + Math.sqrt(u) * .3; extra.push(mechonG([Math.cos(a) * R, .92 - u * .3, Math.sin(a) * R - .04], [Math.cos(a) * .3, .4 + rr() * .4, Math.sin(a) * .3], .12 + rr() * .05, .09)) } }
  if (cfg.rodete) { const [x, y, z, R] = cfg.rodete; for (let i = 0; i < 3; i++) { const tg = new THREE.TorusGeometry(R * (1 - i * .3), R * .42 * (1 - i * .15), 12, 28); tg.rotateX(-Math.PI / 2 + .5); tg.translate(x, y + i * R * .45, z + i * .02); extra.push(_colorPelo(tg, null, .6, 1.2)) } const s = new THREE.SphereGeometry(R * .4, 14, 10); s.translate(x, y + R * 1.2, z + .04); extra.push(_colorPelo(s)) }
  if (cfg.cola) { const [b, d, r, Lc] = cfg.cola; for (let i = 0; i < 3; i++) extra.push(mechonG([b[0] + (i - 1) * .05, b[1], b[2]], [d[0] + (i - 1) * .2, d[1], d[2]], Lc * (1 - i * .1 + (i === 1 ? .1 : 0)), r * .9, .8)) }
  if (cfg.cola2) { const c2 = cfg.cola2 === 1 ? {} : cfg.cola2, R2 = c2.r ?? .12, L2 = c2.L ?? .36, x2 = c2.x ?? .44, y2 = c2.y ?? .56;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) extra.push(mechonG([s * x2, y2, -.1], [s * (.8 - i * .15) * (c2.abre ?? 1), -.7 - i * .1 + (c2.sube ?? 0), -.15 + i * .1], L2 + i * .03, R2, .8)) }
  if (cfg.trenzas) { const { r: R, n, base, lados = [-1, 1], dir: dd = [.22, -1, .18] } = cfg.trenzas; for (const s of lados) { let p = new THREE.Vector3(s * base[0], base[1], base[2]); const dir = new THREE.Vector3(s * dd[0], dd[1], dd[2]).normalize(), seg = R * 1.45;
      for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(1, 14, 10), lado = i % 2 ? 1 : -1, rr = R * (1 - i * .035); g.scale(rr * 1.05, seg * .78, rr * .8); g.rotateZ(lado * .55); g.translate(lado * rr * .3, 0, 0);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate()); g.applyQuaternion(q); g.translate(p.x, p.y, p.z); extra.push(_colorPelo(g, null, -.6, .8)); p = p.clone().addScaledVector(dir, seg * .62) }
      if (op.lazo) { const k = new THREE.Group(); k.position.copy(p).addScaledVector(dir, -.02); G.add(k); monoCinta(k, op.lazo, 0, 0, .02, .75) }
      const pun = mechonG([p.x, p.y + .03, p.z], [dir.x * .4, -1, dir.z], .12, .07, .9); extra.push(pun) } }
  if (extra.length) add(mergeG(extra.map(g => [g, new THREE.Matrix4()])).setAttribute("color", new THREE.BufferAttribute(new Float32Array(extra.reduce((a, g) => (a.push(...(g.index ? g.toNonIndexed() : g).attributes.color.array), a), [])), 3)), mS);
  G.userData.pelo = 1; return G }
// barbaC(k, col): perilla lisa de UNA pieza debajo de la boca, con un patrón tejido IMPRESO (filas de V) como las barbas de Volze
const T_TEJIDO = tex(128, 128, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(0,0,0,.22)"; g.lineWidth = 3; for (let y = 4; y < h; y += 12) for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 7); g.lineTo(x + 12, y); g.stroke() } }, [2, 2]);
function barbaC(k, col) { const m = new THREE.MeshStandardMaterial({ color: col, map: T_TEJIDO, roughness: .6 });
  const g = new THREE.CapsuleGeometry(.1, .2, 6, 16); g.rotateZ(Math.PI / 2); g.scale(1, 1.05, .55); const b = part(g, m, 0, .13, .355, k.head, 0); b.userData.pelo = 1;
  for (const s of [-1, 1]) { const p = part(new THREE.CapsuleGeometry(.04, .1, 4, 10), m, s * .17, .19, .35, k.head, 0); p.rotation.z = s * .5; p.scale.z = .55; p.userData.pelo = 1 } }
// sombreros y moños: piezas lisas de plástico
const M_PELO = {}; const peloMat = col => M_PELO[col] ||= new THREE.MeshStandardMaterial({ color: col, roughness: .45 });
const pzP = (h, geo, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = part(geo, peloMat(col), x, y, z, h, 0); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.userData.pelo = 1; return m };
const esfP = r => new THREE.SphereGeometry(r, 18, 12);
function gorraLisa(h, col) { pzP(h, new THREE.SphereGeometry(.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col, 0, .6, -.01, 0, 0, 0, 1, .7, 1); pzP(h, RB(.6, .04, .34, .02, 2), col, 0, .63, .44, .12) }
const gorraTela = gorraLisa, gorraChata = gorraLisa;
function panueloC(h, col) { pzP(h, new THREE.SphereGeometry(.42, 24, 14, 0, Math.PI * 2, 0, Math.PI * .58), col, 0, .5, -.03, 0, 0, 0, 1, .95, .96); pzP(h, esfP(.1), col, 0, .34, -.42) }
function monoCinta(h, col, x = .22, y = .88, z = -.06, tam = 1) { for (const q of [-1, 1]) pzP(h, new THREE.ConeGeometry(.11 * tam, .22 * tam, 14), col, x + q * .12 * tam, y, z, 0, 0, q * Math.PI / 2); pzP(h, esfP(.06 * tam), col, x, y, z) }
function velo(k, col = "#f4f4f4") { const geo = new THREE.BoxGeometry(.68, .9, .02); geo.translate(0, -.45, -.05); const v = part(geo, new THREE.MeshStandardMaterial({ color: col, roughness: .5, transparent: true, opacity: .9 }), 0, .86, -.34, k.head, 0); v.rotation.x = .22; v.castShadow = false; v.userData.pelo = 1 }
// ================= VESTIR: reconstruye al personaje con seis bloques + ropa pintada; pelo y sombreros FUNDIDOS en pocas mallas (una por color) =================
// o: { skin (pasa por pielPastel salvo sinPastel), torso: {…torsoC}, brazo: {…brazoC}, pierna: {…piernaC}, pelo: [estilo, col] (peloC), gorra: col, panuelo: col,
//      peloExtra: h => {} (más pelo/moños, se funde con el resto), anteojos, barba: col, bigote: col, extra: k => {}, escala, encorvado,
//      forma: { torso: [w, h, d], brazo: [w, largo, d], pierna: [w, largo, d], cabeza: [w, h, d], sepPierna, cuello, cabezaZ, dedos: colorGuante }, cabezaMat }
const MANO_INVIS = new THREE.MeshBasicMaterial({ visible: false });
const FORMA0 = { torso: [1.04, 1.04, .52], brazo: [.5, 1.04, .5], pierna: [.5, 1.02, .5], cabeza: [.74, .66, .7], sepPierna: .26, cuello: 0, cabezaZ: 0, dedos: null };
function vestirC(k, o) { const skin = (typeof pielPastel === "function" && !o.sinPastel) ? pielPastel(o.skin) : o.skin, F = { ...FORMA0, ...(o.forma || {}) }; k.skin = skin; k.r6 = true; delete k.falda; delete k.pasoMax; delete k.zancMax; k.encorvado = o.encorvado || 0; k.flamea = [];
  [k.body, k.armL, k.armR, k.legL, k.legR].forEach(gr => [...gr.children].forEach(c => { if (c.isMesh || c.userData.pelo || c.userData.bota || c.userData.dedo) gr.remove(c) })); [...k.head.children].forEach(c => { if (c !== k.decal) k.head.remove(c) });
  const [tw, th, td] = F.torso, [bw, bl, bd] = F.brazo, [pw, pl, pd] = F.pierna, [cw, ch, cd] = F.cabeza, yS = pl + th - .08, yH = pl + th + F.cuello;
  k.hcad = pl; k._p0 = { armY: yS, armX: tw / 2 + bw / 2, armL: bl }; k._forma = F; delete k.abrigos; k._vest = o; k._mz = { brazos: [], piernas: [] }; delete k._ezMats;
  const plast = map => new THREE.MeshStandardMaterial({ map, roughness: .32 }), t = o.torso;   // brillo de plástico
  k._mz.torso = part(RB(tw, th, td, .05), boxMats(plast(torsoLadoC(t)), plast(torsoC(t)), plast(torsoC(t, true))), 0, pl + th / 2, 0, k.body, 0);
  [k.armL, k.armR].forEach((a, i) => { k._mz.brazos[i] = part(RB(bw, bl, bd, .05), plast(brazoC({ skin, ...o.brazo, seed: (o.brazo.seed || 3) + i })), 0, .08 - bl / 2, 0, a, 0); part(RB(bw * 1.03, bl * .2, bd * 1.03, .05), new THREE.MeshStandardMaterial({ color: skin, roughness: .5 }), 0, .08 - bl * .9, 0, a, 0);   // la mano, color piel (también la punta) a.position.set((i ? 1 : -1) * k._p0.armX, yS, 0);
    const hd = i ? k.handR : k.handL; a.add(hd); hd.position.set(0, .18 - bl, 0); hd.rotation.set(0, 0, 0); hd.material = MANO_INVIS; hd.castShadow = hd.receiveShadow = false });   // la mano: ancla invisible para la utilería
  [k.legL, k.legR].forEach((l, i) => { const po = { skin, ...o.pierna, seed: (o.pierna.seed || 5) + i }, lado = plast(piernaC(po)); k._mz.piernas[i] = part(RB(pw, pl, pd, .05), boxMats(lado, plast(piernaC({ ...po, frente: 1 })), lado), 0, .01 - pl / 2, 0, l, 0); l.position.set((i ? 1 : -1) * F.sepPierna, pl, 0) });
  const mCab = o.cabezaMat || new THREE.MeshStandardMaterial({ color: skin, roughness: .6, emissive: skin, emissiveIntensity: .28 });
  k.head.position.set(0, yH, F.cabezaZ); part(RB(cw, ch, cd, .075, 4), mCab, 0, .05 + ch / 2, 0, k.head, 0);
  if (F.cuello) part(new THREE.CylinderGeometry(.1, .13, F.cuello + .12, 8), mCab, 0, yH - F.cuello / 2 + .02, F.cabezaZ * .6, k.body, 0);
  k.decal.geometry = new THREE.PlaneGeometry(cw, ch * .84); k.decal.position.set(0, .07 + ch / 2, cd / 2 + .0015); k.decal.material.transparent = true; k.decal.material.needsUpdate = true;
  // dedos largos (Sallow): cuatro bloques finos y un pulgar en la punta de cada brazo, con pivote (se curvan: dedosSallow)
  k.dedos = []; if (F.dedos) { const md = accMat(F.dedos, { roughness: .55 }); [k.armL, k.armR].forEach(a => { [[-.105, 0, .3], [-.035, 0, .35], [.035, 0, .35], [.105, 0, .31], [0, .12, .2]].forEach(([x, z, L]) => {
      const pv = new THREE.Group(); pv.position.set(x * bw / .32, .1 - bl, z * bd / .34); pv.userData.dedo = 1; a.add(pv); const geo = new THREE.BoxGeometry(.055, L, .06); geo.translate(0, -L / 2, 0); part(geo, md, 0, 0, 0, pv, 0); k.dedos.push(pv) }) }) }
  const tmp = new THREE.Group(); if (o.gorra) gorraLisa(tmp, o.gorra); if (o.panuelo) panueloC(tmp, o.panuelo); if (o.peloExtra) o.peloExtra(tmp);
  tmp.updateMatrixWorld(true); const porCol = new Map(); tmp.traverse(m => { if (!m.isMesh) return; const key = m.material.color.getHexString() + (m.material.roughness) + (m.material.side || 0); if (!porCol.has(key)) porCol.set(key, [m.material, []]); porCol.get(key)[1].push([m.geometry, m.matrixWorld.clone()]) });
  k.peloG = new THREE.Group(); k.head.add(k.peloG); porCol.forEach(([mat, list]) => { const me = part(mergeG(list), mat, 0, 0, 0, k.peloG, 0); me.userData.pelo = 1 });
  if (o.pelo) { const hm = peloC(...o.pelo); if (hm) { k.peloG.add(hm); hm.scale.set(cw / .74, ch / .66, cd / .7) } }   // el pelo se ajusta a la cabeza (Crane la tiene angosta y alta)
  if (o.anteojos) anteojosV(k); if (o.barba) barbaC(k, o.barba); if (o.bigote) { const m = accMat(o.bigote); for (const s of [-1, 1]) { bloque(k.head, m, .19, .06, .05, s * .1, .345, .37, 0, 0, s * -.15) } } if (o.extra) o.extra(k);
  k.body.scale.setScalar(o.escala || 1); k.arrugas = 0; k._arena = null; setFace(k, "neutral"); return k }

// ================= ACCESORIOS PERSISTENTES (parte del personaje, no utilería) =================
const EL_ACERO = new THREE.MeshStandardMaterial({ color: "#e4e8ee", roughness: .32, metalness: .55, emissive: "#3a3e44", emissiveIntensity: .35 }), EL_ACERO_O = new THREE.MeshStandardMaterial({ color: "#9aa0a8", roughness: .35, metalness: .5 });
const EL_MANGO = new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: .35 }), EL_LATON = new THREE.MeshStandardMaterial({ color: "#caa24c", roughness: .28, metalness: .85 });
const EL_HIERRO = new THREE.MeshStandardMaterial({ color: "#5a5c62", roughness: .45, metalness: .7 });
// ---------- las TIJERAS grandes de sastre: dos mitades (hoja de acero afinada + mango negro con ojo), tornillo de bronce. Origen = el tornillo,
// las hojas hacia +z (≈ .62), los ojos hacia −z. abrir(a) abre las hojas a radianes (0 cerradas).
function nuevaTijera() { const G = new THREE.Group(), mit = [];
  for (const s of [-1, 1]) { const M = new THREE.Group(); G.add(M); mit.push(M);
    const hg = new THREE.BoxGeometry(.085, .022, .64, 1, 1, 8); hg.translate(0, 0, .32); const p = hg.attributes.position;
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i), f = 1 - .88 * Math.pow(z / .64, 1.3); p.setX(i, s * .036 + p.getX(i) * f); p.setY(i, p.getY(i) + s * .012) }
    hg.computeVertexNormals(); part(hg, EL_ACERO, 0, 0, 0, M, 0);
    part(new THREE.BoxGeometry(.03, .024, .62), EL_ACERO_O, s * .012, s * .012, .31, M, 0);   // filo (el lomo más oscuro)
    const sk = part(new THREE.BoxGeometry(.05, .03, .16), EL_MANGO, -s * .045, s * .012, -.09, M, 0); sk.rotation.y = s * .25;
    const ojo = part(new THREE.TorusGeometry(s < 0 ? .075 : .06, .022, 8, 20), EL_MANGO, -s * .085, s * .012, -.22, M, 0); ojo.rotation.x = Math.PI / 2; ojo.scale.set(1, s < 0 ? 1.3 : 1, 1) }
  const tor = part(new THREE.CylinderGeometry(.022, .022, .07, 10), EL_LATON, 0, 0, 0, G, 0);
  G.userData.abrir = a => { mit[0].rotation.y = -a / 2; mit[1].rotation.y = a / 2 }; return G }
// tijeraCuelga(k, on): las tijeras cuelgan del cinto (adelante, a la izquierda), con un cordón. La pose de corte las esconde en ese cuadro.
function armarTijeraCuelga(k) { const F = k._forma, pl = F.pierna[1], td = F.torso[2], G = new THREE.Group(); G.name = "tijeraCuelga"; k.body.add(G);
  const T = nuevaTijera(); T.rotation.x = Math.PI / 2; T.position.set(0, -.26, 0); G.add(T); T.userData.abrir(.06);
  part(new THREE.CylinderGeometry(.012, .012, .16, 6), accMat("#8a2a2a"), 0, -.06, 0, G, 0);   // el cordón
  G.position.set(-.3, pl + .06, td / 2 + .035); G.rotation.z = .12; k.tijeraC = G; k.conTijera = true; return G }
function tijeraCuelga(k, on = true) { k.conTijera = on; if (k.tijeraC) k.tijeraC.visible = on }
// ---------- la CINTA MÉTRICA amarilla colgada del cuello (dos tiras que bajan por adelante, una más larga), con rayitas y números
const EL_T_CINTA = tex(64, 512, (g, w, h) => { g.fillStyle = "#f2c830"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a1a1a"; for (let y = 0; y < h; y += 8) g.fillRect(0, y, y % 40 ? 14 : 26, 2);
  g.font = "bold 14px sans-serif"; g.textAlign = "right"; for (let y = 40, n = 1; y < h; y += 40, n++) g.fillText(String(n), w - 4, y + 5); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3) });
function cintaMetrica(k) { const F = k._forma, [tw, th, td] = F.torso, top = F.pierna[1] + th, m = new THREE.MeshStandardMaterial({ map: EL_T_CINTA, roughness: .45 });
  const tira = (x, y0, L, z, rz = 0, rx = 0) => { const geo = new THREE.BoxGeometry(.1, L, .012); geo.translate(0, -L / 2, 0); const me = part(geo, m, x, y0, z, k.body, 0); me.rotation.set(rx, 0, rz); return me };
  tira(-.19, top + .006, .82, td / 2 + .012, .04); tira(.17, top + .006, .56, td / 2 + .012, -.06);                 // las dos puntas adelante
  for (const x of [-.19, .17]) tira(x, top + .008, td + .03, td / 2 + .012, 0, Math.PI / 2);   // por arriba de los hombros
  { const geo = new THREE.BoxGeometry(.38, .1, .012); const me = part(geo, m, -.01, top - .04, -td / 2 - .008, k.body, 0); me.rotation.z = Math.PI / 2 * 0 }   // la vuelta por la nuca
  // la chapita de metal de la punta larga
  part(new THREE.BoxGeometry(.11, .04, .02), EL_LATON, -.19 + .033, top - .82, td / 2 + .014, k.body, 0) }
// ---------- los HILOS de Marga: tres hebras gruesas de colores colgadas del cuello (le pasan por la nuca y caen adelante)
function hilosCuello(k) { const F = k._forma, [tw, th, td] = F.torso, top = F.pierna[1] + th;
  [["#d8403a", 0, .5], ["#3a7ad8", .04, .62], ["#f0c838", -.035, .42]].forEach(([col, dx, L]) => { const P = [[-.2 + dx, top - L, td / 2 + .03], [-.23 + dx, top - .12, td / 2 + .03], [-.25 + dx, top + .022, .14], [-.12 + dx, top + .026, -td / 2 + .02],
      [.12 + dx, top + .026, -td / 2 + .02], [.25 + dx, top + .022, .14], [.22 + dx, top - .14, td / 2 + .03], [.18 + dx, top - L * .8, td / 2 + .03]].map(q => new THREE.Vector3(...q));
    const me = part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, .017, 6), new THREE.MeshStandardMaterial({ color: col, roughness: .7 }), 0, 0, 0, k.body, 0); me.castShadow = false;
    // la aguja enhebrada en la punta del hilo rojo
    if (col === "#d8403a") part(new THREE.CylinderGeometry(.006, .006, .14, 5), EL_ACERO, P[0].x, P[0].y - .06, P[0].z, k.body, 0) }) }
// ---------- el LLAVERO de Crane: argolla de bronce en el cinto con seis llaves viejas (una grande de bronce)
function llaveG(L, m) { const G = new THREE.Group(); const ojo = part(new THREE.TorusGeometry(.03, .009, 6, 14), m, 0, -.03, 0, G, 0);
  part(new THREE.CylinderGeometry(.008, .008, L, 6), m, 0, -.06 - L / 2, 0, G, 0); part(new THREE.BoxGeometry(.012, .045, .03), m, 0, -.06 - L + .03, .02, G, 0); part(new THREE.BoxGeometry(.012, .02, .02), m, 0, -.06 - L + .07, .015, G, 0); return G }
function llavero(k) { const F = k._forma, pl = F.pierna[1], td = F.torso[2], G = new THREE.Group(); G.position.set(.26, pl + .1, td / 2 + .03); k.body.add(G);
  const ar = part(new THREE.TorusGeometry(.06, .009, 8, 22), EL_LATON, 0, 0, 0, G, 0);
  [[.16, EL_HIERRO, -.5], [.22, EL_LATON, -.2], [.13, EL_HIERRO, .05], [.18, EL_HIERRO, .3], [.11, EL_LATON, .55], [.15, EL_HIERRO, .8]].forEach(([L, m, a]) => { const l = llaveG(L, m); l.position.set(Math.sin(a) * .06, -Math.cos(a) * .06 + .02, 0); l.rotation.z = a * .5; l.rotation.y = a; G.add(l) });
  k.llaveroG = G; return G }

// ================= EL ELENCO =================
const EL_NUEVOS = Array.from({ length: 6 }, () => { const k = kid({ skin: "#f2dec8", shirt: "#7a6a5a", cloth: "plain", pants: "#3a3a3a", shoes: "#2a2420", hair: "#2b211b", style: "corto" }); TURT.add(k.g); ALL.push(k); return k });
const TIB = ME6, MAMA = QUILL, PAPA = PIM, CRANE = GARROW, MARGA = PESCADOR;
const VECINOS = [...FOLK, ...EXT], NOVIO = EL_NUEVOS[0], NOVIA = EL_NUEVOS[1], CORO = EL_NUEVOS.slice(2, 6);
const ORO = "#d9a84a";
const COL_EL = { rojo: "#d8483a", azul: "#3d8fd6", celeste: "#5aa7e0", amarillo: "#e0c040", verde: "#6aa04a", rosa: "#e88ab0", naranja: "#e8843a", violeta: "#8a5ab8",
  marino: "#1e2f5a", crema: "#efe4cf", blanco: "#f4f4f2", jean: "#2c2f36", jeanClaro: "#8fb4da", caqui: "#b8a07a", negro: "#26262a", gris: "#6a6a74", lavanda: "#ab92d6", bordo: "#8e1f3a" };
const PIEL = { clara: "#eab890", durazno: "#dfa478", trigueña: "#c98d62", morena: "#a06a46", oscura: "#7e5034" };
const JEAN = (col = COL_EL.jean, o = {}) => ({ col, denim: 1, zapato: "#2a2420", ...o });
// ---------- ME, el sastre (≈ 15): camisa blanca arremangada, chaleco azul marino con alfileres, alfiletero rojo en la muñeca, pantalón gris,
// cinta métrica amarilla al cuello, tijeras grandes colgando del cinto, pelo castaño despeinado
// TOBY, protagonista fijo del canal (28-nov-2026): buzo naranja fuerte liso, jean azul, pelo castaño chocolate en punta
vestirC(ME, { skin: "#f3d6b8", torso: { col: "#ff6a12", cuelloR: "#ffffff" }, brazo: { col: "#ff6a12", manga: .76, puno: "#e2550a" }, pierna: JEAN("#2f5fb8", { zapato: "#ffffff" }),
  pelo: ["jopo", PELO_COL.choco], escala: .9 });
// ================= «NOBODY WEARS RED»: el elenco re-vestido (Puddlewick, un pueblo gris donde NADIE usa rojo) =================
// TIB → MIA (6, escala .74): dos coletas grandes amarillas con moños celestes, vestido celeste con UNA margarita impresa, guillerminas azules.
//   NADA rojo en ella (el pueblo no tiene rojo: el globo rojo es lo único rojo que toca).
const ELR_MIA_VEST = "#62c2f6";
vestirC(TIB, { skin: "#f6dcc0", torso: { col: ELR_MIA_VEST, flor: ["#ffffff", "#f6c62a"] }, brazo: { col: ELR_MIA_VEST, manga: .3 }, pierna: { col: ELR_MIA_VEST, falda: .44, ruedo: "#5fb6e6", zapato: "#2a46a0", cana: .16 },
  pelo: ["coletasG", "#ffd83a"], peloExtra: h => { for (const s of [-1, 1]) monoCinta(h, "#2f9ee8", s * .45, .64, -.08, .95) }, escala: .74 });
// MAMA → MOM: delantal blanco con una mancha de pintura gris (pinta todo de gris) sobre un vestido lavanda, rodete castaño chocolate
vestirC(MAMA, { skin: PIEL.trigueña, torso: { col: "#a68ae0", delantal: ["#f6f4ef", "#d8d4cc"], pintura: "#7e7f86", seed: 61 }, brazo: { col: "#a68ae0", manga: .86, puno: "#f6f4ef" },
  pierna: { col: "#a68ae0", falda: .9, ruedo: "#8a6ed0", delantalP: "#f6f4ef", zapato: "#3a2e34" }, pelo: ["rodete", PELO_COL.choco] });
MAMA.caraBase = null;
// PAPA → MR. PIKE: viejo pelado arriba con pelo blanco a los costados, bigote blanco, anteojos redondos. Vive adentro de la rana desde hace
//   40 años y todo lo que tiene se volvió ROJO: cárdigan rojo con botones, pantalón rojo oscuro, gorra roja (ELR.gorra(PIKE, false) la saca)
function ELR_peloPike(k) { const m = accMat("#f4f3ee"), md = accMat("#dcdbd4");
  bloque(k.head, md, .8, .3, .14, 0, .44, -.36); for (const s of [-1, 1]) { bloque(k.head, m, .12, .28, .48, s * .4, .46, -.1); gema(k.head, m, .15, s * .43, .5, .02, .8, 1.1, 1.4, 1) }   // sin nada arriba: pelado
  const mb = accMat("#f6f5f0", { flatShading: false }); for (const s of [-1, 1]) { const b = part(new THREE.CapsuleGeometry(.038, .1, 4, 10), mb, s * .075, .35, .366, k.head, 0); b.rotation.z = s * (Math.PI / 2 - .38); b.scale.z = .6; b.userData.pelo = 1 }
  const G = new THREE.Group(); G.userData.pelo = 1; k.head.add(G); gorraLisa(G, "#d8262c"); k.elrGorra = G }
vestirC(PAPA, { skin: "#f0d2b4", torso: { col: "#f4f1e8", chaleco: ["#d8262c", "#f4f1e8"] }, brazo: { col: "#d8262c", manga: .8, puno: "#b81e24" },
  pierna: { col: "#9a2024", zapato: "#2a1a1a" }, anteojos: 1, extra: k => ELR_peloPike(k), escala: .96, encorvado: .1 });
PAPA.caraBase = null;
// ---------- MARGA (vieja): vestido gris, chal rosa con guarda, rodete gris, anteojos, hilos de colores al cuello (con una aguja)
vestirC(MARGA, { skin: PIEL.clara, torso: { col: "#77777f", chal: ["#e87aa8", "#f8e2ee"] }, brazo: { col: "#77777f", manga: .9, puno: "#e87aa8" }, pierna: { col: "#5a5a64", falda: .92, zapato: "#2a2420" },
  pelo: ["rodete", PELO_COL.gris], anteojos: 1, encorvado: .18, escala: .9, extra: k => hilosCuello(k) });
// ---------- FATHER CRANE: altísimo y flaco (≈ 1,3 × un adulto), sotana negra con botonera, cuello clerical, pelo gris engominado, llavero, no parpadea
const EL_PIEL_CRANE = "#d2cbb6";   // piel de cera, un poco gris: la cabeza con poco brillo propio (no se lava como la de los demás)
vestirC(CRANE, { skin: EL_PIEL_CRANE, sinPastel: 1, cabezaMat: new THREE.MeshStandardMaterial({ color: EL_PIEL_CRANE, roughness: .6, emissive: EL_PIEL_CRANE, emissiveIntensity: .04 }), forma: { torso: [.8, 1.22, .42], brazo: [.32, 1.42, .34], pierna: [.36, 1.42, .4], cabeza: [.6, .8, .62], sepPierna: .2, cuello: .12, cabezaZ: .04 },
  torso: { col: "#141418", botonera: "#2e2e36", clerical: "#f6f6f2" }, brazo: { col: "#141418", manga: .9, puno: "#1e1e24" }, pierna: { col: "#141418", falda: .97, faldaCol: "#141418", zapato: "#08080a", cana: .07 },
  pelo: ["engominado", "#b9b9be"], extra: k => llavero(k) });
CRANE.caraBase = "crane"; CRANE.sinParpadeo = true; CRANE.brazoA = .16;
// ---------- LOS NOVIOS
vestirC(NOVIO, { skin: PIEL.durazno, torso: { col: COL_EL.marino, traje: [COL_EL.blanco, COL_EL.rojo, COL_EL.blanco] }, brazo: { col: COL_EL.marino, manga: .88, puno: COL_EL.blanco }, pierna: { col: COL_EL.marino, zapato: "#141418" }, pelo: ["jopo", PELO_COL.negro] });
vestirC(NOVIA, { skin: PIEL.clara, torso: { col: COL_EL.blanco, encaje: "#ffffff", faja: ["#e8d8c8"] }, brazo: { col: COL_EL.blanco, manga: .82 }, pierna: { col: COL_EL.blanco, falda: .94, zapato: COL_EL.blanco }, pelo: ["rodete", PELO_COL.castano], extra: k => velo(k) });
// ---------- EL CORO: túnica bordó larga con esclavina blanca y cruz dorada
const EL_CORO_T = { col: COL_EL.bordo, esclavina: ["#f6f4ee", ORO], cruz: ORO }, EL_CORO_B = { col: COL_EL.bordo, manga: .94, puno: "#f6f4ee" }, EL_CORO_P = { col: COL_EL.bordo, falda: .97, zapato: "#141418" };
[[PIEL.durazno, ["corto", PELO_COL.castano], 1], [PIEL.clara, ["rodete", PELO_COL.rubio], .96], [PIEL.morena, ["calvo"], 1.04, PELO_COL.gris], [PIEL.trigueña, ["rulos", PELO_COL.negro], .94]].forEach(([skin, pelo, esc, barba], i) =>
  vestirC(CORO[i], { skin, torso: EL_CORO_T, brazo: EL_CORO_B, pierna: EL_CORO_P, pelo, escala: esc, barba }));
// ---------- LOS VECINOS (de noche: abrigados, un color dominante distinto cada uno)
const VV = VECINOS;
// ---------- LOS VECINOS de Puddlewick: gris con UN color apagado pero legible cada uno; NADA rojo (ni bufandas, ni corazones, ni zapatos)
vestirC(VV[0], { skin: PIEL.clara, torso: { col: "#5f7c9c", cuelloR: "#4a6482" }, brazo: { col: "#5f7c9c", manga: .9, puno: "#4a6482" }, pierna: JEAN("#4a4e58"), pelo: ["corto", PELO_COL.negro] });   // hombre: suéter azul pizarra
vestirC(VV[1], { skin: PIEL.trigueña, torso: { col: "#958cb0", cuello: "#ecebe6" }, brazo: { col: "#958cb0", manga: .9 }, pierna: { col: "#4f5670", falda: .86, zapato: "#2a2420" }, pelo: ["coleta", PELO_COL.castano] });   // mujer: lila gris, cuello blanco
vestirC(VV[2], { skin: PIEL.durazno, torso: { col: "#8c8c92", botones: "#e6e4dc" }, brazo: { col: "#8c8c92", manga: .9, puno: "#72727a" }, pierna: { col: "#55565e", zapato: "#2a2420" }, pelo: ["atras", PELO_COL.blanco], barba: PELO_COL.gris, encorvado: .2 });   // viejo: cárdigan gris
vestirC(VV[3], { skin: PIEL.clara, torso: { col: "#a2b8ca", cuello: COL_EL.blanco }, brazo: { col: "#a2b8ca", manga: .4 }, pierna: { col: "#a2b8ca", falda: .7, zapato: "#3a3e4a" }, pelo: ["melena", PELO_COL.rubio] });   // muchacha: vestido gris celeste
vestirC(VV[4], { skin: PIEL.oscura, torso: { col: "#a4a4a2", tirantes: "#3a3f4c" }, brazo: { col: "#a4a4a2", manga: .5 }, pierna: { col: "#3f4450", zapato: "#2a2420" }, pelo: ["jopo", PELO_COL.negro] });   // muchacho: camisa gris, tiradores
vestirC(VV[5], { skin: PIEL.morena, torso: { col: "#7f9486", tejido: ["#dfe6dc", "#b9c4ba"] }, brazo: { col: "#7f9486", manga: .9, puno: "#dfe6dc" }, pierna: { col: "#55575f", falda: .9, zapato: "#2a2420" }, pelo: ["rulos", PELO_COL.negro] });   // mujer: suéter tejido gris verde
vestirC(VV[6], { skin: PIEL.clara, torso: { col: "#b9bdc4", kind: "franjas", alt: "#6c7486" }, brazo: { col: "#b9bdc4", manga: .36 }, pierna: JEAN("#4b5670", { largo: .55, media: COL_EL.blanco }), gorra: "#5a6478", pelo: ["corto", PELO_COL.castano], escala: .72 });   // chico: remera a rayas grises
vestirC(VV[7], { skin: PIEL.durazno, torso: { col: "#e2dcc4", overol: "#7d93b0" }, brazo: { col: "#e2dcc4", manga: .34 }, pierna: JEAN("#7d93b0", { zapato: "#4a4e5a" }), pelo: ["coletas", PELO_COL.castano], peloExtra: h => monoCinta(h, "#a7a0c6", .3, .72, -.2, .8), escala: .7 });   // chica: overol gris azulado
vestirC(VV[8], { skin: PIEL.durazno, torso: { col: COL_EL.blanco, delantal: ["#ffffff", "#dcdcdc"], manchas: 0 }, brazo: { col: COL_EL.blanco, manga: .6, puno: "#e6e6e6", punoH: 24 }, pierna: { col: "#3a3a44", zapato: "#2a2420", delantalP: "#ffffff" }, pelo: ["corto", PELO_COL.negro], bigote: PELO_COL.negro, escala: 1.06 });   // panadero
// VV[9] → MRS. PIKE: vieja, rodete gris, chal gris sobre un vestido gris azulado, cara tierna y triste («kindSad»)
vestirC(VV[9], { skin: PIEL.clara, torso: { col: "#6f7d92", chal: ["#b9b9be", "#ecebe6"] }, brazo: { col: "#6f7d92", manga: .9, puno: "#b9b9be" }, pierna: { col: "#5f6b7e", falda: .92, zapato: "#2a2420" },
  pelo: ["rodete", PELO_COL.gris], encorvado: .14, escala: .9 });
VV[9].caraBase = "kindSad";
const ELENCO_V = [ME, TIB, MAMA, PAPA, MARGA, CRANE, NOVIO, NOVIA, ...VECINOS, ...CORO];
const ELENCO_N = { ME, TIB, MAMA, PAPA, MARGA, CRANE, NOVIO, NOVIA, ...Object.fromEntries(VECINOS.map((k, i) => ["V" + i, k])), ...Object.fromEntries(CORO.map((k, i) => ["C" + i, k])) };
ALL.forEach((k, i) => { k.idx = i; setFace(k, "neutral") });
function vientoPelo() { }   // (legado: acá no sopla)

// ---------- helpers de pose (cuerpo entero con cuaterniones; brazos que apuntan a un punto del mundo)
function qMundo(k, arriba, frente, out = new THREE.Quaternion()) { _ay.set(...arriba).normalize(); _az.set(...frente); _az.addScaledVector(_ay, -_az.dot(_ay)); if (_az.lengthSq() < 1e-6) _az.set(1, 0, 0).addScaledVector(_ay, -_ay.x);
  _az.normalize(); _ax.crossVectors(_ay, _az); _mb.makeBasis(_ax, _ay, _az); out.setFromRotationMatrix(_mb); k.g.updateWorldMatrix(true, false); k.g.getWorldQuaternion(_q2); return out.premultiply(_q2.invert()) }
function cuerpoQ(k, q, pivL, pivG) { const b = k.body, s = b.scale.y; b.quaternion.copy(q); _v3.set(...pivL).multiplyScalar(s).applyQuaternion(q); b.position.set(pivG[0] - _v3.x, pivG[1] - _v3.y, pivG[2] - _v3.z) }
// apuntar(k, miembro, p): el brazo/pierna apunta con su punta al punto p del MUNDO (Vector3). Los brazos no doblan: la mano queda a un largo de brazo del hombro.
function apuntar(k, m, p) { k.g.updateMatrixWorld(true); _v1.copy(p); m.parent.worldToLocal(_v1); _v1.sub(m.position); if (_v1.lengthSq() < 1e-8) return; m.quaternion.setFromUnitVectors(_ABAJO, _v1.normalize()) }
const gW = (k, x, y, z, out = new THREE.Vector3()) => { k.g.updateMatrixWorld(true); return k.g.localToWorld(out.set(x, y, z)) };
// punto del cuerpo (coordenadas del cuerpo SIN escala, como las medidas de la forma) → mundo, con la pose actual
const bW = (k, x, y, z, out = new THREE.Vector3()) => { k.g.updateMatrixWorld(true); return k.body.localToWorld(out.set(x, y, z)) };
const _MIEM = k => [k.armL, k.armR, k.legL, k.legR, k.head];
function fotoPose(k) { return { bq: k.body.quaternion.clone(), bp: k.body.position.clone(), m: _MIEM(k).map(o => o.quaternion.clone()) } }
function mezclaPoses(k, fA, fB, u) { fA(); const A = fotoPose(k); fB(); const B = fotoPose(k); k.body.quaternion.slerpQuaternions(A.bq, B.bq, u); k.body.position.lerpVectors(A.bp, B.bp, u); _MIEM(k).forEach((o, i) => o.quaternion.slerpQuaternions(A.m[i], B.m[i], u)) }
// medidas de la cara (coordenadas de la cabeza): centro de cada ojo y de la boca, sobre la calcomanía
function _cara(k) { const [cw, ch, cd] = k._forma.cabeza, yc = .07 + ch / 2, hD = ch * .84; return { cw, ch, cd, yc, hD, ey: yc + (.5 - EY / 384) * hD, my: yc + (.5 - MY / 384) * hD, ex: EX / 512 * cw } }
function ojosW(k) { const c = _cara(k); k.g.updateMatrixWorld(true); return [-1, 1].map(s => k.head.localToWorld(new THREE.Vector3(s * c.ex, c.ey, c.cd / 2 + .01))) }
function bocaW(k, adelante = .01) { const c = _cara(k); k.g.updateMatrixWorld(true); return k.head.localToWorld(new THREE.Vector3(0, c.my, c.cd / 2 + adelante)) }
const _hombro = k => k._p0.armY, _sc = k => k.body.scale.y;

// ================= UTILERÍA (escondida en cada cuadro: se muestra al pedirla) =================
const PROPS_C = [];
const PROP = g => { g.visible = false; g.userData.prop = 1; PROPS_C.push(g); return g };
// enMano(obj, k, mano, { off, derecho }): en la mano; derecho = queda vertical en el mundo (mirando para donde mira el personaje). Llamar DESPUÉS de posar los brazos.
function enMano(obj, k, mano = "R", { off = [0, -.12, 0], derecho = false } = {}) { attach(obj, k, mano, off); obj.quaternion.identity(); if (!derecho) return obj; const h = mano === "R" ? k.handR : k.handL;
  k.g.updateMatrixWorld(true); h.getWorldQuaternion(_q1); k.g.getWorldQuaternion(_q2); obj.quaternion.copy(_q1.invert().multiply(_q2)); return obj }
function enMundo(obj, pos, ry = 0, rx = 0, rz = 0) { if (obj.parent !== scene) scene.add(obj); obj.visible = true; obj.position.set(...(pos.isVector3 ? pos.toArray() : pos)); obj.rotation.set(rx, ry, rz); obj.scale.setScalar(obj.userData.esc || 1); return obj }
function utileriaReset() { PROPS_C.forEach(o => o.visible = false) }
const glowEl = (col, sz, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(sz); return s };
// estira un cilindro de largo 1 (que cuelga hacia −y desde su origen) entre a y b (mundo)
function estirarEl(obj, a, b) { if (obj.parent !== scene) scene.add(obj); obj.visible = true; obj.position.copy(a); _v4.copy(b).sub(a); const L = _v4.length(); obj.quaternion.setFromUnitVectors(_ABAJO, _v4.normalize()); obj.scale.set(1, Math.max(L, .001), 1); return obj }
const cilindroEl = (r, mat) => { const geo = new THREE.CylinderGeometry(r, r, 1, 6, 1, true); geo.translate(0, -.5, 0); const G = new THREE.Group(); const m = part(geo, mat, 0, 0, 0, G, 0); m.castShadow = false; return G };

// ---------- el MUÑECO DE TRAPO de Tib: tela cruda remendada, ojos de botón, boca cosida en X, pelo de lana naranja, vestidito a cuadros rojos.
// Origen = la manito del muñeco (Tib lo lleva agarrado de un brazo, colgando).
const EL_T_TRAPO = tex(256, 256, (g, w, h) => { const r = rng(808); g.fillStyle = "#e6d6b8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? "rgba(120,90,50,.08)" : "rgba(255,255,255,.08)"; g.fillRect(r() * w, r() * h, 2, 1 + r() * 4) }
  remiendoG(g, 150, 30, 70, 60, "#9ab8d8"); g.strokeStyle = "rgba(90,60,30,.5)"; g.setLineDash([6, 5]); g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8); g.setLineDash([]) });
const EL_T_TRAPO_CARA = tex(256, 256, (g, w, h) => { g.drawImage(EL_T_TRAPO.image, 0, 0); for (const x of [86, 170]) { g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(x, 110, 22, 0, 7); g.fill(); g.fillStyle = "#e6d6b8"; for (const [dx, dy] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) { g.beginPath(); g.arc(x + dx, 110 + dy, 3.5, 0, 7); g.fill() } }
  g.strokeStyle = "#8a2a2a"; g.lineWidth = 5; for (let x = 90; x <= 166; x += 19) { g.beginPath(); g.moveTo(x, 168); g.lineTo(x + 12, 184); g.moveTo(x + 12, 168); g.lineTo(x, 184); g.stroke() } g.fillStyle = "rgba(230,120,120,.4)"; for (const x of [58, 198]) { g.beginPath(); g.arc(x, 150, 16, 0, 7); g.fill() } });
const EL_T_TRAPO_VEST = tex(128, 128, (g, w, h) => { g.fillStyle = "#c83a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.45)"; for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 10, h); for (let y = 0; y < h; y += 24) g.fillRect(0, y, w, 10); sombra2D(g, w, h, .15) });
function nuevoMuneco() { const G = new THREE.Group(), mT = new THREE.MeshStandardMaterial({ map: EL_T_TRAPO, roughness: .9 }), mV = new THREE.MeshStandardMaterial({ map: EL_T_TRAPO_VEST, roughness: .85 });
  const B = new THREE.Group(); G.add(B); B.rotation.z = -.25;   // el cuerpo cuelga un poco torcido del brazo
  part(RB(.06, .2, .06, .025), mT, 0, -.1, 0, B, 0);                                                 // el brazo agarrado (para arriba)
  part(RB(.24, .26, .12, .04), boxMats(mV, mV, mV), .1, -.32, 0, B, 0);                              // el cuerpo con el vestidito
  part(RB(.22, .2, .15, .05), boxMats(mT, mT, mT, mT, new THREE.MeshStandardMaterial({ map: EL_T_TRAPO_CARA, roughness: .9 }), mT), .1, -.08, 0, B, 0);   // la cabeza
  const lana = new THREE.MeshStandardMaterial({ color: "#e0782a", roughness: .8 }); [[-.02, .02], [.05, .04], [.12, .045], [.19, .03], [.24, -.02]].forEach(([x, y], i) => { const l = part(new THREE.CapsuleGeometry(.025, .09, 4, 8), lana, x, y, -.02, B, 0); l.rotation.z = (i - 2) * .5 });
  const bz = part(RB(.06, .18, .06, .025), mT, .25, -.32, 0, B, 0); bz.rotation.z = .5;                 // el otro brazo, flojo
  for (const x of [.05, .15]) { const p = part(RB(.07, .22, .07, .03), new THREE.MeshStandardMaterial({ color: "#ece4d4", map: EL_T_TRAPO_VEST, roughness: .9 }), x, -.55, 0, B, 0); p.rotation.z = (x - .1) * 2 }
  G.scale.setScalar(1.2); return G }
// muneco(k, modo): "mano" (cuelga de la mano izquierda: lo pone solo en cada cuadro), "abrazo" (contra el pecho: mueve los brazos; llamar después de la pose), null = sin muñeco
function muneco(k, modo = "mano") { k.modoMuneco = modo; if (!k.munecoP) { k.munecoP = nuevoMuneco(); scene.add(k.munecoP) } const M = k.munecoP; M.visible = !!modo; if (!modo) return M;
  if (modo === "abrazo") { const s = _sc(k), Y = _hombro(k), td = k._forma.torso[2]; if (M.parent !== k.body) k.body.add(M); M.position.set(-.1, Y - .1, td / 2 + .1); M.rotation.set(0, 0, .25); M.scale.setScalar(1.05);
    apuntar(k, k.armL, bW(k, .25, Y - .55, td / 2 + .45)); apuntar(k, k.armR, bW(k, -.25, Y - .45, td / 2 + .45)); return M }
  attach(M, k, "L", [0, -.03, .02]); M.quaternion.identity(); M.rotation.z = AB(k) * .8; M.scale.setScalar(1.2); return M }
muneco(TIB, null);   // Mia no lleva el muñeco de Tib

// ---------- utilería de las poses: tijeras en la mano, aguja, hilo, retazo de tela, cuerda de la campana, lágrimas, la lista
const EL_TIJERA = PROP(nuevaTijera());
const EL_AGUJA = PROP((() => { const G = new THREE.Group(); const a = part(new THREE.CylinderGeometry(.007, .004, .16, 6), EL_ACERO, 0, 0, 0, G, 0); a.rotation.x = Math.PI / 2; part(new THREE.TorusGeometry(.012, .003, 4, 10), EL_ACERO, 0, 0, -.075, G, 0); return G })());
const EL_M_HILO = new THREE.MeshStandardMaterial({ color: "#d8403a", roughness: .6 });
const EL_HILO = PROP(cilindroEl(.012, EL_M_HILO));
const EL_RETAZO = PROP((() => { const G = new THREE.Group(); const t = tex(128, 128, (g, w, h) => { g.fillStyle = "#3a6fc8"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.6)"; g.setLineDash([8, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(10, 64); g.lineTo(80, 64); g.stroke(); g.setLineDash([]); g.fillStyle = "rgba(0,0,0,.6)"; g.beginPath(); g.ellipse(96, 60, 14, 9, .3, 0, 7); g.fill() });
  const m = part(new THREE.BoxGeometry(.34, .26, .02), new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), 0, 0, 0, G, 0); return G })());
const EL_T_SOGA = tex(32, 128, (g, w, h) => { g.fillStyle = "#c8ac7a"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(60,40,20,.45)"; g.lineWidth = 3; for (let y = -w; y < h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w); g.stroke() } }, [1, 30]);
const EL_CUERDA = PROP(cilindroEl(.035, new THREE.MeshStandardMaterial({ map: EL_T_SOGA, roughness: .85 })));
// la EL_LISTA: papel viejo con nombres y deudas escritos a mano (en inglés, como el video), una mancha, nombres tachados y uno marcado
const EL_T_LISTA = tex(360, 470, (g, w, h) => { const r = rng(1212); g.fillStyle = "#efe4c8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = r() < .5 ? "rgba(120,90,40,.05)" : "rgba(255,255,255,.06)"; g.fillRect(r() * w, r() * h, 2, 2) }
  const gr = g.createRadialGradient(w * .8, h * .85, 4, w * .8, h * .85, 80); gr.addColorStop(0, "rgba(140,100,40,.35)"); gr.addColorStop(1, "rgba(140,100,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(90,110,150,.25)"; g.lineWidth = 1.5; for (let y = 78; y < h - 10; y += 38) { g.beginPath(); g.moveTo(16, y); g.lineTo(w - 16, y); g.stroke() }
  g.fillStyle = "#2a1c12"; g.font = "italic bold 30px Georgia, serif"; g.fillText("Owed —", 22, 52);
  const L = [["Widow Hale", "9"], ["Old Fenn", "22"], ["the Brack boys", "14"], ["Tanner's girl", "5"], ["Marga Wick", "40"], ["the Tailor", "30"], ["Ostler", "11"], ["Pell & wife", "18"], ["Dory", "7"], ["Mott", "26"]];
  g.font = "italic 25px Georgia, serif"; L.forEach(([n, d], i) => { const y = 108 + i * 38 - 6 + (r() - .5) * 3; g.fillText(n, 24 + (r() - .5) * 4, y); g.fillText(d, w - 60, y); g.strokeStyle = "rgba(42,28,18,.5)"; g.setLineDash([2, 6]); g.beginPath(); g.moveTo(24 + g.measureText(n).width + 34, y - 6); g.lineTo(w - 70, y - 6); g.stroke(); g.setLineDash([]);
    if (i === 1 || i === 3 || i === 8) { g.strokeStyle = "#2a1c12"; g.lineWidth = 3; g.beginPath(); g.moveTo(18, y - 8); g.lineTo(w - 24, y - 10); g.stroke(); g.lineWidth = 1.5 }
    if (i === 5) { g.strokeStyle = "#8a1a1a"; g.lineWidth = 3; g.beginPath(); g.ellipse(80, y - 8, 76, 20, -.03, 0, 7); g.stroke(); g.lineWidth = 1.5 } });
  g.fillStyle = "rgba(30,20,10,.85)"; g.font = "italic 22px Georgia, serif"; g.fillText("— F. C.", w - 100, h - 22);
  g.strokeStyle = "rgba(120,90,40,.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * .5); g.lineTo(w, h * .52); g.stroke() });   // el doblez
const EL_T_LISTA_DORSO = tex(64, 84, (g, w, h) => { g.fillStyle = "#e6dabc"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(60,40,20,.08)"; for (let y = 18; y < h; y += 7) g.fillRect(8 + (y * 7) % 9, y, 30 + (y * 13) % 18, 2) });
function nuevaLista() { const G = new THREE.Group(); const geo = new THREE.PlaneGeometry(.5, .66, 4, 4); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .015 * Math.sin(p.getY(i) * 9) + .01 * Math.cos(p.getX(i) * 12)); geo.computeVertexNormals();
  const f = part(geo, new THREE.MeshStandardMaterial({ map: EL_T_LISTA, roughness: .85, side: THREE.FrontSide }), 0, 0, 0, G, 0); const b = part(geo.clone(), new THREE.MeshStandardMaterial({ map: EL_T_LISTA_DORSO, roughness: .9, side: THREE.BackSide }), 0, 0, 0, G, 0); return G }
const EL_LISTA = PROP(nuevaLista()), EL_LISTA_MUNDO = PROP(nuevaLista());
// listaEn(pos, ry, rx): el papel solo, en el mundo (la cara escrita mira a +z rotado por ry/rx)
function listaEn(pos, ry = 0, rx = 0) { return enMundo(EL_LISTA_MUNDO, pos, ry, rx) }
// lágrimas 3D (dos gotas que bajan desde los ojos + la estela mojada brillante), una por personaje
const EL_M_LAGRIMA = new THREE.MeshStandardMaterial({ color: "#cfe8ff", roughness: .05, metalness: .1, emissive: "#6a9ad0", emissiveIntensity: .45, transparent: true, opacity: .9 });
const EL_M_ESTELA = new THREE.MeshBasicMaterial({ color: "#bfe0ff", transparent: true, opacity: .55, depthWrite: false });
function lagrimas(k, t) { const c = _cara(k); if (!k.lagr) { k.lagr = [-1, 1].map(s => { const G = PROP(new THREE.Group()); k.head.add(G); const d = part(new THREE.SphereGeometry(.028, 10, 8), EL_M_LAGRIMA, 0, 0, .012, G, 0); d.scale.set(.8, 1.3, .6); d.castShadow = false;
      const e = new THREE.Mesh(new THREE.PlaneGeometry(.022, 1), EL_M_ESTELA); e.geometry.translate(0, -.5, 0); G.add(e); G.userData = { d, e, s, prop: 1 }; return G }) }
  k.lagr.forEach((G, i) => { const s = G.userData.s, y0 = c.ey - ERY / 384 * c.hD * 1.1, y1 = c.my - .1, ph = (t * .55 + i * .43) % 1, y = lerp(y0, y1, ph * ph);
    G.visible = true; G.position.set(s * (c.ex + .02), 0, c.cd / 2 + .004); G.userData.d.position.y = y; G.userData.d.visible = ph < .92; G.userData.e.position.set(0, y0, .004); G.userData.e.scale.y = Math.max(.02, (y0 - y)) }) }

// ---------- LOS ABRIGOS: tres tipos. Puestos = cáscara pintada sobre los bloques (torso, mangas, faldón en cada pierna); en la mano / colgados /
// en el piso = una pieza de abrigo colgando (cuerpo, mangas que cuelgan, cuello) con la misma tela pintada.
const EL_ABR = {
  rojo: { col: "#c4262e", osc: "#8e1a20", bot: "#1a1a1a", solapa: "#a61e26", largo: .62, cinto: "#8e1a20", doble: 1, L: 1.34, W: .92 },
  crane: { col: "#141417", osc: "#08080a", bot: "#2e2e34", solapa: "#24242a", largo: .95, L: 1.8, W: 1.0, terciopelo: 1 },
  tib: { col: "#2f6fd0", osc: "#22549e", bot: "#eadcb4", solapa: "#22549e", largo: .3, L: .8, W: .64, remiendos: ["#e8b840", "#d24a3a"], palillos: 1 } };
const _elLana = (g, w, h, seed, a = .07) => { const r = rng(seed); for (let i = 0; i < w * h / 90; i++) { g.fillStyle = r() < .5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * .8})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2) } };
const EL_TEX_ABR = {};
function texAbrigo(tipo, parte) { const C = EL_ABR[tipo], key = tipo + parte; if (EL_TEX_ABR[key]) return EL_TEX_ABR[key];
  const W = parte === "frente" || parte === "espalda" ? 512 : parte === "lado" ? 64 : 128, H = parte === "frente" || parte === "espalda" ? 512 : parte === "lado" ? 64 : 256;
  return EL_TEX_ABR[key] = tex(W, H, (g, w, h) => { g.fillStyle = C.col; g.fillRect(0, 0, w, h); _elLana(g, w, h, tipo.length * 31 + parte.length);
    if (parte === "frente") {
      // solapas en V (y el cuello de terciopelo en el de Crane), costura del cierre, botones, bolsillos con tapa, cinturón
      g.fillStyle = C.solapa; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 40, 0); g.lineTo(256 + s * 150, 0); g.lineTo(256 + s * 120, 150); g.lineTo(256 + s * 30, 250); g.lineTo(256 + s * 6, 250); g.closePath(); g.fill() }
      g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 150, 0); g.lineTo(256 + s * 120, 150); g.lineTo(256 + s * 30, 250); g.stroke() }
      g.fillStyle = C.osc; g.fillRect(250, 240, 12, h - 240);
      if (C.terciopelo) { g.fillStyle = "#26262c"; g.fillRect(150, 0, 212, 26) }
      const bot = (x, y, r = 13) => { g.fillStyle = C.bot; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.arc(x - 4, y - 4, r * .3, 0, 7); g.fill(); g.fillStyle = "rgba(0,0,0,.5)"; for (const [dx, dy] of [[-3, -3], [3, 3]]) { g.beginPath(); g.arc(x + dx, y + dy, 2, 0, 7); g.fill() } };
      if (C.palillos) for (let i = 0; i < 3; i++) { const y = 270 + i * 70; g.fillStyle = C.bot; g.beginPath(); g.roundRect(226, y - 8, 60, 16, 8); g.fill(); g.strokeStyle = "#5a3a20"; g.lineWidth = 4; g.beginPath(); g.moveTo(256, y - 8); g.lineTo(290, y - 22); g.stroke() }
      else if (C.doble) for (let i = 0; i < 3; i++) { bot(212, 280 + i * 70); bot(300, 280 + i * 70) } else for (let i = 0; i < 5; i++) bot(276, 270 + i * 50, 10);
      for (const s of [-1, 1]) { g.fillStyle = C.osc; g.fillRect(256 + s * 170 - 60, 400, 120, 22); g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 2; g.strokeRect(256 + s * 170 - 60, 400, 120, 22) }
      if (C.cinto) { g.fillStyle = C.cinto; g.fillRect(0, 360, w, 30); g.fillStyle = "#d8c070"; g.fillRect(236, 356, 40, 38); g.fillStyle = C.cinto; g.fillRect(246, 364, 20, 22) }
      if (C.remiendos) { remiendoG(g, 330, 140, 100, 80, C.remiendos[0]); remiendoG(g, 70, 300, 90, 70, C.remiendos[1]) } }
    else if (parte === "espalda") { g.fillStyle = C.osc; g.fillRect(252, 0, 8, h); if (C.cinto) { g.fillStyle = C.cinto; g.fillRect(150, 360, 212, 30); for (const x of [170, 342]) { g.fillStyle = C.bot; g.beginPath(); g.arc(x, 375, 9, 0, 7); g.fill() } }
      if (C.terciopelo) { g.fillStyle = "#26262c"; g.fillRect(140, 0, 232, 40) } if (C.remiendos) remiendoG(g, 280, 220, 110, 90, C.remiendos[0]) }
    else if (parte === "manga") { g.fillStyle = C.osc; g.fillRect(0, h - 40, w, 26); g.fillStyle = C.bot; g.beginPath(); g.arc(w * .7, h - 27, 7, 0, 7); g.fill(); g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(w / 2 - 2, 0, 4, h - 40) }
    else if (parte === "falda") { g.fillStyle = C.osc; g.fillRect(0, h - 22, w, 14); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(w / 2 - 2, 0, 4, h) }
    sombra2D(g, w, h, .14) }) }
const EL_M_ABR = {}; const matAbr = (tipo, parte) => EL_M_ABR[tipo + parte] ||= new THREE.MeshStandardMaterial({ map: texAbrigo(tipo, parte), roughness: tipo === "crane" ? .55 : .8 });
// abrigoPuesto(k, tipo, on): la cáscara del abrigo sobre el personaje (persistente). Pone uno solo por vez.
function armarAbrigoPuesto(k, tipo) { const C = EL_ABR[tipo], F = k._forma, [tw, th, td] = F.torso, [bw, bl, bd] = F.brazo, [pw, pl, pd] = F.pierna, L = [], lado = matAbr(tipo, "lado");
  L.push(part(RB(tw + .07, th + .03, td + .08, .05), boxMats(lado, matAbr(tipo, "frente"), matAbr(tipo, "espalda")), 0, pl + th / 2 + .01, 0, k.body, 0));
  const lm = bl * .84; [k.armL, k.armR].forEach(a => L.push(part(RB(bw + .055, lm, bd + .055, .05), matAbr(tipo, "manga"), 0, .1 - lm / 2, 0, a, 0)));
  const lf = pl * C.largo; [k.legL, k.legR].forEach(l => L.push(part(RB(pw + .06, lf, pd + .06, .04), matAbr(tipo, "falda"), 0, .02 - lf / 2, 0, l, 0)));
  if (C.terciopelo || C.doble) { const cu = part(RB(tw * .7, .14, td + .14, .05), matAbr(tipo, "lado"), 0, pl + th + .01, -.02, k.body, 0); L.push(cu) }   // cuello alto del tapado
  return L }
function abrigoPuesto(k, tipo, on = true) { k.abrigos ||= {}; for (const n in k.abrigos) if (n !== tipo || !on) k.abrigos[n].forEach(m => m.visible = false); if (!tipo || !on) { k.abrigoActual = null; return }
  (k.abrigos[tipo] ||= armarAbrigoPuesto(k, tipo)).forEach(m => m.visible = true); k.abrigoActual = tipo }
const abrigoRojo = (k, on = true) => abrigoPuesto(k, "rojo", on);
// el abrigo suelto: origen = el cuello (de donde cuelga); cuelga hacia −y, la cara de adelante a +z
function nuevoAbrigoSuelto(tipo) { const C = EL_ABR[tipo], G = new THREE.Group(), W = C.W, L = C.L, lado = matAbr(tipo, "lado");
  const cuerpo = new THREE.BoxGeometry(W, L, .16, 3, 6, 1); const p = cuerpo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), v = (y + L / 2) / L; p.setX(i, p.getX(i) * (.82 + .18 * (1 - v)) * (v > .9 ? lerp(1, .78, (v - .9) / .1) : 1)); p.setZ(i, p.getZ(i) + .03 * Math.sin(p.getX(i) * 7 + y * 3)) }   // se abre hacia abajo, hombros caídos, pliegues
  cuerpo.computeVertexNormals(); cuerpo.translate(0, -L / 2 - .06, 0); part(cuerpo, boxMats(lado, matAbr(tipo, "frente"), matAbr(tipo, "espalda")), 0, 0, 0, G, 0);
  for (const s of [-1, 1]) { const lm = L * .62, m = part(RB(W * .24, lm, .15, .04), matAbr(tipo, "manga"), s * (W * .46), -.1 - lm / 2, -.01, G, 0); m.rotation.z = s * .07 }   // las mangas que cuelgan a los costados
  part(RB(W * .62, .12, .2, .05), lado, 0, -.06, -.01, G, 0);                                    // el cuello
  const presilla = part(new THREE.TorusGeometry(.04, .01, 5, 12), lado, 0, .0, -.04, G, 0);          // la presilla de colgar
  G.userData.tipo = tipo; return G }
const EL_ABR_MANO = {}, EL_ABR_MUNDO = {};
const abrigoProp = (tipo, donde = "mundo") => { const D = donde === "mano" ? EL_ABR_MANO : EL_ABR_MUNDO; return D[tipo] ||= PROP(nuevoAbrigoSuelto(tipo)) };
// abrigoColgado(tipo, pos, ry): colgado del gancho pos (mundo) · abrigoEnPiso(tipo, pos, ry): tirado en el piso, un poco arrugado
function abrigoColgado(tipo, pos, ry = 0) { const A = enMundo(abrigoProp(tipo), pos, ry); A.scale.set(1, 1, 1); return A }
function abrigoEnPiso(tipo, pos, ry = 0) { const P = pos.isVector3 ? pos.toArray() : pos, A = enMundo(abrigoProp(tipo), [P[0], P[1] + .09, P[2]], ry, -Math.PI / 2 + .04, .12); A.scale.set(1, .8, .55);
  A.position.add(new THREE.Vector3(0, 0, EL_ABR[tipo].L * .4).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry)); return A }
// abrigoEnMano(k, tipo, { mano, doblado }): lo lleva colgando de la mano (doblado = a la mitad, sobre el antebrazo). tipo null = nada.
function abrigoEnMano(k, tipo, { mano = "R", doblado = true } = {}) { if (!tipo) return null; const A = abrigoProp(tipo, "mano"); A.visible = true; enMano(A, k, mano, { off: [0, -.06, .06], derecho: true });
  A.scale.set(1, doblado ? .5 : 1, doblado ? 1.8 : 1); return A }

// ================= ANIMACIÓN (se llaman DESPUÉS de pose(); dejan al personaje listo) =================
// pose() del motor queda envuelta: limpia lo que estas funciones tocan (nada queda pegado de un cuadro al otro), esconde la utilería una vez
// por cuadro, vuelve a colgar las tijeras del sastre y el muñeco de Tib.
{ const pose0 = pose; let tUlt = -1e9;
  pose = (k, t, o = {}) => { if (t !== tUlt) { tUlt = t; utileriaReset() } k._t = t; k.body.quaternion.identity(); k.body.position.set(0, 0, 0); _MIEM(k).forEach(m => m.quaternion.identity()); if (k._p0) { k.armL.position.y = k.armR.position.y = k._p0.armY; k.head.position.x = 0 }
    if (k.tijeraC) k.tijeraC.visible = k.conTijera !== false; if (k.munecoP && k.modoMuneco === "abrazo") k.modoMuneco = "mano"; pose0(k, t, o); if (k.munecoP) muneco(k, k.modoMuneco) } }
// quiebre de cadera (el torso gira en la cadera y las piernas siguen rectas; sin codos ni rodillas). lean = inclinación del torso (+ adelante); psi = ángulo de las piernas
function cadera(k, lean, psi = 0) { const b = k.body, L0 = b.rotation.x, s = b.scale.y, d = lean - L0, H = HC(k);
  b.rotation.x = lean; k.legL.rotation.x += psi - d; k.legR.rotation.x += psi - d; b.position.z -= H * s * ((Math.sin(lean) - Math.sin(L0)) - Math.sin(psi)); b.position.y -= H * s * ((Math.cos(lean) - Math.cos(L0)) - (Math.cos(psi) - 1)) }
const _fase = k => (k.idx || 0) * 1.7;
const _respira = (k, t) => k.quietoTotal ? 0 : .012 * Math.sin(t * 2.2 + (k.idx || 0));
function dedosSallow() { }   // (legado)
// quieto(k, t, { mira }): parado derecho, brazos en «A», respira
function quieto(k, t, { mira = 0 } = {}) { const A = AB(k); k._t = t;
  k.legL.rotation.set(0, 0, 0); k.legR.rotation.set(0, 0, 0); k.armL.rotation.set(0, 0, -A - _respira(k, t)); k.armR.rotation.set(0, 0, A + _respira(k, t)); k.head.rotation.set(_respira(k, t), mira, 0); k.body.rotation.set(0, 0, 0); k.body.position.set(0, 0, 0);
  if (k.encorvado) { cadera(k, k.encorvado); k.head.rotation.x = -k.encorvado * .75; k.armL.rotation.x = k.encorvado * .8; k.armR.rotation.x = k.encorvado * .8 }
  parpadeo(k, t) }
// caminata: ciclo de 0,5 s; piernas ±27,5°, brazos ±7° en «A», balanceo ±5°. vel < 0 = hacia atrás
function andar(k, t, { vel = 1 } = {}) { const f = t * vel / .5 * Math.PI * 2 + _fase(k), sw = Math.sin(f), amp = k.pasoMax ?? .48, A = AB(k), s = k.body.scale.y; k._t = t;
  k.body.rotation.set(0, 0, sw * .087); k.body.position.set(0, -HC(k) * s * (1 - Math.cos(amp * sw)), 0);
  k.legL.rotation.set(sw * amp, 0, 0); k.legR.rotation.set(-sw * amp, 0, 0); k.armL.rotation.set(-sw * .12, 0, -A); k.armR.rotation.set(sw * .12, 0, A); k.head.rotation.set(0, 0, -sw * .04);
  if (k.encorvado) { cadera(k, k.encorvado); k.head.rotation.x = -k.encorvado * .75 }
  parpadeo(k, t) }
// corrida: ciclo de 0,5 s; torso 20° adelante; fuerte = 1: brazos que bombean
function correrV(k, t, { fuerte = 0 } = {}) { const f = t / .5 * Math.PI * 2 + _fase(k), sw = Math.sin(f), amp = k.zancMax ?? .87, A = AB(k), lean = .35, s = k.body.scale.y; k._t = t;
  k.body.rotation.set(0, 0, 0); k.body.position.set(0, Math.abs(sw) * .13 * s, 0); k.legL.rotation.set(sw * amp, 0, 0); k.legR.rotation.set(-sw * amp, 0, 0); cadera(k, lean);
  const b0 = lerp(.38, -1.2, fuerte), ba = lerp(.06, .55, fuerte), bz = lerp(A * .7, .12, fuerte); k.armL.rotation.set(b0 - sw * ba, 0, -bz); k.armR.rotation.set(b0 + sw * ba, 0, bz); k.head.rotation.set(-lean * .7, 0, 0); parpadeo(k, t) }
function mirarArriba(k, t, u = 1) { const e = _suave(u); quieto(k, t); cadera(k, (k.encorvado || 0) - .14 * e); k.head.rotation.x = -.5 * e + _respira(k, t); k.armL.rotation.x = .12 * e; k.armR.rotation.x = .12 * e; parpadeo(k, t) }
function senalarArriba(k, t, u = 1, { mano = "R" } = {}) { const e = _suave(u); mirarArriba(k, t, u); const a = mano === "R" ? k.armR : k.armL, sg = mano === "R" ? 1 : -1; a.rotation.set(lerp(0, -2.75, e) + .03 * Math.sin(t * 3), 0, sg * lerp(AB(k), .05, e)); parpadeo(k, t) }
// senalar(k, t, u, { alto, mano }): señala adelante con el brazo estirado (alto = cuánto más arriba, rad)
function senalar(k, t, u = 1, { alto = 0, mano = "R" } = {}) { const e = _suave(u); quieto(k, t); const a = mano === "R" ? k.armR : k.armL, sg = mano === "R" ? 1 : -1; a.rotation.set(lerp(0, -1.5 - alto, e) + .02 * Math.sin(t * 4), 0, sg * lerp(AB(k), .03, e)); k.head.rotation.x = -alto * .4 * e; parpadeo(k, t) }
// retroceder(k, t, u): camina HACIA ATRÁS (la escena mueve k.g hacia −z local) mirando arriba, brazos un poco adelante
function retroceder(k, t, u = 1) { const e = _suave(u); andar(k, t, { vel: -.85 }); cadera(k, -.1 * e); k.head.rotation.x = -.45 * e; k.armL.rotation.x -= .5 * e; k.armR.rotation.x -= .5 * e; k.armL.rotation.z -= .2 * e; k.armR.rotation.z += .2 * e; parpadeo(k, t) }
// abrazarse(k, t, { tiembla }): se abraza a sí mismo (brazos cruzados sobre el pecho), encogido, tiritando
function abrazarse(k, t, { tiembla = 1 } = {}) { quieto(k, t); const s = k.body.scale.y, j = tiembla * .02 * Math.sin(t * 37 + (k.idx || 0)); cadera(k, (k.encorvado || 0) + .1); k.head.rotation.x = .12;
  apuntar(k, k.armL, gW(k, (.5 + j) * s, 1.72 * s, .72 * s)); apuntar(k, k.armR, gW(k, (-.5 - j) * s, 1.56 * s, .68 * s)); k.body.rotation.z += j; parpadeo(k, t) }
// boda(novio, novia, t): de frente (≈ 1,3 de distancia) tomados de las dos manos, meciéndose apenas
function boda(a, b, t) { quieto(a, t); quieto(b, t); [a, b].forEach((k, i) => { k.body.rotation.z = .03 * Math.sin(t * 1.6 + i * Math.PI); k.head.rotation.x = .06 }); a.g.updateMatrixWorld(true); b.g.updateMatrixWorld(true);
  const pa = a.g.getWorldPosition(new THREE.Vector3()), pb = b.g.getWorldPosition(new THREE.Vector3()), mid = pa.clone().lerp(pb, .5), d = pb.clone().sub(pa).setY(0).normalize(), lat = _v3.set(d.z, 0, -d.x), y = 1.25 * Math.min(a.body.scale.y, b.body.scale.y);
  for (const [k, sg] of [[a, 1], [b, -1]]) { apuntar(k, k.armL, mid.clone().addScaledVector(lat, -.28 * sg).setY(mid.y + y)); apuntar(k, k.armR, mid.clone().addScaledVector(lat, .28 * sg).setY(mid.y + y)) } parpadeo(a, t); parpadeo(b, t) }
// ladear(k, t, u, { lado }): inclina la cabeza de costado DEMASIADO (≈ 47°), despacio (Crane). Se llama después de la pose de base.
function ladear(k, t, u = 1, { lado = 1 } = {}) { const e = _suave(u); k.head.rotation.z += lado * .82 * e; k.head.rotation.x += .05 * e; k.head.position.x = lado * -.05 * e; k.body.rotation.z += -lado * .03 * e; return e }
// caerAtras(k, t, u): da un paso atrás (u 0→.3) y cae de espaldas TIESO (u .3→1, acelerando); queda acostado. Devuelve cuánto cayó (0..1).
function caerAtras(k, t, u = 1) { const s = k.body.scale.y; quieto(k, t); const p = _suave(u / .3), f = cl((u - .3) / .7), a = f * f * Math.PI / 2, paso = .38 * s * p;
  if (f <= 0) { k.legR.rotation.x = .4 * Math.sin(p * Math.PI); k.body.position.z -= paso; cadera(k, (k.encorvado || 0) - .08 * p) }
  else { cuerpoQ(k, _q3.setFromAxisAngle(_ax.set(1, 0, 0), -a - .08 * (1 - f)), [0, 0, -.22], [0, 0, -paso - .22 * s]); k.legL.rotation.set(0, 0, 0); k.legR.rotation.set(0, 0, 0); k.head.rotation.set(0, 0, 0) }
  k.armL.rotation.set(0, 0, -AB(k)); k.armR.rotation.set(0, 0, AB(k)); return f }
// gestos LINEALES (dur = 0,4 s), se quedan en la pose; `fin`: tiempo en que vuelve. tipos: senala, cubre, brazos, alza, abraza, tira, grita, agita, manosCabeza
const GESTOS = {
  senala: { R: [-1.5, 0] }, alza: { R: [-3.0, .1] }, para: { R: [-1.6, -.2], hx: -.06 },
  cubre: { L: [-2.2, .62], R: [-2.2, -.62], hx: .16, lean: .1 }, brazos: { L: [0, -.94], R: [0, .94], hx: -.06, lean: -.07 }, abraza: { L: [-1.2, .42], R: [-1.2, -.42] },
  tira: { L: [-1.25, .14], R: [-1.25, -.14], lean: -.3, hx: .12 }, grita: { L: [-2.0, -.14], R: [-2.0, .14], lean: .26, hx: -.2 },
  agita: { R: [-1.6, .1] }, manosCabeza: { L: [-2.7, .9], R: [-2.7, -.9], hx: .1 } };
function gesto(k, t, t0, tipo, { dur = .4, fin = null, mano = "R", alto = 0 } = {}) { const G = GESTOS[tipo]; if (!G) return 0; let u = P(t, t0, t0 + dur); if (fin != null) u *= 1 - P(t, fin, fin + dur); if (u <= 0) return 0;
  const esp = mano === "L" && !G.L, ap = (a, [x, z], sg) => { a.rotation.x = lerp(a.rotation.x, x, u); a.rotation.z = lerp(a.rotation.z, z * sg, u) };
  if (G.L) ap(k.armL, G.L, 1); if (G.R) { const [x, z] = G.R, xx = tipo === "senala" ? x - alto : x; esp ? ap(k.armL, [xx, z], -1) : ap(k.armR, [xx, z], 1) }
  if (G.lean) cadera(k, lerp(k.body.rotation.x, k.body.rotation.x + G.lean, u));
  if (G.hx) k.head.rotation.x += G.hx * u;
  if (u >= 1 && tipo === "agita") { const q = ((t - t0 - dur) / (16 * F30)) % 1, tri = q < .5 ? q * 4 - 1 : 3 - q * 4, a = esp ? k.armL : k.armR; a.rotation.x = -1.6 + tri * .38 }
  return u }
// caída: el cuerpo tieso vuelca en 16 cuadros (dir = 1 de cara, −1 de espaldas) y queda acostado
function caer(k, t, t0, { dir = -1, dur = 16 * F30 } = {}) { const u = P(t, t0, t0 + dur); if (u <= 0) return 0; const a = u * u * Math.PI / 2, s = k.body.scale.y; k.body.rotation.x = dir * a; k.body.position.y = Math.sin(a) * .3 * s; k.body.position.z = -dir * Math.sin(a) * .3 * s; k.head.rotation.set(0, 0, 0); return u }
// salto: se agacha 8 cuadros, salta tieso y cae (14 cuadros en el aire); devuelve la altura
function saltar(k, t, t0, { alto = .9, aire = 14 * F30 } = {}) { const ta = 8 * F30, s = k.body.scale.y; if (t <= t0 || t >= t0 + ta + aire) return 0;
  if (t < t0 + ta) { const c = (t - t0) / ta; cadera(k, .5 * c, -.42 * c); k.armL.rotation.x = .5 * c; k.armR.rotation.x = .5 * c; k.head.rotation.x -= .3 * c; return 0 }
  const v = (t - t0 - ta) / aire, y = alto * 4 * v * (1 - v) * s; k.body.position.y += y; k.armL.rotation.z = -A_BRAZO - .25; k.armR.rotation.z = A_BRAZO + .25; return y }
// taparOidos(k, t, u, { cara }): se tapa las orejas con las manos, encogido, tiembla (genérico de miedo)
function taparOidos(k, t, u = 1, { cara = "terror" } = {}) { const e = _suave(u), tr = .035 * Math.sin(t * 31 + (k.idx || 0)) * e; quieto(k, t);
  cadera(k, (k.encorvado || 0) + .1 * e); k.head.rotation.x += .08 * e; k.head.rotation.z = tr * .5;
  for (const [a, sg] of [[k.armL, -1], [k.armR, 1]]) { a.rotation.set(lerp(a.rotation.x, -2.98, e) + tr, 0, sg * lerp(AB(k), -.21, e)); a.position.y = k._p0.armY - .22 * e }
  if (cara && u > .3) setFace(k, cara); parpadeo(k, t) }

// ================= LAS ACCIONES DE ESTA HISTORIA =================
// taparBoca(a, b, u, { colocar, cara }): A, parado delante de B y corrido a la derecha de B (su hombro derecho justo frente a la cara de B),
// le pone la mano derecha en la boca (el brazo derecho estirado hacia la cara, la mano tapa boca y mentón, los ojos de B quedan a la vista)
// y le agarra el hombro con la izquierda; la cabeza de A gira hacia B. B se echa para atrás, se agarra del brazo de A con las dos manos y pone
// cara «tapada». u 0→1 desde quietos. colocar = true: pone a A (B tiene que estar puesto antes); si no, la escena pone a A en ese lugar.
// Cámara que se lee bien: del lado izquierdo de B, a 45° (se ven la cara de B de tres cuartos y A de perfil).
function taparBoca(a, b, u = 1, { colocar = true, cara = "tapada" } = {}) { const e = _suave(u), t = a._t ?? 0, sa = _sc(a), sb = _sc(b);
  quieto(b, t); cadera(b, -.08 * e); b.head.rotation.x = -.12 * e; b.head.rotation.z = .02 * Math.sin(t * 29) * e; b.body.rotation.z += .012 * Math.sin(t * 23) * e;
  b.g.updateMatrixWorld(true); const xB = new THREE.Vector3(1, 0, 0).transformDirection(b.g.matrixWorld), zB = new THREE.Vector3(0, 0, 1).transformDirection(b.g.matrixWorld);
  const T = bocaW(b, .06).add(new THREE.Vector3(0, -.2 * sb, 0));   // donde termina la mano: sobre la boca, un poco abajo (los ojos quedan libres)
  if (colocar) { const R = (a._p0.armL - .1) * sa, dy = a._p0.armY * sa + b.g.position.y - T.y, hz = Math.sqrt(Math.max(.01, R * R - dy * dy));
    const S = T.clone().addScaledVector(zB, hz); a.g.visible = true; a.g.position.set(S.x, b.g.position.y, S.z).addScaledVector(xB, a._p0.armX * sa); a.g.rotation.set(0, b.g.rotation.y + Math.PI, 0) }
  quieto(a, t); cadera(a, .03 * e); a.head.rotation.set(.12 * e, .6 * e, 0);
  apuntar(a, a.armR, gW(a, (a._p0.armX + .15) * sa, 0, .1 * sa).lerp(T, e));
  apuntar(a, a.armL, gW(a, -(a._p0.armX + .15) * sa, 0, 0).lerp(bW(b, -.42, _hombro(b) - .05, .1), e));
  // B se agarra del antebrazo de A, por debajo
  a.g.updateMatrixWorld(true); const brazo = a.handR.getWorldPosition(new THREE.Vector3()).addScaledVector(zB, .3 * sb).add(new THREE.Vector3(0, -.2 * sb, 0));
  for (const [arm, sx] of [[b.armL, -1], [b.armR, 1]]) apuntar(b, arm, gW(b, sx * b._p0.armX * sb, .2 * sb, 0).lerp(brazo.clone().addScaledVector(xB, sx * .1 * sb), e));
  if (cara && u > .3) setFace(b, cara); parpadeo(a, t) }
// hablarManos(k, t, { vel }): lengua de señas: los dos brazos adelante cambian de seña cada ≈ .45 s (alto, apertura y giro de cada mano, sin cruzarse),
// golpecitos en cada seña, la cabeza acompaña. Cada seña = [[x izq, z izq, giro izq], [x der, z der, giro der]] (rotaciones del hombro, z + = hacia adentro).
const EL_SENAS = [[[-1.3, .1, .4], [-1.65, .15, -.6]], [[-1.75, .22, 0], [-1.75, .22, 0]], [[-1.05, .02, 1.1], [-1.95, .28, -.3]], [[-1.55, .3, -.5], [-1.2, .05, .8]],
  [[-1.95, .12, .3], [-1.4, .32, 1.2]], [[-1.25, -.12, -.9], [-1.5, -.1, .9]], [[-2.1, .26, .6], [-1.15, .1, -.2]], [[-1.45, .3, 1.4], [-1.85, .05, -1.4]]];
function hablarManos(k, t, { vel = 1 } = {}) { quieto(k, t); const q = t * vel / .45 + _fase(k), i = Math.floor(q), f = q - i, n = EL_SENAS.length, ex = k.encorvado || 0;
  const A = EL_SENAS[((i % n) + n) % n], B = EL_SENAS[(((i + 1) % n) + n) % n], m = _suave((f - .6) / .4), tap = .07 * Math.max(0, Math.sin(f * Math.PI * 4)) * (1 - m);
  cadera(k, ex + .04); k.head.rotation.x = -ex * .6 + .04 + .05 * Math.sin(q * Math.PI); k.head.rotation.y = .1 * Math.sin(q * .9); k.head.rotation.z = .05 * Math.sin(q * 1.3);
  [[k.armL, 0, -1], [k.armR, 1, 1]].forEach(([arm, j, sg]) => { const a = A[j], b = B[j]; arm.rotation.set(lerp(a[0], b[0], m) + ex * .5 + (j ? -tap : tap * .6), lerp(a[2], b[2], m), -sg * lerp(a[1], b[1], m)) });
  parpadeo(k, t) }
// coser(k, t, { punto, tela }): cose con aguja e hilo rojo, sin ruido: la mano izquierda sostiene la tela, la derecha tira el hilo en lazos largos
// (entra, tira para arriba y afuera, vuelve). punto = Vector3 del mundo donde cose (la mano izquierda va al lado); tela = retazo en la mano izquierda.
function coser(k, t, { punto = null, tela = true } = {}) { quieto(k, t); const s = _sc(k), Y = _hombro(k), c = (t * .7 + _fase(k) * .1) % 1; cadera(k, (k.encorvado || 0) + .14); k.head.rotation.x = .42 - (k.encorvado || 0) * .5;
  const PT = punto ? punto.clone() : gW(k, -.3 * s, (Y - .62) * s, .72 * s); apuntar(k, k.armL, PT.clone().add(gW(k, -.12 * s, -.02 * s, 0).sub(gW(k, 0, 0, 0))));
  const tira = c < .2 ? 0 : c < .7 ? _suave((c - .2) / .5) : 1 - _suave((c - .7) / .3), arco = Math.sin(tira * Math.PI);
  apuntar(k, k.armR, PT.clone().add(gW(k, (.5 + .4 * tira) * s, (.05 + .5 * tira + .15 * arco) * s, (.02 - .15 * tira) * s).sub(gW(k, 0, 0, 0))));
  k.g.updateMatrixWorld(true); if (tela && !punto) { enMano(EL_RETAZO, k, "L", { off: [0, -.2, .05] }); EL_RETAZO.rotation.set(-.3, 0, 0); EL_RETAZO.scale.setScalar(1.5) }
  enMano(EL_AGUJA, k, "R", { off: [0, -.17, .08] }); EL_AGUJA.rotation.set(.4, 0, 0); EL_AGUJA.scale.setScalar(2); k.g.updateMatrixWorld(true);
  const ojo = EL_AGUJA.localToWorld(new THREE.Vector3(0, 0, -.075)), dest = punto ? PT : EL_RETAZO.getWorldPosition(new THREE.Vector3()); estirarEl(EL_HILO, ojo, dest); parpadeo(k, t) }
// cortarTijera(k, t, { a, sobre, vel }): las tijeras grandes en la mano derecha abriendo y cerrando, apuntando a `a` (Vector3 del mundo; por defecto
// adelante y arriba). sobre = true: no toca el resto del cuerpo (llamarla DESPUÉS de trepar para cortar colgado). Devuelve la punta de las hojas (mundo).
function cortarTijera(k, t, { a = null, sobre = false, vel = 1 } = {}) { const s = _sc(k), Y = _hombro(k); if (!sobre) { quieto(k, t); cadera(k, (k.encorvado || 0) + .06) }
  apuntar(k, k.armR, a ? a.clone() : gW(k, .2 * s, (Y + .35) * s, 1.3 * s)); if (k.tijeraC) k.tijeraC.visible = false;
  enMano(EL_TIJERA, k, "R", { off: [0, -.02, .02] }); EL_TIJERA.rotation.set(Math.PI / 2, 0, 0); EL_TIJERA.position.y -= .2; const ab = .1 + .55 * (.5 + .5 * Math.sin(t * vel * Math.PI * 2 * 1.4)); EL_TIJERA.userData.abrir(ab);
  if (!sobre) { k.head.rotation.x = -.15; apuntar(k, k.armL, gW(k, -.2 * s, (Y - .3) * s, .7 * s)) } k.g.updateMatrixWorld(true); return EL_TIJERA.localToWorld(new THREE.Vector3(0, 0, .5)) }
// trepar(k, t, { h, vel }): trepa la tela de abrigos: la cara a +z, pegado a la pared (≈ .45·s adelante); brazos que se alternan arriba
// agarrando, piernas que empujan, el cuerpo se balancea. h = cuánto subió (se suma al body).
function trepar(k, t, { h = 0, vel = 1 } = {}) { const c = t * vel * 1.1 + _fase(k) * .1, sw = Math.sin(c * Math.PI * 2), s = k.body.scale.y; k._t = t;
  k.body.rotation.set(.12, 0, sw * .06); k.body.position.set(0, h + .12 * s * (1 - Math.cos(c * Math.PI * 4)) * .5, .02 * s);
  k.armL.rotation.set(-2.55 - .5 * sw, 0, .12 + .1 * Math.max(0, sw)); k.armR.rotation.set(-2.55 + .5 * sw, 0, -.12 - .1 * Math.max(0, -sw));
  k.legL.rotation.set(-.1 - .7 * Math.max(0, -sw), 0, -.08); k.legR.rotation.set(-.1 - .7 * Math.max(0, sw), 0, .08); k.head.rotation.set(-.35, .12 * sw, 0); parpadeo(k, t) }
// levantarAbrigo(k, u, { tipo }): el abrigo está tirado ≈ .9·s adelante; se agacha (u 0→.45), lo agarra y se endereza con el abrigo contra el pecho (u .45→1).
// El abrigo tirado/levantado es el de abrigoProp(tipo) (el mismo que abrigoEnPiso).
function levantarAbrigo(k, u = 1, { tipo = "rojo" } = {}) { const t = k._t ?? 0, s = _sc(k), Y = _hombro(k), e1 = _suave(u / .45), e2 = _suave((u - .45) / .55); quieto(k, t);
  const lean = 1.25 * (u < .45 ? e1 : 1 - e2), psi = .45 * (u < .45 ? e1 : 1 - e2); cadera(k, lean, psi); k.head.rotation.x = .25 - lean * .35;
  const piso = gW(k, 0, .05, .95 * s), pecho = (sx) => bW(k, sx * .16, Y - .3, k._forma.torso[2] / 2 + .45);
  for (const [arm, sx] of [[k.armL, -1], [k.armR, 1]]) { const abajo = piso.clone().add(gW(k, sx * .2 * s, 0, 0).sub(gW(k, 0, 0, 0))), rest = gW(k, sx * (k._p0.armX + .2) * s, .3 * s, .1 * s);
    apuntar(k, arm, u < .45 ? rest.lerp(abajo, e1) : abajo.lerp(pecho(sx), e2)) }
  const A = abrigoProp(tipo); k.g.updateMatrixWorld(true); const ry = k.g.rotation.y;
  if (u < .45) abrigoEnPiso(tipo, gW(k, 0, 0, .55 * s), ry);
  else { const m = k.handL.getWorldPosition(new THREE.Vector3()).add(k.handR.getWorldPosition(new THREE.Vector3())).multiplyScalar(.5), q = _suave(e2 / .5); enMundo(A, m, ry, lerp(-Math.PI / 2 + .3, 0, q)); A.scale.set(1, lerp(.8, 1, q), lerp(.55, 1, q)) }
  parpadeo(k, t); return A }
// toser(k, t, { cara }): tose con el puño en la boca: sacudones hacia adelante cada ≈ .8 s, la otra mano en el pecho
function toser(k, t, { cara = "tos" } = {}) { quieto(k, t); const s = _sc(k), Y = _hombro(k), p = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 / .8)), 6);
  cadera(k, (k.encorvado || 0) + .1 + .22 * p); k.head.rotation.x = .08 + .22 * p; k.body.position.y -= .03 * p * s;
  apuntar(k, k.armR, bocaW(k, .2).add(new THREE.Vector3(0, -.16 * s, 0)).add(gW(k, .12 * s, 0, 0).sub(gW(k, 0, 0, 0)))); apuntar(k, k.armL, bW(k, .05, Y - .62, k._forma.torso[2] / 2 + .25)); if (cara) setFace(k, cara); parpadeo(k, t) }
// llorarMudo(k, t, { cara }): llora sin ruido: cabeza gacha, hombros que tiemblan, una mano en la boca y la otra en la cintura; lágrimas 3D que caen
function llorarMudo(k, t, { cara = "llora" } = {}) { quieto(k, t); const s = _sc(k), Y = _hombro(k), j = Math.sin(t * 19 + (k.idx || 0)) * .5 + Math.sin(t * 7.3) * .5;
  cadera(k, (k.encorvado || 0) + .12); k.head.rotation.x = .32 - (k.encorvado || 0) * .4 + .03 * j; k.body.rotation.z += .015 * j; k.armL.position.y = k._p0.armY + .02 * j; k.armR.position.y = k._p0.armY - .02 * j;
  apuntar(k, k.armR, bocaW(k, .2).add(new THREE.Vector3(0, -.15 * s, 0))); apuntar(k, k.armL, bW(k, .2, Y - .75, k._forma.torso[2] / 2 + .2));
  if (cara) setFace(k, cara); lagrimas(k, t) }
// asentir(k, t, { vel, fuerza }): asiente con la cabeza («sí» sin decirlo)
function asentir(k, t, { vel = 1, fuerza = 1 } = {}) { quieto(k, t); const n = Math.max(0, Math.sin(t * vel * Math.PI * 2 * .9)); k.head.rotation.x += .06 + fuerza * .3 * n; k.body.position.y -= .01 * n * _sc(k); parpadeo(k, t) }
// empujarRopero(k, u, { pasos }): empuja con las dos manos estiradas (la cara de atrás del ropero a ≈ .95·s adelante del k.g), muy inclinado,
// pasitos cortos (pasos = cuántos pasos en todo u). La escena corre k.g y el ropero juntos.
function empujarRopero(k, u = 1, { pasos = 3 } = {}) { const t = k._t ?? 0, s = _sc(k), Y = _hombro(k), f = u * pasos * Math.PI * 2, sw = Math.sin(f); quieto(k, t);
  cadera(k, .5 + .03 * Math.sin(f * 2), .12); k.legL.rotation.x += .32 * sw + .1; k.legR.rotation.x += -.32 * sw + .1; k.body.position.y -= .03 * s * Math.abs(sw);
  for (const [arm, sx] of [[k.armL, -1], [k.armR, 1]]) apuntar(k, arm, bW(k, sx * .3, Y + .6, 1.3)); k.head.rotation.x = -.35; parpadeo(k, t) }
// tocarCampana(k, t, { periodo, cuerda, alto }): tira de la cuerda de la campana con las dos manos (una arriba de la otra): baja de golpe (agachándose)
// y deja que la cuerda lo levante. Dibuja la cuerda (de .7 m debajo de las manos hasta `alto` m arriba). Devuelve el tirón 0..1 (1 = abajo del todo).
function tocarCampana(k, t, { periodo = 2.4, cuerda = true, alto = 8 } = {}) { quieto(k, t); const s = _sc(k), Y = _hombro(k), c = ((t / periodo) % 1 + 1) % 1, p = c < .35 ? _suave(c / .35) : 1 - _suave((c - .35) / .65);
  cadera(k, .12 * p, -.18 * p); const hy = lerp(Y + .95, Y + .05, p); apuntar(k, k.armR, gW(k, .02 * s, (hy + .2) * s, .55 * s)); apuntar(k, k.armL, gW(k, -.02 * s, (hy - .05) * s, .57 * s));
  k.head.rotation.x = -.45 + .3 * p; k.g.updateMatrixWorld(true);
  if (cuerda) { const a = k.handR.getWorldPosition(new THREE.Vector3()), b = k.handL.getWorldPosition(new THREE.Vector3()), m = a.clone().lerp(b, .5); estirarEl(EL_CUERDA, m.clone().add(new THREE.Vector3(0, alto, 0)), m.clone().add(new THREE.Vector3(.03 * Math.sin(t * 3), -.7 * s, 0))) }
  parpadeo(k, t); return p }
// colgarAbrigo(k, u, { tipo, gancho }): levanta el abrigo (desplegado, colgando de la mano derecha) hasta el gancho y lo deja; desde u = .75 queda
// colgado (abrigoColgado) y el brazo baja. gancho = Vector3 del mundo (por defecto, adelante y arriba al alcance de la mano).
function colgarAbrigo(k, u = 1, { tipo = "tib", gancho = null } = {}) { const t = k._t ?? 0, s = _sc(k), Y = _hombro(k); quieto(k, t);
  const G = gancho ? gancho.clone() : gW(k, .3 * s, (Y + .72) * s, .42 * s), rest = gW(k, (k._p0.armX + .25) * s, .2 * s, .25 * s), a = _suave(u / .6), b = _suave((u - .75) / .25);
  apuntar(k, k.armR, u < .75 ? rest.clone().lerp(G, a) : G.clone().lerp(rest, b)); k.head.rotation.x = -.35 * (u < .75 ? a : 1 - b); cadera(k, -.05 * a);
  k.g.updateMatrixWorld(true);
  if (u < .75) { const A = abrigoProp(tipo, "mano"), hm = k.handR.getWorldPosition(new THREE.Vector3()); enMundo(A, hm.lerp(G, _suave((u - .5) / .25)), k.g.rotation.y); A.scale.setScalar(1) }
  else abrigoColgado(tipo, G, k.g.rotation.y);
  parpadeo(k, t) }
// lista(k, on, { leer }): el papel con los nombres en las dos manos, delante del pecho; leer = cabeza gacha leyendo (el texto mira al personaje:
// se lee por encima del hombro; de frente se ve el dorso).
function lista(k, on = true, { leer = true } = {}) { if (!on) return null; const s = _sc(k), Y = _hombro(k), td = k._forma.torso[2];
  if (EL_LISTA.parent !== k.body) k.body.add(EL_LISTA); EL_LISTA.visible = true; EL_LISTA.position.set(0, Y - .3, td / 2 + .5); EL_LISTA.rotation.set(-2.6, 0, Math.PI); EL_LISTA.scale.setScalar(1);
  for (const [arm, sx] of [[k.armL, -1], [k.armR, 1]]) apuntar(k, arm, bW(k, sx * .3, Y - .62, td / 2 + .4)); if (leer) { k.head.rotation.x = .42; k.head.rotation.y = 0 } return EL_LISTA }
// saludarBuenasNoches(k, t, { hablar }): Tib dice «goodnight»: la mano derecha saluda chiquito a la altura de la cara, cabeza ladeada,
// la boca alterna «habla» / «warm» (hablar = false: no toca la cara)
function saludarBuenasNoches(k, t, { hablar = true } = {}) { quieto(k, t); const w = Math.sin(t * Math.PI * 2 * 2.2);
  k.armR.rotation.set(-2.35, 0, .35 + .28 * w); k.head.rotation.z = .14 + .03 * w; k.head.rotation.x = .05; k.body.rotation.z = -.02 * w;
  if (hablar) setFace(k, Math.floor(t / .38) % 2 ? "warm" : "habla"); parpadeo(k, t) }
// escuchar(k, t): la oreja contra la puerta (la puerta es un plano ≈ .5·s adelante del k.g): inclinado, la cabeza girada de costado,
// las dos manos apoyadas en la puerta arriba; respira cortito
function escuchar(k, t) { quieto(k, t); const s = _sc(k), Y = _hombro(k), r = .01 * Math.sin(t * 4.2);
  cadera(k, .2 + r); k.head.rotation.set(.05, 1.25, .12); k.head.position.x = -.08;
  for (const [arm, sx] of [[k.armL, -1], [k.armR, 1]]) apuntar(k, arm, gW(k, sx * (k._p0.armX + .45) * s, (Y + .55) * s, .55 * s)); parpadeo(k, t) }
// asustado(k, t, { u, cara }): encogido de miedo: hombros arriba, las manos juntas en el pecho/mentón, un paso atrás, tiembla
function asustado(k, t, { u = 1, cara = "terror" } = {}) { quieto(k, t); const e = _suave(u), s = _sc(k), Y = _hombro(k), j = .02 * Math.sin(t * 33 + (k.idx || 0)) * e;
  cadera(k, (k.encorvado || 0) + .1 * e); k.legL.rotation.x += -.25 * e; k.legR.rotation.x += .15 * e; k.head.rotation.x += .1 * e; k.head.rotation.z = j;
  k.armL.position.y = k.armR.position.y = k._p0.armY + .06 * e; for (const [arm, sx] of [[k.armL, -1], [k.armR, 1]]) apuntar(k, arm, gW(k, (sx * k._p0.armX * (1 - e) + sx * .12 * e + j) * s, lerp(0, Y + .1, e) * s, .55 * e * s));
  if (cara && u > .25) setFace(k, cara); parpadeo(k, t) }
// salirVentana(k, u, { alto, fondo }): sale por la ventana de atrás. El alféizar está a `alto` m del piso y `fondo` m adelante (mundo, sin escala).
// u 0→.3 sube la pierna derecha al alféizar con las manos apoyadas · .3→.6 se sube agachado · .6→1 pasa y cae del otro lado (parado, ≈ 1,5·s adelante).
function salirVentana(k, u = 1, { alto = 1, fondo = .55 } = {}) { const t = k._t ?? 0, s = _sc(k), Y = _hombro(k), pl = HC(k); quieto(k, t);
  const a = _suave(u / .3), b = _suave((u - .3) / .3), c = _suave((u - .6) / .4);
  if (u < .3) { cadera(k, .25 * a); k.legR.rotation.x = -1.45 * a; k.body.position.y += .05 * a * s;
    for (const [arm, sx] of [[k.armL, -1], [k.armR, 1]]) apuntar(k, arm, gW(k, sx * (k._p0.armX + .2 * a) * s, lerp(.3 * s, alto, a), lerp(.1 * s, fondo, a))) }
  else if (u < .6) { const y0 = alto - .64 * pl * s, z0 = fondo - .6 * pl * s; cadera(k, lerp(.25, .7, b)); k.legL.rotation.x += lerp(0, -1.3, b); k.legR.rotation.x += lerp(-1.45, -1.3, b);
    k.body.position.y += lerp(.05 * s, y0, b); k.body.position.z += lerp(0, z0, b); for (const [arm, sx] of [[k.armL, -1], [k.armR, 1]]) apuntar(k, arm, gW(k, sx * (k._p0.armX + .2) * s, alto, fondo + .05)) }
  else { const y0 = alto - .64 * pl * s, z0 = fondo - .6 * pl * s, zF = fondo + .9 * s; cadera(k, lerp(.7, 0, c)); k.legL.rotation.x += lerp(-1.3, 0, c); k.legR.rotation.x += lerp(-1.3, 0, c);
    k.body.position.y += lerp(y0, 0, c) + .25 * s * Math.sin(Math.PI * c); k.body.position.z += lerp(z0, zF, c);
    k.armL.rotation.set(-1.4 * (1 - c) - .3, 0, -AB(k) - .5 * Math.sin(Math.PI * c)); k.armR.rotation.set(-1.4 * (1 - c) - .3, 0, AB(k) + .5 * Math.sin(Math.PI * c)) }
  k.head.rotation.x = u < .6 ? .2 : .1; parpadeo(k, t) }


// ================= «NOBODY WEARS RED»: API del elenco (ELR) =================
// Quién es quién:  ELR.TOBY = ME (buzo naranja, jean, pelo castaño en punta: sin cambios) · ELR.MIA = TIB (6, escala .74) · ELR.MOM = MAMA
//   · ELR.PIKE = PAPA (Mr. Pike, todo rojo) · ELR.MRS_PIKE = VECINOS[9] · ELR.VECINOS = VECINOS[0..8] (gente del pueblo, sin rojo)
// Caras: curious, happy, scared, terrified, shock, determined, mouthFull, warm, sad, + estricta / estrictaTierna (mamá), kindSad (Mrs. Pike).
// Las poses se llaman DESPUÉS de ponerP/enAire y de pose() (como las demás); t opcional (por defecto el de pose()). Devuelven puntos del MUNDO.
const ELR_M = { globo: new THREE.MeshStandardMaterial({ color: "#e8141c", roughness: .22, metalness: .05, emissive: "#5a0408", emissiveIntensity: .35 }),
  hilo: new THREE.MeshStandardMaterial({ color: "#f2f2ee", roughness: .6 }), palo: new THREE.MeshStandardMaterial({ color: "#b98250", roughness: .5 }),
  paja: new THREE.MeshStandardMaterial({ color: "#e2c46a", roughness: .7, flatShading: true }), atadura: new THREE.MeshStandardMaterial({ color: "#5c6b8c", roughness: .5 }),
  manzana: new THREE.MeshStandardMaterial({ color: "#d81e22", roughness: .28, emissive: "#4a0406", emissiveIntensity: .25 }), cabo: new THREE.MeshStandardMaterial({ color: "#5a3a1e", roughness: .7 }),
  hoja: new THREE.MeshStandardMaterial({ color: "#4aa83a", roughness: .5, side: THREE.DoubleSide }), mordida: new THREE.MeshStandardMaterial({ color: "#f4e8c4", roughness: .6 }) };
// el globo rojo: el punto (0,0,0) es el nudo; el globo sube a +y
function ELR_nuevoGlobo() { const G = new THREE.Group(), b = part(new THREE.SphereGeometry(.42, 28, 20), ELR_M.globo, 0, .5, 0, G, 0); b.scale.set(1, 1.18, 1); b.castShadow = true;
  part(new THREE.ConeGeometry(.07, .12, 12), ELR_M.globo, 0, .04, 0, G, 0); const br = part(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd8d8", transparent: true, opacity: .55 }), -.16, .74, .3, G, 0); br.scale.set(.8, 1.3, .4); return G }
const ELR_GLOBO = PROP(ELR_nuevoGlobo()), ELR_HILO = PROP(cilindroEl(.012, ELR_M.hilo));
// ELR.globo(nudo, mano = null): el globo en el mundo con el nudo en `nudo` (Vector3/array); si hay `mano` (Vector3) dibuja el hilo hasta ahí. Devuelve el globo.
function ELR_globo(nudo, mano = null, { inclina = 0 } = {}) { const p = nudo.isVector3 ? nudo : new THREE.Vector3(...nudo); enMundo(ELR_GLOBO, p, 0, 0, inclina); if (mano) estirarEl(ELR_HILO, mano, p); return ELR_GLOBO }
// la escoba de mamá: (0,0,0) = la punta del palo; el cepillo en +y
function ELR_nuevaEscoba() { const G = new THREE.Group(); part(new THREE.CylinderGeometry(.035, .035, 1.7, 10), ELR_M.palo, 0, .85, 0, G, 0);
  part(new THREE.CylinderGeometry(.09, .09, .1, 12), ELR_M.atadura, 0, 1.72, 0, G, 0); const cg = new THREE.CylinderGeometry(.13, .4, .62, 4, 1); cg.rotateY(Math.PI / 4); const c = part(cg, ELR_M.paja, 0, 2.06, 0, G, 0); c.scale.set(1, 1, .3);
  part(new THREE.BoxGeometry(.5, .05, .14), ELR_M.atadura, 0, 1.92, 0, G, 0); return G }
const ELR_ESCOBA = PROP(ELR_nuevaEscoba());
// una manzana roja por personaje (con una mordida opcional); (0,0,0) = el centro
function ELR_nuevaManzana() { const G = new THREE.Group(), r = .15, a = part(new THREE.SphereGeometry(r, 22, 16), ELR_M.manzana, 0, 0, 0, G, 0); a.scale.set(1.05, .92, 1.05);
  part(new THREE.CylinderGeometry(.012, .016, .09, 6), ELR_M.cabo, .01, r * .95, 0, G, 0); const h = part(new THREE.PlaneGeometry(.09, .045), ELR_M.hoja, .06, r * 1.0, 0, G, 0); h.rotation.set(.4, 0, .5);
  const m = part(new THREE.SphereGeometry(r * .55, 14, 10), ELR_M.mordida, r * .72, .02, .02, G, 0); m.scale.set(.5, 1, 1); G.userData.mordida = m; return G }
const ELR_manzanaDe = k => k.elrManzana ||= PROP(ELR_nuevaManzana());
function ELR_manzanaEnMano(k, mano = "R", { mordida = true } = {}) { const A = ELR_manzanaDe(k); enMano(A, k, mano, { off: [0, -.28, .06] }); A.userData.mordida.visible = mordida; return A }
// la punta de la mano (donde se agarra algo): un poco más allá del ancla de la utilería
const ELR_punta = (k, mano = "R") => { k.g.updateMatrixWorld(true); const h = mano === "R" ? k.handR : k.handL; return h.localToWorld(new THREE.Vector3(0, -.16, 0)) };
const _elrT = (k, t) => t ?? k._t ?? 0;
// mover al personaje entero para que su punto `de` (mundo) quede en `a` (mundo)
function ELR_llevar(k, de, a) { const par = k.g.parent; par.updateMatrixWorld(true); const A = par.worldToLocal(a.clone()), D = par.worldToLocal(de.clone()); k.g.position.add(A.sub(D)) }

// sostenerGlobo(k, t, { globo = true, alto = 1.5, mano = "R", viento = 1 }): brazo arriba sosteniendo el hilo, mira el globo.
//   Devuelve { mano, nudo } (mundo). globo = false: solo la pose (el globo lo pone la escena con ELR.globo).
function ELR_sostenerGlobo(k, t, { globo = true, alto = 1.5, mano = "R", viento = 1 } = {}) { t = _elrT(k, t); quieto(k, t); const sg = mano === "R" ? 1 : -1, a = mano === "R" ? k.armR : k.armL;
  a.rotation.set(-2.75 + .03 * Math.sin(t * 2.3), 0, sg * .1); k.head.rotation.x = -.32; k.head.rotation.y = sg * -.12; cadera(k, -.05);
  const p = ELR_punta(k, mano), w = viento * (.18 * Math.sin(t * 1.3) + .08 * Math.sin(t * 3.1)), nudo = p.clone().add(new THREE.Vector3(w + .12 * sg, alto, .05));
  if (globo) ELR_globo(nudo, p, { inclina: -w * .3 }); parpadeo(k, t); return { mano: p, nudo } }
// agarrarse(k, t, { punto = null, una = false, mano = "R", balanceo = 1, inclina = 0 }): colgado de algo con los brazos arriba, las piernas
//   colgando y pataleando apenas. punto (Vector3/array mundo) = donde agarran las manos: mueve al personaje para que cuelgue de ahí.
//   una = true: cuelga de UNA mano (la otra queda libre, p. ej. para colgadoDe). inclina = rad (todo el cuerpo arrastrado de costado, eje z).
//   Devuelve el punto de agarre (mundo).
function ELR_agarrarse(k, t, { punto = null, una = false, mano = "R", balanceo = 1, inclina = 0 } = {}) { t = _elrT(k, t); quieto(k, t); const f = t * 2.2 + _fase(k);
  k.body.rotation.z = balanceo * .06 * Math.sin(f * .7) + inclina;
  if (una) { const a = mano === "R" ? k.armR : k.armL, sg = mano === "R" ? 1 : -1; a.rotation.set(-Math.PI + .05, 0, sg * -.18); (mano === "R" ? k.armL : k.armR).rotation.set(-.3, 0, -sg * .5) }
  else { k.armL.rotation.set(-Math.PI + .05, 0, .16); k.armR.rotation.set(-Math.PI + .05, 0, -.16) }
  k.legL.rotation.set(.18 * Math.sin(f * 2.1) * balanceo - .08, 0, -.05); k.legR.rotation.set(-.18 * Math.sin(f * 2.1 + .8) * balanceo - .08, 0, .05); k.head.rotation.set(-.25, 0, 0);
  let g = una ? ELR_punta(k, mano) : ELR_punta(k, "L").lerp(ELR_punta(k, "R"), .5); if (punto) { const P = punto.isVector3 ? punto : new THREE.Vector3(...punto); ELR_llevar(k, g, P); g = P.clone() }
  parpadeo(k, t); return g }
// colgadoDe(k, otro, t, { mano = "L" }): k (Toby) cuelga de la mano `mano` de `otro` (Mia), con las dos manos agarradas a la de ella.
//   Poner antes a `otro` (p. ej. ELR.agarrarse(MIA, t, { una: true, punto: lenguaW })): esta función le baja el brazo libre hacia afuera y
//   cuelga a k debajo. Devuelve el punto donde se agarran (mundo).
function ELR_colgadoDe(k, otro, t, { mano = "L" } = {}) { t = _elrT(k, t); const sg = mano === "R" ? 1 : -1, a = mano === "R" ? otro.armR : otro.armL;
  a.rotation.set(.12 + .04 * Math.sin(t * 2), 0, sg * .75); otro.head.rotation.x = .3;   // ella mira abajo, a Toby
  const P = ELR_punta(otro, mano); quieto(k, t); const f = t * 2.2 + _fase(k) + 1.3;
  k.armL.rotation.set(-Math.PI + .06, 0, .3); k.armR.rotation.set(-Math.PI + .06, 0, -.3); k.body.rotation.z = .05 * Math.sin(f * .7) + (otro.body.rotation.z || 0) * .5;
  k.legL.rotation.set(.22 * Math.sin(f * 2.1) - .1, 0, -.06); k.legR.rotation.set(-.22 * Math.sin(f * 2.1 + .9) - .1, 0, .06); k.head.rotation.set(-.35, 0, 0);
  k.g.rotation.y = otro.g.rotation.y; const m = ELR_punta(k, "L").lerp(ELR_punta(k, "R"), .5); ELR_llevar(k, m, P.clone().add(new THREE.Vector3(0, .1 * k.body.scale.y, 0))); parpadeo(k, t); return P }
// barrer(k, u, t, { escoba = true }): mamá revolea la escoba con las dos manos. u 0 = atrás sobre el hombro derecho (carga) · .5 = adelante
//   · 1 = terminó el golpe arriba a la izquierda. Para golpear varias veces: u = (t / periodo) % 1. Devuelve la punta del cepillo (mundo).
function ELR_barrer(k, u = .5, t, { escoba = true } = {}) { t = _elrT(k, t); quieto(k, t); const s = k.body.scale.y, e = _suave(u);
  const P0 = [1.0, 3.2, -.45], P1 = [.85, 1.55, 1.7], P2 = [-.1, 1.35, 1.2], b = (i) => (1 - e) * (1 - e) * P0[i] + 2 * (1 - e) * e * P1[i] + e * e * P2[i];
  k.body.rotation.y = lerp(-.45, .55, e); cadera(k, .12 * Math.sin(Math.PI * e)); k.legL.rotation.x += -.15 * e; k.legR.rotation.x += .2 * (1 - e);
  const G = gW(k, b(0) * s, b(1) * s, b(2) * s); apuntar(k, k.armR, G); apuntar(k, k.armL, G.clone().add(new THREE.Vector3(0, .08 * s, 0)));
  k.head.rotation.x = -.18; k.head.rotation.y = lerp(.3, -.35, e);
  const hR = ELR_punta(k, "R"), hL = ELR_punta(k, "L"), mid = hR.clone().lerp(hL, .5), sh = bW(k, 0, k._p0.armY, 0), D = mid.clone().sub(sh).normalize(); D.y += .25; D.normalize();
  if (escoba) { const E = enMundo(ELR_ESCOBA, mid.clone().addScaledVector(D, -.4 * s)); E.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D); E.scale.setScalar(s) }
  parpadeo(k, t); return mid.clone().addScaledVector(D, 1.65 * s) }
// revisar(k, t, { cara = "estricta" }): mamá revisa a los chicos en la puerta: inclinada adelante, manos en la cintura, mira abajo
function ELR_revisar(k, t, { cara = "estricta" } = {}) { t = _elrT(k, t); quieto(k, t); cadera(k, .42); k.head.rotation.x = -.12 + .04 * Math.sin(t * 1.7);
  k.armL.rotation.set(.3, 0, -.62); k.armR.rotation.set(.3, 0, .62); k.head.rotation.y = .18 * Math.sin(t * .9);
  if (cara) setFace(k, cara); parpadeo(k, t) }
// sentado(k, t, { alto, manos = "rodillas" | "mesa" | "libre", inclina = .06 }): sentado con las piernas derechas adelante (como Roblox).
//   k.g = el punto del piso debajo de la cadera; alto = alto del asiento (m, por defecto .62·escala). La mesa va ≈ .9·escala adelante.
//   Devuelve el alto del asiento.
function ELR_sentado(k, t, { alto = null, manos = "rodillas", inclina = .06 } = {}) { t = _elrT(k, t); quieto(k, t); const s = k.body.scale.y, H = HC(k), A = alto ?? .62 * s, ex = (k.encorvado || 0) * .6, L = inclina + ex;
  cuerpoQ(k, _q3.setFromAxisAngle(_ax.set(1, 0, 0), L), [0, H, 0], [0, A + .25 * s, 0]);
  k.legL.rotation.set(-Math.PI / 2 - L + .03 * Math.sin(t * 1.1 + 1), 0, -.03); k.legR.rotation.set(-Math.PI / 2 - L + .03 * Math.sin(t * 1.3), 0, .03); k.head.rotation.x = -L * .8 + _respira(k, t);
  if (manos === "rodillas") { k.armL.rotation.set(-.55, 0, -.1); k.armR.rotation.set(-.55, 0, .1) }
  if (manos === "mesa") { k.armL.rotation.set(-1.25, 0, .1); k.armR.rotation.set(-1.25, 0, -.1) }
  parpadeo(k, t); return A }
// comerManzana(k, t, { sentado = true, alto, periodo = 2.6, cara = true }): Mr. Pike come una manzana roja: la lleva a la boca, muerde y mastica
//   con los cachetes llenos («mouthFull»); entre mordidas la apoya en la rodilla («warm»). Devuelve la manzana (Object3D).
function ELR_comerManzana(k, t, { sentado = true, alto = null, periodo = 2.6, cara = true } = {}) { t = _elrT(k, t); if (sentado) ELR_sentado(k, t, { alto, manos: "rodillas" }); else quieto(k, t);
  const c = (t / periodo) % 1, sube = c < .22 ? _suave(c / .22) : c < .4 ? 1 : c < .6 ? 1 - _suave((c - .4) / .2) : 0, s = k.body.scale.y;
  const boca = bocaW(k, .3 * s), _bl = new THREE.Vector3(.16 * s, -.22 * s, .02 * s); k.head.updateMatrixWorld(true); boca.add(_bl.applyQuaternion(k.head.getWorldQuaternion(new THREE.Quaternion()))); const apoyo = bW(k, .55, HC(k) + .25, .9);
  apuntar(k, k.armR, apoyo.clone().lerp(boca, sube)); const masca = c >= .3 && c < .95;
  if (masca) { k.head.rotation.x += .04 * Math.sin(t * 15); k.head.rotation.z = .02 * Math.sin(t * 7.5) }
  if (cara) setFace(k, masca ? "mouthFull" : "warm"); return ELR_manzanaEnMano(k, "R") }
// caminarConManzana(k, t, { vel = 1, mano = "R", dos = false }): camina con una manzana roja en la mano, el brazo un poco adelante (dos = una en cada mano)
function ELR_caminarConManzana(k, t, { vel = 1, mano = "R", dos = false } = {}) { t = _elrT(k, t); andar(k, t, { vel }); const f = t * vel / .5 * Math.PI * 2 + _fase(k), sw = Math.sin(f);
  const brazos = dos ? ["L", "R"] : [mano]; for (const m of brazos) { const a = m === "R" ? k.armR : k.armL, sg = m === "R" ? 1 : -1; a.rotation.set(-.8 + .05 * sw * sg, 0, sg * .08) }
  const A = ELR_manzanaEnMano(k, mano, { mordida: false }); if (dos) { const B = k.elrManzana2 ||= PROP(ELR_nuevaManzana()); enMano(B, k, mano === "R" ? "L" : "R", { off: [0, -.28, .06] }); B.userData.mordida.visible = false } return A }
// gorra(k, on): la gorra roja de Mr. Pike (por defecto puesta)
const ELR_gorra = (k, on = true) => { if (k.elrGorra) k.elrGorra.visible = on };
const ELR = { TOBY: ME, MIA: TIB, MOM: MAMA, PIKE: PAPA, MRS_PIKE: VECINOS[9], VECINOS: VECINOS.slice(0, 9),
  sostenerGlobo: ELR_sostenerGlobo, agarrarse: ELR_agarrarse, colgadoDe: ELR_colgadoDe, barrer: ELR_barrer, revisar: ELR_revisar, sentado: ELR_sentado,
  comerManzana: ELR_comerManzana, caminarConManzana: ELR_caminarConManzana, globo: ELR_globo, manzana: ELR_manzanaEnMano, gorra: ELR_gorra, mano: ELR_punta,
  ESCOBA: ELR_ESCOBA, GLOBO: ELR_GLOBO };
Object.assign(ELENCO_N, { TOBY: ME, MIA: TIB, MOM: MAMA, PIKE: PAPA, MRS_PIKE: VECINOS[9] });

// ================= HOJA DE PRUEBA DEL ELENCO (QUERY «elencoR»): t = número de lámina =================
const ELR_MESA = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: "#8a6a4a", roughness: .6 }); part(new THREE.BoxGeometry(1.6, .1, 1.1), m, 0, 1.25, 0, ELR_MESA, 0); for (const x of [-.7, .7]) for (const z of [-.45, .45]) part(new THREE.BoxGeometry(.1, 1.2, .1), m, x, .6, z, ELR_MESA, 0);
  part(new THREE.CylinderGeometry(.22, .2, .03, 20), new THREE.MeshStandardMaterial({ color: "#f2f2ee", roughness: .3 }), 0, 1.32, .2, ELR_MESA, 0) } ELR_MESA.visible = false; scene.add(ELR_MESA);
const ELR_BANCO = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: "#a8322c", roughness: .7 }); part(new THREE.BoxGeometry(.9, .58, .8), m, 0, .29, 0, ELR_BANCO, 0) } ELR_BANCO.visible = false; scene.add(ELR_BANCO);
function ELR_PRUEBA(t) { const n = Math.floor(t + 1e-3); ALL.forEach(c => { c.g.visible = false; c.sinParpadeo = true; pose(c, t, {}); quieto(c, t); setFace(c, "neutral") });
  ELR_MESA.visible = ELR_BANCO.visible = false; if (typeof BOLSA !== "undefined") { BOLSA.visible = false; PINZA.visible = false }
  const Z = 18, P = (k, x, z, ry = 0) => ponerP(k, x, z, ry), C = (p, l, f = 40) => { cam.position.set(...p); cam.lookAt(...l); cam.fov = f; cam.updateProjectionMatrix() };
  ELR.gorra(ELR.PIKE, n !== 36);
  const cinco = [ELR.MIA, ELR.TOBY, ELR.MOM, ELR.PIKE, ELR.MRS_PIKE], caraDe = (k, f) => () => { P(k, 0, Z); setFace(k, f); const h = headW(k); C([h.x, h.y + .12, h.z + 2.7], [h.x, h.y + .06, h.z], 32) };
  const L = [];
  // 0–1: los cinco de frente y de espaldas, calle a pleno día · 2: desde arriba con los vecinos · 3: los vecinos
  L.push(() => { cinco.forEach((k, i) => { P(k, -4.6 + i * 2.3, Z); setFace(k, ["curious", "happy", "estrictaTierna", "warm", "kindSad"][i]) }); C([0, 2.2, Z + 19], [0, 1.9, Z], 40) });
  L.push(() => { cinco.forEach((k, i) => P(k, -4.6 + i * 2.3, Z, Math.PI)); C([0, 2.2, Z + 19], [0, 1.9, Z], 40) });
  L.push(() => { cinco.forEach((k, i) => { P(k, -4.6 + i * 2.3, Z, .3); setFace(k, "happy") }); ELR.VECINOS.forEach((k, i) => { P(k, -5.6 + (i % 5) * 2.8, Z - 5 - (i / 5 | 0) * 3.4, .2); setFace(k, "neutral") }); C([4, 20, Z + 16], [0, 0, Z - 3], 42) });
  L.push(() => { ELR.VECINOS.forEach((k, i) => { P(k, -5.6 + (i % 5) * 2.8, Z - (i / 5 | 0) * 4, 0); setFace(k, ["worried", "neutral", "sad", "curious", "neutral", "warm", "happy", "curious", "neutral"][i]) }); C([0, 3.4, Z + 17], [0, 1.6, Z - 2], 42) });
  // 4–11: Mia de cerca · 12–17: mamá · 18–23: Mr. Pike · 24: Mrs. Pike
  ["curious", "happy", "scared", "terrified", "shock", "determined", "warm", "sad"].forEach(f => L.push(caraDe(ELR.MIA, f)));
  ["estricta", "estrictaTierna", "warm", "happy", "scared", "determined"].forEach(f => L.push(caraDe(ELR.MOM, f)));
  ["mouthFull", "warm", "happy", "shock", "sad", "curious"].forEach(f => L.push(caraDe(ELR.PIKE, f)));
  L.push(caraDe(ELR.MRS_PIKE, "kindSad"));
  // 25: Mia con el globo · 26: Mia colgada · 27: Toby colgado de Mia · 28–30: escoba u = 0, .5, 1 · 31: mamá revisando · 32: Mrs. Pike a la mesa
  // 33–34: Mr. Pike come la manzana (muerde / mastica) · 35: Toby y Mia caminando con manzanas · 36: Mr. Pike sin gorra
  L.push(() => { P(ELR.MIA, 0, Z, .3); setFace(ELR.MIA, "curious"); ELR.sostenerGlobo(ELR.MIA, t); C([1.2, 2.6, Z + 6.5], [0, 2.4, Z], 42) });
  L.push(() => { P(ELR.MIA, 0, Z, .3); setFace(ELR.MIA, "scared"); const g = ELR.agarrarse(ELR.MIA, t, { punto: [0, 5.4, Z], una: true }); ELR.globo(g.clone().add(new THREE.Vector3(.1, 1.1, 0)), g); C([1.5, 3.6, Z + 7.5], [0, 3.6, Z], 44) });
  L.push(() => { P(ELR.MIA, 0, Z, .3); setFace(ELR.MIA, "terrified"); const g = ELR.agarrarse(ELR.MIA, t, { punto: [0, 7.6, Z], una: true }); ELR.globo(g.clone().add(new THREE.Vector3(.1, 1.1, 0)), g);
    P(ELR.TOBY, 0, Z); setFace(ELR.TOBY, "determined"); ELR.colgadoDe(ELR.TOBY, ELR.MIA, t); C([2.4, 5, Z + 8], [-.4, 5, Z], 44) });
  [0, .5, 1].forEach(u => L.push(() => { P(ELR.MOM, 0, Z, .5); setFace(ELR.MOM, "determined"); ELR.barrer(ELR.MOM, u, t); C([2.5, 2.8, Z + 7.5], [0, 2.4, Z], 44) }));
  L.push(() => { P(ELR.MOM, 0, Z - .3, 0); ELR.revisar(ELR.MOM, t); P(ELR.MIA, -.75, Z + 1.7, Math.PI); P(ELR.TOBY, .9, Z + 1.8, Math.PI); C([-6.5, 2.4, Z + 2.6], [0, 1.7, Z + .8], 44) });
  L.push(() => { ELR_MESA.visible = true; ELR_MESA.position.set(0, PISO(0, Z), Z + .95); P(ELR.MRS_PIKE, 0, Z); setFace(ELR.MRS_PIKE, "kindSad"); ELR.sentado(ELR.MRS_PIKE, t, { manos: "mesa", alto: .62 }); C([2.6, 2.6, Z + 4.6], [0, 1.6, Z + .4], 44) });
  [.3, .8].forEach(c => L.push(() => { ELR_BANCO.visible = true; ELR_BANCO.position.set(0, PISO(0, Z), Z); P(ELR.PIKE, 0, Z); ELR.comerManzana(ELR.PIKE, c * 2.6, { alto: .58 }); C([1.6, 2.4, Z + 4.4], [0, 1.7, Z], 40) }));
  L.push(() => { P(ELR.TOBY, -1, Z, 0); P(ELR.MIA, 1, Z, 0); setFace(ELR.TOBY, "happy"); setFace(ELR.MIA, "happy"); ELR.caminarConManzana(ELR.TOBY, t); ELR.caminarConManzana(ELR.MIA, t + .25, { dos: true }); C([2.5, 2.2, Z + 7], [0, 1.4, Z], 42) });
  L.push(() => { P(ELR.PIKE, 0, Z); setFace(ELR.PIKE, "happy"); const h = headW(ELR.PIKE); C([h.x + 1.2, h.y + 1.6, h.z + 2.2], [h.x, h.y + .1, h.z], 34) });
  (L[n] || L[0])(); return true }

// ================= «NEVER LEAVE YOUR SHOES OUTSIDE» (videos/zapatos): el elenco de Brindlemoor (EZ_ / ELR) =================
// Va AL FINAL de _elenco_tej.js (re-viste con vestirC a los de «Nobody Wears Red»; la API ELR anterior sigue andando).
// QUIÉN ES QUIÉN
//   ELR.TOBY = ME (sin cambios: buzo naranja, jean, pelo castaño en punta) · ELR.pijama(ME, true) = pijama naranja con vivos crema y pies descalzos
//   ELR.MIA = TIB (6, escala .74): vestido celeste, coletas amarillas, piernas al aire y ZAPATITOS AZULES CON CORDONES AMARILLOS pintados;
//            ELR.descalza(TIB, true) = pies descalzos color piel con dedos pintados (noche / mañana)
//   ELR.MOM = MAMA (sin cambios) · ELR.TUCK = PAPA (Grandpa Tuck, el zapatero) · ELR.GABLE = VECINOS[2] (Mr. Gable)
//   ELR.VECINOS_N = los otros 9 vecinos, en ropa de dormir (pijamas, camisones, batas) de colores apagados pero legibles
// CONVENCIONES (las mismas de siempre): las poses se llaman DESPUÉS de ponerP/enAire y de pose(); k.g = los pies; el personaje mira a +z local;
//   t opcional (por defecto el de pose()). Los puntos que devuelven son del MUNDO (THREE.Vector3). Los cambios de ropa (pijama, descalza)
//   son PERSISTENTES: ELR.vestirReset() vuelve a todos a su ropa de día (llamarlo al principio de setScene).
const EZ_PLAST = map => new THREE.MeshStandardMaterial({ map, roughness: .32 });

// ---------- caras nuevas
// «sleepy»: párpados muy caídos (queda una franja de ojo), ojeras, boquita entreabierta
CARAS_CAT.sleepy = g => { dosE(g, (x, s) => { g.save(); g.beginPath(); g.rect(x - ERX * 1.4, EY + ERY * .2, ERX * 2.8, ERY * 1.2); g.clip(); ojoSolido(g, x); g.restore();
  trazoC(g, [[x - ERX * 1.5, EY + ERY * .25 + s * 3], [x, EY + ERY * .08], [x + ERX * 1.5, EY + ERY * .25 - s * 3]], 12, { ini: .3, fin: .3 }); ojeras(g, x, s, 1) }); bocaO(g, 11, 13) };
// «dormido»: ojos cerrados relajados (arcos hacia abajo), boca chiquita entreabierta
CARAS_CAT.dormido = g => { dosE(g, x => ojoArco(g, x, false)); bocaO(g, 8, 9) };
// «llanto»: Mia llorando a gritos: ojos apretados, cejas de pena, ojeras, boca abierta de llanto con dientes arriba (lágrimas 3D: ELR.llorar)
CARAS_CAT.llanto = g => { dosE(g, (x, s) => { ojoApret(g, x, -s); ceja(g, x, s, "pena"); ojeras(g, x, s, 1) }); bocaSusto(g, 84, 70) };
// «tuck»: la cara de reposo de Grandpa Tuck: amable y cansado (párpados a media asta, ojeras, sonrisa chica)
CARAS_CAT.tuck = g => { dosE(g, (x, s) => { ojoMedio(g, x, s); ojeras(g, x, s, 1); trazoC(g, [[x - s * 24, EY - ERY - 18], [x + s * 2, EY - ERY - 26], [x + s * 26, EY - ERY - 20]], 10, { ini: .4, fin: .3 }) }); bocaU(g, .17, 18) };
// «calm»: Tuck nada sorprendido («ya lo sabía»): párpados bajos, cejas rectas y quietas, boca recta con la punta apenas arriba
CARAS_CAT.calm = g => { dosE(g, (x, s) => { ojoMedio(g, x, s); trazoC(g, [[x - 26, EY - ERY - 14], [x, EY - ERY - 16], [x + 26, EY - ERY - 14]], 10, { ini: .4, fin: .4 }) });
  trazoC(g, [[256 - 40, MY + 4], [256, MY + 6], [256 + 34, MY + 2], [256 + 48, MY - 8]], 13, { ini: .35, fin: .35 }) };
Object.assign(CARAS_CAT, { crying: CARAS_CAT.llanto, focused: CARAS_CAT.concentrado, asleep: CARAS_CAT.dormido, kindTired: CARAS_CAT.tuck });
["dormido", "asleep", "llanto", "crying"].forEach(f => SIN_PARPADEO.add(f));

// ---------- variantes de ropa (se cambian los materiales de los seis bloques; el pelo y lo demás no se tocan)
// k._ez = { pijama, descalzo, pieL, pieR } (pieL/pieR: null = sigue a descalzo; true/false = ese pie)
const EZ_PIE = skin => "#" + new THREE.Color(skin).lerp(new THREE.Color("#f0a890"), .3).getHexString();
function EZ_aplicar(k) { const o = k._vest, st = k._ez ||= {}; if (!o || !k._mz || !k._mz.torso) return;
  const M = k._ezMats ||= {}, pij = st.pijama && k.ezPijama ? k.ezPijama : null, B = pij ? { ...o, ...pij } : o, skin = k.skin, tag = pij ? "p" : "d";
  const t = B.torso; k._mz.torso.material = M["t" + tag] ||= boxMats(EZ_PLAST(torsoLadoC(t)), EZ_PLAST(torsoC(t)), EZ_PLAST(torsoC(t, true)));
  k._mz.brazos.forEach((m, i) => { m.material = M["b" + tag + i] ||= EZ_PLAST(brazoC({ skin, ...B.brazo, seed: (B.brazo.seed || 3) + i })) });
  k._mz.piernas.forEach((m, i) => { const lado = i ? "pieR" : "pieL", des = st[lado] ?? st.descalzo ?? false, key = "p" + tag + i + (des ? "d" : "z");
    if (!M[key]) { const po = { skin, ...B.pierna, seed: (B.pierna.seed || 5) + i }; if (des) Object.assign(po, { zapato: EZ_PIE(skin), cana: Math.max(po.cana ?? .13, .14), pies: 1, cordones: null, suela: null, gastado: null });
      const L = EZ_PLAST(piernaC(po)); M[key] = boxMats(L, EZ_PLAST(piernaC({ ...po, frente: 1 })), L) }
    m.material = M[key] }) }
// ELR.descalza(k, on = true, { pie = null }): pies descalzos (color piel, dedos pintados). pie = "L" | "R" para uno solo. Persistente.
function ELR_descalza(k, on = true, { pie = null } = {}) { const st = k._ez ||= {}; if (pie) st[pie === "R" ? "pieR" : "pieL"] = on; else { st.descalzo = on; st.pieL = st.pieR = null } EZ_aplicar(k); return k }
// ELR.pijama(k, on = true, { descalzo = true }): la ropa de dormir de k (Toby: pijama naranja; los vecinos ya están en ropa de dormir). Persistente.
function ELR_pijama(k, on = true, { descalzo = true } = {}) { const st = k._ez ||= {}; st.pijama = on; if (on) { st.descalzo = descalzo; st.pieL = st.pieR = null } else st.descalzo = false; EZ_aplicar(k); return k }
// ELR.vestirReset(): todos con la ropa y los zapatos de siempre (sin pijama, calzados), salvo los que tienen k.ezSiempre (p. ej. pies descalzos fijos)
function ELR_vestirReset() { ALL.forEach(k => { if (!k._ez) return; k._ez = { ...(k.ezSiempre || {}) }; EZ_aplicar(k) }) }

// ---------- TOBY: igual que siempre + el pijama naranja (camisa con cuello y botones crema, pantalón naranja, descalzo)
ME.ezPijama = { torso: { col: "#ff8a2c", cuello: "#fff1dc", botones: "#fff1dc" }, brazo: { col: "#ff8a2c", manga: .76, puno: "#fff1dc" }, pierna: { col: "#ff8a2c", largo: .8, zapato: "#ffffff" } };

// ---------- MIA: el mismo look, con piernas al aire y zapatitos azules con cordones amarillos y suela blanca
vestirC(TIB, { skin: "#f6dcc0", torso: { col: ELR_MIA_VEST, flor: ["#ffffff", "#f6c62a"] }, brazo: { col: ELR_MIA_VEST, manga: .3 },
  pierna: { col: ELR_MIA_VEST, falda: .44, largo: .44, ruedo: "#5fb6e6", zapato: "#2f6fe0", cana: .17, cordones: "#ffd83a", suela: "#f6f6f2" },
  pelo: ["coletasG", "#ffd83a"], peloExtra: h => { for (const s of [-1, 1]) monoCinta(h, "#2f9ee8", s * .45, .64, -.08, .95) }, escala: .74 });

// ---------- GRANDPA TUCK (PAPA): viejo zapatero. Camisa crema arremangada, delantal GRUESO de cuero marrón con bolsillo de herramientas,
// pantalón gris oscuro, botines marrones; barba y bigote blancos, anteojos redondos sobre la nariz, gorra plana gris. NADA rojo.
const EZ_M = { barba: new THREE.MeshStandardMaterial({ color: "#f3f1ea", map: T_TEJIDO, roughness: .6 }), canas: accMat("#eeede6"), canasO: accMat("#d6d5cd"), canasG: accMat("#bdbdbf"), canasGO: accMat("#a6a6a8"),
  marco: new THREE.MeshStandardMaterial({ color: "#8a6a30", roughness: .28, metalness: .7 }), cuero: new THREE.MeshStandardMaterial({ color: "#6e4224", roughness: .55 }), cueroO: new THREE.MeshStandardMaterial({ color: "#4e2c16", roughness: .6 }),
  madera: new THREE.MeshStandardMaterial({ color: "#b9874e", roughness: .5 }), acero: EL_ACERO, lapiz: new THREE.MeshStandardMaterial({ color: "#f0c43a", roughness: .4 }), grafito: new THREE.MeshStandardMaterial({ color: "#2a2a2c", roughness: .5 }) };
const EZ_T_TWEED = tex(256, 256, (g, w, h) => { const r = rng(4242); g.fillStyle = "#5e6168"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.fillStyle = ((x + y) / 8) % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.09)"; g.fillRect(x, y, 8, 4) }
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < .5 ? "rgba(0,0,0,.12)" : "rgba(255,255,255,.08)"; g.fillRect(r() * w, r() * h, 2, 1) } }, [2, 2]);
EZ_M.gorra = new THREE.MeshStandardMaterial({ map: EZ_T_TWEED, roughness: .8, flatShading: true }); EZ_M.gorraO = new THREE.MeshStandardMaterial({ color: "#3e4046", roughness: .7 });
// pelo de los costados y la nuca (pelado arriba), en una pieza por lado
function EZ_canas(k, m, md) { bloque(k.head, md, .8, .3, .14, 0, .44, -.36); for (const s of [-1, 1]) { bloque(k.head, m, .12, .3, .48, s * .4, .46, -.1); gema(k.head, m, .1, s * .42, .47, -.02, .7, 1.1, 1.5, 1) } }
function EZ_tuckCabeza(k) { const h = k.head, mb = EZ_M.barba;
  EZ_canas(k, EZ_M.canas, EZ_M.canasO);
  // barba blanca: mentón (debajo de la boca: arriba en y = .15, nunca tapa la boca) y patillas por la mandíbula que se juntan con las canas
  const b = part(RB(.66, .22, .15, .06), mb, 0, .04, .375, h, 0); b.userData.pelo = 1;
  const b2 = part(RB(.46, .08, .12, .035), mb, 0, -.08, .37, h, 0); b2.userData.pelo = 1;
  for (const s of [-1, 1]) { const p = part(RB(.12, .36, .38, .05), mb, s * .335, .2, .18, h, 0); p.userData.pelo = 1 }
  // bigote de morsa: dos lóbulos que caen a los costados de la boca (entre los ojos y la boca)
  for (const s of [-1, 1]) { const m1 = part(RB(.2, .07, .07, .03), mb, s * .1, .352, .372, h, 0); m1.rotation.z = s * -.2; m1.userData.pelo = 1; const m2 = part(RB(.07, .11, .06, .028), mb, s * .205, .3, .366, h, 0); m2.rotation.z = s * .15; m2.userData.pelo = 1 }
  // anteojos redondos de alambre, bajos sobre la nariz; patillas hasta las orejas
  for (const s of [-1, 1]) { part(new THREE.TorusGeometry(.085, .011, 8, 26), EZ_M.marco, s * .148, .435, .378, h, 0).userData.pelo = 1;
    part(new THREE.BoxGeometry(.14, .014, .014), EZ_M.marco, s * .3, .445, .378, h, 0).userData.pelo = 1; part(new THREE.BoxGeometry(.014, .014, .4), EZ_M.marco, s * .377, .445, .18, h, 0).userData.pelo = 1 }
  part(new THREE.BoxGeometry(.11, .014, .014), EZ_M.marco, 0, .45, .38, h, 0).userData.pelo = 1;
  // gorra plana (newsboy) gris: copa chata un poco más ancha que la cabeza, inclinada adelante, visera corta, botón arriba
  const G = new THREE.Group(); G.position.set(0, .71, -.01); G.rotation.x = .08; h.add(G); G.userData.pelo = 1;
  part(RB(.84, .17, .82, .08), EZ_M.gorra, 0, .015, 0, G, 0); const top = part(new THREE.SphereGeometry(.42, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), EZ_M.gorra, 0, .09, -.02, G, 0); top.scale.set(1, .2, .98);
  const vis = part(RB(.6, .04, .24, .02), EZ_M.gorraO, 0, -.05, .45, G, 0); vis.rotation.x = .2; part(new THREE.CylinderGeometry(.03, .035, .025, 10), EZ_M.gorraO, 0, .175, -.02, G, 0);
  G.traverse(m => m.userData.pelo = 1); k.ezGorra = G;
  // las herramientas en el bolsillo del delantal (adelante abajo): martillito, lezna y un lápiz, detrás de la tapa de cuero del bolsillo
  const F = k._forma, [tw, th, td] = F.torso, pl = F.pierna[1], yb = pl + th * (1 - 340 / 512), z0 = td / 2;
  const tapa = part(RB(.31, .1, .03, .012), EZ_M.cueroO, 0, yb - .03, z0 + .05, k.body, 0);
  const T = new THREE.Group(); T.userData.pelo = 1; T.position.set(0, yb, z0 + .017); k.body.add(T);
  part(new THREE.CylinderGeometry(.015, .015, .22, 8), EZ_M.madera, -.085, .05, 0, T, 0); part(RB(.13, .045, .03, .01), EZ_M.acero, -.085, .165, 0, T, 0);   // martillito: cabo y cabeza
  part(new THREE.CylinderGeometry(.019, .016, .1, 10), EZ_M.madera, .02, .08, 0, T, 0); part(new THREE.SphereGeometry(.02, 10, 8), EZ_M.madera, .02, .13, 0, T, 0); part(new THREE.CylinderGeometry(.004, .004, .1, 6), EZ_M.acero, .02, -.02, 0, T, 0);   // lezna
  const lp = part(new THREE.CylinderGeometry(.011, .011, .17, 6), EZ_M.lapiz, .1, .05, 0, T, 0); lp.rotation.z = -.12; part(new THREE.ConeGeometry(.011, .03, 6), EZ_M.grafito, .111, .148, 0, T, 0).rotation.z = -.12;
  k.ezBolsillo = T; return k }
vestirC(PAPA, { skin: "#efcfb0", torso: { col: "#eee4cc", cuello: "#f8f2e2", delantal: ["#7a4826", "#4e2c16", "cuero"] }, brazo: { col: "#eee4cc", manga: .52, puno: "#dcd0b4", punoH: 30 },
  pierna: { col: "#55545a", zapato: "#5a3620", cana: .15, delantalP: "#7a4826" }, extra: k => EZ_tuckCabeza(k), escala: .97, encorvado: .12 });
PAPA.caraBase = "tuck"; PAPA.elrGorra = null;

// ---------- MR. GABLE (VECINOS[2]): viejo pelado con canas grises a los costados, barba de días gris (pintada), cárdigan verde gastado
// con botones y un remiendo en el codo, camisa clara abajo. ELR.descalza(GABLE, true) = descalzo (el final).
const EZ_T_BARBITA = tex(512, 384, (g, w, h) => { const r = rng(5151); const dentro = (x, y) => (y > 296 && Math.hypot((x - 256) / 250, (y - 296) / 150) < 1.15) || (y > 248 && Math.abs(x - 256) < 92) || (y > 150 && (x < 66 || x > 446));
  for (let i = 0; i < 9000; i++) { const x = r() * w, y = r() * h; if (!dentro(x, y)) continue; g.fillStyle = r() < .7 ? "rgba(92,92,98,.55)" : "rgba(140,140,146,.5)"; g.fillRect(x, y, 2 + r() * 2, 2 + r() * 2) }
  g.globalCompositeOperation = "destination-over"; g.fillStyle = "rgba(150,150,156,.14)"; for (let y = 150; y < h; y += 4) for (let x = 0; x < w; x += 4) if (dentro(x, y)) g.fillRect(x, y, 4, 4);
  g.globalCompositeOperation = "source-over"; g.strokeStyle = "rgba(140,96,76,.42)"; g.lineCap = "round"; g.lineWidth = 5;   // arrugas: la frente y patas de gallo
  for (const [y, a] of [[34, 150], [56, 170], [78, 130]]) { g.beginPath(); g.moveTo(256 - a, y + 8); g.quadraticCurveTo(256, y - 8, 256 + a, y + 8); g.stroke() }
  g.lineWidth = 4; for (const s of [-1, 1]) for (const d of [-14, 0, 14]) { g.beginPath(); g.moveTo(256 + s * 168, 158 + d * .6); g.lineTo(256 + s * 196, 158 + d * 1.4); g.stroke() } });
function EZ_gableCabeza(k) { EZ_canas(k, EZ_M.canasG, EZ_M.canasGO); const F = k._forma, [cw, ch, cd] = F.cabeza;
  const m = new THREE.MeshStandardMaterial({ map: EZ_T_BARBITA, transparent: true, roughness: .7, depthWrite: false }), p = part(new THREE.PlaneGeometry(cw, ch * .84), m, 0, .07 + ch / 2, cd / 2 + .0008, k.head, 0); p.castShadow = false; p.userData.pelo = 1; p.renderOrder = 1; k.decal.renderOrder = 2;
  return k }
const GABLE = VECINOS[2];
vestirC(GABLE, { skin: "#ecccaa", torso: { col: "#8ea486", cuello: "#efe9da", botones: "#e6dec6" }, brazo: { col: "#8ea486", manga: .88, puno: "#7b9274", remiendo: "#6f8468" },
  pierna: { col: "#625e5a", zapato: "#3e3632", gastado: 1 }, extra: k => EZ_gableCabeza(k), escala: .95, encorvado: .16 });
GABLE.caraBase = null;

// ---------- LOS VECINOS DE NOCHE: pijamas, camisones y batas de colores apagados pero legibles (ninguno repite, nada terroso, nada rojo)
const VN = VECINOS;
vestirC(VN[0], { skin: PIEL.clara, torso: { col: "#6f88aa", cuello: "#e9eef4", botones: "#e9eef4" }, brazo: { col: "#6f88aa", manga: .9, puno: "#e9eef4" }, pierna: { col: "#6f88aa", zapato: "#4c5262" }, pelo: ["corto", PELO_COL.negro] });   // pijama azul pizarra
vestirC(VN[1], { skin: PIEL.trigueña, torso: { col: "#a99dc6", cuello: "#f2eff7" }, brazo: { col: "#a99dc6", manga: .86 }, pierna: { col: "#a99dc6", falda: .93, ruedo: "#f2eff7", zapato: "#cdbfe0" }, pelo: ["coleta", PELO_COL.castano] });   // camisón lila
vestirC(VN[3], { skin: PIEL.clara, torso: { col: "#c99ea6", cuello: "#f4e8ea", faja: ["#a87c86"] }, brazo: { col: "#c99ea6", manga: .9, puno: "#ead8dc" }, pierna: { col: "#c99ea6", falda: .9, zapato: "#7c5c64" }, pelo: ["melena", PELO_COL.rubio] });   // bata rosa viejo
vestirC(VN[4], { skin: PIEL.oscura, torso: { col: "#a3b2aa" }, brazo: { col: "#a3b2aa", manga: .42 }, pierna: { col: "#56657c", zapato: "#3a3e4a" }, pelo: ["jopo", PELO_COL.negro] });   // remera gris salvia y pantalón de pijama
vestirC(VN[5], { skin: PIEL.morena, torso: { col: "#8f90c6", cuello: "#ecebf6", faja: ["#7072a8"] }, brazo: { col: "#8f90c6", manga: .9, puno: "#ecebf6" }, pierna: { col: "#8f90c6", falda: .9, zapato: "#4a4a66" }, pelo: ["rulos", PELO_COL.negro] });   // bata lavanda azulada
vestirC(VN[6], { skin: PIEL.clara, torso: { col: "#8db2d6", cuello: "#ffffff", botones: "#ffffff" }, brazo: { col: "#8db2d6", manga: .76, puno: "#ffffff" }, pierna: { col: "#8db2d6", largo: .8, zapato: "#ffffff" }, pelo: ["corto", PELO_COL.castano], escala: .72 });   // chico: pijama celeste, descalzo
vestirC(VN[7], { skin: PIEL.durazno, torso: { col: "#e8d790", cuello: "#fffaf0" }, brazo: { col: "#e8d790", manga: .4 }, pierna: { col: "#e8d790", falda: .82, largo: .82, ruedo: "#fffaf0", zapato: "#ffffff" }, pelo: ["coletas", PELO_COL.castano], peloExtra: h => monoCinta(h, "#a7a0c6", .3, .72, -.2, .8), escala: .7 });   // chica: camisón amarillo pálido, descalza
vestirC(VN[8], { skin: PIEL.durazno, torso: { col: "#56627e", cuello: "#e2e6ee", faja: ["#3f4a64"] }, brazo: { col: "#56627e", manga: .9, puno: "#e2e6ee" }, pierna: { col: "#3f4450", zapato: "#2a2c34" }, pelo: ["corto", PELO_COL.negro], bigote: PELO_COL.negro, escala: 1.06 });   // el panadero: bata azul marino
vestirC(VN[9], { skin: PIEL.clara, torso: { col: "#9ca8bb", chal: ["#c9c5d6", "#efeef2"] }, brazo: { col: "#9ca8bb", manga: .9, puno: "#c9c5d6" }, pierna: { col: "#9ca8bb", falda: .94, zapato: "#6a6e7c" }, pelo: ["rodete", PELO_COL.gris], encorvado: .14, escala: .9 });   // vieja: camisón y chal
VN[9].caraBase = "kindSad";
[VN[6], VN[7]].forEach(k => { k.ezSiempre = { descalzo: true }; ELR_descalza(k, true) });   // los chicos duermen con los zapatos bajo la almohada: descalzos
ALL.forEach(k => { if (k._vest) { k._ez ||= {}; EZ_aplicar(k) } setFace(k, "neutral") });

// ---------- helpers de brazos rígidos (sin codos): la punta del bloque llega exacto a un punto
const EZ_brazo = (k, m) => m === "R" ? k.armR : k.armL;
const EZ_largo = k => ((k._forma ? k._forma.brazo[1] : 1.04) - .08) * k.body.scale.y * k.g.scale.y;
function EZ_ejes(k) { k.g.updateMatrixWorld(true); const q = k.g.getWorldQuaternion(new THREE.Quaternion()); return { der: new THREE.Vector3(1, 0, 0).applyQuaternion(q), fr: new THREE.Vector3(0, 0, 1).applyQuaternion(q), up: new THREE.Vector3(0, 1, 0) } }
function EZ_hombro(k, m) { k.g.updateMatrixWorld(true); return EZ_brazo(k, m).getWorldPosition(new THREE.Vector3()) }
const EZ_pies = k => k.g.getWorldPosition(new THREE.Vector3());
// la punta REAL del bloque del brazo (la mano), en el mundo
function EZ_punta(k, m = "R") { k.g.updateMatrixWorld(true); return EZ_brazo(k, m).localToWorld(new THREE.Vector3(0, .08 - (k._forma ? k._forma.brazo[1] : 1.04), 0)) }
// apunta el brazo en la dirección dir (mundo); devuelve la punta
function EZ_dirigir(k, m, dir) { const S = EZ_hombro(k, m), P = S.clone().addScaledVector(dir.clone().normalize(), EZ_largo(k)); apuntar(k, EZ_brazo(k, m), P); return P }
// la mano a la altura y (mundo), corrida `lado` (m, + = hacia k.der) del hombro, lo más adelante que llega (extra = largo de una herramienta)
function EZ_alcanzar(k, m, y, lado = 0, { extra = 0, apunta = true } = {}) { const S = EZ_hombro(k, m), E = EZ_ejes(k), L = EZ_largo(k) + extra, dy = y - S.y, r = Math.sqrt(Math.max(0, L * L - dy * dy - lado * lado));
  const P = S.clone().addScaledVector(E.der, lado).addScaledVector(E.fr, r); P.y = S.y + Math.max(-L, Math.min(L, dy)); if (apunta) EZ_dirigir(k, m, P.clone().sub(S)); return P }
// la mano sobre un plano vertical a `d` m adelante de los pies, a la altura y: busca el corrimiento hacia adentro (centro) que deja la punta justo ahí
function EZ_enPlano(k, m, d, y, { extra = 0, apunta = true, afuera = false } = {}) { const S = EZ_hombro(k, m), E = EZ_ejes(k), G = EZ_pies(k), L = EZ_largo(k) + extra, dy = y - S.y, dz = d - S.clone().sub(G).dot(E.fr),
    q = L * L - dy * dy - dz * dz, lat = Math.sqrt(Math.max(0, q)) * ((m === "R") !== afuera ? -1 : 1);
  const P = S.clone().addScaledVector(E.der, lat).addScaledVector(E.fr, dz); P.y = S.y + dy; if (apunta) EZ_dirigir(k, m, P.clone().sub(S)); return P }
// la orientación de la mano en el mundo (para pegarle utilería de otra parte: el martillo, la soga)
function ELR_manoQ(k, m = "R") { k.g.updateMatrixWorld(true); return (m === "R" ? k.handR : k.handL).getWorldQuaternion(new THREE.Quaternion()) }

// ---------- utilería propia de estas poses (escondida en cada cuadro; la muestran las poses)
const EZ_AGUJA = PROP((() => { const G = new THREE.Group(); const a = part(new THREE.CylinderGeometry(.011, .004, .3, 8), EL_ACERO, 0, -.15, 0, G, 0); a.castShadow = false;
  const o = part(new THREE.TorusGeometry(.016, .005, 6, 14), EL_ACERO, 0, .012, 0, G, 0); o.rotation.y = Math.PI / 2; return G })());   // aguja grande de zapatero: el ojo en el origen, la punta a −y
const EZ_HILO = PROP(cilindroEl(.009, new THREE.MeshStandardMaterial({ color: "#e8d08a", roughness: .5 })));   // hilo encerado
const EZ_T_CUERO = tex(256, 256, (g, w, h) => { const r = rng(7171); g.fillStyle = "#8a5430"; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? "rgba(40,20,8,.12)" : "rgba(255,220,170,.07)"; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 26, 3 + r() * 12, r() * 3, 0, 7); g.fill() }
  g.strokeStyle = "rgba(255,230,190,.55)"; g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeRect(18, 18, w - 36, h - 36); g.setLineDash([]) });
const EZ_M_CUERO = new THREE.MeshStandardMaterial({ map: EZ_T_CUERO, roughness: .6, side: THREE.DoubleSide });
const EZ_CUERO = PROP((() => { const G = new THREE.Group(), geo = new THREE.BoxGeometry(.34, .022, .26, 6, 1, 4), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .03 * Math.sin(p.getX(i) * 7) * Math.cos(p.getZ(i) * 5)); geo.computeVertexNormals(); part(geo, EZ_M_CUERO, 0, 0, 0, G, 0); return G })());   // un pedazo de cuero (capellada)
const EZ_CUCHILLO = PROP((() => { const G = new THREE.Group(); part(new THREE.CylinderGeometry(.024, .02, .12, 10), EZ_M.madera, 0, -.04, 0, G, 0);
  const sh = new THREE.Shape(); sh.absarc(0, 0, .085, Math.PI * 1.05, Math.PI * 1.95, false); sh.lineTo(.03, -.012); sh.lineTo(-.03, -.012); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .008, bevelEnabled: false }); geo.translate(0, -.03, -.004); const b = part(geo, EL_ACERO, 0, -.1, 0, G, 0); b.castShadow = false; return G })());   // cuchilla de media luna: el filo ≈ .2 más allá del puño
const EZ_LARGO_CUCHILLO = .16;

// ---------- LOS ZAPATITOS DE MIA en 3D (los del porche, los que levanta la mano, los que caen a sus pies): azules, suela blanca, cordones amarillos con moño.
// Origen = abajo al centro de la suela; la punta hacia +z. Miden lo mismo que el pie de bloque de Mia (≈ .32 × .44).
const EZ_MZ = { azul: new THREE.MeshStandardMaterial({ color: "#2f6fe0", roughness: .3 }), suela: new THREE.MeshStandardMaterial({ color: "#f6f6f2", roughness: .5 }), cordon: new THREE.MeshStandardMaterial({ color: "#ffd83a", roughness: .4 }), dentro: new THREE.MeshStandardMaterial({ color: "#1c2c58", roughness: .8 }) };
function EZ_nuevoZapatoMia() { const G = new THREE.Group();
  part(RB(.32, .04, .46, .02), EZ_MZ.suela, 0, .02, 0, G, 0);   // suela blanca
  part(RB(.29, .11, .27, .05), EZ_MZ.azul, 0, .095, .085, G, 0);   // puntera (baja y redonda)
  const em = part(RB(.29, .1, .16, .03), EZ_MZ.azul, 0, .12, -.03, G, 0); em.rotation.x = -.35;   // empeine que sube
  part(RB(.3, .17, .17, .05), EZ_MZ.azul, 0, .125, -.14, G, 0);   // talón
  part(RB(.19, .02, .11, .01), EZ_MZ.dentro, 0, .205, -.13, G, 0);   // la boca del zapato (chica, atrás)
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const c = part(new THREE.BoxGeometry(.14, .012, .016), EZ_MZ.cordon, 0, .165 - i * .022, -.055 + i * .042, G, 0); c.rotation.set(-.35, s * .5, 0) }
  for (const s of [-1, 1]) { const l = part(new THREE.TorusGeometry(.026, .008, 6, 14), EZ_MZ.cordon, s * .03, .19, -.075, G, 0); l.rotation.set(Math.PI / 2 - .3, 0, s * .7); l.scale.set(1, .55, 1);
    const p = part(new THREE.BoxGeometry(.012, .06, .012), EZ_MZ.cordon, s * .02, .165, -.06, G, 0); p.rotation.set(.5, 0, s * .5) }
  part(new THREE.SphereGeometry(.014, 8, 6), EZ_MZ.cordon, 0, .19, -.075, G, 0); G.traverse(m => { if (m.isMesh) m.castShadow = true }); return G }
const EZ_ZAP = [PROP(EZ_nuevoZapatoMia()), PROP(EZ_nuevoZapatoMia())];
// ELR.zapatoMia(i, pos, ry = 0, { rx, rz }): pone el zapatito i (0 | 1) en el mundo con la suela en pos. Devuelve el Object3D (ELR.ZAPATOS_MIA[i]).
function ELR_zapatoMia(i, pos, ry = 0, { rx = 0, rz = 0 } = {}) { return enMundo(EZ_ZAP[i], pos, ry, rx, rz) }

// ================= POSES DE ESTA HISTORIA =================
// martillar(k, t, { periodo = .62, d = .75·s, alto = null }): mamá clava tablas en la escalera. La izquierda sostiene el clavo contra la tabla, la derecha
//   levanta y baja el martillo (sube lento, baja rápido). Las tablas = plano vertical a `d` m adelante de los pies; alto = altura del golpe (m sobre los pies).
//   El martillo lo pone otra parte: pegarlo a k.handR (o a ELR.mano(k, "R") con ELR.manoQ(k, "R")), con el cabo siguiendo el brazo (−y local de la mano).
//   Devuelve { mano, golpe, manoL, u } — golpe = dónde pega la cabeza de un martillo de .32·s; u = 1 en el instante del golpe.
function ELR_martillar(k, t, { periodo = .62, d = null, alto = null, largo = .32 } = {}) { t = _elrT(k, t); quieto(k, t); const s = _sc(k), E = EZ_ejes(k), G = EZ_pies(k);
  cadera(k, (k.encorvado || 0) + .08); k.head.rotation.x = .2; const D = d ?? .75 * s, lh = largo * s;
  const SR = EZ_hombro(k, "R"), Yh = alto != null ? G.y + alto : SR.y - .42 * s;
  const PL = EZ_enPlano(k, "L", D, Yh - .12 * s), H = EZ_enPlano(k, "R", D, Yh, { extra: lh, apunta: false });
  const c = ((t / periodo) % 1 + 1) % 1, e = c < .62 ? 1 - _suave(c / .62) : c < .74 ? _suave((c - .62) / .12) : 1 - .06 * Math.sin((c - .74) / .26 * Math.PI);
  const dUp = E.up.clone().multiplyScalar(.95).addScaledVector(E.fr, .12).addScaledVector(E.der, .22).normalize(), dHit = H.clone().sub(SR).normalize(), dir = dUp.clone().lerp(dHit, e).normalize();
  const P = EZ_dirigir(k, "R", dir); k.head.rotation.y = -.12; parpadeo(k, t);
  return { mano: P, golpe: SR.clone().addScaledVector(dir, EZ_largo(k) + lh), manoL: PL, u: e } }
// cortarCuero(k, t, { alto = 1.15·s, vel = 1 }): Tuck en el banco: inclinado, la izquierda aplasta el cuero sobre el banco, la derecha pasa la cuchilla de
//   media luna de costado (cuchillo = false: sin cuchilla). El banco: tapa a `alto` m sobre los pies, el borde de adelante a ≥ .45·s (devuelve banco).
//   Devuelve { manoL, manoR, filo, banco: { alto, borde, hasta } } (borde/hasta = distancia adelante de los pies, m).
function ELR_cortarCuero(k, t, { alto = null, vel = 1, cuchillo = true } = {}) { t = _elrT(k, t); quieto(k, t); const s = _sc(k), E = EZ_ejes(k), G = EZ_pies(k), A = alto ?? 1.15 * s;
  cadera(k, .34); k.head.rotation.x = .22; const y = G.y + A, c = .5 - .5 * Math.cos(t * vel * Math.PI * 2 / 1.3);
  const PL = EZ_alcanzar(k, "L", y + .02 * s, .36 * s), lk = cuchillo ? EZ_LARGO_CUCHILLO * s : 0, F = EZ_alcanzar(k, "R", y + .01 * s, -(.2 + .32 * c) * s, { extra: lk });
  k.body.rotation.z += .03 * (c - .5); let filo = F;
  if (cuchillo) { const C = enMano(EZ_CUCHILLO, k, "R", { off: [0, -.06, 0] }); k.g.updateMatrixWorld(true); filo = C.localToWorld(new THREE.Vector3(0, -.2, 0)) }
  parpadeo(k, t); const fz = p => p.clone().sub(G).dot(E.fr);
  return { manoL: PL, manoR: EZ_punta(k, "R"), filo, banco: { alto: A, borde: .45 * s, hasta: Math.max(fz(PL), fz(F)) + .3 * s } } }
// explicar(k, t, { mano = "R" }): habla con una mano arriba (la palma hacia adelante, se mueve con lo que dice); la otra cuelga. Devuelve la mano.
function ELR_explicar(k, t, { mano = "R", fuerza = 1 } = {}) { t = _elrT(k, t); quieto(k, t); const a = mano === "R" ? k.armR : k.armL, b = mano === "R" ? k.armL : k.armR, sg = mano === "R" ? 1 : -1, w = Math.sin(t * 2.6), w2 = Math.sin(t * 1.3 + 1);
  a.rotation.set(-1.55 - .22 * fuerza + .12 * w, sg * .1 * w2, sg * (.2 + .05 * w2)); b.rotation.set(-.15, 0, -sg * (AB(k) * .7));
  k.head.rotation.z = .06 * w2; k.head.rotation.x += .04 * Math.max(0, w); k.head.rotation.y = -sg * .08; parpadeo(k, t); return EZ_punta(k, mano) }
// arrastrar(k, t, { vel = .55, esfuerzo = 1 }): tira de algo pesado que va ATRÁS (la soga en las dos manos): muy inclinado adelante, los dos brazos
//   estirados hacia atrás, pasos cortos y pesados. La escena mueve k.g hacia adelante. Devuelve el punto entre las dos manos (donde ata la soga).
function ELR_arrastrar(k, t, { vel = .55, esfuerzo = 1 } = {}) { t = _elrT(k, t); andar(k, t, { vel }); const f = t * vel / .5 * Math.PI * 2 + _fase(k), sw = Math.sin(f), s = _sc(k), lean = .42 * esfuerzo;
  k.body.rotation.z *= .5; cadera(k, lean); k.body.position.y -= .025 * Math.abs(sw) * s;
  k.armL.rotation.set(1.1 + .05 * sw, 0, .2); k.armR.rotation.set(1.1 - .05 * sw, 0, -.2); k.head.rotation.x = -lean * .85; parpadeo(k, t);
  return EZ_punta(k, "L").lerp(EZ_punta(k, "R"), .5) }
// golpearPuerta(k, t, { alto = .12, periodo = 2 }): golpea una puerta con el puño (3 golpes y una pausa). La puerta = plano a `puerta` m adelante de los pies
//   (lo devuelve; alto = cuánto más arriba del hombro pega el puño, en m × escala). Devuelve { puno, puerta, toca }.
function ELR_golpearPuerta(k, t, { alto = .12, periodo = 2 } = {}) { t = _elrT(k, t); quieto(k, t); const s = _sc(k), E = EZ_ejes(k), G = EZ_pies(k);
  cadera(k, (k.encorvado || 0) + .04); k.head.rotation.x = -(k.encorvado || 0) * .6 - .04;
  const S = EZ_hombro(k, "R"), L = EZ_largo(k), hy = alto * s, lat = -.12 * s, r = Math.sqrt(Math.max(0, L * L - hy * hy - lat * lat)), Pc = S.clone().addScaledVector(E.der, lat).addScaledVector(E.fr, r); Pc.y += hy;
  const D = Pc.clone().sub(G).dot(E.fr), c = ((t % periodo) + periodo) % periodo, n = c / .3, lejos = c < .9 ? .5 - .5 * Math.cos(n * Math.PI * 2) : .7, dc = Pc.clone().sub(S).normalize();
  const dir = dc.clone().applyAxisAngle(E.der, -.42 * lejos); EZ_dirigir(k, "R", dir); k.armL.rotation.set(.05, 0, -AB(k) * .6); parpadeo(k, t);
  return { puno: EZ_punta(k, "R"), puerta: D, toca: lejos < .04 } }
// coser(k, t, { alto = .62·s, punto = null, cuero = true, vel = 1 }): SENTADO (asiento a `alto` m), cose con la aguja grande y el hilo encerado:
//   la izquierda sostiene la pieza sobre las rodillas, la derecha mete la aguja y tira del hilo para arriba y afuera en lazos largos.
//   punto = Vector3 del mundo donde entra la aguja (p. ej. el zapato gigante): la izquierda se apoya al lado y no hay pedazo de cuero.
//   Devuelve { aguja (punta), punto, manoL, manoR }.
function ELR_coserZ(k, t, { alto = null, punto = null, cuero = true, vel = 1 } = {}) { t = _elrT(k, t); ELR_sentado(k, t, { alto, manos: "libre", inclina: .16 }); const s = _sc(k), E = EZ_ejes(k);
  k.head.rotation.x = .34; const SL = EZ_hombro(k, "L"), SR = EZ_hombro(k, "R");
  let W = punto ? (punto.isVector3 ? punto.clone() : new THREE.Vector3(...punto)) : SL.clone().lerp(SR, .5).addScaledVector(E.fr, .6 * s).add(new THREE.Vector3(0, -.55 * s, 0));
  const PL = EZ_dirigir(k, "L", W.clone().addScaledVector(E.der, -.1 * s).sub(SL)); if (!punto) W = PL.clone().addScaledVector(E.der, .13 * s).add(new THREE.Vector3(0, .03 * s, 0));
  const c = ((t * vel * .75) % 1 + 1) % 1, tira = c < .22 ? 0 : c < .7 ? _suave((c - .22) / .48) : 1 - _suave((c - .7) / .3), arco = Math.sin(tira * Math.PI);
  const cerca = W.clone().addScaledVector(E.der, .2 * s).addScaledVector(E.fr, -.06 * s).add(new THREE.Vector3(0, .18 * s, 0)), lejos = SR.clone().addScaledVector(E.der, .28 * s).addScaledVector(E.fr, .42 * s).add(new THREE.Vector3(0, .12 * s, 0));
  const T = cerca.clone().lerp(lejos, tira).add(new THREE.Vector3(0, .12 * s * arco, 0)); const PR = EZ_dirigir(k, "R", T.clone().sub(SR));
  if (!punto && cuero) { enMundo(EZ_CUERO, W.clone().add(new THREE.Vector3(0, -.03 * s, 0)), k.g.rotation.y + .25, .12); EZ_CUERO.scale.setScalar(s / .9) }
  // la aguja: sale de la mano hacia la pieza (al meterla) y queda en la mano al tirar
  const Ag = enMundo(EZ_AGUJA, PR, 0); Ag.scale.setScalar(s / .9); const dA = W.clone().sub(PR).normalize().lerp(T.clone().sub(SR).normalize(), tira).normalize(); Ag.quaternion.setFromUnitVectors(_ABAJO, dA);
  const ojo = PR.clone(), puntaA = PR.clone().addScaledVector(dA, .3 * s / .9); estirarEl(EZ_HILO, ojo, W); parpadeo(k, t);
  return { aguja: puntaA, punto: W, manoL: PL, manoR: PR } }
// mirarVentana(k, t, { alto = 1.3·s, arriba = .2 }): las dos manos apoyadas en el alféizar (a `alto` m sobre los pies), mirando afuera (y un poco arriba).
//   Devuelve { manos: [L, R], alfeizar: { alto, fondo } } — fondo = cuánto adelante de los pies quedan las manos (el borde del alféizar va ≈ .1·s antes).
function ELR_mirarVentana(k, t, { alto = null, arriba = .2 } = {}) { t = _elrT(k, t); quieto(k, t); const s = _sc(k), E = EZ_ejes(k), G = EZ_pies(k), A = alto ?? 1.3 * s;
  cadera(k, .1); const PL = EZ_alcanzar(k, "L", G.y + A, .3 * s), PR = EZ_alcanzar(k, "R", G.y + A, -.3 * s);
  k.head.rotation.x = -arriba + .02 * Math.sin(t * 1.7); k.head.rotation.y = .06 * Math.sin(t * .7); parpadeo(k, t);
  return { manos: [PL, PR], alfeizar: { alto: A, fondo: (PL.clone().sub(G).dot(E.fr) + PR.clone().sub(G).dot(E.fr)) / 2 } } }
// dormido(k, t, { cara = true }): acostado boca arriba (para el plano de la almohada), ojos cerrados («dormido»). k.g = el colchón debajo de la cadera;
//   la cabeza va hacia −z local (los pies a +z). La espalda alta y la cabeza suben un poco (sobre la almohada). Devuelve { almohada, cabeza, cara }:
//   almohada = el punto más bajo de la nuca (la almohada tiene que llegar hasta ahí), cabeza = centro de la cabeza, cara = la boca.
function ELR_dormido(k, t, { cara = true, b = .16 } = {}) { t = _elrT(k, t); quieto(k, t); const s = _sc(k), H = HC(k), td = k._forma.torso[2];
  cuerpoQ(k, _q3.setFromAxisAngle(_ax.set(1, 0, 0), -Math.PI / 2 + b), [0, H, 0], [0, td / 2 * s, 0]); k.body.position.y += .004 * s * Math.sin(t * 1.6);
  k.legL.rotation.set(-b, 0, -.02); k.legR.rotation.set(-b, 0, .02); k.armL.rotation.set(0, 0, -.04); k.armR.rotation.set(0, 0, .04); k.head.rotation.set(.16, 0, 0);
  if (cara) setFace(k, "dormido"); k.g.updateMatrixWorld(true); const cd = k._forma.cabeza[2];
  return { almohada: k.head.localToWorld(new THREE.Vector3(0, .1, -cd / 2)), cabeza: headW(k), cara: bocaW(k) } }
// correr(k, t, { fuerte = .55 }): la corrida (ciclo de .5 s, torso adelante, brazos que bombean). La escena mueve k.g ≈ 5,5 m/s × escala.
const ELR_correr = (k, t, { fuerte = .55 } = {}) => { t = _elrT(k, t); correrV(k, t, { fuerte }); return k };
// llorar(k, t, { manos = "abajo" | "cara", cara = "llanto", lagrimas = true }): llora a los gritos: hombros que se sacuden con cada sollozo, cabeza un poco
//   arriba, puños apretados a los costados ("cara": las dos manos a los ojos, tapa la cara: solo para planos de lejos). Lágrimas 3D.
function ELR_llorar(k, t, { manos = "abajo", cara = "llanto", lagrimas: lg = true } = {}) { t = _elrT(k, t); quieto(k, t); const s = _sc(k), j = Math.sin(t * 17 + (k.idx || 0)) * .6 + Math.sin(t * 6.1) * .4, sob = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 / .9)), 2);
  cadera(k, .05 + .06 * sob); k.head.rotation.x = -.14 + .05 * sob + .02 * j; k.body.position.y += .012 * s * sob; k.body.rotation.z += .012 * j;
  k.armL.position.y = k._p0.armY + .03 * sob + .012 * j; k.armR.position.y = k._p0.armY + .03 * sob - .012 * j;
  if (manos === "cara") { const E = EZ_ejes(k), oj = ojosW(k); ["L", "R"].forEach((m, i) => { const S = EZ_hombro(k, m), B = oj[i].clone().addScaledVector(E.fr, .1 * s), dB = B.clone().sub(S), L = EZ_largo(k), bb = dB.dot(E.fr), cc = dB.lengthSq() - L * L, u = cc < 0 ? -bb + Math.sqrt(bb * bb - cc) : 0; EZ_dirigir(k, m, dB.addScaledVector(E.fr, u)) }) }
  else { k.armL.rotation.set(.08, 0, -.1 - .02 * j); k.armR.rotation.set(.08, 0, .1 - .02 * j) }
  if (cara) setFace(k, cara); if (lg) lagrimas(k, t); return k }
// patear(k, u, t, { pie = "R" }): Mia patea los zapatos: u 0 → .35 lleva la pierna atrás, .35 → .5 patada adelante y arriba, .5 → .6 arriba, .6 → 1 vuelve.
//   Desde u = .5 ESE pie queda descalzo (antes, calzado): el zapato sale volando desde `pie` (devuelto) en la dirección `dir`; la escena lo tira con ELR.zapatoMia.
//   Devuelve { pie, dir, suelta }.
function ELR_patear(k, u = .5, t, { pie = "R" } = {}) { t = _elrT(k, t); quieto(k, t); const s = _sc(k), E = EZ_ejes(k), leg = pie === "R" ? k.legR : k.legL, sg = pie === "R" ? 1 : -1;
  const a = u < .35 ? .45 * _suave(u / .35) : u < .5 ? lerp(.45, -1.3, _suave((u - .35) / .15)) : u < .6 ? -1.3 : lerp(-1.3, 0, _suave((u - .6) / .4)), pat = Math.sin(Math.PI * cl((u - .25) / .65));
  leg.rotation.x = a; cadera(k, -.14 * pat); k.armL.rotation.z = -AB(k) - .45 * pat; k.armR.rotation.z = AB(k) + .45 * pat; k.head.rotation.x = .12 * pat;
  const st = k._ez ||= {}, des = u >= .5, key = pie === "R" ? "pieR" : "pieL"; if (st[key] !== des) { st[key] = des; EZ_aplicar(k) }
  k.g.updateMatrixWorld(true); const F = k._forma, P = leg.localToWorld(new THREE.Vector3(0, .01 - F.pierna[1] + .1, F.pierna[2] / 2)), D = leg.localToWorld(new THREE.Vector3(0, -1, .6)).sub(leg.localToWorld(new THREE.Vector3(0, 0, 0))).normalize(); parpadeo(k, t);
  return { pie: P, dir: D, suelta: des } }

Object.assign(ELR, { TUCK: PAPA, GABLE, VECINOS_N: [0, 1, 3, 4, 5, 6, 7, 8, 9].map(i => VECINOS[i]), ZAPATOS_MIA: EZ_ZAP,
  descalza: ELR_descalza, descalzo: ELR_descalza, pijama: ELR_pijama, vestirReset: ELR_vestirReset, manoQ: ELR_manoQ, zapatoMia: ELR_zapatoMia,
  martillar: ELR_martillar, cortarCuero: ELR_cortarCuero, explicar: ELR_explicar, arrastrar: ELR_arrastrar, golpearPuerta: ELR_golpearPuerta,
  coser: ELR_coserZ, mirarVentana: ELR_mirarVentana, dormido: ELR_dormido, correr: ELR_correr, llorar: ELR_llorar, patear: ELR_patear });
Object.assign(ELENCO_N, { TUCK: PAPA, GABLE });

// ================= HOJA DE PRUEBA (QUERY «probaElenco»): t = número de lámina, en la calle de noche con luz cálida =================
const EZ_TM = { mad: new THREE.MeshStandardMaterial({ color: "#8a5e3a", roughness: .6 }), madC: new THREE.MeshStandardMaterial({ color: "#b48a5a", roughness: .6 }), tela: new THREE.MeshStandardMaterial({ color: "#e9e2d2", roughness: .8 }),
  manta: new THREE.MeshStandardMaterial({ color: "#5d7bb0", roughness: .85 }), muro: new THREE.MeshStandardMaterial({ color: "#c9b79a", roughness: .8 }), soga: new THREE.MeshStandardMaterial({ map: EL_T_SOGA, roughness: .85 }) };
const EZ_TP = (() => { const P = {};
  P.banco = PROP((() => { const G = new THREE.Group(); part(RB(1.9, .08, .85, .02), EZ_TM.madC, 0, -.04, .425, G, 0); for (const x of [-.85, .85]) for (const z of [.08, .77]) part(new THREE.BoxGeometry(.08, 1, .08), EZ_TM.mad, x, -.5, z, G, 0); return G })());   // tapa en y = 0, borde en z = 0
  P.taburete = PROP((() => { const G = new THREE.Group(); part(RB(.62, .06, .6, .02), EZ_TM.madC, 0, -.03, 0, G, 0); for (const x of [-.24, .24]) for (const z of [-.24, .24]) part(new THREE.BoxGeometry(.06, 1, .06), EZ_TM.mad, x, -.5, z, G, 0); return G })());   // asiento en y = 0
  P.cama = PROP((() => { const G = new THREE.Group(); part(RB(1.5, .35, 3.0, .08), EZ_TM.tela, 0, -.175, 0, G, 0); part(RB(1.6, .3, 3.1, .03), EZ_TM.mad, 0, -.5, 0, G, 0); part(RB(1.6, 1.2, .1, .03), EZ_TM.mad, 0, -.2, -1.6, G, 0); return G })());   // colchón arriba en y = 0
  P.almohada = PROP((() => { const G = new THREE.Group(); const m = part(RB(1.05, .3, .62, .14, 4), EZ_TM.tela, 0, -.15, 0, G, 0); m.scale.set(1, 1, 1); return G })());   // arriba en y = 0
  P.puerta = PROP((() => { const G = new THREE.Group(); part(RB(1.15, 2.3, .08, .02), EZ_TM.mad, 0, 1.15, -.04, G, 0); for (const x of [-.65, .65]) part(new THREE.BoxGeometry(.14, 2.5, .2), EZ_TM.madC, x, 1.25, -.08, G, 0); part(new THREE.BoxGeometry(1.44, .14, .2), EZ_TM.madC, 0, 2.43, -.08, G, 0);
    part(new THREE.SphereGeometry(.05, 10, 8), EL_LATON, .42, 1.1, .03, G, 0); return G })());   // la cara de la puerta en z = 0
  P.ventana = PROP((() => { const G = new THREE.Group(); part(RB(2.2, .07, .36, .02), EZ_TM.madC, 0, -.035, .1, G, 0); part(new THREE.BoxGeometry(2.2, 1.4, .14), EZ_TM.muro, 0, -.7, .04, G, 0); for (const x of [-1.05, 1.05]) part(new THREE.BoxGeometry(.12, 1.7, .16), EZ_TM.madC, x, .85, .2, G, 0); part(new THREE.BoxGeometry(2.2, .12, .16), EZ_TM.madC, 0, 1.7, .2, G, 0); return G })());   // alféizar en y = 0, borde en z = −.08
  P.tablas = PROP((() => { const G = new THREE.Group(); for (const [y, r] of [[.35, .04], [.62, -.05], [.9, .02]]) { const b = part(RB(1.5, .2, .05, .01), EZ_TM.madC, 0, y, -.025, G, 0); b.rotation.z = r } part(new THREE.BoxGeometry(1.7, 1.6, .1), EZ_TM.muro, 0, .2, -.1, G, 0); return G })());   // la cara en z = 0, alto 0 = el golpe
  P.martillo = PROP((() => { const G = new THREE.Group(); part(new THREE.CylinderGeometry(.022, .026, .34, 8), EZ_M.madera, 0, -.17, 0, G, 0); part(RB(.06, .06, .2, .01), EL_HIERRO, 0, -.33, .02, G, 0); return G })());   // (de prueba: el de verdad lo hace otra parte)
  P.soga = PROP(cilindroEl(.03, EZ_TM.soga)); P.caja = PROP((() => { const G = new THREE.Group(); part(RB(1.3, .7, 2.6, .25, 3), EZ_M.cuero, 0, .35, 0, G, 0); return G })());   // (de prueba: el zapato gigante)
  return P })();
let EZ_LUZ = null;
function EZ_PRUEBA(t) { const n = Math.floor(t + 1e-3), f = t - n; ELR_vestirReset(); ALL.forEach(c => { c.g.visible = false; c.sinParpadeo = true; pose(c, t, {}); quieto(c, t); setFace(c, "neutral") });
  const Z = 18, Pp = (k, x, z, ry = 0) => ponerP(k, x, z, ry), C = (p, l, fov = 40) => { cam.position.set(...p); cam.lookAt(...l); cam.fov = fov; cam.updateProjectionMatrix() };
  const TOBY = ME, MIA = TIB, MOM = MAMA, TUCK = PAPA, Y0 = PISO(0, Z), V3 = (...a) => new THREE.Vector3(...a);
  EZ_LUZ = [[[2.5, Y0 + 4.2, Z + 5], 3.2, "#ffc48a", 13], [[-2.2, Y0 + 3.4, Z - 3], 2.4, "#ffd6a0", 9]];
  const cinco = [TOBY, MIA, MOM, TUCK, GABLE], cerca = (k, cara, { d = 2.5, dx = 0, dy = .1, fov = 32 } = {}) => () => { Pp(k, 0, Z); setFace(k, cara); const h = headW(k); C([h.x + dx, h.y + dy + .05, h.z + d], [h.x, h.y - .02, h.z], fov); EZ_LUZ[0] = [[h.x + 1.6, h.y + 1.8, h.z + 2.6], 2.2, "#ffc48a", 8] };
  const L = [];
  // 0–1: los cinco de frente y de espaldas · 2: de noche (Toby en pijama, Mia y Gable descalzos) · 3: los vecinos en ropa de dormir · 4: desde arriba
  const POS5 = [[-2.9, 0], [0, .4], [2.9, 0], [-1.45, -2.6], [1.45, -2.6]], fila = (ry = 0, caras = null) => { cinco.forEach((k, i) => { const [x, z] = POS5[i]; Pp(k, x, Z + (ry ? -z - 2.2 : z), ry); if (caras) setFace(k, caras[i]) }); C([0, 2.3, Z + 16], [0, 1.6, Z - 1], 40) };
  L.push(() => fila(0, ["happy", "curious", "warm", "neutral", "sad"]));
  L.push(() => fila(Math.PI));
  L.push(() => { ELR.pijama(TOBY, true); ELR.descalza(MIA, true); ELR.descalza(GABLE, true); fila(0, ["scared", "sleepy", "worried", "calm", "shock"]) });
  L.push(() => { ELR.VECINOS_N.forEach((k, i) => { Pp(k, -5.6 + (i % 5) * 2.8, Z - (i / 5 | 0) * 3.2, 0); setFace(k, ["worried", "scared", "sad", "shock", "worried", "curious", "sleepy", "neutral", "sad"][i]) }); C([0, 3.6, Z + 21], [0, 1.4, Z - 1.6], 42) });
  L.push(() => { cinco.forEach((k, i) => { Pp(k, -4.3 + i * 2.15, Z, .25); setFace(k, "happy") }); ELR.VECINOS_N.forEach((k, i) => { Pp(k, -5.6 + (i % 5) * 2.8, Z - 4 - (i / 5 | 0) * 3, .15); setFace(k, "worried") }); C([5, 17, Z + 13], [0, 0, Z - 2.5], 44) });
  // 5–6: los pies de Mia calzada / descalza (con sus zapatitos 3D al lado) · 7: Toby en pijama y Gable descalzo, pies
  L.push(() => { Pp(MIA, 0, Z, .35); setFace(MIA, "happy"); C([.9, .75, Z + 2.6], [0, .45, Z], 36) });
  L.push(() => { ELR.descalza(MIA, true); Pp(MIA, 0, Z, .35); setFace(MIA, "sad"); ELR.zapatoMia(0, [.7, Y0, Z + .5], .6); ELR.zapatoMia(1, [1.12, Y0, Z + .25], 1.1); C([.9, .75, Z + 2.6], [.3, .4, Z], 36) });
  L.push(() => { ELR.pijama(TOBY, true); ELR.descalza(GABLE, true); Pp(TOBY, -1.3, Z, .2); Pp(GABLE, 1.4, Z, -.2); setFace(TOBY, "sleepy"); setFace(GABLE, "sad"); C([0, 1.2, Z + 5.4], [0, .7, Z], 40) });
  // 8–11: primeros planos: Tuck amable · Tuck tranquilo · Gable · Mia llorando con lágrimas
  L.push(cerca(TUCK, "neutral")); L.push(cerca(TUCK, "calm", { dx: .8 })); L.push(cerca(GABLE, "sad", { dx: -.6 }));
  L.push(() => { Pp(MIA, 0, Z); ELR.llorar(MIA, t); const h = headW(MIA); C([h.x + .3, h.y + .05, h.z + 1.9], [h.x, h.y - .05, h.z], 32); EZ_LUZ[0] = [[h.x + 1.4, h.y + 1.6, h.z + 2.2], 2, "#ffc48a", 7] });
  // 12–28: caras (Toby ×10, Mia ×4, Tuck ×2, Gable ×1)
  ["scared", "terrified", "shock", "determined", "sad", "happy", "warm", "curious", "sleepy", "focused"].forEach(fc => L.push(cerca(TOBY, fc)));
  ["crying", "happy", "scared", "sleepy"].forEach(fc => L.push(() => { cerca(MIA, fc, { d: 1.9 })(); if (fc === "crying") lagrimas(MIA, t) }));
  ["warm", "sad"].forEach(fc => L.push(cerca(TUCK, fc))); L.push(cerca(GABLE, "warm"));
  // 29–30: mamá martillando (arriba / el golpe) · 31–32: Tuck corta el cuero · 33: Tuck explica · 34: Tuck y Toby arrastran el zapato gigante
  const mart = tt => () => { Pp(MOM, .4, Z, -Math.PI / 2); setFace(MOM, "determined"); const r = ELR.martillar(MOM, tt); const E = EZ_ejes(MOM), G = EZ_pies(MOM), D = .75 * _sc(MOM);
    enMundo(EZ_TP.tablas, G.clone().addScaledVector(E.fr, D).setY(r.golpe.y - .62), MOM.g.rotation.y + Math.PI); enMano(EZ_TP.martillo, MOM, "R", { off: [0, -.06, 0] }); EZ_TP.martillo.rotation.set(0, 0, 0);
    C([-1.3, 2.3, Z + 4.6], [0, 1.6, Z], 42) };
  L.push(mart(.18)); L.push(mart(.62 * .74));
  const corte = tt => () => { Pp(TUCK, 0, Z, 0); setFace(TUCK, "focused"); const r = ELR.cortarCuero(TUCK, tt), E = EZ_ejes(TUCK), G = EZ_pies(TUCK);
    enMundo(EZ_TP.banco, G.clone().addScaledVector(E.fr, r.banco.borde).setY(G.y + r.banco.alto), TUCK.g.rotation.y); enMundo(EZ_CUERO, r.manoL.clone().lerp(r.filo, .5).setY(G.y + r.banco.alto + .012), .2); EZ_CUERO.scale.set(1.8, 1, 1.6);
    C([3.3, 2.8, Z + 4.6], [0, 1.4, Z + .4], 42) };
  L.push(corte(.1)); L.push(corte(.75));
  L.push(() => { Pp(TUCK, 0, Z, -.3); setFace(TUCK, "warm"); ELR.explicar(TUCK, t); Pp(TOBY, 1.6, Z + .9, -2.0); setFace(TOBY, "curious"); C([-.6, 2.0, Z + 7], [.6, 1.5, Z], 40) });
  L.push(() => { [[TUCK, -.8, "esfuerzo"], [TOBY, .8, "determined"]].forEach(([k, x, fc]) => { Pp(k, x, Z, 0); setFace(k, fc); const m = ELR.arrastrar(k, t + x); estirarEl(EZ_TP.soga, m, V3(0, Y0 + .5, Z - 3.2)) }); enMundo(EZ_TP.caja, [0, Y0, Z - 4.6], 0);
    C([-4.2, 2.6, Z + 5.2], [0, 1.2, Z - 1.4], 46) });
  // 35–36: Gable golpea su puerta (el golpe / atrás), descalzo · 37–38: Toby cose sentado · 39: Toby en la ventana · 40: Toby dormido (la almohada)
  const golpe = tt => () => { ELR.descalza(GABLE, true); Pp(GABLE, .4, Z, -Math.PI / 2); setFace(GABLE, "sad"); const r = ELR.golpearPuerta(GABLE, tt), E = EZ_ejes(GABLE), G = EZ_pies(GABLE);
    enMundo(EZ_TP.puerta, G.clone().addScaledVector(E.fr, r.puerta + .012), GABLE.g.rotation.y + Math.PI); C([-.4, 1.9, Z + 4.2], [-.2, 1.5, Z], 40) };
  L.push(golpe(.3)); L.push(golpe(.15));
  const cose = tt => () => { Pp(TOBY, 0, Z, 0); setFace(TOBY, "focused"); const A = .56; enMundo(EZ_TP.taburete, [0, Y0 + A, Z], 0); ELR.coser(TOBY, tt, { alto: A }); C([2.6, 2.5, Z + 2.6], [0, 1.1, Z + .3], 42) };
  L.push(cose(.2)); L.push(cose(.85));
  L.push(() => { Pp(TOBY, 0, Z, 0); setFace(TOBY, "scared"); ELR.pijama(TOBY, true); const r = ELR.mirarVentana(TOBY, t), G = EZ_pies(TOBY); enMundo(EZ_TP.ventana, [0, G.y + r.alfeizar.alto, Z + r.alfeizar.fondo - .02], 0);
    C([1.4, 1.9, Z + 3.2], [0, 1.4, Z], 40) });
  L.push(() => { const yc = Y0 + .7; enMundo(EZ_TP.cama, [0, yc, Z + .4], 0); TOBY.g.visible = true; TOBY.g.position.set(0, yc, Z + .6); TOBY.g.rotation.set(0, 0, 0); ELR.pijama(TOBY, true); const r = ELR.dormido(TOBY, t);
    enMundo(EZ_TP.almohada, [0, r.almohada.y, r.almohada.z + .05], 0); EZ_TP.almohada.scale.y = Math.max(.2, (r.almohada.y - yc) / .3); C([.8, yc + 2.3, Z + 1.3], [0, yc + .3, Z - .6], 38) });
  // 41–42: Toby corre · Mia corre · 43: Mia llora (cuerpo entero) · 44–47: Mia patea los zapatos (u .2 / .45 / .55 con el zapato que sale / .85) · 48: los zapatitos en el porche
  L.push(() => { Pp(TOBY, -.6, Z, .5); setFace(TOBY, "terrified"); ELR.correr(TOBY, t); Pp(MIA, 1.6, Z - 1, .5); setFace(MIA, "scared"); ELR.correr(MIA, t + .2); C([3.5, 1.8, Z + 6], [.4, 1.2, Z - .4], 42) });
  L.push(() => { Pp(TOBY, -.6, Z, .5); setFace(TOBY, "determined"); ELR.correr(TOBY, t + .25); Pp(MIA, 1.6, Z - 1, .5); setFace(MIA, "scared"); ELR.correr(MIA, t + .45); C([3.5, 1.8, Z + 6], [.4, 1.2, Z - .4], 42) });
  L.push(() => { Pp(MIA, 0, Z, .3); ELR.llorar(MIA, t); Pp(MOM, -1.4, Z - .4, .6); setFace(MOM, "sad"); C([1.2, 1.7, Z + 5.4], [-.5, 1.2, Z], 40) });
  [.2, .45, .55, .85].forEach(u => L.push(() => { Pp(MIA, 0, Z, .9); setFace(MIA, u < .4 ? "determined" : "happy"); const r = ELR.patear(MIA, u, t);
    if (u >= .5 && u < .7) ELR.zapatoMia(0, r.pie.clone().addScaledVector(r.dir, .35).add(V3(0, .25, 0)), .9, { rx: -1.1, rz: .4 }); if (u >= .7) ELR.zapatoMia(0, [1.9, Y0, Z + .9], 2.2, { rz: Math.PI / 2 - .05 });
    C([1.2, 1.3, Z + 4.4], [.5, .9, Z], 40) }));
  L.push(() => { ELR.zapatoMia(0, [-.2, Y0, Z], .3); ELR.zapatoMia(1, [.25, Y0, Z + .1], -.2); C([1.0, .5, Z + 1.3], [0, .12, Z], 34) });
  (L[n] || L[0])(); return true }
