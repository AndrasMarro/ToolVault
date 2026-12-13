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
      explainPath: '📐 Pfad erklären',
      pl_title: 'Pfad verstehen · <path d="…">',
      pl_print: '🖨 Raster drucken',
      pl_lead: 'Ein Pfad ist eine Liste von Stift-Befehlen. <b>Großbuchstaben</b> = absolute Koordinaten (vom Ursprung oben links), <b>Kleinbuchstaben</b> = relativ zum aktuellen Punkt. Achtung: Die <b>y-Achse zeigt nach unten</b>.',
      pl_showAbs: 'Alles als absolute Befehle anzeigen',
      pl_err: 'Den Pfad konnte ich nicht lesen – er muss mit M oder m beginnen.',
      pl_cmd: 'Befehl',
      pl_meaning: 'Bedeutung',
      pl_absCol: 'Absolut',
      pl_from: 'von',
      pl_to: 'nach',
      pl_intro: (n) => `Der Pfad hat <b>${n} ${n === 1 ? 'Befehl' : 'Befehle'}</b>. Der Stift beginnt bei (0|0). Mit ▶ geht es Befehl für Befehl – genau so zeichnest du ihn auch auf Papier.`,
      pl_done: 'Fertig – so sieht der ganze Pfad aus.',
      M: (rel, p, q) => rel ? `<b>m</b> = Stift <b>relativ</b> versetzen, ohne zu zeichnen: von ${p} aus ${q.dxT} und ${q.dyT} → ${q.to}.` : `<b>M</b> = Stift anheben und an den Punkt ${q.to} setzen (Move to). Hier beginnt ein neuer Teilpfad.`,
      L: (rel, p, q) => rel ? `<b>l</b> = Linie <b>relativ</b>: von ${p} aus ${q.dxT} und ${q.dyT} → ${q.to}.` : `<b>L</b> = gerade Linie von ${p} zum Punkt ${q.to} (Line to).`,
      H: (rel, p, q) => rel ? `<b>h</b> = waagrechte Linie <b>relativ</b>: ${q.dxT} → ${q.to}. y bleibt gleich.` : `<b>H</b> = waagrechte Linie bis x = ${q.x} → ${q.to}. y bleibt gleich.`,
      V: (rel, p, q) => rel ? `<b>v</b> = senkrechte Linie <b>relativ</b>: ${q.dyT} → ${q.to}.` : `<b>V</b> = senkrechte Linie bis y = ${q.y} → ${q.to}. x bleibt gleich.`,
      Z: (rel, p, q) => `<b>${rel ? 'z' : 'Z'}</b> = Pfad schließen: gerade Linie von ${p} zurück zum Startpunkt ${q.to}. (z und Z bedeuten dasselbe.)`,
      C: (rel, p, q) => `<b>${rel ? 'c' : 'C'}</b> = kubische Bézierkurve von ${p} nach ${q.to}. Die zwei Kontrollpunkte ${q.c1} und ${q.c2} ziehen die Kurve wie Magnete an${rel ? ' (alle Werte relativ zum Startpunkt)' : ''}.`,
      S: (rel, p, q) => `<b>${rel ? 's' : 'S'}</b> = glatte Fortsetzung einer Kurve nach ${q.to}: Der erste Kontrollpunkt ${q.c1} wird vom vorherigen gespiegelt, der zweite ist ${q.c2}.`,
      Q: (rel, p, q) => `<b>${rel ? 'q' : 'Q'}</b> = quadratische Bézierkurve von ${p} nach ${q.to} mit einem Kontrollpunkt ${q.c1}${rel ? ' (relativ)' : ''}.`,
      T: (rel, p, q) => `<b>${rel ? 't' : 'T'}</b> = glatte quadratische Fortsetzung nach ${q.to}; der Kontrollpunkt ${q.c1} wird gespiegelt.`,
      A: (rel, p, q) => `<b>${rel ? 'a' : 'A'}</b> = Bogen (Ellipsenstück) von ${p} nach ${q.to} mit Radien ${q.rx} und ${q.ry}${q.rot ? `, um ${q.rot}° gedreht` : ''}; ${q.large ? 'großer' : 'kleiner'} Bogen, ${q.sweep ? 'im' : 'gegen den'} Uhrzeigersinn.`,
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
      explainPath: '📐 Explain path',
      pl_title: 'Understand a path · <path d="…">',
      pl_print: '🖨 Print grid',
      pl_lead: 'A path is a list of pen commands. <b>Upper case</b> = absolute coordinates (from the origin top left), <b>lower case</b> = relative to the current point. Careful: the <b>y axis points down</b>.',
      pl_showAbs: 'Show everything as absolute commands',
      pl_err: 'I could not read the path – it has to start with M or m.',
      pl_cmd: 'Command',
      pl_meaning: 'Meaning',
      pl_absCol: 'Absolute',
      pl_from: 'from',
      pl_to: 'to',
      pl_intro: (n) => `The path has <b>${n} ${n === 1 ? 'command' : 'commands'}</b>. The pen starts at (0|0). Use ▶ to go command by command – exactly how you would draw it on paper.`,
      pl_done: 'Done – this is the whole path.',
      M: (rel, p, q) => rel ? `<b>m</b> = move the pen <b>relatively</b> without drawing: from ${p}, ${q.dxT} and ${q.dyT} → ${q.to}.` : `<b>M</b> = lift the pen and put it at ${q.to} (move to). A new subpath starts here.`,
      L: (rel, p, q) => rel ? `<b>l</b> = line <b>relative</b>: from ${p}, ${q.dxT} and ${q.dyT} → ${q.to}.` : `<b>L</b> = straight line from ${p} to ${q.to} (line to).`,
      H: (rel, p, q) => rel ? `<b>h</b> = horizontal line <b>relative</b>: ${q.dxT} → ${q.to}. y stays the same.` : `<b>H</b> = horizontal line to x = ${q.x} → ${q.to}. y stays the same.`,
      V: (rel, p, q) => rel ? `<b>v</b> = vertical line <b>relative</b>: ${q.dyT} → ${q.to}.` : `<b>V</b> = vertical line to y = ${q.y} → ${q.to}. x stays the same.`,
      Z: (rel, p, q) => `<b>${rel ? 'z' : 'Z'}</b> = close the path: straight line from ${p} back to the start ${q.to}. (z and Z mean the same.)`,
      C: (rel, p, q) => `<b>${rel ? 'c' : 'C'}</b> = cubic Bézier curve from ${p} to ${q.to}. The two control points ${q.c1} and ${q.c2} pull the curve like magnets${rel ? ' (all values relative to the start point)' : ''}.`,
      S: (rel, p, q) => `<b>${rel ? 's' : 'S'}</b> = smooth continuation of a curve to ${q.to}: the first control point ${q.c1} is the mirror of the previous one, the second is ${q.c2}.`,
      Q: (rel, p, q) => `<b>${rel ? 'q' : 'Q'}</b> = quadratic Bézier curve from ${p} to ${q.to} with one control point ${q.c1}${rel ? ' (relative)' : ''}.`,
      T: (rel, p, q) => `<b>${rel ? 't' : 'T'}</b> = smooth quadratic continuation to ${q.to}; the control point ${q.c1} is mirrored.`,
      A: (rel, p, q) => `<b>${rel ? 'a' : 'A'}</b> = arc (piece of an ellipse) from ${p} to ${q.to} with radii ${q.rx} and ${q.ry}${q.rot ? `, rotated ${q.rot}°` : ''}; ${q.large ? 'large' : 'small'} arc, ${q.sweep ? 'clockwise' : 'counter-clockwise'}.`,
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
      <div class="row acts"><button class="btn sm" id="selParent" ${el === model.root ? 'disabled' : ''}>${esc(t('parent'))}</button><button class="btn sm" id="dupEl" ${el === model.root ? 'disabled' : ''}>${esc(t('dup'))}</button><button class="btn sm" id="delEl" ${el === model.root ? 'disabled' : ''}>${esc(t('del'))}</button>${el.localName === 'path' ? `<button class="btn sm" id="explainSel">${esc(t('explainPath'))}</button>` : ''}<span class="spacer"></span><span class="mono muted small">${esc(bb)}</span></div>`;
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
    if (e.target.id === 'explainSel') {
      loadPath(el.getAttribute('d') || '');
      return $('#pathLearn').scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  // #region Pfad verstehen: d-Attribut Befehl für Befehl
  const ARGN = { M: 2, L: 2, H: 1, V: 1, Z: 0, C: 6, S: 4, Q: 4, T: 2, A: 7 };
  const r2 = (v) => Math.round(v * 100) / 100;
  const pt = (x, y) => `(${r2(x)}|${r2(y)})`;
  /** d → Liste von Segmenten mit absoluten Koordinaten */
  function parsePath(d) {
    const toks = d.match(/[MmLlHhVvZzCcSsQqTtAa]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
    if (!toks.length || !/^[Mm]$/.test(toks[0])) return null;
    const segs = [];
    let i = 0;
    let cmd = null;
    let x = 0;
    let y = 0;
    let sx = 0;
    let sy = 0;
    let lastC = null; // letzter Kontrollpunkt für S/T
    let lastType = '';
    while (i < toks.length) {
      if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
      else if (!cmd) return null;
      const U = cmd.toUpperCase();
      const rel = cmd !== U;
      const n = ARGN[U];
      const a = toks.slice(i, i + n).map(Number);
      if (a.length < n || a.some(Number.isNaN)) break;
      i += n;
      const from = [x, y];
      const ox = rel ? x : 0;
      const oy = rel ? y : 0;
      const q = {};
      let abs = '';
      let draw = '';
      if (U === 'M') {
        x = ox + a[0];
        y = oy + a[1];
        sx = x;
        sy = y;
        Object.assign(q, { dx: r2(a[0]), dy: r2(a[1]) });
        abs = `M ${r2(x)} ${r2(y)}`;
      } else if (U === 'L' || U === 'T') {
        if (U === 'T') {
          const c = lastType === 'Q' || lastType === 'T' ? [2 * x - lastC[0], 2 * y - lastC[1]] : [x, y];
          q.c1 = pt(...c);
          lastC = c;
        }
        x = ox + a[0];
        y = oy + a[1];
        Object.assign(q, { dx: r2(a[0]), dy: r2(a[1]) });
        abs = `${U} ${r2(x)} ${r2(y)}`;
      } else if (U === 'H') {
        x = ox + a[0];
        Object.assign(q, { dx: r2(a[0]), x: r2(x) });
        abs = `H ${r2(x)}`;
      } else if (U === 'V') {
        y = oy + a[0];
        Object.assign(q, { dy: r2(a[0]), y: r2(y) });
        abs = `V ${r2(y)}`;
      } else if (U === 'Z') {
        x = sx;
        y = sy;
        abs = 'Z';
      } else if (U === 'C') {
        const c1 = [ox + a[0], oy + a[1]];
        const c2 = [ox + a[2], oy + a[3]];
        x = ox + a[4];
        y = oy + a[5];
        Object.assign(q, { c1: pt(...c1), c2: pt(...c2), cps: [c1, c2] });
        lastC = c2;
        abs = `C ${r2(c1[0])} ${r2(c1[1])}, ${r2(c2[0])} ${r2(c2[1])}, ${r2(x)} ${r2(y)}`;
      } else if (U === 'S') {
        const c1 = lastType === 'C' || lastType === 'S' ? [2 * x - lastC[0], 2 * y - lastC[1]] : [x, y];
        const c2 = [ox + a[0], oy + a[1]];
        x = ox + a[2];
        y = oy + a[3];
        Object.assign(q, { c1: pt(...c1), c2: pt(...c2), cps: [c1, c2] });
        lastC = c2;
        abs = `C ${r2(c1[0])} ${r2(c1[1])}, ${r2(c2[0])} ${r2(c2[1])}, ${r2(x)} ${r2(y)}`;
      } else if (U === 'Q') {
        const c1 = [ox + a[0], oy + a[1]];
        x = ox + a[2];
        y = oy + a[3];
        Object.assign(q, { c1: pt(...c1), cps: [c1] });
        lastC = c1;
        abs = `Q ${r2(c1[0])} ${r2(c1[1])}, ${r2(x)} ${r2(y)}`;
      } else if (U === 'A') {
        x = ox + a[5];
        y = oy + a[6];
        Object.assign(q, { rx: r2(a[0]), ry: r2(a[1]), rot: r2(a[2]), large: !!a[3], sweep: !!a[4] });
        abs = `A ${r2(a[0])} ${r2(a[1])} ${r2(a[2])} ${a[3] ? 1 : 0} ${a[4] ? 1 : 0} ${r2(x)} ${r2(y)}`;
      }
      if (U === 'T' && q.c1) abs = `Q ${q.c1.replace(/[()]/g, '').replace('|', ' ')}, ${r2(x)} ${r2(y)}`;
      q.to = pt(x, y);
      draw = abs;
      segs.push({ cmd, U, rel, args: a, from, to: [x, y], q, abs, draw, orig: cmd + (a.length ? ' ' + a.map(r2).join(' ') : '') });
      lastType = U;
      // nach M folgende Zahlenpaare sind implizite Linien
      if (U === 'M') cmd = rel ? 'l' : 'L';
      if (U === 'Z') cmd = null;
    }
    return segs.length ? segs : null;
  }
  // „Karopapier“: Raster mit beschrifteten Achsen, bisher gezeichnete Segmente, aktuelles hervorgehoben
  function paperSvg(segs, upto) {
    const pts = [[0, 0]];
    segs.forEach((g) => {
      pts.push(g.to);
      (g.q.cps || []).forEach((c) => pts.push(c));
    });
    let x0 = Math.min(...pts.map((p) => p[0]));
    let y0 = Math.min(...pts.map((p) => p[1]));
    let x1 = Math.max(...pts.map((p) => p[0]));
    let y1 = Math.max(...pts.map((p) => p[1]));
    const range = Math.max(x1 - x0, y1 - y0, 1);
    const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((s) => range / s <= 16) || 1000;
    x0 = Math.floor(x0 / step) * step - step;
    y0 = Math.floor(y0 / step) * step - step;
    x1 = Math.ceil(x1 / step) * step + step;
    y1 = Math.ceil(y1 / step) * step + step;
    const W = x1 - x0;
    const H = y1 - y0;
    const fs = Math.max(W, H) / 42;
    let g = '';
    for (let x = x0; x <= x1; x += step) g += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" class="${x === 0 ? 'axis' : 'grid'}"/>`;
    for (let y = y0; y <= y1; y += step) g += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" class="${y === 0 ? 'axis' : 'grid'}"/>`;
    for (let x = x0 + step; x < x1; x += step) g += `<text x="${x}" y="${y0 + fs * 1.2}" class="tick" font-size="${fs}">${r2(x)}</text>`;
    for (let y = y0 + step; y < y1; y += step) g += `<text x="${x0 + fs * 0.4}" y="${y + fs * 0.35}" class="tick l" font-size="${fs}">${r2(y)}</text>`;
    // gezeichnete Segmente
    let d = '';
    segs.slice(0, upto).forEach((s) => (d += s.draw + ' '));
    const cur = segs[upto - 1];
    let hl = '';
    if (cur && cur.U !== 'M') hl = `<path d="M ${cur.from[0]} ${cur.from[1]} ${cur.draw === 'Z' ? `L ${cur.to[0]} ${cur.to[1]}` : cur.draw}" class="cur"/>`;
    if (cur && cur.U === 'M') hl = `<line x1="${cur.from[0]}" y1="${cur.from[1]}" x2="${cur.to[0]}" y2="${cur.to[1]}" class="jump"/>`;
    const cps = cur && cur.q.cps ? cur.q.cps.map((c, i) => `<line x1="${i === 0 ? cur.from[0] : cur.to[0]}" y1="${i === 0 ? cur.from[1] : cur.to[1]}" x2="${c[0]}" y2="${c[1]}" class="cpl"/><circle cx="${c[0]}" cy="${c[1]}" r="${fs * 0.3}" class="cp"/>`).join('') : '';
    // Punkte mit Koordinaten
    const dots = segs
      .slice(0, upto)
      .filter((s) => s.U !== 'Z')
      .map((s, i, arr) => `<circle cx="${s.to[0]}" cy="${s.to[1]}" r="${fs * 0.28}" class="pt ${s === cur ? 'now' : ''}"/>${s === cur || arr.length < 12 ? `<text x="${s.to[0] + fs * 0.5}" y="${s.to[1] - fs * 0.5}" class="ptl" font-size="${fs * 0.9}">${r2(s.to[0])}|${r2(s.to[1])}</text>` : ''}`)
      .join('');
    const pen = cur ? `<circle cx="${cur.to[0]}" cy="${cur.to[1]}" r="${fs * 0.55}" class="pen"/>` : `<circle cx="0" cy="0" r="${fs * 0.55}" class="pen"/>`;
    return `<svg viewBox="${x0} ${y0} ${W} ${H}" class="paper" preserveAspectRatio="xMidYMid meet"><g>${g}</g><path d="${d}" class="done"/>${hl}${cps}${dots}${pen}<text x="${x1 - fs * 0.4}" y="${y0 + fs * 2.6}" class="tick r" font-size="${fs}">x →</text><text x="${x0 + fs * 0.4}" y="${y1 - fs * 0.6}" class="tick l" font-size="${fs}">y ↓</text></svg>`;
  }
  const PL = { segs: [], idx: 0, timer: null };
  function loadPath(d) {
    $('#plD').value = d;
    PL.idx = 0;
    renderPath();
  }
  function renderPath() {
    const segs = parsePath($('#plD').value);
    $('#plErr').textContent = segs ? '' : t('pl_err');
    if (!segs) return;
    PL.segs = segs;
    PL.idx = Math.min(PL.idx, segs.length);
    const L = STRINGS[TV.lang] || STRINGS.en;
    const absMode = $('#plAbs').checked;
    $('#plPaper').innerHTML = paperSvg(segs, PL.idx);
    const cur = segs[PL.idx - 1];
    if (cur) {
      // Richtungen in Worten: negativ = links/oben
      const de = TV.lang === 'de';
      const dx = cur.q.dx ?? 0;
      const dy = cur.q.dy ?? 0;
      cur.q.dxT = dx === 0 ? (de ? '0 waagrecht' : '0 horizontally') : `${Math.abs(dx)} ${de ? (dx > 0 ? 'nach rechts' : 'nach links') : dx > 0 ? 'to the right' : 'to the left'}`;
      cur.q.dyT = dy === 0 ? (de ? '0 senkrecht' : '0 vertically') : `${Math.abs(dy)} ${de ? (dy > 0 ? 'nach unten' : 'nach oben') : dy > 0 ? 'down' : 'up'}`;
    }
    $('#plExplain').innerHTML = !cur ? L.pl_intro(segs.length) : L[cur.U](cur.rel, pt(...cur.from), cur.q) + (PL.idx === segs.length ? ' ' + L.pl_done : '');
    $('#plStep').textContent = `${PL.idx} / ${segs.length}`;
    $('#plTable').innerHTML =
      `<thead><tr><th>#</th><th>${L.pl_cmd}</th><th>${L.pl_absCol}</th><th>${L.pl_from} → ${L.pl_to}</th></tr></thead><tbody>` +
      segs
        .map(
          (g, i) =>
            `<tr class="${i === PL.idx - 1 ? 'on' : i < PL.idx ? 'done' : ''}" data-seg="${i + 1}"><td>${i + 1}</td><td class="mono">${esc(absMode ? g.abs : g.orig)} <span class="tag">${g.rel ? 'rel' : 'abs'}</span></td><td class="mono">${esc(g.abs)}</td><td class="mono">${pt(...g.from)} → ${pt(...g.to)}</td></tr>`,
        )
        .join('') +
      '</tbody>';
    $('#plPrev').disabled = $('#plFirst').disabled = PL.idx === 0;
    $('#plNext').disabled = $('#plLast').disabled = PL.idx === segs.length;
    $('#plPlay').textContent = PL.timer ? (TV.lang === 'de' ? '⏸ Pause' : '⏸ Pause') : PL.idx === segs.length ? (TV.lang === 'de' ? '↺ Nochmal' : '↺ Replay') : TV.lang === 'de' ? '▶ Zeichnen' : '▶ Draw';
  }
  const plGo = (i) => {
    PL.idx = Math.max(0, Math.min(PL.segs.length, i));
    renderPath();
  };
  const plStop = () => {
    clearInterval(PL.timer);
    PL.timer = null;
    renderPath();
  };
  $('#plD').addEventListener('input', () => {
    PL.idx = 0;
    renderPath();
  });
  $('#plAbs').addEventListener('change', renderPath);
  $('#plFirst').addEventListener('click', () => (plStop(), plGo(0)));
  $('#plPrev').addEventListener('click', () => (plStop(), plGo(PL.idx - 1)));
  $('#plNext').addEventListener('click', () => (plStop(), plGo(PL.idx + 1)));
  $('#plLast').addEventListener('click', () => (plStop(), plGo(PL.segs.length)));
  $('#plPlay').addEventListener('click', () => {
    if (PL.timer) return plStop();
    if (PL.idx >= PL.segs.length) PL.idx = 0;
    PL.timer = setInterval(() => (PL.idx >= PL.segs.length ? plStop() : plGo(PL.idx + 1)), 1300);
    renderPath();
  });
  $('#plTable').addEventListener('click', (e) => {
    const tr = e.target.closest('[data-seg]');
    if (tr) (plStop(), plGo(+tr.dataset.seg));
  });
  const PATH_EX = {
    'Dreieck (abs)': 'M 10 10 L 90 10 L 50 80 Z',
    'Dreieck (rel)': 'm 10 10 l 80 0 l -40 70 z',
    'Haus H/V': 'M 20 90 V 50 L 50 20 L 80 50 V 90 Z M 42 90 v -22 h 16 v 22',
    'Kurven Q/C': 'M 10 80 Q 50 10 90 80 M 10 50 C 30 0, 70 100, 90 50',
    'Bogen A': 'M 20 60 A 30 30 0 0 1 80 60',
  };
  $('#plEx').innerHTML = Object.keys(PATH_EX)
    .map((k) => `<button type="button" class="btn sm" data-pex="${esc(k)}">${esc(k)}</button>`)
    .join('');
  $('#plEx').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pex]');
    if (b) (plStop(), loadPath(PATH_EX[b.dataset.pex]));
  });
  $('#plPrint').addEventListener('click', () => {
    document.body.classList.add('print-path');
    const off = () => (document.body.classList.remove('print-path'), removeEventListener('afterprint', off));
    addEventListener('afterprint', off);
    print();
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
      renderPath();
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
  loadPath('M 10 10 L 90 10 L 50 80 Z');
  window.SvgStudio = { parsePath, parse, minify, pretty, replaceColor: (a, b) => (replaceColor(a, b), commitModel()), select, get code() { return code.value; } };
  // #endregion
})();
