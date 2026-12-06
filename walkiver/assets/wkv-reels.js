/**
 * Walkiver · Reels colgando
 * - La hilera se arrastra con el mouse (en celular, con el dedo, de forma nativa).
 * - Flechas y barra de progreso.
 * - Al tocar un reel, el video se reproduce ahí mismo, dentro de su tarjeta (diciembre 2026: "reproducidos dentro de la
 *   página"). Uno por vez: al abrir otro, el anterior se cierra. El iframe se crea al tocar y se elimina al cerrar.
 * - Los videos se cambian desde el panel (link de YouTube): el id se lee al tocar, y los lugares sin video no se muestran.
 */
class WkvReels extends HTMLElement {
  #abort = null;

  connectedCallback() {
    this.#abort = new AbortController();
    const { signal } = this.#abort;

    this.track = this.querySelector('.wkv-reels__track');
    this.arrows = Array.from(this.querySelectorAll('.wkv-reels__arrow'));
    this.bar = this.querySelector('.wkv-reels__progress');
    this.#miniaturas();

    this.addEventListener('click', this.#onClick, { signal });
    this.track?.addEventListener('scroll', () => this.#update(), { signal, passive: true });
    window.addEventListener('resize', () => this.#update(), { signal, passive: true });
    this.addEventListener('keydown', (event) => { if (event.key === 'Escape') this.#cerrar(); }, { signal });
    this.#initDrag(signal);
    this.#update();
  }

  disconnectedCallback() {
    this.#abort?.abort();
  }

  #onClick = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const arrow = target.closest('.wkv-reels__arrow');
    if (arrow instanceof HTMLElement) {
      this.#scroll(Number(arrow.dataset.dir));
      return;
    }
    if (target.closest('.wkv-reel__cerrar')) {
      this.#cerrar();
      return;
    }
    const card = target.closest('[data-video-id]');
    if (card instanceof HTMLElement) this.#reproducir(card);
  };

  // Miniatura vertical de YouTube y, si no existe, la común. Los lugares sin video quedan ocultos.
  #miniaturas() {
    this.querySelectorAll('[data-video-id]').forEach((card) => {
      const id = card.dataset.videoId?.trim();
      const reel = card.closest('.wkv-reel');
      if (reel) reel.hidden = !id;
      const img = card.querySelector('.wkv-reel__media img');
      if (!img || !id) return;
      img.onerror = () => {
        img.onerror = null;
        img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      };
      if (!img.getAttribute('src')) img.src = `https://i.ytimg.com/vi/${id}/oar2.jpg`;
    });
    this.#update();
  }

  // Lo llama la página cuando el panel cambia un video
  refrescar() {
    this.#cerrar();
    this.#miniaturas();
  }

  #cerrar() {
    this.querySelectorAll('.wkv-reel.is-playing').forEach((reel) => {
      reel.classList.remove('is-playing');
      reel.querySelector('.wkv-reel__video')?.remove();
    });
  }

  #reproducir(card) {
    const videoId = card.dataset.videoId?.trim();
    const reel = card.closest('.wkv-reel');
    if (!videoId || !reel) return;
    this.#cerrar();
    const params = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0', modestbranding: '1', loop: '1', playlist: videoId });
    const caja = document.createElement('div');
    caja.className = 'wkv-reel__video';
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params}`;
    iframe.title = card.getAttribute('aria-label')?.replace(/^Ver video: /, '') || 'Video de Walkiver';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    const cerrar = document.createElement('button');
    cerrar.type = 'button';
    cerrar.className = 'wkv-reel__cerrar';
    cerrar.setAttribute('aria-label', 'Cerrar video');
    cerrar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    caja.append(iframe, cerrar);
    card.after(caja);
    reel.classList.add('is-playing');
    cerrar.focus({ preventScroll: true });
  }

  #initDrag(signal) {
    const track = this.track;
    if (!track) return;
    let startX = 0;
    let startScroll = 0;
    let moved = false;
    let down = false;

    track.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        down = true;
        moved = false;
        startX = event.clientX;
        startScroll = track.scrollLeft;
      },
      { signal }
    );
    window.addEventListener(
      'pointermove',
      (event) => {
        if (!down) return;
        const dx = event.clientX - startX;
        if (!moved && Math.abs(dx) > 6) {
          moved = true;
          track.classList.add('is-dragging');
        }
        if (moved) track.scrollLeft = startScroll - dx;
      },
      { signal }
    );
    window.addEventListener(
      'pointerup',
      () => {
        if (!down) return;
        down = false;
        if (moved) {
          // Evita que el clic al soltar abra un video
          requestAnimationFrame(() => track.classList.remove('is-dragging'));
        }
      },
      { signal }
    );
  }

  #scroll(direction) {
    if (!this.track) return;
    const reel = this.track.querySelector('.wkv-reel');
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    const step = reel ? reel.getBoundingClientRect().width + gap : this.track.clientWidth;
    this.track.scrollBy({ left: direction * step * 2, behavior: 'smooth' });
  }

  #update() {
    if (!this.track) return;
    const max = this.track.scrollWidth - this.track.clientWidth;
    const scrollable = max > 4;
    for (const arrow of this.arrows) {
      const dir = Number(arrow.dataset.dir);
      arrow.disabled = !scrollable || (dir < 0 ? this.track.scrollLeft <= 2 : this.track.scrollLeft >= max - 2);
    }
    if (this.bar instanceof HTMLElement) {
      const visible = this.track.clientWidth / this.track.scrollWidth;
      const progress = scrollable ? visible + (1 - visible) * (this.track.scrollLeft / max) : 1;
      this.bar.style.setProperty('--p', progress.toFixed(3));
    }
  }
}

if (!customElements.get('wkv-reels')) {
  customElements.define('wkv-reels', WkvReels);
}
