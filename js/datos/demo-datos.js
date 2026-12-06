// Datos de demostración (solo se usan fuera de la plataforma). Tienen la misma forma que entrega la plataforma.
// Las criaturas y artefactos son los reales, migrados de la tienda anterior (catalogo.js). El e-book y los cursos
// siguen siendo de relleno (nombres, precios y lecciones): en la tienda real se cargan en el panel.
import { CATALOGO } from './catalogo.js';

const HISTORIA = 'Acá va la historia de esta pieza: de dónde viene, qué la mueve y qué la hace especial. (Texto de ejemplo, se carga en el panel.)';
const DESCRIPCION = '<p>Descripción de ejemplo. En el panel se escribe cómo es la pieza: medidas, postura, carácter y todo lo que ayude a imaginarla en su nuevo hogar.</p>';

let n = 0;
/** Arma un producto con la forma de la plataforma. Precio en centésimos. */
function producto(title, { tipo, especie, clase, precio, stock = 1, unica = false, etiquetas = [], materiales = 'Cartón, telas, alambre, hilos, acrílicos', extra = {} }) {
  n += 1;
  const handle = title.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const fisica = tipo === 'Criatura' || tipo === 'Artefacto';
  return {
    id: `demo-${n}`, handle, title, description: DESCRIPCION, type: tipo, vendor: null,
    tags: [...(unica ? ['pieza-unica'] : []), ...etiquetas],
    categories: [tipo === 'Criatura' ? 'criaturas' : tipo === 'Artefacto' ? 'artefactos' : tipo === 'E-book' ? 'e-books' : 'cursos', ...(especie ? [`${especie.toLowerCase()}s`] : [])],
    attributes: {
      Tipo: tipo,
      ...(especie ? { Especie: especie } : {}),
      ...(clase ? { Clase: clase } : {}),
      ...(fisica ? { 'Técnica': unica ? 'Técnica tradicional' : 'Técnica mixta', Materiales: materiales, 'Número de obra': String(n).padStart(3, '0'), Historia: HISTORIA } : {}),
      ...extra,
    },
    currency: 'UYU', price: precio, priceMin: precio, priceMax: precio, compareAtPrice: null,
    available: stock > 0, image: null, images: [], video: null, options: [],
    variants: [{ id: `v-${n}`, title: '', options: [], sku: null, price: precio, compareAtPrice: null, available: stock > 0, stock: fisica ? stock : null, image: null, imageIndex: null }],
    metafields: {}, multiple: 1, wholesale: false, priceHidden: false, faq: [], related: [],
    createdAt: new Date(2026, 0, 40 - n).toISOString(),
  };
}

const PRODUCTOS_BASE = [
  ...CATALOGO,
  // ---- E-book y cursos de relleno (digitales: sin stock ni envío). Precios en centésimos de peso uruguayo. ----
  producto('Somos Mitos', { tipo: 'E-book', precio: 59000 }),
  producto('Curso 01', { tipo: 'Curso', precio: 240000, extra: { Nivel: 'Inicial', 'Duración': '6 lecciones' } }),
  producto('Curso 02', { tipo: 'Curso', precio: 360000, extra: { Nivel: 'Intermedio', 'Duración': '10 lecciones' } }),
  producto('Curso 03', { tipo: 'Curso', precio: 480000, extra: { Nivel: 'Avanzado', 'Duración': '14 lecciones' } }),
];

// El e-book usa el mismo código que la página de Walkiver (walkiver/plataforma.js)
// Como en el panel: cada pieza está en su categoría principal y en su subcategoría ("criaturas" y "criaturas-duendes");
// las piezas únicas, además, en la subcategoría OOAK
// Duendes y pixies son del emprendimiento anterior: piezas únicas (OOAK), en su propia categoría y no mezcladas con las criaturas
const OOAK = ['Duende', 'Pixie'];
const conCategorias = (p) => {
  if (OOAK.includes(p.attributes?.Especie)) return { ...p, categories: ['ooak'] };
  const [principal, ...resto] = p.categories;
  const hijas = resto.map((c) => `${principal}-${c}`);
  if (p.tags?.includes('pieza-unica')) hijas.push(`${principal}-ooak`);
  return { ...p, categories: [principal, ...hijas] };
};
export const PRODUCTOS = PRODUCTOS_BASE.map((p) => conCategorias(p.title === 'Somos Mitos' ? { ...p, handle: 'somos-mitos-ebook' } : p));

/** Categorías del panel de ejemplo, en su orden. Hay algunas vacías a propósito: la web no las muestra. */
export const CATEGORIAS = [
  ['criaturas', 'Criaturas'], ['criaturas-mandragoras', 'Mandrágoras', 'criaturas'], ['criaturas-minidragoras', 'Minidrágoras', 'criaturas'],
  ['criaturas-trolls', 'Trolls', 'criaturas'], ['artefactos', 'Artefactos'], ['artefactos-bitacoras', 'Bitácoras', 'artefactos'],
  ['artefactos-macetas', 'Macetas', 'artefactos'], ['ooak', 'OOAK'], ['ilustraciones', 'Ilustraciones'], ['e-books', 'E-books'], ['cursos', 'Cursos'],
];

const leccion = (i, total) => ({ id: `l${i}`, title: `Lección ${i} · título a definir`, section: i <= total / 2 ? 'Primera parte' : 'Segunda parte', locked: i > 1, preview: i === 1, done: false, embedUrl: null, videoUrl: null, html: i === 1 ? '<p>Esta es la vista previa de la primera lección. El contenido del curso se carga en el panel.</p>' : '', resources: [] });
export const CURSOS = PRODUCTOS.filter((p) => p.type === 'Curso').map((p, i) => {
  const total = [6, 10, 14][i];
  return {
    slug: p.handle, title: p.title,
    description: '<p>Descripción de ejemplo del curso: qué se aprende, para quién es y qué se necesita para empezar.</p>',
    lessonCount: total, access: false, progress: { done: 0, total },
    product: { handle: p.handle, variantId: p.variants[0].id, price: p.price, currency: p.currency, available: true, image: null },
    lessons: Array.from({ length: total }, (_, k) => leccion(k + 1, total)),
  };
});

export const INFO = {
  name: 'Walkiverso', currency: 'UYU', currencies: ['UYU'], exchangeRate: 4000, showConverted: false,
  logo: null, favicon: null, shareImage: null, colors: {},
  seo: { title: 'Walkiverso · Arte, Magia y Folklore', description: 'Criaturas y artefactos de fantasía oscura, nacidos del folklore, la mitología y la ficción.', noindex: false },
  analytics: {},
  // Redes de ejemplo: las reales se cargan en el panel → Contacto
  contact: { email: 'hola@ejemplo.com', instagram: 'https://www.instagram.com/', tiktok: 'https://www.tiktok.com/', youtube: 'https://www.youtube.com/' },
  announcement: null, cookies: null, legal: [],
  menus: { main: [], footer: [] },
  modules: { accounts: true, courses: true },
};

export const CHECKOUT = {
  // Los mismos medios que la plataforma. Efectivo solo con retiro (Opciones del checkout: shippingMethodIds)
  payments: [
    { method: 'mercadopago_wallet', label: 'Mercado Pago', online: true, shippingMethodIds: null },
    { method: 'bank_transfer', label: 'Transferencia bancaria', online: false, shippingMethodIds: null },
    { method: 'cash', label: 'Efectivo', online: false, shippingMethodIds: ['retiro'] },
    { method: 'paypal', label: 'PayPal', online: true, shippingMethodIds: null },
  ],
  shipping: [
    { id: 'envio', name: 'Envío a todo Uruguay', priceCents: 25000, freeOverCents: 500000, description: 'Embalaje a medida para que llegue entera', pickup: false, payOnDelivery: false },
    { id: 'dac', name: 'DAC (se paga al recibir)', priceCents: 0, freeOverCents: null, description: 'Agencia DAC', pickup: false, payOnDelivery: true },
    { id: 'retiro', name: 'Retiro en el taller', priceCents: 0, freeOverCents: null, description: 'Te escribimos para coordinar', pickup: true, pickupAddress: 'Montevideo (dirección de ejemplo)' },
  ],
  // Opciones del checkout: la cédula es obligatoria; empresa y quién recibe, opcionales
  fields: { document: 'required', company: 'optional', recipient: 'optional', phone: 'optional' },
  // Reglas de checkout (módulo): recargo del 10 % con Mercado Pago, sin contar el envío
  reglas: [{ paymentMethod: 'mercadopago_wallet', kind: 'surcharge', basisPoints: 1000, label: 'Recargo Mercado Pago (10 %)' }],
  cupones: { MAGIA: 10 },   // código de prueba: 10 % de descuento
};
