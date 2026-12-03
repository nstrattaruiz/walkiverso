// Sección "Magia en movimiento": carrusel de reels del taller.
// Muestra los reels cargados con video o link (contenido.js → REELS, editables desde el panel) y, si el módulo de Instagram
// está conectado, las últimas publicaciones de la cuenta (primero los reels). Sin ninguno de los dos, la sección no aparece.
import { $, $$, esc, estado, icono, reducido } from '../ui/util.js';
import { tienda } from '../datos/tienda.js';
import { aparecer } from '../anim/efectos.js';
import { REELS } from '../contenido.js';
import { raices } from '../ui/piezas.js';

const reel = (r, i) => {
  const listo = r.video || r.enlace;
  return `
  <li class="wk-reel${listo ? '' : ' wk-reel--pronto'}" data-ver style="--d:${i % 4}">
    <button type="button" data-reel="${i}"${listo ? '' : ' disabled'} aria-label="${esc(listo ? `Ver el reel: ${r.titulo}` : `${r.titulo}: muy pronto`)}">
      <span class="wk-reel__medio">${r.poster
        ? `<img src="${esc(r.poster)}" alt="" loading="lazy">`
        : '<span class="wk-reel__espera"><i></i></span>'}</span>
      ${listo ? '<span class="wk-reel__play" aria-hidden="true">▶</span>' : ''}
      <span class="wk-reel__texto"><small>${esc(listo ? r.etiqueta || 'Ver reel' : 'Muy pronto')}</small><strong>${esc(r.titulo)}</strong></span>
    </button>
  </li>`;
};

/** Una publicación de Instagram, con el mismo diseño que un reel: abre la publicación en Instagram. */
const deInstagram = (p, i) => {
  const texto = String(p.caption ?? '').split('\n')[0].trim();
  const titulo = texto.length > 70 ? `${texto.slice(0, 68).trim()}…` : texto || 'Ver en Instagram';
  return `
  <li class="wk-reel" data-ver style="--d:${i % 4}">
    <button type="button" data-ig="${esc(p.permalink)}" aria-label="${esc(`Ver en Instagram: ${titulo}`)}">
      <span class="wk-reel__medio">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="wk-reel__espera"><i></i></span>'}</span>
      ${p.reel || p.type === 'video' ? '<span class="wk-reel__play" aria-hidden="true">▶</span>' : ''}
      <span class="wk-reel__texto"><small>${p.reel ? 'Reel' : 'Instagram'}</small><strong>${esc(titulo)}</strong></span>
    </button>
  </li>`;
};

export const reels = () => {
  // Solo los reels que tienen video o link; los "Muy pronto" no se muestran
  const listos = REELS.items.map((r, i) => [r, i]).filter(([r]) => r.video || r.enlace);
  const conInstagram = !!estado.info.modules?.instagram;
  if (!listos.length && !conInstagram) return '';
  const ig = estado.info.contact?.instagram;
  // Si solo hay Instagram, la sección espera oculta a que lleguen las publicaciones
  return `
  <section class="wk-seccion wk-noche wk-isla wk-reels wk-con-raices" id="reels"${listos.length ? '' : ' hidden'}>
    ${raices()}
    <div class="wk-cont">
      <header class="wk-cab wk-cab--centro" data-ver>
        <span class="wk-sobre">${esc(REELS.sobre)}</span>
        <h2 class="wk-titulo">${esc(REELS.titulo)}</h2>
        <p class="wk-bajada">${esc(REELS.texto)}</p>
      </header>
    </div>
    <ul class="wk-reels__pista" id="reels-pista">${listos.map(([r, i]) => reel(r, i)).join('')}</ul>
    <div class="wk-reels__pie" data-ver>
      <button type="button" class="wk-flecha-btn" data-mover="-1" aria-label="Reels anteriores">←</button>
      ${ig ? `<a class="wk-btn wk-btn--linea" href="${esc(ig)}" target="_blank" rel="noopener">${icono('i-ig')}Seguinos en Instagram</a>` : ''}
      <button type="button" class="wk-flecha-btn" data-mover="1" aria-label="Reels siguientes">→</button>
    </div>
  </section>`;
};

export function activarReels() {
  const pista = $('#reels-pista');
  if (!pista) return;
  if (estado.info.modules?.instagram && tienda.instagram) {
    tienda.instagram().then((ig) => {
      if (!pista.isConnected) return;
      const posts = (ig?.posts ?? []).filter((p) => p.permalink).sort((a, b) => Number(!!b.reel) - Number(!!a.reel)).slice(0, 12);
      const ya = pista.children.length;
      pista.insertAdjacentHTML('beforeend', posts.map((p, i) => deInstagram(p, ya + i)).join(''));
      const seccion = pista.closest('#reels');
      if (!pista.children.length) { seccion.remove(); return; }
      seccion.hidden = false;
      aparecer(seccion);
    }).catch(() => { if (!pista.children.length) pista.closest('#reels')?.remove(); });
  }
  $$('.wk-reels [data-mover]').forEach((b) => b.addEventListener('click', () => {
    const ancho = pista.querySelector('.wk-reel').offsetWidth + 20;
    pista.scrollBy({ left: Number(b.dataset.mover) * ancho * 2, behavior: reducido() ? 'auto' : 'smooth' });
  }));
  pista.addEventListener('click', (e) => {
    const ig = e.target.closest('[data-ig]');
    if (ig) { window.open(ig.dataset.ig, '_blank', 'noopener'); return; }
    const b = e.target.closest('[data-reel]');
    if (!b) return;
    const r = REELS.items[Number(b.dataset.reel)];
    if (!r.video) { window.open(r.enlace, '_blank', 'noopener'); return; }
    // El video arranca sin sonido (la web no suena sola); los controles permiten activarlo
    b.outerHTML = `<video class="wk-reel__video" src="${esc(r.video)}"${r.poster ? ` poster="${esc(r.poster)}"` : ''} controls autoplay muted playsinline loop aria-label="${esc(r.titulo)}"></video>`;
  });
}
