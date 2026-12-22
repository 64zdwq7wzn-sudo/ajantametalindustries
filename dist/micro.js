// Small interaction details: sliding selection indicators, slide direction,
// magnetic buttons, cursor spotlight on cards, and icon morphs.
{
  const $ = s => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(pointer: fine)');

  // One indicator slides between the selected buttons of a group.
  function indicator(box) {
    if (!box) return;
    const ind = document.createElement('span');
    ind.className = 'ind';
    ind.setAttribute('aria-hidden', 'true');
    box.classList.add('hasInd');
    let first = true;
    const host = box.parentElement;
    host.classList.add('indHost');
    host.append(ind);
    const place = () => {
      const on = box.querySelector('[aria-pressed="true"]');
      if (!on || box.hidden) { ind.style.opacity = 0; first = true; return; }
      if (first) ind.style.transition = 'none';
      const h = host.getBoundingClientRect(), r = on.getBoundingClientRect();
      ind.style.opacity = 1;
      ind.style.width = r.width + 'px';
      ind.style.height = r.height + 'px';
      ind.style.transform = `translate(${(r.left - h.left).toFixed(1)}px, ${(r.top - h.top).toFixed(1)}px)`;
      if (first) { void ind.offsetWidth; ind.style.transition = ''; first = false; }
    };
    const watch = new MutationObserver(() => requestAnimationFrame(place));
    watch.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'] });
    const sized = new ResizeObserver(place);
    sized.observe(box);
    place();
  }
  indicator($('#families'));

  // New product slides in from the side you moved towards.
  const order = el => [...el.parentElement.children].filter(c => c.matches('button')).indexOf(el);
  ['#families', '#variants', '#options'].forEach(s => {
    const box = $(s);
    if (!box) return;
    box.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const was = box.querySelector('[aria-pressed="true"]');
      window.ajDir = was && was !== b ? Math.sign(order(b) - order(was)) : 0;
      setTimeout(() => { window.ajDir = 0; }, 0);
    }, true);
  });

  if (mouse.matches && !still.matches) {
    // Buttons lean towards the pointer, a few pixels at most.
    document.querySelectorAll('header .primary, .hero .primary, .hero .secondary, #productQuote').forEach(b => {
      b.classList.add('magnet');
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        const y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        b.style.translate = `${(x * 7).toFixed(1)}px ${(y * 5).toFixed(1)}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });

    // A soft light follows the pointer across cards.
    const lit = '.people > div, #families button, figure#photo';
    document.addEventListener('pointermove', e => {
      const card = e.target.closest?.(lit);
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--sx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--sy', (e.clientY - r.top) + 'px');
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const card = e.target.closest?.(lit);
      if (card && !card.contains(e.relatedTarget)) card.style.removeProperty('--sx');
    });
  }

  // Icons turn into each other instead of swapping in place.
  const morph = svg => {
    if (!svg || still.matches || !svg.animate) return;
    svg.animate([{ transform: 'rotate(-90deg) scale(.55)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const menu = $('#menu');
  if (menu) new MutationObserver(() => morph(menu.querySelector('svg')))
    .observe(menu, { attributes: true, attributeFilter: ['aria-expanded'] });
  const toggle = $('#flapToggle');
  if (toggle) new MutationObserver(() => morph(toggle.querySelector('svg')))
    .observe(toggle, { attributes: true, attributeFilter: ['aria-label'] });
}
