/* Монгол кирилл гарын байршил, хурууны хуваарь */
(function () {
  const KS = (window.KS = window.KS || {});

  // Физик товчнууд (US байрлалын KeyboardEvent.code) — 60 баганатай торонд
  const ROWS = [
    [['Backquote', 4], ['Digit1', 4], ['Digit2', 4], ['Digit3', 4], ['Digit4', 4], ['Digit5', 4], ['Digit6', 4], ['Digit7', 4], ['Digit8', 4], ['Digit9', 4], ['Digit0', 4], ['Minus', 4], ['Equal', 4], ['Backspace', 8]],
    [['Tab', 6], ['KeyQ', 4], ['KeyW', 4], ['KeyE', 4], ['KeyR', 4], ['KeyT', 4], ['KeyY', 4], ['KeyU', 4], ['KeyI', 4], ['KeyO', 4], ['KeyP', 4], ['BracketLeft', 4], ['BracketRight', 4], ['Backslash', 6]],
    [['CapsLock', 7], ['KeyA', 4], ['KeyS', 4], ['KeyD', 4], ['KeyF', 4], ['KeyG', 4], ['KeyH', 4], ['KeyJ', 4], ['KeyK', 4], ['KeyL', 4], ['Semicolon', 4], ['Quote', 4], ['Enter', 9]],
    [['ShiftLeft', 9], ['KeyZ', 4], ['KeyX', 4], ['KeyC', 4], ['KeyV', 4], ['KeyB', 4], ['KeyN', 4], ['KeyM', 4], ['Comma', 4], ['Period', 4], ['Slash', 4], ['ShiftRight', 11]],
    [['_gap', 17], ['Space', 26], ['_gap', 17]]
  ];

  const LATIN = {
    Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\',
    Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/'
  };
  'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').forEach(c => (LATIN['Key' + c] = c));

  const LETTERS = {
    KeyQ: 'ф', KeyW: 'ц', KeyE: 'у', KeyR: 'ж', KeyT: 'э', KeyY: 'н', KeyU: 'г', KeyI: 'ш', KeyO: 'ү', KeyP: 'з', BracketLeft: 'к', BracketRight: 'ъ',
    KeyA: 'й', KeyS: 'ы', KeyD: 'б', KeyF: 'ө', KeyG: 'а', KeyH: 'х', KeyJ: 'р', KeyK: 'о', KeyL: 'л', Semicolon: 'д', Quote: 'п',
    KeyZ: 'я', KeyX: 'ч', KeyC: 'ё', KeyV: 'с', KeyB: 'м', KeyN: 'и', KeyM: 'т', Comma: 'ь', Period: 'в', Slash: 'ю',
    Minus: 'е', Equal: 'щ'
  };

  // Тооны эгнээний тэмдэгтүүд (1..0)
  const NUM_SYMS = ['№', '-', '"', '₮', ':', '.', '_', ',', '%', '?'];

  const FINGER = {};
  const set = (f, codes) => codes.split(' ').forEach(c => (FINGER[c] = f));
  set('L5', 'Backquote Digit1 Tab KeyQ CapsLock KeyA ShiftLeft KeyZ');
  set('L4', 'Digit2 KeyW KeyS KeyX');
  set('L3', 'Digit3 KeyE KeyD KeyC');
  set('L2', 'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB');
  set('R2', 'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM');
  set('R3', 'Digit8 KeyI KeyK Comma');
  set('R4', 'Digit9 KeyO KeyL Period');
  set('R5', 'Digit0 Minus Equal KeyP BracketLeft BracketRight Backslash Semicolon Quote Slash ShiftRight Enter Backspace');
  set('T', 'Space');

  const FINGER_NAME = {
    L5: ['зүүн', 'чигчий'], L4: ['зүүн', 'ядам'], L3: ['зүүн', 'дунд'], L2: ['зүүн', 'долоовор'],
    R2: ['баруун', 'долоовор'], R3: ['баруун', 'дунд'], R4: ['баруун', 'ядам'], R5: ['баруун', 'чигчий'],
    T: ['', 'эрхий']
  };

  const HOME = { L5: 'KeyA', L4: 'KeyS', L3: 'KeyD', L2: 'KeyF', R2: 'KeyJ', R3: 'KeyK', R4: 'KeyL', R5: 'Semicolon' };

  // variant: 'win' — тэмдэгт эхэнд, тоо Shift-тэй; 'std' — тоо эхэнд, тэмдэгт Shift-тэй
  function build(variant) {
    const map = {}; // code -> [normal, shift]
    Object.keys(LETTERS).forEach(c => (map[c] = [LETTERS[c], LETTERS[c].toUpperCase()]));
    map.Backquote = ['=', '+'];
    for (let i = 0; i < 10; i++) {
      const code = 'Digit' + ((i + 1) % 10);
      const digit = String((i + 1) % 10);
      map[code] = variant === 'std' ? [digit, NUM_SYMS[i]] : [NUM_SYMS[i], digit];
    }
    map.Backslash = ['!', '|'];
    map.IntlBackslash = ['(', ')'];
    map.Space = [' ', ' '];
    const rev = {}; // char -> {code, shift}
    Object.keys(map).forEach(code => {
      const [a, b] = map[code];
      if (!(a in rev)) rev[a] = { code, shift: false };
      if (!(b in rev)) rev[b] = { code, shift: true };
    });
    return { map, rev };
  }

  const cache = {};
  function get(variant) {
    return cache[variant] || (cache[variant] = build(variant));
  }

  function charFor(variant, code, shift, caps) {
    const m = get(variant).map[code];
    if (!m) return null;
    const isLetter = code in LETTERS;
    let s = shift;
    if (caps && isLetter) s = !s;
    return m[s ? 1 : 0];
  }

  function keyFor(variant, ch) {
    return get(variant).rev[ch] || null;
  }

  function handOf(code) {
    const f = FINGER[code];
    return f ? f[0] : null;
  }

  function fingerText(f) {
    const n = FINGER_NAME[f];
    if (!n) return '';
    return n[0] ? n[0] + ' гарын ' + n[1] + ' хуруу' : n[1] + ' хуруу';
  }

  // «а» — зүүн гарын долоовор хуруу ; «А» — баруун Shift + ...
  function describe(variant, ch) {
    if (ch === ' ') return { label: 'Хоосон зай', how: 'эрхий хуруугаар' };
    const k = keyFor(variant, ch);
    if (!k) return { label: '«' + ch + '»', how: '' };
    const f = FINGER[k.code];
    let how = fingerText(f);
    if (k.shift) {
      const shiftSide = f && f[0] === 'L' ? 'баруун' : 'зүүн';
      how = shiftSide + ' Shift + ' + how;
    }
    return { label: '«' + ch + '»', how, code: k.code, shift: k.shift, finger: f };
  }

  function shiftCodeFor(code) {
    return handOf(code) === 'L' ? 'ShiftRight' : 'ShiftLeft';
  }

  KS.layout = { ROWS, LATIN, LETTERS, FINGER, FINGER_NAME, HOME, get, charFor, keyFor, describe, fingerText, handOf, shiftCodeFor };
})();
