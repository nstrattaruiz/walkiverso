// Sección "Las creaciones": dos puertas vivas a la tienda. Cada una va mostrando sus piezas de fondo,
// se abre al acercarse y lleva a la tienda.
import { $$, esc, flecha } from '../ui/util.js';
import { arte } from '../ui/tarjeta.js';
import { CREACIONES } from '../contenido.js';

function puerta(clave, tipo, piezas, i) {
  const t = CREACIONES[clave];
  const libres = piezas.filter((x) => x.available);
  const muestra = (libres.length ? libres : piezas).slice(0, 3);
  const vacia = { name: t.titulo, tipo, handle: clave };
  return `
  <article class="wk-puerta${t.imagen ? ' wk-puerta--foto' : ''}" data-puerta data-ver style="--d:${i}">
    <div class="wk-puerta__fondo" aria-hidden="true">
      ${t.imagen
        // Con foto propia, la foto queda fija; sin foto, el fondo va pasando por las piezas
        ? `<img class="wk-puerta__foto" src="${esc(encodeURI(t.imagen))}" alt="" loading="lazy" decoding="async">`
        : (muestra.length ? muestra : [vacia]).map((pz, k) => `<span class="wk-puerta__capa${k === 0 ? ' is-activa' : ''}" data-capa="${k}" data-nombre="${esc(pz.name)}">${arte(pz, { ancho: 1024, sizes: '(max-width: 750px) 100vw, 60vw' })}</span>`).join('')}
    </div>
    ${muestra.length && !t.imagen ? `<p class="wk-puerta__ahora" aria-hidden="true"><i></i><span data-ahora>${esc(muestra[0].name)}</span></p>` : ''}
    <div class="wk-puerta__cuerpo">
      <h3 class="wk-puerta__titulo">${esc(t.titulo)}</h3>
      <p class="wk-puerta__bajada">${esc(t.texto)}</p>
      <a class="wk-btn wk-btn--luz" href="/tienda?tipo=${tipo}" data-link>${esc(t.cta)} ${flecha}</a>
    </div>
  </article>`;
}

export const puertas = (criaturas, artefactos) => `<div class="wk-puertas">${puerta('criaturas', 'criatura', criaturas, 0)}${puerta('artefactos', 'artefacto', artefactos, 1)}</div>`;

/** Cuál puerta está abierta y, en las que no tienen foto propia, el fondo que pasa de pieza en pieza. @returns función para detenerlo. */
export function activarPuertas() {
  // Al pasar de una puerta a la otra se cruza el espacio entre las dos: si dependiera solo del hover, las dos
  // volverían a su tamaño por un instante. Se guarda cuál está activa y recién se suelta al salir de la sección.
  const todas = $$('[data-puerta]');
  const marco = todas[0]?.parentElement;
  const activar = (cual) => todas.forEach((p) => p.classList.toggle('is-activa', p === cual));
  todas.forEach((p) => { p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') activar(p); }); p.addEventListener('focusin', () => activar(p)); });
  marco?.addEventListener('pointerleave', () => activar(null));
  marco?.addEventListener('focusout', (e) => { if (!marco.contains(e.relatedTarget)) activar(null); });

  const relojes = todas.map((el, n) => {
    const capas = $$('[data-capa]', el);
    const ahora = el.querySelector('[data-ahora]');
    let i = 0;
    const ver = (k) => {
      i = k;
      capas.forEach((c) => c.classList.toggle('is-activa', Number(c.dataset.capa) === k));
      if (ahora) ahora.textContent = capas[k].dataset.nombre;
    };
    if (capas.length < 2) return 0;
    // Las dos puertas cambian a destiempo para que no parpadeen juntas
    return setInterval(() => { if (!document.hidden) ver((i + 1) % capas.length); }, 3400 + n * 700);
  });
  return () => relojes.forEach(clearInterval);
}
