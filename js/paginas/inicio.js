// Portada. Recorrido: Arte, Magia y Folklore → Las creaciones → Criaturas / Artefactos → duendes → destacadas → cómo nacen
// → más buscados → reels → el universo → voces → Walkiver → pedile un deseo → Academia. (Las dudas viven en el pie.)
// Las secciones más grandes tienen su archivo en js/secciones/.
// Ritmo: misteriosa → comercial → narrativa → comercial → humana → comercial.
import { $, $$, app, esc, estado, flecha, icono, plano, reducido, titular } from '../ui/util.js';
import { tienda } from '../datos/tienda.js';
import { catalogo, conCursos, porDisponibilidad } from '../datos/modelo.js';
import { arte, insignia, tarjeta, fila, metaDe } from '../ui/tarjeta.js';
import { abrirModal, cerrarModal, raices } from '../ui/piezas.js';
import { NOMBRE, precio } from '../datos/modelo.js';
import { puertas, activarPuertas } from '../secciones/puertas.js';
import { deseo, activarDeseo } from '../secciones/deseo.js';
import { reels, activarReels } from '../secciones/reels.js';
import { particulas } from '../anim/particulas.js';
import { globo } from '../anim/globo.js';
import { WALKURIO_PUBLICADO } from '../config.js';
import { escena, aparecer } from '../anim/efectos.js';
import { filaCursos } from './academia.js';
import * as T from '../contenido.js';
import { secciones } from '../secciones/reglas.js';

/**
 * Lo escondido del hero: criaturas dibujadas a línea que solo se ven cuando la luz del cursor pasa por encima.
 * Tono adulto y oscuro: cráneo astado, ojo de pupila rasgada, mandrágora que grita, garra, polilla, fauces y miradas.
 */
const oculto = () => `
  <svg class="wk-hero__oculto" data-oculto viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <!-- cráneo astado -->
      <g transform="translate(1185 205)">
        <path d="M-48 2c-2-42 20-66 48-66s50 24 48 66c-1 22-10 34-22 42l2 24c-8 6-18 8-28 8s-20-2-28-8l2-24c-12-8-21-20-22-42z"/>
        <path d="M-30-2c8-12 22-10 26 4-4 12-22 12-26-4zM30-2c-8-12-22-10-26 4 4 12 22 12 26-4z"/>
        <path d="M0 12l-7 16c4 3 10 3 14 0z"/>
        <path d="M-20 46l2 18M-8 48v20M8 48v20M20 46l-2 18M-24 56c16 6 32 6 48 0"/>
        <path d="M-40-38c-34-8-62-40-58-86 10 34 34 54 70 62M40-38c34-8 62-40 58-86-10 34-34 54-70 62"/>
        <path d="M-78-84c8 4 14 4 20 0M78-84c-8 4-14 4-20 0M-10-58c4 6 16 6 20 0"/>
      </g>
      <!-- ojo de pupila rasgada -->
      <g transform="translate(255 160)">
        <path d="M-92 0c34-52 150-52 184 0-34 52-150 52-184 0z"/>
        <circle r="34"/><path d="M0-30c11 18 11 42 0 60-11-18-11-42 0-60z"/>
        <path d="M-84 4c18 8 26 2 40 10M84 4c-18 8-26 2-40 10M-60-22c10 2 16 8 22 6M60-22c-10 2-16 8-22 6"/>
        <path d="M-70-34l-12-18M-36-48l-6-20M0-52v-22M36-48l6-20M70-34l12-18"/>
        <path d="M-40 44c-6 18-2 30 4 44M10 50c-2 14 4 24 0 38"/>
      </g>
      <!-- mandrágora que grita -->
      <g transform="translate(225 600)">
        <path d="M-28-42c-34 12-48 44-38 80 8 28-2 46-18 62M28-42c34 12 48 44 38 80-8 28 2 46 18 62"/>
        <path d="M-66 96c-20 12-44 6-56-12M-52 98c-4 26-20 42-42 46M-22 100c-8 22-4 40 6 56M20 100c2 24 14 40 34 46M56 98c18 14 40 12 54-2M82 104c6 14 4 26-6 36"/>
        <path d="M-30-8l22 10-18 14c-6-6-8-16-4-24zM30-8l-22 10 18 14c6-6 8-16 4-24z"/>
        <path d="M-14 34c0-18 28-18 28 0 0 28-6 44-14 44s-14-16-14-44z"/><path d="M-10 32l4 10 4-10M2 32l4 10 4-10M-6 74l3-8 3 8"/>
        <path d="M-40 20c6 4 10 10 10 18M40 20c-6 4-10 10-10 18M-34 60c8 2 12 8 14 16M34 60c-8 2-12 8-14 16"/>
        <path d="M0-42c-12-34-44-56-78-52 16 32 42 50 78 52zM0-42c10-38 38-64 74-66-10 36-36 60-74 66zM0-42c-6-44 10-76 0-116M-4-96c-10-4-18-12-22-24M4-80c10-6 16-16 18-28"/>
      </g>
      <!-- garra que sube -->
      <g transform="translate(1160 640)">
        <path d="M-44 150c-12-48-8-86 4-118M46 150c14-48 10-90-2-122M-44 150c30 8 60 8 90 0"/>
        <path d="M-40 32c-12-36-24-76-20-118l6-22 6 26c0 30 8 62 20 96"/>
        <path d="M-12 18c-6-46-8-96 2-142l8-24 4 28c-6 40-4 86 4 132"/>
        <path d="M14 16c4-46 14-92 30-130l10-20v28c-12 34-20 76-22 120"/>
        <path d="M40 26c10-32 28-64 50-88l14-12-6 24c-18 22-32 50-40 80"/>
        <path d="M-44 80c-26-10-46-32-52-60l-2-22 16 16c6 20 20 34 38 42"/>
        <path d="M-44-50l14-4M-8-74l14-2M26-70l14 2M66-30l12 6M-30 60c20 6 44 6 62-2"/>
      </g>
      <!-- polilla -->
      <g transform="translate(650 128)">
        <path d="M0-12c-34-46-104-58-126-22 12 46 68 58 126 34zM0-12c34-46 104-58 126-22-12 46-68 58-126 34z"/>
        <path d="M0 14c-28 8-68 34-62 68 34 4 56-24 62-58zM0 14c28 8 68 34 62 68-34 4-56-24-62-58z"/>
        <path d="M-6-22c0-8 12-8 12 0v60c0 10-12 10-12 0zM0-28c-10-16-22-22-36-24M0-28c10-16 22-22 36-24"/>
        <circle cx="-74" cy="-18" r="12"/><circle cx="74" cy="-18" r="12"/><circle cx="-74" cy="-18" r="4"/><circle cx="74" cy="-18" r="4"/>
        <path d="M-4-8h8M-4 2h8M-4 12h8M-30 44c6 4 10 10 10 18M30 44c-6 4-10 10-10 18"/>
      </g>
      <!-- fauces -->
      <g transform="translate(770 690)">
        <path d="M-130 0c46-60 214-60 260 0M-130 0c46 70 214 70 260 0"/>
        <path d="M-98-24l12 34 12-40M-56-38l12 40 12-44M-10-44l10 44 10-44M32-42l12 42 12-40M74-34l12 36 10-30"/>
        <path d="M-84 30l12-28 12 34M-40 42l12-34 12 36M6 46l10-36 12 34M52 40l10-32 12 26"/>
        <path d="M-130 0c-10-4-18-2-24 6M130 0c10-4 18-2 24 6"/>
      </g>
      <!-- miradas en lo oscuro -->
      <path d="M936 318l22-10-6 16zM986 318l-22-10 6 16zM92 430l18-8-5 13zM132 430l-18-8 5 13zM1340 420l16-7-4 12zM1376 420l-16-7 4 12zM470 640l14-6-4 10zM500 640l-14-6 4 10z"/>
    </g>
  </svg>`;

/** Fondo de fotos del hero (opcional): una imagen fija o varias que se van cruzando. Se cargan en contenido.js → HERO.imagenes. */
const fotosHero = () => (T.HERO.imagenes.length ? `<div class="wk-hero__fotos">${T.HERO.imagenes.map((src, i) => `<img src="${esc(src)}" alt=""${i === 0 ? ' class="is-activa" fetchpriority="high"' : ' loading="lazy"'}>`).join('')}</div>` : '');

const hero = () => `
  <section class="wk-hero wk-noche${T.HERO.imagenes.length ? ' wk-hero--foto' : ''}" aria-labelledby="hero-titulo">
    <div class="wk-hero__fondo" aria-hidden="true">
      ${fotosHero()}
      <span class="wk-hero__niebla wk-hero__niebla--a" data-prof="18"></span>
      <span class="wk-hero__niebla wk-hero__niebla--b" data-prof="34"></span>
      <span class="wk-hero__halo" data-prof="12"></span>
      ${oculto()}
      <span class="wk-ramas wk-hero__rama wk-hero__rama--izq" data-prof="26" data-crece></span>
      <span class="wk-ramas wk-ramas--der wk-hero__rama wk-hero__rama--der" data-prof="40" data-crece></span>
      <canvas class="wk-hero__particulas"></canvas>
      <span class="wk-hero__luz" data-luz></span>
    </div>
    <div class="wk-cont wk-hero__texto">
      <h1 class="wk-hero__titulo" id="hero-titulo"><span class="wk-magia">${T.HERO.titulo}</span></h1>
      <p class="wk-hero__bajada">${esc(T.HERO.texto)}</p>
      <a class="wk-btn wk-btn--luz" href="/tienda" data-link>${esc(T.HERO.cta)} ${flecha}</a>
    </div>
    <p class="wk-hero__pista" aria-hidden="true">${esc(T.HERO.pista)}</p>
  </section>`;

/** Si el hero tiene varias fotos, se van cruzando despacio. @returns función para detenerlo. */
function activarFotosHero() {
  const fotos = $$('.wk-hero__fotos img');
  if (fotos.length < 2 || reducido()) return () => {};
  let i = 0;
  const reloj = setInterval(() => {
    if (document.hidden) return;
    fotos[i].classList.remove('is-activa');
    i = (i + 1) % fotos.length;
    fotos[i].classList.add('is-activa');
  }, 7000);
  return () => clearInterval(reloj);
}

/** Cabecera de sección: etiqueta, título y bajada, siempre centrados. */
const cabecera = ({ sobre, titulo, texto, ancha }) => `
  <header class="wk-cab wk-cab--centro${ancha ? ' wk-cab--ancha' : ''}" data-ver>
    ${sobre ? `<span class="wk-sobre">${esc(sobre)}</span>` : ''}
    <h2 class="wk-titulo">${titulo}</h2>
    ${texto ? `<p class="wk-bajada">${esc(texto)}</p>` : ''}
  </header>`;
const verMas = (enlace) => (enlace ? `<p class="wk-seccion__mas" data-ver><a class="wk-btn wk-btn--linea" href="${enlace.href}" data-link>${esc(enlace.texto)} ${flecha}</a></p>` : '');

/** Cinta en movimiento entre el hero y la tienda: separa los bloques y repite las ideas de la marca. */
const cinta = () => {
  const tira = T.CINTA.map((t) => `<span>${esc(t)}</span><i aria-hidden="true">✦</i>`).join('');
  return `<div class="wk-cinta" aria-hidden="true"><div class="wk-cinta__tira">${tira}${tira}${tira}${tira}</div></div>`;
};

/** Sección con una fila de piezas. En celular la fila se desliza con el dedo para no alargar la página. */
const vitrina = ({ id, tema, piezas, clase = '', enlace, raiz, ...cab }) => (piezas.length ? `
  <section class="wk-seccion ${tema} ${clase}${raiz ? ' wk-con-raices' : ''}" id="${id}">
    ${raiz ? raices() : ''}
    <div class="wk-cont">
      ${cabecera(cab)}
      ${fila(piezas)}
      ${verMas(enlace)}
    </div>
  </section>` : '');

// ---------------------------------------------------------------- así nacen las criaturas + el monstruo que se llena
// (Nico, 06/12/2026: la mano del logo no quedó bien; "un monstruo que se vaya llenando de líquido hasta que abra los ojos
// en el último paso". Silueta propia en SVG: cuernos, orejas en punta y hombros. El líquido sube con cada paso (--luz) y
// en el último abre los ojos y parpadea cada tanto.)
const SILUETA = 'M14 238L18 220L8 214L26 206L18 196L36 192L32 182L50 182C60 180 68 174 72 164C62 156 54 142 52 124L16 110L50 104C48 84 56 62 72 50C82 42 92 38 100 38C108 38 118 42 128 50C144 62 152 84 150 104L184 110L148 124C146 142 138 156 128 164C132 174 140 180 150 182L168 182L164 192L182 196L174 206L192 214L182 220L186 238Z';
// Astas como raíces (quedan oscuras: el líquido llena solo el cuerpo)
const ASTAS = 'M78 52C68 36 62 22 50 6M64 30C54 28 44 30 32 22M57 17C60 10 64 5 70 -2M122 52C132 36 138 22 150 6M136 30C146 28 156 30 168 22M143 17C140 10 136 5 130 -2';
const OLA = 'M-200 8Q-175 0 -150 8T-100 8T-50 8T0 8T50 8T100 8T150 8T200 8T250 8T300 8T350 8T400 8V260H-200Z';
const monstruo = () => `<svg class="wk-monstruo" viewBox="0 0 200 240" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="monstruo-forma"><path d="${SILUETA}"/></clipPath>
    <linearGradient id="monstruo-liquido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".35" stop-color="#8FC5FF"/><stop offset="1" stop-color="#1C5AA6"/></linearGradient>
  </defs>
  <path class="wk-monstruo__astas" d="${ASTAS}"/>
  <path class="wk-monstruo__cuerpo" d="${SILUETA}"/>
  <g clip-path="url(#monstruo-forma)">
    <g class="wk-monstruo__nivel">
      <path class="wk-monstruo__ola wk-monstruo__ola--atras" d="${OLA}"/>
      <path class="wk-monstruo__ola" d="${OLA}" fill="url(#monstruo-liquido)"/>
    </g>
    ${[0, 1, 2, 3, 4].map((k) => `<circle class="wk-monstruo__burbuja" style="--k:${k}" cx="${70 + k * 15}" cy="232" r="${1.6 + (k % 3)}"/>`).join('')}
  </g>
  <path class="wk-monstruo__borde" d="${SILUETA}"/>
  <path class="wk-monstruo__rasgos" d="M62 92L94 102M138 92L106 102M60 126Q68 136 70 150M140 126Q132 136 130 150"/>
  <path class="wk-monstruo__boca" d="M70 136Q100 152 130 136"/>
  <path class="wk-monstruo__colmillo" d="M79 140L83 152L87 143ZM113 143L117 152L121 140Z"/>
  <g class="wk-monstruo__ojos">
    <path class="wk-monstruo__cerrado" d="M70 106Q82 111 94 108M130 106Q118 111 106 108"/>
    <g class="wk-monstruo__abierto">
      <path d="M68 104Q82 97 95 108Q82 111 68 104ZM132 104Q118 97 105 108Q118 111 132 104Z"/>
      <ellipse class="wk-monstruo__pupila" cx="83" cy="105" rx="1.2" ry="3.6"/><ellipse class="wk-monstruo__pupila" cx="117" cy="105" rx="1.2" ry="3.6"/>
    </g>
  </g>
</svg>`;
const proceso = () => `
  <section class="wk-seccion wk-papel wk-proceso wk-con-raices" id="proceso">
    ${raices()}
    <div class="wk-cont">
      ${cabecera({ sobre: T.PROCESO.sobre, titulo: esc(T.PROCESO.titulo), texto: T.PROCESO.texto })}
      <div class="wk-proceso__cuerpo">
        <div class="wk-orbe" data-ver style="--luz:0">
          <div class="wk-monstruo__caja"><span class="wk-monstruo__halo" aria-hidden="true"></span>${monstruo()}</div>
          <p class="wk-orbe__texto" id="orbe-texto" aria-live="polite">${esc(T.PROCESO.orbe)}</p>
          <p class="wk-orbe__cuenta"><b id="orbe-n">0</b> de ${T.PROCESO.pasos.length}</p>
        </div>
        <div class="wk-pasos" data-ver style="--d:1">
          <ol class="wk-pasos__lista" role="tablist" aria-label="Pasos del proceso">
            ${T.PROCESO.pasos.map((p, i) => `<li role="presentation"><button type="button" role="tab" id="paso-${i}" aria-selected="${i === 0}" aria-controls="paso-panel" data-paso="${i}" tabindex="${i === 0 ? 0 : -1}">
              <span>${String(i + 1).padStart(2, '0')}</span>${esc(p.nombre)}</button></li>`).join('')}
          </ol>
          <div class="wk-pasos__panel" id="paso-panel" role="tabpanel" aria-labelledby="paso-0"></div>
          <div class="wk-pasos__mover">
            <button type="button" class="wk-pasos__flecha" data-mover="-1" aria-label="Paso anterior">←</button>
            <span class="wk-pasos__puntos" aria-hidden="true">${T.PROCESO.pasos.map(() => '<i></i>').join('')}</span>
            <button type="button" class="wk-pasos__flecha wk-pasos__flecha--sig" data-mover="1">Siguiente paso →</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;

function activarProceso() {
  const pasos = T.PROCESO.pasos;
  const orbe = $('.wk-orbe');
  const panel = $('#paso-panel');
  const botones = $$('[data-paso]');
  if (!orbe) return;
  const vistos = new Set();
  let actual = 0;
  const ver = (i, { foco = false } = {}) => {
    const p = pasos[i];
    vistos.add(i);
    botones.forEach((b, k) => {
      b.setAttribute('aria-selected', String(k === i));
      b.tabIndex = k === i ? 0 : -1;
      b.classList.toggle('is-visto', vistos.has(k));
    });
    if (foco) botones[i].focus();
    panel.setAttribute('aria-labelledby', `paso-${i}`);
    panel.innerHTML = `
      <div class="wk-pasos__imagen">${p.imagen
        ? `<img src="${esc(p.imagen)}" alt="${esc(`${p.nombre}: paso ${i + 1} del proceso`)}" loading="lazy">`
        : `<span class="wk-arte wk-arte--espera" style="--t:${(i / pasos.length).toFixed(2)}" role="img" aria-label="${esc(p.nombre)}: imagen pendiente"><span class="wk-arte__glifo"></span></span>`}</div>
      <div><span class="wk-pasos__n">${String(i + 1).padStart(2, '0')}</span><h3 class="wk-titulo wk-titulo--s">${esc(p.nombre)}</h3><p>${esc(p.texto)}</p></div>`;
    // El orbe sigue al paso en el que estás (no a los ya vistos): en el último, la criatura abre los ojos; si volvés
    // atrás, los cierra y vuelve el texto del principio
    orbe.style.setProperty('--luz', ((i + 1) / pasos.length).toFixed(3));
    actual = i;
    $$('.wk-pasos__puntos i').forEach((punto, k) => punto.classList.toggle('is-hecho', k <= i));
    const [antes, despues] = $$('[data-mover]');
    antes.disabled = i === 0;
    despues.disabled = i === pasos.length - 1;
    $('#orbe-n').textContent = i + 1;
    const despierta = i === pasos.length - 1;
    if (despierta !== orbe.classList.contains('is-despierta')) {
      orbe.classList.toggle('is-despierta', despierta);
      $('#orbe-texto').textContent = despierta ? T.PROCESO.despierta : T.PROCESO.orbe;
    }
  };
  // En el celular se avanza con botones, de a un paso
  $$('[data-mover]').forEach((b) => b.addEventListener('click', () => ver(Math.min(pasos.length - 1, Math.max(0, actual + Number(b.dataset.mover))))));
  botones.forEach((b, i) => {
    b.addEventListener('click', () => ver(i));
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ver(i); });
    b.addEventListener('keydown', (e) => {
      const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!paso) return;
      e.preventDefault();
      ver((i + paso + pasos.length) % pasos.length, { foco: true });
    });
  });
  ver(0);
}

// ---------------------------------------------------------------- dónde las criaturas cobran vida
const universo = () => `
  <section class="wk-seccion wk-cielo wk-universo wk-con-raices" id="universo">
    ${raices()}
    <div class="wk-cont wk-universo__grilla">
      <div class="wk-cab" data-ver>
        <span class="wk-sobre">${esc(T.SECCIONES.universo.sobre)}</span>
        <h2 class="wk-titulo">${T.SECCIONES.universo.titulo}</h2>
        <p class="wk-bajada">${esc(T.SECCIONES.universo.texto)}</p>
        <p class="wk-universo__pronto">${esc(T.SECCIONES.universo.pronto)}</p>
        <p class="wk-universo__ir">${WALKURIO_PUBLICADO
          ? `<a class="wk-btn wk-btn--tinta" href="/walkurio" data-link>${esc(T.SECCIONES.universo.cta)} ${flecha}</a>`
          : `<span class="wk-universo__proximo">${esc(T.SECCIONES.universo.ctaPronto)}</span>`}</p>
      </div>
      ${WALKURIO_PUBLICADO
        ? `<a class="wk-universo__mundo" href="/walkurio" data-link data-ver style="--d:1" aria-label="${esc(T.SECCIONES.universo.cta)}"><canvas class="wk-universo__globo" aria-hidden="true"></canvas><span class="wk-universo__pista" aria-hidden="true">Arrastrá para girarlo · Tocá para entrar</span></a>`
        // Sin publicar, el planeta se ve y se puede girar, pero no lleva a ningún lado
        : `<div class="wk-universo__mundo" data-ver style="--d:1"><canvas class="wk-universo__globo" aria-hidden="true"></canvas><span class="wk-universo__pista" aria-hidden="true">Arrastrá para girarlo</span></div>`}
    </div>
  </section>`;

// ---------------------------------------------------------------- voces
/** Carrusel que pasa solo y se frena al pasar el mouse o al enfocar una tarjeta. La tira va duplicada para que no tenga corte. */
const voz = (v, oculta) => `
  <figure class="wk-voz"${oculta ? ' aria-hidden="true"' : ''}>
    ${v.ejemplo ? '<span class="wk-voz__ejemplo">Ejemplo</span>' : ''}
    <blockquote>${esc(v.comentario)}</blockquote>
    <figcaption>
      ${v.imagen ? `<img src="${esc(v.imagen)}" alt="" width="52" height="52" loading="lazy">` : `<span class="wk-voz__inicial" aria-hidden="true">${esc(v.nombre[0])}</span>`}
      <span><strong>${esc(v.nombre)}</strong><small>${esc(v.pais)} · ${esc(v.pieza)}</small></span>
    </figcaption>
  </figure>`;
const voces = () => {
  // Con pocas voces se repiten hasta llenar la tira, para que el carrusel no quede corto
  const base = Array.from({ length: Math.max(1, Math.ceil(6 / T.VOCES.items.length)) }, () => T.VOCES.items).flat();
  return `
  <section class="wk-seccion wk-papel wk-con-raices" id="voces">
    ${raices()}
    <div class="wk-cont">${cabecera({ sobre: T.VOCES.sobre, titulo: esc(T.VOCES.titulo), texto: T.VOCES.texto })}</div>
    <div class="wk-voces" data-ver tabindex="0" role="group" aria-label="Comentarios de quienes ya adoptaron">
      <div class="wk-voces__tira" style="--n:${base.length}">${base.map((v, i) => voz(v, i >= T.VOCES.items.length)).join('')}${base.map((v) => voz(v, true)).join('')}</div>
    </div>
    <p class="wk-voces__cta" data-ver><button type="button" class="wk-btn wk-btn--linea" id="dejar-voz">${esc(T.VOCES.cta)} ${flecha}</button></p>
  </section>`;
};

function formularioVoz() {
  abrirModal(`
    <form class="wk-form" id="f-voz">
      <span class="wk-sobre">Voces del Walkiverso</span>
      <h2 class="wk-titulo wk-titulo--s">Contanos qué te pareció</h2>
      <div class="wk-fila">
        <label class="wk-campo">Nombre<input name="name" required autocomplete="name"></label>
        <label class="wk-campo">País<input name="pais" required autocomplete="country-name"></label>
      </div>
      <label class="wk-campo">Email<input name="email" type="email" required autocomplete="email"></label>
      <label class="wk-campo">¿Qué pieza adquiriste?<input name="pieza" required></label>
      <label class="wk-campo">Comentario<textarea name="message" required maxlength="1200"></textarea></label>
      <label class="wk-campo">Una foto de tu pieza en su nuevo hogar <small>(opcional · JPG, PNG o WEBP, hasta 6 MB)</small><input name="foto" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <p class="wk-error" role="alert"></p>
      <button class="wk-btn wk-btn--tinta">Enviar ${flecha}</button>
    </form>`, { titulo: 'Contanos qué te pareció' });
  $('#f-voz').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const { foto, ...datos } = Object.fromEntries(new FormData(f));
    const conFoto = foto instanceof File && foto.size > 0;
    // Mismos límites que la plataforma (tienda.archivos.subir): el aviso llega antes de subir nada
    if (conFoto && (!/^image\/(jpeg|png|webp)$/.test(foto.type) || foto.size > 6 * 1024 * 1024)) {
      f.querySelector('[role=alert]').textContent = 'La foto tiene que ser JPG, PNG o WEBP, de hasta 6 MB.';
      return;
    }
    f.querySelector('button.wk-btn').disabled = true;
    try {
      // La foto se sube primero y viaja como un campo más: el comerciante la ve en el mensaje
      if (conFoto) datos.foto = tienda.archivos?.subir ? (await tienda.archivos.subir(foto)).url : `${foto.name} (no adjunta: pedirla por mail)`;
      // Llega al panel (Mensajes) con sus campos extra: de ahí se elige cuáles publicar
      await tienda.contacto({ ...datos, asunto: 'Voces del Walkiverso' });
      f.innerHTML = `<h2 class="wk-titulo wk-titulo--s">¡Gracias por tu voz!</h2><p>La leemos y la sumamos al Walkiverso.</p><button type="button" class="wk-btn wk-btn--tinta" id="voz-listo">Cerrar</button>`;
      $('#voz-listo').addEventListener('click', cerrarModal);
    } catch (err) {
      f.querySelector('[role=alert]').textContent = err.message;
      f.querySelector('button.wk-btn').disabled = false;
    }
  });
}

// ---------------------------------------------------------------- duendes: cuántos quedan y "que uno te elija"
/** Unidades disponibles de una lista de piezas (una pieza única cuenta 1). */

const duendes = (lista) => {
  const D = T.DUENDES;
  const libres = lista.filter((x) => x.available);
  if (!lista.length) return '';
  return `
  <section class="wk-seccion wk-papel wk-duendes wk-con-raices" id="duendes">
    ${raices()}
    <div class="wk-cont wk-duendes__grilla">
      <div class="wk-duendes__texto" data-ver>
        <span class="wk-duendes__logo">${D.imagen ? `<img src="${esc(D.imagen)}" alt="Milarko" loading="lazy">` : '<span aria-hidden="true">✦</span>'}</span>
        <span class="wk-sobre">${esc(D.sobre)}</span>
        <h2 class="wk-titulo">${esc(D.titulo)}</h2>
        ${libres.length ? `<p class="wk-duendes__chip"><i aria-hidden="true"></i>${libres.length} ${esc(libres.length === 1 ? D.queda : D.quedan)}</p>` : ''}
        <p class="wk-bajada">${esc(D.texto)}</p>
        <div class="wk-botones">
          ${libres.length > 1 ? `<button type="button" class="wk-btn wk-btn--tinta wk-duendes__azar" id="duende-azar"><span class="wk-duendes__chispa" aria-hidden="true">✦</span><span>${esc(D.azar)}</span></button>` : ''}
          <a class="wk-btn wk-btn--linea" href="/tienda?especie=${encodeURIComponent(D.especie)}" data-link>${esc(D.verTodos)} ${flecha}</a>
        </div>
        <p class="wk-duendes__elegido" id="duende-elegido" aria-live="polite"></p>
      </div>
      <div class="wk-duendes__vitrina">
        <div class="wk-duendes__lista" id="duendes-lista" tabindex="0" aria-label="Duendes">${lista.map(tarjeta).join('')}</div>
        <div class="wk-duendes__control">
          <button type="button" class="wk-duendes__flecha" data-mover="-1" aria-label="Duendes anteriores">←</button>
          <span class="wk-duendes__barra" aria-hidden="true"><i id="duendes-barra"></i></span>
          <button type="button" class="wk-duendes__flecha" data-mover="1" aria-label="Más duendes">→</button>
        </div>
      </div>
    </div>
  </section>`;
};
/** El sorteo: la luz salta de duende en duende, cada vez más lento, hasta quedarse con uno. */
function activarDuendes(lista) {
  const carril = $('#duendes-lista');
  if (!carril) return;
  // El carrusel: flechas que pasan de a una tarjeta y una barra que muestra por dónde vas
  const barra = $('#duendes-barra');
  const marcar = () => {
    const max = carril.scrollWidth - carril.clientWidth;
    barra.style.width = `${Math.max(14, (carril.clientWidth / carril.scrollWidth) * 100)}%`;
    barra.style.marginLeft = `${max > 0 ? (carril.scrollLeft / max) * (100 - parseFloat(barra.style.width)) : 0}%`;
  };
  carril.addEventListener('scroll', marcar, { passive: true });
  addEventListener('resize', marcar);
  marcar();
  $$('[data-mover]', $('#duendes')).forEach((b) => b.addEventListener('click', () => {
    const paso = (carril.querySelector('.wk-card')?.offsetWidth ?? 240) + 16;
    carril.scrollBy({ left: paso * Number(b.dataset.mover), behavior: reducido() ? 'auto' : 'smooth' });
  }));
  const boton = $('#duende-azar');
  if (!boton) return;
  const salida = $('#duende-elegido');
  const tarjetas = $$('.wk-card', carril).filter((c) => lista.some((x) => x.available && x.handle === c.dataset.handle));
  boton.addEventListener('click', async () => {
    if (boton.disabled || tarjetas.length < 2) return;
    boton.disabled = true;
    salida.textContent = '';
    carril.classList.add('is-sorteando');
    tarjetas.forEach((c) => c.classList.remove('is-elegido', 'is-candidato'));
    const destino = Math.floor(Math.random() * tarjetas.length);
    // Dos vueltas completas y después hasta el elegido; sin animaciones, va directo
    const saltos = reducido() ? 0 : tarjetas.length + destino;
    for (let i = 0; i <= saltos; i++) {
      const actual = tarjetas[i % tarjetas.length];
      tarjetas.forEach((c) => c.classList.toggle('is-candidato', c === actual));
      carril.scrollTo({ left: actual.offsetLeft - (carril.clientWidth - actual.offsetWidth) / 2, behavior: reducido() ? 'auto' : 'smooth' });
      await new Promise((r) => setTimeout(r, 120 + (i / Math.max(saltos, 1)) ** 2.4 * 420));
    }
    const elegida = tarjetas[destino];
    const pz = lista.find((x) => x.handle === elegida.dataset.handle);
    tarjetas.forEach((c) => c.classList.remove('is-candidato'));
    elegida.classList.add('is-elegido');
    carril.classList.remove('is-sorteando');
    // En celular la fila se desliza: se lleva al elegido al centro sin mover la página
    carril.scrollTo({ left: elegida.offsetLeft - (carril.clientWidth - elegida.offsetWidth) / 2, behavior: reducido() ? 'auto' : 'smooth' });
    salida.innerHTML = `${esc(T.DUENDES.eligio)} <a href="/producto/${encodeURIComponent(pz.handle)}" data-link>${esc(pz.name)} ${flecha}</a>`;
    boton.disabled = false;
    boton.lastElementChild.textContent = T.DUENDES.otraVez;
    await new Promise((r) => setTimeout(r, reducido() ? 0 : 650));
    if (!document.body.contains(boton)) return;   // el visitante ya se fue de la portada
    abrirModal(`
      <div class="wk-elegido">
        <span class="wk-sobre">${esc(T.DUENDES.eligio)}</span>
        <div class="wk-elegido__arte">${arte(pz, { ancho: 640, sizes: '320px' })}<div class="wk-card__insignias">${insignia(pz)}</div></div>
        <h2 class="wk-titulo wk-titulo--m">${esc(pz.name)}</h2>
        <p class="wk-card__meta">${metaDe(pz).map(esc).join(' · ')}</p>
        <p class="wk-elegido__precio">${precio(pz)}</p>
        <div class="wk-botones">
          <a class="wk-btn wk-btn--tinta" href="/producto/${encodeURIComponent(pz.handle)}" data-link data-cerrar>${esc(NOMBRE.criatura.ver)} ${flecha}</a>
          <button type="button" class="wk-btn wk-btn--linea" id="duende-otra">${esc(T.DUENDES.otraVez)}</button>
        </div>
      </div>`, { titulo: `${T.DUENDES.eligio}: ${pz.name}` });
    $('#duende-otra').addEventListener('click', () => { cerrarModal(); boton.click(); });
  });
}

// ---------------------------------------------------------------- portada
export async function inicio() {
  titular('');
  app.innerHTML = `${hero()}<div id="resto"><div class="wk-cargando" style="min-height:40svh"></div></div>`;
  const detener = [particulas($('.wk-hero__particulas')), escena($('.wk-hero')), activarFotosHero()];

  const [todo, cursos] = await Promise.all([
    catalogo().catch(() => []),
    estado.info.modules?.courses ? tienda.cursos.listar().catch(() => []) : [],
  ]);
  // Los productos de cursos que no se muestran en la tienda no vienen en el catálogo: la tarjeta del curso los necesita
  const piezasCursos = await conCursos(todo, cursos).catch(() => todo);
  if (!$('#resto')) return () => detener.forEach((f) => f());   // el visitante ya se fue a otra página

  // Qué va en cada sección y con qué respaldo: js/secciones/reglas.js
  const { criaturas, artefactos, duendes: losDuendes, filaCriaturas, filaArtefactos, destacadas, buscadas, sonUltimas } = secciones(todo);
  const B = sonUltimas ? T.SECCIONES.ultimas : T.SECCIONES.buscadas;
  const ebook = todo.find((x) => x.handle === T.WALKIVER.ebookHandle) ?? todo.find((x) => x.tipo === 'ebook');
  const S = T.SECCIONES;

  $('#resto').innerHTML = `
    ${cinta()}
    <section class="wk-seccion wk-blanco wk-creaciones" id="creaciones">
      <div class="wk-cont">
        ${cabecera({ sobre: T.CREACIONES.sobre, titulo: esc(T.CREACIONES.titulo), texto: T.CREACIONES.texto, ancha: true })}
      </div>
      <div class="wk-cont wk-cont--ancho">${puertas(criaturas, artefactos)}</div>
    </section>

    ${vitrina({ id: 'criaturas', tema: 'wk-cielo', raiz: true, piezas: filaCriaturas, ancha: true, sobre: S.criaturas.sobre, titulo: esc(S.criaturas.titulo), texto: S.criaturas.texto, enlace: { href: '/tienda?tipo=criatura', texto: S.criaturas.cta } })}
    ${vitrina({ id: 'artefactos', tema: 'wk-blanco', raiz: true, piezas: filaArtefactos, ancha: true, sobre: S.artefactos.sobre, titulo: esc(S.artefactos.titulo), texto: S.artefactos.texto, enlace: { href: '/tienda?tipo=artefacto', texto: S.artefactos.cta } })}
    ${duendes(losDuendes)}
    ${vitrina({ id: 'destacadas', tema: 'wk-noche wk-isla', clase: 'wk-destacadas', raiz: true, piezas: destacadas, sobre: S.destacadas.sobre, titulo: S.destacadas.titulo, texto: S.destacadas.texto })}

    <section class="wk-seccion wk-papel wk-con-raices" id="diferencia" aria-label="Qué es una criatura y qué es un artefacto">
      ${raices()}
      <div class="wk-cont wk-diferencia">
        ${S.diferencia.map((d, i) => `<a class="wk-diferencia__item" href="${d.href}" data-link data-ver style="--d:${i}">
          <span class="wk-diferencia__icono">${/\.(png|svg|webp)$/i.test(d.icono) ? `<i class="wk-diferencia__silueta" style="-webkit-mask-image:url('${esc(d.icono)}');mask-image:url('${esc(d.icono)}')"></i>` : icono(d.icono)}</span>
          <span class="wk-diferencia__texto"><strong class="wk-titulo wk-titulo--m">${esc(d.titulo)}</strong><span>${esc(d.texto)}</span></span>
          <span class="wk-diferencia__cta">${esc(d.cta)} ${flecha}</span>
        </a>`).join('')}
      </div>
    </section>

    ${proceso()}
    ${sonUltimas ? '' : vitrina({ id: 'buscados', tema: 'wk-blanco', raiz: true, clase: 'wk-buscados', piezas: buscadas, sobre: B.sobre, titulo: esc(B.titulo), enlace: { href: '/tienda', texto: B.cta } })}
    ${reels()}
    ${universo()}
    ${voces()}

    <section class="wk-seccion wk-blanco wk-artista wk-con-raices" id="walkiver">
      ${raices()}
      <div class="wk-cont wk-artista__grilla">
        <div class="wk-artista__retrato" data-ver>${T.WALKIVER.imagen
          ? `<img src="${esc(T.WALKIVER.imagen)}" alt="Walkiver en su taller" loading="lazy">`
          : '<span class="wk-arte wk-arte--espera" style="--t:0.62" role="img" aria-label="Retrato de Walkiver: imagen pendiente"><span class="wk-arte__glifo"></span></span>'}</div>
        <div class="wk-cab" data-ver style="--d:1">
          <span class="wk-sobre">${esc(T.WALKIVER.sobre)}</span>
          <h2 class="wk-titulo wk-titulo--m">${T.WALKIVER.titulo}</h2>
          <p class="wk-bajada">${esc(T.WALKIVER.texto)}</p>
          <div class="wk-botones">
            <a class="wk-btn wk-btn--tinta" href="/walkiver" data-link>${esc(T.WALKIVER.cta)}</a>
            ${ebook ? `<a class="wk-btn wk-btn--linea" href="/producto/${esc(ebook.handle)}" data-link>Leer ebook</a>` : ''}
          </div>
        </div>
      </div>
    </section>

    ${deseo(raices)}

    <section class="wk-seccion wk-papel wk-academia-franja wk-con-raices" id="academia">
      ${raices()}
      <div class="wk-cont">
        ${cabecera({ sobre: T.ACADEMIA.sobre, titulo: esc(T.ACADEMIA.titulo), texto: `${T.ACADEMIA.subtitulo} ${T.ACADEMIA.texto}`, ancha: true })}
        ${filaCursos(cursos.slice(0, 3), piezasCursos)}
        ${verMas({ href: '/cursos', texto: T.ACADEMIA.cta })}
      </div>
    </section>
`;

  activarProceso();
  activarDuendes(losDuendes);
  detener.push(activarPuertas(), activarDeseo());
  // Walkurio en chico: gira con sus lunas (se arma recién cuando la sección se acerca)
  const lienzoGlobo = $('.wk-universo__globo');
  if (lienzoGlobo) detener.push(globo(lienzoGlobo));
  activarReels();
  $('#dejar-voz')?.addEventListener('click', formularioVoz);
  aparecer(app);
  // Llegó con un ancla (/#dudas): se baja hasta ahí una vez dibujado
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  return () => detener.forEach((f) => f());
}
