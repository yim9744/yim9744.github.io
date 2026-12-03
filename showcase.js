(() => {
  const showcase = document.querySelector('.hero-showcase');
  const controls = document.querySelector('.showcase-controls');
  if (!showcase || !controls) return;
  // Add projects that are present in the library but not yet in the showcase.
  const existingPaths = new Set(Array.from(showcase.querySelectorAll('.showcase-card'), card => new URL(card.href, document.baseURI).href));
  document.querySelectorAll('#projects .project-tile').forEach(tile => {
    const title = tile.querySelector('h4');
    const description = tile.querySelector('p');
    const thumbnail = tile.querySelector('.tile-preview img');
    const url = new URL(tile.href, document.baseURI).href;
    if (!title || !thumbnail || existingPaths.has(url)) return;
    const card = document.createElement('a');
    card.className = 'showcase-card showcase-auto';
    card.href = tile.href;
    const image = document.createElement('img');
    image.src = thumbnail.src;
    image.alt = `${title.textContent.trim()} 로고`;
    const caption = document.createElement('span');
    caption.textContent = [title.textContent.trim(), description?.textContent.trim()].filter(Boolean).join(' · ');
    card.append(image, caption);
    showcase.append(card);
    existingPaths.add(url);
  });
  const cards = Array.from(showcase.querySelectorAll('.showcase-card'));
  if (cards.length < 2) return;

  const status = controls.querySelector('.showcase-status');
  let offset = 0;
  let pointer = null;
  let suppressClickUntil = 0;
  let touch = null;
  const mod = n => (n + cards.length) % cards.length;

  function render(announce = false) {
    cards.forEach((card, index) => {
      const slot = mod(index - offset);
      const visible = slot < 4;
      card.dataset.slot = String(slot);
      card.hidden = !visible;
      card.tabIndex = visible ? 0 : -1;
      card.setAttribute('aria-hidden', String(!visible));
    });
    if (announce) status.textContent = `${offset + 1}번째 프로젝트부터 표시 중, 전체 ${cards.length}개`;
  }

  function move(direction) {
    offset = mod(offset + direction);
    render(true);
  }

  showcase.classList.add('is-carousel');
  controls.hidden = false;
  cards.forEach(card => {
    card.setAttribute('draggable', 'false');
    card.querySelector('img')?.setAttribute('draggable', 'false');
  });
  controls.querySelector('.showcase-prev').addEventListener('click', () => move(-1));
  controls.querySelector('.showcase-next').addEventListener('click', () => move(1));

  showcase.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || event.button !== 0 || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  });
  showcase.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      pointer.dragging = true;
      showcase.classList.add('is-dragging');
      showcase.setPointerCapture(event.pointerId);
    }
  });
  showcase.addEventListener('pointerup', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (pointer.dragging) {
      const dx = event.clientX - pointer.x;
      suppressClickUntil = Date.now() + 600;
      if (Math.abs(dx) > 35) move(dx < 0 ? 1 : -1);
    }
    pointer = null;
    showcase.classList.remove('is-dragging');
  });
  showcase.addEventListener('pointercancel', () => {
    pointer = null;
    showcase.classList.remove('is-dragging');
  });
  // Touch events provide a reliable swipe path on mobile browsers while
  // preserving vertical page scrolling and ordinary taps on project links.
  showcase.addEventListener('touchstart', event => {
    suppressClickUntil = 0;
    if (event.touches.length !== 1) { touch = null; return; }
    const point = event.touches[0];
    touch = { id: point.identifier, x: point.clientX, y: point.clientY, dx: 0, axis: null };
  }, { passive: true });
  showcase.addEventListener('touchmove', event => {
    if (!touch) return;
    const point = Array.from(event.changedTouches).find(item => item.identifier === touch.id);
    if (!point) return;
    const dx = point.clientX - touch.x;
    const dy = point.clientY - touch.y;
    touch.dx = dx;
    if (!touch.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
      touch.axis = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
    }
    if (touch.axis === 'horizontal') {
      if (event.cancelable) event.preventDefault();
      showcase.classList.add('is-dragging');
    }
  }, { passive: false });
  showcase.addEventListener('touchend', event => {
    if (!touch) return;
    const point = Array.from(event.changedTouches).find(item => item.identifier === touch.id);
    if (!point) return;
    const dx = point.clientX - touch.x;
    if (touch.axis === 'horizontal') {
      suppressClickUntil = Date.now() + 600;
      if (Math.abs(dx) > 35) move(dx < 0 ? 1 : -1);
    }
    touch = null;
    showcase.classList.remove('is-dragging');
  });
  showcase.addEventListener('touchcancel', () => {
    touch = null;
    showcase.classList.remove('is-dragging');
  });
  showcase.addEventListener('click', event => {
    if (Date.now() < suppressClickUntil) {
      suppressClickUntil = 0;
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  showcase.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  render();
})();
