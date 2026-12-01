// Contacto (el mensaje llega al panel → Mensajes) y páginas legales del panel.
import { $, $$, app, esc, estado, flecha, titular } from '../ui/util.js';
import { tienda } from '../datos/tienda.js';
import { tarjetasContacto } from '../ui/marco.js';
import { PAIS_ENVIOS } from '../config.js';
import { aparecer } from '../anim/efectos.js';
import { constelacion } from '../anim/constelacion.js';
import { raices } from '../ui/piezas.js';

// Lo que acompaña a la mano de luces, según cuántos datos están completos (0 a 3)
const PISTAS = ['Escribí y mirá cómo despiertan las luces', 'Las luces empiezan a juntarse', 'Ya casi toma forma', 'Lista para enviar tu mensaje'];

/** @returns función para detener la animación (al salir de la página). */
export function contacto() {
  titular('Contacto');
  const datos = tarjetasContacto(estado.info.contact ?? {}, PAIS_ENVIOS);
  app.innerHTML = `
    <section class="wk-cielo wk-pagina wk-seccion wk-contacto">
      <div class="wk-cont wk-cont--ancho">
        <div class="wk-noche wk-contacto__bloque wk-con-raices">
          ${raices()}
          <canvas class="wk-contacto__luces" aria-hidden="true"></canvas>
          <div class="wk-contacto__escena">
            <div class="wk-cab" data-ver>
              <span class="wk-sobre">Contacto</span>
              <h1 class="wk-titulo">Escribile al <em>Walkiverso</em></h1>
              <p class="wk-bajada">¿Una duda sobre una pieza, un envío o un curso? ¿Un deseo para una futura criatura? Te leemos.</p>
            </div>
            <div class="wk-contacto__mano" aria-hidden="true"></div>
            <p class="wk-contacto__pista" aria-hidden="true"><i></i><span>${PISTAS[0]}</span></p>
          </div>
        <form class="wk-form wk-blanco wk-contacto__form" id="f-contacto" data-ver style="--d:1">
          <div class="wk-fila">
            <label class="wk-campo">Nombre<input name="name" autocomplete="name" required value="${esc(estado.cliente?.name ?? '')}"></label>
            <label class="wk-campo">Email<input name="email" type="email" required autocomplete="email" value="${esc(estado.cliente?.email ?? '')}"></label>
          </div>
          <label class="wk-campo">Mensaje<textarea name="message" required rows="6"></textarea></label>
          <button class="wk-btn wk-btn--tinta">Enviar mensaje ${flecha}</button>
          <p id="contacto-estado" role="status" class="wk-ok"></p>
        </form>
        </div>
        ${datos ? `<div class="wk-contacto__datos" data-ver>${datos}</div>` : ''}
      </div>
    </section>`;

  // Las luces siguen al formulario: cada dato completo junta más, y al escribir sale una chispa desde el campo
  const form = $('#f-contacto');
  const campos = $$('input, textarea', form);
  const luces = constelacion($('.wk-contacto__luces'), $('.wk-contacto__mano'));
  const pista = $('.wk-contacto__pista span'), bloque = $('.wk-contacto__bloque');
  let hasta = 0;
  const mirar = () => {
    const n = campos.filter((c) => c.value.trim() && c.checkValidity()).length;
    luces.nivel(n);
    bloque.dataset.nivel = n;
    pista.textContent = PISTAS[n];
    form.classList.toggle('is-lista', n === campos.length);
  };
  form.addEventListener('input', (e) => {
    mirar();
    if (performance.now() < hasta) return;
    hasta = performance.now() + 110;
    // La chispa asoma por el borde de la carta que da a la mano: el de la izquierda o, en celular, el de arriba
    const c = e.target.getBoundingClientRect(), f = form.getBoundingClientRect(), m = $('.wk-contacto__mano').getBoundingClientRect();
    if (f.left > m.right) luces.chispa(f.left + 6, c.top + Math.min(c.height, 60) / 2);
    else luces.chispa(c.left + c.width * (0.15 + Math.random() * 0.7), f.top + 6);
  });
  mirar();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const boton = e.target.querySelector('button');
    const estadoEl = $('#contacto-estado');
    boton.disabled = true;
    try {
      await tienda.contacto(Object.fromEntries(new FormData(e.target)));
      // El formulario se convierte en un sobre que se cierra y sale volando, y las luces se van con él (después vuelven)
      luces.soltar();
      pista.textContent = 'Allá va tu mensaje';
      form.classList.remove('is-lista');
      e.target.innerHTML = `
        <div class="wk-vuelo" role="status">
          <div class="wk-vuelo__cielo" aria-hidden="true">
            <span class="wk-vuelo__estela"></span>
            <svg class="wk-vuelo__sobre" viewBox="0 0 120 84" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
              <rect x="4" y="6" width="112" height="72" rx="8" fill="#fff"/>
              <path d="M6 74 46 44M114 74 74 44"/>
              <path class="wk-vuelo__solapa" d="M5 10 60 52 115 10" fill="#fff"/>
              <circle class="wk-vuelo__lacre" cx="60" cy="46" r="9" fill="currentColor" stroke="none"/>
            </svg>
          </div>
          <h2 class="wk-titulo wk-titulo--s">Tu mensaje ya va en camino</h2>
          <p>¡Gracias! Te respondemos pronto.</p>
        </div>`;
      return;
    } catch (err) { estadoEl.textContent = err.message; }
    boton.disabled = false;
  });
  aparecer(app);
  return luces.detener;
}

export async function legal(tipo) {
  const l = await tienda.legal(tipo);
  titular(l.title);
  app.innerHTML = `<section class="wk-papel wk-pagina wk-seccion"><article class="wk-cont wk-cont--angosto wk-prosa"><h1 class="wk-titulo wk-titulo--m">${esc(l.title)}</h1>${l.html}</article></section>`;
}
