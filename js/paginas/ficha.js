// Product Detail · la ficha de una pieza: se entra como a la ficha de una criatura.
import { $, $$, app, esc, estado, flecha, icono, ir, mano, reducido, titular } from '../ui/util.js';
import { tienda } from '../datos/tienda.js';
import { pieza, obras, NOMBRE, porDisponibilidad } from '../datos/modelo.js';
import { arte, insignia, fila, metaDe } from '../ui/tarjeta.js';
import { corazon } from '../ui/favoritos.js';
import { abrirCarrito } from '../ui/carrito.js';
import { abrirModal, faq, raices } from '../ui/piezas.js';
import { aparecer } from '../anim/efectos.js';
import { FICHA } from '../contenido.js';

const certificado = (pz) => abrirModal(`
  <div class="wk-certificado">
    <span class="wk-certificado__sello">${icono('i-sello')}</span>
    <span class="wk-sobre">Walkiverso</span>
    <h2 class="wk-titulo wk-titulo--s">Certificado de autenticidad</h2>
    <p class="wk-nota">Cada obra viaja con su certificado. Esto es lo que lleva el de ${esc(NOMBRE[pz.tipo].esta)}:</p>
    <dl>
      <div><dt>Nombre</dt><dd>${esc(pz.name)}</dd></div>
      <div><dt>Número de obra</dt><dd>${pz.number ? `N.º ${esc(pz.number)}` : 'Se asigna al entregarla'}</dd></div>
      <div><dt>Materiales</dt><dd>${pz.materials.length ? esc(pz.materials.join(', ')) : 'Detallados en el certificado'}</dd></div>
      <div><dt>Firma</dt><dd><span class="wk-certificado__firma">Walkiver</span></dd></div>
      <div><dt>Sello</dt><dd>Sello de Walkiverso</dd></div>
    </dl>
  </div>`, { titulo: 'Certificado de autenticidad' });

export async function ficha(handle) {
  const [p, cats] = await Promise.all([tienda.productos.uno(handle), tienda.categorias().catch(() => [])]);
  const pz = pieza(p, cats);
  const n = NOMBRE[pz.tipo];
  const esObra = pz.tipo === 'criatura' || pz.tipo === 'artefacto';
  titular(pz.name);

  const elegido = [...(p.variants.find((v) => v.available)?.options ?? p.variants[0]?.options ?? [])];
  const variante = () => p.variants.find((v) => (v.options ?? []).every((x, i) => x === elegido[i])) ?? null;
  const fotos = pz.images.length ? pz.images : [null];
  const meta = metaDe(pz);
  // Videos del producto: varios con el módulo "Varios videos por producto"; si no, el de siempre
  const videos = p.videos?.length ? p.videos : p.video ? [p.video] : [];
  const idVideo = (i) => (i ? `video-${i + 1}` : 'video');
  const volver = pz.tipo === 'criatura' || pz.tipo === 'artefacto' ? `/tienda?tipo=${pz.tipo}` : '/cursos';

  app.innerHTML = `
    <section class="wk-ficha wk-blanco wk-pagina wk-con-raices">
      ${raices()}
      <div class="wk-cont wk-ficha__grilla">
        <div class="wk-ficha__galeria">
          <div class="wk-ficha__principal" id="principal" data-inclina>${arte(pz, { img: fotos[0], ancho: 1024, sizes: '(max-width: 900px) 100vw, 50vw', perezosa: false })}</div>
          ${fotos.length > 1 || videos.length ? `<div class="wk-ficha__miniaturas" role="group" aria-label="Galería de ${esc(pz.name)}">
            ${fotos.map((f, i) => `<button type="button" data-foto="${i}" aria-label="Ver foto ${i + 1} de ${fotos.length}" aria-pressed="${i === 0}">${arte(pz, { img: f, ancho: 320, sizes: '90px' })}</button>`).join('')}
            ${videos.map((v, i) => `<button type="button" data-video="${idVideo(i)}" aria-label="${videos.length > 1 ? `Ver el video ${i + 1} de ${videos.length}` : `Ver el video de ${esc(pz.name)}`}"><img src="${esc(v.thumbnail)}" alt="" loading="lazy"><span aria-hidden="true">▶</span></button>`).join('')}
          </div>` : ''}
        </div>

        <div class="wk-ficha__info">
          <nav class="wk-migas" aria-label="Estás en"><a href="/tienda" data-link>Tienda</a><span aria-hidden="true">/</span><a href="${volver}" data-link>${esc(pz.tipo === 'criatura' ? 'Criaturas' : pz.tipo === 'artefacto' ? 'Artefactos' : 'Academia')}</a></nav>
          <div class="wk-ficha__insignias">${insignia(pz)}</div>
          <h1 class="wk-titulo">${esc(pz.name)}</h1>
          ${meta.length ? `<p class="wk-ficha__meta">${meta.map((m, i) => `<span${i ? ' class="wk-ficha__tecnica"' : ''}>${esc(m)}</span>`).join('')}</p>` : ''}

          <div class="wk-ficha__compra">
          ${pz.available ? `
            <div class="wk-ficha__cabeza">
              <p class="wk-ficha__precio" id="precio"></p>
              ${pz.promos?.length ? `<p class="wk-ficha__promo">${pz.promos.map((x) => (x.name.toLowerCase().includes(x.badge.toLowerCase()) ? `<strong>${esc(x.name)}</strong>` : `<strong>${esc(x.badge)}</strong> ${esc(x.name)}`)).join(' · ')}</p>` : ''}
              <p class="wk-ficha__estado"><i aria-hidden="true"></i><span id="estado"></span></p>
            </div>
            ${p.options.map((o, i) => `<div class="wk-opcion"><strong>${esc(o.name)}</strong>
              <div data-opcion="${i}">${o.values.map((v) => `<button type="button" class="wk-chip${o.colors?.[v] ? ' wk-chip--color' : ''}" ${o.colors?.[v] ? `style="--color:${esc(o.colors[v])}" title="${esc(v)}" aria-label="${esc(v)}"` : ''} aria-pressed="${v === elegido[i]}" data-valor="${esc(v)}">${o.colors?.[v] ? '' : esc(v)}</button>`).join('')}</div></div>`).join('')}
            <div class="wk-ficha__accion">
              <button type="button" class="wk-btn wk-btn--luz wk-btn--grande wk-btn--ancho" id="agregar">${esc(n.adquirir)}</button>
              ${esObra ? corazon(pz, 'wk-fav--ficha') : ''}
            </div>
            ${p.digital ? `<p class="wk-nota" id="digital">${p.digital.delivery === 'reader'
              ? `Se lee en tu cuenta, desde el celular, la tablet o la computadora${p.digital.pages ? ` · ${p.digital.pages} páginas` : ''}. No se descarga.`
              : 'Al acreditarse el pago te llega en PDF a tu email.'}</p>` : ''}
            <p class="wk-error" id="error" role="alert"></p>` : `
            <div class="wk-ficha__hogar">
              <p class="wk-display">${esc(n.hogar)}</p>
              <a class="wk-btn wk-btn--luz" href="${volver}" data-link>Ver ${esc(n.otras)} ${flecha}</a>
              ${pz.isWalkiverso && pz.variantId ? `
              <form class="wk-form wk-ficha__avisame" id="avisame">
                <label class="wk-campo">Las piezas Walkiverso vuelven a tomar forma cada cierto tiempo. ¿Te avisamos?
                  <span class="wk-pegado"><input name="email" type="email" placeholder="Tu email" required autocomplete="email" value="${esc(estado.cliente?.email ?? '')}"><button class="wk-btn wk-btn--linea">Avisarme</button></span></label>
                <p role="status" class="wk-ok"></p>
              </form>` : ''}
            </div>`}
            ${esObra ? `<ul class="wk-ficha__garantias">
              <li><span class="wk-ficha__ico">${icono('i-pin')}</span><span>${esc(FICHA.envios)}</span></li>
              <li><span class="wk-ficha__ico">${icono('i-bag')}</span><span>${esc(FICHA.pagos)}</span></li>
              <li><span class="wk-ficha__ico">${mano('wk-mano--lista')}</span><span>${esc(FICHA.taller)}</span></li>
            </ul>` : ''}
          </div>

          ${pz.certificate ? `<button type="button" class="wk-ficha__cert" id="certificado">${icono('i-sello')}<span>${esc(FICHA.certificado)}</span><b>Ver ${flecha}</b></button>` : ''}

          <div class="wk-prosa wk-ficha__descripcion">${pz.description}</div>

          <dl class="wk-datos">
            ${pz.type ? `<div><dt>Tipo</dt><dd>${pz.isUnique ? 'OOAK' : esc(pz.type)}</dd></div>` : ''}
            ${pz.species ? `<div><dt>${pz.tipo === 'artefacto' && !pz.isUnique ? 'Tipo de artefacto' : 'Especie'}</dt><dd>${esc(pz.species)}</dd></div>` : ''}
            ${pz.technique ? `<div><dt>Técnica</dt><dd>${esc(pz.technique)}</dd></div>` : ''}
            ${pz.materials.length ? `<div><dt>Materiales</dt><dd>${esc(pz.materials.join(', '))}</dd></div>` : ''}
            ${pz.nivel ? `<div><dt>Nivel</dt><dd>${esc(pz.nivel)}</dd></div>` : ''}
            ${pz.duracion ? `<div><dt>Duración</dt><dd>${esc(pz.duracion)}</dd></div>` : ''}
          </dl>
        </div>
      </div>
    </section>

    ${pz.story || esObra ? `
    <section class="wk-seccion wk-cielo wk-historia wk-con-raices">
      ${raices()}
      <div class="wk-cont wk-historia__grilla">
        ${pz.story ? `<div data-ver><span class="wk-sobre">Su historia</span><p class="wk-historia__texto wk-display">${esc(pz.story)}</p></div>` : ''}
        ${esObra ? `<aside class="wk-historia__cuidados" data-ver style="--d:1">
          <div class="wk-cuidado__arte" aria-hidden="true">
            <span class="wk-cuidado__luz"></span><span class="wk-cuidado__pieza"></span><span class="wk-cuidado__base"></span>
            ${[1, 2, 3, 4, 5, 6].map((k) => `<i class="wk-cuidado__polvo" style="--k:${k}"></i>`).join('')}
            <svg class="wk-cuidado__pincel" viewBox="0 0 120 40"><rect x="44" y="16" width="74" height="8" rx="4" fill="currentColor" opacity=".85"/><rect x="30" y="13" width="18" height="14" rx="2" fill="currentColor" opacity=".55"/><path d="M31 13 C18 12 6 16 2 20 C6 24 18 28 31 27 Z" fill="#4C8ED9" opacity=".8"/></svg>
          </div>
          <div class="wk-cuidado__texto"><h2 class="wk-titulo wk-titulo--s">${esc(FICHA.cuidadosTitulo)}</h2>
          <ul class="wk-cuidado__lista">${FICHA.cuidados.split(/(?<=[.!])\s+/).filter(Boolean).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <a class="wk-enlace" href="/#dudas" data-link>Más dudas frecuentes ${flecha}</a></div>
        </aside>` : ''}
      </div>
    </section>` : ''}

    ${videos.length ? `<section class="wk-seccion wk-seccion--corta wk-blanco"><div class="wk-cont wk-cont--angosto">${videos.map((v, i) => `<div class="wk-video${v.vertical ? ' wk-video--vertical' : ''}" id="${idVideo(i)}"><iframe src="${esc(v.embedUrl)}" title="Video ${videos.length > 1 ? `${i + 1} ` : ''}de ${esc(pz.name)}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`).join('')}</div></section>` : ''}
    ${p.faq?.length ? `<section class="wk-seccion wk-blanco"><div class="wk-cont wk-cont--angosto"><header class="wk-cab"><h2 class="wk-titulo wk-titulo--m">Sobre ${esc(n.esta)}</h2></header>${faq(p.faq.map((x) => ({ q: x.q, a: `<p>${esc(x.a)}</p>` })), 'faq-pieza')}</div></section>` : ''}
    <div id="otras"></div>`;

  // ---- galería
  $$('[data-foto]').forEach((b) => b.addEventListener('click', () => {
    $('#principal').innerHTML = arte(pz, { img: fotos[Number(b.dataset.foto)], ancho: 1024, sizes: '(max-width: 900px) 100vw, 50vw', perezosa: false });
    $$('[data-foto]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    // En el carrusel de miniaturas, la elegida queda a la vista
    b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducido() ? 'auto' : 'smooth' });
  }));
  // Si las miniaturas no entran en un renglón, se deslizan: se marca para desvanecer los bordes
  const tira = $('.wk-ficha__miniaturas');
  if (tira) tira.classList.toggle('is-desliza', tira.scrollWidth > tira.clientWidth + 2);
  $$('[data-video]').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.video)?.scrollIntoView({ block: 'center' })));

  // ---- compra
  // E-book que se lee en la cuenta: 'tuyo' si ya lo tiene, 'ingresar' si no inició sesión (sin cuenta no se puede comprar)
  const lector = p.digital?.delivery !== 'reader' ? null : !estado.cliente ? 'ingresar'
    : (await tienda.ebooks?.listar().catch(() => []) ?? []).some((b) => b.handle === p.handle) ? 'tuyo' : null;
  const actualizar = () => {
    if (!pz.available) return;
    const v = variante();
    const boton = $('#agregar');
    boton.disabled = !v?.available;
    boton.textContent = !v ? 'Elegí una opción' : v.available ? n.adquirir : 'No disponible';
    if (p.priceHidden) { boton.disabled = false; boton.textContent = 'Ingresá para ver el precio'; }
    $('#precio').innerHTML = p.priceHidden || v?.price == null ? '' : `${tienda.formatear(v.price, p.currency)}${v.compareAtPrice > v.price ? `<s>${tienda.formatear(v.compareAtPrice, p.currency)}</s>` : ''}`;
    const stock = v?.stock ?? null;
    // E-book para leer en la cuenta: hay que ingresar para comprarlo, y si ya es tuyo se lee directo
    if (lector === 'tuyo') { boton.disabled = false; boton.textContent = 'Leer ahora'; }
    else if (lector === 'ingresar') { boton.disabled = false; boton.textContent = 'Ingresá para adquirirlo'; }
    $('#estado').textContent = lector === 'tuyo' ? 'Ya es tuyo · está en tu cuenta'
      : p.digital?.delivery === 'reader' ? 'Disponible · se lee en tu cuenta'
      : p.digital?.delivery === 'email' ? 'Disponible · llega en PDF por mail'
      : !esObra ? 'Disponible · acceso digital'
      : pz.isUnique ? 'Disponible · existe una sola'
        : stock === 1 ? 'Disponible · queda 1' : stock !== null && stock <= 3 ? `Disponible · quedan ${stock}` : 'Disponible';
    if (v?.imageIndex != null) $(`[data-foto="${v.imageIndex}"]`)?.click();
  };
  $$('[data-opcion]').forEach((grupo) => grupo.addEventListener('click', (e) => {
    const b = e.target.closest('[data-valor]');
    if (!b) return;
    elegido[Number(grupo.dataset.opcion)] = b.dataset.valor;
    $$('button', grupo).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    actualizar();
  }));
  $('#agregar')?.addEventListener('click', async (e) => {
    const boton = e.currentTarget;
    if (p.priceHidden || lector === 'ingresar') { ir('/cuenta'); return; }
    if (lector === 'tuyo') { ir(`/cuenta?leer=${encodeURIComponent(p.handle)}`); return; }
    $('#error').textContent = '';
    boton.disabled = true;
    try { await tienda.carrito.agregar(variante().id, p.multiple > 1 ? p.multiple : 1); abrirCarrito(); }
    catch (err) { $('#error').textContent = err.message; }
    boton.disabled = false;
  });
  $('#avisame')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const estadoEl = e.target.querySelector('[role=status]');
    try {
      await tienda.productos.avisarme(p.handle, pz.variantId, e.target.email.value, `/producto/${p.handle}`);
      estadoEl.textContent = '¡Listo! Te escribimos apenas vuelva.';
    } catch (err) { estadoEl.textContent = err.message; }
  });
  $('#certificado')?.addEventListener('click', () => certificado(pz));
  actualizar();
  aparecer(app);

  // ---- otras piezas del mismo tipo (o las que el panel marcó como "combina con")
  if (esObra) {
    const relacionadas = p.related?.length ? p.related.map(pieza) : (await obras()).filter((x) => x.tipo === pz.tipo && x.handle !== pz.handle).sort(porDisponibilidad);
    const caja = $('#otras');
    if (caja && relacionadas.length) {
      caja.innerHTML = `<section class="wk-seccion wk-blanco"><div class="wk-cont">
        <header class="wk-cab wk-cab--fila" data-ver><h2 class="wk-titulo wk-titulo--m">${pz.tipo === 'criatura' ? 'Otras criaturas' : 'Otros artefactos'}</h2><a class="wk-enlace" href="${volver}" data-link>Ver ${pz.tipo === 'criatura' ? 'todas' : 'todos'} ${flecha}</a></header>
        ${fila(relacionadas.slice(0, 4))}</div></section>`;
      aparecer(caja);
    }
  }
}
