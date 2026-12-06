// Walkiver en la plataforma: conecta la copia estática de Walkiver con los datos de la tienda.
// - Formularios de contacto → tienda.contacto (el mensaje llega al panel).
// - Precio del e-book → sale del producto "somos-mitos-ebook" de la tienda o, si se cargó con otro código, del e-book que haya.
//   En pesos y en dólares: la otra moneda se calcula con el tipo de cambio del panel (Configuración). El tachado, del precio anterior.
// - "Comprar" lleva a /carrito/agregar/<producto>:1 (lo resuelve la web del Walkiverso y abre el carrito).
let tienda;
try { ({ tienda } = await import('/api/v1/sdk.js')); } catch { ({ tienda } = await import(new URL('../js/demo/sdk-demo.js', import.meta.url).href)); }

const EBOOK = 'somos-mitos-ebook';

// Textos e imágenes cambiados en el panel ("Textos de la web", grupos "Walkiver · …"): reemplazan a los de la página.
// Dónde está cada uno, en campos.js. Lo que no se cambió queda como está en la copia.
const { GRUPOS_WALKIVER } = await import('./campos.js');
const { aHtml } = await import('../js/datos/textos.js');
function aplicarTextos(textos) {
  if (!textos) return;
  for (const c of GRUPOS_WALKIVER.flatMap((g) => g.campos)) {
    const v = textos[c.clave];
    if (typeof v !== 'string' || !v.trim()) continue;
    const todos = [...document.querySelectorAll(c.sel)];
    for (const el of c.todos ? todos : [todos[c.n]].filter(Boolean)) {
      if (c.attr === 'data-video-id') {
        // Link de YouTube (watch, shorts, youtu.be o el id solo). Un guion saca el video.
        const id = v.trim() === '-' ? '' : (/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{6,})/.exec(v)?.[1] ?? (/^[\w-]{6,}$/.test(v.trim()) ? v.trim() : ''));
        if (id === el.dataset.videoId) continue;
        el.dataset.videoId = id;
        el.querySelector('img')?.removeAttribute('src');
      } else if (c.attr) el.setAttribute(c.attr, v.trim());
      else if (c.tipo === 'ruta') { el.src = v.trim(); el.removeAttribute('srcset'); }
      else if (c.tipo === 'titulo' || c.tipo === 'parrafos') el.innerHTML = aHtml[c.tipo](v);
      else {
        // Solo el texto: los íconos y los números que acompañan (flechas, puntos) quedan como están
        const nodo = [...el.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim());
        if (nodo) nodo.textContent = nodo.textContent.replace(/\S(?:[\s\S]*\S)?/, v.trim()); else el.prepend(v.trim());
      }
    }
  }
  // Videos cortos: el nombre que se lee en voz alta sigue al título, y las miniaturas se rehacen con los videos nuevos
  document.querySelectorAll('#mitologia-express .wkv-reel').forEach((reel) => {
    const titulo = reel.querySelector('.wkv-reel__title')?.textContent.trim();
    if (titulo) reel.querySelector('[data-video-id]')?.setAttribute('aria-label', `Ver video: ${titulo}`);
  });
  customElements.whenDefined('wkv-reels').then(() => document.querySelector('wkv-reels')?.refrescar());
}

// Mientras Walkurio no esté publicado (js/config.js), nada de esta página lleva al planeta: se saca del menú
// y su tarjeta de Proyectos queda sin enlace y sin botón.
const { WALKURIO_PUBLICADO } = await import('../js/config.js');
function apagarWalkurio() {
  if (WALKURIO_PUBLICADO) return;
  document.querySelectorAll('a[href="/walkurio"]').forEach((a) => {
    if (!a.matches('.wkv-project')) { (a.closest('li') ?? a).remove(); return; }
    a.removeAttribute('href');
    a.querySelector('.wkv-btn')?.remove();
  });
}
tienda.info().then((i) => aplicarTextos(i.content?.texts)).catch(() => {}).finally(apagarWalkurio);

// En GitHub Pages la web vive en una subcarpeta (/repo): los enlaces absolutos (/tienda, /walkiver/…) se ajustan
const BASE = /\.github\.io$/.test(location.hostname) ? `/${location.pathname.split('/')[1]}` : '';
if (BASE) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="/"]');
    if (!a || a.getAttribute('href').startsWith(`${BASE}/`) || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    location.href = BASE + a.getAttribute('href');
  });
}

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('form[data-wk-form="contact"]');
  if (!form) return;
  e.preventDefault();
  const datos = {};
  for (const [k, v] of new FormData(form)) {
    const campo = /^contact\[(.+)\]$/.exec(k)?.[1] ?? k;
    if (campo === 'email') datos.email = v;
    else if (campo === 'body') datos.message = v;
    else if (/nombre|name/i.test(campo)) datos.name = v;
    else datos[campo] = v;
  }
  datos.origen = 'Walkiver';
  const boton = form.querySelector('[type=submit]');
  boton.disabled = true;
  form.querySelector('.wkv-form__ok, .wkv-form__error')?.remove();
  try {
    await tienda.contacto(datos);
    form.insertAdjacentHTML('afterbegin', `<p class="wkv-form__ok" role="status"><span>${form.dataset.ok}</span></p>`);
    form.reset();
  } catch (err) {
    form.insertAdjacentHTML('afterbegin', `<div class="wkv-form__error" role="alert">${String(err.message).replace(/</g, '&lt;')}</div>`);
  }
  boton.disabled = false;
});

const precios = document.querySelectorAll('[data-wk-precio]');
const dolares = document.querySelectorAll('[data-wk-usd]');
if (precios.length || dolares.length) {
  // El e-book puede estar cargado con otro código ("somos-mitos"): se busca en su categoría
  const enCategoria = async () => {
    for (const categoria of ['ebooks', 'e-books']) {
      const r = await tienda.productos.listar({ categoria, porPagina: 5 }).catch(() => null);
      if (r?.items?.length) return r.items[0];
    }
    throw new Error('Sin e-book');
  };
  Promise.all([tienda.productos.uno(EBOOK).catch(enCategoria), tienda.info().catch(() => ({}))]).then(([p, info]) => {
    // Tipo de cambio del panel, en centésimos de peso por dólar (4000 = $ 40 por US$ 1). Sin él, solo la moneda del producto.
    const tc = Number(info.exchangeRate) || 0;
    const enMonedas = (cents) => (p.currency === 'USD'
      ? { usd: cents, uyu: tc ? Math.round((cents * tc) / 100) : null }
      : { uyu: cents, usd: tc ? Math.round((cents * 100) / tc) : null });
    const ahora = enMonedas(p.price);
    const antes = p.compareAtPrice > p.price ? enMonedas(p.compareAtPrice) : null;
    const fila = (el) => el.closest('.wkv-price__row, .wkv-buybar__opt');
    precios.forEach((el) => {
      if (ahora.uyu == null) { fila(el)?.setAttribute('hidden', ''); return; }
      el.textContent = tienda.formatear(ahora.uyu, 'UYU');
      if (antes?.uyu != null) el.closest('.wkv-price__row')?.insertAdjacentHTML('afterbegin', `<s>${tienda.formatear(antes.uyu, 'UYU')}</s>`);
    });
    dolares.forEach((el) => {
      if (ahora.usd == null) { fila(el)?.setAttribute('hidden', ''); return; }
      el.textContent = tienda.formatear(ahora.usd, 'USD');
    });
    document.querySelectorAll('[data-wk-usd-antes]').forEach((el) => {
      if (antes?.usd == null) return;
      el.textContent = tienda.formatear(antes.usd, 'USD');
      el.hidden = false;
    });
  }).catch(() => {
    // Sin el producto cargado en la tienda: se esconden los precios
    [...precios, ...dolares].forEach((el) => el.closest('.wkv-price__row, .wkv-buybar__opt')?.setAttribute('hidden', ''));
  });
}

// Linterna: una luz grande y difuminada que sigue al mouse por toda la página (sin punto en el centro).
// Usa las coordenadas que ya actualiza wkv.js (--wkv-lx / --wkv-ly).
document.head.insertAdjacentHTML('beforeend', `<style>
  @media (hover: hover) and (pointer: fine) {
    .wkv-lantern {
      background:
        radial-gradient(460px circle at var(--wkv-lx, 50%) var(--wkv-ly, -40%), rgb(146 210 245 / 0.13), rgb(146 210 245 / 0.06) 40%, rgb(146 210 245 / 0.02) 65%, transparent 80%),
        radial-gradient(1300px circle at var(--wkv-lx, 50%) var(--wkv-ly, -40%), transparent 35%, rgb(0 6 30 / 0.22) 100%) !important;
      mix-blend-mode: normal !important;
      filter: blur(12px);
    }
  }
</style>`);
