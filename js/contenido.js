// Walkiverso · textos de fábrica de la web.
// Si la tienda trae textos propios desde el panel, reemplazan a estos (ver js/datos/textos.js y PANEL.md).
// Para cambiar un texto a mano se edita acá: el diseño no se toca.
// Lo marcado como PROVISORIO es texto de relleno para reemplazar.

export const HERO = {
  titulo: 'Arte, Magia <em>y</em> Folklore',
  texto: 'Criaturas y artefactos de fantasía oscura, nacidos del folklore, la mitología y la ficción.',
  cta: 'Explorar tienda',
  pista: 'Mové la luz: hay cosas escondidas',
  // Fotos de fondo del hero (opcional). Una sola queda fija; varias se van cruzando. Ej.: ['img/hero-1.jpg', 'img/hero-2.jpg']
  imagenes: [
    'img/criaturas-portada-mandragora-mandrake-harrypotter-halloween.webp',
    'img/objetos-portada-bitacora-diario-journal-halloween.webp',
    'img/criaturas-portada-minidragora-mandrake-harrypotter-halloween.webp',
  ],
};

/** Cinta en movimiento debajo del hero. */
export const CINTA = ['Criaturas con identidad', 'Artefactos misteriosos', 'Técnicas mixtas', 'Universo fantástico'];

export const CREACIONES = {
  sobre: 'Walkiverso',
  titulo: 'Las creaciones',
  texto: 'Todo nace de una historia, con materiales combinados y técnicas mixtas. Explorá el universo de Walkiver.',
  // `imagen`: foto de fondo de cada puerta. Sin imagen, el fondo va rotando entre las piezas.
  criaturas: { titulo: 'Criaturas', texto: 'Seres con nombre, historia y personalidad.', cta: 'Ver criaturas disponibles', imagen: 'img/fondo criaturas.webp' },
  artefactos: { titulo: 'Artefactos', texto: 'Artefactos misteriosos con mucho carácter.', cta: 'Ver artefactos disponibles', imagen: 'img/fondo artefactos.webp' },
};

/** Sección de duendes (del proyecto Milarko) y el sorteo. */
export const DUENDES = {
  especie: 'Duende',            // la especie que muestra la sección (como está cargada en el panel)
  imagen: '',                   // el logo de Milarko, en el círculo (vacío: un destello)
  sobre: 'Del bosque de Milarko',
  titulo: 'Los duendes buscan hogar',
  quedan: 'duendes buscan hogar',
  queda: 'duende busca hogar',
  texto: 'Dicen que no elegís a tu duende: es él quien te elige. ¿Te animás a probar?',
  azar: 'Que un duende me elija',
  otraVez: 'Probar otra vez',
  eligio: 'Te eligió',
  verTodos: 'Ver todos los duendes',
};

/** Pedile un deseo al Walkiverso. Las respuestas II y III son PROVISORIAS. */
export const DESEO = {
  sobre: 'Solicitudes',
  titulo: 'Pedile un deseo al Walkiverso',
  texto: 'Tus ideas pueden inspirar a las próximas criaturas y artefactos del taller.',
  cta: 'Solicitar una creación',
  items: [
    { q: '¿Cómo funcionan las solicitudes?', a: '<p>A través de este formulario podés enviarnos una solicitud para futuras creaciones del Walkiverso.</p><p>Cada creación es única: las criaturas se desarrollan por <strong>personajes</strong> y los artefactos por <strong>diseños</strong>. Por ese motivo no realizamos encargos personalizados ni aceptamos pagos anticipados.</p><p>Estos aportes nos ayudan a entender qué creaciones despiertan más interés dentro de la comunidad.</p>' },
    { q: '¿Qué pasa con las solicitudes?', a: '<p>Las leemos todas. No se responden una por una ni garantizan que la pieza se realice, pero las ideas que más se repiten suelen inspirar futuras creaciones.</p>' },
    { q: '¿Cómo enterarte si llega una nueva pieza?', a: '<p>Las nuevas piezas se anuncian en la tienda y en nuestras redes.</p>' },
  ],
};

export const SECCIONES = {
  criaturas: { sobre: 'Tienda', titulo: 'Criaturas', texto: 'Seres con nombre, historia y personalidad.', cta: 'Ver todas las criaturas' },
  artefactos: { sobre: 'Tienda', titulo: 'Artefactos', texto: 'Artefactos mágicos, decorativos y/o funcionales, nacidos de historias que todavía no terminamos de contar.', cta: 'Ver todos los artefactos' },
  destacadas: {
    sobre: 'Disponibles hoy',
    titulo: 'No las dejes <em>escapar</em>',
    texto: 'Cada obra es única en su momento. No trabajamos por encargos, así que si te gusta, no la dejes escapar: no sabemos cuándo volverá a estar disponible.',
  },
  buscadas: { sobre: 'Los que más piden', titulo: 'Los más buscados', cta: 'Ver toda la tienda' },
  // Se muestra en lugar de "Los más buscados" cuando ninguna pieza está marcada como más buscada
  ultimas: { sobre: 'Recién llegadas', titulo: 'Las últimas en llegar', cta: 'Ver toda la tienda' },
  universo: {
    sobre: 'El universo',
    pronto: 'Un territorio en desarrollo',
    titulo: 'Dónde las criaturas <em>cobran vida</em>',
    cta: 'Explorar Walkurio',
    ctaPronto: 'Próximamente',   // en lugar del botón, mientras Walkurio no esté publicado (js/config.js)
    texto: 'Un universo que crece con cada criatura, cada historia y cada nueva creación.',
  },
  // icono: un ícono de la web (i-ojo, i-sello…) o una imagen (silueta en PNG transparente; toma el color del círculo)
  diferencia: [
    { titulo: 'Una criatura', texto: 'Un ser con nombre, historia y personalidad.', icono: 'img/icono-criatura.png', cta: 'Ver criaturas', href: '/tienda?tipo=criatura' },
    { titulo: 'Un artefacto', texto: 'Un artefacto mágico decorativo y/o funcional.', icono: 'img/icono-artefacto.png', cta: 'Ver artefactos', href: '/tienda?tipo=artefacto' },
  ],
  tienda: { sobre: 'Tienda', titulo: 'Todas las criaturas y artefactos disponibles' },
};

/** Así nacen las criaturas. Para sumar un paso o un video alcanza con agregar un elemento: la sección crece sola. */
export const PROCESO = {
  sobre: 'El taller',
  titulo: 'Así nacen las criaturas',
  texto: 'De materiales inertes a una primera mirada.',
  orbe: 'Cómo se ve, qué características tiene, qué la hace especial.',
  despierta: 'Primera mirada.',
  // `texto` de cada paso: PROVISORIO. `imagen`: ruta de la foto (ver LEEME.md); sin imagen se muestra un marco de espera.
  pasos: [
    { nombre: 'Idea', texto: 'Todo empieza con una historia que pide un cuerpo.', imagen: '' },
    { nombre: 'Escultura', texto: 'La forma aparece a mano, volumen por volumen.', imagen: '' },
    { nombre: 'Diseño', texto: 'Se define cómo se ve y qué la vuelve reconocible.', imagen: '' },
    { nombre: 'Materiales', texto: 'Cartón, telas, alambre, hilos y materiales recuperados.', imagen: '' },
    { nombre: 'Detalles', texto: 'Texturas, color y pequeñas marcas que cuentan su pasado.', imagen: '' },
    { nombre: 'Personalidad', texto: 'Un gesto, una postura: ahí deja de ser un artefacto.', imagen: '' },
    { nombre: 'Criatura', texto: 'Abre los ojos. Ya tiene nombre.', imagen: '' },
  ],
};

/** Magia en movimiento: reels del taller. `video`: archivo .mp4 en la carpeta (ej. /video/reel-1.mp4) · `enlace`: link al reel
 *  en Instagram (se usa si no hay video) · `poster`: imagen de portada vertical. Sin video ni enlace, la tarjeta dice "Muy pronto". */
export const REELS = {
  sobre: 'Desde el taller',
  titulo: 'Magia en movimiento',
  texto: 'Así nacen las obras Walkiverso: desde la imaginación a su primera mirada.',
  items: [
    { titulo: 'Nace una mandrágora', etiqueta: 'Asomate al espejo', video: '', enlace: '', poster: '' },
    { titulo: 'Pintando a Sadybud', etiqueta: '', video: '', enlace: '', poster: '' },
    { titulo: 'Bitácora Corpus Vacuum', etiqueta: '', video: '', enlace: '', poster: '' },
    { titulo: 'Próximo reel', etiqueta: '', video: '', enlace: '', poster: '' },
    { titulo: 'Próximo reel', etiqueta: '', video: '', enlace: '', poster: '' },
  ],
};

/** Voces del Walkiverso. Los que tienen `ejemplo: true` son de muestra: reemplazarlos por testimonios reales antes de publicar. */
export const VOCES = {
  sobre: 'Quienes ya adoptaron',
  cta: 'Dejar mi comentario',
  titulo: 'Voces del Walkiverso',
  texto: 'Contanos qué te pareció.',
  items: [
    { nombre: 'Nombre', pais: 'Uruguay', pieza: 'Groompyroot', comentario: 'Acá va el comentario de quien adquirió la pieza: qué sintió al recibirla y dónde vive ahora.', imagen: '', ejemplo: true },
    { nombre: 'Nombre', pais: 'Argentina', pieza: 'Curso de la Academia', comentario: 'Acá va un segundo comentario, idealmente sobre un curso o un e-book.', imagen: '', ejemplo: true },
    { nombre: 'Nombre', pais: 'Uruguay', pieza: 'Bjorn', comentario: 'Acá va un tercer comentario, corto y concreto.', imagen: '', ejemplo: true },
  ],
};

export const WALKIVER = {
  sobre: 'Walkiver',
  cta: 'Conocer a Walkiver',
  titulo: 'Detrás de este universo creativo hay <em>un artista</em>',
  texto: 'Conocé a Walkiver, explorá sus videos mitológicos y adquirí su ebook “Somos Mitos” para comenzar a entender estas historias.',
  ebookHandle: 'somos-mitos-ebook',   // handle del producto del e-book en el panel
  imagen: '',                   // retrato de Walkiver (ver LEEME.md)
  // Página /walkiver. PROVISORIO: reemplazar por la biografía real.
  bio: [
    'Walkiver es el artista detrás del Walkiverso: imagina, esculpe y da nombre a cada criatura y a cada artefacto.',
    'Este espacio está reservado para su historia, contada por él.',
  ],
  videos: [],                   // [{ titulo, url }] videos mitológicos (YouTube)
};

export const ACADEMIA = {
  sobre: 'Cursos',
  cta: 'Ir a la Academia',
  titulo: 'Academia Walkiverso',
  subtitulo: 'El lugar donde nacen los monstruos.',
  texto: 'Aprendé en el taller de Walkiver.',
  mas: 'Próximamente más cursos',   // se muestra cuando hay un solo curso
};

export const FICHA = {
  // Lo que acompaña al botón de compra de una criatura o artefacto
  envios: 'Envíos a todo Uruguay',
  pagos: 'Pagá en cuotas',
  // La fila del certificado, debajo del bloque de compra (abre el detalle)
  certificado: 'Cada obra incluye certificado de autenticidad.',
  taller: 'Creación original de Walkiver',
  cuidadosTitulo: 'Cómo cuidarla',
  cuidados: 'Mantenela alejada de la humedad y del sol directo. Para limpiarla, alcanza con un pincel suave y seco. No la mojes ni utilices productos de limpieza sobre ella.',
};

export const FAQ = {
  sobre: 'Antes de adoptar',
  titulo: 'Las dudas más frecuentes',
  texto: 'Lo que más nos preguntan antes de adoptar una criatura.',
  items: [
    { q: '¿Qué medios de pago aceptan?', a: '<p>En Uruguay aceptamos <strong>Mercado Pago, tarjetas de crédito y débito, Abitab y Redpagos</strong>, con opciones de pago en cuotas.</p><p>Desde el exterior, los <strong>cursos y e-books</strong> pueden adquirirse mediante <strong>PayPal</strong>.</p>' },
    { q: '¿Hacen encargos personalizados?', a: '<p>No realizamos encargos personalizados ni aceptamos pagos por solicitudes.</p><p>Pero si soñás con una criatura o artefacto fantástico, podés pedirle un deseo al Walkiverso: tus ideas pueden inspirar futuras creaciones.</p>' },
    { q: '¿Con qué materiales están hechas?', a: '<p>Utilizamos una amplia variedad de materiales, como cartón, telas, alambre, PLA, acrílicos, hilos, cuerdas y diversos materiales reciclados, como ropa, accesorios y otros elementos.</p><p>Los materiales utilizados dependen del tipo de pieza —pieza Walkiverso o pieza única— y de las características de cada diseño.</p><p>Cada obra incluye una descripción de los materiales empleados, que también quedan registrados en su certificado de autenticidad.</p>' },
    { q: '¿Cómo cuido a mi criatura?', a: '<p>Mantenela alejada de la humedad y del sol directo.</p><p>Para limpiarla, alcanza con un pincel suave y seco.</p><p>No la mojes ni utilices productos de limpieza sobre ella.</p>' },
    { q: '¿Qué diferencia hay entre una pieza Walkiverso y una pieza única (OOAK)?', a: '<p>Las <strong>piezas Walkiverso</strong> representan personajes y artefactos que tienen una historia y un lugar dentro de Walkurio.</p><p>Tienen un nombre y un trasfondo propio que se mantiene vivo y continúa desarrollándose.</p><p>Cada cierto tiempo toman forma física en el taller mediante una combinación de impresión 3D y trabajo artesanal detallado.</p><p>Las <strong>piezas únicas (OOAK)</strong> son diseños nuevos y espontáneos de criaturas, artefactos u otras ideas que no forman parte de Walkurio.</p><p>Son oportunidades especiales para adquirir una obra única creada mediante técnicas tradicionales de escultura y desarrollada a lo largo de un proceso artesanal más extenso.</p>' },
    { q: '¿Cómo se realizan las piezas del Walkiverso?', a: '<p>Se crean mediante una combinación de tecnología y trabajo artesanal.</p><p>Su estructura base se reproduce mediante impresión 3D, utilizando el escaneado de la escultura física original, hecha a mano, y una posterior etapa de esculpido digital.</p><p>Después, cada pieza se trabaja artesanalmente realizando detalles, texturas y colores, utilizando materiales diversos como porcelana, telas, hilos y materiales reciclados, hasta conformar una obra fiel al diseño de la primera pieza que Walkiver creó con sus propias manos.</p>' },
    { q: '¿Las piezas traen certificado?', a: '<p>Sí.</p><p>Cada pieza incluye un certificado de autenticidad con:</p><ul><li>Nombre</li><li>Número de obra</li><li>Materiales utilizados</li><li>Sello de Walkiverso</li><li>Firma de Walkiver</li></ul>' },
    { q: '¿Hacen envíos?', a: '<p>Sí, realizamos envíos a todo Uruguay.</p><p>Por el momento, las piezas físicas no están disponibles para envío internacional, pero estamos trabajando para hacerlo posible.</p><p>Los cursos y e-books, en cambio, sí pueden adquirirse desde cualquier parte del mundo.</p>' },
  ],
};

export const PIE = { lema: 'Arte, Magia y Folklore.' };

/**
 * Walkurio: el planeta y sus dos lunas (js/paginas/walkurio.js). Las zonas se editan desde el panel ("Walkurio · Zonas").
 * Cada zona: id (sin espacios, va en la dirección), dentro (id de la zona que la contiene; vacío = primer nivel),
 * cuerpo (planeta, luna-1 o luna-2), lat y lon en grados (vacías en una luna entera), productos (handles separados
 * por comas: se muestran en la zona), enlace opcional y paisaje: cómo se ve de cerca una zona del último nivel
 * (montañas, bosque, selva, hielo, desierto, llanura o costa; vacío = según el mapa). Mientras el texto esté vacío o diga "a definir", la zona
 * muestra la marca "Por definir".
 * Para saber las coordenadas de un lugar: abrir /walkurio?ubicar y tocar el planeta.
 * Nombres y textos PROVISORIOS (descriptivos, sacados del mapa de referencia): Walkiver los reemplaza.
 */
// Paisaje de cerca de cada zona del último nivel (montañas, bosque, selva, hielo, desierto, llanura o costa)
const PAISAJES = {
  'cordillera-central': 'montañas', 'bosques-del-norte': 'bosque', 'llanuras-secas': 'desierto', 'tierras-del-este': 'llanura',
  'desierto-de-roca': 'desierto', 'selvas-del-este': 'selva', 'costa-sur': 'costa', 'sierra-de-la-isla': 'montañas',
  'valles-de-la-isla': 'bosque', 'las-cumbres': 'montañas', 'desierto-alto': 'desierto', 'costa-verde': 'selva',
  'bosques-frios': 'bosque frío', 'montanas-del-norte': 'montañas', 'sierra-del-noreste': 'montañas', 'costas-del-noreste': 'costa',
  'montanas-del-sur': 'montañas', 'glaciares': 'hielo',
};
const zona = (id, dentro, nombre, clima, lat, lon, texto = 'Texto a definir por Walkiver.', cuerpo = 'planeta') =>
  ({ id, dentro, cuerpo, nombre, clima, paisaje: PAISAJES[id] ?? '', texto, lat: String(lat), lon: String(lon), imagen: '', productos: '', enlaceUrl: '', enlaceTexto: '' });
export const WALKURIO = {
  titulo: 'Walkurio',
  texto: 'Un planeta para explorar. Giralo, acercate y elegí una zona para entrar.',
  ayuda: 'Arrastrá para girar · Rueda o pellizco para acercarte · Tocá una zona para entrar',
  zonas: [
    zona('continente-central', '', 'Continente central', 'Templado', 16, -14, 'Bosques al norte, llanuras secas al oeste y una cordillera que lo cruza en diagonal. Texto a definir por Walkiver.'),
    zona('bosques-del-norte', 'continente-central', 'Bosques del norte', 'Húmedo', 26, -30),
    zona('cordillera-central', 'continente-central', 'Cordillera central', 'Frío de altura', 12, -2),
    zona('llanuras-secas', 'continente-central', 'Llanuras secas', 'Árido', 6, -45),
    zona('tierras-del-este', 'continente-central', 'Tierras del este', 'Templado', 6, 20),
    zona('continente-del-sur', '', 'Continente del sur', 'Árido y selvático', -28, -12, 'Desierto de roca al oeste y selva cerrada al este. Texto a definir por Walkiver.'),
    zona('desierto-de-roca', 'continente-del-sur', 'Desierto de roca', 'Árido', -22, -40),
    zona('selvas-del-este', 'continente-del-sur', 'Selvas del este', 'Húmedo', -34, 8),
    zona('costa-sur', 'continente-del-sur', 'Costa sur', 'Templado', -44, -14),
    zona('isla-del-este', '', 'Isla del este', 'Húmedo', -8, 56, 'Una isla larga con una sierra en su costa este. Texto a definir por Walkiver.'),
    zona('sierra-de-la-isla', 'isla-del-este', 'Sierra de la isla', 'Frío de altura', -8, 62),
    zona('valles-de-la-isla', 'isla-del-este', 'Valles de la isla', 'Húmedo', -3, 55),
    zona('gran-cordillera', '', 'Gran cordillera del oeste', 'Seco y frío', 5, -112, 'Un continente atravesado de norte a sur por montañas. Texto a definir por Walkiver.'),
    zona('las-cumbres', 'gran-cordillera', 'Las cumbres', 'Helado', 15, -104),
    zona('desierto-alto', 'gran-cordillera', 'Desierto alto', 'Árido', 18, -128),
    zona('costa-verde', 'gran-cordillera', 'Costa verde', 'Húmedo', -18, -150),
    zona('tierras-del-norte', '', 'Tierras del norte', 'Frío', 50, 10, 'Bosques fríos y montañas que se pierden en el hielo. Texto a definir por Walkiver.'),
    zona('bosques-frios', 'tierras-del-norte', 'Bosques fríos', 'Frío', 44, 22),
    zona('montanas-del-norte', 'tierras-del-norte', 'Montañas del norte', 'Helado', 62, 5),
    zona('islas-del-noreste', '', 'Islas del noreste', 'Templado', 31, 127, 'Islas grandes con una sierra en el medio. Texto a definir por Walkiver.'),
    zona('sierra-del-noreste', 'islas-del-noreste', 'Sierra del noreste', 'Frío de altura', 32, 124),
    zona('costas-del-noreste', 'islas-del-noreste', 'Costas del noreste', 'Templado', 40, 116),
    zona('tierras-del-sur', '', 'Tierras del sur', 'Helado', -74, -43, 'Montañas y glaciares en el fondo del mundo. Texto a definir por Walkiver.'),
    zona('montanas-del-sur', 'tierras-del-sur', 'Montañas del sur', 'Helado', -62, -70),
    zona('glaciares', 'tierras-del-sur', 'Glaciares', 'Helado', -75, 11),
    zona('luna-mayor', '', 'Luna mayor', 'Sin aire', '', '', 'La más grande de las dos lunas de Walkurio. Texto a definir por Walkiver.', 'luna-1'),
    zona('region-luna-mayor', 'luna-mayor', 'Región de la luna mayor', 'Sin aire', 18, 0, 'Texto a definir por Walkiver.', 'luna-1'),
    zona('luna-menor', '', 'Luna menor', 'Helado', '', '', 'La más chica, cubierta de hielo. Texto a definir por Walkiver.', 'luna-2'),
    zona('region-luna-menor', 'luna-menor', 'Región de la luna menor', 'Helado', -10, 20, 'Región por definir en la luna menor: Walkiver decide qué hay acá, qué la hace distinta y quién la habita.', 'luna-2'),
  ],
};
