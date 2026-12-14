// Checkout en pasos: 1 · Tus datos → 2 · Entrega → 3 · Pago. Si el pedido es solo digital (cursos, e-books)
// o la tienda no tiene envíos cargados, el paso de entrega no aparece y quedan dos.
// Medios de pago y envíos: los que se habilitan en el panel. Los totales los calcula siempre la plataforma.
import { $, $$, app, esc, estado, flecha, icono, ir, plano, titular } from '../ui/util.js';
import { tienda } from '../datos/tienda.js';
import { catalogo, completar, conCursos, olvidarCatalogo } from '../datos/modelo.js';
import { PAIS_ENVIOS } from '../config.js';

const dinero = (c, moneda) => tienda.formatear(c, moneda);
const DETALLE_PAGO = { mercadopago_wallet: 'Tarjetas de crédito y débito, Abitab y Redpagos. Con cuotas.', paypal: 'Para cursos y e-books, desde cualquier país.' };
const NOMBRES = { datos: 'Tus datos', entrega: 'Entrega', pago: 'Pago' };
const DEPARTAMENTOS = ['Montevideo', 'Artigas', 'Canelones', 'Cerro Largo', 'Colonia', 'Durazno', 'Flores', 'Florida', 'Lavalleja', 'Maldonado',
  'Paysandú', 'Río Negro', 'Rivera', 'Rocha', 'Salto', 'San José', 'Soriano', 'Tacuarembó', 'Treinta y Tres'];

const pantalla = (titulo, texto, boton) => { app.innerHTML = `<section class="wk-papel wk-pagina wk-seccion"><div class="wk-cont wk-vacio"><h1 class="wk-titulo wk-titulo--m">${titulo}</h1>${texto ? `<p class="wk-bajada">${texto}</p>` : ''}${boton}</div></section>`; };

export async function checkout() {
  titular('Finalizar compra');
  const { info, cliente } = estado;
  const [carro, op, todo, cursos] = await Promise.all([tienda.carrito.ver(), tienda.checkout.opciones(), catalogo().catch(() => []),
    info.modules?.courses ? tienda.cursos.listar().catch(() => []) : []]);
  // Un curso no lleva envío: su producto se reconoce por el curso (aunque no se muestre en la tienda ni tenga tipo)
  const piezas = await conCursos(await completar(todo, carro.lines.map((l) => l.handle)).catch(() => todo), cursos).catch(() => todo);
  if (!carro.lines.length) return pantalla('Tu carrito está vacío', '', `<a class="wk-btn wk-btn--tinta" href="/tienda" data-link>Explorar tienda ${flecha}</a>`);
  if (!op.payments.length) return pantalla('Todavía no se puede comprar online', 'Escribinos y coordinamos tu pedido.', `<a class="wk-btn wk-btn--tinta" href="/contacto" data-link>Contacto ${flecha}</a>`);

  // ¿Hay piezas físicas? Cursos y e-books no llevan envío y se pueden comprar desde cualquier país.
  const tipoDe = (handle) => piezas.find((x) => x.handle === handle)?.tipo ?? 'criatura';
  const hayFisicas = carro.lines.some((l) => ['criatura', 'artefacto'].includes(tipoDe(l.handle)));
  const hayEntrega = hayFisicas && op.shipping.length > 0;
  const pasos = ['datos', ...(hayEntrega ? ['entrega'] : []), 'pago'];
  // PayPal es para cursos y e-books (ver FAQ). Si es el único medio habilitado, se muestra igual.
  const sinPaypal = op.payments.filter((p) => p.method !== 'paypal');
  const pagos = hayFisicas && sinPaypal.length ? sinPaypal : op.payments;
  // Opciones del checkout (panel): qué datos pedir. Cada uno: 'off' (no se pide), 'optional' o 'required'. null = lo de siempre
  const F = op.fields ?? {};
  const pide = (k, porDefecto = 'off') => F[k] ?? porDefecto;
  const opcional = (k) => (pide(k) === 'required' ? '' : ' <small>(opcional)</small>');
  const exige = (k) => (pide(k) === 'required' ? ' required' : '');

  const radio = (name, value, titulo, detalle, checked, extra = '') => `
    <label class="wk-radio"><input type="radio" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''} required>
      <span><strong>${esc(titulo)}</strong>${detalle ? `<small>${esc(detalle)}</small>` : ''}</span>${extra}</label>`;
  // Un envío que se paga al recibir no se cobra en la web: no es "Gratis"
  const precioEnvio = (e) => (e.payOnDelivery ? 'Se paga al recibir' : e.priceCents ? dinero(e.priceCents, op.currency) : 'Gratis');
  const acciones = (paso) => {
    const i = pasos.indexOf(paso);
    const sig = pasos[i + 1];
    return `<p class="wk-error" data-error role="alert"></p>
      <div class="wk-compra__acciones">
        ${i > 0 ? `<button type="button" class="wk-btn wk-btn--linea" data-ir="${pasos[i - 1]}">← Volver</button>` : '<a class="wk-enlace" href="/tienda" data-link>← Seguir mirando</a>'}
        ${sig ? `<button type="button" class="wk-btn wk-btn--tinta" data-ir="${sig}">Continuar a ${NOMBRES[sig].toLowerCase()} ${flecha}</button>`
          : `<button class="wk-btn wk-btn--tinta" id="confirmar">Confirmar pedido ${flecha}</button>`}
      </div>`;
  };

  app.innerHTML = `
    <section class="wk-papel wk-pagina wk-compra">
      <div class="wk-cont wk-compra__grilla">
        <div class="wk-compra__principal">
          <h1 class="wk-titulo wk-titulo--m">Finalizar compra</h1>
          <ol class="wk-escalones" aria-label="Pasos de la compra">
            ${pasos.map((p, i) => `<li><button type="button" data-escalon="${p}" disabled><span>${i + 1}</span>${NOMBRES[p]}</button></li>`).join('')}
          </ol>

          <form class="wk-form" id="compra" novalidate>
            <fieldset data-paso="datos">
              <legend tabindex="-1">Tus datos</legend>
              ${info.modules?.accounts && !cliente ? '<p class="wk-nota">¿Ya tenés cuenta? <a href="/cuenta" data-link>Ingresá</a> para ver tus pedidos.</p>' : ''}
              <label class="wk-campo">Nombre y apellido<input name="nombre" required autocomplete="name" value="${esc(cliente?.name ?? '')}"></label>
              <div class="wk-fila">
                <label class="wk-campo">Email<input name="email" type="email" required autocomplete="email" value="${esc(cliente?.email ?? '')}"></label>
                ${pide('phone', 'optional') !== 'off' ? `<label class="wk-campo">Teléfono${opcional('phone')}<input name="telefono" type="tel" autocomplete="tel"${exige('phone')} value="${esc(cliente?.phone ?? '')}"></label>` : ''}
              </div>
              ${pide('document') !== 'off' ? `<label class="wk-campo">Cédula de identidad${opcional('document')}<input name="documento" inputmode="numeric" autocomplete="off"${exige('document')}></label>` : ''}
              ${pide('company') !== 'off' ? `<div class="wk-fila">
                <label class="wk-campo">Razón social${opcional('company')}<input name="razonSocial" autocomplete="organization"${exige('company')}></label>
                <label class="wk-campo">RUT${opcional('company')}<input name="rut" inputmode="numeric" autocomplete="off"${exige('company')}></label>
              </div>` : ''}
              <label class="wk-campo">País<input name="pais" required autocomplete="country-name" value="${esc(PAIS_ENVIOS)}">
                ${hayFisicas ? `<small>Por ahora las piezas físicas se envían solo dentro de ${esc(PAIS_ENVIOS)}.</small>` : '<small>Cursos y e-books se pueden comprar desde cualquier país.</small>'}</label>
              ${info.modules?.birthday && !cliente?.birthDate ? `<label class="wk-campo">Tu fecha de nacimiento <small>(opcional: te mandamos un regalo el día de tu cumpleaños)</small>
                <input name="nacimiento" type="date" min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" autocomplete="bday"></label>` : ''}
              <div data-campos-compra></div>
              ${acciones('datos')}
            </fieldset>

            ${hayEntrega ? `<fieldset data-paso="entrega" hidden>
              <legend tabindex="-1">Entrega</legend>
              <div class="wk-radios">${op.shipping.map((e, i) => radio('envio', e.id, e.name, [e.description, e.pickupAddress ? `Se retira en ${e.pickupAddress}` : '', e.freeOverCents && !e.payOnDelivery ? `Gratis desde ${dinero(e.freeOverCents, op.currency)}` : ''].filter(Boolean).join(' · '), i === 0, `<b>${precioEnvio(e)}</b>`)).join('')}</div>
              ${op.shipping.some((e) => e.dacHome) ? `<div class="wk-dac-modo" id="dac-modo" role="radiogroup" aria-labelledby="dac-modo-titulo" hidden><p class="wk-dac-modo__titulo" id="dac-modo-titulo">¿Cómo lo querés recibir?</p><div class="wk-radios wk-dac-modo__opciones">${radio('modoDac', 'domicilio', 'Envío a domicilio', 'Lo recibís en tu casa', true)}${radio('modoDac', 'agencia', 'Retiro en agencia DAC', 'Lo retirás en la agencia que elijas', false)}</div></div>` : ''}
              ${op.dacAgencies?.length ? `<div id="agencia-caja" class="wk-form" hidden>
                <div class="wk-fila">
                  <label class="wk-campo">Departamento<select name="agenciaDepto"><option value="">Elegí</option></select></label>
                  <label class="wk-campo">Agencia DAC<select name="agencia" disabled><option value="">Elegí el departamento</option></select></label>
                </div>
                <p class="wk-agencia" id="agencia-info" hidden></p>
              </div>` : ''}
              <div id="direccion-caja" class="wk-form">
                <label class="wk-campo">Dirección<input name="direccion" autocomplete="street-address" placeholder="Calle, número y apartamento" value="${esc(cliente?.address ?? '')}"></label>
                <div class="wk-fila">
                  <label class="wk-campo">Ciudad<input name="ciudad" autocomplete="address-level2" value="${esc(cliente?.city ?? '')}"></label>
                  <label class="wk-campo">Departamento<select name="departamento" autocomplete="address-level1"><option value="">Elegí</option>${DEPARTAMENTOS.map((x) => `<option>${x}</option>`).join('')}</select></label>
                </div>
              </div>
              ${pide('recipient') !== 'off' ? `<div class="wk-fila" id="recibe-caja">
                <label class="wk-campo">¿Quién recibe?${opcional('recipient')}<input name="recibeNombre" autocomplete="off"${exige('recipient')}></label>
                <label class="wk-campo">Teléfono de quien recibe${opcional('recipient')}<input name="recibeTelefono" type="tel" autocomplete="off"></label>
              </div>` : ''}
              <label class="wk-campo">Nota para el pedido <small>(opcional)</small><textarea name="nota" rows="2"></textarea></label>
              ${acciones('entrega')}
            </fieldset>` : ''}

            <fieldset data-paso="pago" hidden>
              <legend tabindex="-1">Pago</legend>
              <div class="wk-repaso" id="repaso"></div>
              <div class="wk-radios" id="pagos"></div>
              <label class="wk-campo">Código de descuento <small>(opcional)</small>
                <span class="wk-pegado"><input name="cupon" autocomplete="off" autocapitalize="characters"><button type="button" class="wk-btn wk-btn--linea" id="aplicar">Aplicar</button></span></label>
              ${info.modules?.giftCards ? `<label class="wk-campo">Tarjeta de regalo <small>(opcional)</small>
                <span class="wk-pegado"><input name="tarjeta" autocomplete="off" autocapitalize="characters" placeholder="REGALO-..."><button type="button" class="wk-btn wk-btn--linea" id="aplicar-tarjeta">Usar</button></span></label>` : ''}
              ${acciones('pago')}
            </fieldset>
          </form>
        </div>

        <details class="wk-resumen" id="resumen-caja">
          <summary><span>Tu pedido <small>(${carro.itemCount})</small></span><b id="resumen-total"></b></summary>
          <div class="wk-resumen__lineas">
            ${carro.lines.map((l) => `<div class="wk-resumen__linea">
              <span class="wk-resumen__arte">${l.image ? `<img src="${esc(l.image.sizes?.['320'] ?? l.image.url)}" alt="" loading="lazy">` : '<span class="wk-arte wk-arte--espera"><span class="wk-arte__glifo"></span></span>'}<i>${l.quantity}</i></span>
              <span><strong>${esc(l.title)}</strong>${l.variantTitle ? `<small>${esc(l.variantTitle)}</small>` : ''}</span>
              <b>${dinero(l.total, carro.currency)}</b></div>`).join('')}
          </div>
          <dl class="wk-totales" id="totales" aria-live="polite"></dl>
          <p class="wk-resumen__cert">${icono('i-sello')}Cada obra viaja con su certificado de autenticidad.</p>
        </details>
      </div>
    </section>`;

  const form = $('#compra');
  const resumenCaja = $('#resumen-caja');
  resumenCaja.open = window.innerWidth >= 900;
  const datos = () => Object.fromEntries(new FormData(form));
  const envioDe = (id) => op.shipping.find((e) => e.id === id);
  // Envío a agencia DAC (módulo de la plataforma): en vez de la dirección se elige departamento y agencia
  // Si el envío deja elegir (dacHome), es a agencia solo cuando el cliente elige "Retiro en agencia DAC"
  const esAgencia = () => { const e = hayEntrega && envioDe(datos().envio); return !!e?.dacAgency && (!e.dacHome || datos().modoDac === 'agencia'); };
  const conEnvio = () => hayEntrega && !envioDe(datos().envio)?.pickup;
  const conDireccion = () => conEnvio() && !esAgencia();
  const agencias = op.dacAgencies ?? [];
  const agenciaDe = (code) => agencias.find((a) => String(a.code) === String(code));
  /** Departamentos con agencia; si el envío llega solo a algunos, solo esos. */
  function pintarDeptos() {
    const sel = form.agenciaDepto;
    if (!sel) return;
    const permitidos = envioDe(datos().envio)?.regions;
    const deptos = [...new Set(agencias.map((a) => a.department))].filter((x) => !permitidos || permitidos.includes(x));
    const antes = sel.value;
    sel.innerHTML = `<option value="">Elegí</option>${deptos.map((x) => `<option${x === antes ? ' selected' : ''}>${esc(x)}</option>`).join('')}`;
    if (deptos.length === 1) sel.value = deptos[0];
    pintarAgencias();
  }
  function pintarAgencias() {
    const sel = form.agencia;
    if (!sel) return;
    const depto = form.agenciaDepto.value;
    const lista = agencias.filter((a) => a.department === depto);
    const antes = sel.value;
    sel.disabled = !lista.length;
    sel.innerHTML = lista.length
      ? `<option value="">Elegí la agencia</option>${lista.map((a) => `<option value="${a.code}"${String(a.code) === antes ? ' selected' : ''}>${esc(a.name)}${a.city && a.city !== a.department && a.city !== a.name ? ` (${esc(a.city)})` : ''}</option>`).join('')}`
      : '<option value="">Elegí el departamento</option>';
    if (lista.length === 1) sel.value = String(lista[0].code);
    infoAgencia();
  }
  function infoAgencia() {
    const caja = $('#agencia-info');
    if (!caja) return;
    const a = agenciaDe(form.agencia?.value);
    caja.hidden = !a;
    caja.innerHTML = a ? `<strong>${esc(a.address || a.name)}</strong>${a.city ? `, ${esc(a.city)}` : ''}${a.hours ? `<br><small>${esc(a.hours).replace(/\n/g, ' · ')}</small>` : ''}` : '';
  }
  function cajasEntrega() {
    if (!hayEntrega) return;
    $('#direccion-caja').hidden = !conDireccion();
    const modo = $('#dac-modo');
    if (modo) modo.hidden = !envioDe(datos().envio)?.dacHome;
    const ag = $('#agencia-caja');
    if (ag) { ag.hidden = !esAgencia(); if (esAgencia()) pintarDeptos(); }
    const recibe = $('#recibe-caja');
    if (recibe) recibe.hidden = !conEnvio();
  }
  let cupon = '';
  // Tarjeta de regalo (módulo): paga todo o parte; lo que falta se paga con el medio elegido
  let tarjeta = '';
  let actual = 'datos';
  let alcanzado = 0;

  const pedir = () => {
    const d = datos();
    return tienda.checkout.confirmar({
      metodoPago: d.pago, envio: hayEntrega ? d.envio : null, cupon: cupon || null, tarjetaRegalo: tarjeta || null,
      departamento: conDireccion() ? d.departamento || null : null, // envío por zona (módulo)
      agenciaDac: esAgencia() ? Number(d.agencia) || null : null, // la dirección del pedido la pone la plataforma con la agencia
      direccion: conDireccion() ? [d.direccion, d.ciudad, d.departamento, d.pais].filter(Boolean).join(', ') : d.pais,
      nota: d.nota,
      cliente: { nombre: d.nombre, email: d.email, telefono: d.telefono || null, documento: d.documento || null, nacimiento: d.nacimiento || null }, volver: '/pedido',
      // Opciones del checkout (panel): empresa para la factura y quién recibe el envío
      empresa: d.razonSocial || d.rut ? { razonSocial: d.razonSocial || '', rut: d.rut || '' } : null,
      recibe: conEnvio() && d.recibeNombre ? { nombre: d.recibeNombre, telefono: d.recibeTelefono || null } : null,
    });
  };
  // Tarjeta en el paso de pago (módulo "Tarjeta dentro de la web" del panel): al elegir Mercado Pago, el formulario
  // oficial aparece acá mismo en lugar de "Confirmar pedido". El pedido se crea recién al apretar "Pagar".
  // Sin el módulo, o si el formulario no se puede mostrar, queda el botón de siempre (lleva a Mercado Pago).
  const enLaWeb = (m) => m === 'mercadopago_wallet' && !!op.payments.find((p) => p.method === m)?.embedded && typeof tienda.checkout.pagarEnLaWeb === 'function';
  let total = 0;
  let pago = null;
  let montando = false;
  let creado = false;
  let sinFormulario = false;
  async function pasoPago() {
    if (montando || sinFormulario || creado) return;
    if (actual !== 'pago' || !enLaWeb(datos().pago) || !total) {
      pago?.destruir();
      pago = null;
      $('#confirmar').hidden = false;
      return;
    }
    if (pago) { pago.actualizar({ totalCents: total }); return; }
    montando = true;
    try {
      pago = await tienda.checkout.pagarEnLaWeb('#pago-paso', {
        totalCents: total, email: datos().email || null, crearPedido: pedir,
        // Pedido creado: la colección ya quedó vacía, así que los pasos anteriores no se pueden cambiar más
        alCrear: () => {
          creado = true;
          olvidarCatalogo();
          const caja = $('#pago-paso'); // el formulario de Mercado Pago queda dentro del nuestro: ese no se desactiva
          $$('input, select, textarea, button', form).filter((el) => !caja?.contains(el)).forEach((el) => { el.disabled = true; });
          $$('[data-escalon]').forEach((b) => { b.disabled = true; });
        },
        alAprobar: ({ token }) => ir(`/pedido?pedido=${encodeURIComponent(token)}`),
        alPendiente: ({ token }) => ir(`/pedido?pedido=${encodeURIComponent(token)}`),
      });
      $('#confirmar').hidden = true;
    } catch { pago = null; sinFormulario = true; $('#confirmar').hidden = false; } // no se pudo mostrar: queda el botón de siempre
    montando = false;
    pasoPago(); // por si eligió otro medio, volvió un paso o cambió el total mientras cargaba
  }

  /**
   * Medios de pago del paso 3. Con las Opciones del checkout del panel, un medio puede servir solo con ciertos envíos
   * (ej.: efectivo solo con retiro): se muestran los que sirven con el envío elegido y, si el marcado deja de servir, se marca otro.
   */
  function pintarPagos() {
    const envio = hayEntrega ? datos().envio : null;
    const sirven = pagos.filter((p) => !p.shippingMethodIds || (envio && p.shippingMethodIds.includes(envio)));
    const marcado = datos().pago;
    // Ninguno marcado de entrada (salvo que haya uno solo): el formulario de Mercado Pago se abre recién al elegirlo, debajo de su opción
    const elegido = sirven.some((p) => p.method === marcado) ? marcado : sirven.length === 1 ? sirven[0].method : null;
    pago?.destruir();
    pago = null;
    $('#pagos').innerHTML = sirven.length
      ? sirven.map((p) => `<div class="wk-pago">${radio('pago', p.method, p.label, DETALLE_PAGO[p.method] ?? (p.online ? 'Pagás online de forma segura.' : ''), p.method === elegido)}${enLaWeb(p.method) ? '<div id="pago-paso" class="wk-pago__mas"></div>' : ''}</div>`).join('')
      : `<p class="wk-nota">${hayEntrega ? 'Con esta forma de entrega no hay medios de pago disponibles. Volvé y elegí otra.' : 'No hay medios de pago disponibles para esta compra.'}</p>`;
  }

  async function cotizar() {
    const d = datos();
    // Sin medio elegido todavía, se cotiza con el primero que sirve y se muestra el total sin su recargo o descuento
    const envioElegido = hayEntrega ? d.envio : null;
    const medio = d.pago || pagos.find((p) => !p.shippingMethodIds || (envioElegido && p.shippingMethodIds.includes(envioElegido)))?.method;
    if (!medio) return false;
    try {
      const t = await tienda.checkout.cotizar({ metodoPago: medio, envio: hayEntrega ? d.envio : null, cupon: cupon || null, tarjetaRegalo: tarjeta || null, departamento: conDireccion() ? d.departamento || null : null, agenciaDac: esAgencia() ? Number(d.agencia) || null : null });
      if (!d.pago && t.paymentAdjustCents) {
        t.totalCents -= t.paymentAdjustCents;
        if (t.amountDueCents != null) t.amountDueCents -= t.paymentAdjustCents;
        t.paymentAdjustCents = 0;
      }
      $('#totales').innerHTML = `
        <div><dt>Subtotal</dt><dd>${dinero(t.subtotalCents, t.currency)}</dd></div>
        ${(t.promotions ?? []).map((p) => `<div><dt>${esc(p.name)}</dt><dd>− ${dinero(p.cents, t.currency)}</dd></div>`).join('')}
        ${t.discountCents ? `<div><dt>Cupón ${esc(t.coupon ?? '')}</dt><dd>− ${dinero(t.discountCents, t.currency)}</dd></div>` : ''}
        ${t.shippingMethod ? `<div><dt>${esc(t.shippingMethod)}</dt><dd>${t.shippingPending ? '<small>Elegí el departamento</small>' : t.shippingOnDelivery ? 'Se paga al recibir' : t.shippingCents ? dinero(t.shippingCents, t.currency) : 'Gratis'}</dd></div>` : ''}
        ${t.paymentAdjustCents ? `<div><dt>${esc(t.paymentAdjustLabel || 'Ajuste por medio de pago')}</dt><dd>${t.paymentAdjustCents < 0 ? '− ' : ''}${dinero(Math.abs(t.paymentAdjustCents), t.currency)}</dd></div>` : ''}
        <div class="wk-totales__total"><dt>Total</dt><dd>${dinero(t.totalCents, t.currency)}</dd></div>
        ${t.giftCardCents ? `<div><dt>Tarjeta de regalo</dt><dd>− ${dinero(t.giftCardCents, t.currency)}</dd></div><div class="wk-totales__total"><dt>A pagar</dt><dd>${dinero(t.amountDueCents, t.currency)}</dd></div>` : ''}`;
      $('#resumen-total').textContent = dinero(t.amountDueCents ?? t.totalCents, t.currency);
      total = t.amountDueCents ?? t.totalCents; // con tarjeta de regalo, se cobra lo que falta
      pasoPago();
      return true;
    } catch (e) {
      if (cupon) { cupon = ''; form.cupon.value = ''; }
      if (tarjeta) { tarjeta = ''; form.tarjeta.value = ''; }
      $(`[data-paso="${actual}"] [data-error]`).textContent = e.message;
      return false;
    }
  }

  /** Revisa los campos del paso. Marca el primero que falte y dice qué pasa. */
  function valido(paso) {
    const caja = $(`[data-paso="${paso}"]`);
    const aviso = $('[data-error]', caja);
    aviso.textContent = '';
    if (paso === 'entrega') {
      ['direccion', 'ciudad'].forEach((c) => { form[c].required = conDireccion(); });
      ['agenciaDepto', 'agencia'].forEach((c) => { if (form[c]) form[c].required = esAgencia(); });
    }
    const falta = $$('input, select, textarea', caja).find((i) => !i.checkValidity());
    if (falta) { falta.focus(); falta.reportValidity?.(); aviso.textContent = falta.name === 'pago' ? 'Elegí cómo vas a pagar.' : 'Revisá los datos marcados.'; return false; }
    if (paso === 'datos' && hayFisicas && plano(form.pais.value) !== plano(PAIS_ENVIOS)) {
      aviso.textContent = `Por ahora las piezas físicas solo se envían dentro de ${PAIS_ENVIOS}. Los cursos y e-books sí se pueden comprar desde cualquier país.`;
      form.pais.focus();
      return false;
    }
    return true;
  }

  function repaso() {
    const d = datos();
    const envio = hayEntrega ? envioDe(d.envio) : null;
    $('#repaso').innerHTML = `
      <div><span>Contacto</span><p>${esc(d.nombre)} · ${esc(d.email)}</p><button type="button" data-ir="datos">Cambiar</button></div>
      ${envio ? `<div><span>Entrega</span><p>${esc(envio.name)}${envio.pickup ? '' : esAgencia() ? ` · ${esc((() => { const a = agenciaDe(d.agencia); return a ? `Agencia ${a.name}: ${a.address}` : ''; })())}` : ` · ${esc([d.direccion, d.ciudad, d.departamento].filter(Boolean).join(', '))}`}</p><button type="button" data-ir="entrega">Cambiar</button></div>` : ''}`;
  }

  function mostrar(paso, { foco = true } = {}) {
    actual = paso;
    alcanzado = Math.max(alcanzado, pasos.indexOf(paso));
    $$('[data-paso]', form).forEach((f) => { f.hidden = f.dataset.paso !== paso; });
    $$('[data-escalon]').forEach((b, i) => {
      b.disabled = i > alcanzado;
      b.classList.toggle('is-hecho', i < pasos.indexOf(paso));
      if (b.dataset.escalon === paso) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    if (paso === 'pago') repaso();
    if (foco) {
      $(`[data-paso="${paso}"] legend`).focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
  }
  /** Para avanzar hay que completar los pasos anteriores; volver atrás siempre se puede. */
  function irA(paso) {
    if (creado) return;
    const destino = pasos.indexOf(paso);
    for (let i = pasos.indexOf(actual); i < destino; i++) {
      if (!valido(pasos[i])) { if (pasos[i] !== actual) mostrar(pasos[i]); return; }
    }
    mostrar(paso);
    pasoPago();
    cotizar();
  }

  app.querySelector('.wk-compra').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir], [data-escalon]');
    if (b) irA(b.dataset.ir ?? b.dataset.escalon);
  });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'envio') { cajasEntrega(); pintarPagos(); cotizar(); }
    if (e.target.name === 'modoDac') { cajasEntrega(); cotizar(); $('[data-paso="entrega"] [data-error]').textContent = ''; }
    if (e.target.name === 'agenciaDepto') { pintarAgencias(); cotizar(); }
    if (e.target.name === 'agencia') { infoAgencia(); cotizar(); if (e.target.value) $('[data-paso="entrega"] [data-error]').textContent = ''; }
    if (e.target.name === 'departamento') cotizar(); // el envío puede costar distinto según el departamento
    if (e.target.name === 'pago') cotizar();
  });
  // Enter en un campo avanza al paso siguiente en vez de confirmar antes de tiempo
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    if (actual === 'pago') { if (e.target.closest('#pago-paso')) e.preventDefault(); return; } // Enter en la tarjeta no confirma el pedido
    e.preventDefault();
    irA(pasos[pasos.indexOf(actual) + 1]);
  });
  $('#aplicar').addEventListener('click', async () => {
    cupon = form.cupon.value.trim();
    $('[data-paso="pago"] [data-error]').textContent = '';
    await cotizar();
  });
  $('#aplicar-tarjeta')?.addEventListener('click', async () => {
    tarjeta = form.tarjeta.value.trim();
    $('[data-paso="pago"] [data-error]').textContent = '';
    await cotizar();
  });
  // Carritos abandonados (módulo): al salir del campo de email se avisa a la tienda. Con el módulo apagado no hace nada.
  if (info.modules?.abandonedCarts) {
    form.email.addEventListener('blur', () => {
      if (form.email.value.includes('@')) tienda.checkout.contacto({ email: form.email.value.trim(), nombre: form.nombre.value.trim(), volver: '/checkout' });
    });
  }

  form.addEventListener('submit', async (e) => {
    if (e.target !== form) return; // el formulario de Mercado Pago maneja lo suyo
    e.preventDefault();
    if (actual !== 'pago') { irA('pago'); return; }
    if (pago || creado) return; // con el formulario de Mercado Pago a la vista, el pedido se crea al apretar "Pagar"
    if (!pasos.every(valido)) return;
    const aviso = $('[data-paso="pago"] [data-error]');
    const boton = $('#confirmar');
    boton.disabled = true;
    aviso.textContent = '';
    try {
      const r = await pedir();
      olvidarCatalogo();   // la pieza ya encontró hogar
      // Mercado Pago con el módulo "Tarjeta dentro de la web" (si el formulario no se pudo mostrar acá): se paga en la página del pedido.
      // PayPal, o Mercado Pago sin el módulo: a pagar en la pasarela, como siempre.
      // Si no, al pedido con las instrucciones.
      if (r.payUrl && !(r.embedded && typeof tienda.checkout.pagarEnLaWeb === 'function')) { location.href = r.payUrl; return; }
      ir(`/pedido?pedido=${encodeURIComponent(r.token)}`);
    } catch (err) { aviso.textContent = err.message; boton.disabled = false; }
  });

  cajasEntrega();
  pintarPagos();
  mostrar('datos', { foco: false });
  cotizar();
}

/** Seguimiento del envío (módulo Empresas de envío). */
const ESTADO_ENVIO = { ready: 'Preparando el envío', in_transit: 'En camino', delivered: 'Entregado', returned: 'Devuelto' };

/** El pedido, con el código privado que vuelve en la dirección (?pedido=...). Si se pagó online, la plataforma lo confirma. */
export async function pedido(token) {
  if (!token) throw new Error('404');
  const o = await tienda.checkout.pedido(token);
  olvidarCatalogo();
  titular(`Pedido #${o.number}`);
  const pagado = o.paymentStatus === 'paid';
  const cancelado = o.status === 'cancelled';
  app.innerHTML = `
    <section class="wk-cielo wk-pagina wk-seccion wk-pedido">
      <div class="wk-cont wk-cont--angosto">
        <span class="wk-pedido__ojo ${cancelado ? '' : 'is-despierta'}" aria-hidden="true">${icono('i-ojo')}</span>
        <span class="wk-sobre">Pedido #${o.number}</span>
        <h1 class="wk-titulo">${cancelado ? 'Pedido cancelado' : pagado ? '¡Ya tiene <em>hogar</em>!' : '¡Recibimos tu <em>pedido</em>!'}</h1>
        <p class="wk-bajada">${esc(o.paymentLabel ?? '')} · ${cancelado ? 'cancelado' : pagado ? 'pagado' : 'pendiente de pago'}</p>
        ${o.instructions && !cancelado ? `<div class="wk-pedido__caja"><strong>Cómo pagar</strong><p>${esc(o.instructions).replace(/\n/g, '<br>')}</p></div>` : ''}
        <div id="pago-web" class="wk-pedido__pago"></div>
        ${o.payUrl ? `<p id="pago-link"><a class="wk-btn wk-btn--luz" href="${esc(o.payUrl)}">Pagar ahora ${flecha}</a></p>` : ''}
        ${o.expiresAt && !pagado && !cancelado ? `<p class="wk-nota">Tenés tiempo para pagar hasta el ${new Date(o.expiresAt).toLocaleString('es-UY', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Después el pedido se cancela solo.</p>` : ''}
        <div class="wk-pedido__caja">
          ${o.lines.map((l) => `<div class="wk-pedido__linea"><span>${l.quantity} × ${esc(l.title)}${l.variantTitle ? ` <small>${esc(l.variantTitle)}</small>` : ''}</span><strong>${dinero(l.totalCents, o.currency)}</strong></div>`).join('')}
          <dl class="wk-totales">
            ${o.shippingMethod ? `<div><dt>${esc(o.shippingMethod)}</dt><dd>${o.shippingOnDelivery ? 'Se paga al recibir' : o.shippingCents ? dinero(o.shippingCents, o.currency) : 'Gratis'}</dd></div>` : ''}
            ${o.paymentAdjustCents ? `<div><dt>${esc(o.paymentAdjustLabel || (o.paymentAdjustCents < 0 ? 'Descuento por medio de pago' : 'Recargo por medio de pago'))}</dt><dd>${o.paymentAdjustCents < 0 ? '− ' : ''}${dinero(Math.abs(o.paymentAdjustCents), o.currency)}</dd></div>` : ''}
            ${o.promotionCents ? `<div><dt>${esc(o.promotionLabel || 'Promoción')}</dt><dd>− ${dinero(o.promotionCents, o.currency)}</dd></div>` : ''}
            ${o.discountCents ? `<div><dt>Descuento</dt><dd>− ${dinero(o.discountCents, o.currency)}</dd></div>` : ''}
            <div class="wk-totales__total"><dt>Total</dt><dd>${dinero(o.totalCents, o.currency)}</dd></div>
            ${o.giftCardCents ? `<div><dt>Tarjeta de regalo ${esc(o.giftCardCode || '')}</dt><dd>− ${dinero(o.giftCardCents, o.currency)}</dd></div><div class="wk-totales__total"><dt>${pagado ? 'Pagado' : 'A pagar'}</dt><dd>${dinero(o.amountDueCents, o.currency)}</dd></div>` : ''}
          </dl>
        </div>
        ${/^Agencia DAC /.test(o.shippingAddress ?? '') ? `<div class="wk-pedido__caja"><strong>Retirás en</strong><p>${esc(o.shippingAddress.replace(/ \(n\.º \d+\)/, ''))}</p></div>` : ''}
        ${o.pickupAddress || o.pickupTime ? `<div class="wk-pedido__caja"><strong>Retiro</strong><p>${esc([o.pickupAddress, o.pickupTime].filter(Boolean).join(' · '))}</p></div>` : ''}
        ${o.customFields?.length ? `<div class="wk-pedido__caja">${o.customFields.map((c) => `<p><strong>${esc(c.label)}:</strong> ${esc(c.value)}</p>`).join('')}</div>` : ''}
        ${o.shipments?.length ? `<div class="wk-pedido__caja"><strong>Tu envío</strong>${o.shipments.map((s) => `
          <p>${esc(s.carrier)} · ${ESTADO_ENVIO[s.status] ?? ''}${s.trackingNumber ? ` · Guía <b>${esc(s.trackingNumber)}</b>` : ''}
          ${s.trackingUrl ? ` <a href="${esc(s.trackingUrl)}" target="_blank" rel="noopener">Seguir mi envío</a>` : ''}</p>`).join('')}</div>` : ''}
        ${o.customerEmail ? `<p class="wk-nota">Te escribimos a <strong>${esc(o.customerEmail)}</strong> con las novedades de tu pedido.</p>` : ''}
        <p><a class="wk-btn wk-btn--linea" href="/tienda" data-link>Seguir mirando ${flecha}</a></p>
      </div>
    </section>`;
  // Pagar sin salir de la web: el formulario oficial de Mercado Pago (tarjeta de crédito, débito, Abitab, Redpagos).
  // Si no se puede mostrar, queda el botón "Pagar ahora", que lleva a Mercado Pago como siempre.
  if (o.embedded && !pagado && !cancelado && typeof tienda.checkout.pagarEnLaWeb === 'function') {
    try {
      await tienda.checkout.pagarEnLaWeb('#pago-web', { token, alAprobar: () => pedido(token) });
      const link = document.querySelector('#pago-link a');
      if (link) { link.textContent = 'Prefiero pagar en la página de Mercado Pago'; link.className = 'wk-btn wk-btn--linea'; }
    } catch { /* queda el botón Pagar ahora */ }
  }
}
