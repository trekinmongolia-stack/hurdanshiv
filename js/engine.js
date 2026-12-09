/* Шивэлтийн хөдөлгүүр: сесс, оролт, текст, гар, гарын зураг, дуу */
(function () {
  const KS = (window.KS = window.KS || {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  KS.esc = esc;

  // ---------------- Сесс ----------------
  class Session {
    constructor(text, opt) {
      this.text = text;
      this.opt = Object.assign({ mode: 'strict', limitMs: 0 }, opt || {});
      this.pos = 0;
      this.st = new Uint8Array(text.length); // 0 хүлээгдэж буй, 1 зөв, 2 алдаатай (чөлөөт), 3 засагдсан
      this.errAt = new Set();
      this.keys = 0;
      this.errs = 0;
      this.start = 0;
      this.last = 0;
      this.paused = false;
      this.pauseStart = 0;
      this.pausedMs = 0;
      this.done = false;
      this.ks = {}; // тэмдэгт -> {n, e, ms, t}
      this.subs = {}; // "хүлээсэн>дарсан" -> тоо
      this.endAt = 0;
    }
    get expected() {
      return this.text[this.pos];
    }
    press(ch) {
      if (this.done || this.paused) return null;
      const now = performance.now();
      if (!this.start) {
        this.start = now;
        this.last = now;
      }
      const exp = this.text[this.pos];
      if (exp === undefined) return null;
      this.keys++;
      const k = this.ks[exp] || (this.ks[exp] = { n: 0, e: 0, ms: 0, t: 0 });
      let res;
      if (ch === exp) {
        k.n++;
        const dt = now - this.last;
        if (this.pos > 0 && dt < 3000 && !this.errAt.has(this.pos)) {
          k.ms += dt;
          k.t++;
        }
        this.st[this.pos] = this.errAt.has(this.pos) ? 3 : 1;
        this.pos++;
        this.last = now;
        res = 'ok';
      } else {
        this.errs++;
        k.e++;
        const sk = exp + '>' + ch;
        this.subs[sk] = (this.subs[sk] || 0) + 1;
        this.errAt.add(this.pos);
        if (this.opt.mode === 'strict') {
          res = 'err';
        } else {
          this.st[this.pos] = 2;
          this.pos++;
          this.last = now;
          res = 'err-adv';
        }
      }
      if (this.pos >= this.text.length) this.finish();
      return res;
    }
    back() {
      if (this.done || this.paused || this.opt.mode === 'strict' || this.pos === 0) return false;
      this.pos--;
      this.st[this.pos] = 0;
      return true;
    }
    pause() {
      if (this.paused || this.done || !this.start) return;
      this.paused = true;
      this.pauseStart = performance.now();
    }
    resume() {
      if (!this.paused) return;
      this.pausedMs += performance.now() - this.pauseStart;
      this.paused = false;
      this.last = performance.now();
    }
    elapsed() {
      if (!this.start) return 0;
      const end = this.done ? this.endAt : this.paused ? this.pauseStart : performance.now();
      return Math.max(0, end - this.start - this.pausedMs);
    }
    timeUp() {
      return this.opt.limitMs && this.start && this.elapsed() >= this.opt.limitMs;
    }
    finish() {
      if (this.done) return;
      if (this.paused) this.resume();
      this.endAt = performance.now();
      if (this.opt.limitMs && this.start) this.endAt = Math.min(this.endAt, this.start + this.pausedMs + this.opt.limitMs);
      this.done = true;
    }
    correctCount() {
      let c = 0;
      for (let i = 0; i < this.pos; i++) if (this.st[i] === 1 || this.st[i] === 3) c++;
      return c;
    }
    stats() {
      const ms = this.elapsed();
      const min = ms / 60000;
      const correct = this.correctCount();
      const wpm = min > 0.004 ? correct / 5 / min : 0;
      const cpm = min > 0.004 ? correct / min : 0;
      const acc = this.keys ? ((this.keys - this.errs) / this.keys) * 100 : 100;
      return { ms, wpm, cpm, acc, errs: this.errs, keys: this.keys, chars: correct, progress: this.text.length ? this.pos / this.text.length : 0 };
    }
  }
  KS.Session = Session;

  // ---------------- Оролт ----------------
  // Нэг удаад нэг идэвхтэй хүлээн авагч байна.
  const input = {
    handler: null,
    attach(fn) {
      this.handler = fn;
      cap.value = '';
    },
    detach(fn) {
      if (!fn || this.handler === fn) this.handler = null;
    },
    focus() {
      try {
        cap.focus({ preventScroll: true });
      } catch (e) {}
    }
  };
  KS.input = input;

  // Утас, таблетын гарт зориулсан нуугдмал талбар
  const cap = document.createElement('textarea');
  cap.setAttribute('aria-hidden', 'true');
  cap.setAttribute('autocapitalize', 'off');
  cap.setAttribute('autocomplete', 'off');
  cap.setAttribute('autocorrect', 'off');
  cap.setAttribute('spellcheck', 'false');
  cap.tabIndex = -1;
  cap.className = 'capture';
  document.body.appendChild(cap);
  cap.addEventListener('input', e => {
    if (!input.handler) {
      cap.value = '';
      return;
    }
    const data = e.data != null ? e.data : cap.value;
    cap.value = '';
    if (e.inputType === 'deleteContentBackward') return input.handler({ type: 'back' });
    for (const ch of data || '') input.handler({ type: 'char', ch: ch === '\n' ? ' ' : ch, code: '' });
  });

  window.addEventListener('keydown', e => {
    if (!input.handler) return;
    const t = e.target;
    if (t && t !== cap && ((t.tagName === 'INPUT' && !/^(radio|checkbox|button|submit)$/.test(t.type)) || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (t && t.tagName === 'BUTTON' && e.key === 'Enter') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.isComposing) return;
    const S = KS.settings();
    if (e.key === 'Escape') {
      e.preventDefault();
      return input.handler({ type: 'esc' });
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      return input.handler({ type: 'back' });
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      return input.handler({ type: 'enter' });
    }
    if (e.key === 'Tab') return;
    let ch = null;
    const caps = e.getModifierState && e.getModifierState('CapsLock');
    if (S.input === 'phys' && e.code) ch = KS.layout.charFor(S.nums, e.code, e.shiftKey, caps);
    if (!ch && e.key && e.key.length === 1) ch = e.key;
    if (!ch && e.key && [...e.key].length === 1) ch = e.key;
    if (S.input === 'os' && e.code === 'Digit1') {
      // Тооны эгнээний хувилбарыг автоматаар таних
      if (e.key === '№') KS.autoNums && KS.autoNums(e.shiftKey ? 'std' : 'win');
      else if (e.key === '1' && !e.shiftKey && KS.lastCyr && performance.now() - KS.lastCyr < 20000) KS.autoNums && KS.autoNums('std');
    }
    if (ch) {
      if (/[а-яёөү]/i.test(ch)) KS.lastCyr = performance.now();
      e.preventDefault();
      input.handler({ type: 'char', ch, code: e.code, shift: e.shiftKey });
    }
  });

  // ---------------- Дуу ----------------
  let actx = null;
  function tone(freq, dur, type, vol, when) {
    if (!KS.settings().sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime + (when || 0);
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.04, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(actx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  KS.sound = {
    key() {
      tone(1400, 0.03, 'triangle', 0.018);
    },
    err() {
      tone(170, 0.14, 'square', 0.035);
    },
    done() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.05, i * 0.09));
    },
    fail() {
      [392, 330].forEach((f, i) => tone(f, 0.25, 'triangle', 0.045, i * 0.14));
    },
    pop() {
      tone(880, 0.08, 'sine', 0.05);
      tone(1320, 0.08, 'sine', 0.04, 0.05);
    }
  };

  // ---------------- Үсэг чангаар дуудах ----------------
  // Хөтөчийн яриа (speechSynthesis) ашиглана. Монгол хоолой байгаа үед л ажиллана.
  const ss = window.speechSynthesis;
  let mnVoice = null, cueTimer = 0;
  function findVoice() {
    if (!ss) return null;
    const mn = ss.getVoices().filter(v => /^mn([-_]|$)/i.test(v.lang || ''));
    mnVoice = mn.find(v => v.localService) || mn[0] || null;
    return mnVoice;
  }
  KS.voice = {
    init() {
      if (!ss) return;
      findVoice();
      const again = () => {
        const had = mnVoice && mnVoice.name;
        findVoice();
        if ((mnVoice && mnVoice.name) !== had) KS.emit('voice');
      };
      if (ss.addEventListener) ss.addEventListener('voiceschanged', again);
      // Зарим хөтөч хоолойгоо хожуу ачаална.
      setTimeout(again, 1500);
    },
    get name() {
      return mnVoice ? mnVoice.name : '';
    },
    available() {
      return !!(mnVoice || findVoice());
    },
    on() {
      return !!KS.settings().voice && this.available();
    },
    say(text) {
      clearTimeout(cueTimer);
      if (!text || !this.on()) return;
      try {
        ss.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.voice = mnVoice;
        u.lang = mnVoice.lang || 'mn-MN';
        u.rate = 0.9;
        ss.speak(u);
      } catch (e) {}
    },
    // Нэг үсгийн нэрийг хэлнэ. Хурдан шивэх үед дуу давхцахгүйн тулд бага зэрэг хүлээнэ.
    letter(ch, now) {
      clearTimeout(cueTimer);
      const name = ch && KS.content.LETTER_NAMES[ch.toLowerCase()];
      if (!name || !this.on()) return;
      if (now) this.say(name);
      else cueTimer = setTimeout(() => this.say(name), 160);
    },
    stop() {
      clearTimeout(cueTimer);
      try {
        if (ss) ss.cancel();
      } catch (e) {}
    }
  };

  // ---------------- Текст ----------------
  function renderText(box, text) {
    const parts = [];
    let i = 0;
    const words = text.split(/( )/);
    words.forEach(w => {
      if (w === '') return;
      if (w === ' ') {
        parts.push('<span class="c sp" data-i="' + i + '"> </span>');
        i++;
        return;
      }
      let s = '<span class="w">';
      for (const ch of w) {
        s += '<span class="c" data-i="' + i + '">' + esc(ch) + '</span>';
        i++;
      }
      parts.push(s + '</span>');
    });
    box.innerHTML = '<div class="tx">' + parts.join('') + '</div>';
    return Array.from(box.querySelectorAll('.c'));
  }

  function paintText(spans, sess, from, to) {
    const a = Math.max(0, from || 0), b = Math.min(spans.length, to == null ? spans.length : to);
    for (let i = a; i < b; i++) {
      const s = spans[i];
      const st = sess.st[i];
      let cls = 'c' + (s.classList.contains('sp') ? ' sp' : '');
      if (st === 1) cls += ' ok';
      else if (st === 2) cls += ' bad';
      else if (st === 3) cls += ' fix';
      if (i === sess.pos && !sess.done) cls += ' cur' + (sess.errAt.has(i) ? ' miss' : '');
      s.className = cls;
    }
  }

  function scrollToCursor(box, spans, pos) {
    const s = spans[Math.min(pos, spans.length - 1)];
    if (!s) return;
    const lh = parseFloat(getComputedStyle(box).lineHeight) || 40;
    // Мөрийн байрлалыг текстийн хайрцагнаас хэмжинэ (offsetTop нь гадна талын .typer-ээс хэмжигддэг).
    const top = s.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientTop + box.scrollTop;
    const target = top - lh * 0.15 - (box.clientHeight > lh * 2.5 ? lh : 0);
    if (Math.abs(box.scrollTop - target) > 2) box.scrollTop = Math.max(0, target);
  }

  KS.text = { renderText, paintText, scrollToCursor };

  // ---------------- Гар ----------------
  const MOD_LABEL = { Backspace: '⌫', Tab: 'Tab', CapsLock: 'Caps', Enter: 'Enter', ShiftLeft: 'Shift', ShiftRight: 'Shift', Space: 'Хоосон зай' };

  function keyboardHTML(opts) {
    const S = KS.settings();
    const o = Object.assign({ latin: S.latin }, opts || {});
    const lay = KS.layout.get(S.nums).map;
    let html = '<div class="kb" role="img" aria-label="Монгол гарын зураг">';
    KS.layout.ROWS.forEach(row => {
      row.forEach(([code, span]) => {
        if (code === '_gap') {
          html += '<span class="gap" style="grid-column:span ' + span + '"></span>';
          return;
        }
        const f = KS.layout.FINGER[code] || '';
        const m = lay[code];
        const isLetter = code in KS.layout.LETTERS;
        let inner = '';
        if (MOD_LABEL[code]) inner = '<span class="ml">' + MOD_LABEL[code] + '</span>';
        else if (isLetter) {
          inner = '<span class="lt">' + esc(m[0]) + '</span>';
          if (o.latin && KS.layout.LATIN[code]) inner += '<span class="la">' + esc(KS.layout.LATIN[code]) + '</span>';
        } else if (m) {
          inner = '<span class="up">' + esc(m[1]) + '</span><span class="dn">' + esc(m[0]) + '</span>';
        }
        const home = code === 'KeyF' || code === 'KeyJ' ? ' bump' : '';
        html += '<span class="key' + home + (MOD_LABEL[code] ? ' mod' : '') + '" data-code="' + code + '" data-f="' + f + '" style="grid-column:span ' + span + '">' + inner + '</span>';
      });
    });
    return html + '</div>';
  }

  function keyEls(root) {
    const m = {};
    root.querySelectorAll('.key').forEach(k => (m[k.dataset.code] = k));
    return m;
  }

  // ---------------- Гарын зураг ----------------
  function handsHTML() {
    // Хоёр гар, дээрээс харсан байдлаар. Хуруу бүр data-f-тэй.
    const hand = (side) => {
      const L = side === 'L';
      const fx = x => (L ? x : 400 - x);
      const fingers = L
        ? [['L5', 30, 52, 22, 52], ['L4', 58, 34, 24, 70], ['L3', 88, 26, 25, 78], ['L2', 119, 34, 24, 70]]
        : [['R5', 30, 52, 22, 52], ['R4', 58, 34, 24, 70], ['R3', 88, 26, 25, 78], ['R2', 119, 34, 24, 70]];
      let s = '<g class="hand">';
      s += '<path class="palm" d="M' + fx(26) + ' 96 Q' + fx(24) + ' 150 ' + fx(70) + ' 158 L' + fx(128) + ' 158 Q' + fx(160) + ' 150 ' + fx(150) + ' 96 Z"/>';
      fingers.forEach(([f, x, y, w, h]) => {
        const X = L ? x : 400 - x - w;
        s += '<rect class="fg" data-f="' + f + '" x="' + X + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + w / 2 + '"/>';
      });
      const tx = L ? 150 : 400 - 150 - 22;
      const rot = L ? 34 : -34;
      s += '<rect class="fg" data-f="T" x="' + tx + '" y="88" width="22" height="56" rx="11" transform="rotate(' + rot + ' ' + (tx + 11) + ' 116)"/>';
      return s + '</g>';
    };
    return '<svg class="hands" viewBox="0 0 400 165" aria-hidden="true">' + hand('L') + hand('R') + '</svg>';
  }

  // ---------------- Гарын хянагч ----------------
  // Дараагийн товчийг тодруулах, дарсан товчийг анивчуулах
  function KeyboardView(root) {
    root.innerHTML = keyboardHTML() + (KS.settings().hands ? handsHTML() : '');
    const keys = keyEls(root);
    const fingers = Array.from(root.querySelectorAll('.fg'));
    let lit = [];
    return {
      show(ch) {
        lit.forEach(k => k.classList.remove('next', 'shift'));
        fingers.forEach(f => f.classList.remove('on'));
        lit = [];
        if (ch == null) return null;
        const S = KS.settings();
        const k = KS.layout.keyFor(S.nums, ch);
        if (!k) return null;
        const el = keys[k.code];
        if (el) {
          el.classList.add('next');
          lit.push(el);
        }
        const on = [KS.layout.FINGER[k.code]];
        if (k.shift) {
          const sc = KS.layout.shiftCodeFor(k.code);
          if (keys[sc]) {
            keys[sc].classList.add('shift');
            lit.push(keys[sc]);
          }
          on.push(sc === 'ShiftLeft' ? 'L5' : 'R5');
        }
        if (ch === ' ') on.push('T');
        fingers.forEach(f => {
          if (on.includes(f.dataset.f)) f.classList.add('on');
        });
        return k;
      },
      flash(code, bad) {
        const el = keys[code];
        if (!el) return;
        el.classList.remove('hit', 'miss');
        void el.offsetWidth;
        el.classList.add(bad ? 'miss' : 'hit');
      },
      keys
    };
  }

  KS.kb = { keyboardHTML, handsHTML, KeyboardView, keyEls };
})();
