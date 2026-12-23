// Scroll-driven motion (GSAP ScrollTrigger and SplitText). Scrolling itself stays native.
{
  const ok = window.gsap && window.ScrollTrigger;
  if (ok) {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    const navH = () => document.querySelector('header')?.offsetHeight || 84;

    mm.add({ ok: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 741px)' }, ctx => {
      if (!ctx.conditions.ok) return;
      // Native scrolling stays on the browser's compositor thread, so it never waits on scripts.
      // Parallax below is driven by ScrollTrigger and only moves transforms and opacity.
      gsap.to('.heroFx', { yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // Hero drift: the text lifts away while the panel hangs back. How far the panel and its
      // slider travel is worked out from the free space on this screen, so nothing meets.
      const wide = ctx.conditions.wide;
      const $ = s => document.querySelector(s);
      const slack = () => {
        const v = $('.viewer'), scene = $('.scene'), panel = $('.panel'), bar = $('.controls'), note = $('.modelnote');
        const floor = $('.stage').offsetHeight - 16 - 22;
        const low = Math.max(0, Math.min(34, floor - v.offsetTop - note.offsetTop - note.offsetHeight));
        const panelEnd = scene.offsetTop + scene.offsetHeight * .49 + panel.offsetHeight / 2;
        return { low, panel: Math.max(0, Math.min(80, bar.offsetTop - panelEnd - 14 + low)) };
      };
      const hero = () => ({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6, invalidateOnRefresh: true });
      gsap.to('.intro', { y: wide ? -84 : -46, opacity: wide ? .35 : .6, ease: 'none', scrollTrigger: hero() });
      gsap.to('.scene', { y: () => slack().panel, ease: 'none', scrollTrigger: hero() });
      gsap.to('.controls, .modelnote', { y: () => slack().low, ease: 'none', scrollTrigger: hero() });

      // Lower sections drift too; on phones the blocks are stacked, so the distances are smaller.
      const drift = (s, w, n, lag = .7) => document.querySelectorAll(s).forEach(el => {
        const d = wide ? w : n;
        gsap.fromTo(el, { y: d }, { y: -d, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: lag } });
      });
      drift('main .sectionHeading', 30, 14);
      drift('.selection', 26, 10);
      drift('.description', 56, 14, .9);
      drift('.factory .story', 60, 16);
      drift('.process', 30, 14, .9);
      drift('.people', 44, 14, .9);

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
            yPercent: 105, duration: .9, ease: 'power4.out', stagger: .09,
            scrollTrigger: { trigger: h, start: 'top 88%', once: true }
          })
        });
      });

      // Family strip and product range slide in.
      gsap.from('.familywrap', { y: 40, opacity: 0, duration: .8, ease: 'power4.out',
        scrollTrigger: { trigger: '.familywrap', start: 'top 92%', once: true } });
      gsap.from('#photo', { x: -50, opacity: 0, duration: 1, ease: 'power4.out',
        scrollTrigger: { trigger: '.detail', start: 'top 82%', once: true } });
      gsap.from('.description', { x: 50, opacity: 0, duration: 1, ease: 'power4.out', delay: .1,
        scrollTrigger: { trigger: '.detail', start: 'top 82%', once: true } });

      // Factory steps come in from the right, one after another.
      gsap.from('.process div', { x: 70, opacity: 0, duration: .8, ease: 'power4.out', stagger: .14,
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
