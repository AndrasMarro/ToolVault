/* Lab-Gerüst · gemeinsame Hülle für Rechner mit Rechenweg (E-Lab, Audio Lab, Net/Logic/Algo/Sys Lab).
   Modi ohne steps() sind reine Nachschlage-Modi: dort gibt es nur die Rechner-Ansicht.
   Ein Tool beschreibt nur seine Modi:
     TVLab({ store, glyph, strings: {de, en}, modes: {
       id: { def: {…}, inputs(c), calc(c) → st | {error}, quick(st, c) → [[titel, html], …],
             steps(st, c) → [{html, text}], task(st, c), after?(st, c), live?(c) } } })
   Eingaben: [data-k="schlüssel"] schreibt in S[modus][schlüssel]; [data-set='{"k":"v"}'] setzt mehrere Werte.
   Bit Lab und Data Lab haben ihren eigenen (älteren) Player und nutzen das hier nicht. */
(() => {
  'use strict';
  const { $, $$, esc } = TV;
  const SPEEDS = [2600, 1800, 1200, 750, 400];
  const SHELL = {
    de: {
      v_quick: 'Rechner',
      v_learn: 'Rechenweg',
      ctl_first: 'Zum Anfang (Pos1)',
      ctl_prev: 'Zurück (←)',
      ctl_next: 'Weiter (→)',
      ctl_last: 'Zum Ende (Ende)',
      play: '▶ Abspielen',
      pause: '⏸ Pause',
      again: '↺ Nochmal',
      speed: 'Tempo',
      stepOf: (i, n) => `Schritt ${i} / ${n}`,
      keysHint: 'Tastatur: ← → blättern, Leertaste abspielen/pausieren.',
      local: '🔒 Alles läuft lokal im Browser',
      toLearn: 'Rechenweg ansehen →',
      copy: 'Kopieren',
      e_num: 'Bitte gültige Zahlen eingeben.',
    },
    en: {
      v_quick: 'Calculator',
      v_learn: 'Step by step',
      ctl_first: 'To start (Home)',
      ctl_prev: 'Back (←)',
      ctl_next: 'Next (→)',
      ctl_last: 'To end (End)',
      play: '▶ Play',
      pause: '⏸ Pause',
      again: '↺ Again',
      speed: 'Speed',
      stepOf: (i, n) => `Step ${i} / ${n}`,
      keysHint: 'Keyboard: ← → to step, space to play/pause.',
      local: '🔒 Everything runs locally in your browser',
      toLearn: 'Show the steps →',
      copy: 'Copy',
      e_num: 'Please enter valid numbers.',
    },
  };

  // #region Zahlen
  const nf = (x, max = 4) => new Intl.NumberFormat(TV.lang === 'de' ? 'de-CH' : 'en-US', { maximumFractionDigits: max }).format(x);
  /** Zahl mit signifikanten Stellen, ohne Exponent bei normalen Grössen */
  const sig = (x, d = 4) => {
    if (!isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '–';
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 1e-4 && a < 1e9) return nf(+x.toPrecision(d), 12);
    const [m, e] = x.toExponential(d - 1).split('e');
    return `${nf(+m, d)} · 10<sup>${+e}</sup>`;
  };
  /** Klartext-Zahl, Komma oder Punkt; null wenn leer/ungültig */
  const num = (s) => {
    s = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
    if (!s || !/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
    return +s;
  };
  const PRE = { p: -12, n: -9, u: -6, µ: -6, μ: -6, m: -3, '': 0, k: 3, K: 3, M: 6, G: 9, T: 12 };
  /** Werte mit SI-Vorsatz: 4.7k, 4k7, 100n, 2,2 µF, 20 mA, 1M5, 2R2 */
  const si = (s) => {
    s = String(s ?? '').trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
    if (!s) return null;
    s = s.replace(/(Ω|[Oo]hm|Hz|V|A|W|F|H|s)$/, '');
    let m = s.match(/^([+-]?)(\d+)([pnuµμmkKMGTR])(\d+)$/);
    if (m) return +(m[1] + m[2] + '.' + m[4]) * 10 ** (m[3] === 'R' ? 0 : PRE[m[3]]);
    m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)([pnuµμmkKMGT]?)$/);
    return m ? +m[1] * 10 ** PRE[m[2]] : null;
  };
  /** Technische Schreibweise: 4700 → „4,7 k“ + Einheit */
  const eng = (x, unit = '', d = 4) => {
    if (!isFinite(x)) return sig(x);
    if (x === 0) return `0 ${unit}`.trim();
    x = +x.toPrecision(d);
    const e = Math.max(-12, Math.min(12, Math.floor(Math.log10(Math.abs(x)) / 3) * 3));
    const p = { '-12': 'p', '-9': 'n', '-6': 'µ', '-3': 'm', 0: '', 3: 'k', 6: 'M', 9: 'G', 12: 'T' }[e];
    return `${nf(+(x / 10 ** e).toPrecision(d), 12)} ${p}${unit}`.trim();
  };
  // #endregion

  // #region Bausteine
  const field = (k, label, val, o = {}) =>
    `<label class="field ${o.cls ?? 'grow'}"><span>${label}</span>${
      o.area
        ? `<textarea data-k="${k}" rows="${o.rows || 3}" spellcheck="false">${esc(val)}</textarea>`
        : `<input type="${o.type || 'text'}" data-k="${k}" value="${esc(val)}" ${o.attrs || ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} inputmode="${o.mode || 'decimal'}" spellcheck="false" autocomplete="off">`
    }</label>`;
  const select = (k, label, opts, cur, cls = '') =>
    `<label class="field ${cls}"><span>${label}</span><select data-k="${k}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const set = (o) => esc(JSON.stringify(o));
  const seg = (k, opts, cur) => `<span class="seg small">${opts.map(([v, l]) => `<button type="button" data-set="${set({ [k]: v })}" aria-selected="${String(cur) === String(v)}">${l}</button>`).join('')}</span>`;
  const labeled = (label, inner) => `<div class="field-base"><span class="lbl">${label}</span>${inner}</div>`;
  const ex = (list) => `<div class="row ex">${list.map(([l, o]) => `<button type="button" class="btn sm" data-set="${set(o)}">${l}</button>`).join('')}</div>`;
  const row = (...parts) => `<div class="inrow">${parts.join('')}</div>`;
  const board = (inner, cls = '') => `<div class="board ${cls}">${inner}</div>`;
  const line = (html, fresh) => `<div class="calc ${fresh ? 'fresh' : ''}">${html}</div>`;
  /** Ausgabezeile: Name · Wert · Notiz · Kopieren */
  const orow = (label, value, note = '', copy = null, on = false) =>
    `<div class="out-row ${on ? 'on' : ''}"><span class="ob wide">${label}</span><code class="ov">${value}</code><span class="oc">${note}</span>${copy !== null ? `<button class="btn sm" data-copyv="${esc(copy)}">${TV.t('copy')}</button>` : '<span></span>'}</div>`;
  const outs = (rows) => `<div class="outs">${rows.join('')}</div>`;
  /** Schritte, die eine Rechnung Zeile für Zeile aufbauen; optional mit Bild darüber */
  function lineSteps(intro, items, pic = null) {
    const top = (i) => (pic ? pic(i) : '');
    const steps = [{ html: board(top(-1)), text: intro }];
    const done = [];
    items.forEach((it, i) => {
      done.push(it.line);
      steps.push({ html: board(top(i) + done.map((l, j) => line(l, j === done.length - 1)).join('')), text: it.text });
    });
    return steps;
  }
  // #endregion

  function TVLab(cfg) {
    const MODES = cfg.modes;
    const ids = Object.keys(MODES);
    for (const l of ['de', 'en']) cfg.strings[l] = Object.assign({}, SHELL[l], cfg.strings[l]);
    const t = TV.t;

    // #region Zustand
    const S = { view: 'quick', mode: ids[0] };
    ids.forEach((id) => (S[id] = Object.assign({}, MODES[id].def)));
    try {
      const saved = JSON.parse(localStorage.getItem(cfg.store) || 'null');
      if (saved) {
        if (saved.view === 'learn' || saved.view === 'quick') S.view = saved.view;
        if (ids.includes(saved.mode)) S.mode = saved.mode;
        ids.forEach((id) => saved[id] && Object.assign(S[id], saved[id]));
      }
    } catch (e) {}
    const hashMode = location.hash.slice(1);
    if (ids.includes(hashMode)) S.mode = hashMode;
    const save = () => {
      try {
        localStorage.setItem(cfg.store, JSON.stringify(S));
      } catch (e) {}
    };
    const M = () => MODES[S.mode];
    const C = () => S[S.mode];
    // #endregion

    // #region Rendern
    $('#modeSeg').innerHTML = ids.map((id) => `<button role="tab" data-mode="${id}" data-i18n="m_${id}"></button>`).join('');
    const evaluate = () => {
      try {
        return M().calc(C()) || { error: t('e_num') };
      } catch (e) {
        console.error(e);
        return { error: t('e_num') };
      }
    };
    function renderQuick(st) {
      const q = $('#quick');
      if (st.error) return (q.innerHTML = '');
      const boxes = M().quick(st, C());
      q.innerHTML = boxes
        .map(([title, html], i) => `<div class="box"><h2 class="box-title"><span>${title}</span>${i === 0 && M().steps ? `<button class="btn" id="toLearn" type="button">${t('toLearn')}</button>` : ''}</h2>${html}</div>`)
        .join('');
    }
    let steps = [];
    let idx = 0;
    let timer = null;
    let lastKey = '';
    let lastLang = '';
    function renderLearn(st) {
      if (st.error) {
        ['#task', '#stage', '#explain', '#progress'].forEach((q) => ($(q).innerHTML = ''));
        $('#stepNo').textContent = '';
        return stop();
      }
      const key = S.mode + JSON.stringify(C());
      if (key !== lastKey || TV.lang !== lastLang) {
        if (key !== lastKey) (idx = 0), stop();
        lastKey = key;
        lastLang = TV.lang;
        steps = M().steps(st, C());
        idx = Math.min(idx, steps.length - 1);
        $('#task').innerHTML = M().task ? M().task(st, C()) : t('m_' + S.mode);
        $('#progress').innerHTML = steps.map((_, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}"></button>`).join('');
      }
      show();
    }
    function show() {
      if (!steps.length) return;
      const s = steps[idx];
      $('#stage').innerHTML = s.html;
      $('#explain').innerHTML = s.text;
      $('#stepNo').textContent = t('stepOf', idx + 1, steps.length);
      $$('#progress button').forEach((b, i) => b.classList.toggle('on', i <= idx));
      $('#pPrev').disabled = $('#pFirst').disabled = idx === 0;
      $('#pNext').disabled = $('#pLast').disabled = idx === steps.length - 1;
      paintPlay();
    }
    const paintPlay = () => ($('#pPlay').textContent = timer ? t('pause') : idx === steps.length - 1 && steps.length > 1 ? t('again') : t('play'));
    const go = (i) => ((idx = Math.max(0, Math.min(steps.length - 1, i))), show());
    function stop() {
      clearInterval(timer);
      timer = null;
      if (steps.length) paintPlay();
    }
    function play() {
      if (timer) return stop();
      if (idx >= steps.length - 1) go(0);
      timer = setInterval(() => (idx >= steps.length - 1 ? stop() : go(idx + 1)), SPEEDS[+$('#pSpeed').value]);
      paintPlay();
    }
    function render() {
      // Nachschlage-Modi ohne Rechenweg zeigen immer den Rechner
      const view = M().steps ? S.view : 'quick';
      $$('#viewSeg button').forEach((b) => {
        b.setAttribute('aria-selected', b.dataset.view === view);
        b.disabled = b.dataset.view === 'learn' && !M().steps;
      });
      $$('#modeSeg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.mode === S.mode));
      const st = evaluate();
      $('#err').textContent = st.error || '';
      $('#quick').hidden = view !== 'quick';
      $('#learn').hidden = view !== 'learn';
      if (view === 'quick') renderQuick(st);
      else renderLearn(st);
      M().after && M().after(st, C(), view);
      save();
    }
    function full() {
      $('#inputs').innerHTML = M().inputs(C()) + '<div class="msg bad" id="err"></div>';
      render();
    }
    // #endregion

    // #region Ereignisse
    let inTimer;
    const later = () => {
      clearTimeout(inTimer);
      inTimer = setTimeout(render, 160);
    };
    $('#viewSeg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-view]');
      if (b) (S.view = b.dataset.view), stop(), render();
    });
    $('#modeSeg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (!b) return;
      M().leave && M().leave();
      S.mode = b.dataset.mode;
      history.replaceState(null, '', '#' + S.mode);
      stop();
      full();
    });
    const onInput = (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      C()[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      M().live && M().live(C(), k);
      e.target.tagName === 'SELECT' || e.target.type === 'range' || e.target.type === 'checkbox' ? render() : later();
    };
    $('#inputs').addEventListener('input', onInput);
    $('#inputs').addEventListener('change', onInput);
    const onSet = (e) => {
      const b = e.target.closest('[data-set]');
      if (!b) return false;
      Object.assign(C(), JSON.parse(b.dataset.set));
      M().live && M().live(C());
      full();
      return true;
    };
    $('#inputs').addEventListener('click', (e) => {
      if (onSet(e)) return;
      M().click && M().click(e, C(), full);
    });
    $('#quick').addEventListener('click', (e) => {
      const cp = e.target.closest('[data-copyv]');
      if (cp) return TV.copy(cp.dataset.copyv);
      if (e.target.closest('#toLearn')) {
        S.view = 'learn';
        render();
        return scrollTo({ top: $('#learn').getBoundingClientRect().top + scrollY - 20, behavior: 'smooth' });
      }
      if (onSet(e)) return;
      M().click && M().click(e, C(), full);
    });
    $('#pFirst').addEventListener('click', () => (stop(), go(0)));
    $('#pPrev').addEventListener('click', () => (stop(), go(idx - 1)));
    $('#pNext').addEventListener('click', () => (stop(), go(idx + 1)));
    $('#pLast').addEventListener('click', () => (stop(), go(steps.length - 1)));
    $('#pPlay').addEventListener('click', play);
    $('#pSpeed').addEventListener('input', () => timer && (stop(), play()));
    $('#progress').addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]');
      if (b) stop(), go(+b.dataset.i);
    });
    document.addEventListener('keydown', (e) => {
      if (S.view !== 'learn' || !M().steps || e.target.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
      const a = { ArrowRight: () => go(idx + 1), ArrowLeft: () => go(idx - 1), Home: () => go(0), End: () => go(steps.length - 1) }[e.key];
      if (a) stop(), a();
      else if (e.key === ' ') play();
      else return;
      e.preventDefault();
    });
    TV.init({ glyph: cfg.glyph, strings: cfg.strings, onLang: () => $('#inputs').children.length && full() });
    full();
    return { state: S, render: full, modes: MODES };
    // #endregion
  }

  window.TVLab = Object.assign(TVLab, { nf, sig, num, si, eng, field, select, seg, labeled, ex, row, board, line, orow, outs, lineSteps, set });
})();
