// Smooth scrolling and scroll-driven motion (GSAP ScrollTrigger, ScrollSmoother, SplitText, DrawSVG).
{
  const ok = window.gsap && window.ScrollTrigger;
  if (ok) {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin);
    const mm = gsap.matchMedia();
    const navH = () => document.querySelector('header')?.offsetHeight || 84;

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Smooth scrolling for mouse and trackpad; touch keeps native scrolling.
      document.documentElement.classList.add('smooth');
      document.querySelector('.heroFx')?.setAttribute('data-speed', '0.82');
      document.querySelector('.factory .story')?.setAttribute('data-speed', '1.06');
      const smoother = ScrollSmoother.create({
        wrapper: '#smooth-wrapper', content: '#smooth-content',
        smooth: .8, effects: true, smoothTouch: false, normalizeScroll: false
      });

      // In-page links and the page's own scrollIntoView calls go through the smoother.
      const go = el => smoother.scrollTo(el, true, `top ${navH()}px`);
      const onLink = e => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const id = a.getAttribute('href').slice(1);
        const el = id === 'home' ? document.body : document.getElementById(id);
        if (!el || el.closest('dialog')) return;
        e.preventDefault();
        id === 'home' ? smoother.scrollTo(0, true) : go(el);
        document.getElementById('nav')?.classList.remove('open');
      };
      document.addEventListener('click', onLink);
      const nativeInto = Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView = function (opt) {
        if (this.closest('#smooth-content') && !(opt && opt.block === 'nearest')) return go(this);
        return nativeInto.call(this, opt);
      };

      // Hero drifts apart as you scroll away from it.
      gsap.to('.intro', { yPercent: -14, opacity: .35, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.viewer', { y: 70, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // Ticker runs on GSAP so scrolling speeds it up, then it settles back.
      const ticker = document.querySelector('.ticker');
      if (ticker) {
        ticker.classList.remove('rolling');
        const roll = gsap.to(ticker, { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
        const strip = ticker.parentElement;
        strip.addEventListener('mouseenter', () => roll.pause());
        strip.addEventListener('mouseleave', () => roll.resume());
        let settle;
        ScrollTrigger.create({
          onUpdate(self) {
            const boost = gsap.utils.clamp(1, 9, 1 + Math.abs(self.getVelocity()) / 260);
            gsap.to(roll, { timeScale: boost * (self.direction < 0 ? -1 : 1), duration: .25, overwrite: true });
            clearTimeout(settle);
            settle = setTimeout(() => gsap.to(roll, { timeScale: 1, duration: 1.2, overwrite: true }), 140);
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
      const draw = gsap.timeline({ paused: true });
      draw.from('.blueprint .ln, .blueprint .lead, .blueprint .dimline, .blueprint .ext', { drawSVG: 0, ease: 'power1.inOut', stagger: .025, duration: .7 })
          .from('.blueprint .dash', { opacity: 0, duration: .4 }, '<.4')
          .from('.blueprint text, .blueprint .ah', { opacity: 0, stagger: .015, duration: .3 }, '-=.9');
      ScrollTrigger.create({ trigger: 'footer', start: 'top 88%', onEnter: () => draw.play(), onEnterBack: () => draw.play(), onLeave: () => draw.play() });

      const fresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(fresh);
      addEventListener('load', fresh);

      return () => {
        document.removeEventListener('click', onLink);
        Element.prototype.scrollIntoView = nativeInto;
        document.documentElement.classList.remove('smooth');
      };
    });
  }
}
