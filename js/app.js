/* ХурданШив — үндсэн програм: чиглүүлэлт ба дэлгэцүүд */
(function () {
  const KS = window.KS;
  const C = KS.content, P = KS.profiles, G = KS.progress, esc = KS.esc;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const main = $('#main');
  const S = () => KS.settings();
  let current = null; // идэвхтэй дэлгэцийн цэвэрлэгч

  // ---------- форматлах ----------
  const pad = n => String(n).padStart(2, '0');
  const fmtTime = ms => {
    const s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ':' + pad(s % 60);
  };
  const fmtDur = ms => {
    const m = Math.round(ms / 60000);
    if (m < 60) return m + ' мин';
    return Math.floor(m / 60) + ' цаг ' + (m % 60) + ' мин';
  };
  const fmtDate = t => {
    const d = new Date(t);
    return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
  };
  const unit = () => (S().unit === 'cpm' ? 'тэмдэгт/мин' : 'үг/мин');
  const spd = wpm => Math.round(S().unit === 'cpm' ? wpm * 5 : wpm);
  const KIND = { lesson: 'Хичээл', drill: 'Дасгал', test: 'Хурдны шалгалт', practice: 'Дасгал', game: 'Тоглоом' };
  KS.fmt = { fmtTime, fmtDur, fmtDate, unit, spd };

  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
  const stars = (n, cls) => '<span class="stars ' + (cls || '') + '" aria-label="' + n + ' од">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '">' + STAR + '</i>').join('') + '</span>';
  const ICON = {
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5v11h-13V10zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };
  KS.ui = { stars, ICON };

  // ---------- мэдэгдэл ----------
  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  let toastT = 0;
  KS.toast = (msg, action) => {
    toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button class="btn small">' + esc(action.label) + '</button>' : '');
    if (action) $('button', toastEl).onclick = () => {
      action.fn();
      toastEl.classList.remove('show');
    };
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), action ? 9000 : 4500);
  };

  // ---------- толгой хэсэг ----------
  const NAV = [
    ['home', 'Нүүр'], ['lessons', 'Хичээлүүд'], ['practice', 'Дасгал'], ['test', 'Хурдны шалгалт'],
    ['games', 'Тоглоом'], ['progress', 'Ахиц'], ['guide', 'Гарын заавар'], ['settings', 'Тохиргоо']
  ];
  function renderHeader(h) {
    const p = P.active();
    const nav = $('#nav');
    nav.innerHTML = p ? NAV.map(([id, t]) => '<a href="#' + id + '"' + (h === id || h.startsWith(id + '-') || (id === 'lessons' && h.startsWith('lesson-')) || (id === 'games' && (h === 'race' || h === 'rain')) ? ' aria-current="page"' : '') + '>' + t + '</a>').join('') : '';
    const who = $('#who');
    who.innerHTML = p ? '<a class="chip" href="#profiles" title="Хэрэглэгч солих"><span class="av">' + esc(p.name.slice(0, 1).toUpperCase()) + '</span><span class="nm">' + esc(p.name) + '</span></a>' : '';
  }

  // ---------- чиглүүлэлт ----------
  function route() {
    if (current) {
      try {
        current();
      } catch (e) {}
      current = null;
    }
    KS.input.detach();
    KS.voice.stop();
    let h = (location.hash || '').slice(1) || 'home';
    const p = P.active();
    if (!p && !['guide', 'settings', 'profiles'].includes(h)) h = 'profiles';
    renderHeader(h);
    window.scrollTo(0, 0);
    main.className = '';
    let m;
    if ((m = h.match(/^lesson-(\d+)$/))) current = lessonView(+m[1]);
    else if (h === 'profiles') current = profilesView();
    else if (h === 'lessons') current = lessonsView();
    else if (h === 'practice') current = practiceView();
    else if (h === 'test') current = testView();
    else if (h === 'games') current = gamesView();
    else if (h === 'race') current = KS.games.race(main);
    else if (h === 'rain') current = KS.games.rain(main);
    else if (h === 'progress') current = progressView();
    else if (h === 'guide') current = guideView();
    else if (h === 'settings') current = settingsView();
    else if (h === 'certificate') current = certificateView();
    else current = homeView();
    const f = main.querySelector('h1');
    if (f) document.title = f.textContent.trim().slice(0, 40) + ' · ХурданШив';
  }
  KS.go = h => {
    if (location.hash === '#' + h) route();
    else location.hash = h;
  };
  window.addEventListener('hashchange', route);

  // ================================================================
  // Шивэх хэсэг (хичээл, дасгал, шалгалтад нийтлэг)
  // ================================================================
  function Typer(host, o) {
    const set = S();
    const showKb = o.kb !== false && set.kb;
    host.innerHTML =
      '<div class="typer">' +
      '<div class="tbar"><div class="ttl"><b>' + esc(o.title || '') + '</b><span>' + esc(o.sub || '') + '</span></div>' +
      '<div class="live"><div class="lv"><span data-v="w">0</span><small>' + unit() + '</small></div>' +
      '<div class="lv"><span data-v="a">100</span><small>% нарийвчлал</small></div>' +
      '<div class="lv"><span data-v="t">' + (o.limitMs ? fmtTime(o.limitMs) : '0:00') + '</span><small>' + (o.limitMs ? 'үлдсэн' : 'хугацаа') + '</small></div></div></div>' +
      '<div class="pbar" aria-hidden="true"><i></i></div>' +
      '<div class="tbox" tabindex="0" aria-label="Шивэх текст"></div>' +
      '<div class="hintrow"><div class="hint" aria-live="polite"></div><div class="tact"><button class="btn ghost small" data-a="restart">Дахин эхлэх</button></div></div>' +
      (showKb ? '<div class="kbhost"></div>' : '') +
      '<div class="pause" hidden><div><b>Түр зогслоо</b><p>Үргэлжлүүлэхийн тулд дурын товч дарна уу.</p></div></div>' +
      '</div>';
    const tbox = $('.tbox', host), hint = $('.hint', host), bar = $('.pbar i', host), pauseEl = $('.pause', host);
    const lv = { w: $('[data-v=w]', host), a: $('[data-v=a]', host), t: $('[data-v=t]', host) };
    let sess, spans, kbv, timer, latinWarned = false, finished = false;

    function start(text) {
      sess = new KS.Session(text, { mode: set.errMode, limitMs: o.limitMs || 0 });
      spans = KS.text.renderText(tbox, text);
      kbv = showKb ? KS.kb.KeyboardView($('.kbhost', host)) : null;
      finished = false;
      paint(0);
      live();
      if (o.speak) KS.voice.letter(sess.expected);
    }
    function paint(from) {
      KS.text.paintText(spans, sess, from - 1, sess.pos + 2);
      KS.text.scrollToCursor(tbox, spans, sess.pos);
      bar.style.width = (o.limitMs ? Math.min(1, sess.elapsed() / o.limitMs) : sess.pos / sess.text.length) * 100 + '%';
      const ch = sess.expected;
      if (kbv) kbv.show(ch);
      if (ch == null) hint.textContent = '';
      else {
        const d = KS.layout.describe(set.nums, ch);
        hint.innerHTML = 'Дараагийн товч: <b>' + esc(d.label) + '</b> ' + (d.how ? '— ' + esc(d.how) : '');
      }
    }
    function live() {
      const st = sess.stats();
      lv.w.textContent = spd(st.wpm);
      lv.a.textContent = Math.round(st.acc);
      lv.t.textContent = fmtTime(o.limitMs ? o.limitMs - st.ms : st.ms);
      if (o.limitMs) bar.style.width = Math.min(1, st.ms / o.limitMs) * 100 + '%';
      if (o.onTick) o.onTick(sess, st);
    }
    function codeOf(ch) {
      const k = KS.layout.keyFor(set.nums, ch);
      return k ? k.code : '';
    }
    function done() {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      live();
      KS.input.detach(handler);
      if (o.speak) KS.voice.stop();
      if (kbv) kbv.show(null);
      o.onDone && o.onDone(sess, sess.stats());
    }
    function handler(ev) {
      if (finished) return;
      if (ev.type === 'esc') {
        if (sess.paused) {
          sess.resume();
          pauseEl.hidden = true;
        } else if (sess.start) {
          sess.pause();
          pauseEl.hidden = false;
        }
        return;
      }
      if (sess.paused) {
        sess.resume();
        pauseEl.hidden = true;
        if (ev.type !== 'char') return;
      }
      if (ev.type === 'back') {
        if (sess.back()) {
          paint(sess.pos);
          if (o.speak) KS.voice.letter(sess.expected);
        }
        return;
      }
      if (ev.type !== 'char') return;
      const exp = sess.expected;
      if (set.input === 'os' && /[a-z]/i.test(ev.ch) && /[а-яёөү]/i.test(exp || '')) {
        if (!latinWarned) {
          latinWarned = true;
          KS.toast('Таны компьютерын гар латин үсэг дээр байна. Монгол гар руу шилжүүлэх эсвэл програмын Монгол гарыг ашиглана уу.', {
            label: 'Програмын гар',
            fn: () => KS.setSetting('input', 'phys')
          });
        }
        return;
      }
      const prev = sess.pos;
      const r = sess.press(ev.ch);
      if (!r) return;
      if (r === 'ok') {
        KS.sound.key();
        kbv && kbv.flash(ev.code || codeOf(ev.ch));
      } else {
        KS.sound.err();
        kbv && kbv.flash(ev.code || codeOf(ev.ch), true);
        tbox.classList.remove('shake');
        void tbox.offsetWidth;
        tbox.classList.add('shake');
      }
      paint(Math.min(prev, sess.pos));
      if (sess.done) done();
      else if (o.speak) KS.voice.letter(sess.expected);
    }
    function onVis() {
      if (document.hidden && sess && sess.start && !sess.done && !sess.paused) {
        sess.pause();
        pauseEl.hidden = false;
      }
    }
    start(o.text);
    KS.input.attach(handler);
    timer = setInterval(() => {
      if (!sess.start || sess.paused || finished) return;
      if (sess.timeUp()) {
        sess.finish();
        paint(sess.pos);
        return done();
      }
      live();
    }, 200);
    tbox.addEventListener('click', () => KS.input.focus());
    if (matchMedia('(pointer: coarse)').matches) {
      KS.input.focus();
      if (!KS.touchHint) {
        KS.touchHint = true;
        KS.toast('Арван хуруун шивэлтийг гартай компьютер дээр сурах нь хамгийн үр дүнтэй.');
      }
    }
    $('[data-a=restart]', host).addEventListener('click', e => {
      e.currentTarget.blur();
      if (finished) return;
      start(o.regen ? o.regen() : sess.text);
    });
    document.addEventListener('visibilitychange', onVis);
    return {
      get sess() {
        return sess;
      },
      destroy() {
        clearInterval(timer);
        KS.input.detach(handler);
        if (o.speak) KS.voice.stop();
        document.removeEventListener('visibilitychange', onVis);
      }
    };
  }
  KS.Typer = Typer;

  const SPEAKER = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function voiceStatus() {
    return KS.voice.available()
      ? 'Үсгийн хичээлүүдэд (1–20) шивэх үсгийг хэлнэ. Хоолой: ' + esc(KS.voice.name)
      : 'Энэ хөтөчид монгол хоолой олдсонгүй. Windows дээр Microsoft Edge хөтчөөр нээж үзнэ үү.';
  }

  // ---------- дасгалжуулагчийн зөвлөгөө ----------
  function coach(sess, goal) {
    const st = sess.stats();
    const set = S();
    const tips = [];
    if (goal) {
      if (st.acc < goal.a) tips.push('Нарийвчлал зорилгоос (' + goal.a + '%) бага байна. Хурдаа бага зэрэг сааруулж, алдаагүй шивэхийг эрхэмлээрэй — хурд аяндаа нэмэгдэнэ.');
      else if (st.wpm < goal.w) tips.push('Нарийвчлал сайн байна! Одоо хэмнэлээ тогтвортой барьж, үгийн хооронд зогсолгүй шивэхийг хичээгээрэй.');
      else tips.push('Гайхалтай! Хурд, нарийвчлал хоёулаа зорилгод хүрлээ.');
    }
    const ent = Object.entries(sess.ks).filter(([c]) => c !== ' ');
    const probs = ent.filter(([, k]) => k.e >= 2 || (k.e >= 1 && k.e / (k.n + k.e) > 0.15)).sort((a, b) => b[1].e - a[1].e).slice(0, 3);
    probs.forEach(([c, k]) => {
      const d = KS.layout.describe(set.nums, c);
      tips.push('«' + c + '» товчинд ' + k.e + ' алдаа гарлаа. Үүнийг ' + d.how + 'гаар дарна.');
    });
    const subs = Object.entries(sess.subs).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 2);
    subs.forEach(([pair, n]) => {
      const [a, b] = pair.split('>');
      const nm = x => (x === ' ' ? 'хоосон зай' : '«' + x + '»');
      tips.push(nm(a) + ' гэхийн оронд ' + nm(b) + ' дарсан (' + n + ' удаа). Хуруугаа шалгаарай.');
    });
    let tm = 0, tt = 0;
    ent.forEach(([, k]) => {
      tm += k.ms;
      tt += k.t;
    });
    const mean = tt ? tm / tt : 0;
    const slow = ent.filter(([, k]) => k.t >= 3 && k.ms / k.t > mean * 1.7).sort((a, b) => b[1].ms / b[1].t - a[1].ms / a[1].t).slice(0, 2).map(([c]) => '«' + c + '»');
    if (slow.length) tips.push(slow.join(', ') + ' товчийг олоход удаж байна. Гар руугаа харалгүйгээр, хуруугаа гэрийн эгнээнээс сунгаж дарж дасаарай.');
    const weak = probs.map(([c]) => c);
    return { tips, weak };
  }

  function resultHTML(st, o) {
    const g = o.goal;
    const okW = !g || st.wpm >= g.w, okA = !g || st.acc >= g.a;
    return (
      '<div class="result ' + (o.passed === false ? 'fail' : 'pass') + '">' +
      '<div class="rhead">' + (o.badge || '') + '<div><h2>' + esc(o.title) + '</h2>' + (o.sub ? '<p>' + esc(o.sub) + '</p>' : '') + '</div></div>' +
      '<div class="rstats">' +
      '<div class="rs ' + (okW ? 'ok' : 'no') + '"><b>' + spd(st.wpm) + '</b><span>' + unit() + (g ? ' · зорилго ' + spd(g.w) : '') + '</span></div>' +
      '<div class="rs ' + (okA ? 'ok' : 'no') + '"><b>' + Math.round(st.acc * 10) / 10 + '%</b><span>нарийвчлал' + (g ? ' · зорилго ' + g.a + '%' : '') + '</span></div>' +
      '<div class="rs"><b>' + fmtTime(st.ms) + '</b><span>хугацаа</span></div>' +
      '<div class="rs"><b>' + st.errs + '</b><span>алдаа</span></div>' +
      '</div>' +
      (o.tips && o.tips.length ? '<div class="coach"><h3>Дасгалжуулагчийн зөвлөгөө</h3><ul>' + o.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' : '') +
      '<div class="ractions">' + (o.actions || []).map((a, i) => '<button class="btn ' + (i === 0 ? 'primary' : 'ghost') + '" data-i="' + i + '">' + esc(a.label) + (i === 0 ? ' <kbd>Enter</kbd>' : '') + '</button>').join('') + '</div>' +
      '</div>'
    );
  }
  function bindActions(host, actions) {
    $$('.ractions .btn', host).forEach(b => b.addEventListener('click', () => actions[+b.dataset.i].fn()));
    const h = ev => {
      if (ev.type === 'enter' && actions[0]) actions[0].fn();
    };
    KS.input.attach(h);
    return () => KS.input.detach(h);
  }

  // ================================================================
  // Хэрэглэгч сонгох
  // ================================================================
  function profilesView() {
    const list = P.list();
    const act = P.active();
    main.innerHTML =
      '<section class="band welcome">' +
      '<div class="wl-text"><h1>Арван хуруугаараа монголоор хурдан шивж сур</h1>' +
      '<p class="lead">ХурданШив бол монгол кирилл гарын шивэлтийн бүрэн сургалт: 32 хичээл, хувийн дасгалжуулагч, хурдны шалгалт, тоглоом ба гэрчилгээ.</p></div>' +
      '<div class="wl-pic">' + KS.kb.keyboardHTML({ latin: false }) + '</div></section>' +
      '<section class="band profiles"><h2>' + (list.length ? 'Хэн шивэх гэж байна вэ?' : 'Эхлэхийн тулд нэрээ оруулна уу') + '</h2>' +
      '<div class="pgrid">' +
      list.map(p => {
        const s = G.summary(p);
        return '<div class="pcard' + (act && act.id === p.id ? ' active' : '') + '"><button class="pick" data-id="' + esc(p.id) + '"><span class="av big">' + esc(p.name.slice(0, 1).toUpperCase()) + '</span><b>' + esc(p.name) + '</b><span>' + s.done + '/' + s.total + ' хичээл · шилдэг ' + spd(s.best) + ' ' + unit() + '</span></button>' +
          '<button class="del" data-del="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' хэрэглэгчийг устгах">Устгах</button></div>';
      }).join('') +
      '<form class="pcard newp" autocomplete="off"><label for="pn">Шинэ хэрэглэгч</label><input id="pn" name="n" maxlength="40" placeholder="Таны нэр" required>' +
      '<fieldset><legend>Зорилтот хурд</legend>' +
      [[20, 'Эхлэгч'], [30, 'Дунд'], [40, 'Ахисан'], [50, 'Мэргэжлийн']].map(([v, t]) => '<label class="opt"><input type="radio" name="t" value="' + v + '"' + (v === 30 ? ' checked' : '') + '><span>' + t + ' · ' + v + ' үг/мин</span></label>').join('') +
      '</fieldset><button class="btn primary">Эхлэх</button></form>' +
      '</div><p class="note">Ахиц тань энэ төхөөрөмжийн хөтөч дээр хадгалагдана' + (KS.cloud.status === 'on' ? ', мөн таны claude.ai бүртгэлд нууцаар хадгалагдана' : '') + '.</p></section>';
    $$('.pick', main).forEach(b => b.addEventListener('click', () => {
      P.select(b.dataset.id);
      KS.go('home');
    }));
    $$('.del', main).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.sure) {
        P.remove(b.dataset.del);
        route();
      } else {
        b.dataset.sure = '1';
        b.textContent = 'Үнэхээр устгах уу?';
        b.classList.add('danger');
      }
    }));
    $('.newp', main).addEventListener('submit', e => {
      e.preventDefault();
      const f = e.currentTarget;
      const name = f.n.value.trim();
      if (!name) return f.n.focus();
      P.create(name, +f.t.value);
      KS.go('lesson-1');
    });
    if (!list.length) setTimeout(() => $('#pn') && $('#pn').focus(), 50);
    return null;
  }

  // ================================================================
  // Нүүр
  // ================================================================
  function learnedKeyboard(p, nextL) {
    const learned = G.learned(p);
    const maxP = G.maxPassed(p);
    const known = maxP ? C.lettersUpTo(maxP) : new Set();
    if (S().unlockAll) C.ALL_LETTERS.forEach(c => known.add(c));
    const nk = nextL && nextL.keys && !nextL.kind ? new Set(nextL.keys) : new Set();
    const html = KS.kb.keyboardHTML();
    const wrap = document.createElement('div');
    wrap.innerHTML = html;
    const map = KS.layout.get(S().nums).map;
    $$('.key', wrap).forEach(k => {
      const code = k.dataset.code;
      const ch = map[code] && map[code][0];
      if (code in KS.layout.LETTERS) {
        if (nk.has(ch)) k.classList.add('new');
        else if (!known.has(ch)) k.classList.add('dim');
      } else if (code !== 'Space') k.classList.add('dim');
    });
    return { html: wrap.innerHTML, count: known.size, learned };
  }

  function homeView() {
    const p = P.active();
    const s = G.summary(p);
    const nl = G.nextLesson(p);
    const kb = learnedKeyboard(p, nl);
    const weak = G.weakKeys(p, G.learned(p)).slice(0, 6);
    const hist = p.history.filter(h => h.k !== 'drill').slice(-6).reverse();
    const lessonTitle = l => 'Хичээл ' + l.n + ': ' + l.title;
    main.innerHTML =
      '<section class="band hero">' +
      '<div class="hero-text">' +
      '<h1>Сайн байна уу, ' + esc(p.name) + '!</h1>' +
      (nl
        ? '<p class="lead">' + (s.done ? 'Та ' + s.done + ' хичээл давжээ. Ингээд үргэлжлүүлье.' : 'Эхний хичээлээр хуруугаа гэрийн эгнээнд тавьж сурна.') + '</p>' +
          '<a class="btn primary big" href="#lesson-' + nl.n + '">' + ICON.play + '<span>' + esc(lessonTitle(nl)) + '</span></a>' +
          '<p class="sub">' + esc(C.STAGES[nl.st - 1].name) + ' · зорилго ' + spd(G.goalFor(nl, p).w) + ' ' + unit() + ', ' + G.goalFor(nl, p).a + '% нарийвчлал</p>'
        : '<p class="lead">Баяр хүргэе! Та сургалтыг бүрэн дүүргэлээ. Хурдны шалгалт, тоглоомоор хурдаа улам ахиулаарай.</p><a class="btn primary big" href="#certificate">Гэрчилгээгээ харах</a>') +
      '<div class="tiles">' +
      '<div class="tile"><b>' + spd(s.best) + '</b><span>шилдэг хурд, ' + unit() + '</span></div>' +
      '<div class="tile"><b>' + (s.avgA ? Math.round(s.avgA) + '%' : '—') + '</b><span>дундаж нарийвчлал</span></div>' +
      '<div class="tile"><b>' + s.done + '<small>/' + s.total + '</small></b><span>давсан хичээл</span></div>' +
      '<div class="tile"><b>' + fmtDur(s.ms) + '</b><span>дасгал хийсэн хугацаа</span></div>' +
      '</div></div>' +
      '<figure class="hero-pic">' + kb.html + '<figcaption>Сурсан үсэг: <b>' + kb.count + '</b> / 35' + (nl && nl.keys && !nl.kind ? ' · дараагийнх нь шараар тодорсон' : '') + '</figcaption></figure>' +
      '</section>' +
      '<section class="band grid3">' +
      '<div class="card"><h2>Сул товчнууд</h2>' +
      (weak.length
        ? '<p>Алдаа их гардаг эсвэл удаан олдог товчнууд:</p><div class="chips">' + weak.map(w => '<span class="kc">' + esc(w.ch) + '<small>' + Math.round(w.er * 100) + '%</small></span>').join('') + '</div><a class="btn" href="#practice" data-weak>Сул товчны дасгал</a>'
        : '<p>Хэдэн хичээл хийсний дараа дасгалжуулагч таны сул товчнуудыг олж, тусгай дасгал санал болгоно.</p>') +
      '</div>' +
      '<div class="card"><h2>Хурдаа шалга, тогло</h2><div class="quick">' +
      '<a href="#test"><b>Хурдны шалгалт</b><span>1–5 минутын шалгалт</span></a>' +
      '<a href="#race"><b>Хурдан морь</b><span>Наадмын уралдаан</span></a>' +
      '<a href="#rain"><b>Үг бороо</b><span>Унаж буй үгсийг шив</span></a>' +
      '</div></div>' +
      '<div class="card"><h2>Сүүлийн дасгалууд</h2>' +
      (hist.length
        ? '<ul class="hist">' + hist.map(h => '<li><span>' + esc(KIND[h.k] || h.k) + (h.k === 'lesson' ? ' ' + esc(h.r) : '') + '</span><b>' + spd(h.w) + '</b><small>' + Math.round(h.a) + '%</small></li>').join('') + '</ul><a class="more" href="#progress">Бүх ахицыг харах</a>'
        : '<p>Одоогоор дасгал хийгээгүй байна. Эхний хичээлээ эхлүүлээрэй!</p>') +
      '</div></section>';
    const wb = $('[data-weak]', main);
    if (wb) wb.addEventListener('click', () => (KS.pendingPractice = 'weak'));
    const h = ev => {
      if (ev.type === 'enter' && nl) KS.go('lesson-' + nl.n);
    };
    KS.input.attach(h);
    return () => KS.input.detach(h);
  }

  // ================================================================
  // Хичээлийн жагсаалт
  // ================================================================
  function lessonsView() {
    const p = P.active();
    const nl = G.nextLesson(p);
    main.innerHTML =
      '<section class="band"><div class="phead"><h1>Хичээлүүд</h1><p class="lead">6 үе шат, 32 хичээл. Хичээл бүр шинэ товчтой танилцаж, дасгал хийгээд, хурд ба нарийвчлалын шалгалтаар төгсөнө.</p></div>' +
      C.STAGES.map(st => {
        const ls = C.LESSONS.filter(l => l.st === st.id);
        const done = ls.filter(l => p.lessons[l.n] && p.lessons[l.n].passed).length;
        return '<div class="stage"><div class="sthead"><span class="stn">' + st.id + '</span><div><h2>' + esc(st.name) + '</h2><p>' + esc(st.desc) + '</p></div><span class="stc">' + done + '/' + ls.length + '</span></div><div class="lgrid">' +
          ls.map(l => {
            const r = p.lessons[l.n];
            const open = G.unlocked(p, l.n);
            const g = G.goalFor(l, p);
            const cls = r && r.passed ? 'done' : nl && nl.n === l.n ? 'now' : open ? '' : 'locked';
            const keys = l.keys ? '<span class="lk">' + l.keys.split('').map(c => '<i>' + esc(c) + '</i>').join('') + '</span>' : '';
            const inner = '<span class="ln">' + l.n + '</span><span class="lt">' + esc(l.title) + '</span>' + keys +
              '<span class="lm">' + (r && r.passed ? stars(r.stars) + '<small>' + spd(r.w) + ' ' + unit() + '</small>' : open ? '<small>Зорилго ' + spd(g.w) + ' ' + unit() + ' · ' + g.a + '%</small>' : ICON.lock + '<small>Түгжээтэй</small>') + '</span>';
            return open ? '<a class="lcard ' + cls + '" href="#lesson-' + l.n + '">' + inner + '</a>' : '<div class="lcard ' + cls + '" aria-disabled="true">' + inner + '</div>';
          }).join('') + '</div></div>';
      }).join('') + '</section>';
    return null;
  }

  // ================================================================
  // Хичээл
  // ================================================================
  function introTip(L) {
    const set = S();
    const d = c => KS.layout.describe(set.nums, c).how;
    if (L.kind === 'punct1') return 'Монгол гар дээр цэг, таслал тооны эгнээнд байрладаг: цэг «.» — ' + d('.') + ', таслал «,» — ' + d(',') + '. Цэг, таслалын дараа хоосон зай авна.';
    if (L.kind === 'punct2') return 'Асуултын тэмдэг «?» — ' + d('?') + ', зураас «-» — ' + d('-') + ', хашилт «"» — ' + d('"') + ', хоёр цэг «:» — ' + d(':') + '.';
    if (L.kind === 'num') return 'Тоонууд гарын хамгийн дээд эгнээнд байрладаг. ' + (set.nums === 'win' ? 'Энэ байршилд тоо бичихдээ Shift дарна — Shift-гүй дарвал тэмдэгт гарна.' : 'Энэ байршилд тоо Shift-гүй шууд бичигдэнэ.') + ' Хуруугаа сунгаж дараад, буцааж гэрийн эгнээнд тавь. Таны гар өөр бол Тохиргоо хэсгээс тооны эгнээний хувилбарыг солино уу.';
    if (L.kind === 'sym') return '₮ — ' + d('₮') + ', % — ' + d('%') + ', № — ' + d('№') + '. ₮ ба % тэмдэгтийг тооны ард зайгүй залгаж бичнэ.';
    return L.tip || '';
  }

  function lessonView(n) {
    const p = P.active();
    const L = C.LESSONS.find(l => l.n === n);
    if (!L) {
      KS.go('lessons');
      return null;
    }
    if (!G.unlocked(p, n)) {
      main.innerHTML = '<section class="band narrow"><h1>Хичээл ' + n + ' түгжээтэй байна</h1><p class="lead">Өмнөх хичээлийн шалгалтыг давсны дараа нээгдэнэ.</p><a class="btn primary" href="#lessons">Хичээлүүд рүү буцах</a></section>';
      return null;
    }
    let built = C.build(n);
    const goal = G.goalFor(L, p);
    let steps = [{ type: 'intro', title: 'Танилцуулга' }].concat(built.steps);
    let idx = 0, typer = null, unbind = null;
    main.innerHTML =
      '<section class="band lesson">' +
      '<div class="lhead"><a class="back" href="#lessons">← Хичээлүүд</a><h1>Хичээл ' + n + ' · ' + esc(L.title) + '</h1><ol class="stepper"></ol></div>' +
      '<div class="stage-host"></div></section>';
    const host = $('.stage-host', main), stepper = $('.stepper', main);

    function renderStepper() {
      stepper.innerHTML = steps.map((s, i) => '<li class="' + (i < idx ? 'done' : i === idx ? 'now' : '') + '"><button data-i="' + i + '"' + (i > idx ? ' disabled' : '') + '>' + esc(s.title) + '</button></li>').join('');
      $$('button', stepper).forEach(b => b.addEventListener('click', () => show(+b.dataset.i)));
    }
    function clear() {
      if (typer) typer.destroy();
      typer = null;
      if (unbind) unbind();
      unbind = null;
    }
    function show(i) {
      clear();
      idx = i;
      renderStepper();
      const s = steps[i];
      if (s.type === 'intro') return intro();
      typer = Typer(host, {
        text: s.text,
        title: s.type === 'test' ? 'Шалгалт' : s.title,
        sub: s.type === 'test' ? 'Зорилго: ' + spd(goal.w) + ' ' + unit() + ', ' + goal.a + '% нарийвчлал' : s.sub,
        speak: L.st <= 3,
        onDone: (sess, st) => (s.type === 'test' ? testDone(sess, st) : drillDone(sess, st))
      });
    }
    function intro() {
      const set = S();
      let caps = '';
      const talk = L.st <= 3 && KS.voice.on();
      if (L.keys) {
        caps = L.keys.split('').map(c => {
          const d = KS.layout.describe(set.nums, c);
          const cap = talk && C.LETTER_NAMES[c]
            ? '<button class="say" data-say="' + esc(c) + '" aria-label="«' + esc(c) + '» үсгийг сонсох" title="Сонсох"><b>' + esc(c) + '</b><i>' + SPEAKER + '</i></button>'
            : '<b>' + esc(c) + '</b>';
          return '<div class="bigkey" data-f="' + (d.finger || '') + '">' + cap + '<span>' + esc(d.how) + '</span></div>';
        }).join('');
      } else if (L.kind === 'caps') {
        caps = '<div class="bigkey" data-f="L5"><b class="sm">Shift</b><span>зүүн гарын чигчий хуруу — баруун гарын үсэгт</span></div><div class="bigkey" data-f="R5"><b class="sm">Shift</b><span>баруун гарын чигчий хуруу — зүүн гарын үсэгт</span></div>';
      }
      host.innerHTML =
        '<div class="intro"><div class="intro-main">' +
        (caps ? '<div class="bigkeys">' + caps + '</div>' : '') +
        '<p class="tip">' + esc(introTip(L)) + '</p>' +
        '<ol class="plan">' + steps.slice(1).map(s => '<li><b>' + esc(s.title) + '</b>' + (s.type === 'test' ? ' — ' + spd(goal.w) + ' ' + unit() + ', ' + goal.a + '%' : '') + '</li>').join('') + '</ol>' +
        '<button class="btn primary big" data-go>Эхлэх <kbd>Enter</kbd></button></div>' +
        '<div class="kbhost"></div></div>';
      const kbh = $('.kbhost', host);
      if (S().kb) {
        const v = KS.kb.KeyboardView(kbh);
        const known = C.lettersUpTo(n);
        const map = KS.layout.get(set.nums).map;
        Object.keys(v.keys).forEach(code => {
          const ch = map[code] && map[code][0];
          if (L.keys && L.keys.includes(ch)) v.keys[code].classList.add('new');
          else if (code in KS.layout.LETTERS && !known.has(ch)) v.keys[code].classList.add('dim');
        });
        if (L.keys) {
          L.keys.split('').forEach(c => {
            const k = KS.layout.keyFor(set.nums, c);
            if (k && v.keys[k.code]) v.keys[k.code].classList.add('new');
            if (k && k.shift && v.keys[KS.layout.shiftCodeFor(k.code)]) v.keys[KS.layout.shiftCodeFor(k.code)].classList.add('new');
          });
          const fs = new Set(L.keys.split('').map(c => (KS.layout.keyFor(set.nums, c) || {}).code).map(c => KS.layout.FINGER[c]));
          $$('.fg', kbh).forEach(f => fs.has(f.dataset.f) && f.classList.add('on'));
        }
      }
      $$('[data-say]', host).forEach(b => b.addEventListener('click', e => {
        // Хулганаар дарсан бол Enter дахин «Эхлэх» болж ажиллах ёстой.
        if (e.detail) b.blur();
        KS.voice.letter(b.dataset.say, true);
      }));
      if (talk && L.keys) {
        const names = L.keys.split('').map(c => C.LETTER_NAMES[c]).filter(Boolean);
        if (names.length) KS.voice.say((names.length > 1 ? 'Шинэ үсгүүд: ' : 'Шинэ үсэг: ') + names.join(', '));
      }
      $('[data-go]', host).addEventListener('click', () => show(1));
      const h = ev => ev.type === 'enter' && show(1);
      KS.input.attach(h);
      unbind = () => KS.input.detach(h);
    }
    function drillDone(sess, st) {
      G.record(p, { kind: 'drill', ref: String(n), wpm: st.wpm, acc: st.acc, ms: st.ms, chars: st.chars, ks: sess.ks });
      KS.sound.pop();
      const nextIsTest = steps[idx + 1] && steps[idx + 1].type === 'test';
      const msg = st.acc >= 95 ? 'Маш сайн!' : st.acc >= 88 ? 'Сайн байна!' : 'Болгоомжтой шивээрэй.';
      const actions = [
        { label: nextIsTest ? 'Шалгалт руу' : 'Дараагийн дасгал', fn: () => show(idx + 1) },
        { label: 'Дахин хийх', fn: () => show(idx) }
      ];
      host.innerHTML = resultHTML(st, { title: msg, sub: steps[idx].title + ' дууслаа', actions, tips: st.acc < 90 ? coach(sess).tips.slice(0, 2) : [] });
      unbind = bindActions(host, actions);
    }
    function testDone(sess, st) {
      const nStars = G.starsFor(goal, st.wpm, st.acc);
      const passed = nStars > 0;
      const prevBest = (p.lessons[n] && p.lessons[n].stars) || 0;
      G.lessonResult(p, n, st.wpm, st.acc, nStars);
      G.record(p, { kind: 'lesson', ref: String(n), wpm: st.wpm, acc: st.acc, ms: st.ms, chars: st.chars, ks: sess.ks });
      passed ? KS.sound.done() : KS.sound.fail();
      const c = coach(sess, goal);
      const nextL = C.LESSONS.find(l => l.n === n + 1);
      const weakAct = { label: 'Сул товчны дасгал', fn: () => { KS.pendingPractice = c.weak.length ? { keys: c.weak } : 'weak'; KS.go('practice'); } };
      const retry = { label: 'Шалгалтыг дахин өгөх', fn: () => { built = C.build(n); steps = [steps[0]].concat(built.steps); show(steps.length - 1); } };
      let actions;
      if (passed) {
        actions = [nextL ? { label: 'Дараагийн хичээл', fn: () => KS.go('lesson-' + (n + 1)) } : { label: 'Гэрчилгээ авах', fn: () => KS.go('certificate') }, retry];
        if (c.weak.length) actions.push(weakAct);
      } else {
        actions = [retry, { label: 'Дасгалуудыг давтах', fn: () => { built = C.build(n); steps = [steps[0]].concat(built.steps); show(1); } }, weakAct];
      }
      host.innerHTML = resultHTML(st, {
        goal,
        passed,
        title: passed ? (n === 32 ? 'Баяр хүргэе! Та сургалтыг төгслөө!' : 'Тэнцлээ!') : 'Арай л дутлаа',
        sub: passed ? (nStars > prevBest && prevBest ? 'Шинэ амжилт — ' + nStars + ' од!' : 'Хичээл ' + n + ' амжилттай') : 'Зорилгод хүрэхийн тулд дахин оролдоорой',
        badge: passed ? stars(nStars, 'big') : '',
        tips: c.tips,
        actions
      });
      unbind = bindActions(host, actions);
    }
    show(0);
    return () => clear();
  }

  // ================================================================
  // Дасгал
  // ================================================================
  function practiceView() {
    const p = P.active();
    const allowed = G.learned(p);
    const weak = G.weakKeys(p, allowed).slice(0, 5);
    const pending = KS.pendingPractice;
    KS.pendingPractice = null;
    let typer = null, unbind = null;
    const modes = [
      ['weak', 'Сул товчнууд', weak.length ? 'Таны сул товч: ' + weak.map(w => w.ch).join(' ') : 'Дасгалжуулагч таны алдааг шинжилж, тусгай дасгал бэлдэнэ.'],
      ['pick', 'Товч сонгох', 'Дасгал хийх товчнуудаа гар дээрээс өөрөө сонгоно.'],
      ['words', 'Түгээмэл үгс', 'Сурсан үсгүүдээрээ бүтсэн үгс.'],
      ['prov', 'Зүйр цэцэн үг', 'Ардын мэргэн үгс.'],
      ['mongolia', 'Монгол орон', 'Эх орны тухай өгүүллэг.'],
      ['sent', 'Өгүүлбэр', 'Өдөр тутмын өгүүлбэрүүд.'],
      ['num', 'Тоо', 'Тоо, огноо, үнэ орсон өгүүлбэр.'],
      ['custom', 'Өөрийн текст', 'Хүссэн текстээ буулгаж дасгал хийнэ.']
    ];
    main.innerHTML =
      '<section class="band"><div class="phead"><h1>Дасгал</h1><p class="lead">Хичээлээс гадуур чөлөөтэй дасгал хийх хэсэг. Дасгал бүрийн үр дүн таны ахицад тооцогдоно.</p></div>' +
      '<div class="mgrid">' + modes.map(([id, t, d]) => '<button class="mcard" data-m="' + id + '"><b>' + t + '</b><span>' + esc(d) + '</span></button>').join('') + '</div>' +
      '<div class="ppanel" data-p="pick" hidden><p>Товчнуудаа сонгоод «Эхлэх» дарна уу.</p><div class="kbhost pickkb"></div><button class="btn primary" data-start="pick">Эхлэх</button></div>' +
      '<div class="ppanel" data-p="custom" hidden><label for="ctext">Текстээ энд буулгана уу</label><textarea id="ctext" rows="5" maxlength="4000" placeholder="Жишээ нь: дуртай номынхоо нэг хэсэг"></textarea><button class="btn primary" data-start="custom">Эхлэх</button></div>' +
      '<div class="run"></div></section>';
    const run = $('.run', main);
    const picked = new Set();
    function clear() {
      if (typer) typer.destroy();
      typer = null;
      if (unbind) unbind();
      unbind = null;
    }
    function panel(id) {
      $$('.ppanel', main).forEach(x => (x.hidden = x.dataset.p !== id));
      $$('.mcard', main).forEach(x => x.classList.toggle('on', x.dataset.m === id));
    }
    function textFor(m, keys) {
      if (m === 'weak') {
        const ks = keys || weak.map(w => w.ch);
        if (!ks.length) return null;
        return C.weakDrill(ks, allowed.size >= 8 ? allowed : C.ALL_LETTERS, 160);
      }
      if (m === 'pick') return picked.size ? C.weakDrill([...picked], new Set([...allowed, ...picked]), 160) : null;
      if (m === 'words') return C.textSource('words', 180, allowed);
      if (m === 'custom') {
        const t = ($('#ctext').value || '').replace(/\s+/g, ' ').trim();
        return t || null;
      }
      return C.textSource(m, m === 'mongolia' ? 260 : 200);
    }
    function begin(m, keys) {
      clear();
      const text = textFor(m, keys);
      if (!text) {
        if (m === 'weak') KS.toast('Сул товч тодорхойлоход хангалттай мэдээлэл алга. Эхлээд хэдэн хичээл хийгээрэй.');
        else if (m === 'pick') KS.toast('Дор хаяж нэг товч сонгоно уу.');
        else KS.toast('Текст хоосон байна.');
        return;
      }
      const title = (modes.find(x => x[0] === m) || [])[1];
      typer = Typer(run, {
        text,
        title,
        sub: keys ? 'Товч: ' + keys.join(' ') : '',
        regen: m === 'custom' ? null : () => textFor(m, keys),
        onDone: (sess, st) => {
          G.record(p, { kind: 'practice', ref: m, wpm: st.wpm, acc: st.acc, ms: st.ms, chars: st.chars, ks: sess.ks });
          KS.sound.done();
          const c = coach(sess);
          const actions = [{ label: 'Дахин', fn: () => begin(m, keys) }, { label: 'Өөр дасгал сонгох', fn: () => { clear(); run.innerHTML = ''; window.scrollTo({ top: 0, behavior: 'smooth' }); } }];
          if (c.weak.length) actions.push({ label: 'Алдсан товчоор дасгал', fn: () => begin('weak', c.weak) });
          run.innerHTML = resultHTML(st, { title: 'Дасгал дууслаа', sub: title, tips: c.tips, actions });
          unbind = bindActions(run, actions);
        }
      });
      run.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    $$('.mcard', main).forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.m;
      if (m === 'pick' || m === 'custom') {
        clear();
        run.innerHTML = '';
        panel(m);
        if (m === 'custom') $('#ctext').focus();
        return;
      }
      panel(null);
      begin(m);
    }));
    // товч сонгох гар
    const pk = $('.pickkb', main);
    pk.innerHTML = KS.kb.keyboardHTML();
    const map = KS.layout.get(S().nums).map;
    $$('.key', pk).forEach(k => {
      const code = k.dataset.code;
      if (!(code in KS.layout.LETTERS)) {
        k.classList.add('dim');
        return;
      }
      k.setAttribute('role', 'button');
      k.tabIndex = 0;
      const toggle = () => {
        const ch = map[code][0];
        picked.has(ch) ? picked.delete(ch) : picked.add(ch);
        k.classList.toggle('picked', picked.has(ch));
      };
      k.addEventListener('click', toggle);
      k.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
    $('[data-start=pick]', main).addEventListener('click', () => begin('pick'));
    $('[data-start=custom]', main).addEventListener('click', () => begin('custom'));
    if (pending === 'weak') begin('weak');
    else if (pending && pending.keys) begin('weak', pending.keys);
    return () => clear();
  }

  // ================================================================
  // Хурдны шалгалт
  // ================================================================
  function testView() {
    const p = P.active();
    let typer = null, unbind = null;
    let dur = 2, src = G.maxPassed(p) >= 24 ? 'mongolia' : 'words';
    const best = () => p.history.filter(h => h.k === 'test').reduce((m, h) => Math.max(m, h.w), 0);
    function clear() {
      if (typer) typer.destroy();
      typer = null;
      if (unbind) unbind();
      unbind = null;
    }
    function setup() {
      clear();
      const tests = p.history.filter(h => h.k === 'test').slice(-5).reverse();
      main.innerHTML =
        '<section class="band"><div class="phead"><h1>Хурдны шалгалт</h1><p class="lead">Тогтоосон хугацаанд аль болох хурдан, алдаагүй шивнэ. Шалгалт эхний товч дарахад эхэлнэ.</p></div>' +
        '<div class="testcfg">' +
        '<fieldset><legend>Хугацаа</legend><div class="seg">' + [1, 2, 3, 5].map(m => '<label><input type="radio" name="d" value="' + m + '"' + (m === dur ? ' checked' : '') + '><span>' + m + ' мин</span></label>').join('') + '</div></fieldset>' +
        '<fieldset><legend>Текст</legend><div class="seg">' + [['words', 'Сурсан үсгийн үгс'], ['mongolia', 'Өгүүллэг'], ['prov', 'Зүйр үг'], ['sent', 'Өгүүлбэр']].map(([v, t]) => '<label><input type="radio" name="s" value="' + v + '"' + (v === src ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div></fieldset>' +
        '<button class="btn primary big" data-go>Шалгалт эхлүүлэх <kbd>Enter</kbd></button>' +
        '<div class="tbest"><b>' + spd(best()) + '</b><span>таны шилдэг үр дүн, ' + unit() + '</span></div></div>' +
        (tests.length ? '<h2 class="h2s">Сүүлийн шалгалтууд</h2><table class="tbl stack"><thead><tr><th>Огноо</th><th>Хугацаа</th><th class="r">Хурд</th><th class="r">Нарийвчлал</th></tr></thead><tbody>' +
          tests.map(h => '<tr><td>' + fmtDate(h.t) + '</td><td>' + esc(h.r) + '</td><td class="r">' + spd(h.w) + '</td><td class="r">' + Math.round(h.a) + '%</td></tr>').join('') + '</tbody></table>' : '') +
        '<div class="run"></div></section>';
      $$('input[name=d]', main).forEach(i => i.addEventListener('change', () => (dur = +i.value)));
      $$('input[name=s]', main).forEach(i => i.addEventListener('change', () => (src = i.value)));
      $('[data-go]', main).addEventListener('click', go);
      const h = ev => ev.type === 'enter' && go();
      KS.input.attach(h);
      unbind = () => KS.input.detach(h);
    }
    function go() {
      clear();
      const len = dur * 650;
      const text = C.textSource(src, len, G.learned(p));
      main.innerHTML = '<section class="band"><div class="lhead"><button class="back linkbtn" data-back>← Буцах</button><h1>Хурдны шалгалт · ' + dur + ' минут</h1></div><div class="run"></div></section>';
      $('[data-back]', main).addEventListener('click', setup);
      const run = $('.run', main);
      typer = Typer(run, {
        text,
        title: 'Шалгалт',
        sub: 'Эхний товч дарахад цаг эхэлнэ · Esc — түр зогсоох',
        limitMs: dur * 60000,
        onDone: (sess, st) => {
          const prev = best();
          G.record(p, { kind: 'test', ref: dur + ' мин', wpm: st.wpm, acc: st.acc, ms: st.ms, chars: st.chars, ks: sess.ks });
          KS.sound.done();
          const c = coach(sess);
          const rec = st.wpm > prev && st.acc >= 90;
          const actions = [{ label: 'Дахин өгөх', fn: go }, { label: 'Тохиргоо солих', fn: setup }];
          run.innerHTML = resultHTML(st, {
            title: rec ? 'Шинэ дээд амжилт!' : 'Шалгалт дууслаа',
            sub: Math.round(st.cpm) + ' тэмдэгт/мин · ' + st.chars + ' тэмдэгт' + (prev ? ' · өмнөх шилдэг ' + spd(prev) + ' ' + unit() : ''),
            tips: c.tips,
            actions
          });
          unbind = bindActions(run, actions);
        }
      });
    }
    setup();
    return () => clear();
  }

  // ================================================================
  // Тоглоом
  // ================================================================
  function gamesView() {
    const p = P.active();
    const g = p.games || {};
    main.innerHTML =
      '<section class="band"><div class="phead"><h1>Тоглоом</h1><p class="lead">Тоглоом тоглож байхдаа ч шивэх чадвараа ахиулна. Үгс нь таны сурсан үсгүүдээс бүрдэнэ.</p></div>' +
      '<div class="ggrid">' +
      '<a class="gcard race" href="#race"><div class="gart">' + KS.games.raceArt() + '</div><div class="gtxt"><h2>Хурдан морь</h2><p>Наадмын уралдаан! Шивэх тусам таны морь урагшилна. Бусад хурдан морьдыг гүйцэж, түрүүлээрэй.</p><span class="gstat">' + (g.race ? 'Түрүүлсэн: ' + (g.race.wins || 0) + ' удаа · уралдсан: ' + (g.race.plays || 0) : 'Анхны уралдаанаа эхлүүлээрэй') + '</span></div></a>' +
      '<a class="gcard rain" href="#rain"><div class="gart">' + KS.games.rainArt() + '</div><div class="gtxt"><h2>Үг бороо</h2><p>Тэнгэрээс бууж буй үгсийг газарт унахаас нь өмнө шивж ав. Түвшин ахих тусам хурдасна.</p><span class="gstat">' + (g.rain ? 'Дээд оноо: ' + (g.rain.best || 0) : 'Дээд оноогоо тогтоогоорой') + '</span></div></a>' +
      '</div></section>';
    return null;
  }

  // ================================================================
  // Ахиц
  // ================================================================
  function lineChart(el, pts, o) {
    // pts: [{x: index, y, label}] — нэг цуваа, нэг тэнхлэг
    const draw = () => {
      const W = el.clientWidth, H = el.clientHeight;
      if (!W || !H) return;
      const m = { l: 40, r: 16, t: 14, b: 26 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const ymin = o.ymin != null ? o.ymin : 0;
      let ymax = Math.max(o.ref || 0, ...pts.map(p => p.y), ymin + 5);
      const raw = (ymax - ymin) / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), nr = raw / mag;
      const step = o.step || Math.max(5, (nr <= 1 ? 1 : nr <= 2 ? 2 : nr <= 5 ? 5 : 10) * mag);
      ymax = Math.ceil(ymax / step) * step;
      const X = i => m.l + (pts.length < 2 ? iw / 2 : (i / (pts.length - 1)) * iw);
      const Y = v => m.t + ih - ((v - ymin) / (ymax - ymin)) * ih;
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">';
      for (let v = ymin; v <= ymax + 0.001; v += step) s += '<line class="grid" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="tick" x="' + (m.l - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>';
      if (o.ref != null) s += '<line class="ref" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(o.ref) + '" y2="' + Y(o.ref) + '"/><text class="reflbl" x="' + (m.l + 6) + '" y="' + (Y(o.ref) - 6) + '">' + esc(o.refLabel) + '</text>';
      if (pts.length) {
        const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('');
        s += '<path class="area" d="' + d + 'L' + X(pts.length - 1) + ' ' + Y(ymin) + 'L' + X(0) + ' ' + Y(ymin) + 'Z"/>';
        s += '<path class="ln" d="' + d + '"/>';
        const li = pts.length - 1;
        s += '<circle class="dot" cx="' + X(li) + '" cy="' + Y(pts[li].y) + '" r="4.5"/>';
        s += '<text class="endlbl" x="' + Math.min(X(li), W - m.r - 4) + '" y="' + (Y(pts[li].y) - 10) + '" text-anchor="end">' + esc(o.fmt(pts[li].y)) + '</text>';
        if (W > 520) s += '<text class="tick" x="' + m.l + '" y="' + (H - 6) + '">' + esc(pts[0].date) + '</text><text class="tick" x="' + (W - m.r) + '" y="' + (H - 6) + '" text-anchor="end">' + esc(pts[li].date) + '</text>';
      }
      s += '<line class="xh" y1="' + m.t + '" y2="' + (m.t + ih) + '" x1="-10" x2="-10"/><circle class="hdot" r="5" cx="-10" cy="-10"/></svg><div class="tip" hidden></div>';
      el.innerHTML = s;
      const svg = $('svg', el), tip = $('.tip', el), xh = $('.xh', el), hd = $('.hdot', el);
      svg.addEventListener('pointermove', e => {
        if (!pts.length) return;
        const r = svg.getBoundingClientRect();
        const x = e.clientX - r.left;
        let i = pts.length < 2 ? 0 : Math.round(((x - m.l) / iw) * (pts.length - 1));
        i = Math.max(0, Math.min(pts.length - 1, i));
        const p = pts[i];
        xh.setAttribute('x1', X(i));
        xh.setAttribute('x2', X(i));
        hd.setAttribute('cx', X(i));
        hd.setAttribute('cy', Y(p.y));
        tip.hidden = false;
        svg.classList.add('hov');
        tip.innerHTML = '<b>' + esc(o.fmt(p.y)) + '</b><span>' + esc(p.label) + '</span><span>' + esc(p.date) + '</span>';
        const tx = X(i) + 12 + 160 > W ? X(i) - 172 : X(i) + 12;
        tip.style.left = Math.max(0, tx) + 'px';
        tip.style.top = Math.max(0, Y(p.y) - 30) + 'px';
      });
      svg.addEventListener('pointerleave', () => {
        tip.hidden = true;
        svg.classList.remove('hov');
      });
    };
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }

  function heatKeyboard(p) {
    const wrap = document.createElement('div');
    wrap.innerHTML = KS.kb.keyboardHTML();
    const map = KS.layout.get(S().nums).map;
    $$('.key', wrap).forEach(k => {
      const m = map[k.dataset.code];
      if (!m || k.dataset.code === 'Space') {
        k.classList.add('dim');
        return;
      }
      let n = 0, e = 0, ms = 0, t = 0;
      [m[0], m[1].toLowerCase()].filter((v, i, a) => a.indexOf(v) === i).forEach(ch => {
        const s = p.keys[ch];
        if (s) {
          n += s.n;
          e += s.e;
          ms += s.ms;
          t += s.t;
        }
      });
      if (n + e < 5) {
        k.classList.add('dim');
        k.title = 'Мэдээлэл хангалтгүй';
        return;
      }
      const er = e / (n + e);
      const lvl = Math.min(5, Math.floor(er * 100 / 3)); // 0..5 (0–3%, 3–6%, … 15%+)
      k.classList.add('heat', 'h' + lvl);
      k.title = '«' + m[0] + '»: ' + (Math.round(er * 1000) / 10) + '% алдаа' + (t ? ', дунджаар ' + Math.round(ms / t) + ' мс' : '') + ', ' + (n + e) + ' удаа';
    });
    return wrap.innerHTML;
  }

  function progressView() {
    const p = P.active();
    const s = G.summary(p);
    const H = p.history.filter(h => h.k === 'lesson' || h.k === 'test' || h.k === 'practice').slice(-60);
    const pts = H.map(h => ({ y: S().unit === 'cpm' ? h.w * 5 : h.w, a: h.a, label: (KIND[h.k] || h.k) + (h.k === 'lesson' ? ' ' + h.r : h.k === 'test' ? ' · ' + h.r : ''), date: fmtDate(h.t) }));
    const all = P.list();
    const weak = G.weakKeys(p).slice(0, 8);
    main.innerHTML =
      '<section class="band"><div class="phead"><h1>' + esc(p.name) + ' — ахиц</h1><p class="lead">' + (H.length ? 'Сүүлийн ' + H.length + ' шалгалт ба дасгалын үр дүн.' : 'Хичээл, дасгал хийх тусам энд таны ахиц харагдана.') + '</p></div>' +
      '<div class="tiles wide">' +
      '<div class="tile"><b>' + spd(s.best) + '</b><span>шилдэг хурд, ' + unit() + '</span></div>' +
      '<div class="tile"><b>' + spd(s.avgW) + '</b><span>сүүлийн 10-ын дундаж</span></div>' +
      '<div class="tile"><b>' + (s.avgA ? Math.round(s.avgA * 10) / 10 + '%' : '—') + '</b><span>дундаж нарийвчлал</span></div>' +
      '<div class="tile"><b>' + s.done + '<small>/' + s.total + '</small></b><span>хичээл · ' + s.stars + ' од</span></div>' +
      '<div class="tile"><b>' + fmtDur(s.ms) + '</b><span>нийт хугацаа</span></div>' +
      '</div>' +
      '<div class="charts">' +
      '<div class="card"><h2>Хурд (' + unit() + ')</h2><div class="fig chart" data-c="w"></div></div>' +
      '<div class="card"><h2>Нарийвчлал (%)</h2><div class="fig chart" data-c="a"></div></div>' +
      '</div>' +
      '<div class="card heatcard"><h2>Товч бүрийн алдааны түвшин</h2><p>Өнгө тод байх тусам тухайн товчинд алдаа их гардаг. Товч дээр хулганаа аваачвал дэлгэрэнгүй харагдана.</p>' +
      '<div class="heatkb">' + heatKeyboard(p) + '</div>' +
      '<div class="legend"><span>0%</span><i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><i class="h5"></i><span>15%+</span><span class="nd"><i class="dimsw"></i>мэдээлэл хангалтгүй</span></div>' +
      (weak.length ? '<div class="weaktbl"><h3>Хамгийн сул товчнууд</h3><table class="tbl"><thead><tr><th>Товч</th><th class="r">Алдаа</th><th class="r">Дундаж хугацаа</th><th class="r">Дарсан</th></tr></thead><tbody>' + weak.map(w => '<tr><td><span class="kc sm">' + esc(w.ch) + '</span></td><td class="r">' + Math.round(w.er * 1000) / 10 + '%</td><td class="r">' + Math.round(w.avg) + ' мс</td><td class="r">' + w.tries + '</td></tr>').join('') + '</tbody></table></div>' : '') +
      '</div>' +
      '<div class="card"><h2>Хичээлийн үр дүн</h2><div class="scroll"><table class="tbl lres"><thead><tr><th>Хичээл</th><th>Од</th><th class="r">Шилдэг хурд</th><th class="r">Нарийвчлал</th><th class="r">Оролдлого</th></tr></thead><tbody>' +
      C.LESSONS.filter(l => p.lessons[l.n]).map(l => {
        const r = p.lessons[l.n];
        return '<tr><td>' + l.n + '. ' + esc(l.title) + '</td><td>' + stars(r.stars) + '</td><td class="r">' + spd(r.w) + '</td><td class="r">' + r.a + '%</td><td class="r">' + r.tries + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (Object.keys(p.lessons).length ? '' : '<p>Одоогоор шалгалт өгөөгүй байна.</p>') + '</div>' +
      (all.length > 1 ? '<div class="card"><h2>Энэ төхөөрөмжийн бүх хэрэглэгч</h2><p>Анги, гэр бүлээрээ нэг компьютер ашиглаж байгаа бол багш, эцэг эх энд бүх хүүхдийн ахицыг харна.</p><div class="scroll"><table class="tbl"><thead><tr><th>Нэр</th><th class="r">Хичээл</th><th class="r">Шилдэг хурд</th><th class="r">Нарийвчлал</th><th class="r">Хугацаа</th><th>Сүүлд</th></tr></thead><tbody>' +
        all.map(q => {
          const t = G.summary(q);
          const last = q.history.length ? fmtDate(q.history[q.history.length - 1].t) : '—';
          return '<tr><td>' + esc(q.name) + '</td><td class="r">' + t.done + '/' + t.total + '</td><td class="r">' + spd(t.best) + '</td><td class="r">' + (t.avgA ? Math.round(t.avgA) + '%' : '—') + '</td><td class="r">' + fmtDur(t.ms) + '</td><td>' + last + '</td></tr>';
        }).join('') + '</tbody></table></div><button class="btn ghost small" data-csv>CSV хуулах</button></div>' : '') +
      '</section>';
    const offs = [];
    if (pts.length) {
      offs.push(lineChart($('[data-c=w]', main), pts, { label: 'Хурдны өөрчлөлт', ref: spd(p.target), refLabel: 'Зорилго ' + spd(p.target), fmt: v => Math.round(v) + ' ' + unit() }));
      offs.push(lineChart($('[data-c=a]', main), pts.map(x => Object.assign({}, x, { y: x.a })), { label: 'Нарийвчлалын өөрчлөлт', ymin: 50, step: 10, ref: 95, refLabel: '95%', fmt: v => Math.round(v * 10) / 10 + '%' }));
    } else $$('.chart', main).forEach(c => (c.innerHTML = '<p class="empty">Мэдээлэл алга</p>'));
    const csv = $('[data-csv]', main);
    if (csv) csv.addEventListener('click', () => {
      const rows = [['Нэр', 'Хичээл', 'Шилдэг үг/мин', 'Дундаж нарийвчлал', 'Минут']].concat(all.map(q => {
        const t = G.summary(q);
        return [q.name, t.done, Math.round(t.best), Math.round(t.avgA), Math.round(t.ms / 60000)];
      }));
      copyText(rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n'));
    });
    return () => offs.forEach(f => f());
  }

  function copyText(t) {
    try {
      navigator.clipboard.writeText(t).then(() => KS.toast('Хуулагдлаа.'), () => KS.toast('Хуулж чадсангүй. Текстийг гараар сонгож хуулна уу.'));
    } catch (e) {
      KS.toast('Хуулж чадсангүй.');
    }
  }

  // ================================================================
  // Гарын заавар
  // ================================================================
  function guideView() {
    const legend = [['L5', 'Чигчий'], ['L4', 'Ядам'], ['L3', 'Дунд'], ['L2', 'Зүүн долоовор'], ['R2', 'Баруун долоовор'], ['T', 'Эрхий']];
    main.innerHTML =
      '<section class="band"><div class="phead"><h1>Монгол гарын заавар</h1><p class="lead">Хуруу бүр өөрийн гэсэн товчнуудтай. Өнгө нь аль хуруугаар дарахыг заана.</p></div>' +
      '<div class="guidekb">' + KS.kb.keyboardHTML() + KS.kb.handsHTML() + '</div>' +
      '<div class="flegend">' + legend.map(([f, t]) => '<span><i data-f="' + f + '"></i>' + t + '</span>').join('') + '</div>' +
      '<div class="grid3 gcards">' +
      '<div class="card"><h2>Зөв суух</h2><ul class="dots"><li>Нуруугаа тэгш барьж, хөлөө шалан дээр тавь.</li><li>Дэлгэц нүднээс 50–70 см зайтай, нүдний түвшнээс бага зэрэг доор байна.</li><li>Тохой 90° орчим нугарч, бугуй чөлөөтэй байна.</li><li>45–60 минут тутамд богино завсарлага аваарай.</li></ul></div>' +
      '<div class="card"><h2>Гэрийн эгнээ</h2><p>Зүүн гарын хуруунууд <b>й ы б ө</b>, баруун гарынх <b>р о л д</b> дээр байрлана. Эрхий хуруунууд хоосон зайн товч дээр.</p><p><b>ө</b> ба <b>р</b> товч дээрх жижиг товгорыг хуруугаараа тэмтэрч, гар руугаа харалгүй байрлалаа олно. Товч бүрийг дарсны дараа хуруугаа гэрийн эгнээнд буцааж тавь.</p></div>' +
      '<div class="card"><h2>Монгол гар суулгах</h2><p><b>Windows:</b> Тохиргоо → Цаг ба хэл → Хэл ба бүс → Хэл нэмэх → Монгол. Гар солих: <kbd>Win</kbd>+<kbd>Space</kbd> эсвэл <kbd>Alt</kbd>+<kbd>Shift</kbd>.</p><p><b>macOS:</b> System Settings → Keyboard → Input Sources → Edit → «+» → Mongolian. Гар солих: <kbd>Ctrl</kbd>+<kbd>Space</kbd>.</p><p>Суулгаагүй ч болно: ХурданШив өөрийн монгол гартай тул англи гараар ч шууд дасгал хийнэ.</p></div>' +
      '</div>' +
      '<div class="card"><h2>Тооны эгнээний хоёр хувилбар</h2><p>Монгол гар дээр тооны эгнээ системээс хамааран ялгаатай байдаг: зарим гар дээр <b>№ - " ₮ : . _ , % ?</b> тэмдэгт шууд, тоо нь Shift-тэй бичигддэг; заримд нь эсрэгээрээ. Өөрийн гартаа тохирохыг <a href="#settings">Тохиргоо</a> хэсгээс сонгоно уу. Одоогийн сонголт: <b>' + (S().nums === 'win' ? 'тэмдэгт эхэнд, тоо Shift-тэй' : 'тоо эхэнд, тэмдэгт Shift-тэй') + '</b>.</p></div>' +
      '</section>';
    return null;
  }

  // ================================================================
  // Тохиргоо
  // ================================================================
  function settingsView() {
    const p = P.active();
    const s = S();
    const radio = (name, opts) => '<div class="seg">' + opts.map(([v, t]) => '<label><input type="radio" name="' + name + '" value="' + v + '"' + (String(s[name]) === String(v) ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div>';
    const tog = (name, t, d) => '<label class="tog"><input type="checkbox" name="' + name + '"' + (s[name] ? ' checked' : '') + '><span class="sw"></span><span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span></label>';
    main.innerHTML =
      '<section class="band narrow"><div class="phead"><h1>Тохиргоо</h1></div>' +
      '<div class="card set"><h2>Гарын оролт</h2>' +
      '<fieldset><legend>Үсэг хаанаас авах вэ?</legend>' + radio('input', [['phys', 'Програмын Монгол гар'], ['os', 'Компьютерын гар']]) +
      '<p class="help">«Програмын Монгол гар» — англи гартай компьютер дээр ч товчны байрлалаар монгол үсэг гаргана. «Компьютерын гар» — таны систем дээр суулгасан гарын байршлыг шууд ашиглана.</p></fieldset>' +
      '<fieldset><legend>Тооны эгнээ</legend>' + radio('nums', [['win', 'Тэмдэгт эхэнд, тоо Shift-тэй'], ['std', 'Тоо эхэнд, тэмдэгт Shift-тэй']]) + '<p class="help">Жишээ нь «1» товчийг Shift-гүй дарахад таны гар дээр «№» гардаг бол эхнийхийг сонгоно.</p></fieldset>' +
      '<fieldset><legend>Алдаа гарвал</legend>' + radio('errMode', [['strict', 'Зөв товч дартал хүлээх'], ['free', 'Үргэлжлүүлж, Backspace-ээр засах']]) + '</fieldset>' +
      '<fieldset><legend>Хурдны нэгж</legend>' + radio('unit', [['wpm', 'үг/мин'], ['cpm', 'тэмдэгт/мин']]) + '<p class="help">1 үг = 5 тэмдэгт гэж тооцно.</p></fieldset>' +
      '</div>' +
      '<div class="card set"><h2>Дэлгэц ба дуу</h2>' + tog('kb', 'Гарын зураг харуулах') + tog('hands', 'Гарын хуруу харуулах') + tog('latin', 'Латин үсгийг товч дээр харуулах', 'Англи гартай компьютер дээр товчоо олоход тусална') + tog('sound', 'Дуу') + tog('voice', 'Үсгийг чангаар дуудах', '<span id="voicestat">' + voiceStatus() + '</span>') +
        '<div class="row voicerow"' + (KS.voice.available() ? '' : ' hidden') + '><button class="btn ghost small" data-voicetest>Жишээ сонсох</button></div>' + tog('unlockAll', 'Бүх хичээлийг нээх', 'Багш эсвэл туршлагатай хэрэглэгчид') + '</div>' +
      (p ? '<div class="card set"><h2>Хэрэглэгч: ' + esc(p.name) + '</h2><form class="pform" autocomplete="off"><label for="pname">Нэр</label><input id="pname" name="n" maxlength="40" value="' + esc(p.name) + '">' +
        '<fieldset><legend>Зорилтот хурд</legend><div class="seg">' + [[20, 'Эхлэгч · 20'], [30, 'Дунд · 30'], [40, 'Ахисан · 40'], [50, 'Мэргэжлийн · 50']].map(([v, t]) => '<label><input type="radio" name="t" value="' + v + '"' + (p.target === v ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div><p class="help">Хичээл бүрийн хурдны зорилго үүнээс хамаарна.</p></fieldset>' +
        '<button class="btn primary">Хадгалах</button></form></div>' : '') +
      '<div class="card set"><h2>Өгөгдөл</h2><p class="help">Ахицаа өөр компьютер руу шилжүүлэхийн тулд хуулж аваад, нөгөө компьютер дээр буулгана.' + (KS.cloud.status === 'on' ? ' Таны ахиц claude.ai бүртгэлд тань автоматаар хадгалагдаж байна.' : '') + '</p>' +
      '<div class="row"><button class="btn ghost" data-exp>Бүх өгөгдлийг хуулах</button></div>' +
      '<label for="imp">Өгөгдөл буулгах</label><textarea id="imp" rows="3" placeholder="Хуулсан өгөгдлөө энд буулгана уу"></textarea><div class="row"><button class="btn ghost" data-imp>Оруулах</button></div>' +
      (p ? '<div class="row danger-zone"><button class="btn ghost" data-out>Хэрэглэгч солих</button><button class="btn ghost danger" data-del>Энэ хэрэглэгчийг устгах</button></div>' : '') +
      '</div></section>';
    $$('input[type=radio]', main).forEach(i => {
      if (i.closest('.pform')) return;
      i.addEventListener('change', () => KS.setSetting(i.name, i.value));
    });
    $$('.tog input', main).forEach(i => i.addEventListener('change', () => KS.setSetting(i.name, i.checked)));
    $('[data-voicetest]', main).addEventListener('click', () => {
      if (!S().voice) return KS.toast('«Үсгийг чангаар дуудах»-г асаана уу.');
      KS.voice.say('а, бэ, вэ, гэ');
    });
    const pf = $('.pform', main);
    if (pf) pf.addEventListener('submit', e => {
      e.preventDefault();
      const name = pf.n.value.trim();
      if (!name) return pf.n.focus();
      P.update(p, { name: name.slice(0, 40), target: +pf.t.value });
      renderHeader('settings');
      KS.toast('Хадгаллаа.');
    });
    $('[data-exp]', main).addEventListener('click', () => copyText(G.exportJSON()));
    $('[data-imp]', main).addEventListener('click', () => {
      try {
        const n = G.importJSON($('#imp').value);
        KS.toast(n + ' хэрэглэгчийн өгөгдлийг орууллаа.');
        $('#imp').value = '';
        renderHeader('settings');
      } catch (e) {
        KS.toast('Өгөгдөл буруу байна. Бүтнээр нь хуулсан эсэхээ шалгана уу.');
      }
    });
    const out = $('[data-out]', main);
    if (out) out.addEventListener('click', () => KS.go('profiles'));
    const del = $('[data-del]', main);
    if (del) del.addEventListener('click', () => {
      if (del.dataset.sure) {
        P.remove(p.id);
        KS.go('profiles');
      } else {
        del.dataset.sure = '1';
        del.textContent = 'Үнэхээр устгах уу? Дахин дарна уу';
      }
    });
    return null;
  }

  // ================================================================
  // Гэрчилгээ
  // ================================================================
  function certificateView() {
    const p = P.active();
    const r = p.lessons[32];
    const s = G.summary(p);
    if (!r || !r.passed) {
      const left = C.LESSONS.filter(l => !(p.lessons[l.n] && p.lessons[l.n].passed)).length;
      main.innerHTML = '<section class="band narrow"><h1>Гэрчилгээ</h1><p class="lead">Бүх хичээлийг дүүргэж, төгсөлтийн шалгалтыг давсны дараа гэрчилгээ олгоно. Танд ' + left + ' хичээл үлдлээ.</p><div class="meter"><i style="width:' + (s.done / s.total) * 100 + '%"></i></div><p>' + s.done + ' / ' + s.total + ' хичээл</p><a class="btn primary" href="#lessons">Хичээл үргэлжлүүлэх</a></section>';
      return null;
    }
    const tests = p.history.filter(h => h.k === 'test' && h.a >= 90);
    const bestTest = tests.reduce((m, h) => (h.w > m.w ? h : m), { w: 0, a: 0 });
    const w = Math.max(r.w, bestTest.w);
    const a = bestTest.w > r.w ? bestTest.a : r.a;
    const date = fmtDate(r.t || Date.now());
    main.innerHTML =
      '<section class="band"><div class="phead"><h1>Гэрчилгээ</h1><p class="lead">Баяр хүргэе! Та арван хуруун шивэлтийн бүрэн сургалтыг дүүргэлээ.</p></div>' +
      '<div class="cert" id="cert"><div class="cin">' +
      '<div class="cmark">ХурданШив</div>' +
      '<h2>Гэрчилгээ</h2>' +
      '<p>Монгол кирилл гарын арван хуруун шивэлтийн сургалтыг амжилттай дүүргэсэн тул</p>' +
      '<div class="cname">' + esc(p.name) + '</div>' +
      '<p>танд энэхүү гэрчилгээг олгов.</p>' +
      '<div class="cstats"><div><b>' + Math.round(w) + '</b><span>үг/мин</span></div><div><b>' + Math.round(a) + '%</b><span>нарийвчлал</span></div><div><b>' + s.stars + '<small>/' + s.total * 3 + '</small></b><span>од</span></div></div>' +
      '<div class="cdate">' + date + '</div>' +
      '</div></div>' +
      '<div class="row center"><button class="btn primary" data-dl>Зураг болгон татах</button></div></section>';
    $('[data-dl]', main).addEventListener('click', () => downloadCert(p.name, Math.round(w), Math.round(a), s.stars + '/' + s.total * 3, date));
    return null;
  }

  async function downloadCert(name, w, a, st, date) {
    const cv = document.createElement('canvas');
    cv.width = 1600;
    cv.height = 1130;
    const x = cv.getContext('2d');
    try {
      await document.fonts.ready;
    } catch (e) {}
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, 1600, 1130);
    x.strokeStyle = '#0b4ea2';
    x.lineWidth = 18;
    x.strokeRect(40, 40, 1520, 1050);
    // алхан хээ
    x.strokeStyle = '#d9a514';
    x.lineWidth = 5;
    const meander = (y) => {
      for (let i = 90; i < 1500; i += 40) {
        x.beginPath();
        x.moveTo(i, y + 20);
        x.lineTo(i, y);
        x.lineTo(i + 30, y);
        x.lineTo(i + 30, y + 14);
        x.lineTo(i + 14, y + 14);
        x.stroke();
      }
    };
    meander(80);
    meander(1012);
    x.textAlign = 'center';
    x.fillStyle = '#c4272f';
    x.font = '600 34px Rubik, sans-serif';
    x.fillText('ХурданШив', 800, 190);
    x.fillStyle = '#0b2a55';
    x.font = '700 96px Rubik, sans-serif';
    x.fillText('Гэрчилгээ', 800, 310);
    x.font = '400 34px Rubik, sans-serif';
    x.fillStyle = '#33415c';
    x.fillText('Монгол кирилл гарын арван хуруун шивэлтийн сургалтыг', 800, 400);
    x.fillText('амжилттай дүүргэсэн тул', 800, 446);
    x.fillStyle = '#0b2a55';
    x.font = '700 84px Rubik, sans-serif';
    x.fillText(name, 800, 580);
    x.font = '400 34px Rubik, sans-serif';
    x.fillStyle = '#33415c';
    x.fillText('танд энэхүү гэрчилгээг олгов.', 800, 650);
    [[String(w), 'үг/мин', 520], [a + '%', 'нарийвчлал', 800], [String(st), 'од', 1080]].forEach(([v, l, cx]) => {
      x.fillStyle = '#0b4ea2';
      x.font = '700 72px Rubik, sans-serif';
      x.fillText(v, cx, 800);
      x.fillStyle = '#5b6780';
      x.font = '400 28px Rubik, sans-serif';
      x.fillText(l, cx, 845);
    });
    x.fillStyle = '#5b6780';
    x.font = '400 30px Rubik, sans-serif';
    x.fillText(date, 800, 950);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const filename = 'hurdanshiv-gerchilgee.png';
    let saved = false;
    try {
      if (window.claude && typeof window.claude.use === 'function') {
        const dl = await window.claude.use('downloads');
        if (dl) {
          await dl.save({ filename, data: blob });
          saved = true;
        }
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    if (!saved) {
      try {
        const a2 = document.createElement('a');
        a2.href = URL.createObjectURL(blob);
        a2.download = filename;
        document.body.appendChild(a2);
        a2.click();
        a2.remove();
        setTimeout(() => URL.revokeObjectURL(a2.href), 5000);
      } catch (e) {
        KS.toast('Татаж чадсангүй. Дэлгэцийн зургийг авна уу.');
      }
    }
  }

  // ---------- эхлүүлэх ----------
  KS.on('settings', k => {
    if (['kb', 'hands', 'latin', 'nums', 'unit', 'unlockAll'].includes(k) && !/^#(lesson-|test|practice|race|rain)/.test(location.hash) && location.hash !== '#settings') route();
  });
  KS.on('settings', k => k === 'voice' && !S().voice && KS.voice.stop());
  KS.on('voice', () => {
    const st = document.getElementById('voicestat');
    if (st) st.innerHTML = voiceStatus();
    const row = $('.voicerow', main);
    if (row) row.hidden = !KS.voice.available();
  });
  KS.on('state', () => {
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && a.value) return;
    if (!/^#(lesson-|test|practice|race|rain|settings)/.test(location.hash)) route();
  });
  KS.voice.init();
  route();
  KS.cloud.init();
})();
