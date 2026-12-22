// Split-flap tiles: the headline board and the "established" counter both use these.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const show = c => c === ' ' ? '\u00a0' : c;
  const STEP = 56;

  function makeBoard(face, rows, cols) {
    const tiles = [];
    for (let r = 0; r < rows; r++) {
      const row = document.createElement('span');
      row.className = 'row';
      for (let c = 0; c < cols; c++) {
        const t = document.createElement('span');
        t.className = 't';
        t.innerHTML = '<span class="u"><b>\u00a0</b></span><span class="l"><b>\u00a0</b></span>';
        row.append(t);
        tiles.push({ el: t, u: t.querySelector('.u b'), l: t.querySelector('.l b'), ch: ' ' });
      }
      face.append(row);
    }
    return tiles;
  }

  const set = (tile, ch) => { tile.u.textContent = tile.l.textContent = show(ch); tile.ch = ch; };

  async function flip(tile, next) {
    const top = document.createElement('span');
    const bot = document.createElement('span');
    top.className = 'fu'; bot.className = 'fl';
    top.innerHTML = `<b>${show(tile.ch)}</b>`;
    bot.innerHTML = `<b>${show(next)}</b>`;
    bot.style.transform = 'rotateX(90deg)';
    tile.u.textContent = show(next);
    tile.el.append(top, bot);
    await top.animate([{ transform: 'rotateX(0deg)', filter: 'brightness(1)' }, { transform: 'rotateX(-90deg)', filter: 'brightness(.5)' }],
      { duration: STEP / 2, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' }).finished;
    top.remove();
    await bot.animate([{ transform: 'rotateX(90deg)', filter: 'brightness(1.4)' }, { transform: 'rotateX(0deg)', filter: 'brightness(1)' }],
      { duration: STEP / 2, easing: 'cubic-bezier(0,.55,.45,1)', fill: 'forwards' }).finished;
    tile.l.textContent = show(next);
    tile.ch = next;
    bot.remove();
  }

  async function spin(tile, target, delay, pool) {
    if (tile.ch === target) return;
    if (still.matches || !tile.el.animate) return set(tile, target);
    await sleep(delay);
    const turns = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < turns; i++) await flip(tile, pool[Math.floor(Math.random() * pool.length)]);
    await flip(tile, target);
  }

  window.AjantaFlap = { makeBoard, spin, set, still };

  const head = document.getElementById('flapHead');
  const face = document.getElementById('board');
  const toggle = document.getElementById('flapToggle');
  const pips = [...document.querySelectorAll('#pips button')];
  if (head && face && toggle) {
    const WORDS = [['PUMP', 'CONTROLLERS'], ['PANEL', 'BOXES'], ['AIR BREAK', 'CONTACTORS']];
    const COLS = 11, HOLD = 2300;
    const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';
    const tiles = makeBoard(face, 2, COLS);
    head.classList.add('ready');

    let index = 0, paused = false, onScreen = true, busy = false, timer = 0, due = false, wanted = null;

    async function showWord(i) {
      busy = true;
      const text = WORDS[i].map(w => w.padEnd(COLS, ' ')).join('');
      pips.forEach((p, n) => { p.classList.toggle('on', n === i); p.setAttribute('aria-pressed', n === i); });
      await Promise.all(tiles.map((t, n) => spin(t, text[n], (n % COLS) * 22 + Math.floor(n / COLS) * 50, LETTERS)));
      busy = false;
      if (wanted !== null && wanted !== index) { index = wanted; wanted = null; return showWord(index); }
      wanted = null;
      clearTimeout(timer);
      due = false;
      timer = setTimeout(() => { due = true; advance(); }, still.matches ? HOLD + 1200 : HOLD);
    }

    function advance() {
      if (!due || busy || paused || !onScreen || document.hidden) return;
      due = false;
      index = (index + 1) % WORDS.length;
      showWord(index);
    }

    toggle.addEventListener('click', () => {
      paused = !paused;
      toggle.setAttribute('aria-label', paused ? 'Play headline animation' : 'Pause headline animation');
      toggle.querySelector('span').textContent = paused ? 'Play' : 'Pause';
      toggle.querySelector('path').setAttribute('d', paused ? 'M8 5l11 7-11 7Z' : 'M8 5v14M16 5v14');
      if (!paused) advance();
    });
    pips.forEach((p, n) => p.addEventListener('click', () => {
      clearTimeout(timer); due = false;
      if (busy) { wanted = n; return; }
      if (n === index) return showWord(n);
      index = n;
      showWord(n);
    }));
    document.addEventListener('visibilitychange', advance);
    const headWatch = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; advance(); });
    headWatch.observe(face);

    showWord(0);
  }
}
