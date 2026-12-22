// Machined-steel effects: gears, cursor grid light, ticker, scroll gauge, counters.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';

  // Gear outline path: teeth around a rim, with a hub and spokes.
  function gearPath(r, teeth, depth) {
    const pts = [];
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2, s = (Math.PI * 2) / teeth;
      [[a, r - depth], [a + s * .18, r], [a + s * .5, r], [a + s * .68, r - depth]]
        .forEach(([ang, rad]) => pts.push(`${(Math.cos(ang) * rad).toFixed(1)} ${(Math.sin(ang) * rad).toFixed(1)}`));
    }
    const ring = (rad) => `M${rad} 0A${rad} ${rad} 0 1 0 ${-rad} 0A${rad} ${rad} 0 1 0 ${rad} 0`;
    let spokes = '';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
      spokes += `M${(c * r * .2).toFixed(1)} ${(s * r * .2).toFixed(1)}L${(c * (r - depth) * .78).toFixed(1)} ${(s * (r - depth) * .78).toFixed(1)}`;
    }
    return `M${pts.join('L')}Z${ring((r - depth) * .8)}${ring(r * .2)}${ring(r * .08)}${spokes}`;
  }

  function gear(cls, r, teeth, depth) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `${-r - 2} ${-r - 2} ${2 * r + 4} ${2 * r + 4}`);
    svg.setAttribute('class', 'gear ' + cls);
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', gearPath(r, teeth, depth));
    svg.append(p);
    return svg;
  }

  // Two meshing gears in one drawing: same tooth size, centres one pitch-radius sum apart,
  // teeth phased to interlock, and speeds in the inverse ratio of their tooth counts.
  function gearPair() {
    const A = { r: 200, n: 24 }, B = { r: 100, n: 12 }, depth = 18;
    const dist = (A.r - depth / 2) + (B.r - depth / 2) + 2;
    const phi = -20, rad = phi * Math.PI / 180;
    const bx = dist * Math.cos(rad), by = dist * Math.sin(rad);
    const x0 = -A.r - 6, y0 = -A.r - 6, W = bx + B.r + A.r + 12, H = 2 * A.r + 12;
    const offA = phi - .34 * (360 / A.n);          // a tooth of A points at B
    const offB = phi + 180 - .84 * (360 / B.n);    // a gap of B points at A
    const box = document.createElement('div');
    box.className = 'pair';
    box.setAttribute('aria-hidden', 'true');
    box.style.aspectRatio = `${W.toFixed(2)} / ${H}`;
    // Each gear is its own element, so the browser can turn it without repainting.
    [[A, 0, 0, offA, 'spinA'], [B, bx, by, offB, 'spinB']].forEach(([g, cx, cy, off, cls]) => {
      const s = g.r + 4, svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `${-s} ${-s} ${2 * s} ${2 * s}`);
      svg.setAttribute('class', cls);
      svg.style.left = ((cx - s - x0) / W * 100).toFixed(3) + '%';
      svg.style.top = ((cy - s - y0) / H * 100).toFixed(3) + '%';
      svg.style.width = (2 * s / W * 100).toFixed(3) + '%';
      svg.innerHTML = `<path transform="rotate(${off.toFixed(2)})" d="${gearPath(g.r, g.n, depth)}"/>`;
      box.append(svg);
    });
    return box;
  }


  const hero = document.querySelector('.hero');
  if (hero) {
    const fx = document.createElement('div');
    fx.className = 'heroFx';
    fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = '<div class="lit"></div>';
    fx.append(gearPair(), gear('g3', 150, 18, 18));
    hero.prepend(fx);

    // Grid lights up red around the pointer, on devices with a mouse.
    if (matchMedia('(pointer: fine)').matches) {
      let raf = 0, x = 0, y = 0;
      hero.addEventListener('pointermove', e => {
        const b = hero.getBoundingClientRect();
        x = e.clientX - b.left; y = e.clientY - b.top;
        if (!raf) raf = requestAnimationFrame(() => {
          raf = 0;
          hero.style.setProperty('--mx', x + 'px');
          hero.style.setProperty('--my', y + 'px');
        });
      });
      hero.addEventListener('pointerleave', () => hero.style.setProperty('--mx', '-999px'));
    }
  }

  // Ticker: a second copy of the facts makes the loop seamless.
  const track = document.querySelector('.specstrip .track');
  if (track) {
    const copy = track.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.parentElement.append(copy);
    track.parentElement.classList.add('rolling');
  }

  // Scroll gauge under the header: one bar, moved with a transform only.
  const header = document.querySelector('header');
  if (header) {
    const bar = document.createElement('span');
    bar.className = 'gauge';
    bar.setAttribute('aria-hidden', 'true');
    header.append(bar);
    let raf = 0, max = 1, y = scrollY;
    const measure = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
    const update = () => { raf = 0; bar.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`; };
    addEventListener('scroll', () => { y = scrollY; if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', () => { measure(); y = scrollY; update(); });
    addEventListener('load', () => { measure(); update(); });
    new ResizeObserver(measure).observe(document.body);
    measure(); update();
  }

  // "Established 1993" counter flips up when the factory section comes into view.
  const est = document.getElementById('estBoard');
  if (est && window.AjantaFlap) {
    const { makeBoard, spin } = window.AjantaFlap;
    const tiles = makeBoard(est, 1, 4);
    '0000'.split('').forEach((d, i) => window.AjantaFlap.set(tiles[i], d));
    const estWatch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      estWatch.disconnect();
      '1993'.split('').forEach((d, i) => spin(tiles[i], d, 150 + i * 160, '0123456789'));
    }, { threshold: .6 });
    estWatch.observe(est);
    // Hover (or tap): the four tiles swing on their hooks like hanging plates, one after another.
    // The year never changes.
    const holder = est.closest('.est');
    const swing = () => {
      if (window.AjantaFlap.still.matches) return;
      tiles.forEach((t, i) => {
        t.el.getAnimations().forEach(a => a.cancel());
        t.el.animate([
          { transform: 'rotate(0deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-7deg)' },
          { transform: 'rotate(4.5deg)' }, { transform: 'rotate(-2.5deg)' }, { transform: 'rotate(1deg)' }, { transform: 'rotate(0deg)' }
        ], { duration: 1300, delay: i * 90, easing: 'cubic-bezier(.3,.1,.3,1)' });
      });
    };
    holder.addEventListener('pointerenter', swing);
    holder.addEventListener('click', swing);
  }

  // A scan sweeps the product photo each time a new product is chosen.
  const photo = document.getElementById('photo');
  if (photo && !still.matches) {
    const photoWatch = new MutationObserver(() => {
      photo.classList.remove('scan');
      void photo.offsetWidth;
      photo.classList.add('scan');
    });
    photoWatch.observe(photo, { childList: true });
  }

  // Product family icons and contact cards rise in one after another.
  const groups = document.querySelectorAll('#families, .people');
  const groupWatch = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('stagger'); groupWatch.unobserve(e.target); }
  }), { threshold: .25 });
  groups.forEach(g => { g.classList.add('pre'); groupWatch.observe(g); });
}
