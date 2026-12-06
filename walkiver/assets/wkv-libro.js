/**
 * E-book · Vista previa: un libro que se abre y se hojea (diciembre 2026, documento de Nico).
 * Cerrado muestra la tapa; al tocar (o con las flechas, el teclado o deslizando el dedo) pasa las hojas en 3D.
 *
 * Las páginas van en data-paginas, una por línea y en orden: la primera es la tapa.
 * Una imagen con dos páginas (doble página) se puede usar por mitades: "imagen.webp#izq" y "imagen.webp#der".
 * Un guion (-) es una página en blanco (por ejemplo, el dorso de la tapa).
 * Cuando Nico pase el PDF, alcanza con exportar cada página como imagen y cambiar esa lista.
 */
class WkvLibro extends HTMLElement {
  #hojas = [];
  #vueltas = 0;

  connectedCallback() {
    const paginas = (this.dataset.paginas || '').split(/\s+/).filter(Boolean).map((p) => {
      if (p === '-') return null;
      const [src, lado] = p.split('#');
      return { url: new URL(src, document.baseURI).href, lado: lado === 'izq' || lado === 'der' ? lado : '' };
    });
    const libro = this.querySelector('.wkv-libro__libro');
    if (!libro || !paginas.length) return;

    const cara = (p, atras, numero) => {
      const div = document.createElement('div');
      div.className = `wkv-libro__cara${atras ? ' wkv-libro__cara--atras' : ''}${p ? (p.lado ? ` wkv-libro__cara--${p.lado}` : '') : ' wkv-libro__cara--vacia'}`;
      if (p) div.style.setProperty('--img', `url("${p.url}")`);
      div.setAttribute('aria-hidden', 'true');
      div.dataset.numero = String(numero);
      return div;
    };
    for (let i = 0; i < paginas.length; i += 2) {
      const hoja = document.createElement('div');
      hoja.className = 'wkv-libro__hoja';
      hoja.append(cara(paginas[i], false, i + 1), cara(paginas[i + 1], true, i + 2));
      libro.append(hoja);
      this.#hojas.push(hoja);
    }

    this.addEventListener('click', (e) => {
      const boton = e.target.closest('[data-paso]');
      if (boton) return this.#pasar(Number(boton.dataset.paso));
      const hoja = e.target.closest('.wkv-libro__hoja');
      if (hoja) this.#pasar(hoja.classList.contains('is-vuelta') ? -1 : 1);
    });
    this.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); this.#pasar(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.#pasar(-1); }
    });
    // Deslizar con el dedo
    let x0 = null;
    libro.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
    libro.addEventListener('pointerup', (e) => {
      if (x0 == null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) this.#pasar(dx < 0 ? 1 : -1);
    });
    libro.addEventListener('pointercancel', () => { x0 = null; });

    this.#pintar();
  }

  #pasar(paso) {
    const destino = Math.min(this.#hojas.length, Math.max(0, this.#vueltas + paso));
    if (destino === this.#vueltas) return;
    const hoja = this.#hojas[paso > 0 ? this.#vueltas : destino];
    this.#vueltas = destino;
    // La hoja que gira va por encima de todas mientras se mueve
    hoja.style.zIndex = String(this.#hojas.length + 2);
    clearTimeout(hoja._fin);
    hoja._fin = setTimeout(() => this.#pintar(), 1150);
    hoja.classList.toggle('is-vuelta', paso > 0);
    this.#pintar(hoja);
  }

  #pintar(moviendo) {
    const n = this.#hojas.length;
    const k = this.#vueltas;
    this.#hojas.forEach((hoja, i) => {
      hoja.classList.toggle('is-vuelta', i < k);
      if (hoja !== moviendo) hoja.style.zIndex = String(i < k ? i + 1 : n - i);
    });
    // Cerrado, la tapa queda centrada; al final, la contratapa
    const libro = this.querySelector('.wkv-libro__libro');
    libro.style.setProperty('--corrido', k === 0 ? '-25%' : k === n ? '25%' : '0%');
    const [antes, despues] = this.querySelectorAll('[data-paso]');
    if (antes) antes.disabled = k === 0;
    if (despues) despues.disabled = k === n;
    const donde = this.querySelector('.wkv-libro__donde');
    if (donde) donde.textContent = k === 0 ? 'Tapa' : k === n ? 'Contratapa' : `${k} de ${n - 1}`;
  }
}

if (!customElements.get('wkv-libro')) customElements.define('wkv-libro', WkvLibro);
