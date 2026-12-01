// Animation utilities · Contacto: luciérnagas que se juntan y forman la mano del logo, como una constelación.
// Al principio casi todas andan sueltas; cuanto más completo está el formulario, más luces ocupan su lugar.
// Lo que se escribe suelta chispas que viajan hasta la mano y, al enviar, todas salen volando y después vuelven.
// Un solo canvas, sprites ya dibujados, y pausa cuando no se ve.
import { reducido, punteroFino } from '../ui/util.js';

const JUNTAS = [0.58, 0.72, 0.86, 1];   // qué parte de las luces está en su lugar con 0, 1, 2 y 3 datos completos
const PASO_FIJO = 1 / 60;

/**
 * La silueta de la mano (img/mano.png) hecha puntos, de -0.5 a 0.5.
 * @returns { contornos: listas de puntos en orden (el de afuera y los huecos), dentro: puntos repartidos parejos }
 */
async function puntosDeLaMano(cantidad) {
  const img = new Image();
  img.src = 'img/mano.png';
  await img.decode();
  const L = 160, lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = L;
  const c = lienzo.getContext('2d', { willReadFrequently: true });
  c.drawImage(img, 0, 0, L, L);
  const d = c.getImageData(0, 0, L, L).data;
  const lleno = (x, y) => x >= 0 && y >= 0 && x < L && y < L && d[(y * L + x) * 4 + 3] > 128;

  // Cada lado de un píxel que da al vacío es un tramo del borde; enganchados uno tras otro forman los contornos
  const tramos = new Map(), interior = [];
  const tramo = (x1, y1, x2, y2) => { const k = y1 * 1000 + x1; if (tramos.has(k)) tramos.get(k).push(y2 * 1000 + x2); else tramos.set(k, [y2 * 1000 + x2]); };
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    if (!lleno(x, y)) continue;
    if (!lleno(x, y - 1)) tramo(x, y, x + 1, y);
    if (!lleno(x + 1, y)) tramo(x + 1, y, x + 1, y + 1);
    if (!lleno(x, y + 1)) tramo(x + 1, y + 1, x, y + 1);
    if (!lleno(x - 1, y)) tramo(x, y + 1, x, y);
    if (lleno(x - 3, y) && lleno(x + 3, y) && lleno(x, y - 3) && lleno(x, y + 3)) interior.push([x / L - 0.5, y / L - 0.5]);
  }
  const vueltas = [];
  for (const inicio of tramos.keys()) {
    const v = [];
    for (let k = inicio; tramos.get(k)?.length; k = tramos.get(k).pop()) v.push([(k % 1000) / L - 0.5, Math.floor(k / 1000) / L - 0.5]);
    if (v.length > 24) vueltas.push(v);   // lo más chico es ruido del recorte
  }
  const largo = vueltas.reduce((s, v) => s + v.length, 0), enBorde = Math.round(cantidad * 0.74);
  const contornos = vueltas.map((v) => {
    const n = Math.max(8, Math.round((enBorde * v.length) / largo));
    return Array.from({ length: n }, (_, i) => {
      // Promedio de los vecinos: suaviza los escalones de los píxeles
      const m = Math.floor((i * v.length) / n);
      let x = 0, y = 0;
      for (let k = -2; k <= 2; k++) { const p = v[(m + k + v.length) % v.length]; x += p[0] / 5; y += p[1] / 5; }
      return [x, y];
    });
  });

  // Adentro: de varios candidatos al azar se queda el más alejado de los ya elegidos, para que no se amontonen
  const dentro = [];
  for (let i = 0; i < cantidad - enBorde && interior.length; i++) {
    let mejor = null, lejos = -1;
    for (let k = 0; k < 10; k++) {
      const p = interior[Math.floor(Math.random() * interior.length)];
      let cerca = Infinity;
      for (const q of dentro) cerca = Math.min(cerca, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2);
      if (cerca > lejos) { lejos = cerca; mejor = p; }
    }
    dentro.push(mejor);
  }
  return { contornos, dentro };
}

function sprite(centro, halo) {
  const s = document.createElement('canvas');
  s.width = s.height = 64;
  const c = s.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${centro},1)`);
  g.addColorStop(0.16, `rgba(${centro},0.9)`);
  g.addColorStop(0.36, `rgba(${halo},0.26)`);
  g.addColorStop(1, `rgba(${halo},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return s;
}

/**
 * @param canvas cubre todo el bloque
 * @param zona   elemento del bloque donde se forma la mano
 * @returns { nivel(0 a 3), chispa(x, y) en coordenadas de pantalla, soltar(), detener() }
 */
export function constelacion(canvas, zona) {
  const ctx = canvas.getContext('2d');
  const quieto = reducido(), celular = window.innerWidth < 750;
  const dpr = Math.min(window.devicePixelRatio || 1, celular ? 1.5 : 1.75);
  const azul = sprite('214,236,255', '110,185,255'), blanca = sprite('255,255,255', '170,215,255');
  let ancho = 0, alto = 0, cx = 0, cy = 0, lado = 0;
  let luces = [], lineas = [], chispas = [], fugaz = null, proxFugaz = 3500;
  let nivel = 0, brillo = 0, sueltas = 0, raf = 0, visible = true, vivo = true, antes = 0, reloj = 0, resto = 0;
  const mouse = { x: -999, y: -999 };

  function medir() {
    const r = canvas.getBoundingClientRect(), z = zona.getBoundingClientRect();
    ancho = r.width; alto = r.height;
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = z.left - r.left + z.width / 2;
    cy = z.top - r.top + z.height / 2;
    lado = Math.min(z.width, z.height) * 0.96;
  }

  /** A dónde va cada luz: a su lugar en la mano o, si todavía no le toca, a dar vueltas alrededor. */
  function destino(l) {
    if (l.orden < JUNTAS[nivel] && sueltas <= 0) {
      l.tx = cx + l.u * lado + Math.sin(reloj * 1.3 + l.fase) * 1.4;
      l.ty = cy + l.v * lado + Math.cos(reloj * 1.1 + l.fase) * 1.4;
      return true;
    }
    const a = l.angulo + reloj * l.giro, d = lado * l.lejos;
    l.tx = cx + Math.cos(a) * d * 1.15 + Math.sin(reloj * 0.6 + l.fase) * 16;
    l.ty = cy + Math.sin(a) * d * 0.85 + Math.cos(reloj * 0.5 + l.fase) * 14;
    return false;
  }

  /** La luz sigue su curva por el cielo; al salir del bloque vuelve a nacer, despacio, cerca de la mano. */
  function volar(l, dt) {
    const v = l.vuelo;
    v.t += dt / v.dura;
    if (v.t < 0) return;
    if (v.t < 1) {
      const e = v.t * v.t * (2 - v.t), q = 1 - e;
      l.x = q * q * v.x0 + 2 * q * e * v.x1 + e * e * v.x2;
      l.y = q * q * v.y0 + 2 * q * e * v.y1 + e * e * v.y2;
      l.junta = 1 - Math.min(1, v.t * 6);   // las líneas se sueltan enseguida
      return;
    }
    l.vuelo = null;
    l.vx = l.vy = l.vida = l.junta = 0;
    destino(l);
    l.x = l.tx; l.y = l.ty;
  }

  function mover(dt) {
    reloj += dt;
    sueltas = Math.max(0, sueltas - dt);
    brillo += ((nivel === 3 ? 0.35 : 0) - brillo) * Math.min(1, dt * 1.6);
    for (const l of luces) {
      if (l.vuelo) { volar(l, dt); continue; }
      l.vida = Math.min(1, l.vida + dt * 0.8);
      const enSuLugar = destino(l);
      // Un resorte suave la lleva a su destino
      const k = enSuLugar ? l.fuerza : l.fuerza * 0.35, freno = enSuLugar ? 4.2 : 2.6;
      let ax = (l.tx - l.x) * k, ay = (l.ty - l.y) * k;
      const mx = l.x - mouse.x, my = l.y - mouse.y, md = mx * mx + my * my;
      if (md < 4900 && md > 1) { const f = (1 - Math.sqrt(md) / 70) * 620 / Math.sqrt(md); ax += mx * f; ay += my * f; }
      l.vx += (ax - l.vx * freno) * dt; l.vy += (ay - l.vy * freno) * dt;
      l.x += l.vx * dt; l.y += l.vy * dt;
      l.junta += ((enSuLugar && Math.abs(l.tx - l.x) + Math.abs(l.ty - l.y) < 14 ? 1 : 0) - l.junta) * Math.min(1, dt * 4);
    }
    for (const c of chispas) c.t += dt / c.dura;
    if (chispas.some((c) => c.t >= 1)) { brillo = Math.min(1, brillo + 0.1); chispas = chispas.filter((c) => c.t < 1); }
    if (fugaz) { fugaz.t += dt / 1.1; if (fugaz.t >= 1) fugaz = null; }
    else if (reloj * 1000 > proxFugaz) {
      fugaz = { x: ancho * (0.05 + Math.random() * 0.4), y: alto * (0.03 + Math.random() * 0.12), t: 0 };
      proxFugaz = reloj * 1000 + 7000 + Math.random() * 6000;
    }
  }

  const punto = (img, x, y, r, alfa) => { ctx.globalAlpha = Math.max(0, Math.min(1, alfa)); ctx.drawImage(img, x - r, y - r, r * 2, r * 2); };

  function dibujar() {
    ctx.clearRect(0, 0, ancho, alto);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgb(143,197,255)';
    for (const [a, b] of lineas) {
      const alfa = Math.min(a.junta, b.junta) * (0.34 + brillo * 0.4);
      if (alfa < 0.02) continue;
      ctx.globalAlpha = alfa;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const l of luces) {
      const titila = 0.72 + 0.28 * Math.sin(reloj * l.ritmo + l.fase);
      const enVuelo = l.vuelo && l.vuelo.t > 0;
      punto(l.estrella || enVuelo ? blanca : azul, l.x, l.y, l.r * (enVuelo ? 1.6 : 1 + brillo * 0.35), enVuelo ? 1 : (0.34 + 0.6 * l.junta + brillo * 0.2) * titila * l.vida);
    }
    for (const c of chispas) {
      // Una estela corta: la misma curva, un poco más atrás
      for (let i = 0; i < 6; i++) {
        const t = c.t - i * 0.028;
        if (t < 0) break;
        const e = t * t * (3 - 2 * t), q = 1 - e;
        punto(blanca, q * q * c.x0 + 2 * q * e * c.x1 + e * e * (cx + c.u * lado), q * q * c.y0 + 2 * q * e * c.y1 + e * e * (cy + c.v * lado), 13 - i * 1.7, 1 - i * 0.15);
      }
    }
    if (fugaz) {
      const x = fugaz.x + fugaz.t * ancho * 0.28, y = fugaz.y + fugaz.t * ancho * 0.08, largo = 90;
      const g = ctx.createLinearGradient(x, y, x - largo, y - largo * 0.28);
      g.addColorStop(0, 'rgba(230,244,255,0.9)'); g.addColorStop(1, 'rgba(143,197,255,0)');
      ctx.globalAlpha = Math.sin(fugaz.t * Math.PI);
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - largo, y - largo * 0.28); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /** Sin animaciones: cada luz directamente en su lugar. */
  function fijar() {
    brillo = nivel === 3 ? 0.35 : 0;
    for (const l of luces) { l.junta = destino(l) ? 1 : 0; l.x = l.tx; l.y = l.ty; }
    dibujar();
  }

  const ciclo = (t) => {
    // Pasos siempre iguales: el resorte se comporta igual a 60 o a 144 cuadros por segundo
    resto += Math.min(0.05, (t - antes) / 1000 || 0);
    antes = t;
    while (resto >= PASO_FIJO) { mover(PASO_FIJO); resto -= PASO_FIJO; }
    dibujar();
    raf = requestAnimationFrame(ciclo);
  };
  const andar = () => {
    cancelAnimationFrame(raf);
    if (!vivo || quieto || !luces.length || !visible || document.hidden) return;
    antes = performance.now();
    raf = requestAnimationFrame(ciclo);
  };

  async function armar() {
    const { contornos, dentro } = await puntosDeLaMano(celular ? 240 : 400);
    if (!vivo) return;
    medir();
    const nueva = ([u, v], estrella) => {
      const angulo = Math.random() * Math.PI * 2, lejos = 0.45 + Math.random() * 0.55;
      return {
        u, v, angulo, lejos, estrella, orden: Math.random(), giro: (0.03 + Math.random() * 0.07) * (Math.random() < 0.5 ? -1 : 1),
        fase: Math.random() * Math.PI * 2, ritmo: 0.8 + Math.random() * 1.8, fuerza: 5 + Math.random() * 8,
        r: estrella ? (celular ? 8 : 11) : (celular ? 3.4 : 4.4) + Math.random() * 2.6, vida: 1, vuelo: null,
        x: cx + Math.cos(angulo) * lado * lejos * 1.15, y: cy + Math.sin(angulo) * lado * lejos * 0.85, vx: 0, vy: 0, junta: 0, tx: 0, ty: 0,
      };
    };
    // Una de cada cinco luces del contorno es una estrella, y las líneas las unen en orden: queda dibujada la mano.
    // Los contornos chicos (el ojo) no llevan estrellas: se unen todas sus luces, así la forma no se pierde
    for (const puntos of contornos) {
      const grande = puntos.length > 60;
      const borde = puntos.map((p, i) => nueva(p, grande && i % 5 === 0));
      const unir = grande ? borde.filter((l) => l.estrella) : borde;
      unir.forEach((l, i) => lineas.push([l, unir[(i + 1) % unir.length]]));
      luces.push(...borde);
    }
    luces.push(...dentro.map((p) => nueva(p, false)));
    if (quieto) fijar(); else andar();
  }

  const alMover = (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; andar(); });
  const ro = new ResizeObserver(() => { medir(); if (quieto) fijar(); });
  io.observe(canvas);
  ro.observe(canvas);
  ro.observe(zona);
  document.addEventListener('visibilitychange', andar);
  if (punteroFino() && !quieto) window.addEventListener('pointermove', alMover, { passive: true });
  armar().catch((e) => console.warn('Constelación de contacto:', e));

  return {
    nivel(n) {
      if (n === nivel) return;
      if (n > nivel) brillo = Math.min(1, brillo + 0.45);
      nivel = n;
      if (quieto) fijar();
    },
    chispa(x, y) {
      if (quieto || !luces.length || chispas.length > 24) return;
      const r = canvas.getBoundingClientRect(), l = luces[Math.floor(Math.random() * luces.length)];
      const x0 = x - r.left, y0 = y - r.top, fx = cx + l.u * lado, fy = cy + l.v * lado;
      chispas.push({ x0, y0, x1: (x0 + fx) / 2 + (Math.random() - 0.5) * 120, y1: Math.min(y0, fy) - 40 - Math.random() * 120, u: l.u, v: l.v, t: 0, dura: 0.9 + Math.random() * 0.5 });
    },
    soltar() {
      if (quieto) return;
      sueltas = 3.4;
      brillo = 1;
      for (const l of luces) {
        l.vuelo = {
          t: -(0.1 + Math.random() * 0.9), dura: 1.3 + Math.random() * 0.5, x0: l.x, y0: l.y,
          x1: cx + (ancho - cx) * 0.35 + (Math.random() - 0.5) * 90, y1: -alto * 0.16 + (Math.random() - 0.5) * 70,
          x2: ancho + 60, y2: alto * 0.1 + (Math.random() - 0.5) * 60,
        };
      }
    },
    detener() {
      vivo = false;
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', andar);
      window.removeEventListener('pointermove', alMover);
    },
  };
}
