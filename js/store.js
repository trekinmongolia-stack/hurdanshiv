/* Хадгалалт: хэрэглэгчид, ахиц, тохиргоо. localStorage + (боломжтой бол) үүлэн хадгалалт */
(function () {
  const KS = (window.KS = window.KS || {});
  const KEY = 'khurdanshiv.v1';
  const DEF = { input: 'phys', nums: 'win', errMode: 'strict', kb: true, hands: true, latin: true, sound: true, voice: true, unlockAll: false, unit: 'wpm' };
  const MAX_HIST = 400;

  // --- энгийн үйл явдал ---
  const subs = {};
  KS.on = (ev, fn) => (subs[ev] = subs[ev] || []).push(fn);
  KS.emit = (ev, d) => (subs[ev] || []).forEach(fn => {
    try {
      fn(d);
    } catch (e) {
      console.error(e);
    }
  });

  function blank() {
    return { v: 1, updated: 0, activeId: null, profiles: {}, settings: Object.assign({}, DEF) };
  }
  function normProfile(p) {
    p.lessons = p.lessons || {};
    p.history = Array.isArray(p.history) ? p.history : [];
    p.keys = p.keys || {};
    p.games = p.games || {};
    p.totalMs = +p.totalMs || 0;
    p.target = +p.target || 30;
    p.updated = +p.updated || 0;
    p.name = String(p.name || 'Хэрэглэгч').slice(0, 40);
    return p;
  }
  function normalize(s) {
    const b = blank();
    if (!s || typeof s !== 'object') return b;
    const out = Object.assign(b, s);
    out.settings = Object.assign({}, DEF, s.settings || {});
    out.profiles = s.profiles && typeof s.profiles === 'object' ? s.profiles : {};
    Object.keys(out.profiles).forEach(id => {
      if (!out.profiles[id] || typeof out.profiles[id] !== 'object') delete out.profiles[id];
      else normProfile(out.profiles[id]).id = id;
    });
    if (out.activeId && !out.profiles[out.activeId]) out.activeId = null;
    return out;
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return normalize(JSON.parse(raw));
    } catch (e) {}
    return blank();
  }
  let state = load();

  function writeLocal() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
  }
  function save() {
    state.updated = Date.now();
    writeLocal();
    cloud.queue();
  }

  // --- үүлэн хадгалалт (claude.ai дээр нээгдсэн үед) ---
  const cloud = {
    ref: null,
    status: 'off',
    timer: 0,
    writing: false,
    again: false,
    async init() {
      try {
        if (typeof window.claude === 'undefined' || !window.claude || typeof window.claude.use !== 'function') return;
        const db = await window.claude.use('db');
        if (!db) return;
        const user = await window.claude.use('user');
        if (!user) return;
        const uid = await user.id();
        if (!uid) return;
        const ref = db.collection('data/users/' + uid).doc('state');
        let snap = null;
        for (let i = 0; i < 3 && !snap; i++) {
          const s = await Promise.race([ref.get(), new Promise(r => setTimeout(() => r(null), 10000))]);
          if (s && (s.exists || !(s.metadata && s.metadata.fromCache))) snap = s;
          else await new Promise(r => setTimeout(r, 3000));
        }
        if (!snap) {
          this.status = 'err';
          return KS.emit('cloud');
        }
        if (snap.exists) {
          const d = snap.data();
          try {
            merge(normalize(JSON.parse(d.json)));
          } catch (e) {}
        }
        this.ref = ref;
        this.status = 'on';
        this.queue();
        KS.emit('cloud');
        KS.emit('state');
      } catch (e) {
        this.status = 'err';
        KS.emit('cloud');
      }
    },
    queue() {
      if (!this.ref) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.flush(), 2000);
    },
    async flush() {
      if (!this.ref) return;
      if (this.writing) {
        this.again = true;
        return;
      }
      this.writing = true;
      try {
        await this.ref.set({ json: JSON.stringify(state), updated: state.updated });
        this.status = 'on';
      } catch (e) {
        this.status = 'err';
      }
      this.writing = false;
      KS.emit('cloud');
      if (this.again) {
        this.again = false;
        this.flush();
      }
    }
  };
  KS.cloud = cloud;

  function merge(remote) {
    Object.keys(remote.profiles).forEach(id => {
      const r = remote.profiles[id], l = state.profiles[id];
      if (!l || (r.updated || 0) > (l.updated || 0)) state.profiles[id] = r;
    });
    if ((remote.updated || 0) > (state.updated || 0)) state.settings = Object.assign({}, DEF, remote.settings);
    if (!state.activeId || !state.profiles[state.activeId]) state.activeId = remote.activeId && state.profiles[remote.activeId] ? remote.activeId : null;
    state.updated = Math.max(state.updated || 0, remote.updated || 0);
    writeLocal();
  }

  // --- тохиргоо ---
  KS.settings = () => state.settings;
  KS.setSetting = (k, v) => {
    state.settings[k] = v;
    save();
    KS.emit('settings', k);
  };
  KS.autoNums = v => {
    if (state.settings.nums !== v) {
      state.settings.nums = v;
      save();
      KS.emit('settings', 'nums');
      KS.toast && KS.toast('Тооны эгнээний байршлыг таны гарт тааруулж өөрчиллөө.');
    }
  };

  // --- хэрэглэгчид ---
  const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const P = {
    list: () => Object.values(state.profiles).sort((a, b) => a.name.localeCompare(b.name, 'mn')),
    active: () => state.profiles[state.activeId] || null,
    create(name, target) {
      const id = uid();
      state.profiles[id] = normProfile({ id, name: name.trim().slice(0, 40) || 'Хэрэглэгч', target: target || 30, created: Date.now(), updated: Date.now() });
      state.activeId = id;
      save();
      return state.profiles[id];
    },
    select(id) {
      if (state.profiles[id]) {
        state.activeId = id;
        save();
      }
    },
    remove(id) {
      delete state.profiles[id];
      if (state.activeId === id) state.activeId = null;
      save();
    },
    update(p, fields) {
      Object.assign(p, fields);
      p.updated = Date.now();
      save();
    },
    signOut() {
      state.activeId = null;
      save();
    }
  };
  KS.profiles = P;

  // --- ахиц ---
  const r1 = x => Math.round(x * 10) / 10;
  function record(p, r) {
    p.history.push({ t: Date.now(), k: r.kind, r: r.ref || '', w: r1(r.wpm), a: r1(r.acc), d: Math.round(r.ms), c: r.chars || 0 });
    if (p.history.length > MAX_HIST) p.history.splice(0, p.history.length - MAX_HIST);
    p.totalMs += r.ms;
    const ks = r.ks || {};
    Object.keys(ks).forEach(ch => {
      if (ch === ' ') return;
      const key = ch.toLowerCase();
      const a = ks[ch];
      const b = p.keys[key] || (p.keys[key] = { n: 0, e: 0, ms: 0, t: 0 });
      b.n += a.n;
      b.e += a.e;
      b.ms += Math.round(a.ms);
      b.t += a.t;
      // Сүүлийн үеийн үзүүлэлт давамгайлах
      if (b.n + b.e > 600) {
        b.n = Math.round(b.n / 2);
        b.e = Math.round(b.e / 2);
        b.ms = Math.round(b.ms / 2);
        b.t = Math.round(b.t / 2);
      }
    });
    p.updated = Date.now();
    save();
  }

  function goalFor(lesson, p) {
    const t = p ? p.target : 30;
    return { w: Math.max(5, Math.round((lesson.goal[0] * t) / 30)), a: lesson.goal[1] };
  }
  function starsFor(g, wpm, acc) {
    if (wpm < g.w || acc < g.a) return 0;
    if (wpm >= g.w * 1.4 && acc >= Math.min(99, g.a + 4)) return 3;
    if (wpm >= g.w * 1.2 && acc >= Math.min(98, g.a + 2)) return 2;
    return 1;
  }
  function lessonResult(p, n, wpm, acc, stars) {
    const L = p.lessons[n] || (p.lessons[n] = { tries: 0, stars: 0, passed: false, w: 0, a: 0 });
    L.tries++;
    L.t = Date.now();
    if (stars > 0) L.passed = true;
    if (stars > L.stars) L.stars = stars;
    if (wpm > L.w) L.w = r1(wpm);
    if (acc > L.a) L.a = r1(acc);
    p.updated = Date.now();
    save();
    return L;
  }
  function maxPassed(p) {
    let m = 0;
    if (!p) return 0;
    KS.content.LESSONS.forEach(l => {
      if (p.lessons[l.n] && p.lessons[l.n].passed) m = Math.max(m, l.n);
    });
    return m;
  }
  function unlocked(p, n) {
    if (n === 1 || state.settings.unlockAll) return true;
    return !!(p && p.lessons[n - 1] && p.lessons[n - 1].passed) || n <= maxPassed(p);
  }
  function nextLesson(p) {
    const L = KS.content.LESSONS;
    for (const l of L) if (!(p.lessons[l.n] && p.lessons[l.n].passed)) return l;
    return null;
  }
  function learned(p) {
    const m = maxPassed(p);
    if (state.settings.unlockAll || m >= 20) return KS.content.ALL_LETTERS;
    return KS.content.lettersUpTo(Math.max(1, m));
  }
  function weakKeys(p, allowed) {
    let totMs = 0, totT = 0;
    Object.values(p.keys).forEach(k => {
      totMs += k.ms;
      totT += k.t;
    });
    const mean = totT ? totMs / totT : 300;
    const out = [];
    Object.keys(p.keys).forEach(ch => {
      if (allowed && !allowed.has(ch)) return;
      const k = p.keys[ch];
      const tries = k.n + k.e;
      if (tries < 8) return;
      const er = k.e / tries;
      const sp = k.t >= 5 ? k.ms / k.t / mean : 1;
      out.push({ ch, er, sp, tries, avg: k.t ? k.ms / k.t : 0, score: er * 150 + Math.max(0, sp - 1) * 25 });
    });
    return out.filter(x => x.score >= 3).sort((a, b) => b.score - a.score);
  }
  function summary(p) {
    const h = p.history;
    const tests = h.filter(x => x.k === 'lesson' || x.k === 'test');
    const best = h.reduce((m, x) => (x.k !== 'game' && x.w > m ? x.w : m), 0);
    const recent = h.filter(x => x.k !== 'game').slice(-10);
    const avgW = recent.length ? recent.reduce((s, x) => s + x.w, 0) / recent.length : 0;
    const avgA = recent.length ? recent.reduce((s, x) => s + x.a, 0) / recent.length : 0;
    const done = KS.content.LESSONS.filter(l => p.lessons[l.n] && p.lessons[l.n].passed).length;
    const stars = KS.content.LESSONS.reduce((s, l) => s + ((p.lessons[l.n] && p.lessons[l.n].stars) || 0), 0);
    return { best, avgW, avgA, done, stars, total: KS.content.LESSONS.length, ms: p.totalMs, sessions: h.length, tests: tests.length };
  }

  function exportJSON() {
    return JSON.stringify(state, null, 1);
  }
  function importJSON(text) {
    const s = normalize(JSON.parse(text));
    if (!Object.keys(s.profiles).length) throw new Error('empty');
    Object.keys(s.profiles).forEach(id => {
      const r = s.profiles[id], l = state.profiles[id];
      if (!l || (r.updated || 0) >= (l.updated || 0)) state.profiles[id] = r;
    });
    if (!state.activeId) state.activeId = Object.keys(s.profiles)[0];
    save();
    return Object.keys(s.profiles).length;
  }

  KS.progress = { record, goalFor, starsFor, lessonResult, maxPassed, unlocked, nextLesson, learned, weakKeys, summary, exportJSON, importJSON };
})();
