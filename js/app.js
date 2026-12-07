// Walkiverso · arranque y rutas. Todos los datos salen de la tienda con el SDK: el cliente los cambia desde su panel.
// Rutas: /  ·  /tienda  ·  /categoria/:handle  ·  /producto/:handle  ·  /cursos  ·  /curso/:slug  ·  /walkiver  ·  /contacto
//        /favoritos  ·  /checkout  ·  /pedido  ·  /legal/:tipo  ·  /cuenta (módulo Cuentas de clientes)  ·  /walkurio (oculta: ver config.js)
import { tienda, esDemo } from './datos/tienda.js';
import { $, app, esc, estado, flecha, ir, titular, rutaWeb, url } from './ui/util.js';
import { pintarMenus, conectarSubmenus, pintarHablemos, pintarNuevas, pintarPie, pintarAviso, pintarCookies, marcarActivo } from './ui/marco.js';
import { iniciarCarrito, abrirCarrito } from './ui/carrito.js';
import { iniciarBuscador } from './ui/buscador.js';
import { iniciarFavoritos, favoritos } from './ui/favoritos.js';
import { abrirAcceso } from './ui/acceso.js';
import { iniciarTarjetas } from './anim/efectos.js';
import { iniciarVistaRapida } from './ui/tarjeta.js';
import { polvoDeHadas } from './anim/polvo.js';
import { aplicarTextos } from './datos/textos.js';
import { catalogo } from './datos/modelo.js';
import { WALKIVER } from './contenido.js';
import { inicio } from './paginas/inicio.js';
import { catalogoPagina } from './paginas/tienda.js';
import { ficha } from './paginas/ficha.js';
import { checkout, pedido } from './paginas/checkout.js';
import { academia, curso } from './paginas/academia.js';
import { walkiver } from './paginas/walkiver.js';
import { walkurio } from './paginas/walkurio.js';
import { contacto, legal } from './paginas/contacto.js';
import { cuenta } from './paginas/cuenta.js';

// Las fotos aparecen con un fundido cuando terminan de llegar, en vez de pintarse de a pedazos (ver .wk-fotos-suaves en wk-forma.css)
document.documentElement.classList.add('wk-fotos-suaves');
const fotoLista = (e) => { if (e.target.tagName === 'IMG') e.target.classList.add('is-cargada'); };
document.addEventListener('load', fotoLista, true);
document.addEventListener('error', fotoLista, true);
// Las que ya estaban cargadas al entrar a la página (memoria del navegador) se muestran directo
new MutationObserver((cambios) => {
  for (const c of cambios) for (const n of c.addedNodes) {
    if (n.nodeType !== 1) continue;
    for (const img of n.tagName === 'IMG' ? [n] : n.querySelectorAll('img')) if (img.complete) img.classList.add('is-cargada');
  }
}).observe(document.documentElement, { childList: true, subtree: true });

// ---------------------------------------------------------------- carga inicial
// La entrada se disipa cuando la primera página ya está dibujada (y pasó el tiempo mínimo para que el logo termine de emerger).
const sinCarga = document.documentElement.classList.contains('wk-sin-carga');
function abrirTelon() {
  const carga = $('#carga');
  if (!carga) return;
  try { sessionStorage.setItem('wk-visto', '1'); localStorage.setItem('wk-visto', '1'); } catch { /* sin almacenamiento */ }
  carga.classList.add('is-abriendo');
  setTimeout(() => carga.remove(), sinCarga ? 0 : 900);
}

async function arrancar() {
  const info = estado.info = await tienda.info();
  // Textos cargados en el panel (si la tienda los trae): reemplazan a los de fábrica antes de dibujar nada
  aplicarTextos(info.content?.texts);
  document.documentElement.classList.toggle('wk-demo', esDemo);
  // La demostración (fuera de la plataforma) no se ofrece a los buscadores
  if (esDemo) document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex, nofollow">');

  // Marca del panel: logo y favicon si están cargados (si no, los de la carpeta img/)
  if (info.logo) $('#marca').innerHTML = `<img src="${esc(info.logo)}" alt="${esc(info.name)}" height="40">`;
  if (info.favicon) $('#favicon').href = info.favicon;
  // SEO del panel: descripción, imagen al compartir y "no aparecer en Google"
  const meta = (attr, k, v) => { if (v) document.head.insertAdjacentHTML('beforeend', `<meta ${attr}="${k}" content="${esc(v)}">`); };
  meta('property', 'og:title', info.seo?.title);
  meta('property', 'og:description', info.seo?.description);
  meta('property', 'og:image', info.shareImage);
  if (info.seo?.noindex) meta('name', 'robots', 'noindex, nofollow');
  if (info.seo?.description) $('meta[name=description]').content = info.seo.description;

  if (info.modules?.accounts) {
    estado.cliente = await tienda.cuenta.yo().catch(() => null);
    tienda.cuenta.alCambiar((c) => { estado.cliente = c; pintarMenus(); });
  }
  pintarMenus();
  conectarSubmenus();
  pintarHablemos();
  pintarNuevas();
  pintarPie();
  pintarAviso();
  pintarCookies();
  iniciarBuscador();
  iniciarFavoritos();
  iniciarTarjetas();
  iniciarVistaRapida();
  polvoDeHadas();
  await iniciarCarrito();

  // Cambios de # dentro de la misma página (anclas) no vuelven a dibujar
  window.addEventListener('popstate', () => { if (location.pathname + location.search !== rutaActual) ruta(); });
  window.addEventListener('wk:ruta', ruta);
  // La entrada dura lo justo para que se dibuje el logo (unos 0,8 s): antes eran 2,6 s más 1,7 s de salida
  await Promise.all([ruta(), new Promise((r) => setTimeout(r, sinCarga ? 0 : 800))]);
  abrirTelon();
}

// ---------------------------------------------------------------- rutas
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  const href = a.getAttribute('href');
  // Walkiver (y su e-book) es una página aparte, copiada tal cual en walkiver/: se abre como página nueva
  if (/^\/walkiver(\/|$|#|\?)/.test(href)) { location.href = url(href === '/walkiver' ? '/walkiver/' : href); return; }
  // Ingresar: ventana emergente, sin salir de la página en la que está el visitante
  if (href === '/cuenta' && estado.info.modules?.accounts && !estado.cliente) { abrirAcceso(); return; }
  const [camino, ancla] = href.split('#');
  // Mismo lugar con ancla (/#dudas estando en la portada): solo se baja hasta ahí
  if (ancla && camino === rutaWeb() + location.search) {
    history.pushState(null, '', url(href));
    document.getElementById(ancla)?.scrollIntoView();
    return;
  }
  if (href !== rutaWeb() + location.search + location.hash) history.pushState(null, '', url(href));
  ruta();
});

let rutaActual = '';
let turno = 0;
let limpiar = null;

/**
 * /carrito/agregar/somos-mitos-ebook:1 → suma el producto al carrito y lleva directo al checkout (si no se puede sumar, a su ficha).
 * El e-book puede estar cargado en el panel con otro código ("somos-mitos"): si no aparece, se usa el e-book de la tienda.
 */
async function agregarDesdeEnlace(parte) {
  const [handle, cant] = decodeURIComponent(parte).split(':');
  let p = await tienda.productos.uno(handle).catch(() => null);
  if (!p && (handle === WALKIVER.ebookHandle || /e-?book/i.test(handle))) {
    const ebook = (await catalogo()).find((x) => x.tipo === 'ebook');
    if (ebook) p = await tienda.productos.uno(ebook.handle);
  }
  if (!p) throw new Error('404');
  const variante = p.variants.find((v) => v.available) ?? p.variants[0];
  try {
    // Si ya estaba en el carrito no se suma otra vez (un e-book se compra una sola vez)
    const ya = (await tienda.carrito.ver()).lines.some((l) => l.variantId === variante.id);
    if (!ya) await tienda.carrito.agregar(variante.id, Math.max(1, Number(cant) || 1));
    ir('/checkout', { reemplazar: true });
  } catch {
    // Agotado o sin precio: la ficha lo explica
    ir(`/producto/${encodeURIComponent(p.handle)}`, { reemplazar: true });
  }
}

async function ruta() {
  const mio = ++turno;
  rutaActual = location.pathname + location.search;
  const [seccion, valor] = rutaWeb().split('/').filter(Boolean).map(decodeURIComponent);
  const { info } = estado;
  limpiar?.();
  limpiar = null;
  if (!location.hash) window.scrollTo(0, 0);
  marcarActivo();
  document.body.dataset.pagina = seccion ?? 'inicio';
  // La barra es transparente solo sobre páginas que empiezan con un bloque oscuro
  document.body.dataset.tope = !seccion || seccion === 'tienda' || seccion === 'walkurio' || seccion === 'categoria' ? 'oscuro' : 'claro';
  let salida = null;
  try {
    if (!seccion) salida = await inicio();
    else if (seccion === 'tienda') salida = await catalogoPagina();
    else if (seccion === 'categoria' && valor) salida = await catalogoPagina(valor);
    else if (seccion === 'producto' && valor) await ficha(valor);
    else if (seccion === 'cursos') await academia();
    else if (seccion === 'curso' && valor) await curso(valor);
    else if (seccion === 'walkiver') { location.replace(url(`/walkiver/${location.hash}`)); return; }
    // Botón "Comprar" de la página de Walkiver: /carrito/agregar/<producto>:<cantidad> suma al carrito y lo abre
    else if (seccion === 'carrito' && valor === 'agregar') await agregarDesdeEnlace(rutaWeb().split('/')[3] ?? '');
    // Walkurio se ve entrando con la dirección aunque todavía no esté en el menú (WALKURIO_PUBLICADO)
    else if (seccion === 'walkurio') salida = await walkurio();
    else if (seccion === 'contacto') salida = contacto();
    else if (seccion === 'favoritos') await favoritos();
    else if (seccion === 'legal' && valor) await legal(valor);
    else if (seccion === 'checkout') await checkout();
    else if (seccion === 'pedido') await pedido(new URLSearchParams(location.search).get('pedido'));
    else if (seccion === 'cuenta' && info.modules?.accounts) await cuenta();
    else throw new Error('404');
  } catch (e) {
    if (mio !== turno) return;
    if (e.message !== '404') console.error(e);
    titular('No encontramos esta página');
    document.body.dataset.tope = 'oscuro';
    app.innerHTML = `<section class="wk-noche wk-pagina wk-seccion"><div class="wk-cont wk-vacio">
      <span class="wk-sobre">Camino sin salida</span>
      <h1 class="wk-titulo">Esta página se perdió en la niebla</h1>
      <a class="wk-btn wk-btn--luz" href="/tienda" data-link>Explorar tienda ${flecha}</a></div></section>`;
  }
  // Si el visitante cambió de página mientras esta cargaba, lo que haya quedado andando se detiene
  if (typeof salida === 'function') { if (mio === turno) limpiar = salida; else salida(); }
  if (mio === turno) app.focus({ preventScroll: true });
}

arrancar().catch((e) => {
  console.error(e);
  abrirTelon();
  app.innerHTML = '<section class="wk-noche wk-pagina wk-seccion"><div class="wk-cont wk-vacio"><h1 class="wk-titulo wk-titulo--m">No pudimos abrir la tienda</h1><p class="wk-bajada">Probá recargar la página en unos segundos.</p></div></section>';
});
