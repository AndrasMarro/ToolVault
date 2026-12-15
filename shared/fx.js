/* ToolVault FX · lebendiger Hintergrund, Animations-Schalter und Tool-Icons.
   Läuft auf dem Hub und auf allen Tool-Seiten (zusammen mit fx.css).
   Ohne diese beiden Dateien sieht alles wieder aus wie vorher.
   Icons: Lucide (ISC), siehe shared/vendor/README.md. */
(function () {
  'use strict';
  const ICONS = {
    "qr": "<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/><path d=\"M21 16h-3a2 2 0 0 0-2 2v3\"/><path d=\"M21 21v.01\"/><path d=\"M12 7v3a2 2 0 0 1-2 2H7\"/><path d=\"M3 12h.01\"/><path d=\"M12 3h.01\"/><path d=\"M12 16v.01\"/><path d=\"M16 12h1\"/><path d=\"M21 12v.01\"/><path d=\"M12 21v-1\"/>",
    "unit-converter": "<path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\"/><path d=\"m14.5 12.5 2-2\"/><path d=\"m11.5 9.5 2-2\"/><path d=\"m8.5 6.5 2-2\"/><path d=\"m17.5 15.5 2-2\"/>",
    "fileflip": "<path d=\"M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/><path d=\"M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z\"/><path d=\"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1\"/>",
    "video": "<path d=\"m12.296 3.464 3.02 3.956\"/><path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\"/><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"m6.18 5.276 3.1 3.899\"/>",
    "icon": "<path d=\"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"3.5\"/>",
    "color": "<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>",
    "vision": "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
    "json": "<path d=\"M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1\"/><path d=\"M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1\"/>",
    "password": "<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\"/><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>",
    "encode": "<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\"/><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\"/><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\"/><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\"/>",
    "bits": "<rect x=\"14\" y=\"14\" width=\"4\" height=\"6\" rx=\"2\"/><rect x=\"6\" y=\"4\" width=\"4\" height=\"6\" rx=\"2\"/><path d=\"M6 20h4\"/><path d=\"M14 10h4\"/><path d=\"M6 14h2v6\"/><path d=\"M14 4h2v6\"/>",
    "svg": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 12.5 8 15l2 2.5\"/><path d=\"m14 12.5 2 2.5-2 2.5\"/>",
    "data": "<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5V19A9 3 0 0 0 21 19V5\"/><path d=\"M3 12A9 3 0 0 0 21 12\"/>",
    "elab": "<path d=\"M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z\"/>",
    "audio": "<path d=\"M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2\"/>",
    "net": "<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/>",
    "logic": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M11 9h4a2 2 0 0 0 2-2V3\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"M7 21v-4a2 2 0 0 1 2-2h4\"/><circle cx=\"15\" cy=\"15\" r=\"2\"/>",
    "algo": "<path d=\"M5 21v-6\"/><path d=\"M12 21V3\"/><path d=\"M19 21V9\"/>",
    "sys": "<path d=\"m7 11 2-2-2-2\"/><path d=\"M11 13h4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>",
    "quant": "<circle cx=\"12\" cy=\"12\" r=\"1\"/><path d=\"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z\"/><path d=\"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z\"/>",
    "text": "<path d=\"M12 4v16\"/><path d=\"M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2\"/><path d=\"M9 20h6\"/>",
    "regex": "<path d=\"M17 3v10\"/><path d=\"m12.67 5.5 8.66 5\"/><path d=\"m12.67 10.5 8.66-5\"/><path d=\"M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2z\"/>",
    "time": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>",
    "md": "<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>",
    "diff": "<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M13 6h3a2 2 0 0 1 2 2v7\"/><path d=\"M11 18H8a2 2 0 0 1-2-2V9\"/>",
    "generator": "<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\"/><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\"/><path d=\"M6 18h.01\"/><path d=\"M10 14h.01\"/><path d=\"M15 6h.01\"/><path d=\"M18 9h.01\"/>",
    "_play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>",
    "_pause": "<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>",
    "_off": "<path d=\"m2 2 20 20\"/><path d=\"M8.35 2.69A10 10 0 0 1 21.3 15.65\"/><path d=\"M19.08 19.08A10 10 0 1 1 4.92 4.92\"/>",
    "_sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>",
  };
  const root = document.documentElement;
  const KEY = 'tv-motion';
  const MODES = ['on', 'still', 'off'];
  const NEXT = { on: 'still', still: 'off', off: 'on' };
  const GLYPH = { on: '_sparkles', still: '_pause', off: '_off' };
  const LABEL = {
    de: {
      on: 'Hintergrund animiert · klicken zum Anhalten',
      still: 'Hintergrund angehalten · klicken zum Ausblenden',
      off: 'Hintergrund aus · klicken zum Animieren',
    },
    en: {
      on: 'Background animated · click to freeze',
      still: 'Background frozen · click to hide',
      off: 'Background off · click to animate',
    },
  };

  // Früh setzen, damit nichts aufblitzt
  let mode = null;
  try {
    mode = localStorage.getItem(KEY);
  } catch (e) {}
  // Standard: animiert – auf Handys/Touch-Geräten angehalten (Akku + Performance).
  // Eine eigene Wahl über den Schalter oben gilt immer.
  if (!MODES.includes(mode)) mode = matchMedia('(max-width: 760px), (pointer: coarse)').matches ? 'still' : 'on';
  root.dataset.motion = mode;

  const svg = (inner, cls = '') =>
    '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';

  let btn = null;
  function paint() {
    if (!btn) return;
    const text = LABEL[root.lang === 'de' ? 'de' : 'en'][mode];
    btn.innerHTML = svg(ICONS[GLYPH[mode]]);
    btn.title = text;
    btn.setAttribute('aria-label', text);
    btn.dataset.mode = mode;
  }
  function setMode(m) {
    mode = m;
    root.dataset.motion = m;
    try {
      localStorage.setItem(KEY, m);
    } catch (e) {}
    paint();
    frame();
  }

  // #region Hintergrund-Szene: Scroll-Parallax + Maus-Licht, alles in einem rAF
  let scene = null;
  let queued = false;
  const spot = { x: innerWidth / 2, y: innerHeight * 0.3, tx: innerWidth / 2, ty: innerHeight * 0.3, on: false };
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  function buildScene() {
    const bg = document.createElement('div');
    bg.className = 'tv-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML =
      '<div class="tv-layer tv-warm"><i></i><i></i></div>' +
      '<div class="tv-layer tv-cool"><i></i><i></i></div>' +
      '<div class="tv-halo"><span></span></div>' +
      '<div class="tv-grid"><b></b></div>' +
      '<div class="tv-spot"></div>';
    const bar = document.createElement('div');
    bar.className = 'tv-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bg, bar);
    const $ = (s) => bg.querySelector(s);
    scene = { warm: $('.tv-warm'), cool: $('.tv-cool'), halo: $('.tv-halo'), grid: $('.tv-grid b'), spot: $('.tv-spot'), bar };
    addEventListener('scroll', frame, { passive: true });
    addEventListener('resize', frame, { passive: true });
    if (finePointer) {
      addEventListener(
        'pointermove',
        (e) => {
          spot.tx = e.clientX;
          spot.ty = e.clientY;
          if (!spot.on) {
            spot.on = true;
            scene.spot.classList.add('on');
          }
          frame();
        },
        { passive: true },
      );
      document.documentElement.addEventListener('pointerleave', () => {
        spot.on = false;
        scene.spot.classList.remove('on');
      });
    }
    frame();
  }
  function frame() {
    if (scene && !queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  }
  function render() {
    queued = false;
    const y = scrollY;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const p = max > 0 ? Math.min(1, y / max) : 0;
    scene.bar.style.opacity = max > 80 && mode !== 'off' ? 1 : 0;
    scene.bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    // Parallax nur im Modus „animiert“ – sonst ruhige Grundstellung
    const k = mode === 'on' ? 1 : 0;
    scene.warm.style.transform = 'translate3d(0,' + (-y * 0.06 * k).toFixed(1) + 'px,0)';
    scene.warm.style.opacity = (1 - p * 0.7 * k).toFixed(3);
    scene.cool.style.transform = 'translate3d(0,' + (-y * 0.16 * k).toFixed(1) + 'px,0)';
    scene.cool.style.opacity = (0.35 + p * 0.65 * k).toFixed(3);
    scene.halo.style.transform =
      'translate3d(0,' + (-y * 0.22 * k).toFixed(1) + 'px,0) rotate(' + (p * 160 * k).toFixed(2) + 'deg) scale(' + (1 + p * 0.3 * k).toFixed(3) + ')';
    scene.grid.style.transform = 'translate3d(0,' + (-((y * 0.35 * k) % 26)).toFixed(1) + 'px,0)';
    // Licht folgt der Maus mit Federung (lerp), läuft aus, sobald es angekommen ist
    if (k && spot.on) {
      spot.x += (spot.tx - spot.x) * 0.12;
      spot.y += (spot.ty - spot.y) * 0.12;
      scene.spot.style.transform = 'translate3d(' + spot.x.toFixed(1) + 'px,' + spot.y.toFixed(1) + 'px,0)';
      if (Math.abs(spot.tx - spot.x) + Math.abs(spot.ty - spot.y) > 0.6) frame();
    }
  }
  // #endregion

  // #region Verwandte Tools: kleine Linkzeile unter der Überschrift
  const RELATED = {
    bits: ['data', 'logic', 'net', 'encode', 'color'],
    data: ['bits', 'audio', 'unit-converter', 'svg'],
    elab: ['audio', 'logic', 'unit-converter', 'bits'],
    audio: ['elab', 'data', 'unit-converter'],
    net: ['bits', 'sys', 'data'],
    logic: ['bits', 'elab', 'algo', 'quant'],
    algo: ['bits', 'logic', 'data'],
    sys: ['net', 'time', 'regex'],
    quant: ['bits', 'logic', 'audio'],
    encode: ['bits'],
    color: ['bits', 'svg'],
    'unit-converter': ['bits', 'data', 'elab'],
    svg: ['icon', 'color', 'data'],
    icon: ['svg'],
  };
  const TOOL = {
    bits: { de: 'Bit Lab – Zahlensysteme & Logik', en: 'Bit Lab – number bases & logic', url: '../bits/bits.html' },
    encode: { de: 'Encode & Hash (Hex, Binär, Base64)', en: 'Encode & Hash (hex, binary, Base64)', url: '../encode/encode.html' },
    color: { de: 'Farb-Konverter (Hex-Farben)', en: 'Color Converter (hex colours)', url: '../color/color.html' },
    data: { de: 'Data Lab (Parität, Hamming, CRC, Huffman, Speicher)', en: 'Data Lab (parity, Hamming, CRC, Huffman, storage)', url: '../data/data.html' },
    elab: { de: 'E-Lab (Ohm, Widerstände, RC)', en: 'E-Lab (Ohm, resistors, RC)', url: '../elab/elab.html' },
    audio: { de: 'Audio Lab (dB, Noten, Digital-Audio)', en: 'Audio Lab (dB, notes, digital audio)', url: '../audio/audio.html' },
    net: { de: 'Net Lab (Subnetz, IPv6, Ports)', en: 'Net Lab (subnets, IPv6, ports)', url: '../net/net.html' },
    logic: { de: 'Logic Lab (Wahrheitstabelle, KV-Diagramm)', en: 'Logic Lab (truth table, K-map)', url: '../logic/logic.html' },
    algo: { de: 'Algo Lab (Sortieren, Suchen, Big-O)', en: 'Algo Lab (sorting, searching, Big O)', url: '../algo/algo.html' },
    sys: { de: 'Sys Lab (chmod, Cron, HTTP)', en: 'Sys Lab (chmod, cron, HTTP)', url: '../sys/sys.html' },
    quant: { de: 'Quanten Lab (Qubits, Photonen)', en: 'Quantum Lab (qubits, photons)', url: '../quant/quant.html' },
    time: { de: 'Zeit-Tools (Zeitstempel, Zeitzonen)', en: 'Time tools (timestamps, time zones)', url: '../time/time.html' },
    regex: { de: 'Regex-Tester', en: 'Regex tester', url: '../regex/regex.html' },
    svg: { de: 'SVG Studio (SVG bearbeiten)', en: 'SVG Studio (edit SVGs)', url: '../svg/svg.html' },
    icon: { de: 'Icon Builder (Icons bauen)', en: 'Icon Builder (build icons)', url: '../icon/icon.html' },
    'unit-converter': { de: 'Einheiten-Rechner (Bit & Byte)', en: 'Unit Converter (bits & bytes)', url: '../unit-converter/unit-converter.html' },
  };
  let related = null;
  function paintRelated() {
    if (!related) return;
    const de = root.lang === 'de';
    related.innerHTML =
      '<span>' + (de ? 'Verwandt' : 'Related') + '</span>' +
      related.dataset.keys
        .split(',')
        .map((k) => '<a href="' + TOOL[k].url + '">' + svg(ICONS[k] || '') + (de ? TOOL[k].de : TOOL[k].en) + '</a>')
        .join('');
  }
  // #endregion

  // #region Quellen: Primärquellen (Normen, RFCs, Originalartikel) + Übersichtsartikel
  // Eintrag: [Titel, URL] oder [Titel, [deURL, enURL]]; Titel als String oder { de, en }
  const W = (d, e) => ['https://de.wikipedia.org/wiki/' + d, 'https://en.wikipedia.org/wiki/' + (e || d)];
  const RFC = (n, t) => ['RFC ' + n + ' – ' + t, 'https://www.rfc-editor.org/rfc/rfc' + n];
  const DOI = (t, d) => [t, 'https://doi.org/' + d];
  const SI_UNITS = ['BIPM – Das Internationale Einheitensystem (SI-Broschüre)', 'https://www.bipm.org/en/publications/si-brochure'];
  const BINPREF = ['NIST – Binärpräfixe (KiB, MiB …, IEC 80000-13)', 'https://physics.nist.gov/cuu/Units/binary.html'];
  const SOURCES = {
    quant: [
      ['NIST – CODATA-Naturkonstanten (h, c, e, mₑ, Rydberg)', 'https://physics.nist.gov/cuu/Constants/'],
      ['NIST Atomic Spectra Database (Wasserstoff-Linien)', 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html'],
      DOI('N. Bohr (1913): On the Constitution of Atoms and Molecules. Phil. Mag. 26', '10.1080/14786441308634955'),
      DOI('W. Heisenberg (1927): Über den anschaulichen Inhalt der quantentheoretischen Kinematik und Mechanik. Z. Physik 43', '10.1007/BF01397280'),
      DOI('J. S. Bell (1964): On the Einstein Podolsky Rosen Paradox. Physics 1', '10.1103/PhysicsPhysiqueFizika.1.195'),
      DOI('D. Deutsch (1985): Quantum theory, the Church–Turing principle and the universal quantum computer. Proc. R. Soc. A 400', '10.1098/rspa.1985.0070'),
      DOI('M. Nielsen, I. Chuang: Quantum Computation and Quantum Information. Cambridge University Press, 2010', '10.1017/CBO9780511976667'),
      [{ de: 'Wikipedia: Bloch-Kugel', en: 'Wikipedia: Bloch sphere' }, W('Bloch-Kugel', 'Bloch_sphere')],
      [{ de: 'Wikipedia: Materiewelle', en: 'Wikipedia: Matter wave' }, W('Materiewelle', 'Matter_wave')],
    ],
    bits: [
      ['IEEE 754-2019 – Standard for Floating-Point Arithmetic', 'https://standards.ieee.org/ieee/754/6210/'],
      DOI('D. Goldberg (1991): What Every Computer Scientist Should Know About Floating-Point Arithmetic. ACM Computing Surveys 23', '10.1145/103162.103163'),
      [{ de: 'Wikipedia: Zweierkomplement', en: 'Wikipedia: Two’s complement' }, W('Zweierkomplement', "Two's_complement")],
      [{ de: 'Wikipedia: Stellenwertsystem', en: 'Wikipedia: Positional notation' }, W('Stellenwertsystem', 'Positional_notation')],
      ['Wikipedia: IEEE 754', W('IEEE_754')],
    ],
    data: [
      DOI('R. W. Hamming (1950): Error Detecting and Error Correcting Codes. Bell System Technical Journal 29', '10.1002/j.1538-7305.1950.tb00463.x'),
      DOI('D. A. Huffman (1952): A Method for the Construction of Minimum-Redundancy Codes. Proc. IRE 40', '10.1109/JRPROC.1952.273898'),
      BINPREF,
      RFC(3629, 'UTF-8'),
      ['The Unicode Standard', 'https://www.unicode.org/versions/latest/'],
      [{ de: 'Wikipedia: Zyklische Redundanzprüfung (CRC)', en: 'Wikipedia: Cyclic redundancy check' }, W('Zyklische_Redundanzprüfung', 'Cyclic_redundancy_check')],
      [{ de: 'Wikipedia: Lauflängenkodierung', en: 'Wikipedia: Run-length encoding' }, W('Lauflängenkodierung', 'Run-length_encoding')],
    ],
    elab: [
      SI_UNITS,
      [{ de: 'Wikipedia: Ohmsches Gesetz', en: 'Wikipedia: Ohm’s law' }, W('Ohmsches_Gesetz', "Ohm's_law")],
      [{ de: 'Wikipedia: E-Reihen (IEC 60063)', en: 'Wikipedia: E series of preferred numbers (IEC 60063)' }, W('E-Reihe', 'E_series_of_preferred_numbers')],
      ['Wikipedia: Electronic color code (IEC 60062)', 'https://en.wikipedia.org/wiki/Electronic_color_code'],
      [{ de: 'Wikipedia: Spannungsteiler', en: 'Wikipedia: Voltage divider' }, W('Spannungsteiler', 'Voltage_divider')],
      [{ de: 'Wikipedia: RC-Glied', en: 'Wikipedia: RC circuit' }, W('RC-Glied', 'RC_circuit')],
    ],
    audio: [
      DOI('C. E. Shannon (1949): Communication in the Presence of Noise. Proc. IRE 37', '10.1109/JRPROC.1949.232969'),
      [{ de: 'Wikipedia: Nyquist-Shannon-Abtasttheorem', en: 'Wikipedia: Nyquist–Shannon sampling theorem' }, W('Nyquist-Shannon-Abtasttheorem', 'Nyquist–Shannon_sampling_theorem')],
      [{ de: 'Wikipedia: Dezibel', en: 'Wikipedia: Decibel' }, W('Dezibel', 'Decibel')],
      [{ de: 'Wikipedia: Kammerton a¹ = 440 Hz (ISO 16)', en: 'Wikipedia: A440 pitch standard (ISO 16)' }, W('Kammerton', 'A440_(pitch_standard)')],
      ['Wikipedia: MIDI', W('Musical_Instrument_Digital_Interface')],
    ],
    net: [
      RFC(791, 'Internet Protocol (IPv4)'),
      RFC(950, 'Internet Standard Subnetting Procedure'),
      RFC(4632, 'Classless Inter-domain Routing (CIDR)'),
      RFC(1918, 'Address Allocation for Private Internets'),
      RFC(3021, 'Using 31-Bit Prefixes on IPv4 Point-to-Point Links'),
      RFC(4291, 'IP Version 6 Addressing Architecture'),
      RFC(5952, 'A Recommendation for IPv6 Address Text Representation'),
      ['IANA – Service Name and Transport Protocol Port Number Registry', 'https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml'],
    ],
    logic: [
      DOI('M. Karnaugh (1953): The Map Method for Synthesis of Combinational Logic Circuits. Trans. AIEE 72', '10.1109/TCE.1953.6371932'),
      DOI('W. V. Quine (1952): The Problem of Simplifying Truth Functions. Amer. Math. Monthly 59', '10.2307/2308219'),
      DOI('E. J. McCluskey (1956): Minimization of Boolean Functions. Bell System Technical Journal 35', '10.1002/j.1538-7305.1956.tb03835.x'),
      [{ de: 'Wikipedia: Karnaugh-Veitch-Diagramm', en: 'Wikipedia: Karnaugh map' }, W('Karnaugh-Veitch-Diagramm', 'Karnaugh_map')],
      [{ de: 'Wikipedia: De Morgansche Gesetze', en: 'Wikipedia: De Morgan’s laws' }, W('De_Morgansche_Gesetze', "De_Morgan's_laws")],
    ],
    algo: [
      DOI('C. A. R. Hoare (1962): Quicksort. The Computer Journal 5', '10.1093/comjnl/5.1.10'),
      ['D. E. Knuth: The Art of Computer Programming, Vol. 3 – Sorting and Searching', 'https://www-cs-faculty.stanford.edu/~knuth/taocp.html'],
      [{ de: 'Wikipedia: Sortierverfahren', en: 'Wikipedia: Sorting algorithm' }, W('Sortierverfahren', 'Sorting_algorithm')],
      [{ de: 'Wikipedia: Landau-Symbole (O-Notation)', en: 'Wikipedia: Big O notation' }, W('Landau-Symbole', 'Big_O_notation')],
      [{ de: 'Wikipedia: Binäre Suche', en: 'Wikipedia: Binary search' }, W('Binäre_Suche', 'Binary_search')],
    ],
    sys: [
      ['POSIX (IEEE 1003.1) – chmod', 'https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html'],
      ['POSIX (IEEE 1003.1) – crontab', 'https://pubs.opengroup.org/onlinepubs/9699919799/utilities/crontab.html'],
      ['Linux man page – chmod(1)', 'https://man7.org/linux/man-pages/man1/chmod.1.html'],
      RFC(9110, 'HTTP Semantics (Statuscodes, Methoden)'),
      RFC(6585, 'Additional HTTP Status Codes (429)'),
      ['IANA – HTTP Status Code Registry', 'https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml'],
      RFC(2324, 'Hyper Text Coffee Pot Control Protocol (418)'),
    ],
    svg: [
      ['W3C – SVG 2: Paths', 'https://www.w3.org/TR/SVG2/paths.html'],
      ['MDN – SVG-Attribut d', 'https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/d'],
    ],
    icon: [
      ['Apple – Human Interface Guidelines: App icons', 'https://developer.apple.com/design/human-interface-guidelines/app-icons'],
      ['Android Developers – Adaptive icons', 'https://developer.android.com/develop/ui/views/launch/icon_design_adaptive'],
      ['W3C – Web Application Manifest', 'https://www.w3.org/TR/appmanifest/'],
    ],
    color: [
      ['W3C – CSS Color Module Level 4', 'https://www.w3.org/TR/css-color-4/'],
      ['W3C – WCAG 2.2: Kontrast (1.4.3)', 'https://www.w3.org/TR/WCAG22/#contrast-minimum'],
    ],
    'unit-converter': [SI_UNITS, BINPREF],
    encode: [
      RFC(4648, 'Base16, Base32, Base64'),
      RFC(3986, 'URI Generic Syntax (URL-Kodierung)'),
      RFC(1321, 'MD5'),
      ['NIST FIPS 180-4 – Secure Hash Standard (SHA-1, SHA-2)', 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final'],
      RFC(2104, 'HMAC'),
      RFC(7519, 'JSON Web Token (JWT)'),
    ],
    generator: [RFC(9562, 'UUIDs (v4, v7)'), ['ULID Spec', 'https://github.com/ulid/spec']],
    json: [RFC(8259, 'JSON')],
    md: [
      ['CommonMark Spec', 'https://spec.commonmark.org/'],
      ['GitHub Flavored Markdown Spec', 'https://github.github.com/gfm/'],
    ],
    time: [RFC(3339, 'Date and Time on the Internet'), ['IANA – Time Zone Database', 'https://www.iana.org/time-zones']],
    regex: [
      ['ECMAScript Language Specification (RegExp)', 'https://tc39.es/ecma262/'],
      ['MDN – Reguläre Ausdrücke', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions'],
    ],
    password: [DOI('NIST SP 800-63B – Digital Identity Guidelines: Authentication', '10.6028/NIST.SP.800-63b')],
    qr: [['ISO/IEC 18004:2015 – QR Code', 'https://www.iso.org/standard/62021.html']],
  };
  let sources = null;
  function paintSources() {
    if (!sources) return;
    const de = root.lang === 'de';
    const list = SOURCES[sources.dataset.key];
    const txt = (x) => (typeof x === 'string' ? x : de ? x.de : x.en);
    const url = (u) => (Array.isArray(u) ? (de ? u[0] : u[1]) : u);
    const open = sources.open;
    sources.innerHTML =
      '<summary>📚 ' + (de ? 'Quellen' : 'Sources') + ' (' + list.length + ')</summary>' +
      '<p>' + (de ? 'Formeln, Konstanten und Regeln in diesem Tool stützen sich auf diese Quellen: Normen, RFCs und Originalartikel, dazu Übersichtsartikel zum Nachlesen.' : 'Formulas, constants and rules in this tool are based on these sources: standards, RFCs and original papers, plus overview articles for further reading.') + '</p>' +
      '<ol>' + list.map(([t, u]) => '<li><a href="' + url(u) + '" target="_blank" rel="noopener">' + txt(t) + ' ↗</a></li>').join('') + '</ol>';
    sources.open = open;
  }
  // #endregion

  // #region Einblenden beim Hinscrollen
  function setupReveal() {
    if (mode === 'off' || !('IntersectionObserver' in window)) return;
    const all = Array.from(
      document.querySelectorAll('.grid .card, .wrap .box, .panel-grid > .panel, .container .card, .tool-grid > .card'),
    );
    // nur sichtbare Elemente unterhalb des Bildschirms, keine verschachtelten
    const els = all.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top > innerHeight && !all.some((o) => o !== el && o.contains(el));
    });
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          io.unobserve(el);
          el.style.transitionDelay = Math.min(n++, 5) * 70 + 'ms';
          el.classList.add('tv-in');
          const done = (ev) => {
            if (ev.target !== el || ev.propertyName !== 'transform') return;
            el.style.animation = 'none'; // Lade-Animation nicht nachträglich noch einmal abspielen
            el.classList.remove('tv-reveal', 'tv-in');
            el.style.transitionDelay = '';
            el.removeEventListener('transitionend', done);
          };
          el.addEventListener('transitionend', done);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    els.forEach((el) => {
      el.classList.add('tv-reveal');
      io.observe(el);
    });
  }
  // #endregion

  function start() {
    const embedded = root.classList.contains('embed');
    if (!embedded && !document.querySelector('.tv-bg')) buildScene();
    const bar = document.querySelector('.topbar-right');
    if (bar && !embedded) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'motion-btn';
      btn.addEventListener('click', () => setMode(NEXT[mode]));
      bar.prepend(btn);
      paint();
      // Sprache wechselt → Tooltip mitziehen
      new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['lang'] });
    }
    // Tool-Icon im Kopf jeder Tool-Seite
    const key = location.pathname.split('/').slice(-2, -1)[0];
    const hero = document.querySelector('.hero');
    if (hero && ICONS[key] && !hero.querySelector('.hero-icon')) {
      const ic = document.createElement('span');
      ic.className = 'hero-icon';
      ic.innerHTML = svg(ICONS[key]);
      hero.prepend(ic);
    }
    if (hero && RELATED[key] && !embedded) {
      related = document.createElement('p');
      related.className = 'related';
      related.dataset.keys = RELATED[key].join(',');
      hero.appendChild(related);
      paintRelated();
      new MutationObserver(paintRelated).observe(root, { attributes: true, attributeFilter: ['lang'] });
    }
    // Quellen über dem Footer
    const footer = document.querySelector('.wrap > .footer, footer.footer');
    if (footer && SOURCES[key] && !embedded) {
      sources = document.createElement('details');
      sources.className = 'sources';
      sources.dataset.key = key;
      footer.before(sources);
      paintSources();
      new MutationObserver(paintSources).observe(root, { attributes: true, attributeFilter: ['lang'] });
    }
    // Skript nicht geladen (z. B. kurz nach einem Deploy): Hinweis statt leerer Seite
    addEventListener('load', () =>
      setTimeout(() => {
        const h1 = document.querySelector('.hero h1[data-i18n-html], .hero h1[data-i18n]');
        if (!h1 || h1.textContent.trim()) return;
        const p = document.createElement('p');
        p.className = 'load-fail';
        p.textContent = '⚠ Die Seite wurde nicht vollständig geladen – bitte neu laden (Strg + F5). · The page did not load completely – please reload (Ctrl + F5).';
        h1.before(p);
      }, 1500),
    );
    // Karten nacheinander einblenden
    document.querySelectorAll('.grid .card').forEach((c, i) => c.style.setProperty('--i', i));
    if (!embedded) setupReveal();
    // Pointer-Licht auf Karten und Boxen (nur Maus)
    if (matchMedia('(hover: hover)').matches) {
      document.addEventListener('pointermove', (e) => {
        const el = e.target.closest && e.target.closest('.grid .card');
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', e.clientX - r.left + 'px');
        el.style.setProperty('--my', e.clientY - r.top + 'px');
      }, { passive: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.TVFX = { icons: ICONS, svg, setMode };
})();
