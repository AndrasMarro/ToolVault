/* E-Lab · Elektrotechnik mit Rechenweg.
   Modi: Ohm & Leistung · Reihe/Parallel (R, C, L) · Farbcode · Spannungsteiler · LED-Vorwiderstand · RC-Glied.
   Werte dürfen SI-Vorsätze haben: 4k7, 4.7k, 100n, 20 mA, 2,2 µF. */
(() => {
  'use strict';
  const { esc } = TV;
  const { nf, sig, si, eng, field, select, seg, labeled, ex, row, board, line, orow, outs, lineSteps } = TVLab;
  const t = TV.t;
  const de = () => TV.lang === 'de';

  // #region Normreihen
  const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
  const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
  const SERIES = { E12, E24 };
  /** Nächster Normwert: 'near' = am nächsten, 'up' = nächstgrösserer (oder gleich) */
  function norm(x, ser = 'E12', how = 'near') {
    const list = SERIES[ser];
    const d = Math.floor(Math.log10(x) + 1e-9);
    const cand = [];
    for (const k of [d - 1, d, d + 1]) for (const m of list) cand.push(+(m * 10 ** k).toPrecision(3));
    if (how === 'up') return Math.min(...cand.filter((c) => c >= x * (1 - 1e-9)));
    return cand.reduce((a, b) => (Math.abs(Math.log(b / x)) < Math.abs(Math.log(a / x)) ? b : a));
  }
  const isNorm = (x, ser) => Math.abs(norm(x, ser) / x - 1) < 1e-6;
  // #endregion

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'E-Lab',
      kicker: '// e-lab · spannung · strom · widerstand',
      title: 'E-<span class="accent">Lab</span>',
      lead: 'Ohmsches Gesetz, Reihen- und Parallelschaltung, Widerstands-Farbcode, Spannungsteiler, LED-Vorwiderstand und RC-Glied – sofort ausgerechnet oder Schritt für Schritt erklärt. Werte gehen auch mit Vorsatz: 4k7, 100n, 20 mA.',
      m_ohm: 'Ohm & Leistung',
      m_net: 'Reihe / Parallel',
      m_color: 'Farbcode',
      m_div: 'Spannungsteiler',
      m_led: 'LED',
      m_rc: 'RC-Glied',
      e_pos: 'Bitte positive Zahlen eingeben (z. B. 4k7, 100n, 0,5).',
      clear: 'Leeren',
      given: 'gegeben',
      computed: 'berechnet',
      check: 'Probe',
      // Ohm
      o_U: 'Spannung U (V)',
      o_I: 'Strom I (A)',
      o_R: 'Widerstand R (Ω)',
      o_P: 'Leistung P (W)',
      o_hint: 'Genau zwei Felder ausfüllen, die anderen leer lassen – das Tool rechnet die fehlenden zwei aus.',
      o_two: (n) => `Bitte genau zwei Werte eingeben (gerade sind es ${n}).`,
      o_intro: '<b>Ohmsches Gesetz:</b> U = R · I. Die Spannung U (Volt) „drückt“ den Strom I (Ampere) durch den Widerstand R (Ohm). Dazu kommt die <b>Leistung</b> P = U · I (Watt). Mit zwei bekannten Grössen lassen sich die beiden anderen ausrechnen.',
      o_given: (a) => `Gegeben sind ${a}. Gesucht sind die beiden anderen Grössen.`,
      o_tri: 'Merkhilfe: Im Dreieck steht U oben, R und I unten. Halte die gesuchte Grösse zu – der Rest zeigt die Formel (oben ÷ unten, nebeneinander = mal).',
      o_step: (f, v) => `Formel <b>${f}</b> einsetzen → <b>${v}</b>.`,
      o_probe: 'Probe: Mit den Ergebnissen muss auch U = R · I und P = U · I aufgehen.',
      names: { U: 'Spannung', I: 'Strom', R: 'Widerstand', P: 'Leistung' },
      // Netz
      n_kind: 'Bauteil',
      n_R: 'Widerstände',
      n_C: 'Kondensatoren',
      n_L: 'Spulen',
      n_topo: 'Schaltung',
      n_ser: 'Reihe',
      n_par: 'Parallel',
      n_vals: 'Werte (mit Leerzeichen oder ; trennen)',
      n_total: 'Gesamtwert',
      n_one: 'Bitte mindestens einen Wert eingeben.',
      n_intro: (kind, topo) =>
        kind === 'C'
          ? topo === 'ser'
            ? '<b>Kondensatoren in Reihe</b> verhalten sich wie Widerstände parallel: Die Kehrwerte addieren sich. Die Gesamtkapazität ist <b>kleiner</b> als die kleinste einzelne.'
            : '<b>Kondensatoren parallel</b> addieren sich einfach – die Plattenfläche wird grösser. Die Gesamtkapazität ist <b>grösser</b> als die grösste einzelne.'
          : topo === 'ser'
            ? `<b>${kind === 'R' ? 'Widerstände' : 'Spulen'} in Reihe</b>: Der Strom fliesst durch alle nacheinander, die Werte addieren sich. Das Ergebnis ist <b>grösser</b> als der grösste einzelne Wert.`
            : `<b>${kind === 'R' ? 'Widerstände' : 'Spulen'} parallel</b>: Der Strom hat mehrere Wege. Die <b>Kehrwerte</b> addieren sich (1/R = 1/R₁ + 1/R₂ + …). Das Ergebnis ist <b>kleiner</b> als der kleinste einzelne Wert.`,
      n_sum: 'Alle Werte zusammenzählen.',
      n_inv: 'Von jedem Wert den Kehrwert bilden und die Kehrwerte addieren.',
      n_back: 'Zum Schluss den Kehrwert der Summe nehmen – das ist der Gesamtwert.',
      n_pq: 'Bei genau zwei Bauteilen geht es auch schneller: Produkt durch Summe.',
      n_cmp: (lo, hi) => `Plausibel? Das Ergebnis muss ${lo ? 'kleiner als der kleinste' : 'grösser als der grösste'} einzelne Wert sein ${hi}.`,
      // Farbcode
      c_dir: 'Richtung',
      c_v2b: 'Wert → Farben',
      c_b2v: 'Farben → Wert',
      c_val: 'Widerstand (Ω)',
      c_bands: 'Ringe',
      c_tol: 'Toleranz',
      c_band: (i) => `${i}. Ring`,
      c_mul: 'Multiplikator',
      c_none: 'ohne Ring',
      c_range: 'Bereich',
      c_norm: (s, v, ok) => (ok ? `✓ Normwert der Reihe ${s}` : `nächster ${s}-Normwert: ${v}`),
      c_round: (v) => `⚠ Mit diesen Ringen nicht exakt darstellbar – gerundet auf ${v}.`,
      c_low: 'Zu klein oder zu gross für den Farbcode (0,1 Ω … 999 GΩ).',
      c_intro: (n) => `<b>Farbcode:</b> Der Ring näher am Rand ist der erste. ${n === 4 ? 'Bei 4 Ringen: 2 Ziffern' : 'Bei 5 Ringen: 3 Ziffern'}, dann der <b>Multiplikator</b> (Anzahl Nullen bzw. × 10ⁿ), zuletzt etwas abgesetzt die <b>Toleranz</b>.`,
      c_s_ohm: (v, o) => `Den Wert in Ohm ohne Vorsatz schreiben: ${v} = <b>${o}</b>.`,
      c_s_dig: (d, cols) => `Die ersten Ziffern <b>${d}</b> werden zu Farben: ${cols}.`,
      c_s_mul: (d, e, col) => `Wie oft mit 10 malnehmen? ${d} × 10<sup>${e}</sup> → Multiplikator-Ring <b>${col}</b>.`,
      c_s_tol: (p, col) => `Toleranz ±${p} % → ${col}.`,
      c_s_read: (i, col, d) => `${i}. Ring <b>${col}</b> → Ziffer <b>${d}</b>.`,
      c_s_rmul: (col, e) => `Multiplikator <b>${col}</b> → × 10<sup>${e}</sup>.`,
      c_s_done: (v, lo, hi) => `Fertig: <b>${v}</b>. Wegen der Toleranz liegt der echte Wert irgendwo zwischen ${lo} und ${hi}.`,
      colors: ['schwarz', 'braun', 'rot', 'orange', 'gelb', 'grün', 'blau', 'violett', 'grau', 'weiss', 'gold', 'silber'],
      // Teiler
      d_Uin: 'Eingangsspannung U (V)',
      d_R1: 'R1 oben (Ω)',
      d_R2: 'R2 unten (Ω)',
      d_RL: 'Last RL an Uaus (Ω, optional)',
      d_out: 'Ausgangsspannung Uaus',
      d_intro: '<b>Spannungsteiler:</b> Zwei Widerstände in Reihe teilen die Spannung im Verhältnis ihrer Werte. Am unteren Widerstand R2 greift man Uaus ab: Uaus = U · R2 ÷ (R1 + R2).',
      d_load: 'Eine Last RL hängt parallel zu R2. Darum zuerst R2 und RL zusammenfassen (parallel).',
      d_sum: 'Gesamtwiderstand der Reihe: R1 + R2.',
      d_I: 'Strom durch beide Widerstände: I = U ÷ Rges (Ohmsches Gesetz).',
      d_U: 'Spannung an jedem Widerstand: U = R · I.',
      d_kir: 'Probe (Maschenregel): Die Teilspannungen ergeben zusammen wieder U.',
      d_drop: (p) => `Die Last zieht die Spannung um ${p} % herunter – je kleiner RL, desto stärker.`,
      // LED
      l_Us: 'Versorgung U (V)',
      l_Uf: 'LED-Spannung Uf (V)',
      l_I: 'LED-Strom I (A, z. B. 20m)',
      l_n: 'LEDs in Reihe',
      l_ser: 'Normreihe',
      l_R: 'Vorwiderstand',
      l_low: 'Die Versorgung ist zu klein: Sie muss grösser sein als die Summe der LED-Spannungen.',
      l_intro: '<b>Warum ein Vorwiderstand?</b> Eine LED hat fast keinen eigenen Widerstand. Ohne Begrenzung würde der Strom so lange steigen, bis sie kaputt ist. Der Vorwiderstand „verbraucht“ die übrige Spannung und begrenzt so den Strom.',
      l_s_rest: 'Spannung am Widerstand: Versorgung minus LED-Spannung(en).',
      l_s_R: 'Widerstand mit dem Ohmschen Gesetz: R = U ÷ I.',
      l_s_norm: (s) => `Diesen Wert gibt es selten zu kaufen. Nimm den <b>nächstgrösseren</b> Normwert aus ${s} – dann fliesst eher etwas weniger Strom, das ist sicher.`,
      l_s_Iact: 'Mit dem echten Widerstand neu rechnen: tatsächlicher Strom.',
      l_s_P: (w) => `Leistung am Widerstand: P = U · I. Mit Sicherheitsfaktor 2 reicht ein Widerstand mit <b>${w}</b>.`,
      l_rating: 'Belastbarkeit',
      // RC
      r_R: 'Widerstand R (Ω)',
      r_C: 'Kapazität C (F)',
      r_U0: 'Spannung U₀ (V)',
      r_t: 'Zeitpunkt t (s, optional)',
      r_dir: 'Vorgang',
      r_charge: 'Laden',
      r_dis: 'Entladen',
      r_tau: 'Zeitkonstante τ',
      r_full: '≈ voll (5 τ)',
      r_fg: 'Grenzfrequenz fg',
      r_Ut: (t) => `Spannung bei t = ${t}`,
      r_intro: '<b>RC-Glied:</b> Ein Kondensator lädt sich über einen Widerstand nicht sofort auf, sondern immer langsamer – nach einer e-Funktion. Das Tempo bestimmt die <b>Zeitkonstante τ = R · C</b>.',
      r_s_tau: 'τ ausrechnen: R mal C (Ohm × Farad = Sekunden).',
      r_s_tab: (ch) => (ch ? 'Nach 1 τ sind 63 % erreicht, nach 2 τ 86 %, nach 3 τ 95 % … nach 5 τ gilt der Kondensator als voll.' : 'Beim Entladen bleiben nach 1 τ noch 37 %, nach 2 τ 14 %, nach 3 τ 5 % … nach 5 τ gilt er als leer.'),
      r_s_t: (ch) => (ch ? 'Für einen beliebigen Zeitpunkt: U(t) = U₀ · (1 − e<sup>−t/τ</sup>).' : 'Für einen beliebigen Zeitpunkt: U(t) = U₀ · e<sup>−t/τ</sup>.'),
      r_s_fg: 'Als Filter (Tiefpass/Hochpass) liegt die Grenzfrequenz bei fg = 1 ÷ (2π · R · C). Dort ist das Signal auf 70,7 % (−3 dB) gesunken.',
      r_time: 'Zeit',
      r_pct: 'erreicht',
    },
    en: {
      pageTitle: 'E-Lab',
      kicker: '// e-lab · voltage · current · resistance',
      title: 'E-<span class="accent">Lab</span>',
      lead: "Ohm's law, series and parallel circuits, resistor colour code, voltage divider, LED resistor and RC circuit – calculated instantly or explained step by step. Prefixes work too: 4k7, 100n, 20 mA.",
      m_ohm: "Ohm & power",
      m_net: 'Series / parallel',
      m_color: 'Colour code',
      m_div: 'Voltage divider',
      m_led: 'LED',
      m_rc: 'RC circuit',
      e_pos: 'Please enter positive numbers (e.g. 4k7, 100n, 0.5).',
      clear: 'Clear',
      given: 'given',
      computed: 'computed',
      check: 'Check',
      o_U: 'Voltage U (V)',
      o_I: 'Current I (A)',
      o_R: 'Resistance R (Ω)',
      o_P: 'Power P (W)',
      o_hint: 'Fill in exactly two fields and leave the others empty – the tool works out the missing two.',
      o_two: (n) => `Please enter exactly two values (currently ${n}).`,
      o_intro: "<b>Ohm's law:</b> U = R · I. The voltage U (volts) “pushes” the current I (amperes) through the resistance R (ohms). Add <b>power</b> P = U · I (watts). With two known quantities you can work out the other two.",
      o_given: (a) => `Given: ${a}. We are looking for the other two.`,
      o_tri: 'Memory aid: U sits at the top of the triangle, R and I at the bottom. Cover the unknown – the rest shows the formula (top ÷ bottom, side by side = times).',
      o_step: (f, v) => `Use <b>${f}</b> → <b>${v}</b>.`,
      o_probe: 'Check: the results must also satisfy U = R · I and P = U · I.',
      names: { U: 'voltage', I: 'current', R: 'resistance', P: 'power' },
      n_kind: 'Component',
      n_R: 'Resistors',
      n_C: 'Capacitors',
      n_L: 'Inductors',
      n_topo: 'Circuit',
      n_ser: 'Series',
      n_par: 'Parallel',
      n_vals: 'Values (separate with spaces or ;)',
      n_total: 'Total',
      n_one: 'Please enter at least one value.',
      n_intro: (kind, topo) =>
        kind === 'C'
          ? topo === 'ser'
            ? '<b>Capacitors in series</b> behave like resistors in parallel: the reciprocals add up. The total capacitance is <b>smaller</b> than the smallest one.'
            : '<b>Capacitors in parallel</b> simply add up – the plate area grows. The total is <b>larger</b> than the largest one.'
          : topo === 'ser'
            ? `<b>${kind === 'R' ? 'Resistors' : 'Inductors'} in series</b>: the current flows through all of them in turn, so the values add up. The result is <b>larger</b> than the largest single value.`
            : `<b>${kind === 'R' ? 'Resistors' : 'Inductors'} in parallel</b>: the current has several paths. The <b>reciprocals</b> add up (1/R = 1/R₁ + 1/R₂ + …). The result is <b>smaller</b> than the smallest single value.`,
      n_sum: 'Add all values.',
      n_inv: 'Take the reciprocal of each value and add the reciprocals.',
      n_back: 'Finally take the reciprocal of the sum – that is the total.',
      n_pq: 'With exactly two parts there is a shortcut: product over sum.',
      n_cmp: (lo, hi) => `Plausible? The result has to be ${lo ? 'smaller than the smallest' : 'larger than the largest'} single value ${hi}.`,
      c_dir: 'Direction',
      c_v2b: 'Value → colours',
      c_b2v: 'Colours → value',
      c_val: 'Resistance (Ω)',
      c_bands: 'Bands',
      c_tol: 'Tolerance',
      c_band: (i) => `Band ${i}`,
      c_mul: 'Multiplier',
      c_none: 'no band',
      c_range: 'Range',
      c_norm: (s, v, ok) => (ok ? `✓ standard ${s} value` : `nearest ${s} value: ${v}`),
      c_round: (v) => `⚠ Not exactly possible with these bands – rounded to ${v}.`,
      c_low: 'Too small or too large for the colour code (0.1 Ω … 999 GΩ).',
      c_intro: (n) => `<b>Colour code:</b> the band closer to the edge is the first. ${n === 4 ? 'With 4 bands: 2 digits' : 'With 5 bands: 3 digits'}, then the <b>multiplier</b> (number of zeros, × 10ⁿ), and finally, set apart, the <b>tolerance</b>.`,
      c_s_ohm: (v, o) => `Write the value in ohms without prefix: ${v} = <b>${o}</b>.`,
      c_s_dig: (d, cols) => `The leading digits <b>${d}</b> become colours: ${cols}.`,
      c_s_mul: (d, e, col) => `How many times × 10? ${d} × 10<sup>${e}</sup> → multiplier band <b>${col}</b>.`,
      c_s_tol: (p, col) => `Tolerance ±${p} % → ${col}.`,
      c_s_read: (i, col, d) => `Band ${i} <b>${col}</b> → digit <b>${d}</b>.`,
      c_s_rmul: (col, e) => `Multiplier <b>${col}</b> → × 10<sup>${e}</sup>.`,
      c_s_done: (v, lo, hi) => `Done: <b>${v}</b>. Because of the tolerance the real value lies anywhere between ${lo} and ${hi}.`,
      colors: ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white', 'gold', 'silver'],
      d_Uin: 'Input voltage U (V)',
      d_R1: 'R1 top (Ω)',
      d_R2: 'R2 bottom (Ω)',
      d_RL: 'Load RL at Uout (Ω, optional)',
      d_out: 'Output voltage Uout',
      d_intro: '<b>Voltage divider:</b> two resistors in series split the voltage in the ratio of their values. Uout is taken across the bottom resistor R2: Uout = U · R2 ÷ (R1 + R2).',
      d_load: 'A load RL sits in parallel with R2. So first combine R2 and RL (parallel).',
      d_sum: 'Total resistance of the chain: R1 + R2.',
      d_I: "Current through both resistors: I = U ÷ Rtotal (Ohm's law).",
      d_U: 'Voltage across each resistor: U = R · I.',
      d_kir: "Check (Kirchhoff's voltage law): the partial voltages add up to U again.",
      d_drop: (p) => `The load pulls the voltage down by ${p} % – the smaller RL, the stronger the effect.`,
      l_Us: 'Supply U (V)',
      l_Uf: 'LED voltage Uf (V)',
      l_I: 'LED current I (A, e.g. 20m)',
      l_n: 'LEDs in series',
      l_ser: 'Series',
      l_R: 'Series resistor',
      l_low: 'Supply too low: it must be greater than the sum of the LED voltages.',
      l_intro: '<b>Why a resistor?</b> An LED has almost no resistance of its own. Without a limit the current would keep rising until it burns out. The resistor “uses up” the remaining voltage and so limits the current.',
      l_s_rest: 'Voltage across the resistor: supply minus LED voltage(s).',
      l_s_R: "Resistance with Ohm's law: R = U ÷ I.",
      l_s_norm: (s) => `You rarely can buy that exact value. Pick the <b>next larger</b> standard value from ${s} – a bit less current flows, which is safe.`,
      l_s_Iact: 'Recalculate with the real resistor: actual current.',
      l_s_P: (w) => `Power in the resistor: P = U · I. With a safety factor of 2 a <b>${w}</b> resistor is enough.`,
      l_rating: 'Power rating',
      r_R: 'Resistance R (Ω)',
      r_C: 'Capacitance C (F)',
      r_U0: 'Voltage U₀ (V)',
      r_t: 'Time t (s, optional)',
      r_dir: 'Process',
      r_charge: 'Charge',
      r_dis: 'Discharge',
      r_tau: 'Time constant τ',
      r_full: '≈ full (5 τ)',
      r_fg: 'Cut-off frequency fc',
      r_Ut: (t) => `Voltage at t = ${t}`,
      r_intro: '<b>RC circuit:</b> a capacitor does not charge instantly through a resistor but slower and slower – following an exponential curve. The speed is set by the <b>time constant τ = R · C</b>.',
      r_s_tau: 'Work out τ: R times C (ohms × farads = seconds).',
      r_s_tab: (ch) => (ch ? 'After 1 τ it reaches 63 %, after 2 τ 86 %, after 3 τ 95 % … after 5 τ the capacitor counts as full.' : 'When discharging, 37 % is left after 1 τ, 14 % after 2 τ, 5 % after 3 τ … after 5 τ it counts as empty.'),
      r_s_t: (ch) => (ch ? 'For any time: U(t) = U₀ · (1 − e<sup>−t/τ</sup>).' : 'For any time: U(t) = U₀ · e<sup>−t/τ</sup>.'),
      r_s_fg: 'As a filter (low-pass/high-pass) the cut-off frequency is fc = 1 ÷ (2π · R · C). There the signal has dropped to 70.7 % (−3 dB).',
      r_time: 'Time',
      r_pct: 'reached',
    },
  };
  const L = () => STRINGS[TV.lang] || STRINGS.en;
  /** Positive Zahl mit Vorsatz oder null */
  const pos = (s) => {
    const x = si(s);
    return x !== null && x > 0 ? x : null;
  };
  // #endregion

  // #region Ohm
  const UNIT = { U: 'V', I: 'A', R: 'Ω', P: 'W' };
  const f = (v, k) => eng(v[k], UNIT[k]);
  /** Je Paar bekannter Grössen: Formel, Einsetzen, Wert */
  const OHM = {
    IU: { R: (v) => ['R = U ÷ I', `${f(v, 'U')} ÷ ${f(v, 'I')}`, v.U / v.I], P: (v) => ['P = U · I', `${f(v, 'U')} · ${f(v, 'I')}`, v.U * v.I] },
    RU: { I: (v) => ['I = U ÷ R', `${f(v, 'U')} ÷ ${f(v, 'R')}`, v.U / v.R], P: (v) => ['P = U² ÷ R', `(${f(v, 'U')})² ÷ ${f(v, 'R')}`, (v.U * v.U) / v.R] },
    PU: { I: (v) => ['I = P ÷ U', `${f(v, 'P')} ÷ ${f(v, 'U')}`, v.P / v.U], R: (v) => ['R = U² ÷ P', `(${f(v, 'U')})² ÷ ${f(v, 'P')}`, (v.U * v.U) / v.P] },
    IR: { U: (v) => ['U = R · I', `${f(v, 'R')} · ${f(v, 'I')}`, v.R * v.I], P: (v) => ['P = I² · R', `(${f(v, 'I')})² · ${f(v, 'R')}`, v.I * v.I * v.R] },
    IP: { U: (v) => ['U = P ÷ I', `${f(v, 'P')} ÷ ${f(v, 'I')}`, v.P / v.I], R: (v) => ['R = P ÷ I²', `${f(v, 'P')} ÷ (${f(v, 'I')})²`, v.P / (v.I * v.I)] },
    PR: { U: (v) => ['U = √(P · R)', `√(${f(v, 'P')} · ${f(v, 'R')})`, Math.sqrt(v.P * v.R)], I: (v) => ['I = √(P ÷ R)', `√(${f(v, 'P')} ÷ ${f(v, 'R')})`, Math.sqrt(v.P / v.R)] },
  };
  /** Formeldreieck U / R · I, gesuchte Grösse hervorgehoben */
  function triangle(target) {
    const hl = (k) => (k === target ? 'on' : '');
    return `<svg class="tri" viewBox="0 0 200 150" role="img" aria-label="U = R · I">
      <path d="M100 8 L192 142 L8 142 Z" class="tri-edge"/><line x1="40" y1="92" x2="160" y2="92" class="tri-edge"/><line x1="100" y1="92" x2="100" y2="142" class="tri-edge"/>
      <circle cx="100" cy="62" r="22" class="tri-c ${hl('U')}"/><text x="100" y="72" class="tri-t">U</text>
      <circle cx="66" cy="118" r="20" class="tri-c ${hl('R')}"/><text x="66" y="127" class="tri-t">R</text>
      <circle cx="134" cy="118" r="20" class="tri-c ${hl('I')}"/><text x="134" y="127" class="tri-t">I</text></svg>`;
  }
  const ohm = {
    def: { U: '12', I: '0.5', R: '', P: '' },
    inputs: (c) =>
      row(field('U', t('o_U'), c.U, { cls: '' }), field('I', t('o_I'), c.I, { cls: '' }), field('R', t('o_R'), c.R, { cls: '' }), field('P', t('o_P'), c.P, { cls: '' })) +
      `<p class="hint">${t('o_hint')}</p>` +
      ex([
        ['12 V · 0,5 A', { U: '12', I: '0.5', R: '', P: '' }],
        ['9 V · 330 Ω', { U: '9', I: '', R: '330', P: '' }],
        [de() ? 'Wasserkocher 230 V · 2 kW' : 'Kettle 230 V · 2 kW', { U: '230', I: '', R: '', P: '2k' }],
        ['5 V · 20 mA', { U: '5', I: '20m', R: '', P: '' }],
        [t('clear'), { U: '', I: '', R: '', P: '' }],
      ]),
    calc(c) {
      const v = {};
      for (const k of 'UIRP') {
        if (String(c[k]).trim() === '') continue;
        const x = pos(c[k]);
        if (x === null) return { error: t('e_pos') };
        v[k] = x;
      }
      const given = Object.keys(v);
      if (given.length !== 2) return { error: t('o_two', given.length) };
      const pair = given.slice().sort().join('');
      const lines = Object.entries(OHM[pair]).map(([k, fn]) => {
        const [form, sub, val] = fn(v);
        return { k, form, sub, val };
      });
      lines.forEach((l) => (v[l.k] = l.val));
      return { v, given, lines };
    },
    quick: (st) => [
      [
        `U ${eng(st.v.U, 'V')} · I ${eng(st.v.I, 'A')} · R ${eng(st.v.R, 'Ω')} · P ${eng(st.v.P, 'W')}`,
        `<div class="ohmgrid">${triangle(st.lines[0].k)}<div>${st.lines.map((l) => line(`${l.form} = ${l.sub} = <b>${eng(l.val, UNIT[l.k])}</b>`)).join('')}</div></div>` +
          outs('UIRP'.split('').map((k) => orow(`${k} · ${L().names[k]}`, eng(st.v[k], UNIT[k]), st.given.includes(k) ? t('given') : t('computed'), String(+st.v[k].toPrecision(6)), !st.given.includes(k)))),
      ],
    ],
    task: (st) => st.given.map((k) => `${k} = ${eng(st.v[k], UNIT[k])}`).join(' · '),
    steps(st) {
      const L_ = L();
      const items = [{ line: st.given.map((k) => `${k} = ${eng(st.v[k], UNIT[k])}`).join(' · '), text: L_.o_given(st.given.map((k) => `${L_.names[k]} ${k}`).join(de() ? ' und ' : ' and ')) }];
      st.lines.forEach((l) => items.push({ line: `${l.form} = ${l.sub} = <b>${eng(l.val, UNIT[l.k])}</b>`, text: (l.k !== 'P' && l.form.match(/^[UIR] = [UIR] [÷·] [UIR]$/) ? L_.o_tri + ' ' : '') + L_.o_step(l.form, eng(l.val, UNIT[l.k])) }));
      const v = st.v;
      items.push({ line: `${t('check')}: R · I = ${eng(v.R * v.I, 'V')} ✓ · U · I = ${eng(v.U * v.I, 'W')} ✓`, text: L_.o_probe });
      const pic = (i) => {
        const k = i >= 1 && i <= st.lines.length ? st.lines[i - 1].k : '';
        return triangle(k === 'P' ? '' : k);
      };
      return lineSteps(L_.o_intro, items, pic);
    },
  };
  // #endregion

  // #region Reihe / Parallel
  const KU = { R: 'Ω', C: 'F', L: 'H' };
  const splitVals = (s) =>
    String(s)
      .split(/[;\n\s]+|,\s+/)
      .map((x) => x.trim())
      .filter(Boolean);
  /** Schaltplan-Symbol an Position x,y (Mitte), Breite 48 */
  function sym(kind, x, y) {
    if (kind === 'R') return `<rect x="${x - 20}" y="${y - 8}" width="40" height="16" rx="2" class="sym"/>`;
    if (kind === 'C') return `<line x1="${x - 24}" y1="${y}" x2="${x - 4}" y2="${y}" class="wire"/><line x1="${x + 4}" y1="${y}" x2="${x + 24}" y2="${y}" class="wire"/><line x1="${x - 4}" y1="${y - 13}" x2="${x - 4}" y2="${y + 13}" class="plate"/><line x1="${x + 4}" y1="${y - 13}" x2="${x + 4}" y2="${y + 13}" class="plate"/>`;
    return `<path d="M${x - 20} ${y} a5 6 0 0 1 10 0 a5 6 0 0 1 10 0 a5 6 0 0 1 10 0 a5 6 0 0 1 10 0" class="sym coil"/>`;
  }
  function netSvg(kind, topo, vals) {
    const n = vals.length;
    const lbl = (x, y, v, i) => `<text x="${x}" y="${y}" class="slbl">${kind}${n > 1 ? sub(i + 1) : ''} ${esc(eng(v, KU[kind], 3))}</text>`;
    if (topo === 'ser') {
      const W = 40 + n * 92;
      let s = `<line x1="10" y1="40" x2="${W - 10}" y2="40" class="wire"/><circle cx="10" cy="40" r="4" class="pin"/><circle cx="${W - 10}" cy="40" r="4" class="pin"/>`;
      vals.forEach((v, i) => {
        const x = 66 + i * 92;
        s += `<rect x="${x - 26}" y="30" width="52" height="20" class="gap"/>${sym(kind, x, 40)}${lbl(x, 76, v, i)}`;
      });
      return `<svg class="net" viewBox="0 0 ${W} 86" style="max-width:${W}px">${s}</svg>`;
    }
    const H = 20 + n * 54;
    let s = `<line x1="10" y1="${H / 2}" x2="50" y2="${H / 2}" class="wire"/><line x1="270" y1="${H / 2}" x2="310" y2="${H / 2}" class="wire"/><line x1="50" y1="30" x2="50" y2="${H - 30 + 0}" class="wire"/><line x1="270" y1="30" x2="270" y2="${H - 30}" class="wire"/><circle cx="10" cy="${H / 2}" r="4" class="pin"/><circle cx="310" cy="${H / 2}" r="4" class="pin"/>`;
    vals.forEach((v, i) => {
      const y = 30 + i * 54;
      s += `<line x1="50" y1="${y}" x2="270" y2="${y}" class="wire"/><rect x="104" y="${y - 10}" width="52" height="20" class="gap"/>${sym(kind, 130, y)}${lbl(214, y + 4, v, i)}`;
    });
    return `<svg class="net" viewBox="0 0 320 ${H}" style="max-width:320px">${s}</svg>`;
  }
  const sub = (i) => String(i).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const net = {
    def: { kind: 'R', topo: 'par', vals: '100 220 330' },
    inputs: (c) =>
      row(
        labeled(t('n_kind'), seg('kind', [['R', t('n_R')], ['C', t('n_C')], ['L', t('n_L')]], c.kind)),
        labeled(t('n_topo'), seg('topo', [['ser', t('n_ser')], ['par', t('n_par')]], c.topo)),
      ) +
      row(field('vals', t('n_vals'), c.vals, { mode: 'text' })) +
      ex([
        ['100 · 220 · 330 Ω', { kind: 'R', vals: '100 220 330' }],
        ['2 × 1 kΩ', { kind: 'R', vals: '1k 1k' }],
        ['4k7 · 10k', { kind: 'R', vals: '4k7 10k' }],
        ['100 nF · 220 nF', { kind: 'C', vals: '100n 220n' }],
        ['10 mH · 22 mH', { kind: 'L', vals: '10m 22m' }],
      ]),
    calc(c) {
      const raw = splitVals(c.vals);
      if (!raw.length) return { error: t('n_one') };
      if (raw.length > 12) return { error: '≤ 12' };
      const vals = raw.map(pos);
      if (vals.some((v) => v === null)) return { error: t('e_pos') };
      const recip = (c.kind === 'C') === (c.topo === 'ser');
      const total = recip ? 1 / vals.reduce((a, v) => a + 1 / v, 0) : vals.reduce((a, v) => a + v, 0);
      return { vals, recip, total, kind: c.kind, topo: c.topo };
    },
    quick(st) {
      const u = KU[st.kind];
      const nm = (i) => `${st.kind}${sub(i + 1)}`;
      const lines = st.recip
        ? [
            `1/${st.kind} = ${st.vals.map((v, i) => `1/${nm(i)}`).join(' + ')}`,
            `1/${st.kind} = ${st.vals.map((v) => `1/${eng(v, u, 3)}`).join(' + ')} = ${sig(st.vals.reduce((a, v) => a + 1 / v, 0), 5)} 1/${u}`,
            `${st.kind} = <b>${eng(st.total, u)}</b>`,
          ]
        : [`${st.kind} = ${st.vals.map((v, i) => nm(i)).join(' + ')}`, `${st.kind} = ${st.vals.map((v) => eng(v, u, 3)).join(' + ')} = <b>${eng(st.total, u)}</b>`];
      if (st.recip && st.vals.length === 2) lines.push(`${st.kind} = (${nm(0)} · ${nm(1)}) ÷ (${nm(0)} + ${nm(1)}) = <b>${eng(st.total, u)}</b>`);
      return [[`${t('n_total')}: ${eng(st.total, u)}`, `<div class="netwrap">${netSvg(st.kind, st.topo, st.vals)}</div>${lines.map((l) => line(l)).join('')}${outs([orow(t('n_total'), eng(st.total, u, 5), '', String(+st.total.toPrecision(6)), true)])}`]];
    },
    task: (st) => `${st.topo === 'ser' ? t('n_ser') : t('n_par')} · ${st.vals.map((v) => eng(v, KU[st.kind], 3)).join(' · ')}`,
    steps(st) {
      const L_ = L();
      const u = KU[st.kind];
      const items = [];
      if (st.recip) {
        const s = st.vals.reduce((a, v) => a + 1 / v, 0);
        items.push({ line: `1/${st.kind} = ${st.vals.map((v) => `1/${eng(v, u, 3)}`).join(' + ')}`, text: L_.n_inv });
        items.push({ line: `1/${st.kind} = ${st.vals.map((v) => sig(1 / v, 4)).join(' + ')} = <b>${sig(s, 5)}</b> 1/${u}`, text: L_.n_inv });
        items.push({ line: `${st.kind} = 1 ÷ ${sig(s, 5)} = <b>${eng(st.total, u)}</b>`, text: L_.n_back });
        if (st.vals.length === 2) {
          const [a, b] = st.vals;
          items.push({ line: `${st.kind} = (${eng(a, u, 3)} · ${eng(b, u, 3)}) ÷ (${eng(a, u, 3)} + ${eng(b, u, 3)}) = <b>${eng(st.total, u)}</b>`, text: L_.n_pq });
        }
        items.push({ line: `${eng(st.total, u)} &lt; ${eng(Math.min(...st.vals), u, 3)} ✓`, text: L_.n_cmp(true, `(${eng(Math.min(...st.vals), u, 3)})`) });
      } else {
        items.push({ line: `${st.kind} = ${st.vals.map((v) => eng(v, u, 3)).join(' + ')} = <b>${eng(st.total, u)}</b>`, text: L_.n_sum });
        items.push({ line: `${eng(st.total, u)} &gt; ${eng(Math.max(...st.vals), u, 3)} ✓`, text: L_.n_cmp(false, `(${eng(Math.max(...st.vals), u, 3)})`) });
      }
      return lineSteps(L_.n_intro(st.kind, st.topo), items, () => `<div class="netwrap">${netSvg(st.kind, st.topo, st.vals)}</div>`);
    },
  };
  // #endregion

  // #region Farbcode
  const HEX = ['#1b1b1b', '#7b4a26', '#d32f2f', '#f57c00', '#fbc02d', '#2e8b3e', '#1f6fd1', '#7e3fb0', '#8d8d8d', '#f4f4f4', '#c9a227', '#c3c7cc'];
  const TOL = [
    ['1', 1],
    ['2', 2],
    ['0.5', 5],
    ['0.25', 6],
    ['0.1', 7],
    ['0.05', 8],
    ['5', 10],
    ['10', 11],
    ['20', -1],
  ];
  const tolIdx = (p) => (TOL.find(([v]) => v === String(p)) || TOL[6])[1];
  const mulIdx = (e) => (e === -1 ? 10 : e === -2 ? 11 : e);
  const cname = (i) => (i < 0 ? t('c_none') : L().colors[i]);
  /** Ringe → Widerstands-Bild mit Beschriftung unter jedem Ring; null = noch leer */
  function resistor(bands) {
    const n = bands.length;
    const W = 340;
    const xs = bands.map((_, i) => (i < n - 1 ? 104 + i * 30 : 244));
    let s = `<line x1="8" y1="50" x2="${W - 8}" y2="50" class="lead"/><rect x="80" y="26" width="180" height="48" rx="20" class="body"/>`;
    bands.forEach((b, i) => {
      const x = xs[i];
      if (b === null) s += `<rect x="${x - 7}" y="26" width="14" height="48" class="band empty"/>`;
      else if (b < 0) s += `<rect x="${x - 7}" y="26" width="14" height="48" class="band empty"/>`;
      else s += `<rect x="${x - 7}" y="26" width="14" height="48" fill="${HEX[b]}" class="band"/>`;
      if (b !== null) s += `<text x="${x}" y="${i % 2 ? 108 : 94}" class="blbl">${esc(cname(b))}</text><line x1="${x}" y1="76" x2="${x}" y2="${i % 2 ? 97 : 83}" class="btick"/>`;
    });
    return `<svg class="res" viewBox="0 0 ${W} 116" role="img" aria-label="${esc(bands.map((b) => (b === null ? '?' : cname(b))).join(', '))}">${s}</svg>`;
  }
  const color = {
    def: { dir: 'v2b', val: '4k7', tol: '5', n: '4', d1: '4', d2: '7', d3: '0', mul: '2', tl: '5' },
    inputs(c) {
      const top = row(labeled(t('c_dir'), seg('dir', [['v2b', t('c_v2b')], ['b2v', t('c_b2v')]], c.dir)), labeled(t('c_bands'), seg('n', [['4', '4'], ['5', '5']], c.n)));
      const tolSel = (k, cur) => select(k, t('c_tol'), TOL.map(([v, ci]) => [v, `±${nf(+v)} % · ${cname(ci)}`]), cur);
      if (c.dir === 'v2b') return top + row(field('val', t('c_val'), c.val, { mode: 'text' }), tolSel('tol', c.tol)) + ex(['220', '4k7', '10k', '1M', '0R47', '330k'].map((v) => [v + ' Ω', { val: v }]));
      const dig = (k, i) => select(k, t('c_band', i), L().colors.slice(0, 10).map((nm, d) => [String(d), `${d} · ${nm}`]), c[k]);
      const muls = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((e) => [String(e), `×10${e < 0 || e > 1 ? sup(e) : e === 1 ? '' : '⁰'} · ${cname(mulIdx(e))}`]);
      return top + row(dig('d1', 1), dig('d2', 2), c.n === '5' ? dig('d3', 3) : '', select('mul', t('c_mul'), muls, c.mul), tolSel('tl', c.tl));
    },
    calc(c) {
      const nd = c.n === '5' ? 3 : 2;
      if (c.dir === 'v2b') {
        const x = pos(c.val);
        if (x === null) return { error: t('e_pos') };
        let e = Math.floor(Math.log10(x) + 1e-9) - (nd - 1);
        let m = Math.round(x / 10 ** e);
        if (m >= 10 ** nd) (m = Math.round(m / 10)), e++;
        if (e < -2 || e > 9) return { error: t('c_low') };
        const v = m * 10 ** e;
        const digits = String(m).padStart(nd, '0').split('').map(Number);
        return { nd, digits, e, v, x, exact: Math.abs(v / x - 1) < 1e-9, tol: c.tol };
      }
      const digits = [c.d1, c.d2, c.d3].slice(0, nd).map(Number);
      const e = +c.mul;
      const m = +digits.join('');
      return { nd, digits, e, v: m * 10 ** e, x: m * 10 ** e, exact: true, tol: c.tl, read: true };
    },
    quick(st) {
      const bands = [...st.digits, mulIdx(st.e), tolIdx(st.tol)];
      const tl = +st.tol / 100;
      const v = +st.v.toPrecision(6);
      const tbl = `<table class="htable bands"><thead><tr><th>${de() ? 'Ring' : 'Band'}</th><th>${de() ? 'Farbe' : 'Colour'}</th><th>${de() ? 'Bedeutung' : 'Meaning'}</th></tr></thead><tbody>${bands
        .map((b, i) => {
          const what = i < st.nd ? `${de() ? 'Ziffer' : 'digit'} ${st.digits[i]}` : i === st.nd ? `× 10${sup(st.e)} = × ${nf(10 ** st.e, 2)}` : `±${nf(+st.tol)} %`;
          return `<tr><td>${i + 1}</td><td><span class="sw" style="background:${b < 0 ? 'transparent' : HEX[b]}"></span> ${esc(cname(b))}</td><td>${what}</td></tr>`;
        })
        .join('')}</tbody></table>`;
      return [
        [
          `${eng(v, 'Ω')} ±${nf(+st.tol)} %`,
          `<div class="netwrap">${resistor(bands)}</div>${st.exact ? '' : `<p class="msg bad">${t('c_round', eng(v, 'Ω'))}</p>`}${tbl}` +
            outs([
              orow(de() ? 'Wert' : 'Value', eng(v, 'Ω', 5), `${nf(v, 3)} Ω`, String(v), true),
              orow(t('c_range'), `${eng(v * (1 - tl), 'Ω')} … ${eng(v * (1 + tl), 'Ω')}`),
              orow('E12', t('c_norm', 'E12', eng(norm(v, 'E12'), 'Ω'), isNorm(v, 'E12'))),
              orow('E24', t('c_norm', 'E24', eng(norm(v, 'E24'), 'Ω'), isNorm(v, 'E24'))),
            ]),
        ],
      ];
    },
    task: (st) => (st.read ? `${[...st.digits, mulIdx(st.e), tolIdx(st.tol)].map(cname).join(' · ')}` : `${eng(st.x, 'Ω')} ±${nf(+st.tol)} %`),
    steps(st) {
      const L_ = L();
      const all = [...st.digits, mulIdx(st.e), tolIdx(st.tol)];
      const pic = (k) => `<div class="netwrap">${resistor(all.map((b, i) => (i < k ? b : null)))}</div>`;
      const v = +st.v.toPrecision(6);
      const tl = +st.tol / 100;
      const mantissa = st.digits.join('');
      const steps = [{ html: board(pic(0)), text: L_.c_intro(st.nd + 2) }];
      if (st.read) {
        st.digits.forEach((d, i) => steps.push({ html: board(pic(i + 1) + line(`${mantissa.slice(0, i + 1)}`, true)), text: L_.c_s_read(i + 1, cname(d), d) }));
        steps.push({ html: board(pic(st.nd + 1) + line(`${mantissa} × 10${sup(st.e)} = <b>${nf(v, 3)} Ω</b>`, true)), text: L_.c_s_rmul(cname(mulIdx(st.e)), st.e) });
      } else {
        steps.push({ html: board(pic(0) + line(`${eng(st.x, 'Ω')} = <b>${nf(st.x, 3)} Ω</b>`, true)), text: L_.c_s_ohm(eng(st.x, 'Ω'), `${nf(st.x, 3)} Ω`) + (st.exact ? '' : ' ' + L_.c_round(eng(v, 'Ω'))) });
        steps.push({ html: board(pic(st.nd) + line(`${st.digits.map((d) => `${d} → ${cname(d)}`).join(' · ')}`, true)), text: L_.c_s_dig(mantissa, st.digits.map(cname).join(', ')) });
        steps.push({ html: board(pic(st.nd + 1) + line(`${nf(v, 3)} = ${mantissa} × 10${sup(st.e)}`, true)), text: L_.c_s_mul(mantissa, st.e, cname(mulIdx(st.e))) });
      }
      steps.push({ html: board(pic(st.nd + 2) + line(`±${nf(+st.tol)} % → ${cname(tolIdx(st.tol))}`, true)), text: L_.c_s_tol(nf(+st.tol), cname(tolIdx(st.tol))) });
      steps.push({ html: board(pic(st.nd + 2) + line(`<b>${eng(v, 'Ω')}</b> ±${nf(+st.tol)} % → ${eng(v * (1 - tl), 'Ω')} … ${eng(v * (1 + tl), 'Ω')}`, true)), text: L_.c_s_done(eng(v, 'Ω'), eng(v * (1 - tl), 'Ω'), eng(v * (1 + tl), 'Ω')) });
      return steps;
    },
  };
  const sup = (n) => `<sup>${n}</sup>`;
  // #endregion

  // #region Spannungsteiler
  function divSvg(st) {
    const v = (x) => esc(eng(x, 'V', 3));
    const r = (x) => esc(eng(x, 'Ω', 3));
    return `<svg class="net div" viewBox="0 0 360 220" style="max-width:360px">
      <line x1="40" y1="20" x2="160" y2="20" class="wire"/><line x1="40" y1="200" x2="280" y2="200" class="wire"/>
      <line x1="160" y1="20" x2="160" y2="200" class="wire"/>
      <rect x="150" y="40" width="20" height="50" class="sym" /><rect x="150" y="130" width="20" height="50" class="sym"/>
      <text x="182" y="62" class="slbl l">R1 ${r(st.R1)}</text><text x="182" y="78" class="slbl l v">U1 = ${v(st.U1)}</text>
      <text x="182" y="152" class="slbl l">R2 ${r(st.R2)}</text><text x="182" y="168" class="slbl l v">U2 = ${v(st.U2)}</text>
      <circle cx="40" cy="20" r="4" class="pin"/><circle cx="40" cy="200" r="4" class="pin"/>
      <path d="M40 34 V186" class="arrow"/><text x="30" y="114" class="slbl r">U ${v(st.Uin)}</text>
      <line x1="160" y1="110" x2="280" y2="110" class="wire"/>
      ${st.RL ? `<line x1="280" y1="110" x2="280" y2="130" class="wire"/><rect x="270" y="130" width="20" height="50" class="sym"/><line x1="280" y1="180" x2="280" y2="200" class="wire"/><text x="298" y="160" class="slbl l">RL ${r(st.RL)}</text>` : `<circle cx="280" cy="110" r="4" class="pin"/><circle cx="280" cy="200" r="4" class="pin"/><path d="M280 122 V188" class="arrow"/><text x="292" y="160" class="slbl l v">Uaus</text>`}</svg>`;
  }
  const div = {
    def: { Uin: '12', R1: '10k', R2: '4k7', RL: '' },
    inputs: (c) =>
      row(field('Uin', t('d_Uin'), c.Uin, { cls: '' }), field('R1', t('d_R1'), c.R1, { cls: '' }), field('R2', t('d_R2'), c.R2, { cls: '' }), field('RL', t('d_RL'), c.RL, { cls: '' })) +
      ex([
        ['12 V · 10k / 4k7', { Uin: '12', R1: '10k', R2: '4k7', RL: '' }],
        ['5 V → 3,3 V', { Uin: '5', R1: '1k', R2: '2k', RL: '' }],
        [de() ? 'mit Last 10k' : 'with 10k load', { Uin: '12', R1: '10k', R2: '10k', RL: '10k' }],
      ]),
    calc(c) {
      const Uin = pos(c.Uin);
      const R1 = pos(c.R1);
      const R2 = pos(c.R2);
      const RL = String(c.RL).trim() ? pos(c.RL) : 0;
      if (!Uin || !R1 || !R2 || RL === null) return { error: t('e_pos') };
      const R2e = RL ? (R2 * RL) / (R2 + RL) : R2;
      const Rg = R1 + R2e;
      const I = Uin / Rg;
      const free = (Uin * R2) / (R1 + R2);
      return { Uin, R1, R2, RL, R2e, Rg, I, U1: I * R1, U2: I * R2e, free };
    },
    items(st) {
      const L_ = L();
      const items = [];
      if (st.RL) items.push({ line: `R2 ∥ RL = (${eng(st.R2, 'Ω', 3)} · ${eng(st.RL, 'Ω', 3)}) ÷ (${eng(st.R2, 'Ω', 3)} + ${eng(st.RL, 'Ω', 3)}) = <b>${eng(st.R2e, 'Ω')}</b>`, text: L_.d_load });
      items.push({ line: `Rges = ${eng(st.R1, 'Ω', 3)} + ${eng(st.R2e, 'Ω', 4)} = <b>${eng(st.Rg, 'Ω')}</b>`, text: L_.d_sum });
      items.push({ line: `I = ${eng(st.Uin, 'V')} ÷ ${eng(st.Rg, 'Ω')} = <b>${eng(st.I, 'A')}</b>`, text: L_.d_I });
      items.push({ line: `U1 = ${eng(st.R1, 'Ω', 3)} · ${eng(st.I, 'A')} = <b>${eng(st.U1, 'V')}</b> · U2 = ${eng(st.R2e, 'Ω')} · ${eng(st.I, 'A')} = <b>${eng(st.U2, 'V')}</b>`, text: L_.d_U });
      items.push({ line: `U1 + U2 = ${eng(st.U1, 'V')} + ${eng(st.U2, 'V')} = ${eng(st.U1 + st.U2, 'V')} ✓`, text: L_.d_kir + (st.RL ? ' ' + L_.d_drop(nf((1 - st.U2 / st.free) * 100, 1)) : '') });
      return items;
    },
    quick(st) {
      return [
        [
          `${t('d_out')}: ${eng(st.U2, 'V')}`,
          `<div class="netwrap">${divSvg(st)}</div>${div.items(st).map((i) => line(i.line)).join('')}` +
            outs([orow(t('d_out'), eng(st.U2, 'V', 5), `${nf((st.U2 / st.Uin) * 100, 2)} % · U`, String(+st.U2.toPrecision(6)), true), orow('I', eng(st.I, 'A', 4)), st.RL ? orow(de() ? 'ohne Last' : 'unloaded', eng(st.free, 'V', 4)) : '']),
        ],
      ];
    },
    task: (st) => `${eng(st.Uin, 'V')} · R1 ${eng(st.R1, 'Ω', 3)} · R2 ${eng(st.R2, 'Ω', 3)}${st.RL ? ` · RL ${eng(st.RL, 'Ω', 3)}` : ''}`,
    steps: (st) => lineSteps(L().d_intro, div.items(st), () => `<div class="netwrap">${divSvg(st)}</div>`),
  };
  // #endregion

  // #region LED
  const RATINGS = [0.125, 0.25, 0.5, 1, 2, 5];
  const watt = (w) => (w < 1 ? `${{ 0.125: '⅛', 0.25: '¼', 0.5: '½' }[w]} W` : `${w} W`);
  const led = {
    def: { Us: '5', Uf: '2', I: '20m', n: '1', ser: 'E12' },
    inputs: (c) =>
      row(field('Us', t('l_Us'), c.Us, { cls: '' }), field('Uf', t('l_Uf'), c.Uf, { cls: '' }), field('I', t('l_I'), c.I, { cls: '' }), field('n', t('l_n'), c.n, { cls: '', mode: 'numeric' }), select('ser', t('l_ser'), [['E12', 'E12'], ['E24', 'E24']], c.ser)) +
      ex(
        de()
          ? [['🔴 rot 2,0 V', { Uf: '2' }], ['🟡 gelb 2,1 V', { Uf: '2.1' }], ['🟢 grün 2,2 V', { Uf: '2.2' }], ['🔵 blau 3,1 V', { Uf: '3.1' }], ['⚪ weiss 3,2 V', { Uf: '3.2' }], ['Arduino 5 V', { Us: '5' }], ['12 V', { Us: '12' }]]
          : [['🔴 red 2.0 V', { Uf: '2' }], ['🟡 yellow 2.1 V', { Uf: '2.1' }], ['🟢 green 2.2 V', { Uf: '2.2' }], ['🔵 blue 3.1 V', { Uf: '3.1' }], ['⚪ white 3.2 V', { Uf: '3.2' }], ['Arduino 5 V', { Us: '5' }], ['12 V', { Us: '12' }]],
      ),
    calc(c) {
      const Us = pos(c.Us);
      const Uf = pos(c.Uf);
      const I = pos(c.I);
      const n = Math.round(+c.n);
      if (!Us || !Uf || !I || !(n >= 1)) return { error: t('e_pos') };
      const Ur = Us - n * Uf;
      if (Ur <= 0) return { error: t('l_low') };
      const R = Ur / I;
      const Rn = norm(R, c.ser, 'up');
      const Ia = Ur / Rn;
      const P = Ur * Ia;
      const rating = RATINGS.find((w) => w >= 2 * P) || 10;
      return { Us, Uf, I, n, Ur, R, Rn, Ia, P, rating, ser: c.ser };
    },
    items(st) {
      const L_ = L();
      return [
        { line: `U<sub>R</sub> = ${eng(st.Us, 'V')} − ${st.n > 1 ? `${st.n} · ` : ''}${eng(st.Uf, 'V')} = <b>${eng(st.Ur, 'V')}</b>`, text: L_.l_s_rest },
        { line: `R = ${eng(st.Ur, 'V')} ÷ ${eng(st.I, 'A')} = <b>${eng(st.R, 'Ω')}</b>`, text: L_.l_s_R },
        { line: `${st.ser}: ${eng(st.R, 'Ω')} → <b>${eng(st.Rn, 'Ω')}</b>`, text: L_.l_s_norm(st.ser) },
        { line: `I = ${eng(st.Ur, 'V')} ÷ ${eng(st.Rn, 'Ω')} = <b>${eng(st.Ia, 'A')}</b>`, text: L_.l_s_Iact },
        { line: `P = ${eng(st.Ur, 'V')} · ${eng(st.Ia, 'A')} = <b>${eng(st.P, 'W')}</b> → ${watt(st.rating)}`, text: L_.l_s_P(watt(st.rating)) },
      ];
    },
    quick: (st) => [
      [
        `${t('l_R')}: ${eng(st.Rn, 'Ω')} (${st.ser}) · ${watt(st.rating)}`,
        led
          .items(st)
          .map((i) => line(i.line))
          .join('') + outs([orow(t('l_R'), eng(st.Rn, 'Ω'), `${de() ? 'genau' : 'exact'} ${eng(st.R, 'Ω')}`, String(st.Rn), true), orow('I', eng(st.Ia, 'A')), orow(t('l_rating'), watt(st.rating), `P = ${eng(st.P, 'W')}`)]),
      ],
    ],
    task: (st) => `${eng(st.Us, 'V')} · ${st.n} × ${eng(st.Uf, 'V')} · ${eng(st.I, 'A')}`,
    steps: (st) => lineSteps(L().l_intro, led.items(st)),
  };
  // #endregion

  // #region RC
  function rcSvg(st, upto = 5) {
    const W = 340;
    const H = 170;
    const x0 = 40;
    const y0 = 140;
    const w = 280;
    const h = 120;
    const val = (k) => (st.ch ? 1 - Math.exp(-k) : Math.exp(-k));
    let d = '';
    for (let i = 0; i <= 100; i++) {
      const k = (i / 100) * 5;
      d += `${i ? 'L' : 'M'}${(x0 + (k / 5) * w).toFixed(1)} ${(y0 - val(k) * h).toFixed(1)} `;
    }
    let s = `<line x1="${x0}" y1="${y0}" x2="${x0 + w + 6}" y2="${y0}" class="axis"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h - 10}" class="axis"/>
      <text x="${x0 - 6}" y="${y0 - h + 4}" class="slbl r">U₀</text><text x="${x0 - 6}" y="${y0 + 4}" class="slbl r">0</text><path d="${d}" class="curve"/>`;
    for (let k = 1; k <= 5; k++) {
      const x = x0 + (k / 5) * w;
      const y = y0 - val(k) * h;
      s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y}" class="grid ${k <= upto ? 'on' : ''}"/><text x="${x}" y="${y0 + 16}" class="slbl">${k}τ</text>`;
      if (k <= upto) s += `<circle cx="${x}" cy="${y}" r="4" class="dot"/><text x="${x}" y="${y + (st.ch ? 16 : -8)}" class="slbl pct">${Math.round(val(k) * 100)} %</text>`;
    }
    if (st.t !== null && st.t / st.tau <= 5) {
      const x = x0 + (st.t / st.tau / 5) * w;
      s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 - (st.Ut / st.U0) * h}" class="tmark"/><circle cx="${x}" cy="${y0 - (st.Ut / st.U0) * h}" r="5" class="tdot"/>`;
    }
    return `<svg class="rc" viewBox="0 0 ${W} ${H}" style="max-width:${W}px">${s}</svg>`;
  }
  const rc = {
    def: { R: '10k', C: '100u', U0: '5', t: '', dir: 'charge' },
    inputs: (c) =>
      row(labeled(t('r_dir'), seg('dir', [['charge', t('r_charge')], ['dis', t('r_dis')]], c.dir))) +
      row(field('R', t('r_R'), c.R, { cls: '' }), field('C', t('r_C'), c.C, { cls: '' }), field('U0', t('r_U0'), c.U0, { cls: '' }), field('t', t('r_t'), c.t, { cls: '' })) +
      ex([
        ['10k · 100 µF', { R: '10k', C: '100u' }],
        ['1k · 1 µF', { R: '1k', C: '1u' }],
        ['1M · 10 µF', { R: '1M', C: '10u' }],
        ['t = 1 s', { t: '1' }],
      ]),
    calc(c) {
      const R = pos(c.R);
      const C = pos(c.C);
      const U0 = pos(c.U0);
      const tt = String(c.t).trim() ? si(c.t) : null;
      if (!R || !C || !U0 || (String(c.t).trim() && (tt === null || tt < 0))) return { error: t('e_pos') };
      const tau = R * C;
      const ch = c.dir === 'charge';
      const Ut = tt === null ? null : ch ? U0 * (1 - Math.exp(-tt / tau)) : U0 * Math.exp(-tt / tau);
      return { R, C, U0, tau, ch, t: tt, Ut, fg: 1 / (2 * Math.PI * tau) };
    },
    items(st) {
      const L_ = L();
      const items = [{ line: `τ = R · C = ${eng(st.R, 'Ω', 3)} · ${eng(st.C, 'F', 3)} = <b>${eng(st.tau, 's')}</b>`, text: L_.r_s_tau }];
      items.push({
        line: [1, 2, 3, 5].map((k) => `${k}τ = ${eng(k * st.tau, 's', 3)} → ${eng(st.U0 * (st.ch ? 1 - Math.exp(-k) : Math.exp(-k)), 'V', 3)}`).join(' · '),
        text: L_.r_s_tab(st.ch),
      });
      if (st.t !== null) items.push({ line: `U(${eng(st.t, 's', 3)}) = ${eng(st.U0, 'V')} · ${st.ch ? '(1 − ' : ''}e<sup>−${eng(st.t, 's', 3)} ÷ ${eng(st.tau, 's', 3)}</sup>${st.ch ? ')' : ''} = <b>${eng(st.Ut, 'V')}</b>`, text: L_.r_s_t(st.ch) });
      items.push({ line: `fg = 1 ÷ (2π · ${eng(st.tau, 's', 3)}) = <b>${eng(st.fg, 'Hz')}</b>`, text: L_.r_s_fg });
      return items;
    },
    quick: (st) => [
      [
        `τ = ${eng(st.tau, 's')} · fg = ${eng(st.fg, 'Hz')}`,
        `<div class="netwrap">${rcSvg(st)}</div>` +
          outs([
            orow(t('r_tau'), eng(st.tau, 's'), 'R · C', String(+st.tau.toPrecision(6)), true),
            orow(t('r_full'), eng(5 * st.tau, 's'), st.ch ? '99,3 %' : '0,7 %'),
            st.t !== null ? orow(t('r_Ut', eng(st.t, 's', 3)), eng(st.Ut, 'V'), `${nf((st.Ut / st.U0) * 100, 1)} %`) : '',
            orow(t('r_fg'), eng(st.fg, 'Hz'), '1 ÷ (2πRC)'),
          ]),
      ],
    ],
    task: (st) => `${st.ch ? t('r_charge') : t('r_dis')} · ${eng(st.R, 'Ω', 3)} · ${eng(st.C, 'F', 3)}`,
    steps(st) {
      const items = rc.items(st);
      return lineSteps(L().r_intro, items, (i) => `<div class="netwrap">${rcSvg(st, i < 1 ? 0 : 5)}</div>`);
    },
  };
  // #endregion

  window.ELab = TVLab({ store: 'tv-elab', glyph: 'Ω', strings: STRINGS, modes: { ohm, net, color, div, led, rc } });
  Object.assign(window.ELab, { norm, si, OHM });
})();
