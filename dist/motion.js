// Scroll-driven motion (GSAP ScrollTrigger and SplitText). Scrolling itself stays native.
{
  const ok = window.gsap && window.ScrollTrigger;
  if (ok) {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    const navH = () => document.querySelector('header')?.offsetHeight || 84;

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Native scrolling stays on the browser's compositor thread, so it never waits on scripts.
      // Parallax below is driven by ScrollTrigger and only moves transforms and opacity.
      gsap.to('.heroFx', { yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // Hero drifts apart as you scroll away from it.
      gsap.to('.intro', { yPercent: -14, opacity: .35, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } });
      gsap.to('.viewer', { y: 70, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } });

      // Drift: blocks move at slightly different speeds from the page and settle a moment
      // after the scroll, which gives the floating feel. Transforms only, eased by scrub.
      const drift = (el, from, to, lag = .7) => el && gsap.fromTo(el, { y: from }, { y: to, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: lag } });
      document.querySelectorAll('main .sectionHeading').forEach(h => drift(h, 46, -46));
      drift(document.querySelector('#photo'), 34, -34);
      drift(document.querySelector('.description'), 64, -64, .9);
      drift(document.querySelector('.factory .story'), 70, -70);
      drift(document.querySelector('.process'), 30, -30, .9);
      drift(document.querySelector('.people'), 56, -56, .9);

      // Ticker runs on GSAP so scrolling speeds it up, then it settles back.
      const ticker = document.querySelector('.ticker');
      if (ticker) {
        ticker.classList.remove('rolling');
        const roll = gsap.to(ticker, { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
        const strip = ticker.parentElement;
        strip.addEventListener('mouseenter', () => roll.pause());
        strip.addEventListener('mouseleave', () => roll.resume());
        const speed = { t: 1 };
        const toSpeed = gsap.quickTo(speed, 't', { duration: .35, ease: 'power2.out', onUpdate: () => roll.timeScale(speed.t) });
        let settle;
        ScrollTrigger.create({
          onUpdate(self) {
            const boost = Math.min(9, 1 + Math.abs(self.getVelocity()) / 260);
            toSpeed(boost * (self.direction < 0 ? -1 : 1));
            clearTimeout(settle);
            settle = setTimeout(() => toSpeed(1), 160);
          }
        });
      }

      // Section headings rise line by line from behind a mask.
      document.querySelectorAll('main h2').forEach(h => {
        SplitText.create(h, {
          type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
          onSplit: self => gsap.from(self.lines, {
            yPercent: 105, duration: .9, ease: 'power3.out', stagger: .09,
            scrollTrigger: { trigger: h, start: 'top 88%', once: true }
          })
        });
      });

      // Family strip and product range slide in.
      gsap.from('.familywrap', { y: 40, opacity: 0, duration: .8, ease: 'power2.out',
        scrollTrigger: { trigger: '.familywrap', start: 'top 92%', once: true } });
      gsap.from('#photo', { x: -50, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.detail', start: 'top 82%', once: true } });
      gsap.from('.description', { x: 50, opacity: 0, duration: 1, ease: 'power3.out', delay: .1,
        scrollTrigger: { trigger: '.detail', start: 'top 82%', once: true } });

      // Factory steps come in from the right, one after another.
      gsap.from('.process div', { x: 70, opacity: 0, duration: .8, ease: 'power3.out', stagger: .14,
        scrollTrigger: { trigger: '.process', start: 'top 80%', once: true } });

      // Footer drawing draws itself as you reach the bottom of the page.
      // Footer drawing: CSS draws the lines, so nothing is measured while it plays.
      const sheet = document.querySelector('.blueprint');
      if (sheet) {
        sheet.classList.add('pending');
        ScrollTrigger.create({ trigger: 'footer', start: 'top 92%', once: true, onEnter: () => sheet.classList.add('drawn') });
      }

      const fresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(fresh);
      addEventListener('load', fresh);

    });
  }
}
