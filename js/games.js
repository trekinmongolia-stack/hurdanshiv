/* Тоглоомууд: «Хурдан морь» уралдаан ба «Үг бороо» */
(function () {
  const KS = (window.KS = window.KS || {});
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => KS.esc(s);

  // ---------- зураг ----------
  function horseSVG(coat, mane, jersey, cap, blaze) {
    return (
      '<svg class="hsvg" viewBox="0 0 130 92" aria-hidden="true">' +
      '<ellipse cx="62" cy="86" rx="40" ry="4" fill="rgba(0,0,0,.18)"/>' +
      '<g class="legs-back"><rect class="leg l1" x="34" y="48" width="7" height="34" rx="3" fill="' + coat + '"/><rect class="leg l2" x="43" y="48" width="7" height="34" rx="3" fill="' + coat + '"/></g>' +
      '<g class="legs-front"><rect class="leg l3" x="78" y="48" width="7" height="34" rx="3" fill="' + coat + '"/><rect class="leg l4" x="87" y="48" width="7" height="34" rx="3" fill="' + coat + '"/></g>' +
      '<g class="bodyg">' +
      '<path d="M30 40 C16 38 8 48 5 64 C14 56 22 52 31 48 Z" fill="' + mane + '"/>' +
      '<ellipse cx="62" cy="46" rx="33" ry="15" fill="' + coat + '"/>' +
      '<path d="M80 42 L91 15 L104 19 L94 50 Z" fill="' + coat + '"/>' +
      '<path d="M90 11 Q101 6 116 19 Q121 25 114 28 L101 26 Q94 23 90 18 Z" fill="' + coat + '"/>' +
      (blaze ? '<path d="M104 12 Q110 16 115 22 L112 24 Q107 19 102 15 Z" fill="#f3efe6"/>' : '') +
      '<path d="M93 11 L96 2 L99 10 Z" fill="' + coat + '"/>' +
      '<path d="M89 14 Q83 27 79 40 L85 41 Q89 28 93 16 Z" fill="' + mane + '"/>' +
      '<circle cx="104" cy="16" r="1.6" fill="#1b1b1b"/>' +
      '<rect x="51" y="30" width="20" height="9" rx="2" fill="' + jersey + '" opacity=".9"/>' +
      '<path d="M57 34 L63 46 L67 45 L62 33 Z" fill="#2a3550"/>' +
      '<path d="M55 13 L67 13 L69 33 L53 33 Z" fill="' + jersey + '"/>' +
      '<path d="M65 17 L82 27 L80 30 L63 21 Z" fill="' + jersey + '"/>' +
      '<circle cx="61" cy="8" r="5.2" fill="#e2b48a"/>' +
      '<path d="M55 7 Q61 -2 67 7 L70 8 L55 8 Z" fill="' + cap + '"/>' +
      '</g></svg>'
    );
  }
  function ger(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 20 L0 40 L60 40 L60 20 Z" fill="#f7f4ec" stroke="#cfc6b2"/><path d="M-4 21 Q30 -1 64 21 Z" fill="#fdfbf6" stroke="#cfc6b2"/><rect x="0" y="23" width="60" height="3" fill="#1d55a6"/><rect x="24" y="27" width="12" height="13" rx="1" fill="#d2462f"/><rect x="27" y="4" width="6" height="3" fill="#cfc6b2"/></g>';
  }
  function scene() {
    return (
      '<svg class="scene" viewBox="0 0 1000 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d7fd3"/><stop offset="1" stop-color="#bfe0fa"/></linearGradient>' +
      '<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c76a"/><stop offset="1" stop-color="#7fa548"/></linearGradient></defs>' +
      '<rect width="1000" height="320" fill="url(#sky)"/>' +
      '<g fill="#fff" opacity=".85"><ellipse cx="160" cy="46" rx="60" ry="14"/><ellipse cx="200" cy="38" rx="40" ry="14"/><ellipse cx="720" cy="60" rx="70" ry="13"/><ellipse cx="760" cy="52" rx="38" ry="12"/></g>' +
      '<path d="M0 120 L90 78 L170 104 L260 60 L360 100 L450 72 L560 108 L660 66 L770 102 L880 74 L1000 110 L1000 140 L0 140 Z" fill="#7d93b8" opacity=".75"/>' +
      '<path d="M0 128 Q120 104 250 122 T520 118 T800 124 T1000 116 L1000 160 L0 160 Z" fill="#94b45e"/>' +
      ger(80, 104, 0.55) + ger(122, 108, 0.45) + ger(860, 104, 0.5) +
      '<rect y="140" width="1000" height="180" fill="url(#grass)"/>' +
      '</svg>'
    );
  }
  KS.games = {};
  KS.games.raceArt = () =>
    '<svg viewBox="0 0 320 150" aria-hidden="true"><defs><linearGradient id="ra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d7fd3"/><stop offset="1" stop-color="#bfe0fa"/></linearGradient></defs><rect width="320" height="150" fill="url(#ra)"/><path d="M0 70 L60 40 L120 62 L190 30 L260 58 L320 44 L320 90 L0 90Z" fill="#7d93b8" opacity=".7"/><rect y="84" width="320" height="66" fill="#94b45e"/>' +
    '<g transform="translate(40 58) scale(.85)">' + horseSVG('#8a4b2a', '#2b1a12', '#c4272f', '#f2c230').replace(/<\/?svg[^>]*>/g, '') + '</g>' +
    '<g transform="translate(150 70) scale(.75)">' + horseSVG('#c9a35a', '#5a3d1e', '#1d55a6', '#fff').replace(/<\/?svg[^>]*>/g, '') + '</g>' +
    '<rect x="286" y="40" width="4" height="100" fill="#3a2a1a"/><path d="M290 42 L314 48 L290 56Z" fill="#c4272f"/><path d="M290 58 L314 64 L290 72Z" fill="#1d55a6"/></svg>';
  KS.games.rainArt = () =>
    '<svg viewBox="0 0 320 150" aria-hidden="true"><defs><linearGradient id="rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173d77"/><stop offset="1" stop-color="#4f86c6"/></linearGradient></defs><rect width="320" height="150" fill="url(#rb)"/>' +
    '<g font-family="JetBrains Mono, monospace" font-size="17" font-weight="700"><rect x="34" y="20" width="62" height="28" rx="14" fill="#fff"/><text x="65" y="39" text-anchor="middle" fill="#0b2a55">морь</text><rect x="170" y="44" width="56" height="28" rx="14" fill="#f2c230"/><text x="198" y="63" text-anchor="middle" fill="#0b2a55">гэр</text><rect x="102" y="74" width="70" height="28" rx="14" fill="#fff"/><text x="137" y="93" text-anchor="middle" fill="#0b2a55">салхи</text></g>' +
    '<rect y="122" width="320" height="28" fill="#7fa548"/>' + ger(30, 96, 0.6) + ger(220, 98, 0.55) + '</svg>';

  const recentWpm = p => {
    const h = p.history.filter(x => x.k !== 'game' && x.k !== 'drill').slice(-10);
    return h.length ? h.reduce((s, x) => s + x.w, 0) / h.length : 12;
  };

  // =====================================================
  // Хурдан морь
  // =====================================================
  const RIVALS = [
    ['Хонгор', '#d39a55', '#6b4a2a', false], ['Халзан', '#6e3f22', '#241510', true], ['Хээр', '#8a4b2a', '#2b1a12', false],
    ['Зээрд', '#b5562b', '#5b2a12', false], ['Саарал', '#a3a7ab', '#5c6066', false], ['Шарга', '#cfae6a', '#6d5530', false], ['Хүрэн', '#5a3322', '#2a170f', true]
  ];
  const JERSEYS = [['#1d55a6', '#fff'], ['#2f8a4c', '#f2c230'], ['#7a3fa0', '#fff']];

  KS.games.race = function (main) {
    const p = KS.profiles.active();
    const C = KS.content, G = KS.progress, F = KS.fmt;
    let diff = (p.games.race && p.games.race.diff) || 'mid';
    let raf = 0, typer = null, unbind = null, cdT = 0;

    function clear() {
      cancelAnimationFrame(raf);
      clearTimeout(cdT);
      if (typer) typer.destroy();
      typer = null;
      if (unbind) unbind();
      unbind = null;
    }
    function setup() {
      clear();
      const g = p.games.race || {};
      main.innerHTML =
        '<section class="band game"><div class="lhead"><a class="back" href="#games">← Тоглоом</a><h1>Хурдан морь</h1></div>' +
        '<div class="gsetup"><div class="gart big">' + KS.games.raceArt() + '</div><div>' +
        '<p class="lead">Наадмын хурдан морины уралдаан. Текстийг зөв шивэх тусам таны морь (улаан хувцастай уяач хүүхэд) урагшилна.</p>' +
        '<fieldset><legend>Өрсөлдөгчид</legend><div class="seg">' + [['easy', 'Хялбар'], ['mid', 'Дунд'], ['hard', 'Хэцүү']].map(([v, t]) => '<label><input type="radio" name="df" value="' + v + '"' + (v === diff ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div>' +
        '<p class="help">Өрсөлдөгч морьдын хурд таны сүүлийн үеийн дундаж хурдаас (' + F.spd(recentWpm(p)) + ' ' + F.unit() + ') хамаарна.</p></fieldset>' +
        '<button class="btn primary big" data-go>Уралдаан эхлүүлэх <kbd>Enter</kbd></button>' +
        '<p class="gstat">Уралдсан: ' + (g.plays || 0) + ' · түрүүлсэн: ' + (g.wins || 0) + (g.best ? ' · шилдэг хурд ' + F.spd(g.best) + ' ' + F.unit() : '') + '</p>' +
        '</div></div></section>';
      main.querySelectorAll('input[name=df]').forEach(i => i.addEventListener('change', () => (diff = i.value)));
      $('[data-go]', main).addEventListener('click', start);
      const h = ev => ev.type === 'enter' && start();
      KS.input.attach(h);
      unbind = () => KS.input.detach(h);
    }

    function start() {
      clear();
      const learned = G.learned(p);
      const text = G.maxPassed(p) >= 24 || KS.settings().unlockAll ? C.textSource(Math.random() > 0.5 ? 'prov' : 'sent', 170) : C.textSource('words', 130, learned);
      const base = Math.max(6, recentWpm(p));
      const mult = { easy: [0.55, 0.7, 0.85], mid: [0.8, 0.95, 1.08], hard: [0.95, 1.1, 1.25] }[diff];
      const names = C.shuffle(RIVALS).slice(0, 3);
      const riders = [{ name: 'Таны морь', you: true, coat: '#3a2618', mane: '#140c08', jersey: '#c4272f', cap: '#f2c230', p: 0 }].concat(
        names.map((r, i) => ({ name: r[0], coat: r[1], mane: r[2], blaze: r[3], jersey: JERSEYS[i][0], cap: JERSEYS[i][1], cpm: base * mult[i] * 5, p: 0, ph: Math.random() * 6, fin: 0 }))
      );
      // эгнээний дараалал холих (хэрэглэгч 2 эсвэл 3-р эгнээнд)
      const lanes = [riders[1], riders[0], riders[2], riders[3]];
      main.innerHTML =
        '<section class="band game"><div class="lhead"><a class="back" href="#games">← Тоглоом</a><h1>Хурдан морь</h1></div>' +
        '<div class="track">' + scene() +
        '<div class="finish" aria-hidden="true"><i></i><b></b><b></b></div>' +
        lanes.map((r, i) => '<div class="lane' + (r.you ? ' you' : '') + '" style="--lane:' + i + '"><div class="horse" data-r="' + riders.indexOf(r) + '">' + horseSVG(r.coat, r.mane, r.jersey, r.cap, r.blaze) + '<span class="hname">' + esc(r.name) + '</span></div></div>').join('') +
        '<div class="countdown" aria-live="assertive"></div></div>' +
        '<div class="run"></div></section>';
      const els = [];
      main.querySelectorAll('.horse').forEach(h => (els[+h.dataset.r] = h));
      const cd = $('.countdown', main);
      const run = $('.run', main);
      run.innerHTML = '<div class="typer preview"><div class="tbox"><div class="tx">' + esc(text) + '</div></div></div>';
      let n = 3;
      const tick = () => {
        cd.textContent = n > 0 ? String(n) : 'Эхэл!';
        cd.classList.remove('pop');
        void cd.offsetWidth;
        cd.classList.add('pop');
        if (n > 0) KS.sound.key();
        if (n-- > 0) cdT = setTimeout(tick, 800);
        else go();
      };
      tick();

      function go() {
        KS.sound.pop();
        setTimeout(() => (cd.textContent = ''), 600);
        const t0 = performance.now();
        let last = t0, userFin = 0, ended = false;
        typer = KS.Typer(run, {
          text,
          title: 'Шив!',
          sub: 'Морио урагшлуулахын тулд зөв шивээрэй',
          kb: false,
          onDone: (sess, st) => {
            userFin = performance.now() - t0;
            riders[0].p = 1;
            finishRace(sess, st);
          }
        });
        const loop = now => {
          const dt = Math.min(100, now - last);
          last = now;
          const el = now - t0;
          riders.forEach((r, i) => {
            if (r.you) {
              if (!ended && typer && typer.sess) r.p = typer.sess.pos / text.length;
            } else if (r.p < 1) {
              const wob = 1 + 0.12 * Math.sin(el / 900 + r.ph) + 0.05 * Math.sin(el / 330 + r.ph * 2);
              r.p = Math.min(1, r.p + (dt * r.cpm * wob) / 60000 / text.length);
              if (r.p >= 1) r.fin = el;
            }
            const h = els[i];
            h.style.setProperty('--p', r.p.toFixed(4));
            h.classList.toggle('run', r.you ? !!(typer && typer.sess && typer.sess.start && r.p < 1 && now - (typer.sess.last || 0) < 900) : r.p < 1);
          });
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);

        function finishRace(sess, st) {
          ended = true;
          const ahead = riders.filter(r => !r.you && r.p >= 1 && r.fin <= userFin).length;
          const place = ahead + 1;
          const g = Object.assign({ plays: 0, wins: 0, best: 0 }, p.games.race);
          g.plays++;
          if (place === 1) g.wins++;
          g.best = Math.max(g.best || 0, Math.round(st.wpm * 10) / 10);
          g.diff = diff;
          p.games.race = g;
          G.record(p, { kind: 'game', ref: 'race', wpm: st.wpm, acc: st.acc, ms: st.ms, chars: st.chars, ks: sess.ks });
          place === 1 ? KS.sound.done() : KS.sound.pop();
          const title = place === 1 ? 'Түрүү морь! Та түрүүллээ!' : place === 2 ? 'Аман хүзүү — 2-р байр!' : place + '-р байр';
          // бусдын барианд орох хугацаа (одоохондоо ороогүй бол таамаг)
          const rows = riders.map(r => {
            let t;
            if (r.you) t = userFin;
            else if (r.p >= 1) t = r.fin;
            else t = userFin + ((1 - r.p) * text.length * 60000) / r.cpm;
            return { r, t };
          }).sort((a, b) => a.t - b.t);
          setTimeout(() => {
            cancelAnimationFrame(raf);
            run.innerHTML =
              '<div class="result ' + (place === 1 ? 'pass' : '') + '"><div class="rhead"><span class="place p' + place + '">' + place + '</span><div><h2>' + esc(title) + '</h2><p>' + F.spd(st.wpm) + ' ' + F.unit() + ' · ' + Math.round(st.acc) + '% нарийвчлал</p></div></div>' +
              '<ol class="podium">' + rows.map(x => '<li class="' + (x.r.you ? 'you' : '') + '"><span>' + esc(x.r.name) + '</span><b>' + F.fmtTime(x.t) + '</b></li>').join('') + '</ol>' +
              '<div class="ractions"><button class="btn primary" data-a="again">Дахин уралдах <kbd>Enter</kbd></button><button class="btn ghost" data-a="setup">Хүндрэл солих</button><a class="btn ghost" href="#games">Тоглоом руу</a></div></div>';
            $('[data-a=again]', run).addEventListener('click', start);
            $('[data-a=setup]', run).addEventListener('click', setup);
            const h = ev => ev.type === 'enter' && start();
            KS.input.attach(h);
            unbind = () => KS.input.detach(h);
          }, 900);
        }
      }
    }
    setup();
    return clear;
  };

  // =====================================================
  // Үг бороо
  // =====================================================
  KS.games.rain = function (main) {
    const p = KS.profiles.active();
    const C = KS.content, G = KS.progress, F = KS.fmt;
    const learned = G.learned(p);
    let mode = (p.games.rain && p.games.rain.mode) || (learned.size < 10 ? 'letters' : 'words');
    let raf = 0, unbind = null;

    function clear() {
      cancelAnimationFrame(raf);
      if (unbind) unbind();
      unbind = null;
    }
    function setup() {
      clear();
      const g = p.games.rain || {};
      main.innerHTML =
        '<section class="band game"><div class="lhead"><a class="back" href="#games">← Тоглоом</a><h1>Үг бороо</h1></div>' +
        '<div class="gsetup"><div class="gart big">' + KS.games.rainArt() + '</div><div>' +
        '<p class="lead">Тэнгэрээс үг бууж байна! Газарт хүрэхээс нь өмнө шивж ав. Үг алдах бүрт нэг гэр алдана — гурван гэрээ хамгаалаарай.</p>' +
        '<fieldset><legend>Төрөл</legend><div class="seg">' + [['letters', 'Үсэг'], ['words', 'Үг']].map(([v, t]) => '<label><input type="radio" name="md" value="' + v + '"' + (v === mode ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div>' +
        '<p class="help">Зөвхөн таны сурсан ' + learned.size + ' үсгийг ашиглана. Esc — түр зогсоох.</p></fieldset>' +
        '<button class="btn primary big" data-go>Тоглох <kbd>Enter</kbd></button>' +
        '<p class="gstat">Дээд оноо: ' + (g.best || 0) + '</p></div></div></section>';
      main.querySelectorAll('input[name=md]').forEach(i => i.addEventListener('change', () => (mode = i.value)));
      $('[data-go]', main).addEventListener('click', play);
      const h = ev => ev.type === 'enter' && play();
      KS.input.attach(h);
      unbind = () => KS.input.detach(h);
    }

    function play() {
      clear();
      const letters = [...learned];
      const words = C.wordsFor(learned).filter(w => w.length <= 9);
      const pool = mode === 'words' && words.length >= 6 ? words : null;
      main.innerHTML =
        '<section class="band game"><div class="lhead"><a class="back" href="#games">← Тоглоом</a><h1>Үг бороо</h1></div>' +
        '<div class="rain"><div class="hud"><span>Оноо <b data-h="s">0</b></span><span>Түвшин <b data-h="l">1</b></span><span class="lives" data-h="v"></span><button class="btn ghost small" data-pause>Түр зогсоох</button></div>' +
        '<div class="field"><svg class="rbg" viewBox="0 0 1000 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#143a72"/><stop offset="1" stop-color="#5b92cf"/></linearGradient></defs><rect width="1000" height="460" fill="url(#rs)"/><path d="M0 400 L120 360 L230 390 L360 350 L480 386 L620 356 L760 392 L880 362 L1000 390 L1000 420 L0 420Z" fill="#3f5f8f" opacity=".7"/><rect y="414" width="1000" height="46" fill="#7fa548"/>' + ger(90, 386, 0.7) + ger(470, 386, 0.7) + ger(850, 386, 0.7) + '</svg>' +
        '<div class="drops"></div><div class="banner" aria-live="polite"></div><div class="pause" hidden><div><b>Түр зогслоо</b><p>Үргэлжлүүлэхийн тулд дурын товч дарна уу.</p></div></div></div></div></section>';
      const field = $('.field', main), dropsEl = $('.drops', main), banner = $('.banner', main), pauseEl = $('.pause', main);
      const hud = { s: $('[data-h=s]', main), l: $('[data-h=l]', main), v: $('[data-h=v]', main) };
      const gerIcon = '<svg viewBox="-4 -2 72 46" aria-hidden="true"><path d="M2 20 L2 40 L62 40 L62 20 Z" fill="#f7f4ec" stroke="#8d98aa" stroke-width="2"/><path d="M-2 21 Q32 -1 66 21 Z" fill="#fdfbf6" stroke="#8d98aa" stroke-width="2"/><rect x="2" y="23" width="60" height="3" fill="#1d55a6"/><rect x="26" y="27" width="12" height="13" fill="#d2462f"/></svg>';
      const st = { score: 0, level: 1, lives: 3, cleared: 0, drops: [], target: null, spawnIn: 600, keys: 0, errs: 0, chars: 0, t0: 0, paused: false, over: false, ks: {} };
      let last = performance.now();
      const H = () => field.clientHeight - 54;
      function drawHud() {
        hud.s.textContent = st.score;
        hud.l.textContent = st.level;
        hud.v.innerHTML = [0, 1, 2].map(i => '<i class="' + (i < st.lives ? '' : 'lost') + '">' + gerIcon + '</i>').join('');
      }
      function say(t) {
        banner.textContent = t;
        banner.classList.remove('pop');
        void banner.offsetWidth;
        banner.classList.add('pop');
      }
      function spawn() {
        let w;
        if (pool) {
          const maxLen = 3 + st.level;
          const cand = pool.filter(x => x.length <= maxLen);
          w = C.rnd(cand.length ? cand : pool);
        } else {
          w = C.rnd(letters) + (st.level >= 4 && Math.random() > 0.5 ? C.rnd(letters) : '');
        }
        if (st.drops.some(d => d.w[0] === w[0] && d.y < 80)) return;
        const el = document.createElement('div');
        el.className = 'drop';
        el.innerHTML = '<span class="dn"></span><span class="rest">' + esc(w) + '</span>';
        dropsEl.appendChild(el);
        const fw = field.clientWidth;
        const x = 10 + Math.random() * Math.max(10, fw - 40 - w.length * 16 - 20);
        const d = { w, typed: 0, x, y: -36, el, v: 22 + st.level * 7 + Math.random() * 8 };
        el.style.left = x + 'px';
        st.drops.push(d);
      }
      function paintDrop(d) {
        d.el.firstChild.textContent = d.w.slice(0, d.typed);
        d.el.lastChild.textContent = d.w.slice(d.typed);
        d.el.classList.toggle('tgt', d === st.target);
      }
      function removeDrop(d, cls) {
        st.drops = st.drops.filter(x => x !== d);
        if (st.target === d) st.target = null;
        d.el.classList.add(cls);
        setTimeout(() => d.el.remove(), 380);
      }
      function lose(d) {
        removeDrop(d, 'lost');
        st.lives--;
        KS.sound.fail();
        drawHud();
        if (st.lives <= 0) gameOver();
      }
      function loop(now) {
        const dt = Math.min(80, now - last);
        last = now;
        if (!st.paused && !st.over) {
          st.spawnIn -= dt;
          if (st.spawnIn <= 0) {
            spawn();
            st.spawnIn = Math.max(650, 2300 - (st.level - 1) * 190) * (0.75 + Math.random() * 0.5);
          }
          const floor = H();
          st.drops.slice().forEach(d => {
            d.y += (d.v * dt) / 1000;
            d.el.style.transform = 'translateY(' + d.y.toFixed(1) + 'px)';
            if (d.y >= floor) lose(d);
          });
        }
        if (!st.over) raf = requestAnimationFrame(loop);
      }
      function handler(ev) {
        if (st.over) return;
        if (ev.type === 'esc') return togglePause();
        if (st.paused) {
          togglePause();
          if (ev.type !== 'char') return;
        }
        if (ev.type === 'back') {
          if (st.target) {
            st.target.typed = 0;
            const t = st.target;
            st.target = null;
            paintDrop(t);
          }
          return;
        }
        if (ev.type !== 'char') return;
        if (!st.t0) st.t0 = performance.now();
        const ch = ev.ch;
        st.keys++;
        if (!st.target) {
          const c = st.drops.filter(d => d.w[0] === ch).sort((a, b) => b.y - a.y)[0];
          if (!c) return miss(ch);
          st.target = c;
        }
        const d = st.target;
        const exp = d.w[d.typed];
        const k = st.ks[exp] || (st.ks[exp] = { n: 0, e: 0, ms: 0, t: 0 });
        if (ch !== exp) {
          k.e++;
          return miss(ch);
        }
        k.n++;
        d.typed++;
        st.chars++;
        KS.sound.key();
        paintDrop(d);
        if (d.typed >= d.w.length) {
          st.score += d.w.length * 10 * st.level;
          st.cleared++;
          KS.sound.pop();
          removeDrop(d, 'got');
          if (st.cleared % 8 === 0) {
            st.level++;
            say('Түвшин ' + st.level + '!');
          }
          drawHud();
        }
      }
      function miss() {
        st.errs++;
        KS.sound.err();
        field.classList.remove('shake');
        void field.offsetWidth;
        field.classList.add('shake');
      }
      function togglePause() {
        st.paused = !st.paused;
        pauseEl.hidden = !st.paused;
        if (!st.paused) last = performance.now();
      }
      function onVis() {
        if (document.hidden && !st.paused && !st.over) togglePause();
      }
      function gameOver() {
        st.over = true;
        cancelAnimationFrame(raf);
        KS.input.detach(handler);
        document.removeEventListener('visibilitychange', onVis);
        const ms = st.t0 ? performance.now() - st.t0 : 0;
        const wpm = ms > 1000 ? st.chars / 5 / (ms / 60000) : 0;
        const acc = st.keys ? ((st.keys - st.errs) / st.keys) * 100 : 100;
        const g = Object.assign({ best: 0, plays: 0 }, p.games.rain);
        const rec = st.score > g.best;
        g.best = Math.max(g.best, st.score);
        g.plays++;
        g.mode = mode;
        p.games.rain = g;
        if (ms > 5000) KS.progress.record(p, { kind: 'game', ref: 'rain', wpm, acc, ms, chars: st.chars, ks: st.ks });
        else KS.profiles.update(p, {});
        const box = document.createElement('div');
        box.className = 'over';
        box.innerHTML = '<div class="result"><div class="rhead"><div><h2>' + (rec ? 'Шинэ дээд оноо!' : 'Тоглоом дууслаа') + '</h2><p>Оноо ' + st.score + ' · түвшин ' + st.level + ' · ' + st.cleared + ' үг</p></div></div>' +
          '<div class="rstats"><div class="rs"><b>' + F.spd(wpm) + '</b><span>' + F.unit() + '</span></div><div class="rs"><b>' + Math.round(acc) + '%</b><span>нарийвчлал</span></div><div class="rs"><b>' + g.best + '</b><span>дээд оноо</span></div></div>' +
          '<div class="ractions"><button class="btn primary" data-a="again">Дахин тоглох <kbd>Enter</kbd></button><button class="btn ghost" data-a="setup">Төрөл солих</button><a class="btn ghost" href="#games">Тоглоом руу</a></div></div>';
        field.appendChild(box);
        $('[data-a=again]', box).addEventListener('click', play);
        $('[data-a=setup]', box).addEventListener('click', setup);
        const h = e => e.type === 'enter' && play();
        KS.input.attach(h);
        unbind = () => KS.input.detach(h);
      }
      $('[data-pause]', main).addEventListener('click', e => {
        e.currentTarget.blur();
        togglePause();
      });
      field.addEventListener('click', () => KS.input.focus());
      document.addEventListener('visibilitychange', onVis);
      KS.input.attach(handler);
      if (matchMedia('(pointer: coarse)').matches) KS.input.focus();
      unbind = () => {
        KS.input.detach(handler);
        document.removeEventListener('visibilitychange', onVis);
      };
      drawHud();
      say(pool ? 'Үгсийг шив!' : 'Үсгийг шив!');
      raf = requestAnimationFrame(loop);
    }
    setup();
    return clear;
  };
})();
