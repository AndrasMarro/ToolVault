/* SVG Studio · SVGs öffnen, live bearbeiten und exportieren.
   Der Code im Textfeld ist die Quelle der Wahrheit. Für die Vorschau wird er
   geparst, jedes Element bekommt eine laufende Nummer (data-svs), dann wird mit
   DOMPurify bereinigt (keine Skripte/Event-Handler) und angezeigt. Klick auf ein
   Element → über die Nummer zum Element im Modell → Änderungen am Modell werden
   wieder als Code serialisiert. */
(() => {
  'use strict';
  const { $, $$, esc } = TV;
  const C = window.TVColor;
  const NS = 'http://www.w3.org/2000/svg';
  const MARK = 'data-svs';
  const COLOR_ATTRS = ['fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color', 'color'];

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'SVG Studio',
      kicker: '// svg studio · ansehen · live bearbeiten',
      title: 'SVG <span class="accent">Studio</span>',
      lead: 'SVG öffnen oder einfügen, Code und Vorschau nebeneinander live bearbeiten, Elemente anklicken, Farben tauschen und als SVG, PNG oder Data-URI exportieren.',
      open: 'SVG öffnen',
      samples: 'Beispiel laden …',
      undo: '↶ Rückgängig',
      format: 'Formatieren',
      minify: 'Verkleinern',
      copyUri: 'Data-URI kopieren',
      preview: 'Vorschau',
      bg_checker: 'Kariert',
      bg_light: 'Hell',
      bg_dark: 'Dunkel',
      wire: 'Drahtgitter',
      clickHint: 'Element anklicken zum Bearbeiten · Esc hebt die Auswahl auf',
      inspector: 'Element',
      noSel: 'Klicke in der Vorschau auf ein Element, um seine Attribute zu bearbeiten.',
      colors: 'Farben',
      colorsHint: 'Farbe ändern ersetzt sie überall im SVG (Füllung, Kontur, Verlaufsstopps, Stile).',
      noColors: 'Keine Farben gefunden.',
      parent: '↑ Eltern',
      dup: '⧉ Duplizieren',
      del: '✕ Löschen',
      addAttr: '+ Attribut',
      attrName: 'Name',
      attrValue: 'Wert',
      size: (w, h) => `${w} × ${h}`,
      metaInfo: (n, vb, w, h) => `${n} Elemente · viewBox ${vb || '—'} · Größe ${w || '—'} × ${h || '—'}`,
      e_parse: (m) => `Fehler im SVG: ${m}`,
      e_noSvg: 'Kein <svg>-Element gefunden.',
      stripped: (n) => `${n} unsichere Teile (Skripte, Event-Handler) werden in der Vorschau ausgelassen.`,
      minified: (a, b) => `Verkleinert: ${a} → ${b} Bytes (−${Math.round((1 - b / a) * 100)} %)`,
      copied: 'Kopiert',
      loaded: (n) => `${n} geladen`,
      dropHere: 'SVG hier ablegen',
      local: '🔒 Alles läuft lokal im Browser',
      bbox: (w, h) => `Box ${w} × ${h}`,
    },
    en: {
      pageTitle: 'SVG Studio',
      kicker: '// svg studio · view · edit live',
      title: 'SVG <span class="accent">Studio</span>',
      lead: 'Open or paste an SVG, edit code and preview side by side live, click elements, swap colours and export as SVG, PNG or data URI.',
      open: 'Open SVG',
      samples: 'Load a sample …',
      undo: '↶ Undo',
      format: 'Format',
      minify: 'Minify',
      copyUri: 'Copy data URI',
      preview: 'Preview',
      bg_checker: 'Checker',
      bg_light: 'Light',
      bg_dark: 'Dark',
      wire: 'Wireframe',
      clickHint: 'Click an element to edit it · Esc clears the selection',
      inspector: 'Element',
      noSel: 'Click an element in the preview to edit its attributes.',
      colors: 'Colours',
      colorsHint: 'Changing a colour replaces it everywhere in the SVG (fill, stroke, gradient stops, styles).',
      noColors: 'No colours found.',
      parent: '↑ Parent',
      dup: '⧉ Duplicate',
      del: '✕ Delete',
      addAttr: '+ Attribute',
      attrName: 'Name',
      attrValue: 'Value',
      size: (w, h) => `${w} × ${h}`,
      metaInfo: (n, vb, w, h) => `${n} elements · viewBox ${vb || '—'} · size ${w || '—'} × ${h || '—'}`,
      e_parse: (m) => `Error in the SVG: ${m}`,
      e_noSvg: 'No <svg> element found.',
      stripped: (n) => `${n} unsafe parts (scripts, event handlers) are left out of the preview.`,
      minified: (a, b) => `Minified: ${a} → ${b} bytes (−${Math.round((1 - b / a) * 100)} %)`,
      copied: 'Copied',
      loaded: (n) => `${n} loaded`,
      dropHere: 'Drop SVG here',
      local: '🔒 Everything runs locally in your browser',
      bbox: (w, h) => `box ${w} × ${h}`,
    },
  };
  const t = TV.t;
  // #endregion

  // #region Beispiele
  const SAMPLES = {
    Badge: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7b2ff7"/>
      <stop offset="1" stop-color="#f107a3"/>
    </linearGradient>
  </defs>
  <rect x="10" y="10" width="180" height="180" rx="40" fill="url(#g)"/>
  <circle cx="100" cy="92" r="38" fill="none" stroke="#ffffff" stroke-width="10"/>
  <path d="M62 150 Q100 120 138 150" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
  <text x="100" y="186" font-family="system-ui, sans-serif" font-size="14" fill="#ffe259" text-anchor="middle">SVG</text>
</svg>`,
    Weather: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">
  <circle cx="24" cy="24" r="12" fill="#f7b733"/>
  <g stroke="#f7b733" stroke-width="3" stroke-linecap="round">
    <path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M10 38l4-4M34 14l4-4"/>
  </g>
  <path d="M22 50a10 10 0 0 1 2-19.8A14 14 0 0 1 50 36a8 8 0 0 1 2 14z" fill="#e8eef6" stroke="#8aa0bd" stroke-width="2"/>
</svg>`,
    Chart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
  <rect width="320" height="180" fill="#0f1720"/>
  <g fill="#4fd1e0">
    <rect x="30" y="110" width="36" height="50" rx="4"/>
    <rect x="86" y="70" width="36" height="90" rx="4"/>
    <rect x="142" y="90" width="36" height="70" rx="4"/>
    <rect x="198" y="40" width="36" height="120" rx="4" fill="#9bd64a"/>
    <rect x="254" y="60" width="36" height="100" rx="4"/>
  </g>
  <path d="M20 160H300" stroke="#8aa0bd" stroke-width="2"/>
</svg>`,
  };
  // #endregion

  // #region Zustand
  const STORE = 'tv-svg';
  const code = $('#code');
  let model = null; // geparstes Dokument (Quelle für Inspector + Farben)
  let sel = null; // Nummer des gewählten Elements
  let zoom = 'fit';
  const history = [];
  let lastSaved = '';
  // Vorschau im Shadow-DOM: <style> aus dem SVG kann die Seite nicht verstellen
  const shadow = $('#view').attachShadow({ mode: 'open' });
  const SHADOW_CSS = `<style>
    :host { display: block; }
    svg { display: block; overflow: visible; }
    [${MARK}] { cursor: pointer; }
    :host(.wire) { color: #7aa7ff; }
    :host(.wire) svg * { fill: none !important; stroke: currentColor !important; stroke-width: 1px !important; vector-effect: non-scaling-stroke; }
    :host(.wire) svg text { fill: currentColor !important; stroke: none !important; }
  </style>`;
  const sq = (q) => shadow.querySelector(q);
  let skipColors = false;
  function setCode(str, record = true) {
    if (record && code.value !== str) {
      history.push(code.value);
      if (history.length > 60) history.shift();
    }
    code.value = str;
    render();
  }
  // #endregion

  // #region Parsen, Vorschau
  function parse(str) {
    const doc = new DOMParser().parseFromString(str, 'image/svg+xml');
    const pe = doc.querySelector('parsererror');
    if (pe) {
      // Browser verpacken die Meldung unterschiedlich – den Kern („line X … column Y: …“) herausholen
      const raw = pe.textContent.replace(/\s+/g, ' ').trim();
      const core = (raw.match(/error on line[^]*?(?=Below is|$)/i) || raw.match(/line \d+[^]*$/i) || [raw])[0];
      return { error: t('e_parse', core.trim().slice(0, 180)) };
    }
    const root = doc.documentElement;
    if (!root || root.localName !== 'svg') return { error: t('e_noSvg') };
    return { doc, root };
  }
  /** Modell → Code (ohne die internen Nummern) */
  function serialize() {
    const clone = model.root.cloneNode(true);
    clone.removeAttribute(MARK);
    clone.querySelectorAll('[' + MARK + ']').forEach((el) => el.removeAttribute(MARK));
    return new XMLSerializer().serializeToString(clone);
  }
  function intrinsic(root) {
    const vb = (root.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    const num = (v) => (v && /^[\d.]+(px)?$/.test(v.trim()) ? parseFloat(v) : null);
    const w = num(root.getAttribute('width')) || (vb.length === 4 ? vb[2] : 300);
    const h = num(root.getAttribute('height')) || (vb.length === 4 ? vb[3] : 150);
    return { w, h, vb: root.getAttribute('viewBox') };
  }
  function render() {
    const str = code.value;
    $('#bytes').textContent = new Blob([str]).size + ' B';
    const p = parse(str);
    if (p.error) {
      $('#err').textContent = p.error;
      return; // letzte gültige Vorschau bleibt stehen
    }
    $('#err').textContent = '';
    model = p;
    let i = 0;
    model.root.setAttribute(MARK, i++);
    model.root.querySelectorAll('*').forEach((el) => el.setAttribute(MARK, i++));
    // Bereinigen: keine Skripte, keine Event-Handler, keine externen Verweise auf javascript:
    let removed = 0;
    DOMPurify.removeAllHooks && DOMPurify.removeAllHooks();
    const clean = DOMPurify.sanitize(new XMLSerializer().serializeToString(model.root), {
      USE_PROFILES: { svg: true, svgFilters: true },
      ADD_ATTR: [MARK],
    });
    // DOMPurify zählt sein eigenes <body>-Hüllelement mit – das ist kein entfernter Inhalt
    removed = DOMPurify.removed.filter((r) => !(r.element && /^(BODY|HEAD|HTML)$/.test(r.element.nodeName))).length;
    shadow.innerHTML = SHADOW_CSS + clean;
    const live = sq('svg');
    if (live) {
      const { w, h, vb } = intrinsic(model.root);
      if (!live.getAttribute('viewBox') && w && h) live.setAttribute('viewBox', `0 0 ${w} ${h}`);
      live.style.width = zoom === 'fit' ? '100%' : w * zoom + 'px';
      live.style.height = zoom === 'fit' ? '100%' : h * zoom + 'px';
      $('#view').classList.toggle('zoomed', zoom !== 'fit');
      $('#meta').textContent = t('metaInfo', i, vb, model.root.getAttribute('width'), model.root.getAttribute('height')) + (removed ? ' · ' + t('stripped', removed) : '');
    }
    if (!skipColors) renderColors();
    renderInspector();
    try {
      if (str !== lastSaved) localStorage.setItem(STORE, str);
      lastSaved = str;
    } catch (e) {}
  }
  let timer;
  code.addEventListener('input', () => {
    clearTimeout(timer);
    // Tippen: alle 0,8 s einen Rückgängig-Punkt setzen
    if (!code.dataset.snap) {
      history.push(code.dataset.prev ?? code.value);
      code.dataset.snap = '1';
      setTimeout(() => delete code.dataset.snap, 800);
    }
    timer = setTimeout(render, 150);
  });
  code.addEventListener('focus', () => (code.dataset.prev = code.value));
  // Tab rückt ein statt den Fokus zu verlassen
  code.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || e.shiftKey) return;
    e.preventDefault();
    const { selectionStart: a, selectionEnd: b } = code;
    code.setRangeText('  ', a, b, 'end');
    code.dispatchEvent(new Event('input'));
  });
  // #endregion

  // #region Auswahl + Inspector
  const byMark = (n) => (n === null || !model ? null : model.root.getAttribute(MARK) === String(n) ? model.root : model.root.querySelector(`[${MARK}="${n}"]`));
  function select(n) {
    sel = n;
    renderInspector();
  }
  function drawSelBox() {
    const box = $('#selbox');
    const el = sel !== null && sq(`[${MARK}="${sel}"]`);
    if (!el || !el.getBoundingClientRect) return (box.hidden = true);
    const r = el.getBoundingClientRect();
    const s = $('#stage').getBoundingClientRect();
    const stage = $('#stage');
    box.hidden = false;
    box.style.left = r.left - s.left + stage.scrollLeft + 'px';
    box.style.top = r.top - s.top + stage.scrollTop + 'px';
    box.style.width = Math.max(2, r.width) + 'px';
    box.style.height = Math.max(2, r.height) + 'px';
  }
  const isColor = (v) => {
    if (!v || /^(none|transparent|currentcolor|inherit)$/i.test(v) || /^url\(/i.test(v)) return false;
    const ctx = isColor.ctx || (isColor.ctx = document.createElement('canvas').getContext('2d'));
    ctx.fillStyle = '#010203';
    ctx.fillStyle = v;
    return ctx.fillStyle !== '#010203' || /^#010203$/i.test(v);
  };
  const toHex = (v) => {
    const ctx = isColor.ctx || (isColor.ctx = document.createElement('canvas').getContext('2d'));
    ctx.fillStyle = '#000';
    ctx.fillStyle = v;
    const f = ctx.fillStyle;
    if (f[0] === '#') return f;
    const m = f.match(/\d+(\.\d+)?/g);
    return m ? '#' + m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, '0')).join('') : '#000000';
  };
  function renderInspector() {
    const el = byMark(sel);
    const box = $('#attrs');
    if (!el) {
      sel = null;
      $('#selTag').textContent = '';
      box.innerHTML = `<p class="hint">${esc(t('noSel'))}</p>`;
      $('#selbox').hidden = true;
      return;
    }
    $('#selTag').textContent = '<' + el.localName + '>';
    const rows = Array.from(el.attributes)
      .filter((a) => a.name !== MARK)
      .map((a) => {
        const color = (COLOR_ATTRS.includes(a.name) && isColor(a.value)) ? `<input type="color" data-attr-color="${esc(a.name)}" value="${toHex(a.value)}">` : '';
        return `<div class="arow"><code>${esc(a.name)}</code><span class="aval">${color}<input type="text" data-attr="${esc(a.name)}" value="${esc(a.value)}" spellcheck="false"></span><button class="btn sm" data-rmattr="${esc(a.name)}" title="✕">✕</button></div>`;
      })
      .join('');
    const live = sq(`[${MARK}="${sel}"]`);
    let bb = '';
    try {
      const b = live && live.getBBox && live.getBBox();
      if (b) bb = t('bbox', +b.width.toFixed(1), +b.height.toFixed(1));
    } catch (e) {}
    const text = el.children.length === 0 && el.textContent.trim() ? `<div class="arow"><code>#text</code><span class="aval"><input type="text" data-text value="${esc(el.textContent)}"></span><span></span></div>` : '';
    box.innerHTML = `<div class="attrs">${rows}${text}</div>
      <div class="row add"><input type="text" id="newName" placeholder="${esc(t('attrName'))}" spellcheck="false"><input type="text" id="newVal" placeholder="${esc(t('attrValue'))}" spellcheck="false"><button class="btn sm" id="addAttr">${esc(t('addAttr'))}</button></div>
      <div class="row acts"><button class="btn sm" id="selParent" ${el === model.root ? 'disabled' : ''}>${esc(t('parent'))}</button><button class="btn sm" id="dupEl" ${el === model.root ? 'disabled' : ''}>${esc(t('dup'))}</button><button class="btn sm" id="delEl" ${el === model.root ? 'disabled' : ''}>${esc(t('del'))}</button><span class="spacer"></span><span class="mono muted small">${esc(bb)}</span></div>`;
    requestAnimationFrame(drawSelBox);
  }
  /** Modell geändert → Code neu schreiben, Auswahl behalten */
  function commitModel() {
    const keep = sel;
    setCode(serialize());
    sel = keep;
    renderInspector();
  }
  $('#view').addEventListener('click', (e) => {
    const el = e.composedPath().find((n) => n.hasAttribute && n.hasAttribute(MARK));
    if (!el) return select(null);
    select(+el.getAttribute(MARK));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sel !== null && !e.target.matches('input, textarea')) select(null);
  });
  $('#attrs').addEventListener('input', (e) => {
    const el = byMark(sel);
    if (!el) return;
    const tgt = e.target;
    if (tgt.dataset.attr) el.setAttribute(tgt.dataset.attr, tgt.value);
    else if (tgt.dataset.attrColor) el.setAttribute(tgt.dataset.attrColor, tgt.value);
    else if (tgt.dataset.text !== undefined) el.textContent = tgt.value;
    else return;
    // Fokus im Feld lassen: nur Code + Vorschau neu, Inspector nicht neu bauen
    const keep = sel;
    const focusAttr = tgt.dataset.attr || tgt.dataset.attrColor;
    history.push(code.value);
    code.value = serialize();
    render();
    sel = keep;
    if (focusAttr || tgt.dataset.text !== undefined) {
      const sib = focusAttr ? $(`#attrs [data-attr="${CSS.escape(focusAttr)}"]`) : $('#attrs [data-text]');
      const col = focusAttr && $(`#attrs [data-attr-color="${CSS.escape(focusAttr)}"]`);
      if (tgt.type === 'color' && col) col.focus();
      else if (sib) {
        sib.focus();
        sib.setSelectionRange(sib.value.length, sib.value.length);
      }
    }
  });
  $('#attrs').addEventListener('click', (e) => {
    const el = byMark(sel);
    if (!el) return;
    const rm = e.target.closest('[data-rmattr]');
    if (rm) {
      el.removeAttribute(rm.dataset.rmattr);
      return commitModel();
    }
    if (e.target.id === 'addAttr') {
      const n = $('#newName').value.trim();
      if (!/^[a-zA-Z_:][\w:.-]*$/.test(n) || /^on/i.test(n)) return;
      el.setAttribute(n, $('#newVal').value);
      return commitModel();
    }
    if (e.target.id === 'selParent' && el.parentElement) return select(+el.parentElement.getAttribute(MARK));
    if (e.target.id === 'dupEl') {
      el.after(el.cloneNode(true));
      return commitModel();
    }
    if (e.target.id === 'delEl') {
      const parent = el.parentElement;
      el.remove();
      sel = parent ? +parent.getAttribute(MARK) : null;
      return commitModel();
    }
  });
  // #endregion

  // #region Farben
  function collectColors() {
    const found = new Map(); // hex → Anzahl
    const add = (v) => {
      if (!isColor(v)) return;
      const h = toHex(v);
      found.set(h, (found.get(h) || 0) + 1);
    };
    [model.root, ...model.root.querySelectorAll('*')].forEach((el) => {
      COLOR_ATTRS.forEach((a) => el.hasAttribute(a) && add(el.getAttribute(a)));
      const st = el.getAttribute('style');
      if (st)
        st.split(';').forEach((d) => {
          const [k, v] = d.split(':');
          if (v && COLOR_ATTRS.includes(k.trim())) add(v.trim());
        });
    });
    model.root.querySelectorAll('style').forEach((s) => (s.textContent.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) || []).forEach(add));
    return [...found.entries()].sort((a, b) => b[1] - a[1]);
  }
  function renderColors() {
    const list = collectColors();
    $('#colorCount').textContent = list.length;
    $('#colors').innerHTML = list.length
      ? list
          .map(
            ([hex, n]) => `<label class="crow" title="${hex}"><input type="color" data-color="${hex}" value="${hex}"><span class="cinfo"><code>${hex}</code><span class="cname">${esc(C.describe(C.hexToRgb(hex), TV.lang))}</span></span><span class="cn">${n}×</span></label>`,
          )
          .join('')
      : `<p class="hint">${esc(t('noColors'))}</p>`;
  }
  /** ersetzt eine Farbe überall: Attribute, style-Attribute und <style>-Blöcke */
  function replaceColor(fromHex, toHexValue) {
    const same = (v) => isColor(v) && toHex(v) === fromHex;
    [model.root, ...model.root.querySelectorAll('*')].forEach((el) => {
      COLOR_ATTRS.forEach((a) => el.hasAttribute(a) && same(el.getAttribute(a)) && el.setAttribute(a, toHexValue));
      const st = el.getAttribute('style');
      if (st)
        el.setAttribute(
          'style',
          st
            .split(';')
            .map((d) => {
              const i = d.indexOf(':');
              return i > 0 && COLOR_ATTRS.includes(d.slice(0, i).trim()) && same(d.slice(i + 1).trim()) ? d.slice(0, i) + ':' + toHexValue : d;
            })
            .join(';'),
        );
    });
    model.root.querySelectorAll('style').forEach((s) => (s.textContent = s.textContent.replace(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi, (m) => (same(m) ? toHexValue : m))));
  }
  let colorFrom = null;
  $('#colors').addEventListener('input', (e) => {
    const inp = e.target.closest('[data-color]');
    if (!inp) return;
    const from = colorFrom || inp.dataset.color;
    replaceColor(from, inp.value);
    colorFrom = inp.value;
    const keep = sel;
    history.push(code.value);
    code.value = serialize();
    // Farbliste erst nach dem Schließen des Farbwählers neu aufbauen
    skipColors = true;
    render();
    skipColors = false;
    inp.dataset.color = inp.value;
    sel = keep;
  });
  $('#colors').addEventListener('change', () => {
    colorFrom = null;
    renderColors();
  });
  // #endregion

  // #region Formatieren, Verkleinern
  function pretty(str) {
    const toks = str
      .replace(/>\s+</g, '><')
      .split(/(<[^>]+>)/)
      .map((x) => x.trim())
      .filter(Boolean);
    const isOpen = (x) => /^<[a-zA-Z][\w:.-]*(\s[^>]*)?>$/.test(x) && !/\/>$/.test(x);
    const out = [];
    let depth = 0;
    for (let i = 0; i < toks.length; i++) {
      const x = toks[i];
      // <tag>kurzer Text</tag> bleibt in einer Zeile
      if (isOpen(x) && toks[i + 1] && toks[i + 1][0] !== '<' && toks[i + 2] && toks[i + 2].startsWith('</')) {
        out.push('  '.repeat(depth) + x + toks[i + 1] + toks[i + 2]);
        i += 2;
        continue;
      }
      if (x.startsWith('</')) depth = Math.max(0, depth - 1);
      out.push('  '.repeat(depth) + x);
      if (isOpen(x)) depth++;
    }
    return out.join('\n') + '\n';
  }
  function minify(str) {
    return str
      .replace(/<\?xml[^>]*\?>/g, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
      .replace(/<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/gi, '')
      .replace(/\s(inkscape|sodipodi):[\w-]+="[^"]*"/g, '')
      .replace(/\sxmlns:(inkscape|sodipodi|rdf|cc|dc)="[^"]*"/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+\/>/g, '/>')
      .trim();
  }
  $('#format').addEventListener('click', () => {
    if (!model) return;
    setCode(pretty(serialize()));
  });
  $('#minify').addEventListener('click', () => {
    if (!model) return;
    const a = new Blob([code.value]).size;
    setCode(minify(serialize()));
    TV.toast(t('minified', a, new Blob([code.value]).size));
  });
  $('#undo').addEventListener('click', () => {
    if (!history.length) return;
    code.value = history.pop();
    render();
  });
  // #endregion

  // #region Ansicht
  $('#bgSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-bg]');
    if (!b) return;
    $$('#bgSeg button').forEach((x) => x.setAttribute('aria-selected', x === b));
    $('#stage').className = 'stage bg-' + b.dataset.bg;
  });
  $('#zoomSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-zoom]');
    if (!b) return;
    zoom = b.dataset.zoom === 'fit' ? 'fit' : +b.dataset.zoom;
    $$('#zoomSeg button').forEach((x) => x.setAttribute('aria-selected', x === b));
    render();
  });
  $('#wire').addEventListener('change', (e) => {
    $('#view').classList.toggle('wire', e.target.checked);
    requestAnimationFrame(drawSelBox);
  });
  $('#stage').addEventListener('scroll', drawSelBox, { passive: true });
  addEventListener('resize', drawSelBox, { passive: true });
  // #endregion

  // #region Öffnen, Beispiele, Export
  function loadText(str, name) {
    setCode(str);
    sel = null;
    renderInspector();
    if (name) TV.toast(t('loaded', name));
  }
  $('#file').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (f) loadText(await f.text(), f.name);
  });
  let depth = 0;
  addEventListener('dragenter', (e) => {
    if (![...e.dataTransfer.types].includes('Files')) return;
    depth++;
    $('#dropOverlay').hidden = false;
  });
  addEventListener('dragleave', () => {
    if (--depth <= 0) {
      depth = 0;
      $('#dropOverlay').hidden = true;
    }
  });
  addEventListener('dragover', (e) => e.preventDefault());
  addEventListener('drop', async (e) => {
    e.preventDefault();
    depth = 0;
    $('#dropOverlay').hidden = true;
    const f = e.dataTransfer.files[0];
    if (f) loadText(await f.text(), f.name);
  });
  $('#sample').innerHTML = `<option value="">${esc(t('samples'))}</option>` + Object.keys(SAMPLES).map((k) => `<option>${k}</option>`).join('');
  $('#sample').addEventListener('change', (e) => {
    if (SAMPLES[e.target.value]) loadText(SAMPLES[e.target.value], e.target.value);
    e.target.value = '';
  });
  const exportStr = () => (model ? serialize() : code.value);
  const dataUri = () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(exportStr());
  $('#dlSvg').addEventListener('click', () => TV.download('image.svg', exportStr(), 'image/svg+xml'));
  $('#copyUri').addEventListener('click', () => TV.copy(dataUri(), 'Data-URI'));
  $('#dlPng').addEventListener('click', async () => {
    if (!model) return;
    const { w, h } = intrinsic(model.root);
    const size = +$('#pngSize').value;
    const k = size / Math.max(w, h);
    const clone = model.root.cloneNode(true);
    clone.setAttribute('width', Math.round(w * k));
    clone.setAttribute('height', Math.round(h * k));
    if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', `0 0 ${w} ${h}`);
    // für das Bild ebenfalls bereinigt
    const clean = DOMPurify.sanitize(new XMLSerializer().serializeToString(clone), { USE_PROFILES: { svg: true, svgFilters: true } });
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(clean.includes('xmlns=') ? clean : clean.replace('<svg', `<svg xmlns="${NS}"`));
    await img.decode();
    const c = document.createElement('canvas');
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    c.toBlob((b) => TV.download(`image-${c.width}x${c.height}.png`, b), 'image/png');
  });
  // #endregion

  // #region Start
  TV.init({
    glyph: '<>',
    strings: STRINGS,
    onLang: () => {
      if (!model) return;
      $('#sample').options[0].textContent = t('samples');
      render();
    },
  });
  $$('#bgSeg button')[0].setAttribute('aria-selected', 'true');
  $$('#zoomSeg button')[0].setAttribute('aria-selected', 'true');
  let start = SAMPLES.Badge;
  try {
    // Übergabe aus dem Icon Builder („Im SVG Studio öffnen“) oder letzter Stand
    const handoff = localStorage.getItem('tv-svg-handoff');
    if (handoff) {
      start = handoff;
      localStorage.removeItem('tv-svg-handoff');
    } else start = localStorage.getItem(STORE) || start;
  } catch (e) {}
  code.value = start;
  render();
  window.SvgStudio = { parse, minify, pretty, replaceColor: (a, b) => (replaceColor(a, b), commitModel()), select, get code() { return code.value; } };
  // #endregion
})();
