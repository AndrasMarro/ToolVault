/* Audio Lab · Audiotechnik mit Rechenweg.
   Modi: Pegel (dB) · Frequenz & Note · Tempo & Delay · Digital-Audio (Abtastung, Bittiefe) · Tongenerator mit Oszilloskop. */
(() => {
  'use strict';
  const { esc } = TV;
  const { nf, sig, num, eng, field, select, seg, labeled, ex, row, board, line, orow, outs, lineSteps } = TVLab;
  const t = TV.t;
  const de = () => TV.lang === 'de';
  const log10 = Math.log10;
  const lg2 = Math.log2;

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'Audio Lab',
      kicker: '// audio lab · pegel · tonhöhe · abtastung',
      title: 'Audio <span class="accent">Lab</span>',
      lead: 'Dezibel und Pegel, Frequenz, Noten und Wellenlänge, Tempo und Delay-Zeiten, Abtastrate und Bittiefe – sofort ausgerechnet oder Schritt für Schritt erklärt. Dazu ein Tongenerator mit Oszilloskop.',
      m_db: 'Pegel (dB)',
      m_freq: 'Frequenz & Note',
      m_tempo: 'Tempo & Delay',
      m_dig: 'Digital-Audio',
      m_tone: 'Tongenerator',
      e_pos: 'Bitte positive Zahlen eingeben.',
      // dB
      db_sub: 'Aufgabe',
      db_conv: 'Umrechnen',
      db_add: 'Pegel addieren',
      db_dist: 'Entfernung',
      db_ref: 'Grösse',
      db_dir: 'Richtung',
      db_to: '→ dB',
      db_from: 'dB →',
      db_val: (u) => `Wert${u ? ` (${u})` : ''}`,
      db_lvls: 'Pegel in dB (mit Leerzeichen oder ; trennen)',
      db_L1: 'Pegel L₁ (dB)',
      db_r1: 'Abstand r₁ (m)',
      db_r2: 'neuer Abstand r₂ (m)',
      refs: {
        amp: 'Verhältnis Spannung/Schalldruck (20 log)',
        pow: 'Verhältnis Leistung (10 log)',
        dBu: 'dBu (Bezug 0,775 V)',
        dBV: 'dBV (Bezug 1 V)',
        SPL: 'dB SPL (Bezug 20 µPa)',
        dBm: 'dBm (Bezug 1 mW)',
        dBFS: 'dBFS (Bezug Vollaussteuerung = 1)',
      },
      db_intro: (k) =>
        `<b>Dezibel</b> beschreiben ein <b>Verhältnis</b> auf einer logarithmischen Skala – so passt der riesige Bereich des Hörens (1 : 1 000 000 beim Schalldruck) in handliche Zahlen. ${k === 20 ? 'Für <b>Spannung oder Schalldruck</b> (Feldgrössen) gilt L = 20 · log₁₀(x ÷ Bezug).' : 'Für <b>Leistung oder Intensität</b> gilt L = 10 · log₁₀(x ÷ Bezug).'}`,
      db_s_div: 'Zuerst das Verhältnis zum Bezugswert bilden.',
      db_s_log: 'Davon den Zehner-Logarithmus nehmen: „Wie oft ×10?“',
      db_s_mul: (k) => `Mit ${k} malnehmen – fertig ist der Pegel.`,
      db_s_inv: (k) => `Rückwärts: Pegel durch ${k} teilen …`,
      db_s_pow: '… und 10 hoch dieses Ergebnis rechnen.',
      db_s_ref: 'Zum Schluss mit dem Bezugswert malnehmen.',
      db_rules: '<b>Faustregeln:</b> +6 dB = doppelte Spannung · +3 dB = doppelte Leistung · +10 dB ≈ doppelt so laut empfunden · +20 dB = zehnfache Spannung.',
      db_add_intro: '<b>Pegel addieren:</b> Dezibel darf man nicht einfach zusammenzählen. Zwei gleich laute, unabhängige Quellen ergeben nur <b>+3 dB</b>, nicht das Doppelte. Man rechnet über die Leistungen: zurück in lineare Werte, addieren, wieder in dB.',
      db_s_lin: 'Jeden Pegel in einen linearen Leistungswert verwandeln: 10<sup>L/10</sup>.',
      db_s_sum: 'Die linearen Werte addieren.',
      db_s_back: 'Zurück in dB: 10 · log₁₀(Summe).',
      db_dist_intro: '<b>Abstandsgesetz:</b> Draussen (ohne Wände) verteilt sich der Schall auf eine immer grössere Kugelfläche. Der Schalldruck sinkt mit 1/r – das sind <b>−6 dB pro Verdopplung</b> des Abstands.',
      db_s_ratio: 'Verhältnis der Abstände bilden.',
      db_s_drop: 'Pegeländerung: −20 · log₁₀(r₂ ÷ r₁).',
      db_s_new: 'Neuer Pegel = alter Pegel + Änderung.',
      db_sum: 'Summe',
      db_new: 'Neuer Pegel',
      db_change: 'Änderung',
      // Frequenz
      f_in: 'Frequenz (Hz) oder Note (z. B. A4, C#5, Eb3, H3)',
      f_a4: 'Stimmton A4 (Hz)',
      f_temp: 'Lufttemperatur (°C)',
      f_note: 'Nächste Note',
      f_cents: 'Abweichung',
      f_exact: 'Frequenz der Note',
      f_period: 'Periodendauer T',
      f_lambda: 'Wellenlänge λ',
      f_c: 'Schallgeschwindigkeit c',
      f_play: '▶ Anhören',
      f_bad: 'Bitte eine Frequenz in Hz oder eine Note wie A4, C#5, Eb3 eingeben.',
      f_h: (n) => ` (deutsch: ${n})`,
      f_intro: '<b>Tonhöhe:</b> Eine Oktave höher heisst doppelte Frequenz. Die Oktave ist in 12 gleich grosse Halbtonschritte geteilt – jeder Schritt multipliziert die Frequenz mit ¹²√2 ≈ 1,0595. Bezugspunkt ist der Stimmton A4 = 440 Hz.',
      f_s_n: 'Wie viele Halbtöne liegt die Frequenz über (oder unter) A4? n = 12 · log₂(f ÷ A4).',
      f_s_round: 'Auf den nächsten ganzen Halbton runden – das ist die Note. MIDI-Nummer = 69 + n.',
      f_s_cent: 'Die Abweichung in Cent (1 Halbton = 100 Cent): 1200 · log₂(f ÷ f<sub>Note</sub>). Unter ±5 Cent hört man kaum einen Unterschied.',
      f_s_T: 'Periodendauer: Wie lange dauert eine Schwingung? T = 1 ÷ f.',
      f_s_c: 'Schallgeschwindigkeit in Luft hängt von der Temperatur ab: c ≈ 331,3 + 0,606 · ϑ (m/s).',
      f_s_l: 'Wellenlänge: Strecke, die der Schall während einer Schwingung zurücklegt. λ = c ÷ f.',
      // Tempo
      tp_bpm: 'Tempo (BPM)',
      tp_tap: '👆 Tap',
      tp_tapHint: 'Mehrmals im Takt auf „Tap“ tippen – das Tempo wird gemessen.',
      tp_note: 'Notenwert',
      tp_norm: 'normal',
      tp_dot: 'punktiert',
      tp_tri: 'Triole',
      tp_intro: '<b>Delay- und Hall-Zeiten im Takt:</b> BPM heisst Schläge (Viertelnoten) pro Minute. Eine Minute hat 60 000 ms – daraus ergibt sich die Länge einer Viertelnote, alle anderen Notenwerte sind Vielfache davon.',
      tp_s_q: 'Länge einer Viertelnote: 60 000 ms ÷ BPM.',
      tp_s_other: 'Ganze = 4 Viertel, Halbe = 2 Viertel, Achtel = ½ Viertel, Sechzehntel = ¼ Viertel …',
      tp_s_dot: 'Punktiert = 1,5 × so lang. Triole = drei Noten in der Zeit von zwei, also ⅔ × so lang.',
      tp_s_hz: 'Für LFOs (Tremolo, Vibrato): Frequenz = 1000 ÷ Dauer in ms.',
      // Digital
      dg_sr: 'Abtastrate fs (Hz)',
      dg_bits: 'Bittiefe (Bit)',
      dg_ch: 'Kanäle',
      dg_sec: 'Dauer (s)',
      dg_f: 'Signal-Frequenz (Hz, fürs Bild)',
      dg_nyq: 'Höchste Frequenz (Nyquist)',
      dg_levels: 'Amplitudenstufen',
      dg_dyn: 'Dynamikumfang (theoretisch)',
      dg_rate: 'Datenrate',
      dg_size: 'Dateigrösse (unkomprimiert)',
      dg_alias: (f, a) => `⚠ ${f} liegt über der Nyquist-Frequenz – es entsteht ein falscher Ton (Aliasing) bei ${a}.`,
      dg_ok: (f) => `✓ ${f} liegt unter der Nyquist-Frequenz und wird korrekt aufgenommen.`,
      dg_intro: '<b>Digitalisieren (A/D-Wandlung):</b> Das Signal wird in festen Zeitabständen gemessen (<b>Abtastrate</b>, x-Achse) und jeder Messwert auf eine der verfügbaren Stufen gerundet (<b>Bittiefe</b>, y-Achse).',
      dg_s_nyq: '<b>Abtasttheorem (Nyquist):</b> Man braucht mehr als zwei Messungen pro Schwingung. Die höchste aufnehmbare Frequenz ist darum fs ÷ 2. Höhere Frequenzen erscheinen als falscher, tieferer Ton (Aliasing).',
      dg_s_lv: 'Anzahl Stufen: 2 hoch Bittiefe. Jedes Bit mehr verdoppelt die Stufen.',
      dg_s_dyn: 'Jedes Bit bringt rund 6 dB Dynamik: ≈ 6,02 · N + 1,76 dB. 16 Bit (CD) ≈ 98 dB, 24 Bit ≈ 146 dB.',
      dg_s_rate: 'Datenrate = Abtastrate × Bittiefe × Kanäle.',
      dg_s_size: 'Dateigrösse = Datenrate × Sekunden ÷ 8 (Bit → Byte).',
      // Ton
      tn_wave: 'Wellenform',
      tn_f: 'Frequenz (Hz)',
      tn_vol: 'Lautstärke',
      tn_start: '▶ Ton starten',
      tn_stop: '■ Stopp',
      tn_scope: 'Oszilloskop',
      tn_spec: 'Spektrum',
      tn_warn: '🎧 Leise anfangen – besonders mit Kopfhörern. Sehr hohe und sehr tiefe Töne hört man schlechter, sie können trotzdem laut sein.',
      waves: { sine: 'Sinus', square: 'Rechteck', sawtooth: 'Sägezahn', triangle: 'Dreieck', noise: 'Rauschen' },
      tn_intro: '<b>Klangfarbe:</b> Jeder Ton mit gleicher Frequenz kann anders klingen. Der Unterschied steckt in den <b>Obertönen</b> – Vielfachen der Grundfrequenz (2f, 3f, 4f …). Das Spektrum zeigt, welche davon wie stark vorkommen.',
      tn_h: {
        sine: 'Der <b>Sinus</b> ist der reinste Ton: nur die Grundfrequenz, keine Obertöne. Klingt weich, fast wie eine Flöte oder ein Pfeifen.',
        square: 'Das <b>Rechteck</b> enthält nur die <b>ungeraden</b> Obertöne (3f, 5f, 7f …), jeweils mit Stärke 1/n. Klingt hohl, wie eine Klarinette oder alte Spielkonsolen.',
        sawtooth: 'Der <b>Sägezahn</b> enthält <b>alle</b> Obertöne mit Stärke 1/n. Sehr hell und „sirrend“ – die Basis vieler Synthesizer-Streicher und Bässe.',
        triangle: 'Das <b>Dreieck</b> hat wie das Rechteck nur ungerade Obertöne, aber sie werden viel schneller leiser (1/n²). Klingt weicher, zwischen Sinus und Rechteck.',
        noise: '<b>Weisses Rauschen</b> enthält alle Frequenzen gleich stark – es hat keine Tonhöhe. Klingt wie ein Wasserfall oder ein nicht eingestelltes Radio.',
      },
      tn_hear: 'Der Mensch hört etwa von <b>20 Hz bis 20 kHz</b>; mit dem Alter sinkt die obere Grenze. Am empfindlichsten ist das Ohr bei 2–5 kHz.',
    },
    en: {
      pageTitle: 'Audio Lab',
      kicker: '// audio lab · level · pitch · sampling',
      title: 'Audio <span class="accent">Lab</span>',
      lead: 'Decibels and levels, frequency, notes and wavelength, tempo and delay times, sample rate and bit depth – calculated instantly or explained step by step. Plus a tone generator with oscilloscope.',
      m_db: 'Level (dB)',
      m_freq: 'Frequency & note',
      m_tempo: 'Tempo & delay',
      m_dig: 'Digital audio',
      m_tone: 'Tone generator',
      e_pos: 'Please enter positive numbers.',
      db_sub: 'Task',
      db_conv: 'Convert',
      db_add: 'Add levels',
      db_dist: 'Distance',
      db_ref: 'Quantity',
      db_dir: 'Direction',
      db_to: '→ dB',
      db_from: 'dB →',
      db_val: (u) => `Value${u ? ` (${u})` : ''}`,
      db_lvls: 'Levels in dB (separate with spaces or ;)',
      db_L1: 'Level L₁ (dB)',
      db_r1: 'Distance r₁ (m)',
      db_r2: 'New distance r₂ (m)',
      refs: {
        amp: 'Ratio voltage/sound pressure (20 log)',
        pow: 'Ratio power (10 log)',
        dBu: 'dBu (ref. 0.775 V)',
        dBV: 'dBV (ref. 1 V)',
        SPL: 'dB SPL (ref. 20 µPa)',
        dBm: 'dBm (ref. 1 mW)',
        dBFS: 'dBFS (ref. full scale = 1)',
      },
      db_intro: (k) =>
        `<b>Decibels</b> describe a <b>ratio</b> on a logarithmic scale – that way the huge range of hearing (1 : 1,000,000 in sound pressure) fits into handy numbers. ${k === 20 ? 'For <b>voltage or sound pressure</b> (field quantities): L = 20 · log₁₀(x ÷ ref).' : 'For <b>power or intensity</b>: L = 10 · log₁₀(x ÷ ref).'}`,
      db_s_div: 'First form the ratio to the reference value.',
      db_s_log: 'Take the base-10 logarithm: “how many times ×10?”',
      db_s_mul: (k) => `Multiply by ${k} – that is the level.`,
      db_s_inv: (k) => `Backwards: divide the level by ${k} …`,
      db_s_pow: '… and raise 10 to that power.',
      db_s_ref: 'Finally multiply by the reference value.',
      db_rules: '<b>Rules of thumb:</b> +6 dB = double voltage · +3 dB = double power · +10 dB ≈ twice as loud · +20 dB = ten times the voltage.',
      db_add_intro: '<b>Adding levels:</b> you cannot just add decibels. Two equally loud, independent sources give only <b>+3 dB</b>, not double. Work with powers: convert back to linear values, add, convert to dB again.',
      db_s_lin: 'Turn each level into a linear power value: 10<sup>L/10</sup>.',
      db_s_sum: 'Add the linear values.',
      db_s_back: 'Back to dB: 10 · log₁₀(sum).',
      db_dist_intro: '<b>Inverse distance law:</b> outdoors (no walls) the sound spreads over an ever larger sphere. Sound pressure falls with 1/r – that is <b>−6 dB per doubling</b> of distance.',
      db_s_ratio: 'Form the ratio of the distances.',
      db_s_drop: 'Level change: −20 · log₁₀(r₂ ÷ r₁).',
      db_s_new: 'New level = old level + change.',
      db_sum: 'Sum',
      db_new: 'New level',
      db_change: 'Change',
      f_in: 'Frequency (Hz) or note (e.g. A4, C#5, Eb3)',
      f_a4: 'Concert pitch A4 (Hz)',
      f_temp: 'Air temperature (°C)',
      f_note: 'Nearest note',
      f_cents: 'Deviation',
      f_exact: 'Frequency of the note',
      f_period: 'Period T',
      f_lambda: 'Wavelength λ',
      f_c: 'Speed of sound c',
      f_play: '▶ Listen',
      f_bad: 'Please enter a frequency in Hz or a note such as A4, C#5, Eb3.',
      f_h: () => '',
      f_intro: '<b>Pitch:</b> one octave higher means double the frequency. The octave is split into 12 equal semitones – each step multiplies the frequency by ¹²√2 ≈ 1.0595. The reference is concert pitch A4 = 440 Hz.',
      f_s_n: 'How many semitones above (or below) A4? n = 12 · log₂(f ÷ A4).',
      f_s_round: 'Round to the nearest whole semitone – that is the note. MIDI number = 69 + n.',
      f_s_cent: 'The deviation in cents (1 semitone = 100 cents): 1200 · log₂(f ÷ f<sub>note</sub>). Below ±5 cents you hardly hear a difference.',
      f_s_T: 'Period: how long does one cycle last? T = 1 ÷ f.',
      f_s_c: 'The speed of sound in air depends on temperature: c ≈ 331.3 + 0.606 · ϑ (m/s).',
      f_s_l: 'Wavelength: the distance sound travels during one cycle. λ = c ÷ f.',
      tp_bpm: 'Tempo (BPM)',
      tp_tap: '👆 Tap',
      tp_tapHint: 'Tap “Tap” several times in time – the tempo is measured.',
      tp_note: 'Note value',
      tp_norm: 'straight',
      tp_dot: 'dotted',
      tp_tri: 'triplet',
      tp_intro: '<b>Delay and reverb times in time:</b> BPM means beats (quarter notes) per minute. A minute has 60,000 ms – that gives the length of a quarter note; all other note values are multiples of it.',
      tp_s_q: 'Length of a quarter note: 60,000 ms ÷ BPM.',
      tp_s_other: 'Whole = 4 quarters, half = 2 quarters, eighth = ½ quarter, sixteenth = ¼ quarter …',
      tp_s_dot: 'Dotted = 1.5 × as long. Triplet = three notes in the time of two, so ⅔ × as long.',
      tp_s_hz: 'For LFOs (tremolo, vibrato): frequency = 1000 ÷ duration in ms.',
      dg_sr: 'Sample rate fs (Hz)',
      dg_bits: 'Bit depth (bits)',
      dg_ch: 'Channels',
      dg_sec: 'Duration (s)',
      dg_f: 'Signal frequency (Hz, for the picture)',
      dg_nyq: 'Highest frequency (Nyquist)',
      dg_levels: 'Amplitude levels',
      dg_dyn: 'Dynamic range (theoretical)',
      dg_rate: 'Data rate',
      dg_size: 'File size (uncompressed)',
      dg_alias: (f, a) => `⚠ ${f} is above the Nyquist frequency – a false tone appears (aliasing) at ${a}.`,
      dg_ok: (f) => `✓ ${f} is below the Nyquist frequency and is recorded correctly.`,
      dg_intro: '<b>Digitising (A/D conversion):</b> the signal is measured at fixed time intervals (<b>sample rate</b>, x axis) and each measurement is rounded to one of the available steps (<b>bit depth</b>, y axis).',
      dg_s_nyq: '<b>Sampling theorem (Nyquist):</b> you need more than two measurements per cycle. So the highest frequency you can record is fs ÷ 2. Higher frequencies show up as a false, lower tone (aliasing).',
      dg_s_lv: 'Number of steps: 2 to the power of the bit depth. Each extra bit doubles the steps.',
      dg_s_dyn: 'Each bit adds about 6 dB of dynamic range: ≈ 6.02 · N + 1.76 dB. 16 bits (CD) ≈ 98 dB, 24 bits ≈ 146 dB.',
      dg_s_rate: 'Data rate = sample rate × bit depth × channels.',
      dg_s_size: 'File size = data rate × seconds ÷ 8 (bits → bytes).',
      tn_wave: 'Waveform',
      tn_f: 'Frequency (Hz)',
      tn_vol: 'Volume',
      tn_start: '▶ Start tone',
      tn_stop: '■ Stop',
      tn_scope: 'Oscilloscope',
      tn_spec: 'Spectrum',
      tn_warn: '🎧 Start quietly – especially with headphones. Very high and very low tones are harder to hear but can still be loud.',
      waves: { sine: 'Sine', square: 'Square', sawtooth: 'Sawtooth', triangle: 'Triangle', noise: 'Noise' },
      tn_intro: '<b>Timbre:</b> tones with the same frequency can sound different. The difference lies in the <b>overtones</b> – multiples of the fundamental (2f, 3f, 4f …). The spectrum shows which ones are present and how strong.',
      tn_h: {
        sine: 'The <b>sine</b> is the purest tone: just the fundamental, no overtones. Sounds soft, almost like a flute or whistling.',
        square: 'The <b>square</b> contains only the <b>odd</b> overtones (3f, 5f, 7f …), each with strength 1/n. Sounds hollow, like a clarinet or old game consoles.',
        sawtooth: 'The <b>sawtooth</b> contains <b>all</b> overtones with strength 1/n. Very bright and buzzy – the basis of many synth strings and basses.',
        triangle: 'The <b>triangle</b> has only odd overtones like the square, but they fade much faster (1/n²). Sounds softer, between sine and square.',
        noise: '<b>White noise</b> contains all frequencies equally – it has no pitch. Sounds like a waterfall or an untuned radio.',
      },
      tn_hear: 'Humans hear roughly from <b>20 Hz to 20 kHz</b>; the upper limit drops with age. The ear is most sensitive at 2–5 kHz.',
    },
  };
  const L = () => STRINGS[TV.lang] || STRINGS.en;
  const pos = (s) => {
    const x = num(s);
    return x !== null && x > 0 ? x : null;
  };
  const db = (x, d = 2) => `${x >= 0 ? '+' : '−'}${nf(Math.abs(x), d)} dB`;
  const splitVals = (s) =>
    String(s)
      .split(/[;\n\s]+|,\s+/)
      .filter(Boolean);
  // #endregion

  // #region Audio-Ausgabe (geteilt)
  let ctx = null;
  const ac = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());
  /** Kurzer Ton zum Anhören einer Frequenz */
  function beep(f, dur = 1.2) {
    const a = ac();
    a.resume();
    const o = a.createOscillator();
    const g = a.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0, a.currentTime);
    g.gain.linearRampToValueAtTime(0.18, a.currentTime + 0.03);
    g.gain.setTargetAtTime(0, a.currentTime + dur - 0.25, 0.08);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + dur + 0.3);
  }
  // #endregion

  // #region Pegel
  const REF = { amp: [20, 1, ''], pow: [10, 1, ''], dBu: [20, 0.775, 'V'], dBV: [20, 1, 'V'], SPL: [20, 20e-6, 'Pa'], dBm: [10, 1e-3, 'W'], dBFS: [20, 1, ''] };
  const unitOf = (ref) => ({ dBu: 'dBu', dBV: 'dBV', SPL: 'dB SPL', dBm: 'dBm', dBFS: 'dBFS' })[ref] || 'dB';
  const xval = (x, ref) => (REF[ref][2] ? eng(x, REF[ref][2]) : sig(x, 5));
  const dbm = {
    def: { sub: 'conv', ref: 'amp', dir: 'to', val: '2', lvls: '80 80', L1: '94', r1: '1', r2: '4' },
    inputs(c) {
      let body = '';
      if (c.sub === 'conv') {
        const [k, r, u] = REF[c.ref];
        body =
          row(select('ref', t('db_ref'), Object.entries(L().refs), c.ref, 'grow'), labeled(t('db_dir'), seg('dir', [['to', t('db_to')], ['from', t('db_from')]], c.dir)), field('val', c.dir === 'to' ? t('db_val', u) : `${unitOf(c.ref)}`, c.val, { cls: '' })) +
          ex([
            ['× 2 → dB', { ref: 'amp', dir: 'to', val: '2' }],
            ['× 10 → dB', { ref: 'amp', dir: 'to', val: '10' }],
            ['+3 dB → ×', { ref: 'pow', dir: 'from', val: '3' }],
            ['1,228 V → dBu', { ref: 'dBu', dir: 'to', val: '1.228' }],
            ['−10 dBV → V', { ref: 'dBV', dir: 'from', val: '-10' }],
            ['1 Pa → dB SPL', { ref: 'SPL', dir: 'to', val: '1' }],
          ]);
      } else if (c.sub === 'add') body = row(field('lvls', t('db_lvls'), c.lvls, { mode: 'text' })) + ex([['80 + 80', { lvls: '80 80' }], ['90 + 80', { lvls: '90 80' }], ['4 × 70', { lvls: '70 70 70 70' }], ['85 + 85 + 85', { lvls: '85 85 85' }]]);
      else body = row(field('L1', t('db_L1'), c.L1, { cls: '' }), field('r1', t('db_r1'), c.r1, { cls: '' }), field('r2', t('db_r2'), c.r2, { cls: '' })) + ex([['1 m → 2 m', { r1: '1', r2: '2' }], ['1 m → 10 m', { r1: '1', r2: '10' }], ['10 m → 5 m', { r1: '10', r2: '5' }]]);
      return row(labeled(t('db_sub'), seg('sub', [['conv', t('db_conv')], ['add', t('db_add')], ['dist', t('db_dist')]], c.sub))) + body;
    },
    calc(c) {
      if (c.sub === 'conv') {
        const [k, r] = REF[c.ref];
        const v = num(c.val);
        if (v === null) return { error: t('e_pos') };
        if (c.dir === 'to') {
          if (v <= 0) return { error: t('e_pos') };
          return { sub: 'conv', k, r, ref: c.ref, dir: 'to', x: v, L: k * log10(v / r) };
        }
        return { sub: 'conv', k, r, ref: c.ref, dir: 'from', L: v, x: r * 10 ** (v / k) };
      }
      if (c.sub === 'add') {
        const ls = splitVals(c.lvls).map(num);
        if (!ls.length || ls.some((x) => x === null)) return { error: t('e_pos') };
        const lin = ls.map((l) => 10 ** (l / 10));
        const sum = lin.reduce((a, b) => a + b, 0);
        return { sub: 'add', ls, lin, sum, L: 10 * log10(sum) };
      }
      const L1 = num(c.L1);
      const r1 = pos(c.r1);
      const r2 = pos(c.r2);
      if (L1 === null || !r1 || !r2) return { error: t('e_pos') };
      const d = -20 * log10(r2 / r1);
      return { sub: 'dist', L1, r1, r2, d, L2: L1 + d };
    },
    items(st) {
      const L_ = L();
      const u = unitOf(st.ref);
      if (st.sub === 'conv') {
        const q = st.x / st.r;
        if (st.dir === 'to')
          return [
            { line: `x ÷ ${st.ref === 'amp' || st.ref === 'pow' || st.ref === 'dBFS' ? '1' : xval(st.r, st.ref)} = ${xval(st.x, st.ref)} ÷ ${xval(st.r, st.ref)} = <b>${sig(q, 5)}</b>`, text: L_.db_s_div },
            { line: `log₁₀(${sig(q, 5)}) = <b>${nf(log10(q), 4)}</b>`, text: L_.db_s_log },
            { line: `${st.k} · ${nf(log10(q), 4)} = <b>${nf(st.L, 2)} ${u}</b>`, text: L_.db_s_mul(st.k) + ' ' + L_.db_rules },
          ];
        return [
          { line: `${nf(st.L, 4)} ÷ ${st.k} = <b>${nf(st.L / st.k, 4)}</b>`, text: L_.db_s_inv(st.k) },
          { line: `10<sup>${nf(st.L / st.k, 4)}</sup> = <b>${sig(q, 5)}</b>`, text: L_.db_s_pow },
          { line: `${sig(q, 5)} · ${xval(st.r, st.ref)} = <b>${xval(st.x, st.ref)}</b>`, text: L_.db_s_ref + ' ' + L_.db_rules },
        ];
      }
      if (st.sub === 'add')
        return [
          { line: st.ls.map((l, i) => `10<sup>${nf(l, 2)}/10</sup> = ${sig(st.lin[i], 4)}`).join(' · '), text: L_.db_s_lin },
          { line: `${st.lin.map((x) => sig(x, 4)).join(' + ')} = <b>${sig(st.sum, 5)}</b>`, text: L_.db_s_sum },
          { line: `10 · log₁₀(${sig(st.sum, 5)}) = <b>${nf(st.L, 2)} dB</b>`, text: L_.db_s_back },
        ];
      return [
        { line: `r₂ ÷ r₁ = ${nf(st.r2, 3)} ÷ ${nf(st.r1, 3)} = <b>${nf(st.r2 / st.r1, 4)}</b>`, text: L_.db_s_ratio },
        { line: `−20 · log₁₀(${nf(st.r2 / st.r1, 4)}) = <b>${db(st.d)}</b>`, text: L_.db_s_drop },
        { line: `${nf(st.L1, 2)} dB ${st.d >= 0 ? '+' : '−'} ${nf(Math.abs(st.d), 2)} dB = <b>${nf(st.L2, 2)} dB</b>`, text: L_.db_s_new },
      ];
    },
    quick(st) {
      const lines = dbm
        .items(st)
        .map((i) => line(i.line))
        .join('');
      if (st.sub === 'conv') {
        const u = unitOf(st.ref);
        const res = st.dir === 'to' ? `${nf(st.L, 2)} ${u}` : xval(st.x, st.ref);
        const rule = `<div class="dbscale">${[-20, -10, -6, -3, 0, 3, 6, 10, 20].map((d) => `<span><b>${d > 0 ? '+' : ''}${d} dB</b><i>× ${nf(10 ** (d / st.k), 3)}</i></span>`).join('')}</div>`;
        return [[res, lines + outs([orow(st.dir === 'to' ? u : de() ? 'Wert' : 'Value', res, '', st.dir === 'to' ? String(+st.L.toFixed(4)) : String(+st.x.toPrecision(6)), true)]) + `<p class="hint">${L().db_rules}</p>${rule}`]];
      }
      if (st.sub === 'add') return [[`${t('db_sum')}: ${nf(st.L, 2)} dB`, lines + outs([orow(t('db_sum'), `${nf(st.L, 2)} dB`, `${db(st.L - Math.max(...st.ls))} ${de() ? 'zum lautesten' : 'over loudest'}`, String(+st.L.toFixed(3)), true)])]];
      return [[`${t('db_new')}: ${nf(st.L2, 2)} dB`, lines + outs([orow(t('db_new'), `${nf(st.L2, 2)} dB`, '', String(+st.L2.toFixed(3)), true), orow(t('db_change'), db(st.d), `${nf(log2s(st.r2 / st.r1), 2)} × ${de() ? 'verdoppelt' : 'doubled'}`)])]];
    },
    task: (st) => (st.sub === 'conv' ? (st.dir === 'to' ? `${xval(st.x, st.ref)} → ${unitOf(st.ref)}` : `${nf(st.L, 2)} ${unitOf(st.ref)} → ?`) : st.sub === 'add' ? st.ls.map((l) => `${nf(l, 2)} dB`).join(' + ') : `${nf(st.L1, 2)} dB @ ${nf(st.r1, 2)} m → ${nf(st.r2, 2)} m`),
    steps: (st) => lineSteps(st.sub === 'conv' ? L().db_intro(st.k) : st.sub === 'add' ? L().db_add_intro : L().db_dist_intro, dbm.items(st)),
  };
  const log2s = (x) => lg2(x);
  // #endregion

  // #region Frequenz & Note
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT = { 'C#': 'D♭', 'D#': 'E♭', 'F#': 'G♭', 'G#': 'A♭', 'A#': 'B♭' };
  const nameOf = (midi) => {
    const n = NAMES[((midi % 12) + 12) % 12];
    const o = Math.floor(midi / 12) - 1;
    return { n, o, label: `${n.replace('#', '♯')}${o}${FLAT[n] ? ` / ${FLAT[n]}${o}` : ''}` };
  };
  const germanName = (midi) => {
    const pc = ((midi % 12) + 12) % 12;
    const o = Math.floor(midi / 12) - 1;
    return pc === 11 ? `H${o}` : pc === 10 ? `B${o} (= A♯${o})` : null;
  };
  /** „A4“, „C#5“, „Eb3“, „H3“ → MIDI-Nummer */
  function parseNote(s) {
    const m = String(s)
      .trim()
      .match(/^([A-Ha-h])([#♯b♭]?)(-?\d)$/);
    if (!m) return null;
    let L0 = m[1].toUpperCase();
    if (L0 === 'H') L0 = 'B';
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[L0];
    const acc = m[2] === '#' || m[2] === '♯' ? 1 : m[2] ? -1 : 0;
    return (+m[3] + 1) * 12 + base + acc;
  }
  /** Klaviatur über 3 Oktaven um die Note, Taste beschriftet und markiert */
  function piano(midi) {
    const startO = Math.max(0, Math.min(6, Math.floor(midi / 12) - 2));
    const first = startO * 12 + 12; // C der Startoktave
    const whites = [];
    const blacks = [];
    for (let m = first; m < first + 36; m++) ([1, 3, 6, 8, 10].includes(m % 12) ? blacks : whites).push(m);
    const W = 16;
    let s = '';
    whites.forEach((m, i) => {
      const on = m === midi;
      s += `<rect x="${i * W}" y="0" width="${W - 1}" height="70" rx="2" class="wk ${on ? 'on' : ''}"/>`;
      if (m % 12 === 0 || on) s += `<text x="${i * W + W / 2 - 0.5}" y="64" class="kl ${on ? 'on' : ''}">${on ? nameOf(m).n.replace('#', '♯') : 'C'}${on || m % 12 === 0 ? nameOf(m).o : ''}</text>`;
    });
    blacks.forEach((m) => {
      const wi = whites.filter((w) => w < m).length;
      const on = m === midi;
      s += `<rect x="${wi * W - 5}" y="0" width="10" height="44" rx="1.5" class="bk ${on ? 'on' : ''}"/>`;
      if (on) s += `<text x="${wi * W}" y="-6" class="kl on">${nameOf(m).n.replace('#', '♯')}${nameOf(m).o}</text>`;
    });
    return `<svg class="piano" viewBox="-2 -20 ${whites.length * W + 4} 92" role="img" aria-label="${esc(nameOf(midi).label)}">${s}</svg>`;
  }
  const freq = {
    def: { f: '440', a4: '440', temp: '20' },
    inputs: (c) =>
      row(field('f', t('f_in'), c.f, { mode: 'text' }), field('a4', t('f_a4'), c.a4, { cls: '' }), field('temp', t('f_temp'), c.temp, { cls: '' })) +
      ex([
        ['A4', { f: 'A4' }],
        ['C4', { f: 'C4' }],
        [de() ? 'E2 (Gitarre)' : 'E2 (guitar)', { f: 'E2' }],
        ['1000 Hz', { f: '1000' }],
        ['50 Hz', { f: '50' }],
        ['445 Hz', { f: '445' }],
        ['A4 = 432', { a4: '432' }],
      ]),
    calc(c) {
      const a4 = pos(c.a4);
      const T = num(c.temp);
      if (!a4 || T === null) return { error: t('e_pos') };
      const nm = parseNote(c.f);
      const f = nm !== null ? a4 * 2 ** ((nm - 69) / 12) : pos(c.f);
      if (!f || f > 1e6) return { error: t('f_bad') };
      const n = 12 * lg2(f / a4);
      const midi = 69 + Math.round(n);
      const fn = a4 * 2 ** ((midi - 69) / 12);
      const cents = 1200 * lg2(f / fn);
      const cs = 331.3 + 0.606 * T;
      return { f, a4, n, midi, fn, cents, T, cs, lambda: cs / f, period: 1 / f, fromNote: nm !== null };
    },
    items(st) {
      const L_ = L();
      const nm = nameOf(st.midi);
      const g = de() ? germanName(st.midi) : null;
      return [
        { line: `n = 12 · log₂(${sig(st.f, 6)} ÷ ${nf(st.a4)}) = <b>${nf(st.n, 3)}</b>`, text: L_.f_s_n },
        { line: `n ≈ ${Math.round(st.n)} → <b>${nm.label}</b>${g ? L_.f_h(g) : ''} · MIDI ${st.midi}`, text: L_.f_s_round },
        { line: `1200 · log₂(${sig(st.f, 6)} ÷ ${sig(st.fn, 6)}) = <b>${st.cents >= 0 ? '+' : '−'}${nf(Math.abs(st.cents), 1)} ct</b>`, text: L_.f_s_cent },
        { line: `T = 1 ÷ ${sig(st.f, 6)} Hz = <b>${eng(st.period, 's')}</b>`, text: L_.f_s_T },
        { line: `c = 331,3 + 0,606 · ${nf(st.T, 1)} = <b>${nf(st.cs, 1)} m/s</b>`.replace(/331,3|0,606/g, (m) => (de() ? m : m.replace(',', '.'))), text: L_.f_s_c },
        { line: `λ = ${nf(st.cs, 1)} ÷ ${sig(st.f, 6)} = <b>${eng(st.lambda, 'm')}</b>`, text: L_.f_s_l },
      ];
    },
    quick(st) {
      const nm = nameOf(st.midi);
      const g = de() ? germanName(st.midi) : null;
      return [
        [
          `${sig(st.f, 6)} Hz · ${nm.label}`,
          `<div class="pianowrap">${piano(st.midi)}</div><div class="row"><button class="btn primary" data-beep="${st.f}">${t('f_play')} ${sig(st.f, 5)} Hz</button>${Math.abs(st.cents) > 0.5 ? `<button class="btn" data-beep="${st.fn}">${t('f_play')} ${nm.label.split(' ')[0]}</button>` : ''}</div>` +
            outs([
              orow(t('f_note'), nm.label + (g ? L().f_h(g) : ''), `MIDI ${st.midi}`, null, true),
              orow(t('f_cents'), `${st.cents >= 0 ? '+' : '−'}${nf(Math.abs(st.cents), 1)} Cent`, `${t('f_exact')}: ${nf(st.fn, 3)} Hz`),
              orow(t('f_period'), eng(st.period, 's')),
              orow(t('f_lambda'), eng(st.lambda, 'm'), `c = ${nf(st.cs, 1)} m/s`),
            ]),
        ],
      ];
    },
    click(e) {
      const b = e.target.closest('[data-beep]');
      if (b) beep(+b.dataset.beep);
    },
    task: (st) => `${sig(st.f, 6)} Hz · A4 = ${nf(st.a4)} Hz`,
    steps: (st) => lineSteps(L().f_intro, freq.items(st), () => `<div class="pianowrap">${piano(st.midi)}</div>`),
  };
  // #endregion

  // #region Tempo
  const VALUES = [
    ['1/1', 4],
    ['1/2', 2],
    ['1/4', 1],
    ['1/8', 0.5],
    ['1/16', 0.25],
    ['1/32', 0.125],
  ];
  let taps = [];
  const tempo = {
    def: { bpm: '120' },
    inputs: (c) => row(field('bpm', t('tp_bpm'), c.bpm, { cls: '' }), `<button type="button" class="btn primary tap" data-tap="1">${t('tp_tap')}</button>`) + `<p class="hint">${t('tp_tapHint')}</p>` + ex([60, 90, 100, 120, 128, 140, 174].map((b) => [`${b} BPM`, { bpm: String(b) }])),
    calc(c) {
      const bpm = pos(c.bpm);
      if (!bpm || bpm > 1000) return { error: t('e_pos') };
      const q = 60000 / bpm;
      return { bpm, q, rows: VALUES.map(([n, k]) => ({ n, ms: q * k, dot: q * k * 1.5, tri: (q * k * 2) / 3 })) };
    },
    quick(st) {
      const ms = (x) => `${nf(x, 1)} ms`;
      const hz = (x) => `${nf(1000 / x, 2)} Hz`;
      const tb = `<table class="htable tempo"><thead><tr><th>${t('tp_note')}</th><th>${t('tp_norm')}</th><th>${t('tp_dot')}</th><th>${t('tp_tri')}</th></tr></thead><tbody>${st.rows
        .map((r) => `<tr class="${r.n === '1/4' ? 'hl' : ''}"><td><b>${r.n}</b></td><td>${ms(r.ms)}<small>${hz(r.ms)}</small></td><td>${ms(r.dot)}<small>${hz(r.dot)}</small></td><td>${ms(r.tri)}<small>${hz(r.tri)}</small></td></tr>`)
        .join('')}</tbody></table>`;
      return [[`${nf(st.bpm, 2)} BPM · ♩ = ${nf(st.q, 1)} ms`, line(`♩ = 60 000 ms ÷ ${nf(st.bpm, 2)} = <b>${nf(st.q, 2)} ms</b>`) + `<div class="pwrap">${tb}</div>`]];
    },
    click(e, c, full) {
      if (!e.target.closest('[data-tap]')) return;
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > 2500) taps = [];
      taps.push(now);
      taps = taps.slice(-8);
      if (taps.length >= 2) {
        const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
        c.bpm = String(Math.round(60000 / avg));
        full();
        document.querySelector('[data-tap]')?.focus();
      }
    },
    task: (st) => `${nf(st.bpm, 2)} BPM`,
    steps(st) {
      const L_ = L();
      const r8 = st.rows[3];
      return lineSteps(L_.tp_intro, [
        { line: `♩ = 60 000 ÷ ${nf(st.bpm, 2)} = <b>${nf(st.q, 2)} ms</b>`, text: L_.tp_s_q },
        { line: st.rows.map((r) => `${r.n} = ${nf(r.ms, 1)} ms`).join(' · '), text: L_.tp_s_other },
        { line: `1/8 ${t('tp_dot')} = ${nf(r8.ms, 1)} × 1,5 = <b>${nf(r8.dot, 1)} ms</b> · 1/8 ${t('tp_tri')} = ${nf(r8.ms, 1)} × ⅔ = <b>${nf(r8.tri, 1)} ms</b>`.replace('1,5', de() ? '1,5' : '1.5'), text: L_.tp_s_dot },
        { line: `1000 ÷ ${nf(st.q, 2)} ms = <b>${nf(1000 / st.q, 3)} Hz</b>`, text: L_.tp_s_hz },
      ]);
    },
  };
  // #endregion

  // #region Digital-Audio
  /** Abtastbild: Signal, Messpunkte, Treppe auf die Stufen gerundet, ggf. Alias */
  function sampleSvg(st, show = 3) {
    const W = 560;
    const H = 200;
    const pad = 20;
    const periods = 2;
    const dur = Math.min(periods / Math.min(st.f, st.alias || st.f), 120 / st.sr); // 2 Perioden (bei Aliasing: des falschen Tons), höchstens 120 Messpunkte
    const x = (tt) => pad + (tt / dur) * (W - 2 * pad);
    const y = (v) => H / 2 - v * (H / 2 - pad);
    const lv = 2 ** Math.min(st.bits, 4) - 1; // im Bild höchstens 4 Bit, sonst sieht man die Stufen nicht
    const q = (v) => (Math.round(((v + 1) / 2) * lv) / lv) * 2 - 1;
    let sig_ = '';
    for (let i = 0; i <= 300; i++) {
      const tt = (i / 300) * dur;
      sig_ += `${i ? 'L' : 'M'}${x(tt).toFixed(1)} ${y(Math.sin(2 * Math.PI * st.f * tt)).toFixed(1)} `;
    }
    let s = `<line x1="${pad}" y1="${H / 2}" x2="${W - pad}" y2="${H / 2}" class="axis"/>`;
    for (let k = 0; k <= lv; k++) s += `<line x1="${pad}" y1="${y((k / lv) * 2 - 1)}" x2="${W - pad}" y2="${y((k / lv) * 2 - 1)}" class="lvl"/>`;
    s += `<path d="${sig_}" class="sigl"/>`;
    if (show >= 1) {
      const n = Math.floor(dur * st.sr);
      let stair = '';
      for (let i = 0; i <= n; i++) {
        const tt = i / st.sr;
        const v = Math.sin(2 * Math.PI * st.f * tt);
        const qv = q(v);
        if (show >= 2) stair += `${i ? 'L' : 'M'}${x(tt).toFixed(1)} ${y(qv).toFixed(1)} L${x(Math.min(dur, tt + 1 / st.sr)).toFixed(1)} ${y(qv).toFixed(1)} `;
        s += `<line x1="${x(tt)}" y1="${H / 2}" x2="${x(tt)}" y2="${y(v)}" class="stem"/><circle cx="${x(tt)}" cy="${y(show >= 2 ? qv : v)}" r="3.5" class="smp"/>`;
      }
      if (show >= 2) s += `<path d="${stair}" class="stair"/>`;
      if (show >= 3 && st.alias !== null) {
        let al = '';
        for (let i = 0; i <= 300; i++) {
          const tt = (i / 300) * dur;
          al += `${i ? 'L' : 'M'}${x(tt).toFixed(1)} ${y(Math.sin(2 * Math.PI * st.aliasS * tt)).toFixed(1)} `;
        }
        s += `<path d="${al}" class="alias"/>`;
      }
    }
    return `<svg class="smpl" viewBox="0 0 ${W} ${H}" role="img">${s}<text x="${W - pad}" y="${H - 4}" class="slbl r">${de() ? 'Zeit →' : 'time →'}</text><text x="${pad}" y="12" class="slbl l">${de() ? 'Amplitude' : 'amplitude'}${st.bits > 4 ? ` (${de() ? 'Bild: 4 Bit' : 'picture: 4 bits'})` : ''}</text></svg>`;
  }
  const dig = {
    def: { sr: '44100', bits: '16', ch: '2', sec: '180', f: '1000' },
    inputs: (c) =>
      row(field('sr', t('dg_sr'), c.sr, { cls: '' }), field('bits', t('dg_bits'), c.bits, { cls: '' }), field('ch', t('dg_ch'), c.ch, { cls: '' }), field('sec', t('dg_sec'), c.sec, { cls: '' }), field('f', t('dg_f'), c.f, { cls: '' })) +
      ex([
        ['CD 44,1 kHz · 16 Bit', { sr: '44100', bits: '16', ch: '2' }],
        ['Studio 48 kHz · 24 Bit', { sr: '48000', bits: '24', ch: '2' }],
        [de() ? 'Telefon 8 kHz · 8 Bit' : 'Phone 8 kHz · 8 bit', { sr: '8000', bits: '8', ch: '1' }],
        [de() ? 'Bild: 3 Bit · 8 kHz' : 'Picture: 3 bit · 8 kHz', { sr: '8000', bits: '3', f: '1000' }],
        ['Aliasing 7 kHz @ 8 kHz', { sr: '8000', f: '7000' }],
        [de() ? '17 min Konzert' : '17 min concert', { sr: '44100', bits: '16', ch: '2', sec: '1020' }],
      ]),
    calc(c) {
      const sr = pos(c.sr);
      const bits = Math.round(+c.bits);
      const ch = Math.round(+c.ch);
      const sec = pos(c.sec);
      const f = pos(c.f);
      if (!sr || !(bits >= 1 && bits <= 64) || !(ch >= 1) || !sec || !f) return { error: t('e_pos') };
      const nyq = sr / 2;
      const k = Math.round(f / sr);
      const aliasS = f - k * sr;
      const alias = f > nyq ? Math.abs(aliasS) : null;
      const rate = sr * bits * ch;
      return { sr, bits, ch, sec, f, nyq, alias, aliasS, levels: 2 ** bits, dyn: 6.02 * bits + 1.76, rate, bitsTotal: rate * sec, bytes: (rate * sec) / 8 };
    },
    items(st) {
      const L_ = L();
      return [
        { line: `f<sub>max</sub> = ${nf(st.sr)} ÷ 2 = <b>${eng(st.nyq, 'Hz')}</b>`, text: L_.dg_s_nyq + ' ' + (st.alias !== null ? L_.dg_alias(eng(st.f, 'Hz'), eng(st.alias, 'Hz')) : L_.dg_ok(eng(st.f, 'Hz'))) },
        { line: `2<sup>${st.bits}</sup> = <b>${nf(st.levels, 0)}</b> ${de() ? 'Stufen' : 'levels'}`, text: L_.dg_s_lv },
        { line: `6,02 · ${st.bits} + 1,76 ≈ <b>${nf(st.dyn, 1)} dB</b>`.replace(/6,02|1,76/g, (m) => (de() ? m : m.replace(',', '.'))), text: L_.dg_s_dyn },
        { line: `${nf(st.sr)} × ${st.bits} × ${st.ch} = <b>${nf(st.rate)} bit/s</b> = ${nf(st.rate / 1000, 1)} kbit/s`, text: L_.dg_s_rate },
        { line: `${nf(st.rate)} × ${nf(st.sec)} ÷ 8 = <b>${nf(st.bytes)} B</b> = ${nf(st.bytes / 1e6, 2)} MB = ${nf(st.bytes / 1024 ** 2, 2)} MiB`, text: L_.dg_s_size },
      ];
    },
    quick(st) {
      return [
        [
          `${eng(st.sr, 'Hz')} · ${st.bits} Bit · ${st.ch} ch`,
          `<div class="smplwrap">${sampleSvg(st)}</div><p class="msg ${st.alias !== null ? 'bad' : 'ok'}">${st.alias !== null ? t('dg_alias', eng(st.f, 'Hz'), eng(st.alias, 'Hz')) : t('dg_ok', eng(st.f, 'Hz'))}</p>` +
            outs([
              orow(t('dg_nyq'), eng(st.nyq, 'Hz'), 'fs ÷ 2'),
              orow(t('dg_levels'), nf(st.levels, 0), `2${'<sup>' + st.bits + '</sup>'}`),
              orow(t('dg_dyn'), `≈ ${nf(st.dyn, 1)} dB`, '6,02 · N + 1,76'),
              orow(t('dg_rate'), `${nf(st.rate / 1000, 1)} kbit/s`, `${nf(st.rate / 8000, 1)} kB/s`),
              orow(t('dg_size'), `${nf(st.bytes / 1e6, 2)} MB`, `${nf(st.bytes / 1024 ** 2, 2)} MiB · ${nf(st.sec)} s`, String(Math.round(st.bytes)), true),
            ]),
        ],
      ];
    },
    task: (st) => `${eng(st.sr, 'Hz')} · ${st.bits} Bit · ${st.ch} ch · ${nf(st.sec)} s`,
    steps(st) {
      const items = dig.items(st);
      return lineSteps(L().dg_intro, items, (i) => `<div class="smplwrap">${sampleSvg(st, i < 0 ? 1 : i < 1 ? 3 : 2)}</div>`);
    },
  };
  // #endregion

  // #region Tongenerator
  const tone = { osc: null, gain: null, an: null, raf: 0 };
  const fFromPos = (p) => Math.round(20 * 1000 ** (p / 1000));
  const posFromF = (f) => Math.round((Math.log(f / 20) / Math.log(1000)) * 1000);
  const volGain = (v) => (v / 100) ** 2 * 0.5;
  function noiseBuffer(a) {
    const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function toneStart(c) {
    const a = ac();
    a.resume();
    toneStop(true);
    tone.wave = c.wave;
    tone.gain = a.createGain();
    tone.gain.gain.value = 0;
    tone.an = a.createAnalyser();
    tone.an.fftSize = 4096;
    if (c.wave === 'noise') {
      tone.osc = a.createBufferSource();
      tone.osc.buffer = noiseBuffer(a);
      tone.osc.loop = true;
    } else {
      tone.osc = a.createOscillator();
      tone.osc.type = c.wave;
      tone.osc.frequency.value = +c.f;
    }
    tone.osc.connect(tone.gain).connect(tone.an).connect(a.destination);
    tone.osc.start();
    tone.gain.gain.setTargetAtTime(volGain(+c.vol), a.currentTime, 0.03);
    draw();
  }
  function toneStop(quick = false) {
    cancelAnimationFrame(tone.raf);
    if (!tone.osc) return;
    const { osc, gain } = tone;
    const a = ac();
    gain.gain.setTargetAtTime(0, a.currentTime, 0.02);
    osc.stop(a.currentTime + (quick ? 0.05 : 0.15));
    tone.osc = null;
  }
  function draw() {
    const sc = document.getElementById('scope');
    const sp = document.getElementById('spec');
    if (!tone.osc || !tone.an) return;
    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue('--accent').trim() || '#9aa7ff';
    const muted = css.getPropertyValue('--border').trim() || '#333';
    const prep = (cv) => {
      const dpr = devicePixelRatio || 1;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) (cv.width = Math.round(w * dpr)), (cv.height = Math.round(h * dpr));
      const g = cv.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = muted;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, h / 2);
      g.lineTo(w, h / 2);
      g.stroke();
      return [g, w, h];
    };
    if (sc) {
      const [g, w, h] = prep(sc);
      const d = new Float32Array(tone.an.fftSize);
      tone.an.getFloatTimeDomainData(d);
      let s0 = 0;
      for (let i = 1; i < d.length / 2; i++)
        if (d[i - 1] < 0 && d[i] >= 0) {
          s0 = i;
          break;
        }
      // ~3 Perioden zeigen, automatisch auf die Höhe skaliert
      const per = tone.wave === 'noise' ? 400 : Math.round((3 * ac().sampleRate) / tone.osc.frequency.value);
      const n = Math.max(64, Math.min(d.length - s0, per));
      let peak = 0.001;
      for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[s0 + i]));
      g.strokeStyle = accent;
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * w;
        const y = h / 2 - (d[s0 + i] / peak) * (h / 2 - 10);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
    if (sp) {
      const [g, w, h] = prep(sp);
      const d = new Float32Array(tone.an.frequencyBinCount);
      tone.an.getFloatFrequencyData(d);
      const nyq = ac().sampleRate / 2;
      g.fillStyle = accent;
      g.strokeStyle = accent;
      g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 1; i < d.length; i++) {
        const fq = (i * nyq) / d.length;
        if (fq < 20 || fq > 20000) continue;
        const x = (Math.log(fq / 20) / Math.log(1000)) * w;
        const y = h - Math.max(0, Math.min(1, (d[i] + 110) / 100)) * h;
        g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = css.getPropertyValue('--text-muted').trim() || '#888';
      g.font = '10px monospace';
      [50, 100, 500, 1000, 5000, 10000].forEach((fq) => g.fillText(fq >= 1000 ? fq / 1000 + 'k' : fq, (Math.log(fq / 20) / Math.log(1000)) * w + 2, h - 3));
    }
    tone.raf = requestAnimationFrame(draw);
  }
  /** Kleine Wellenform + Obertöne für den Rechenweg */
  function waveSvg(wave) {
    const fn = {
      sine: (p) => Math.sin(2 * Math.PI * p),
      square: (p) => (p % 1 < 0.5 ? 1 : -1),
      sawtooth: (p) => 2 * (p % 1) - 1,
      triangle: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
      noise: () => Math.random() * 2 - 1,
    }[wave];
    let d = '';
    for (let i = 0; i <= 240; i++) d += `${i ? 'L' : 'M'}${(10 + i).toFixed(1)} ${(50 - fn((i / 240) * 2 + 0.0001) * 36).toFixed(1)} `;
    const amp = (n) => (wave === 'sine' ? (n === 1 ? 1 : 0) : wave === 'square' ? (n % 2 ? 1 / n : 0) : wave === 'sawtooth' ? 1 / n : wave === 'triangle' ? (n % 2 ? 1 / (n * n) : 0) : 0.5 + Math.random() * 0.2);
    let bars = '';
    for (let n = 1; n <= 10; n++) {
      const hgt = amp(n) * 80;
      bars += `<rect x="${280 + (n - 1) * 20}" y="${90 - hgt}" width="14" height="${hgt}" class="bar"/><text x="${287 + (n - 1) * 20}" y="104" class="slbl">${n}f</text>`;
    }
    return `<svg class="wave" viewBox="0 0 490 108"><line x1="10" y1="50" x2="250" y2="50" class="axis"/><path d="${d}" class="sigl"/><line x1="276" y1="90" x2="484" y2="90" class="axis"/>${bars}</svg>`;
  }
  const toneM = {
    def: { wave: 'sine', f: '440', pos: String(posFromF(440)), vol: '30' },
    inputs: (c) =>
      row(labeled(t('tn_wave'), seg('wave', Object.entries(L().waves), c.wave))) +
      row(
        `<label class="field grow"><span>${t('tn_f')}: <b id="fOut">${nf(+c.f)} Hz</b></span><input type="range" min="0" max="1000" data-k="pos" value="${c.pos}"></label>`,
        field('f', t('tn_f'), c.f, { cls: '' }),
        `<label class="field"><span>${t('tn_vol')}: <b id="vOut">${c.vol} %</b></span><input type="range" min="0" max="100" data-k="vol" value="${c.vol}"></label>`,
      ) +
      ex([50, 100, 440, 1000, 4000, 10000, 15000].map((f) => [f >= 1000 ? `${f / 1000} kHz` : `${f} Hz`, { f: String(f), pos: String(posFromF(f)) }])) +
      `<p class="hint">${t('tn_warn')}</p>`,
    calc(c) {
      const f = pos(c.f);
      if (!f || f > 22000) return { error: t('e_pos') };
      return { f, wave: c.wave, vol: +c.vol };
    },
    live(c, k) {
      if (k === 'pos') {
        c.f = String(fFromPos(+c.pos));
        const inp = document.querySelector('[data-k="f"]');
        if (inp) inp.value = c.f;
      } else if (k === 'f' && pos(c.f)) {
        c.pos = String(posFromF(pos(c.f)));
        const r = document.querySelector('[data-k="pos"]');
        if (r) r.value = c.pos;
      }
      const fo = document.getElementById('fOut');
      if (fo && pos(c.f)) fo.textContent = `${nf(+c.f)} Hz`;
      const vo = document.getElementById('vOut');
      if (vo) vo.textContent = `${c.vol} %`;
      if (!tone.osc) return;
      const a = ac();
      if (c.wave !== tone.wave) return toneStart(c);
      if (pos(c.f) && tone.osc.frequency) tone.osc.frequency.setTargetAtTime(+c.f, a.currentTime, 0.02);
      tone.gain.gain.setTargetAtTime(volGain(+c.vol), a.currentTime, 0.03);
    },
    quick: (st) => [
      [
        `${L().waves[st.wave]}${st.wave === 'noise' ? '' : ` · ${nf(st.f)} Hz`}`,
        `<div class="row"><button class="btn primary" data-tone="1">${tone.osc ? t('tn_stop') : t('tn_start')}</button></div>
        <div class="scopes"><figure><figcaption>${t('tn_scope')}</figcaption><canvas id="scope"></canvas></figure><figure><figcaption>${t('tn_spec')} · 20 Hz – 20 kHz</figcaption><canvas id="spec"></canvas></figure></div>
        <div class="wavebox">${waveSvg(st.wave)}</div><p class="hint">${L().tn_h[st.wave]}</p>`,
      ],
    ],
    after(st, c, view) {
      if (tone.osc && view === 'quick') {
        cancelAnimationFrame(tone.raf);
        draw();
      }
    },
    click(e, c, full) {
      if (!e.target.closest('[data-tone]')) return;
      tone.osc ? toneStop() : toneStart(c);
      full();
    },
    leave: () => toneStop(),
    task: (st) => `${L().waves[st.wave]}${st.wave === 'noise' ? '' : ` · ${nf(st.f)} Hz`}`,
    steps(st) {
      const L_ = L();
      return [
        { html: board(`<div class="wavebox">${waveSvg('sine')}</div>`), text: L_.tn_intro },
        ...['sine', 'square', 'sawtooth', 'triangle', 'noise'].map((w) => ({ html: board(`<div class="wavebox">${waveSvg(w)}</div>${line(L_.waves[w], true)}`), text: L_.tn_h[w] })),
        { html: board(line(`20 Hz … 20 000 Hz`, true)), text: L_.tn_hear },
      ];
    },
  };
  addEventListener('pagehide', () => toneStop(true));
  // #endregion

  window.AudioLab = TVLab({ store: 'tv-audio', glyph: '♪', strings: STRINGS, modes: { db: dbm, freq, tempo, dig, tone: toneM } });
  Object.assign(window.AudioLab, { parseNote, nameOf });
})();
