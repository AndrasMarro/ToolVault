/* Bit Lab · Zahlensysteme umrechnen, rechnen (+ − × ÷) und Logik (AND, OR, XOR …).
   Zwei Ansichten: „Rechner“ (sofort) und „Rechenweg“ (Schritt für Schritt animiert + erklärt).
   Gerechnet wird mit BigInt: beliebig große ganze Zahlen, ohne Rundungsfehler.

   Aufbau:
   - parse/fmt/digits        Zahlen lesen und schreiben (Basis 2–36)
   - gen*                    erzeugen die Schritte für den Rechenweg: { html, text }
   - renderQuick/renderLearn Darstellung, Player für die Schritte */
(() => {
  'use strict';
  const { $, $$, esc } = TV;
  const DIG = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const COMMON = [2, 8, 10, 16];
  const BNAME = { 2: 'BIN', 8: 'OCT', 10: 'DEC', 16: 'HEX' };
  const ASYM = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  const LOGIC = ['AND', 'OR', 'XOR', 'NOT', 'NAND', 'NOR', 'XNOR', 'SHL', 'SHR'];
  const LSYM = { AND: 'AND', OR: 'OR', XOR: 'XOR', NOT: 'NOT', NAND: 'NAND', NOR: 'NOR', XNOR: 'XNOR', SHL: '<<', SHR: '>>' };
  const BIT = {
    AND: (a, b) => a & b,
    OR: (a, b) => a | b,
    XOR: (a, b) => a ^ b,
    NAND: (a, b) => 1 - (a & b),
    NOR: (a, b) => 1 - (a | b),
    XNOR: (a, b) => 1 - (a ^ b),
    NOT: (a) => 1 - a,
  };
  const SPEEDS = [2400, 1600, 1100, 700, 380]; // ms pro Schritt

  // #region Texte
  const sup = (n) => `<sup>${n}</sup>`;
  const s = (n, one, many) => (n === 1 ? one : many);
  const STRINGS = {
    de: {
      pageTitle: 'Bit Lab',
      kicker: '// bit lab · zahlensysteme · logik',
      title: 'Bit <span class="accent">Lab</span>',
      lead: 'Binär, Oktal, Dezimal und Hex umrechnen, damit rechnen und Bits verknüpfen – sofort im Rechner oder Schritt für Schritt mit Animation und Erklärung.',
      v_quick: 'Rechner',
      v_learn: 'Rechenweg',
      m_convert: 'Umrechnen',
      m_arith: 'Rechnen',
      m_logic: 'Logik',
      m_tc: 'Zweierkomplement',
      m_fp: 'IEEE 754',
      fp_enc: 'Dezimal → Bits',
      fp_dec: 'Bits → Dezimal',
      fp_in: 'Dezimalzahl (auch 1e-7, Infinity, NaN)',
      fp_inBits: 'Bitmuster (0x… Hex oder binär)',
      fp_ex: 'Beispiele',
      fp_hint: 'Bits im Raster anklicken zum Umschalten.',
      e_float: 'Keine gültige Zahl – z. B. 0.1, -13.25, 6.02e23, Infinity, NaN.',
      fp_sign: 'Vorzeichen',
      fp_exp: 'Exponent',
      fp_man: 'Mantisse',
      fp_bias: 'Bias',
      fp_stored: 'Gespeicherter Wert (exakt)',
      fp_short: 'Kürzeste Schreibweise',
      fp_input: 'Eingabe',
      fp_err: 'Rundungsfehler',
      fp_rel: 'relativ',
      fp_exactYes: 'exakt darstellbar – kein Fehler',
      fp_prev: 'Vorherige Zahl',
      fp_next: 'Nächste Zahl',
      fp_ulp: 'Abstand (1 ULP)',
      fp_cls: { normal: 'normalisiert', sub: 'subnormal (denormalisiert)', zero: 'Null', inf: 'Unendlich', nan: 'NaN (keine Zahl)' },
      fp_overflow: 'Zu groß für dieses Format → Unendlich.',
      fp_underflow: 'Zu klein für dieses Format → auf 0 gerundet.',
      fp_intro: (w, name, E, M, bias) =>
        `<b>IEEE 754 ${name}</b> (${w} Bit): <b>1 Vorzeichenbit</b>, <b>${E} Exponentenbits</b> und <b>${M} Mantissenbits</b>. Wert = (−1)${sup('V')} × 1,Mantisse × 2${sup('Exponent − ' + bias)}. Der Bias ${bias} sorgt dafür, dass der Exponent ohne eigenes Vorzeichen gespeichert werden kann.`,
      fp_s: (neg) => (neg ? 'Die Zahl ist negativ → Vorzeichenbit <b>1</b>.' : 'Die Zahl ist positiv → Vorzeichenbit <b>0</b>.'),
      fp_bin: 'Den Betrag ins Binärsystem umrechnen – Ganzzahlteil durch Teilen, Nachkommateil durch Malnehmen mit 2 (siehe Modus „Umrechnen“).',
      fp_norm: (e) =>
        `<b>Normalisieren:</b> Das Komma so verschieben, dass genau eine 1 davor steht. Dafür ${Math.abs(e)} ${s(Math.abs(e), 'Stelle', 'Stellen')} nach ${e >= 0 ? 'links' : 'rechts'} → Exponent <b>${e}</b>.`,
      fp_sub: (e, emin) => `Die Zahl ist so klein, dass der Exponent ${e} unter das Minimum ${emin} fällt. Dann wird sie <b>subnormal</b> gespeichert: Exponent bleibt ${emin}, und vor dem Komma steht eine 0 statt einer 1.`,
      fp_expStep: (e, bias, E, ef) => `<b>Exponent speichern:</b> ${e} + Bias ${bias} = <b>${ef}</b> → binär mit ${E} Bit.`,
      fp_expSub: (E) => `Bei subnormalen Zahlen sind alle ${E} Exponentenbits 0.`,
      fp_manStep: (M) => `<b>Mantisse:</b> Die führende 1 wird nicht gespeichert (sie ist immer da). Gespeichert werden die nächsten <b>${M} Bits</b> nach dem Komma.`,
      fp_round: (up, tie) =>
        `Es gibt mehr Bits, als hineinpassen → <b>runden</b> (zum nächsten Wert, bei Gleichstand zur geraden Zahl). ${tie ? 'Genau in der Mitte → ' : ''}${up ? 'Es wird <b>aufgerundet</b>.' : 'Es wird <b>abgerundet</b>.'}`,
      fp_noRound: 'Alle Bits passen hinein – keine Rundung nötig.',
      fp_done: 'Alles zusammengesetzt: Vorzeichen | Exponent | Mantisse.',
      fp_check: (st, err) => `Gespeichert ist genau ${st}. ${err}`,
      fp_dIntro: (w, name, E, M) => `<b>Bitmuster lesen</b> (${name}, ${w} Bit): erst in Vorzeichen (1), Exponent (${E}) und Mantisse (${M}) aufteilen.`,
      fp_dExp: (ef, bias, e) => `Exponentenbits = ${ef}, minus Bias ${bias} → Exponent <b>${e}</b>.`,
      fp_dExpSub: (emin) => `Alle Exponentenbits sind 0 → <b>subnormal</b>: Exponent ${emin}, vor dem Komma steht 0.`,
      fp_dSpecial: (cls) => (cls === 'inf' ? 'Alle Exponentenbits sind 1 und die Mantisse ist 0 → <b>Unendlich</b>.' : 'Alle Exponentenbits sind 1 und die Mantisse ist nicht 0 → <b>NaN</b> (Not a Number), z. B. das Ergebnis von 0/0.'),
      fp_dZero: 'Exponent und Mantisse sind 0 → die Zahl ist <b>0</b> (mit Vorzeichen: +0 oder −0).',
      fp_dMan: (lead) => `<b>Signifikand:</b> ${lead},Mantisse – jedes gesetzte Bit k nach dem Komma zählt 2${sup('−k')}.`,
      fp_dVal: 'Alles zusammen: (−1)^V × Signifikand × 2^Exponent.',
      tc_enc: 'Dezimal → Bits',
      tc_dec: 'Bits → Dezimal',
      tc_inDec: 'Dezimalzahl (auch negativ)',
      tc_inBits: 'Bitmuster (binär, oder 0x… für Hex)',
      tc_range: (w, lo, hi) => `${w} Bit fassen ${lo} bis ${hi}.`,
      e_range: (w, lo, hi) => `Passt nicht in ${w} Bit – erlaubt sind ${lo} bis ${hi}.`,
      e_long: (w) => `Das Bitmuster ist länger als ${w} Bit.`,
      tc_signed: 'Mit Vorzeichen (Zweierkomplement)',
      tc_unsigned: 'Ohne Vorzeichen gelesen',
      tc_bits: 'Bitmuster',
      tc_hex: 'Hex',
      tc_sign: 'Vorzeichenbit',
      tc_way: 'So entsteht es',
      tc_abs: 'Betrag binär',
      tc_inv: 'Alle Bits umdrehen',
      tc_plus: '+ 1',
      tc_intro: (w, lo, hi) =>
        `<b>Zweierkomplement</b> ist die übliche Art, negative Zahlen in Bits zu speichern. Das vorderste Bit zählt <b>negativ</b> (−2${sup(w - 1)}), alle anderen ganz normal. Mit ${w} Bit geht das von ${lo} bis ${hi}. Plus, Minus und Überlauf funktionieren dann ohne Sonderregeln.`,
      tc_pos: (w) => `Die Zahl ist nicht negativ → einfach binär mit ${w} Bit schreiben. Das vorderste Bit ist 0 = positiv.`,
      tc_absStep: (a, w) => `<b>Schritt 1:</b> Den Betrag ${a} binär mit ${w} Bit schreiben.`,
      tc_invStep: '<b>Schritt 2:</b> Alle Bits umdrehen (aus 0 wird 1, aus 1 wird 0). Das nennt man Einerkomplement.',
      tc_addIntro: '<b>Schritt 3:</b> 1 addieren. Von rechts: Jede 1 wird zu 0 und gibt den Übertrag weiter – die erste 0 wird zur 1, dann ist Schluss.',
      tc_addOne: (k) => `Bit ${k} ist 1 → wird 0, Übertrag geht weiter nach links.`,
      tc_addStop: (k) => `Bit ${k} ist 0 → wird 1. Kein Übertrag mehr – fertig.`,
      tc_check: (sum, v) => `<b>Probe:</b> Vorderstes Bit negativ gewichtet, Rest normal: ${sum} = <b>${v}</b>.`,
      tc_decIntro: (w) => `<b>Bitmuster lesen:</b> Jedes Bit hat seinen Stellenwert – nur das vorderste (Bit ${w - 1}) zählt <b>negativ</b>: −2${sup(w - 1)}.`,
      tc_term: (k, w, val, sum) => `Bit ${k} ist 1 → ${w}${val}. Zwischensumme: <b>${sum}</b>.`,
      tc_msb0: 'Das vorderste Bit ist 0 → die Zahl ist positiv und wird ganz normal gelesen.',
      tc_msb1: 'Das vorderste Bit ist 1 → die Zahl ist negativ.',
      tc_alt: (m, v) => `<b>Gegenprobe:</b> Umdrehen und +1 ergibt den Betrag ${m} → die Zahl ist <b>${v}</b>.`,
      tc_done: (v) => `Ergebnis: <b>${v}</b>.`,
      number: 'Zahl',
      from: 'Basis der Eingabe',
      to: 'Zielbasis',
      calcBase: 'Basis der Eingaben',
      opLabel: 'Operation',
      width: 'Bitbreite',
      auto: 'auto',
      shiftBy: 'Verschieben um',
      other: 'andere',
      result: 'Ergebnis',
      quotient: 'Quotient',
      remainder: 'Rest',
      copy: 'Kopieren',
      digits: (n) => `${n} ${s(n, 'Ziffer', 'Ziffern')}`,
      bitsInfo: (n, ones) => `${n} Bit · ${ones} ${s(ones, 'Eins', 'Einsen')}`,
      signed: (w, v) => `Als vorzeichenbehaftete Zahl (Zweierkomplement, ${w} Bit): <b>${v}</b>`,
      bitHint: 'Bits anklicken zum Umschalten · Mauszeiger auf ein Bit zeigt seinen Wert',
      tooWide: 'Das Bitraster zeigt bis zu 64 Bit.',
      intOnly: 'Ganze Zahlen, beliebig groß. Präfixe wie 0b, 0o, 0x werden erkannt.',
      e_digit: (ch, b) => `„${ch}“ ist keine gültige Ziffer zur Basis ${b}.`,
      e_empty: 'Bitte eine Zahl eingeben.',
      e_frac: 'Kommazahlen gehen nur beim Umrechnen – hier bitte ganze Zahlen.',
      convHint: 'Ganze Zahlen und Kommazahlen (1.3 oder 1,3), beliebig groß. Präfixe wie 0b, 0o, 0x werden erkannt.',
      perHint: 'Überstrichene Ziffern sind eine <b>Periode</b> – sie wiederholen sich endlos. „…“ heißt: geht weiter, Periode ist länger als die Anzeige.',
      exact: 'endet',
      period: (n) => `Periode ${n}`,
      fr_split: (i, f) => `<b>Kommazahl:</b> Ganzzahlteil (${i}) und Nachkommateil (${f}) werden getrennt umgerechnet und am Ende wieder zusammengesetzt.`,
      fr_int: 'Zuerst der Ganzzahlteil – wie bei jeder ganzen Zahl.',
      fr_toDec: (b) => `<b>Nachkommateil → Dezimal:</b> Nach dem Komma geht der Stellenwert mit negativen Potenzen weiter: ${b}${sup('−1')}, ${b}${sup('−2')}, … Jede Ziffer × ihr Stellenwert, alles addieren.`,
      fr_term: (k, d, b, w, p, sum) => `Stelle ${k} nach dem Komma: ${d} × ${b}${sup('−' + k)} = ${d} × ${w} = <b>${p}</b>. Zwischensumme: <b>${sum}</b>.`,
      fr_mul: (b) => `<b>Nachkommateil → Basis ${b}:</b> Immer wieder mit ${b} <b>multiplizieren</b>. Die Zahl vor dem Komma ist die nächste Ziffer, mit dem Rest nach dem Komma geht es weiter – bis der Rest 0 ist oder sich ein Rest wiederholt.`,
      fr_step: (f, b, p, dig) => `${f} × ${b} = ${p} → Ziffer <b>${dig}</b>, weiter mit dem Rest.`,
      fr_zero: 'Rest 0 → die Zahl endet hier, exakt.',
      fr_period: (f) => `Der Rest ${f} kam schon einmal vor → ab hier wiederholt sich alles: Die markierten Ziffern sind eine <b>Periode</b>.`,
      fr_cut: 'Die Periode ist sehr lang – hier brechen wir ab. Die Anzeige oben zeigt mehr Stellen.',
      fr_read: 'Die Ziffern <b>von oben nach unten</b> gelesen ergeben den Nachkommateil.',
      fr_done: 'Ganzzahl- und Nachkommateil zusammengesetzt:',
      fr_same: (b) => `Quelle und Ziel sind beide Basis ${b} – es gibt nichts umzurechnen.`,
      e_div0: 'Division durch 0 ist nicht definiert.',
      e_shift: 'Verschiebung: 0 bis 256 Stellen.',
      toLearn: 'Rechenweg ansehen →',
      truncated: (w) => `Auf ${w} Bit gekürzt – überstehende Bits fallen weg.`,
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
      // Umrechnen
      cv_same: (b) => `Quelle und Ziel sind beide Basis ${b} – es gibt nichts umzurechnen.`,
      td_intro: (b) =>
        `<b>Stellenwertsystem:</b> Jede Ziffer zählt so viel wie <b>Ziffer × ${b}${sup('Position')}</b> – die Position wird von rechts gezählt und beginnt bei 0. Alle Werte zusammengezählt ergeben die Dezimalzahl.`,
      td_term: (k, d, dv, b, w, p, sum) =>
        `Position ${k}: Ziffer <b>${d}</b>${dv} × ${b}${sup(k)} (= ${w}) = <b>${p}</b>. Zwischensumme: <b>${sum}</b>.`,
      td_zero: (k) => `Position ${k}: Ziffer 0 – trägt nichts bei.`,
      td_done: (r) => `Alles zusammengezählt: <b>${r}</b>.`,
      fd_intro: (b) =>
        `<b>Wiederholte Division:</b> Die Zahl immer wieder durch ${b} teilen. Der <b>Rest</b> jeder Division ist eine Ziffer des Ergebnisses – von rechts nach links. Weiter, bis der Quotient 0 ist.`,
      fd_step: (n, b, q, r, dig) =>
        `${n} ÷ ${b} = ${q} Rest <b>${r}</b>${dig !== String(r) ? ` → Ziffer <b>${dig}</b>` : ''}.`,
      fd_read: 'Die Reste <b>von unten nach oben</b> gelesen ergeben das Ergebnis.',
      fd_zero: '0 ist in jeder Basis einfach 0.',
      gr_to: (to, g) =>
        `${to} = 2${sup(g)}: Darum entsprechen immer <b>${g} Bits genau einer Ziffer</b> zur Basis ${to}. Die Binärzahl wird von rechts in ${g}er-Gruppen geteilt.`,
      gr_pad: (z) => `Links ${z} ${s(z, 'Null', 'Nullen')} ergänzen, damit jede Gruppe voll ist – der Wert bleibt gleich.`,
      gr_group: (bits, expr, val, dig) => `Gruppe <b>${bits}</b> = ${expr} = ${val} → Ziffer <b>${dig}</b>.`,
      gr_from: (from, g) => `${from} = 2${sup(g)}: Jede Ziffer wird zu genau <b>${g} Bits</b> – einfach nachschlagen oder in Zweierpotenzen zerlegen.`,
      gr_expand: (d, val, bits) => `Ziffer <b>${d}</b> (= ${val}) → <b>${bits}</b>.`,
      gr_trim: 'Führende Nullen weglassen – fertig.',
      via_dec: (f, t) => `Zwischen Basis ${f} und ${t} gibt es keine Abkürzung – wir rechnen über das Dezimalsystem: erst nach 10, dann nach ${t}.`,
      via_bin: (f, t) => `Beide Basen sind Zweierpotenzen – die Abkürzung führt über das Binärsystem: Basis ${f} → 2 → ${t}.`,
      phase2: (t) => `Jetzt die Dezimalzahl in Basis ${t} umrechnen.`,
      phase2bin: (t) => `Jetzt die Binärzahl in Basis ${t} gruppieren.`,
      // Rechnen
      neg_note: (e) => `<b>Negative Zahlen:</b> Wir rechnen mit den Beträgen und setzen das Vorzeichen am Ende. ${e}`,
      neg_add_same: 'Beide negativ → Beträge addieren, Ergebnis negativ.',
      neg_add_mix: (big) => `Unterschiedliche Vorzeichen → größeren minus kleineren Betrag, Vorzeichen von ${big}.`,
      neg_sub: 'Minus einer negativen Zahl ist Plus: a − (−b) = a + b.',
      neg_mul: (neg) => (neg ? 'Ungleiche Vorzeichen → Ergebnis negativ.' : 'Gleiche Vorzeichen → Ergebnis positiv.'),
      add_intro: (b) =>
        `<b>Schriftliche Addition</b> zur Basis ${b}: Stelle für Stelle von rechts. Wird eine Summe ${b} oder größer, schreiben wir den Rest hin und geben einen <b>Übertrag</b> an die nächste Stelle weiter.`,
      add_col: (k, a, b, c, sum, base, dig, carry) =>
        `Stelle ${k}: ${a} + ${b}${c ? ` + Übertrag ${c}` : ''} = ${sum}` +
        (carry ? ` = ${carry}·${base} + ${dig} → <b>${dig}</b> schreiben, Übertrag <b>${carry}</b>.` : ` → <b>${dig}</b> schreiben.`),
      add_last: (c) => `Der letzte Übertrag ${c} wird zur vordersten Ziffer.`,
      sub_intro: (b) =>
        `<b>Schriftliche Subtraktion</b> zur Basis ${b}: Stelle für Stelle von rechts. Ist die obere Ziffer zu klein, <b>leihen</b> wir 1 von der nächsten Stelle – dort ist sie ${b} wert.`,
      sub_swap: 'A ist kleiner als B → wir rechnen B − A und setzen ein Minus vor das Ergebnis.',
      sub_col: (k, a, bin, b, dig) => `Stelle ${k}: ${a}${bin ? ` − geliehen ${bin}` : ''} − ${b} = <b>${dig}</b>.`,
      sub_borrow: (k, a, bin, b, base, dig) =>
        `Stelle ${k}: ${a}${bin ? ` − ${bin}` : ''} ist kleiner als ${b} → 1 von links leihen (= ${base}): ${a}${bin ? ` − ${bin}` : ''} + ${base} − ${b} = <b>${dig}</b>.`,
      sub_trim: 'Führende Nullen weglassen.',
      mul_intro: (b) =>
        b === 2
          ? '<b>Binäre Multiplikation</b> ist besonders einfach: Für jede 1 in B wird A abgeschrieben – passend nach links verschoben. Für jede 0 gibt es nur Nullen. Danach alles addieren.'
          : `<b>Schriftliche Multiplikation</b> zur Basis ${b}: A mit jeder Ziffer von B multiplizieren, jedes Teilprodukt um seine Position nach links verschieben, dann alles addieren.`,
      mul_row: (j, d, p, base) =>
        base === 2
          ? d === '1'
            ? `Ziffer ${j} von B ist 1 → A abschreiben, um ${j} ${s(j, 'Stelle', 'Stellen')} nach links verschoben.`
            : `Ziffer ${j} von B ist 0 → nur Nullen.`
          : `Ziffer ${j} von B ist <b>${d}</b>: A × ${d} = ${p}, um ${j} ${s(j, 'Stelle', 'Stellen')} nach links verschoben.`,
      mul_sum: 'Die Teilprodukte stellenweise addieren (mit Übertrag wie bei der Addition):',
      div_intro: (b) =>
        `<b>Schriftliche Division</b> zur Basis ${b}: Ziffern von A der Reihe nach herunterholen. Wie oft passt B in die aktuelle Zahl? Das ist die nächste Ziffer des Ergebnisses – abziehen und weiter.`,
      div_gather: (r, y) => `Erst so viele Ziffern holen, bis B hineinpasst: ${r} ≥ ${y}.`,
      div_small: (r, y) => `${r} ist kleiner als B (${y}) und die Zahl ist zu Ende → B passt 0-mal.`,
      div_step: (r, y, q, prod, rem) => `${r} ÷ ${y}: passt <b>${q}</b>-mal. ${r} − ${prod} = <b>${rem}</b>.`,
      div_down: (d, r) => `Nächste Ziffer ${d} herunterholen → ${r}.`,
      div_done: (q, r) => `Ergebnis: <b>${q}</b> Rest <b>${r}</b>. Probe: Quotient × B + Rest = A.`,
      // Logik
      lg: {
        AND: 'AND ergibt nur dann 1, wenn <b>beide</b> Bits 1 sind. Praktisch zum <b>Ausmaskieren</b>: Wo die Maske 0 ist, wird das Ergebnis 0.',
        OR: 'OR ergibt 1, wenn <b>mindestens eines</b> der Bits 1 ist. Praktisch zum <b>Setzen</b> von Bits.',
        XOR: 'XOR (exklusives Oder) ergibt 1, wenn die Bits <b>verschieden</b> sind. Praktisch zum <b>Umschalten</b> von Bits und zum Vergleichen.',
        NOT: 'NOT dreht jedes Bit um: aus 0 wird 1, aus 1 wird 0. Das Ergebnis hängt davon ab, mit wie vielen Bits man rechnet.',
        NAND: 'NAND ist NOT AND: nur dann 0, wenn beide Bits 1 sind. Aus NAND-Gattern allein lässt sich jeder Computer bauen.',
        NOR: 'NOR ist NOT OR: nur dann 1, wenn beide Bits 0 sind.',
        XNOR: 'XNOR ist NOT XOR: 1, wenn beide Bits <b>gleich</b> sind.',
        SHL: (n) => `Linksverschiebung um ${n}: Alle Bits rücken ${n} ${s(n, 'Stelle', 'Stellen')} nach links, rechts kommen Nullen nach. Das ist dasselbe wie <b>× 2${sup(n)}</b>.`,
        SHR: (n) => `Rechtsverschiebung um ${n}: Alle Bits rücken nach rechts, die rechten ${n} Bit fallen weg. Das ist dasselbe wie <b>÷ 2${sup(n)}</b> (abgerundet).`,
      },
      lg_width: (w) => `Gerechnet wird mit ${w} Bit – kürzere Zahlen werden links mit Nullen aufgefüllt.`,
      lg_bit: (k, a, op, b, r) => `Bit ${k}: ${a} ${op} ${b} = <b>${r}</b>.`,
      lg_not: (k, a, r) => `Bit ${k}: NOT ${a} = <b>${r}</b>.`,
      lg_done: 'Fertig – alle Bits verknüpft.',
      sh_move: (n, left) => `Alle Bits wandern ${n} ${s(n, 'Stelle', 'Stellen')} nach ${left ? 'links' : 'rechts'}.`,
      sh_fill: (n, left, lost) =>
        `${left ? 'Rechts' : 'Links'} werden ${n} ${s(n, 'Null', 'Nullen')} aufgefüllt.` + (lost ? ` ${lost} Bit fallen über den Rand und gehen verloren.` : ''),
      res: 'Ergebnis',
      check: 'Probe',
    },
    en: {
      pageTitle: 'Bit Lab',
      kicker: '// bit lab · number bases · logic',
      title: 'Bit <span class="accent">Lab</span>',
      lead: 'Convert between binary, octal, decimal and hex, calculate with them and combine bits – instantly in the calculator or step by step with animation and explanations.',
      v_quick: 'Calculator',
      v_learn: 'Step by step',
      m_convert: 'Convert',
      m_arith: 'Arithmetic',
      m_logic: 'Logic',
      m_tc: "Two's complement",
      m_fp: 'IEEE 754',
      fp_enc: 'Decimal → bits',
      fp_dec: 'Bits → decimal',
      fp_in: 'Decimal number (also 1e-7, Infinity, NaN)',
      fp_inBits: 'Bit pattern (0x… hex or binary)',
      fp_ex: 'Examples',
      fp_hint: 'Click bits in the grid to toggle them.',
      e_float: 'Not a valid number – e.g. 0.1, -13.25, 6.02e23, Infinity, NaN.',
      fp_sign: 'Sign',
      fp_exp: 'Exponent',
      fp_man: 'Mantissa',
      fp_bias: 'Bias',
      fp_stored: 'Stored value (exact)',
      fp_short: 'Shortest form',
      fp_input: 'Input',
      fp_err: 'Rounding error',
      fp_rel: 'relative',
      fp_exactYes: 'exactly representable – no error',
      fp_prev: 'Previous number',
      fp_next: 'Next number',
      fp_ulp: 'Gap (1 ULP)',
      fp_cls: { normal: 'normalised', sub: 'subnormal (denormalised)', zero: 'zero', inf: 'infinity', nan: 'NaN (not a number)' },
      fp_overflow: 'Too large for this format → infinity.',
      fp_underflow: 'Too small for this format → rounded to 0.',
      fp_intro: (w, name, E, M, bias) =>
        `<b>IEEE 754 ${name}</b> (${w} bit): <b>1 sign bit</b>, <b>${E} exponent bits</b> and <b>${M} mantissa bits</b>. Value = (−1)${sup('s')} × 1.mantissa × 2${sup('exponent − ' + bias)}. The bias ${bias} lets the exponent be stored without a sign of its own.`,
      fp_s: (neg) => (neg ? 'The number is negative → sign bit <b>1</b>.' : 'The number is positive → sign bit <b>0</b>.'),
      fp_bin: 'Convert the absolute value to binary – integer part by dividing, fractional part by multiplying by 2 (see "Convert" mode).',
      fp_norm: (e) =>
        `<b>Normalise:</b> move the point so that exactly one 1 is in front of it. That is ${Math.abs(e)} ${s(Math.abs(e), 'place', 'places')} to the ${e >= 0 ? 'left' : 'right'} → exponent <b>${e}</b>.`,
      fp_sub: (e, emin) => `The number is so small that the exponent ${e} falls below the minimum ${emin}. It is then stored as <b>subnormal</b>: the exponent stays ${emin} and there is a 0 instead of a 1 before the point.`,
      fp_expStep: (e, bias, E, ef) => `<b>Store the exponent:</b> ${e} + bias ${bias} = <b>${ef}</b> → binary with ${E} bits.`,
      fp_expSub: (E) => `For subnormal numbers all ${E} exponent bits are 0.`,
      fp_manStep: (M) => `<b>Mantissa:</b> the leading 1 is not stored (it is always there). The next <b>${M} bits</b> after the point are stored.`,
      fp_round: (up, tie) =>
        `There are more bits than fit → <b>round</b> (to nearest, ties to even). ${tie ? 'Exactly halfway → ' : ''}${up ? 'It is <b>rounded up</b>.' : 'It is <b>rounded down</b>.'}`,
      fp_noRound: 'All bits fit – no rounding needed.',
      fp_done: 'Everything put together: sign | exponent | mantissa.',
      fp_check: (st, err) => `Exactly ${st} is stored. ${err}`,
      fp_dIntro: (w, name, E, M) => `<b>Reading a bit pattern</b> (${name}, ${w} bit): first split it into sign (1), exponent (${E}) and mantissa (${M}).`,
      fp_dExp: (ef, bias, e) => `Exponent bits = ${ef}, minus bias ${bias} → exponent <b>${e}</b>.`,
      fp_dExpSub: (emin) => `All exponent bits are 0 → <b>subnormal</b>: exponent ${emin}, 0 before the point.`,
      fp_dSpecial: (cls) => (cls === 'inf' ? 'All exponent bits are 1 and the mantissa is 0 → <b>infinity</b>.' : 'All exponent bits are 1 and the mantissa is not 0 → <b>NaN</b> (not a number), e.g. the result of 0/0.'),
      fp_dZero: 'Exponent and mantissa are 0 → the number is <b>0</b> (with a sign: +0 or −0).',
      fp_dMan: (lead) => `<b>Significand:</b> ${lead}.mantissa – every set bit k after the point counts 2${sup('−k')}.`,
      fp_dVal: 'All together: (−1)^s × significand × 2^exponent.',
      tc_enc: 'Decimal → bits',
      tc_dec: 'Bits → decimal',
      tc_inDec: 'Decimal number (negative too)',
      tc_inBits: 'Bit pattern (binary, or 0x… for hex)',
      tc_range: (w, lo, hi) => `${w} bits hold ${lo} to ${hi}.`,
      e_range: (w, lo, hi) => `Does not fit in ${w} bits – allowed is ${lo} to ${hi}.`,
      e_long: (w) => `The bit pattern is longer than ${w} bits.`,
      tc_signed: "Signed (two's complement)",
      tc_unsigned: 'Read as unsigned',
      tc_bits: 'Bit pattern',
      tc_hex: 'Hex',
      tc_sign: 'Sign bit',
      tc_way: 'How it is built',
      tc_abs: 'Absolute value in binary',
      tc_inv: 'Flip all bits',
      tc_plus: '+ 1',
      tc_intro: (w, lo, hi) =>
        `<b>Two's complement</b> is the usual way to store negative numbers in bits. The leading bit counts <b>negative</b> (−2${sup(w - 1)}), all others as usual. With ${w} bits that covers ${lo} to ${hi}. Addition, subtraction and overflow then work without special rules.`,
      tc_pos: (w) => `The number is not negative → simply write it in binary with ${w} bits. The leading bit is 0 = positive.`,
      tc_absStep: (a, w) => `<b>Step 1:</b> write the absolute value ${a} in binary with ${w} bits.`,
      tc_invStep: "<b>Step 2:</b> flip all bits (0 becomes 1, 1 becomes 0). This is called the one's complement.",
      tc_addIntro: '<b>Step 3:</b> add 1. From the right: every 1 becomes 0 and passes the carry on – the first 0 becomes 1, and that is it.',
      tc_addOne: (k) => `Bit ${k} is 1 → becomes 0, the carry moves on to the left.`,
      tc_addStop: (k) => `Bit ${k} is 0 → becomes 1. No more carry – done.`,
      tc_check: (sum, v) => `<b>Check:</b> leading bit weighted negative, the rest as usual: ${sum} = <b>${v}</b>.`,
      tc_decIntro: (w) => `<b>Reading a bit pattern:</b> every bit has its place value – only the leading one (bit ${w - 1}) counts <b>negative</b>: −2${sup(w - 1)}.`,
      tc_term: (k, w, val, sum) => `Bit ${k} is 1 → ${w}${val}. Running total: <b>${sum}</b>.`,
      tc_msb0: 'The leading bit is 0 → the number is positive and is read as usual.',
      tc_msb1: 'The leading bit is 1 → the number is negative.',
      tc_alt: (m, v) => `<b>Cross-check:</b> flipping and adding 1 gives the absolute value ${m} → the number is <b>${v}</b>.`,
      tc_done: (v) => `Result: <b>${v}</b>.`,
      number: 'Number',
      from: 'Input base',
      to: 'Target base',
      calcBase: 'Base of the inputs',
      opLabel: 'Operation',
      width: 'Bit width',
      auto: 'auto',
      shiftBy: 'Shift by',
      other: 'other',
      result: 'Result',
      quotient: 'Quotient',
      remainder: 'Remainder',
      copy: 'Copy',
      digits: (n) => `${n} ${s(n, 'digit', 'digits')}`,
      bitsInfo: (n, ones) => `${n} bit · ${ones} ${s(ones, 'one', 'ones')}`,
      signed: (w, v) => `As a signed number (two's complement, ${w} bit): <b>${v}</b>`,
      bitHint: 'Click bits to toggle · hover a bit to see its value',
      tooWide: 'The bit grid shows up to 64 bits.',
      intOnly: 'Whole numbers of any size. Prefixes like 0b, 0o, 0x are recognised.',
      e_digit: (ch, b) => `"${ch}" is not a valid digit in base ${b}.`,
      e_empty: 'Please enter a number.',
      e_frac: 'Fractions only work when converting – please use whole numbers here.',
      convHint: 'Whole numbers and fractions (1.3 or 1,3) of any size. Prefixes like 0b, 0o, 0x are recognised.',
      perHint: 'Overlined digits are a <b>repeating period</b> – they repeat forever. "…" means it goes on, the period is longer than shown.',
      exact: 'terminates',
      period: (n) => `period ${n}`,
      fr_split: (i, f) => `<b>Fraction:</b> the integer part (${i}) and the fractional part (${f}) are converted separately and joined again at the end.`,
      fr_int: 'First the integer part – like any whole number.',
      fr_toDec: (b) => `<b>Fractional part → decimal:</b> after the point the place values continue with negative powers: ${b}${sup('−1')}, ${b}${sup('−2')}, … Multiply every digit by its place value and add everything.`,
      fr_term: (k, d, b, w, p, sum) => `Place ${k} after the point: ${d} × ${b}${sup('−' + k)} = ${d} × ${w} = <b>${p}</b>. Running total: <b>${sum}</b>.`,
      fr_mul: (b) => `<b>Fractional part → base ${b}:</b> keep <b>multiplying</b> by ${b}. The part before the point is the next digit, continue with what is left after the point – until it is 0 or a remainder repeats.`,
      fr_step: (f, b, p, dig) => `${f} × ${b} = ${p} → digit <b>${dig}</b>, continue with the rest.`,
      fr_zero: 'Rest is 0 → the number terminates here, exactly.',
      fr_period: (f) => `The rest ${f} appeared before → from here everything repeats: the marked digits are a <b>repeating period</b>.`,
      fr_cut: 'The period is very long – we stop here. The display above shows more digits.',
      fr_read: 'Reading the digits <b>from top to bottom</b> gives the fractional part.',
      fr_done: 'Integer and fractional part joined:',
      fr_same: (b) => `Source and target are both base ${b} – nothing to convert.`,
      e_div0: 'Division by 0 is undefined.',
      e_shift: 'Shift: 0 to 256 places.',
      toLearn: 'Show the steps →',
      truncated: (w) => `Cut to ${w} bit – bits beyond that are dropped.`,
      ctl_first: 'To start (Home)',
      ctl_prev: 'Back (←)',
      ctl_next: 'Next (→)',
      ctl_last: 'To end (End)',
      play: '▶ Play',
      pause: '⏸ Pause',
      again: '↺ Replay',
      speed: 'Speed',
      stepOf: (i, n) => `Step ${i} / ${n}`,
      keysHint: 'Keyboard: ← → to step, space to play/pause.',
      local: '🔒 Everything runs locally in your browser',
      cv_same: (b) => `Source and target are both base ${b} – nothing to convert.`,
      td_intro: (b) =>
        `<b>Positional notation:</b> every digit is worth <b>digit × ${b}${sup('position')}</b> – positions are counted from the right, starting at 0. Adding all values gives the decimal number.`,
      td_term: (k, d, dv, b, w, p, sum) =>
        `Position ${k}: digit <b>${d}</b>${dv} × ${b}${sup(k)} (= ${w}) = <b>${p}</b>. Running total: <b>${sum}</b>.`,
      td_zero: (k) => `Position ${k}: digit 0 – adds nothing.`,
      td_done: (r) => `Everything added up: <b>${r}</b>.`,
      fd_intro: (b) =>
        `<b>Repeated division:</b> keep dividing the number by ${b}. The <b>remainder</b> of each division is one digit of the result – from right to left. Stop when the quotient is 0.`,
      fd_step: (n, b, q, r, dig) =>
        `${n} ÷ ${b} = ${q} remainder <b>${r}</b>${dig !== String(r) ? ` → digit <b>${dig}</b>` : ''}.`,
      fd_read: 'Reading the remainders <b>from bottom to top</b> gives the result.',
      fd_zero: '0 is simply 0 in every base.',
      gr_to: (to, g) =>
        `${to} = 2${sup(g)}: so <b>${g} bits are exactly one digit</b> in base ${to}. Split the binary number into groups of ${g} from the right.`,
      gr_pad: (z) => `Add ${z} ${s(z, 'zero', 'zeros')} on the left so every group is full – the value stays the same.`,
      gr_group: (bits, expr, val, dig) => `Group <b>${bits}</b> = ${expr} = ${val} → digit <b>${dig}</b>.`,
      gr_from: (from, g) => `${from} = 2${sup(g)}: every digit becomes exactly <b>${g} bits</b> – look it up or split it into powers of two.`,
      gr_expand: (d, val, bits) => `Digit <b>${d}</b> (= ${val}) → <b>${bits}</b>.`,
      gr_trim: 'Drop the leading zeros – done.',
      via_dec: (f, t) => `There is no shortcut between base ${f} and ${t} – we go through decimal: first to 10, then to ${t}.`,
      via_bin: (f, t) => `Both bases are powers of two – the shortcut goes through binary: base ${f} → 2 → ${t}.`,
      phase2: (t) => `Now convert the decimal number to base ${t}.`,
      phase2bin: (t) => `Now group the binary number into base ${t}.`,
      neg_note: (e) => `<b>Negative numbers:</b> we calculate with the absolute values and set the sign at the end. ${e}`,
      neg_add_same: 'Both negative → add the absolute values, result is negative.',
      neg_add_mix: (big) => `Different signs → larger minus smaller absolute value, sign of ${big}.`,
      neg_sub: 'Subtracting a negative number is adding: a − (−b) = a + b.',
      neg_mul: (neg) => (neg ? 'Different signs → negative result.' : 'Same signs → positive result.'),
      add_intro: (b) =>
        `<b>Column addition</b> in base ${b}: column by column from the right. If a sum is ${b} or more, write down the rest and <b>carry</b> to the next column.`,
      add_col: (k, a, b, c, sum, base, dig, carry) =>
        `Column ${k}: ${a} + ${b}${c ? ` + carry ${c}` : ''} = ${sum}` +
        (carry ? ` = ${carry}·${base} + ${dig} → write <b>${dig}</b>, carry <b>${carry}</b>.` : ` → write <b>${dig}</b>.`),
      add_last: (c) => `The last carry ${c} becomes the leading digit.`,
      sub_intro: (b) =>
        `<b>Column subtraction</b> in base ${b}: column by column from the right. If the top digit is too small, <b>borrow</b> 1 from the next column – it is worth ${b} here.`,
      sub_swap: 'A is smaller than B → we calculate B − A and put a minus in front of the result.',
      sub_col: (k, a, bin, b, dig) => `Column ${k}: ${a}${bin ? ` − borrowed ${bin}` : ''} − ${b} = <b>${dig}</b>.`,
      sub_borrow: (k, a, bin, b, base, dig) =>
        `Column ${k}: ${a}${bin ? ` − ${bin}` : ''} is smaller than ${b} → borrow 1 from the left (= ${base}): ${a}${bin ? ` − ${bin}` : ''} + ${base} − ${b} = <b>${dig}</b>.`,
      sub_trim: 'Drop the leading zeros.',
      mul_intro: (b) =>
        b === 2
          ? '<b>Binary multiplication</b> is especially easy: for every 1 in B, copy A – shifted to the left accordingly. For every 0 there are only zeros. Then add everything up.'
          : `<b>Long multiplication</b> in base ${b}: multiply A by every digit of B, shift each partial product left by its position, then add them all.`,
      mul_row: (j, d, p, base) =>
        base === 2
          ? d === '1'
            ? `Digit ${j} of B is 1 → copy A, shifted ${j} ${s(j, 'place', 'places')} to the left.`
            : `Digit ${j} of B is 0 → only zeros.`
          : `Digit ${j} of B is <b>${d}</b>: A × ${d} = ${p}, shifted ${j} ${s(j, 'place', 'places')} to the left.`,
      mul_sum: 'Add the partial products column by column (with carries, like addition):',
      div_intro: (b) =>
        `<b>Long division</b> in base ${b}: bring down the digits of A one by one. How many times does B fit into the current number? That is the next digit of the result – subtract and continue.`,
      div_gather: (r, y) => `First take enough digits for B to fit: ${r} ≥ ${y}.`,
      div_small: (r, y) => `${r} is smaller than B (${y}) and there are no more digits → B fits 0 times.`,
      div_step: (r, y, q, prod, rem) => `${r} ÷ ${y}: fits <b>${q}</b> times. ${r} − ${prod} = <b>${rem}</b>.`,
      div_down: (d, r) => `Bring down the next digit ${d} → ${r}.`,
      div_done: (q, r) => `Result: <b>${q}</b> remainder <b>${r}</b>. Check: quotient × B + remainder = A.`,
      lg: {
        AND: 'AND gives 1 only if <b>both</b> bits are 1. Handy for <b>masking</b>: wherever the mask is 0, the result is 0.',
        OR: 'OR gives 1 if <b>at least one</b> of the bits is 1. Handy for <b>setting</b> bits.',
        XOR: 'XOR (exclusive or) gives 1 if the bits are <b>different</b>. Handy for <b>toggling</b> bits and for comparing.',
        NOT: 'NOT flips every bit: 0 becomes 1, 1 becomes 0. The result depends on how many bits you work with.',
        NAND: 'NAND is NOT AND: 0 only if both bits are 1. You can build any computer from NAND gates alone.',
        NOR: 'NOR is NOT OR: 1 only if both bits are 0.',
        XNOR: 'XNOR is NOT XOR: 1 if both bits are <b>equal</b>.',
        SHL: (n) => `Shift left by ${n}: all bits move ${n} ${s(n, 'place', 'places')} to the left, zeros come in on the right. Same as <b>× 2${sup(n)}</b>.`,
        SHR: (n) => `Shift right by ${n}: all bits move to the right, the rightmost ${n} bit are dropped. Same as <b>÷ 2${sup(n)}</b> (rounded down).`,
      },
      lg_width: (w) => `We work with ${w} bits – shorter numbers are padded with zeros on the left.`,
      lg_bit: (k, a, op, b, r) => `Bit ${k}: ${a} ${op} ${b} = <b>${r}</b>.`,
      lg_not: (k, a, r) => `Bit ${k}: NOT ${a} = <b>${r}</b>.`,
      lg_done: 'Done – all bits combined.',
      sh_move: (n, left) => `All bits move ${n} ${s(n, 'place', 'places')} to the ${left ? 'left' : 'right'}.`,
      sh_fill: (n, left, lost) =>
        `${n} ${s(n, 'zero is', 'zeros are')} filled in on the ${left ? 'right' : 'left'}.` + (lost ? ` ${lost} bit fall off the edge and are lost.` : ''),
      res: 'Result',
      check: 'Check',
    },
  };
  const t = TV.t;
  const L = () => STRINGS[TV.lang] || STRINGS.en;
  // #endregion

  // #region Zahlen lesen + schreiben
  const abs = (v) => (v < 0n ? -v : v);
  const digits = (v, b) => abs(v).toString(b).toUpperCase();
  const dval = (ch) => (ch === ' ' || ch === undefined ? 0 : DIG.indexOf(ch));
  const dchar = (n) => DIG[n];
  /** Liest eine Zahl; Präfix 0b/0o/0x gewinnt vor der gewählten Basis. */
  function parse(raw, base) {
    let str = String(raw).trim().replace(/[\s_'’]/g, '').toUpperCase();
    if (!str) return { empty: true };
    let neg = false;
    if (str[0] === '-' || str[0] === '−') {
      neg = true;
      str = str.slice(1);
    }
    const pre = { '0B': 2, '0O': 8, '0X': 16 }[str.slice(0, 2)];
    if (pre && str.length > 2) {
      base = pre;
      str = str.slice(2);
    }
    if (!str) return { error: t('e_empty') };
    if (/[.,]/.test(str)) return { error: t('e_frac') };
    let v = 0n;
    const B = BigInt(base);
    for (const ch of str) {
      const d = DIG.indexOf(ch);
      if (d < 0 || d >= base) return { error: t('e_digit', ch, base) };
      v = v * B + BigInt(d);
    }
    return { value: neg ? -v : v, base };
  }
  // #region Kommazahlen: exakt als Bruch fn/fd (0 ≤ fn < fd), Periode wird erkannt
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  /** Wie parse, erlaubt aber einen Punkt/ein Komma. Ergebnis: value (Ganzzahlteil), fn/fd, neg */
  function parseReal(raw, base) {
    const str = String(raw).trim().replace(/[\s_'’]/g, '');
    const m = str.match(/^([-−]?)([^.,]*)[.,]([^.,]*)$/);
    if (!m) return parse(str, base);
    const ip = parse(m[1] + (m[2] || '0'), base);
    if (ip.error || ip.empty) return ip;
    const b = ip.base;
    let fn = 0n;
    let fd = 1n;
    for (const ch of m[3].toUpperCase()) {
      const d = DIG.indexOf(ch);
      if (d < 0 || d >= b) return { error: t('e_digit', ch, b) };
      fn = fn * BigInt(b) + BigInt(d);
      fd *= BigInt(b);
    }
    if (fn === 0n) return { value: ip.value, base: b };
    const g = gcd(fn, fd);
    return { value: abs(ip.value), fn: fn / g, fd: fd / g, neg: m[1] !== '', base: b, frac: true };
  }
  /** Nachkommaziffern von n/d zur Basis b; per = Index, ab dem sich alles wiederholt (−1: endet) */
  function fracDigits(n, d, b, max = 40) {
    const seen = new Map();
    const B = BigInt(b);
    let str = '';
    while (n !== 0n && str.length < max) {
      if (seen.has(n)) return { s: str, per: seen.get(n), cut: false };
      seen.set(n, str.length);
      n *= B;
      str += DIG[Number(n / d)];
      n %= d;
    }
    return { s: str, per: -1, cut: n !== 0n };
  }
  /** HTML mit überstrichener Periode */
  function realHtml(ip, f, b, neg) {
    const head = (neg ? '−' : '') + fmt(ip, b);
    if (!f.s) return esc(head);
    const per = f.per >= 0 ? `<span class="per">${f.s.slice(f.per)}</span>` : '';
    return esc(head) + '.' + (f.per >= 0 ? f.s.slice(0, f.per) + per : f.s) + (f.cut ? '…' : '');
  }
  const rnum = (html, b) => `<span class="num">${html}<sub>${b}</sub></span>`;
  /** Bruch als Dezimalzahl mit Periode, z. B. 0.3 oder 0.(3) */
  const dec = (n, d) => realHtml(n / d, fracDigits(n % d, d, 10, 24), 10, false);
  /** Klartext zum Kopieren/Eintippen: Periode ausgeschrieben, max. ~32 Nachkommastellen */
  function realText(ip, n, d, b, neg) {
    const f = fracDigits(n, d, b, 64);
    let str = f.s;
    if (f.per >= 0) while (str.length < 32) str += f.s.slice(f.per);
    return (neg ? '-' : '') + digits(ip, b) + (str ? '.' + str.slice(0, 32) : '');
  }
  // #endregion

  /** Gruppiert Ziffern zum Lesen: BIN/HEX in 4er, DEC in 3er (schmales Leerzeichen), OCT in 3er. */
  function fmt(v, b, group = true) {
    let str = digits(v, b);
    const g = { 2: 4, 16: 4, 10: 3, 8: 3 }[b];
    if (group && g && str.length > g) str = str.replace(new RegExp('\\B(?=(.{' + g + '})+$)', 'g'), b === 10 ? ' ' : ' ');
    return (v < 0n ? '−' : '') + str;
  }
  const num = (str, b) => `<span class="num">${esc(str)}<sub>${b}</sub></span>`;
  const nb = (v, b) => num(fmt(v, b), b);
  const dv = (ch) => (DIG.indexOf(ch) > 9 ? ` (= ${DIG.indexOf(ch)})` : '');
  const bitLen = (v) => (v === 0n ? 1 : abs(v).toString(2).length);
  // #endregion

  // #region Bausteine für die Bühne
  // Eine Ziffernzeile, rechtsbündig auf N Spalten. cells: Array von {t, c} von links nach rechts.
  function drow(cells, N, label = '', cls = '') {
    const pad = Array.from({ length: Math.max(0, N - cells.length) }, () => ({ t: '' }));
    return (
      `<div class="drow ${cls}"><span class="dl">${label}</span>` +
      pad
        .concat(cells)
        .map((c) => `<span class="d ${c.c || ''}"${c.title ? ` title="${esc(c.title)}"` : ''}>${c.t === '' ? '' : esc(c.t)}</span>`)
        .join('') +
      '</div>'
    );
  }
  const strCells = (str, fn = () => '') => str.split('').map((ch, i) => ({ t: ch === ' ' ? '' : ch, c: fn(i, ch) }));
  const rule = (N) => `<div class="drow rule"><span class="dl"></span>${'<span class="d"></span>'.repeat(N)}</div>`;
  const board = (inner, cls = '') => `<div class="board ${cls}">${inner}</div>`;
  // #endregion

  // #region Rechenweg: Umrechnen
  function genToDec(v, b, steps, final = true) {
    const ds = digits(v, b);
    const n = ds.length;
    const head = (active, done) =>
      `<div class="drow posrow"><span class="dl"></span>${ds
        .split('')
        .map((ch, i) => {
          const k = n - 1 - i;
          const c = k === active ? 'hl' : k < done ? 'done' : '';
          return `<span class="d ${c}">${ch}<i class="pos">${b}${sup(k)}</i></span>`;
        })
        .join('')}</div>`;
    steps.push({ html: board(head(-1, 0)), text: L().td_intro(b) });
    let sum = 0n;
    const terms = [];
    for (let k = 0; k < n; k++) {
      const ch = ds[n - 1 - k];
      const d = BigInt(dval(ch));
      const w = BigInt(b) ** BigInt(k);
      const p = d * w;
      sum += p;
      terms.unshift({ k, ch, d, w, p });
      const list = terms
        .map(
          (x) =>
            `<div class="term ${x.k === k ? 'fresh' : ''} ${x.d === 0n ? 'zero' : ''}"><span>${x.ch} × ${b}${sup(x.k)}</span><span>= ${x.d} × ${fmt(x.w, 10)}</span><span>= <b>${fmt(x.p, 10)}</b></span></div>`,
        )
        .join('');
      steps.push({
        html: board(head(k, k) + `<div class="terms">${list}</div><div class="sum fresh">Σ = <b>${fmt(sum, 10)}</b></div>`),
        text: d === 0n ? L().td_zero(k) : L().td_term(k, ch, dv(ch), b, fmt(w, 10), fmt(p, 10), fmt(sum, 10)),
      });
    }
    if (final)
      steps.push({
        html: board(head(-1, n) + `<div class="sum big fresh">${num(ds, b)} = ${nb(sum, 10)}</div>`),
        text: L().td_done(nb(sum, 10)),
        result: sum,
      });
    return sum;
  }

  function genFromDec(v, b, steps) {
    if (v === 0n) {
      steps.push({ html: board(`<div class="sum big fresh">${num('0', 10)} = ${num('0', b)}</div>`), text: L().fd_zero, result: 0n });
      return;
    }
    steps.push({ html: board(`<div class="divlist"></div>`), text: L().fd_intro(b) });
    const lines = [];
    let n = v;
    while (n > 0n) {
      const q = n / BigInt(b);
      const r = Number(n % BigInt(b));
      lines.push({ n, q, r });
      const list = lines
        .map(
          (l, i) =>
            `<div class="divline ${i === lines.length - 1 ? 'fresh' : ''}"><span class="dn">${fmt(l.n, 10)}</span><span>÷ ${b} =</span><span class="dq">${fmt(l.q, 10)}</span><span class="dr">R <b>${l.r}</b>${l.r > 9 ? ` → ${dchar(l.r)}` : ''}</span></div>`,
        )
        .join('');
      steps.push({ html: board(`<div class="divlist">${list}</div>`), text: L().fd_step(fmt(n, 10), b, fmt(q, 10), r, dchar(r)) });
      n = q;
    }
    const list = lines
      .map(
        (l, i) =>
          `<div class="divline"><span class="dn">${fmt(l.n, 10)}</span><span>÷ ${b} =</span><span class="dq">${fmt(l.q, 10)}</span><span class="dr read" style="--i:${lines.length - 1 - i}">R <b>${l.r}</b>${l.r > 9 ? ` → ${dchar(l.r)}` : ''}</span></div>`,
      )
      .join('');
    steps.push({
      html: board(`<div class="divlist reading">${list}<span class="readup" aria-hidden="true"></span></div><div class="sum big fresh">${nb(v, 10)} = ${nb(v, b)}</div>`),
      text: L().fd_read,
      result: v,
    });
  }

  const LOG2 = { 2: 1, 4: 2, 8: 3, 16: 4, 32: 5 };
  // Basis (Zweierpotenz) → Binär: jede Ziffer wird zu g Bits
  function genExpand(v, from, steps) {
    const g = LOG2[from];
    const ds = digits(v, from);
    steps.push({ html: board(drow(strCells(ds), ds.length * g, '', 'big')), text: L().gr_from(from, g) });
    for (let i = 0; i < ds.length; i++) {
      const groups = ds
        .split('')
        .map((ch, j) =>
          j <= i
            ? `<span class="grp ${j === i ? 'fresh hl' : ''}"><b>${ch}</b><span>${dval(ch).toString(2).padStart(g, '0')}</span></span>`
            : `<span class="grp todo"><b>${ch}</b><span>${'·'.repeat(g)}</span></span>`,
        )
        .join('');
      const ch = ds[i];
      steps.push({ html: board(`<div class="groups">${groups}</div>`), text: L().gr_expand(ch, dval(ch), dval(ch).toString(2).padStart(g, '0')) });
    }
    const full = ds
      .split('')
      .map((ch) => dval(ch).toString(2).padStart(g, '0'))
      .join('');
    const lead = full.length - full.replace(/^0+(?=.)/, '').length;
    steps.push({
      html: board(drow(strCells(full, (i) => (i < lead ? 'strike' : 'fresh')), full.length, '', 'big') + `<div class="sum big fresh">${num(ds, from)} = ${nb(v, 2)}</div>`),
      text: L().gr_trim,
      result: v,
    });
  }
  // Binär → Basis (Zweierpotenz): von rechts gruppieren
  function genGroup(v, to, steps) {
    const g = LOG2[to];
    const raw = digits(v, 2);
    const z = (g - (raw.length % g)) % g;
    const bits = '0'.repeat(z) + raw;
    const nGroups = bits.length / g;
    steps.push({ html: board(drow(strCells(raw), bits.length, '', 'big')), text: L().gr_to(to, g) });
    if (z) steps.push({ html: board(drow(strCells(bits, (i) => (i < z ? 'fresh pad' : '')), bits.length, '', 'big')), text: L().gr_pad(z) });
    const out = [];
    for (let k = 0; k < nGroups; k++) {
      const gi = nGroups - 1 - k;
      const chunk = bits.slice(gi * g, gi * g + g);
      const val = parseInt(chunk, 2);
      out[gi] = dchar(val);
      const groups = Array.from({ length: nGroups }, (_, j) => {
        const c = bits.slice(j * g, j * g + g);
        return out[j] !== undefined
          ? `<span class="grp ${j === gi ? 'fresh hl' : ''}"><span>${c}</span><b>${out[j]}</b></span>`
          : `<span class="grp todo"><span>${c}</span><b>·</b></span>`;
      }).join('');
      const expr = chunk
        .split('')
        .map((bit, i) => (bit === '1' ? 2 ** (g - 1 - i) : null))
        .filter((x) => x !== null)
        .join(' + ') || '0';
      steps.push({ html: board(`<div class="groups">${groups}</div>`), text: L().gr_group(chunk, expr, val, dchar(val)) });
    }
    steps.push({ html: board(`<div class="sum big fresh">${nb(v, 2)} = ${nb(v, to)}</div>`), text: L().gr_trim, result: v });
  }

  function genConvert(v, from, to) {
    const steps = [];
    const neg = v < 0n;
    const a = abs(v);
    if (from === to) steps.push({ html: board(`<div class="sum big">${nb(v, from)}</div>`), text: L().cv_same(from), result: v });
    else if (to === 10) genToDec(a, from, steps);
    else if (from === 10) genFromDec(a, to, steps);
    else if (LOG2[from] && LOG2[to]) {
      if (from !== 2 && to !== 2) steps.push({ html: board(`<div class="sum big">${nb(a, from)} → ${num('?', to)}</div>`), text: L().via_bin(from, to) });
      if (from !== 2) genExpand(a, from, steps);
      if (to !== 2) {
        if (from !== 2) steps.push({ html: board(`<div class="sum big">${nb(a, 2)}</div>`), text: L().phase2bin(to) });
        genGroup(a, to, steps);
      }
    } else {
      steps.push({ html: board(`<div class="sum big">${nb(a, from)} → ${num('?', to)}</div>`), text: L().via_dec(from, to) });
      genToDec(a, from, steps, false);
      steps.push({ html: board(`<div class="sum big">${nb(a, from)} = ${nb(a, 10)}</div>`), text: L().phase2(to) });
      genFromDec(a, to, steps);
    }
    if (neg) {
      const last = steps[steps.length - 1];
      last.html += board(`<div class="sum big fresh">${nb(v, from)} = ${nb(v, to)}</div>`);
      last.text += ' ' + L().neg_note('');
    }
    steps[steps.length - 1].result = v;
    return steps;
  }
  function genConvertReal(r) {
    const { v: ip, frac, from, to } = r;
    const { n, d, neg } = frac;
    const src = rnum(realHtml(ip, fracDigits(n, d, from), from, neg), from);
    const dst = () => rnum(realHtml(ip, fracDigits(n, d, to), to, neg), to);
    if (from === to) return [{ html: board(`<div class="sum big">${src}</div>`), text: L().fr_same(from), result: { ip, n, d } }];
    const steps = [];
    steps.push({
      html: board(`<div class="sum big">${src} → ${num('?', to)}</div>`),
      text: L().fr_split(nb(ip, from), rnum('0.' + fracDigits(n, d, from).s, from)),
    });
    // 1) Ganzzahlteil wie gehabt
    const intSteps = genConvert(ip, from, to);
    intSteps[0].text = L().fr_int + ' ' + intSteps[0].text;
    steps.push(...intSteps);
    // 2) Nachkommateil der Quelle → Dezimalwert (Stellenwerte mit negativen Potenzen)
    if (from !== 10) {
      const fs = fracDigits(n, d, from).s;
      const head = (active) =>
        `<div class="drow posrow"><span class="dl">0.</span>${fs
          .split('')
          .map((ch, i) => `<span class="d ${i === active ? 'hl' : i < active ? 'done' : ''}">${ch}<i class="pos">${from}${sup('−' + (i + 1))}</i></span>`)
          .join('')}</div>`;
      steps.push({ html: board(head(-1)), text: L().fr_toDec(from) });
      let sn = 0n;
      let sd = 1n;
      const terms = [];
      for (let k = 1; k <= fs.length; k++) {
        const ch = fs[k - 1];
        const dg = BigInt(dval(ch));
        const w = BigInt(from) ** BigInt(k);
        sn = sn * BigInt(from) + dg; // Summe = sn / from^k
        sd = w;
        terms.push(
          `<div class="term ${k === fs.length ? '' : ''} fresh-last ${dg === 0n ? 'zero' : ''}"><span>${ch} × ${from}${sup('−' + k)}</span><span>= ${dg} × ${dec(1n, w)}</span><span>= <b>${dec(dg, w)}</b></span></div>`,
        );
        const list = terms.map((x, i) => (i === terms.length - 1 ? x.replace('fresh-last', 'fresh') : x)).join('');
        steps.push({
          html: board(head(k - 1) + `<div class="terms">${list}</div><div class="sum fresh">Σ = <b>${dec(sn, sd)}</b></div>`),
          text: L().fr_term(k, `${ch}${dv(ch)}`, from, dec(1n, w), dec(dg, w), dec(sn, sd)),
        });
      }
    }
    // 3) Dezimalwert → Zielbasis durch wiederholtes Multiplizieren
    if (to !== 10) {
      steps.push({ html: board(`<div class="divlist"></div>`), text: L().fr_mul(to) });
      const lines = [];
      const seen = new Map();
      let cn = n;
      let endText = L().fr_zero;
      for (let i = 0; ; i++) {
        if (cn === 0n) break;
        if (seen.has(cn)) {
          endText = L().fr_period(dec(cn, d));
          lines.forEach((l, j) => (l.per = j >= seen.get(cn)));
          break;
        }
        if (i >= 16) {
          endText = L().fr_cut;
          break;
        }
        seen.set(cn, i);
        const pn = cn * BigInt(to);
        const dig = Number(pn / d);
        lines.push({ f: dec(cn, d), p: dec(pn, d), dig: DIG[dig], val: dig });
        const list = lines
          .map(
            (l, j) =>
              `<div class="divline frac ${j === lines.length - 1 ? 'fresh' : ''}"><span class="dn">${l.f}</span><span>× ${to} =</span><span class="dq">${l.p}</span><span class="dr">→ <b>${l.dig}</b>${l.val > 9 ? ` (${l.val})` : ''}</span></div>`,
          )
          .join('');
        steps.push({ html: board(`<div class="divlist">${list}</div>`), text: L().fr_step(lines[i].f, to, lines[i].p, lines[i].dig) });
        cn = pn % d;
      }
      const list = lines
        .map(
          (l, j) =>
            `<div class="divline frac ${l.per ? 'per-line' : ''}"><span class="dn">${l.f}</span><span>× ${to} =</span><span class="dq">${l.p}</span><span class="dr read" style="--i:${j}">→ <b>${l.dig}</b></span></div>`,
        )
        .join('');
      steps.push({ html: board(`<div class="divlist reading down">${list}<span class="readup" aria-hidden="true"></span></div>`), text: endText + ' ' + L().fr_read });
    }
    steps.push({
      html: board(`<div class="sum big fresh">${src} = ${dst()}</div>`),
      text: `${L().fr_done} <b>${realHtml(ip, fracDigits(n, d, to), to, neg)}</b>`,
      result: { ip, n, d },
    });
    return steps;
  }
  // #endregion

  // #region Rechenweg: Rechnen
  /** Schriftliche Addition x + y (x, y ≥ 0) zur Basis b */
  function genAddCols(x, y, b, steps, sign = '') {
    const xs = digits(x, b);
    const ys = digits(y, b);
    const n = Math.max(xs.length, ys.length);
    const N = n + 1;
    const cols = [];
    let c = 0;
    for (let k = 0; k < n; k++) {
      const ach = xs[xs.length - 1 - k];
      const bch = ys[ys.length - 1 - k];
      const sum = dval(ach) + dval(bch) + c;
      cols.push({ ach: ach || '0', bch: bch || '0', cin: c, sum, dig: sum % b, cout: Math.floor(sum / b) });
      c = Math.floor(sum / b);
    }
    const draw = (done, active) => {
      // Spalten von rechts (k=0) nach links (k=N-1)
      const carry = [];
      const A = [];
      const B = [];
      const R = [];
      for (let k = N - 1; k >= 0; k--) {
        const hl = k === active ? 'hl' : '';
        const cin = k > 0 && k <= done && cols[k - 1] && cols[k - 1].cout ? cols[k - 1].cout : 0;
        carry.push({ t: cin ? String(cin) : '', c: 'carry ' + (k === done && k === active + 1 ? 'fresh' : '') });
        A.push({ t: xs[xs.length - 1 - k] || '', c: hl });
        B.push({ t: ys[ys.length - 1 - k] || '', c: hl });
        let r = '';
        let rc = '';
        if (k < done && k < n) r = dchar(cols[k].dig);
        if (k === n && done > n) r = String(c);
        if (k === active || (k === n && done > n && active === n)) rc = 'fresh res';
        else if (r) rc = 'res';
        R.push({ t: r, c: rc });
      }
      return board(drow(carry, N, '', 'carries') + drow(A, N, 'A') + drow(B, N, '+') + rule(N) + drow(R, N, '='));
    };
    steps.push({ html: draw(0, -1), text: L().add_intro(b) });
    for (let k = 0; k < n; k++) {
      const col = cols[k];
      steps.push({
        html: draw(k + 1, k),
        text: L().add_col(k, `${col.ach}${dv(col.ach)}`, `${col.bch}${dv(col.bch)}`, col.cin, col.sum, b, dchar(col.dig), col.cout),
      });
    }
    if (c) steps.push({ html: draw(n + 1, n), text: L().add_last(c) });
    const res = x + y;
    steps.push({ html: draw(c ? n + 1 : n, -1) + board(`<div class="sum big fresh">${sign}${nb(res, b)} = ${sign}${nb(res, 10)}</div>`), text: `${L().res}: <b>${sign}${fmt(res, b)}</b>` });
    return res;
  }
  /** Schriftliche Subtraktion x − y (x ≥ y ≥ 0) zur Basis b */
  function genSubCols(x, y, b, steps, sign = '') {
    const xs = digits(x, b);
    const ys = digits(y, b);
    const n = xs.length;
    const cols = [];
    let bin = 0;
    for (let k = 0; k < n; k++) {
      const ach = xs[n - 1 - k];
      const bch = ys[ys.length - 1 - k] || '0';
      const a = dval(ach) - bin;
      const bb = dval(bch);
      const borrow = a < bb;
      cols.push({ ach, bch, bin, borrow, dig: borrow ? a + b - bb : a - bb });
      bin = borrow ? 1 : 0;
    }
    const draw = (done, active) => {
      const brow = [];
      const A = [];
      const B = [];
      const R = [];
      for (let k = n - 1; k >= 0; k--) {
        const hl = k === active ? 'hl' : '';
        // Leihmarke über der Stelle, die verliehen hat (k), wenn Stelle k-1 geliehen hat
        const lent = k > 0 && k <= done && cols[k - 1].borrow;
        brow.push({ t: lent ? '−1' : '', c: 'carry ' + (lent && k === active + 1 ? 'fresh' : '') });
        A.push({ t: xs[n - 1 - k], c: hl + (k < done && cols[k].borrow ? ' lent' : '') });
        B.push({ t: ys[ys.length - 1 - k] || '', c: hl });
        R.push({ t: k < done ? dchar(cols[k].dig) : '', c: k === active ? 'fresh res' : k < done ? 'res' : '' });
      }
      return board(drow(brow, n, '', 'carries') + drow(A, n, 'A') + drow(B, n, '−') + rule(n) + drow(R, n, '='));
    };
    steps.push({ html: draw(0, -1), text: L().sub_intro(b) });
    for (let k = 0; k < n; k++) {
      const c = cols[k];
      const a = `${c.ach}${dv(c.ach)}`;
      const bb = `${c.bch}${dv(c.bch)}`;
      steps.push({
        html: draw(k + 1, k),
        text: c.borrow ? L().sub_borrow(k, a, c.bin, bb, b, dchar(c.dig)) : L().sub_col(k, a, c.bin, bb, dchar(c.dig)),
      });
    }
    const res = x - y;
    steps.push({ html: draw(n, -1) + board(`<div class="sum big fresh">${sign}${nb(res, b)} = ${sign}${nb(res, 10)}</div>`), text: `${L().sub_trim} ${L().res}: <b>${sign}${fmt(res, b)}</b>` });
    return res;
  }
  function genMul(x, y, b, steps, sign = '') {
    const xs = digits(x, b);
    const ys = digits(y, b);
    const res = x * y;
    const N = Math.max(digits(res, b).length, xs.length, ys.length) + 1;
    const rows = [];
    const draw = (activeJ, sum) => {
      let h = drow(strCells(xs), N, 'A') + drow(strCells(ys, (i) => (ys.length - 1 - i === activeJ ? 'hl' : '')), N, '×') + rule(N);
      rows.forEach((r, j) => {
        const cells = strCells(r.str + ' '.repeat(j), (i) => (i >= r.str.length ? 'shift' : j === activeJ ? 'fresh' : r.zero ? 'dim' : ''));
        h += drow(cells.map((c) => (c.t === ' ' ? { t: '·', c: 'shift' } : c)), N, j ? '+' : '');
      });
      if (sum) h += rule(N) + drow(strCells(digits(res, b), () => 'fresh res'), N, '=');
      return board(h);
    };
    steps.push({ html: draw(-1, false), text: L().mul_intro(b) });
    for (let j = 0; j < ys.length; j++) {
      const d = ys[ys.length - 1 - j];
      const p = x * BigInt(dval(d));
      rows.push({ str: p === 0n ? '0'.repeat(xs.length) : digits(p, b), zero: p === 0n });
      steps.push({ html: draw(j, false), text: L().mul_row(j, d, num(digits(p, b), b), b) });
    }
    steps.push({ html: draw(-1, true), text: L().mul_sum });
    steps.push({ html: draw(-1, true) + board(`<div class="sum big fresh">${sign}${nb(res, b)} = ${sign}${nb(res, 10)}</div>`), text: `${L().res}: <b>${sign}${fmt(res, b)}</b>` });
    return res;
  }
  function genDiv(x, y, b, steps, sign = '') {
    const xs = digits(x, b);
    const B = BigInt(b);
    const ystr = digits(y, b);
    steps.push({ html: board(`<div class="divhead">${num(xs, b)} ÷ ${num(ystr, b)} = <span class="q">?</span></div>`), text: L().div_intro(b) });
    let r = 0n;
    let q = '';
    const work = [];
    let i = 0;
    const head = (used, active) =>
      `<div class="divhead"><span class="dd">${xs
        .split('')
        .map((ch, j) => `<span class="${j < used ? 'used' : ''} ${j === active ? 'hl' : ''}">${ch}</span>`)
        .join('')}</span> ÷ ${num(ystr, b)} = <span class="q">${q || '…'}</span></div>`;
    const list = () => `<div class="work">${work.map((w, j) => `<div class="wline ${j === work.length - 1 ? 'fresh' : ''}">${w}</div>`).join('')}</div>`;
    // Anfang: so viele Ziffern sammeln, bis y hineinpasst (oder Ende)
    while (i < xs.length && r * B + BigInt(dval(xs[i])) < y && i < xs.length - 1) {
      r = r * B + BigInt(dval(xs[i]));
      i++;
    }
    let first = true;
    while (i < xs.length) {
      r = r * B + BigInt(dval(xs[i]));
      i++;
      const qd = r / y;
      const prod = qd * y;
      const rem = r - prod;
      q += dchar(Number(qd));
      const rs = fmt(r, b);
      if (first && i > 1) work.push(`<span class="muted">${L().div_gather(num(rs, b), num(ystr, b))}</span>`);
      else if (!first) work.push(`<span class="muted">${L().div_down(xs[i - 1], num(rs, b))}</span>`);
      work.push(`${num(rs, b)} − ${dchar(Number(qd))} × ${num(ystr, b)} = ${num(rs, b)} − ${num(fmt(prod, b), b)} = <b>${num(fmt(rem, b), b)}</b>`);
      steps.push({
        html: board(head(i, i - 1) + list()),
        text: qd === 0n && i === xs.length && first ? L().div_small(num(rs, b), num(ystr, b)) : L().div_step(num(rs, b), num(ystr, b), dchar(Number(qd)), num(fmt(prod, b), b), num(fmt(rem, b), b)),
      });
      r = rem;
      first = false;
    }
    const Q = x / y;
    const R = x % y;
    q = digits(Q, b);
    steps.push({
      html: board(head(xs.length, -1) + list()) + board(`<div class="sum big fresh">${sign}${nb(Q, b)} <span class="muted">${t('remainder')}</span> ${nb(R, b)}</div><div class="sum">${L().check}: ${nb(Q, b)} × ${nb(y, b)} + ${nb(R, b)} = ${nb(x, b)}</div>`),
      text: L().div_done(`${sign}${fmt(Q, b)}`, fmt(R, b)),
    });
    return Q;
  }
  function genArith(a, op, bv, b) {
    const steps = [];
    if (op === '+' || op === '-') {
      const y = op === '-' ? -bv : bv; // a − b = a + (−b)
      const head = `<div class="sum big">${nb(a, b)} ${ASYM[op]} ${nb(bv, b)}</div>`;
      if (op === '-' && bv < 0n) steps.push({ html: board(head), text: L().neg_note(L().neg_sub) });
      if (a >= 0n && y >= 0n) genAddCols(a, y, b, steps);
      else if (a < 0n && y < 0n) {
        steps.push({ html: board(head), text: L().neg_note(L().neg_add_same) });
        genAddCols(-a, -y, b, steps, '−');
      } else {
        // gemischte Vorzeichen → größerer minus kleinerer Betrag
        const big = abs(a) >= abs(y) ? a : y;
        const small = big === a ? y : a;
        const sign = big < 0n && abs(a) !== abs(y) ? '−' : '';
        if (op === '-' && a >= 0n && bv > 0n) {
          if (a < bv) steps.push({ html: board(head), text: L().sub_swap });
        } else steps.push({ html: board(head), text: L().neg_note(L().neg_add_mix(nb(big, b))) });
        genSubCols(abs(big), abs(small), b, steps, sign);
      }
      steps[steps.length - 1].result = op === '+' ? a + bv : a - bv;
    } else if (op === '*') {
      const neg = (a < 0n) !== (bv < 0n) && a !== 0n && bv !== 0n;
      if (a < 0n || bv < 0n) steps.push({ html: board(`<div class="sum big">${nb(a, b)} × ${nb(bv, b)}</div>`), text: L().neg_note(L().neg_mul(neg)) });
      genMul(abs(a), abs(bv), b, steps, neg ? '−' : '');
      steps[steps.length - 1].result = a * bv;
    } else {
      const neg = (a < 0n) !== (bv < 0n) && abs(a) >= abs(bv);
      if (a < 0n || bv < 0n) steps.push({ html: board(`<div class="sum big">${nb(a, b)} ÷ ${nb(bv, b)}</div>`), text: L().neg_note(L().neg_mul((a < 0n) !== (bv < 0n))) });
      genDiv(abs(a), abs(bv), b, steps, neg ? '−' : '');
      steps[steps.length - 1].result = a / bv; // BigInt rundet Richtung 0
    }
    return steps;
  }
  // #endregion

  // #region Rechenweg: Logik
  function truthTable(op, hl) {
    if (op === 'NOT')
      return `<table class="tt"><tr><th>A</th><th>NOT A</th></tr>${[0, 1]
        .map((a) => `<tr class="${hl && hl[0] === a ? 'hl' : ''}"><td>${a}</td><td>${BIT.NOT(a)}</td></tr>`)
        .join('')}</table>`;
    return `<table class="tt"><tr><th>A</th><th>B</th><th>${op}</th></tr>${[
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]
      .map(([a, b]) => `<tr class="${hl && hl[0] === a && hl[1] === b ? 'hl' : ''}"><td>${a}</td><td>${b}</td><td>${BIT[op](a, b)}</td></tr>`)
      .join('')}</table>`;
  }
  function genLogic(a, bv, op, w, shift) {
    const steps = [];
    const as = BigInt.asUintN(w, a).toString(2).padStart(w, '0');
    const label = (i) => (w - 1 - i) % 4 === 0 && w > 8 ? 'nib' : '';
    if (op === 'SHL' || op === 'SHR') {
      const left = op === 'SHL';
      const res = left ? BigInt.asUintN(w, BigInt.asUintN(w, a) << BigInt(shift)) : BigInt.asUintN(w, a) >> BigInt(shift);
      const rs = res.toString(2).padStart(w, '0');
      const lost = left ? as.slice(0, Math.min(shift, w)).replace(/0/g, '').length : as.slice(Math.max(0, w - shift)).replace(/0/g, '').length;
      const base = drow(strCells(as), w, 'A', 'bits');
      steps.push({ html: board(base), text: L().lg[op](shift) + ' ' + L().lg_width(w) });
      // Bits gleiten um n Zellen; was über den Rand fällt, blendet aus
      const n = Math.min(shift, w);
      const moving = strCells(as, (i) => (left ? i < n : i >= w - n) ? 'drop' : '');
      steps.push({
        html: board(drow(moving, w, '', `bits moving ${left ? 'to-left' : 'to-right'}`).replace('class="drow', `style="--n:${n}" class="drow`)),
        text: L().sh_move(shift, left),
      });
      steps.push({
        html: board(base + drow(strCells(rs, (i) => (left ? (i >= w - shift ? 'fresh pad' : '') : i < shift ? 'fresh pad' : '')), w, LSYM[op] + ' ' + shift, 'bits')),
        text: L().sh_fill(Math.min(shift, w), left, lost),
      });
      steps.push({
        html: board(base + drow(strCells(rs), w, '=', 'bits res')) + board(`<div class="sum big fresh">${nb(BigInt.asUintN(w, a), 10)} ${LSYM[op]} ${shift} = ${nb(res, 10)} = ${nb(res, 16)}</div>`),
        text: L().lg_done,
        result: res,
      });
      return steps;
    }
    const bs = op === 'NOT' ? '' : BigInt.asUintN(w, bv).toString(2).padStart(w, '0');
    const out = [];
    const draw = (active, hl) => {
      const cls = (i) => (w - 1 - i === active ? 'hl' : '') + ' ' + label(i);
      let h = drow(strCells(as, cls), w, 'A', 'bits');
      if (op !== 'NOT') h += drow(strCells(bs, cls), w, 'B', 'bits');
      h += rule(w);
      const R = Array.from({ length: w }, (_, i) => {
        const k = w - 1 - i;
        return { t: out[k] !== undefined ? String(out[k]) : '', c: (k === active ? 'fresh res' : out[k] !== undefined ? 'res' : '') + ' ' + label(i) };
      });
      h += drow(R, w, op === 'NOT' ? 'NOT' : op, 'bits');
      return `<div class="logic-grid">${board(h)}${truthTable(op, hl)}</div>`;
    };
    steps.push({ html: draw(-1), text: L().lg[op] + ' ' + L().lg_width(w) });
    for (let k = 0; k < w; k++) {
      const x = +as[w - 1 - k];
      const y = op === 'NOT' ? 0 : +bs[w - 1 - k];
      out[k] = op === 'NOT' ? BIT.NOT(x) : BIT[op](x, y);
      steps.push({ html: draw(k, op === 'NOT' ? [x] : [x, y]), text: op === 'NOT' ? L().lg_not(k, x, out[k]) : L().lg_bit(k, x, op, y, out[k]) });
    }
    const res = BigInt('0b' + out.slice().reverse().join(''));
    steps.push({ html: draw(-1) + board(`<div class="sum big fresh">${L().res}: ${nb(res, 2)} = ${nb(res, 16)} = ${nb(res, 10)}</div>`), text: L().lg_done, result: res });
    return steps;
  }
  // #endregion

  // #region Rechenweg: Zweierkomplement
  const tcRange = (w) => [-(1n << BigInt(w - 1)), (1n << BigInt(w - 1)) - 1n];
  const bitsOf = (u, w) => u.toString(2).padStart(w, '0');
  const group4 = (b) => b.replace(/\B(?=(.{4})+$)/g, ' ');
  function genTwos(r) {
    const { w, v, u } = r;
    const [lo, hi] = tcRange(w);
    const nib = (i) => ((w - i) % 4 === 0 && i ? 'nib' : '');
    const row = (bits, label, cls = () => '', rowCls = '') => drow(strCells(bits, (i) => `${cls(i)} ${nib(i)}`), w, label, 'bits ' + rowCls);
    const steps = [];
    const dv10 = (x) => fmt(x, 10);
    if (r.dir === 'enc') {
      steps.push({ html: board(`<div class="sum big">${nb(v, 10)} → ${w} Bit</div>`), text: L().tc_intro(w, dv10(lo), dv10(hi)) });
      if (v >= 0n) {
        steps.push({ html: board(row(bitsOf(u, w), '', (i) => (i === 0 ? 'fresh hl' : 'fresh'))), text: L().tc_pos(w), result: u });
      } else {
        const a = -v;
        const absBits = bitsOf(a, w);
        steps.push({ html: board(row(absBits, '|x|', () => 'fresh')), text: L().tc_absStep(nb(a, 10), w) });
        const inv = absBits.replace(/./g, (c) => (c === '1' ? '0' : '1'));
        steps.push({ html: board(row(absBits, '|x|', () => 'dim') + row(inv, '~', () => 'fresh flip')), text: L().tc_invStep });
        steps.push({ html: board(row(inv, '~') + drow([{ t: '1', c: 'fresh' }], w, '+1', 'bits') + rule(w)), text: L().tc_addIntro });
        const cur = inv.split('');
        for (let k = 0; k < w; k++) {
          const i = w - 1 - k;
          const was = cur[i];
          cur[i] = was === '1' ? '0' : '1';
          const res = cur.join('');
          // Übertrag steht über der Stelle, die ihn gerade bekommt (ab Bit 1)
          const carry = Array.from({ length: w }, (_, j) => ({ t: j === i && k > 0 ? '1' : '', c: 'carry fresh' }));
          steps.push({
            html: board(drow(carry, w, '', 'carries') + row(inv, '~', (j) => (j === i ? 'hl' : '')) + drow([{ t: '1' }], w, '+1', 'bits') + rule(w) + row(res, '=', (j) => (j === i ? 'fresh res' : j > i ? 'res' : 'dim'))),
            text: was === '1' ? L().tc_addOne(k) : L().tc_addStop(k),
          });
          if (was === '0') break;
        }
      }
    } else {
      steps.push({ html: board(row(bitsOf(u, w), '')), text: L().tc_decIntro(w) });
    }
    // Stellenwerte: vorderstes Bit negativ
    const bits = bitsOf(u, w);
    const head = (active, done) =>
      `<div class="drow posrow tc"><span class="dl"></span>${bits
        .split('')
        .map((ch, i) => {
          const k = w - 1 - i;
          return `<span class="d ${k === active ? 'hl' : k > done ? 'done' : ''} ${nib(i)} ${ch === '1' ? '' : 'dim'}">${ch}<i class="pos">${i === 0 ? '−' : ''}2${sup(k)}</i></span>`;
        })
        .join('')}</div>`;
    const set = [];
    for (let k = w - 1; k >= 0; k--) if (bits[w - 1 - k] === '1') set.push(k);
    const weight = (k) => (k === w - 1 ? -(1n << BigInt(k)) : 1n << BigInt(k));
    if (r.dir === 'dec') {
      steps.push({ html: board(head(w - 1, w)), text: bits[0] === '1' ? L().tc_msb1 : L().tc_msb0 });
      let sum = 0n;
      const terms = [];
      for (const k of set) {
        sum += weight(k);
        terms.push(`<div class="term fresh-${k}"><span>Bit ${k}</span><span>${k === w - 1 ? '−' : ''}2${sup(k)}</span><span>= <b>${dv10(weight(k))}</b></span></div>`);
        steps.push({
          html: board(head(k, k) + `<div class="terms">${terms.map((x, j) => x.replace(/fresh-\d+/, j === terms.length - 1 ? 'fresh' : '')).join('')}</div><div class="sum fresh">Σ = <b>${dv10(sum)}</b></div>`),
          text: L().tc_term(k, `${k === w - 1 ? '−' : ''}2${sup(k)}`, ` = ${dv10(weight(k))}`, dv10(sum)),
        });
      }
      if (v < 0n) {
        const inv = bits.replace(/./g, (c) => (c === '1' ? '0' : '1'));
        steps.push({
          html: board(row(bits, '') + row(inv, '~', () => 'fresh flip') + drow([{ t: '1' }], w, '+1', 'bits') + rule(w) + row(bitsOf(-v, w), '|x|', () => 'fresh res')),
          text: L().tc_alt(nb(-v, 10), dv10(v)),
        });
      }
      steps.push({ html: board(`<div class="sum big fresh">${num(bits, 2)} = ${nb(v, 10)}</div>`), text: L().tc_done(dv10(v)), result: v });
    } else {
      const expr = set.map((k) => dv10(weight(k))).join(' + ').replace(/\+ −/g, '− ') || '0';
      steps.push({
        html: board(head(-1, -1) + `<div class="sum big fresh">${nb(v, 10)} = ${num(bits, 2)} = ${num('0x' + u.toString(16).toUpperCase().padStart(Math.ceil(w / 4), '0'), 16)}</div>`),
        text: L().tc_check(expr, dv10(v)),
        result: u,
      });
    }
    return steps;
  }
  // #endregion

  // #region IEEE 754: exakt mit BigInt-Brüchen, Rundung „nearest, ties to even“
  const FMT = { 16: { E: 5, M: 10, name: 'half' }, 32: { E: 8, M: 23, name: 'float' }, 64: { E: 11, M: 52, name: 'double' } };
  const pow2 = (k) => 1n << BigInt(k);
  const blen = (x) => (x === 0n ? 0 : x.toString(2).length);
  const fpBias = (w) => (1 << (FMT[w].E - 1)) - 1;
  /** Dezimalzahl (auch 1e-7, Infinity, NaN) → exakter Bruch n/d */
  function parseDec(raw) {
    let str = String(raw).trim().replace(/[\s_'’]/g, '').replace(',', '.').toLowerCase();
    if (!str) return { empty: true };
    let neg = false;
    if (str[0] === '-' || str[0] === '−') {
      neg = true;
      str = str.slice(1);
    } else if (str[0] === '+') str = str.slice(1);
    if (/^(inf|infinity|∞)$/.test(str)) return { neg, special: 'inf' };
    if (str === 'nan') return { neg, special: 'nan' };
    const m = str.match(/^(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/);
    if (!m || (!m[1] && !m[2]) || (m[3] && Math.abs(+m[3]) > 5000)) return { error: t('e_float') };
    const fp = m[2] || '';
    let n = BigInt((m[1] || '') + fp || '0');
    let d = 10n ** BigInt(fp.length);
    const ex = m[3] ? +m[3] : 0;
    if (ex > 0) n *= 10n ** BigInt(ex);
    else if (ex < 0) d *= 10n ** BigInt(-ex);
    const g = gcd(n, d);
    return { neg, n: n / g, d: d / g };
  }
  /** Bruch → IEEE-Felder. Liefert auch die Zwischenwerte für den Rechenweg. */
  function fpEncode(p, w) {
    const { E, M } = FMT[w];
    const bias = fpBias(w);
    const emin = 1 - bias;
    const all = (1 << E) - 1;
    const sg = p.neg ? 1 : 0;
    if (p.special === 'nan') return { s: 0, ef: all, mf: pow2(M - 1), cls: 'nan' };
    if (p.special === 'inf') return { s: sg, ef: all, mf: 0n, cls: 'inf' };
    if (p.n === 0n) return { s: sg, ef: 0, mf: 0n, cls: 'zero', exact: true };
    const { n, d } = p;
    let e = blen(n) - blen(d);
    if (e >= 0 ? n < d << BigInt(e) : n << BigInt(-e) < d) e--;
    const ee = Math.max(e, emin);
    const sh = M - ee; // Wert × 2^sh = Signifikand als ganze Zahl
    const num = sh >= 0 ? n << BigInt(sh) : n;
    const den = sh >= 0 ? d : d << BigInt(-sh);
    let q = num / den;
    const r = num % den;
    const tie = 2n * r === den;
    const up = 2n * r > den || (tie && (q & 1n) === 1n);
    if (up) q += 1n;
    let ef;
    let eFinal = ee;
    if (q === pow2(M + 1)) {
      q >>= 1n;
      eFinal++;
    }
    if (eFinal > bias) return { s: sg, ef: all, mf: 0n, cls: 'inf', overflow: true, e };
    let mf = q;
    if (q >= pow2(M)) {
      ef = eFinal + bias;
      mf = q - pow2(M);
    } else ef = 0;
    const cls = ef ? 'normal' : mf ? 'sub' : 'zero';
    return { s: sg, ef, mf, cls, exact: r === 0n, up, tie, e, ee, underflow: cls === 'zero' };
  }
  const fpPack = (f, w) => (BigInt(f.s) << BigInt(w - 1)) | (BigInt(f.ef) << BigInt(FMT[w].M)) | f.mf;
  /** Bitmuster → Felder und exakter Wert n/d */
  function fpDecode(u, w) {
    const { E, M } = FMT[w];
    const bias = fpBias(w);
    const all = (1 << E) - 1;
    const sg = Number((u >> BigInt(w - 1)) & 1n);
    const ef = Number((u >> BigInt(M)) & BigInt(all));
    const mf = u & (pow2(M) - 1n);
    if (ef === all) return { s: sg, ef, mf, cls: mf ? 'nan' : 'inf' };
    const e = ef ? ef - bias : 1 - bias;
    const sig = ef ? pow2(M) + mf : mf;
    const k = e - M;
    let n = k >= 0 ? sig << BigInt(k) : sig;
    let d = k >= 0 ? 1n : pow2(-k);
    const g = gcd(n, d) || 1n;
    return { s: sg, ef, mf, cls: ef ? 'normal' : mf ? 'sub' : 'zero', n: n / g, d: d / g, e, sig };
  }
  /** exakter Bruch → JS-Number (über das double-Bitmuster, keine Rundungsfallen) */
  function toNum(n, d, neg) {
    const dv = new DataView(new ArrayBuffer(8));
    dv.setBigUint64(0, fpPack(fpEncode({ n, d, neg }, 64), 64));
    return dv.getFloat64(0);
  }
  /** exakte Dezimaldarstellung (ein Zweierbruch endet immer), lange Werte gekürzt */
  function fpExact(dc, max = 70) {
    if (dc.cls === 'nan') return 'NaN';
    if (dc.cls === 'inf') return (dc.s ? '−' : '') + '∞';
    const ip = dc.n / dc.d;
    const f = fracDigits(dc.n % dc.d, dc.d, 10, 1200);
    let str = ip.toString() + (f.s ? '.' + f.s : '');
    const full = str.length;
    if (str.length > max) str = str.slice(0, max) + '…';
    return { text: (dc.s ? '−' : '') + str, len: full, cut: full > max };
  }
  /** kürzeste Dezimalzahl, die beim Einlesen genau dieses Bitmuster ergibt */
  function fpShortest(u, w) {
    const dc = fpDecode(u, w);
    if (dc.cls === 'nan') return 'NaN';
    if (dc.cls === 'inf') return (dc.s ? '-' : '') + 'Infinity';
    if (dc.cls === 'zero') return dc.s ? '-0' : '0';
    const x = toNum(dc.n, dc.d, !!dc.s);
    for (let p = 1; p <= 17; p++) {
      const str = x.toPrecision(p);
      if (fpPack(fpEncode(parseDec(str), w), w) === u) return String(Number(str));
    }
    return String(x);
  }
  const sci = (n, d) => toNum(n, d, false).toExponential(3).replace('e+', 'e');
  // Bitleiste: Vorzeichen | Exponent | Mantisse; fill = welche Felder schon sichtbar sind
  function fpStrip(u, w, o = {}) {
    const { E } = FMT[w];
    const bits = u.toString(2).padStart(w, '0');
    const fields = [
      ['fs', 0, 1, t('fp_sign')],
      ['fe', 1, 1 + E, t('fp_exp')],
      ['fm', 1 + E, w, t('fp_man')],
    ];
    const tag = o.click ? 'button' : 'span';
    return `<div class="fp ${o.cls || ''}">${fields
      .map(([f, a, b, lab]) => {
        const shown = !o.fill || o.fill.includes(f);
        const cells = bits
          .slice(a, b)
          .split('')
          .map((bit, i) => `<${tag} ${tag === 'button' ? 'type="button"' : ''} class="fbit ${shown && bit === '1' ? 'one' : ''} ${shown ? '' : 'todo'}" data-k="${w - 1 - (a + i)}" title="Bit ${w - 1 - (a + i)}">${shown ? bit : '·'}</${tag}>`)
          .join('');
        return `<div class="fpf ${f} ${o.hl === f ? 'hl' : ''} ${o.fresh === f ? 'fresh' : ''}"><span class="fpl">${lab} · ${b - a}</span><div class="fpb">${cells}</div></div>`;
      })
      .join('')}</div>`;
  }
  const hexOf = (u, w) => '0x' + u.toString(16).toUpperCase().padStart(w / 4, '0');
  function genFloat(r) {
    const { w, u } = r;
    const { E, M, name } = FMT[w];
    const bias = fpBias(w);
    const emin = 1 - bias;
    const dc = fpDecode(u, w);
    const steps = [];
    const ex = fpExact(dc);
    const exText = typeof ex === 'string' ? ex : ex.text;
    if (r.dir === 'enc') {
      const p = r.p;
      const f = r.enc;
      steps.push({ html: board(fpStrip(u, w, { fill: [] })), text: L().fp_intro(w, name, E, M, bias) });
      steps.push({ html: board(fpStrip(u, w, { fill: ['fs'], hl: 'fs', fresh: 'fs' })), text: L().fp_s(!!f.s) });
      if (p.special || p.n === 0n || f.overflow) {
        const txt = p.special === 'nan' ? L().fp_dSpecial('nan') : p.special === 'inf' || f.overflow ? (f.overflow ? L().fp_overflow + ' ' : '') + L().fp_dSpecial('inf') : L().fp_dZero;
        steps.push({ html: board(fpStrip(u, w, { fill: ['fs', 'fe', 'fm'], fresh: 'fe' })), text: txt });
      } else {
        const { n, d } = p;
        const ipart = n / d;
        const need = f.e >= 0 ? Math.max(0, M + 4 - (f.e + 1)) : -f.e + M + 4;
        const fd = fracDigits(n % d, d, 2, Math.min(need, 160));
        const binHtml = realHtml(ipart, fd, 2, false);
        steps.push({ html: board(`<div class="sum big fresh">${rnum(realHtml(ipart, fracDigits(n % d, d, 10, 30), 10, false), 10)} = ${rnum(binHtml, 2)}</div>`), text: L().fp_bin });
        // normalisierte Form 1.xxx × 2^e (bzw. 0.xxx × 2^emin)
        const sub = f.e < emin;
        const ee = sub ? emin : f.e;
        const sh = M + 3 - ee;
        const g = sh >= 0 ? (n << BigInt(sh)) / d : n / (d << BigInt(-sh));
        const sticky = (sh >= 0 ? (n << BigInt(sh)) % d : n % (d << BigInt(-sh))) !== 0n;
        const gb = g.toString(2).padStart(M + 4, '0');
        const lead = gb[0];
        const mant = gb.slice(1, M + 1);
        const rest = gb.slice(M + 1) + (sticky ? '…' : '');
        const normHtml = `<span class="fpn"><b>${lead}</b>,<span class="m">${mant}</span><span class="x">${rest}</span> × 2${sup(ee)}</span>`;
        steps.push({ html: board(`<div class="sum big fresh">${normHtml}</div>`), text: sub ? L().fp_sub(f.e, emin) : L().fp_norm(f.e) });
        steps.push({
          html: board(fpStrip(u, w, { fill: ['fs', 'fe'], hl: 'fe', fresh: 'fe' }) + `<div class="sum">${sub ? '0' : `${ee} + ${bias} = ${f.ef}`} → ${num(f.ef.toString(2).padStart(E, '0'), 2)}</div>`),
          text: sub ? L().fp_expSub(E) : L().fp_expStep(ee, bias, E, f.ef),
        });
        steps.push({ html: board(`<div class="sum big">${normHtml}</div>`), text: L().fp_manStep(M) + ' ' + (f.exact ? L().fp_noRound : L().fp_round(f.up, f.tie)) });
        steps.push({ html: board(fpStrip(u, w, { fill: ['fs', 'fe', 'fm'], hl: 'fm', fresh: 'fm' })), text: f.underflow ? L().fp_underflow : L().fp_done });
      }
      const finite = dc.cls !== 'inf' && dc.cls !== 'nan';
      const err = r.p.special || !finite ? '' : r.enc.exact ? L().fp_exactYes : `${L().fp_err}: ${sci(...absDiff(r.p, dc))}`;
      steps.push({
        html: board(fpStrip(u, w, { fill: ['fs', 'fe', 'fm'] }) + `<div class="sum big fresh">${hexOf(u, w)}</div><div class="sum">${t('fp_stored')}: <b>${esc(exText)}</b></div>`),
        text: L().fp_check(`<b>${esc(fpShortest(u, w))}</b>`, err),
        result: u,
      });
      return steps;
    }
    // Bits → Dezimal
    steps.push({ html: board(fpStrip(u, w)), text: L().fp_dIntro(w, name, E, M) });
    steps.push({ html: board(fpStrip(u, w, { hl: 'fs' })), text: L().fp_s(!!dc.s) });
    if (dc.cls === 'inf' || dc.cls === 'nan') {
      steps.push({ html: board(fpStrip(u, w, { hl: 'fe' })), text: L().fp_dSpecial(dc.cls), result: u });
      return steps;
    }
    if (dc.cls === 'zero') {
      steps.push({ html: board(fpStrip(u, w, { hl: 'fe' }) + `<div class="sum big fresh">${dc.s ? '−0' : '0'}</div>`), text: L().fp_dZero, result: u });
      return steps;
    }
    steps.push({
      html: board(fpStrip(u, w, { hl: 'fe' }) + `<div class="sum fresh">${num(dc.ef.toString(2).padStart(E, '0'), 2)} = ${dc.ef}${dc.ef ? ` − ${bias} = <b>${dc.e}</b>` : ''}</div>`),
      text: dc.ef ? L().fp_dExp(dc.ef, bias, dc.e) : L().fp_dExpSub(emin),
    });
    const lead = dc.ef ? '1' : '0';
    const mb = dc.mf.toString(2).padStart(M, '0');
    const set = [];
    for (let k = 1; k <= M; k++) if (mb[k - 1] === '1') set.push(k);
    const terms = set
      .slice(0, 8)
      .map((k) => `2${sup('−' + k)}`)
      .join(' + ');
    const sigVal = fpExact({ s: 0, cls: 'normal', n: dc.sig, d: pow2(M) });
    steps.push({
      html: board(fpStrip(u, w, { hl: 'fm' }) + `<div class="sum fresh">${lead}${terms ? ' + ' + terms : ''}${set.length > 8 ? ' + …' : ''} = <b>${esc(sigVal.text)}</b></div>`),
      text: L().fp_dMan(lead),
    });
    steps.push({
      html: board(`<div class="sum big fresh">${dc.s ? '−' : '+'}${esc(sigVal.text)} × 2${sup(dc.e)} = ${esc(exText)}</div><div class="sum">${t('fp_short')}: <b>${esc(fpShortest(u, w))}</b></div>`),
      text: L().fp_dVal,
      result: u,
    });
    return steps;
  }
  /** |Eingabe − gespeicherter Wert| als Bruch [n, d] */
  function absDiff(p, dc) {
    const n = p.n * dc.d - dc.n * p.d;
    return [n < 0n ? -n : n, p.d * dc.d];
  }
  // #endregion

  // #region Rechner (sofort)
  function calcLogic(a, b, op, w, shift) {
    const A = BigInt.asUintN(w, a);
    const B = BigInt.asUintN(w, b);
    const m = (1n << BigInt(w)) - 1n;
    switch (op) {
      case 'AND': return A & B;
      case 'OR': return A | B;
      case 'XOR': return A ^ B;
      case 'NOT': return ~A & m;
      case 'NAND': return ~(A & B) & m;
      case 'NOR': return ~(A | B) & m;
      case 'XNOR': return ~(A ^ B) & m;
      case 'SHL': return (A << BigInt(shift)) & m;
      case 'SHR': return A >> BigInt(shift);
    }
  }
  function autoWidth(...vals) {
    const n = Math.max(...vals.map((v) => (v < 0n ? bitLen(v) + 1 : bitLen(v))));
    return Math.max(8, Math.ceil(n / 8) * 8);
  }
  // #endregion

  // #region Exzess / Biased (Kapitel 04: Code = Wert + Bias)
  Object.assign(STRINGS.de, {
    m_bias: 'Exzess / Biased',
    bi_kind: 'Schreibweise',
    bi_ieee: (b) => `Biased (Bias ${b}, wie IEEE-Exponent)`,
    bi_exc: (b) => `Exzess (Bias ${b}, sbyte)`,
    bi_enc: 'Zahl → Code',
    bi_dec: 'Code → Zahl',
    bi_in: 'Ganze Zahl (auch negativ)',
    bi_inBits: 'Code (binär)',
    bi_range: (w, b, lo, hi) => `${w} Bit mit Bias ${b}: Werte von ${lo} bis ${hi}.`,
    bi_bad: 'Bitte eine ganze Zahl eingeben.',
    bi_badBits: (w) => `Bitte nur 0 und 1, höchstens ${w} Stellen.`,
    bi_out: (lo, hi) => `Ausserhalb des Bereichs ${lo} … ${hi}.`,
    bi_value: 'Wert',
    bi_codeDec: 'Code dezimal',
    bi_code: 'Code (binär)',
    bi_tc: 'Zum Vergleich: Zweierkomplement',
    bi_other: (b) => `Zum Vergleich: Bias ${b}`,
    bi_msb: (k) => (k === 'ieee' ? 'Merke: vorderstes Bit 1 ⇒ Wert ≥ +1 · vorderstes Bit 0 ⇒ Wert ≤ 0' : 'Merke: vorderstes Bit 1 ⇒ Wert ≥ 0 · vorderstes Bit 0 ⇒ Wert negativ'),
    bi_ieeeHint: 'Im IEEE-754-Exponenten sind die Codes 0000 0000 (Null/subnormal) und 1111 1111 (Unendlich/NaN) reserviert – normale Exponenten gehen darum von −126 bis +127.',
    bi_intro: (b, lo, hi, k) =>
      `<b>Biased- bzw. Exzess-Schreibweise:</b> Statt eines Vorzeichens wird zu jeder Zahl ein fester Wert addiert – der <b>Bias</b> (hier ${b}). So werden alle Zahlen von ${lo} bis ${hi} zu positiven Codes, die man einfach binär speichert. ${k === 'ieee' ? 'Bias 127 = 2⁷ − 1 nutzt der Exponent bei IEEE 754.' : 'Bias 128 = 2⁷ heisst auch Exzess-128.'}`,
    bi_s_add: (v, b, c) => `<b>Schritt 1:</b> Code = Zahl + Bias = ${v} + ${b} = <b>${c}</b>.`,
    bi_s_pow: (p, rest, ok) => (ok ? `${rest} ≥ ${p} → <b>1</b> schreiben und ${p} abziehen: Rest ${rest - p}.` : `${rest} &lt; ${p} → <b>0</b> schreiben, Rest bleibt ${rest}.`),
    bi_s_bin: '<b>Schritt 2:</b> Den Code binär schreiben: der Reihe nach die Stellenwerte (grösster zuerst) abziehen – passt er, 1 schreiben, sonst 0.',
    bi_s_done: (bits) => `Fertig: <b>${bits}</b>.`,
    bi_d_sum: 'Den Code als normale Binärzahl lesen: Stellenwerte der Einsen addieren.',
    bi_d_sub: (c, b, v) => `Bias wieder abziehen: ${c} − ${b} = <b>${v}</b>.`,
  });
  Object.assign(STRINGS.en, {
    m_bias: 'Excess / biased',
    bi_kind: 'Notation',
    bi_ieee: (b) => `Biased (bias ${b}, like IEEE exponent)`,
    bi_exc: (b) => `Excess (bias ${b}, sbyte)`,
    bi_enc: 'Number → code',
    bi_dec: 'Code → number',
    bi_in: 'Whole number (negative too)',
    bi_inBits: 'Code (binary)',
    bi_range: (w, b, lo, hi) => `${w} bits with bias ${b}: values from ${lo} to ${hi}.`,
    bi_bad: 'Please enter a whole number.',
    bi_badBits: (w) => `Only 0 and 1, at most ${w} digits.`,
    bi_out: (lo, hi) => `Outside the range ${lo} … ${hi}.`,
    bi_value: 'Value',
    bi_codeDec: 'Code (decimal)',
    bi_code: 'Code (binary)',
    bi_tc: "For comparison: two's complement",
    bi_other: (b) => `For comparison: bias ${b}`,
    bi_msb: (k) => (k === 'ieee' ? 'Remember: leading bit 1 ⇒ value ≥ +1 · leading bit 0 ⇒ value ≤ 0' : 'Remember: leading bit 1 ⇒ value ≥ 0 · leading bit 0 ⇒ value negative'),
    bi_ieeeHint: 'In the IEEE 754 exponent the codes 0000 0000 (zero/subnormal) and 1111 1111 (infinity/NaN) are reserved – so normal exponents run from −126 to +127.',
    bi_intro: (b, lo, hi, k) =>
      `<b>Biased or excess notation:</b> instead of a sign, a fixed value – the <b>bias</b> (here ${b}) – is added to every number. That turns all numbers from ${lo} to ${hi} into positive codes that are simply stored in binary. ${k === 'ieee' ? 'Bias 127 = 2⁷ − 1 is used by the IEEE 754 exponent.' : 'Bias 128 = 2⁷ is also called excess-128.'}`,
    bi_s_add: (v, b, c) => `<b>Step 1:</b> code = number + bias = ${v} + ${b} = <b>${c}</b>.`,
    bi_s_pow: (p, rest, ok) => (ok ? `${rest} ≥ ${p} → write <b>1</b> and subtract ${p}: rest ${rest - p}.` : `${rest} &lt; ${p} → write <b>0</b>, rest stays ${rest}.`),
    bi_s_bin: '<b>Step 2:</b> write the code in binary: subtract the place values one by one (largest first) – if it fits write 1, otherwise 0.',
    bi_s_done: (bits) => `Done: <b>${bits}</b>.`,
    bi_d_sum: 'Read the code as an ordinary binary number: add the place values of the ones.',
    bi_d_sub: (c, b, v) => `Subtract the bias again: ${c} − ${b} = <b>${v}</b>.`,
  });
  const biasOf = (w, k) => (k === 'ieee' ? 2 ** (w - 1) - 1 : 2 ** (w - 1));
  const g4 = (b) => b.replace(/\B(?=(\d{4})+$)/g, ' ');
  const sgn = (v) => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '0');
  function biasEval() {
    const c = S.bias;
    const w = c.width;
    const b = biasOf(w, c.kind);
    const lo = -b;
    const hi = 2 ** w - 1 - b;
    if (c.dir === 'enc') {
      const raw = String(c.input).trim().replace('−', '-');
      if (!/^[+-]?\d+$/.test(raw)) return { error: t('bi_bad') };
      const v = +raw;
      if (v < lo || v > hi) return { error: t('bi_out', sgn(lo), sgn(hi)) };
      return { kind: 'bias', dir: 'enc', w, b, lo, hi, v, code: v + b };
    }
    const raw = String(c.bits).replace(/\s/g, '');
    if (!raw || /[^01]/.test(raw) || raw.length > w) return { error: t('bi_badBits', w) };
    const code = parseInt(raw, 2);
    return { kind: 'bias', dir: 'dec', w, b, lo, hi, code, v: code - b };
  }
  const biasBits = (r) => r.code.toString(2).padStart(r.w, '0');
  function biasLine(r) {
    const anchors = [...new Set([r.lo, Math.round(r.lo / 2), -1, 0, 1, r.hi, r.v])].filter((x) => x >= r.lo && x <= r.hi).sort((a, z) => a - z);
    return `<div class="bline">${anchors
      .map((x) => `<span class="${x === r.v ? 'on' : ''} ${(x + r.b) >> (r.w - 1) ? 'msb1' : ''}"><b>${sgn(x)}</b><code>${g4((x + r.b).toString(2).padStart(r.w, '0'))}</code></span>`)
      .join('')}</div>`;
  }
  function renderBias(r, learnBtn) {
    const bits = biasBits(r);
    const cells = bits
      .split('')
      .map((bit, i) => `<span class="bit ${bit === '1' ? 'one' : ''} ${i === 0 ? 'sign' : ''}"><span>${bit}</span><i>${2 ** (r.w - 1 - i)}</i></span>`)
      .join('');
    const orow = (label, val, copy) => `<div class="out-row"><span class="ob">${label}</span><code class="ov">${esc(val)}</code><span class="oc"></span>${copy === null ? '<span></span>' : `<button class="btn sm" data-copyv="${esc(copy)}">${t('copy')}</button>`}</div>`;
    const ok = S.bias.kind === 'ieee' ? 'excess' : 'ieee';
    const ob = biasOf(r.w, ok);
    const oc = r.v + ob;
    const tcOk = r.v >= -(2 ** (r.w - 1)) && r.v < 2 ** (r.w - 1);
    return `<div class="box"><h2 class="box-title"><span>${sgn(r.v)} ↔ ${g4(bits)} · Bias ${r.b}</span>${learnBtn}</h2>
      <div class="bitgrid tc" style="--w:${r.w}">${cells}</div><p class="hint">${t('bi_msb', S.bias.kind)}</p>
      <div class="outs tc">${orow(t('bi_value'), sgn(r.v), String(r.v))}${orow(t('bi_codeDec'), `${r.v} + ${r.b} = ${r.code}`, String(r.code))}${orow(t('bi_code'), g4(bits), bits)}${orow(
        'Hex',
        '0x' + r.code.toString(16).toUpperCase().padStart(Math.ceil(r.w / 4), '0'),
        null,
      )}${oc >= 0 && oc < 2 ** r.w ? orow(t('bi_other', ob), g4(oc.toString(2).padStart(r.w, '0')), null) : ''}${tcOk ? orow(t('bi_tc'), g4((r.v < 0 ? 2 ** r.w + r.v : r.v).toString(2).padStart(r.w, '0')), null) : ''}</div>
      ${biasLine(r)}${S.bias.kind === 'ieee' && r.w === 8 ? `<p class="hint">${t('bi_ieeeHint')}</p>` : ''}</div>`;
  }
  function genBias(r) {
    const steps = [{ html: board(biasLine(r)), text: L().bi_intro(r.b, sgn(r.lo), sgn(r.hi), S.bias.kind) + ' ' + t('bi_msb', S.bias.kind) }];
    const bits = biasBits(r);
    const row = (k, cls = () => '') => `<div class="bseq">${bits
      .split('')
      .map((ch, i) => `<span class="d ${cls(i)}">${i < k ? ch : '·'}<i>${2 ** (r.w - 1 - i)}</i></span>`)
      .join('')}</div>`;
    if (r.dir === 'enc') {
      steps.push({ html: board(`<div class="sum big fresh">${sgn(r.v)} + ${r.b} = ${r.code}</div>`), text: L().bi_s_add(sgn(r.v), r.b, r.code) });
      steps.push({ html: board(row(0)), text: L().bi_s_bin });
      let rest = r.code;
      for (let i = 0; i < r.w; i++) {
        const p = 2 ** (r.w - 1 - i);
        const okp = rest >= p;
        steps.push({ html: board(row(i + 1, (j) => (j === i ? 'fresh hl' : '')) + `<div class="sum">${L().bi_s_pow(p, rest, okp)}</div>`), text: L().bi_s_pow(p, rest, okp) });
        if (okp) rest -= p;
      }
      steps.push({ html: board(row(r.w) + `<div class="sum big fresh">${sgn(r.v)} → ${g4(bits)}</div>`), text: L().bi_s_done(g4(bits)) + ' ' + t('bi_msb', S.bias.kind) });
    } else {
      const set = bits.split('').map((ch, i) => (ch === '1' ? 2 ** (r.w - 1 - i) : 0)).filter(Boolean);
      steps.push({ html: board(row(r.w) + `<div class="sum big fresh">${set.join(' + ') || '0'} = ${r.code}</div>`), text: L().bi_d_sum });
      steps.push({ html: board(row(r.w) + `<div class="sum big fresh">${r.code} − ${r.b} = ${sgn(r.v)}</div>`), text: L().bi_d_sub(r.code, r.b, sgn(r.v)) + ' ' + t('bi_msb', S.bias.kind) });
    }
    return steps;
  }
  // #endregion

  // #region Zustand + Eingaben
  const STORE = 'tv-bits';
  const S = {
    view: 'quick',
    mode: 'convert',
    conv: { input: '156', from: 10, to: 2 },
    arith: { a: '1011', b: '110', base: 2, op: '+' },
    logic: { a: '1100 1010', b: '1010 0110', base: 2, op: 'AND', width: 'auto', shift: 2 },
    tc: { dir: 'enc', input: '-42', bits: '1101 0110', width: 8 },
    fp: { dir: 'enc', input: '0.1', bits: '0x3DCCCCCD', width: 32 },
    bias: { dir: 'enc', input: '-114', bits: '0000 1101', width: 8, kind: 'ieee' },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved) for (const k of Object.keys(S)) if (saved[k] !== undefined) S[k] = typeof S[k] === 'object' ? Object.assign(S[k], saved[k]) : saved[k];
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(STORE, JSON.stringify(S));
    } catch (e) {}
  };

  function baseControl(obj, key, label) {
    const cur = obj[key];
    return `<div class="field-base"><span class="lbl">${esc(label)}</span><span class="seg small" data-base="${key}">${COMMON.map(
      (b) => `<button type="button" data-b="${b}" aria-selected="${cur === b}">${BNAME[b]}<sub>${b}</sub></button>`,
    ).join('')}<label class="nbase ${COMMON.includes(cur) ? '' : 'on'}" title="${esc(t('other'))}"><input type="number" min="2" max="36" value="${COMMON.includes(cur) ? '' : cur}" placeholder="${esc(t('other'))}" data-nbase="${key}" aria-label="${esc(t('other'))} (2–36)"></label></span></div>`;
  }
  function renderInputs() {
    const el = $('#inputs');
    if (S.mode === 'convert') {
      const c = S.conv;
      el.innerHTML = `<div class="inrow"><label class="field grow"><span>${t('number')}</span><input type="text" id="cIn" spellcheck="false" autocomplete="off" value="${esc(c.input)}"></label></div>
        <div class="inrow">${baseControl(c, 'from', t('from'))}<button class="btn sm swap" id="swap" type="button" title="⇄">⇄</button>${baseControl(c, 'to', t('to'))}</div>
        <p class="hint">${t('convHint')}</p><div class="msg bad" id="err"></div>`;
    } else if (S.mode === 'arith') {
      const c = S.arith;
      el.innerHTML = `<div class="inrow ops"><label class="field grow"><span>A</span><input type="text" id="aA" spellcheck="false" autocomplete="off" value="${esc(c.a)}"></label>
        <span class="seg opseg" id="opSeg">${['+', '-', '*', '/'].map((o) => `<button type="button" data-op="${o}" aria-selected="${c.op === o}">${ASYM[o]}</button>`).join('')}</span>
        <label class="field grow"><span>B</span><input type="text" id="aB" spellcheck="false" autocomplete="off" value="${esc(c.b)}"></label></div>
        <div class="inrow">${baseControl(c, 'base', t('calcBase'))}</div><p class="hint">${t('intOnly')}</p><div class="msg bad" id="err"></div>`;
    } else if (S.mode === 'fp') {
      const c = S.fp;
      const enc = c.dir === 'enc';
      el.innerHTML = `<div class="inrow"><span class="seg small" id="fdirSeg"><button type="button" data-fdir="enc" aria-selected="${enc}">${t('fp_enc')}</button><button type="button" data-fdir="dec" aria-selected="${!enc}">${t('fp_dec')}</button></span>
        <span class="seg small" id="fwSeg">${[16, 32, 64].map((w) => `<button type="button" data-fw="${w}" aria-selected="${c.width === w}">${w} · ${FMT[w].name}</button>`).join('')}</span></div>
        <div class="inrow"><label class="field grow"><span>${enc ? t('fp_in') : t('fp_inBits')}</span><input type="text" id="${enc ? 'fIn' : 'fBits'}" spellcheck="false" autocomplete="off" value="${esc(enc ? c.input : c.bits)}"></label></div>
        ${enc ? `<div class="row fex"><span class="hint" style="margin:0">${t('fp_ex')}:</span>${['0.1', '-13.25', '0.333333333', '6.02e23', '1e-40', '65504', 'Infinity', 'NaN'].map((x) => `<button type="button" class="btn sm" data-fex="${x}">${x}</button>`).join('')}</div>` : ''}
        <div class="msg bad" id="err"></div>`;
    } else if (S.mode === 'bias') {
      const c = S.bias;
      const enc = c.dir === 'enc';
      const b = biasOf(c.width, c.kind);
      const sb = (k, v, l, cur) => `<button type="button" data-bset='${JSON.stringify({ [k]: v })}' aria-selected="${cur === v}">${l}</button>`;
      el.innerHTML = `<div class="inrow"><span class="seg small">${sb('dir', 'enc', t('bi_enc'), c.dir)}${sb('dir', 'dec', t('bi_dec'), c.dir)}</span>
        <div class="field-base"><span class="lbl">${t('bi_kind')}</span><span class="seg small">${sb('kind', 'ieee', t('bi_ieee', biasOf(c.width, 'ieee')), c.kind)}${sb('kind', 'excess', t('bi_exc', biasOf(c.width, 'excess')), c.kind)}</span></div></div>
        <div class="inrow"><label class="field grow"><span>${enc ? t('bi_in') : t('bi_inBits')}</span><input type="text" id="${enc ? 'bIn' : 'bBits'}" spellcheck="false" autocomplete="off" value="${esc(enc ? c.input : c.bits)}"></label>
        <div class="field-base"><span class="lbl">${t('width')}</span><span class="seg small">${[4, 8, 11, 16].map((w) => sb('width', w, w, c.width)).join('')}</span></div></div>
        <div class="row fex">${(enc ? ['0', '128', '-63', '-114', '-127', '1'] : ['0111 1111', '1111 1111', '0100 0000', '0000 1101', '1000 0000']).map((x) => `<button type="button" class="btn sm" data-bset='${JSON.stringify(enc ? { input: x } : { bits: x })}'>${x}</button>`).join('')}</div>
        <p class="hint">${t('bi_range', c.width, b, sgn(-b), sgn(2 ** c.width - 1 - b))}</p><div class="msg bad" id="err"></div>`;
    } else if (S.mode === 'tc') {
      const c = S.tc;
      const enc = c.dir === 'enc';
      const [lo, hi] = tcRange(c.width);
      el.innerHTML = `<div class="inrow"><span class="seg small" id="dirSeg"><button type="button" data-dir="enc" aria-selected="${enc}">${t('tc_enc')}</button><button type="button" data-dir="dec" aria-selected="${!enc}">${t('tc_dec')}</button></span></div>
        <div class="inrow"><label class="field grow"><span>${enc ? t('tc_inDec') : t('tc_inBits')}</span><input type="text" id="${enc ? 'tIn' : 'tBits'}" spellcheck="false" autocomplete="off" value="${esc(enc ? c.input : c.bits)}"></label>
        <div class="field-base"><span class="lbl">${t('width')}</span><span class="seg small" id="twSeg">${[4, 8, 16, 32, 64]
          .map((w) => `<button type="button" data-tw="${w}" aria-selected="${c.width === w}">${w}</button>`)
          .join('')}</span></div></div><p class="hint">${t('tc_range', c.width, fmt(lo, 10), fmt(hi, 10))}</p><div class="msg bad" id="err"></div>`;
    } else {
      const c = S.logic;
      const unary = c.op === 'NOT';
      const sh = c.op === 'SHL' || c.op === 'SHR';
      el.innerHTML = `<div class="inrow"><span class="seg small opseg" id="lopSeg">${LOGIC.map((o) => `<button type="button" data-op="${o}" aria-selected="${c.op === o}">${LSYM[o]}</button>`).join('')}</span></div>
        <div class="inrow ops"><label class="field grow"><span>A</span><input type="text" id="lA" spellcheck="false" autocomplete="off" value="${esc(c.a)}"></label>
        ${unary ? '' : sh ? `<label class="field shift"><span>${t('shiftBy')}</span><input type="number" id="lS" min="0" max="256" value="${c.shift}"></label>` : `<label class="field grow"><span>B</span><input type="text" id="lB" spellcheck="false" autocomplete="off" value="${esc(c.b)}"></label>`}</div>
        <div class="inrow">${baseControl(c, 'base', t('calcBase'))}<div class="field-base"><span class="lbl">${t('width')}</span><span class="seg small" id="wSeg">${['auto', 8, 16, 32, 64]
          .map((w) => `<button type="button" data-w="${w}" aria-selected="${String(c.width) === String(w)}">${w === 'auto' ? t('auto') : w}</button>`)
          .join('')}</span></div></div><div class="msg bad" id="err"></div>`;
    }
  }
  // #endregion

  // #region Auswertung
  function evaluate() {
    const err = (m) => ({ error: m });
    if (S.mode === 'convert') {
      const p = parseReal(S.conv.input, S.conv.from);
      if (p.empty) return err(t('e_empty'));
      if (p.error) return err(p.error);
      return { kind: 'convert', v: p.value, from: p.base, to: S.conv.to, frac: p.frac ? { n: p.fn, d: p.fd, neg: p.neg } : null };
    }
    if (S.mode === 'arith') {
      const c = S.arith;
      const a = parse(c.a, c.base);
      const b = parse(c.b, c.base);
      if (a.empty || b.empty) return err(t('e_empty'));
      if (a.error || b.error) return err(a.error || b.error);
      if (c.op === '/' && b.value === 0n) return err(t('e_div0'));
      const r = { '+': a.value + b.value, '-': a.value - b.value, '*': a.value * b.value, '/': b.value ? a.value / b.value : 0n }[c.op];
      return { kind: 'arith', a: a.value, b: b.value, op: c.op, base: c.base, r, rem: c.op === '/' ? a.value % b.value : null };
    }
    if (S.mode === 'fp') {
      const c = S.fp;
      const w = c.width;
      if (c.dir === 'enc') {
        const p = parseDec(c.input);
        if (p.empty) return err(t('e_empty'));
        if (p.error) return err(p.error);
        const enc = fpEncode(p, w);
        return { kind: 'fp', dir: 'enc', w, p, enc, u: fpPack(enc, w) };
      }
      const p = parse(c.bits, 2);
      if (p.empty) return err(t('e_empty'));
      if (p.error) return err(p.error);
      if (p.value < 0n) return err(t('e_digit', '-', 2));
      if (blen(p.value) > w) return err(t('e_long', w));
      return { kind: 'fp', dir: 'dec', w, u: p.value };
    }
    if (S.mode === 'bias') return biasEval();
    if (S.mode === 'tc') {
      const c = S.tc;
      const w = c.width;
      const [lo, hi] = tcRange(w);
      if (c.dir === 'enc') {
        const p = parse(c.input, 10);
        if (p.empty) return err(t('e_empty'));
        if (p.error) return err(p.error);
        if (p.value < lo || p.value > hi) return err(t('e_range', w, fmt(lo, 10), fmt(hi, 10)));
        return { kind: 'tc', dir: 'enc', w, v: p.value, u: BigInt.asUintN(w, p.value) };
      }
      const p = parse(c.bits, 2);
      if (p.empty) return err(t('e_empty'));
      if (p.error) return err(p.error);
      if (p.value < 0n) return err(t('e_digit', '-', 2));
      if (bitLen(p.value) > w) return err(t('e_long', w));
      return { kind: 'tc', dir: 'dec', w, u: p.value, v: BigInt.asIntN(w, p.value) };
    }
    const c = S.logic;
    const a = parse(c.a, c.base);
    if (a.empty) return err(t('e_empty'));
    if (a.error) return err(a.error);
    let b = { value: 0n };
    const sh = c.op === 'SHL' || c.op === 'SHR';
    if (!sh && c.op !== 'NOT') {
      b = parse(c.b, c.base);
      if (b.empty) return err(t('e_empty'));
      if (b.error) return err(b.error);
    }
    const shift = Number(c.shift);
    if (sh && !(Number.isInteger(shift) && shift >= 0 && shift <= 256)) return err(t('e_shift'));
    const w =
      c.width === 'auto'
        ? autoWidth(a.value, b.value, c.op === 'SHL' ? abs(a.value) << BigInt(shift) : 0n)
        : Number(c.width);
    const truncated = c.width !== 'auto' && (bitLen(a.value) > w || bitLen(b.value) > w);
    return { kind: 'logic', a: a.value, b: b.value, op: c.op, w, shift, r: calcLogic(a.value, b.value, c.op, w, shift), truncated, base: c.base };
  }
  // #endregion

  // #region Darstellung: Rechner
  function outRows(v, highlight, extra = '') {
    const bases = COMMON.includes(highlight) ? COMMON : COMMON.concat([highlight]);
    return `<div class="outs">${bases
      .map((b) => {
        const raw = (v < 0n ? '-' : '') + digits(v, b);
        return `<div class="out-row ${b === highlight ? 'on' : ''}"><span class="ob">${BNAME[b] || 'B' + b}<sub>${b}</sub></span><code class="ov">${esc(fmt(v, b))}</code><span class="oc">${t('digits', digits(v, b).length)}</span><button class="btn sm" data-copyv="${esc(raw)}">${t('copy')}</button></div>`;
      })
      .join('')}${extra}</div>`;
  }
  function bitGrid(v, editable) {
    const n = bitLen(v);
    if (n > 64) return `<p class="hint">${t('tooWide')}</p>`;
    const w = v < 0n ? autoWidth(v) : Math.max(8, Math.ceil(n / 8) * 8);
    const bits = BigInt.asUintN(w, v).toString(2).padStart(w, '0');
    const ones = bits.replace(/0/g, '').length;
    const cells = bits
      .split('')
      .map((bit, i) => {
        const k = w - 1 - i;
        return `<button type="button" class="bit ${bit === '1' ? 'one' : ''} ${k % 8 === 7 && i ? 'byte' : ''}" data-k="${k}" ${editable ? '' : 'disabled'} title="Bit ${k} · 2^${k} = ${fmt(1n << BigInt(k), 10)}"><span>${bit}</span><i>${k}</i></button>`;
      })
      .join('');
    const signed = BigInt.asIntN(w, v);
    return `<div class="bitgrid" style="--w:${Math.min(w, 32)}">${cells}</div>
      <div class="bitinfo"><span>${t('bitsInfo', w, ones)}</span>${bits[0] === '1' ? `<span>${t('signed', w, fmt(signed, 10))}</span>` : ''}</div>
      ${editable ? `<p class="hint">${t('bitHint')}</p>` : ''}`;
  }
  function renderQuick(r) {
    const q = $('#quick');
    if (r.error) {
      q.innerHTML = '';
      return;
    }
    const learnBtn = `<button class="btn" id="toLearn" type="button">${t('toLearn')}</button>`;
    if (r.kind === 'convert' && r.frac) {
      const { n, d, neg } = r.frac;
      const bases = COMMON.includes(r.to) ? COMMON : COMMON.concat([r.to]);
      const rows = bases
        .map((b) => {
          const f = fracDigits(n, d, b);
          const info = f.per >= 0 ? t('period', f.s.length - f.per) : f.cut ? '…' : t('exact');
          return `<div class="out-row ${b === r.to ? 'on' : ''}"><span class="ob">${BNAME[b] || 'B' + b}<sub>${b}</sub></span><code class="ov">${realHtml(r.v, f, b, neg)}</code><span class="oc">${info}</span><button class="btn sm" data-copyv="${esc(realText(r.v, n, d, b, neg))}">${t('copy')}</button></div>`;
        })
        .join('');
      q.innerHTML = `<div class="box"><h2 class="box-title"><span>${t('result')}</span>${learnBtn}</h2><div class="outs">${rows}</div><p class="hint">${t('perHint')}</p></div>`;
    } else if (r.kind === 'convert') {
      q.innerHTML = `<div class="box"><h2 class="box-title"><span>${t('result')}</span>${learnBtn}</h2>${outRows(r.v, r.to)}</div>
        <div class="box"><h2 class="box-title"><span>Bits</span></h2>${bitGrid(r.v, true)}</div>`;
    } else if (r.kind === 'arith') {
      const expr = `${nb(r.a, r.base)} ${ASYM[r.op]} ${nb(r.b, r.base)} = ${nb(r.r, r.base)}${r.rem !== null ? ` <span class="muted">${t('remainder')}</span> ${nb(r.rem, r.base)}` : ''}`;
      const dec = r.base === 10 ? '' : `<div class="expr small">${nb(r.a, 10)} ${ASYM[r.op]} ${nb(r.b, 10)} = ${nb(r.r, 10)}${r.rem !== null ? ` <span class="muted">${t('remainder')}</span> ${nb(r.rem, 10)}` : ''}</div>`;
      q.innerHTML = `<div class="box"><h2 class="box-title"><span>${r.op === '/' ? t('quotient') : t('result')}</span>${learnBtn}</h2><div class="expr">${expr}</div>${dec}${outRows(r.r, r.base)}</div>
        ${r.rem !== null ? `<div class="box"><h2 class="box-title"><span>${t('remainder')}</span></h2>${outRows(r.rem, r.base)}</div>` : ''}`;
    } else if (r.kind === 'fp') {
      const { w, u } = r;
      const { E, M, name } = FMT[w];
      const bias = fpBias(w);
      const dc = fpDecode(u, w);
      const ex = fpExact(dc);
      const exText = typeof ex === 'string' ? ex : ex.text;
      const short = fpShortest(u, w);
      const orow = (label, val, copy, cls = '') =>
        `<div class="out-row ${cls}"><span class="ob">${label}</span><code class="ov">${val}</code><span class="oc"></span>${copy !== null ? `<button class="btn sm" data-copyv="${esc(copy)}">${t('copy')}</button>` : '<span></span>'}</div>`;
      const special = dc.cls === 'inf' || dc.cls === 'nan';
      const cards = `<div class="fpcards">
        <div class="fpc fs"><span class="fpl">${t('fp_sign')}</span><b>${dc.s}</b><span>${dc.s ? '−' : '+'}</span></div>
        <div class="fpc fe"><span class="fpl">${t('fp_exp')}</span><b>${dc.ef}</b><span>${special ? L().fp_cls[dc.cls] : dc.ef ? `${dc.ef} − ${bias} = ${dc.e}` : `subnormal → ${1 - bias}`}</span></div>
        <div class="fpc fm"><span class="fpl">${t('fp_man')}</span><b>${dc.ef || dc.mf ? (dc.ef ? '1' : '0') + ',' : ''}${dc.mf.toString(2).padStart(M, '0').replace(/0+$/, '') || '0'}</b><span>${special ? '' : esc(fpExact({ s: 0, cls: 'normal', n: dc.sig || 0n, d: pow2(M) }).text || '0')}</span></div></div>`;
      let rows = orow(t('fp_short'), esc(short), short, 'on') + orow(t('fp_stored'), esc(exText) + (ex.cut ? ` <span class="muted">(${ex.len})</span>` : ''), typeof ex === 'string' ? ex : ex.text.replace('…', ''));
      if (r.dir === 'enc' && !r.p.special && !special) {
        const [dn, dd] = absDiff(r.p, dc);
        rows += orow(t('fp_err'), dn === 0n ? t('fp_exactYes') : `${sci(dn, dd)} <span class="muted">· ${t('fp_rel')} ${r.p.n ? sci(dn * r.p.d, dd * r.p.n) : '—'}</span>`, null);
      }
      rows += orow('Hex', hexOf(u, w), hexOf(u, w)) + orow('Bin', group4(u.toString(2).padStart(w, '0')), u.toString(2).padStart(w, '0'));
      if (!special) {
        const nb2 = (x) => (x >= 0n && x < pow2(w) ? fpShortest(x, w) : '—');
        const mag = u & (pow2(w - 1) - 1n);
        const sbit = u & pow2(w - 1);
        const nxt = mag + 1n < (BigInt((1 << E) - 1) << BigInt(M)) ? (mag + 1n) | sbit : null;
        const prv = mag > 0n ? (mag - 1n) | sbit : null;
        rows += orow(`${t('fp_prev')} / ${t('fp_next')}`, `${prv !== null ? esc(nb2(prv)) : '—'} · <b>${esc(short)}</b> · ${nxt !== null ? esc(nb2(nxt)) : '∞'}`, null);
        if (nxt !== null) {
          const a = fpDecode(nxt, w);
          const [gn, gd] = absDiff({ n: a.n, d: a.d }, dc);
          rows += orow(t('fp_ulp'), sci(gn, gd), null);
        }
      }
      q.innerHTML = `<div class="box"><h2 class="box-title"><span>IEEE 754 · ${name} · ${w} Bit · ${L().fp_cls[dc.cls]}</span>${learnBtn}</h2>
        ${fpStrip(u, w, { click: true })}<p class="hint">${t('fp_hint')}</p>${cards}
        <div class="expr small">(−1)${sup(dc.s)} × ${dc.ef ? '1' : '0'},${special ? '…' : dc.mf.toString(2).padStart(M, '0').replace(/0+$/, '') || '0'}₂ × 2${sup(special ? '…' : dc.e)} = ${esc(short)}</div>
        <div class="outs fpouts">${rows}</div></div>`;
    } else if (r.kind === 'bias') {
      q.innerHTML = renderBias(r, learnBtn);
    } else if (r.kind === 'tc') {
      const { w, v, u } = r;
      const bits = bitsOf(u, w);
      const hex = '0x' + u.toString(16).toUpperCase().padStart(Math.ceil(w / 4), '0');
      const cells = bits
        .split('')
        .map((bit, i) => `<span class="bit ${bit === '1' ? 'one' : ''} ${i === 0 ? 'sign' : ''} ${(w - i) % 8 === 0 && i ? 'byte' : ''}" title="${i === 0 ? '−' : ''}2^${w - 1 - i}"><span>${bit}</span><i>${w - 1 - i}</i></span>`)
        .join('');
      const orow = (label, val, copy) =>
        `<div class="out-row"><span class="ob">${label}</span><code class="ov">${esc(val)}</code><span class="oc"></span><button class="btn sm" data-copyv="${esc(copy)}">${t('copy')}</button></div>`;
      let way = '';
      if (v < 0n) {
        const absB = bitsOf(-v, w);
        const inv = absB.replace(/./g, (c) => (c === '1' ? '0' : '1'));
        const lr = (lab, b) => `<div class="lrow"><span class="ll">${lab}</span><span class="lbits">${b.split('').map((x, i) => `<span class="lb ${x === '1' ? 'one' : ''} ${(w - i) % 4 === 0 && i ? 'gap' : ''}">${x}</span>`).join('')}</span><span></span></div>`;
        way = `<div class="box"><h2 class="box-title"><span>${t('tc_way')}</span></h2><div class="lrows tc-way">${lr('|x|', absB)}${lr('~', inv)}${lr('+1', bits)}</div>
          <p class="hint">${t('tc_abs')} (${fmt(-v, 10)}) → ${t('tc_inv')} → ${t('tc_plus')}</p></div>`;
      }
      q.innerHTML = `<div class="box"><h2 class="box-title"><span>${t('result')} · ${w} Bit</span>${learnBtn}</h2>
        <div class="bitgrid tc" style="--w:${Math.min(w, 32)}">${cells}</div>
        <p class="hint">${t('tc_sign')}: <b>${bits[0]}</b> → ${bits[0] === '1' ? '−' : '+'}</p>
        <div class="outs tc">${orow(t('tc_signed'), fmt(v, 10), (v < 0n ? '-' : '') + digits(v, 10))}${orow(t('tc_bits'), group4(bits), bits)}${orow(t('tc_hex'), hex, hex)}${orow(t('tc_unsigned'), fmt(u, 10), u.toString())}</div></div>${way}`;
    } else {
      const w = r.w;
      const row = (label, v, cls = '') => {
        const bits = BigInt.asUintN(w, v).toString(2).padStart(w, '0');
        return `<div class="lrow ${cls}"><span class="ll">${label}</span><span class="lbits">${bits
          .split('')
          .map((bit, i) => `<span class="lb ${bit === '1' ? 'one' : ''} ${(w - i) % 4 === 0 && i ? 'gap' : ''}">${bit}</span>`)
          .join('')}</span><code class="lh">0x${BigInt.asUintN(w, v).toString(16).toUpperCase()}</code></div>`;
      };
      const sh = r.op === 'SHL' || r.op === 'SHR';
      const rows =
        row('A', r.a) +
        (r.op === 'NOT' ? '' : sh ? `<div class="lrow"><span class="ll">${LSYM[r.op]}</span><span class="lbits muted">${r.shift}</span></div>` : row('B', r.b)) +
        row(LSYM[r.op], r.r, 'res');
      q.innerHTML = `<div class="box"><h2 class="box-title"><span>${t('result')} · ${w} Bit</span>${learnBtn}</h2><div class="lrows">${rows}</div>${r.truncated ? `<p class="msg">${t('truncated', w)}</p>` : ''}${outRows(r.r, r.base)}</div>`;
    }
  }
  // #endregion

  // #region Darstellung: Rechenweg + Player
  let steps = [];
  let idx = 0;
  let timer = null;
  let lastKey = '';
  let lastLang = '';
  function buildSteps(r) {
    if (r.kind === 'convert') return r.frac ? genConvertReal(r) : genConvert(r.v, r.from, r.to);
    if (r.kind === 'arith') return genArith(r.a, r.op, r.b, r.base);
    if (r.kind === 'tc') return genTwos(r);
    if (r.kind === 'bias') return genBias(r);
    if (r.kind === 'fp') return genFloat(r);
    return genLogic(r.a, r.b, r.op, r.w, r.shift);
  }
  function taskLine(r) {
    if (r.kind === 'convert' && r.frac) return `${rnum(realHtml(r.v, fracDigits(r.frac.n, r.frac.d, r.from), r.from, r.frac.neg), r.from)} → ${num('?', r.to)}`;
    if (r.kind === 'convert') return `${nb(r.v, r.from)} → ${num('?', r.to)}`;
    if (r.kind === 'arith') return `${nb(r.a, r.base)} ${ASYM[r.op]} ${nb(r.b, r.base)} = ?`;
    if (r.kind === 'fp') return r.dir === 'enc' ? `${esc(S.fp.input)} → IEEE 754 ${FMT[r.w].name}` : `${hexOf(r.u, r.w)} → ${num('?', 10)}`;
    if (r.kind === 'tc') return r.dir === 'enc' ? `${nb(r.v, 10)} → ${r.w} Bit` : `${num(bitsOf(r.u, r.w), 2)} → ${num('?', 10)}`;
    if (r.kind === 'bias') return r.dir === 'enc' ? `${sgn(r.v)} → Bias ${r.b}` : `${g4(biasBits(r))} → ?`;
    if (r.op === 'NOT') return `NOT ${nb(BigInt.asUintN(r.w, r.a), 2)}`;
    if (r.op === 'SHL' || r.op === 'SHR') return `${nb(BigInt.asUintN(r.w, r.a), 2)} ${LSYM[r.op]} ${r.shift}`;
    return `${nb(BigInt.asUintN(r.w, r.a), 2)} ${r.op} ${nb(BigInt.asUintN(r.w, r.b), 2)}`;
  }
  function renderLearn(r) {
    if (r.error) {
      $('#task').innerHTML = '';
      $('#stage').innerHTML = '';
      $('#explain').innerHTML = '';
      $('#progress').innerHTML = '';
      $('#stepNo').textContent = '';
      stop();
      return;
    }
    // Neue Aufgabe → von vorn; nur Sprache gewechselt → gleicher Schritt, Texte neu
    const dataKey = JSON.stringify(r, (k, v) => (typeof v === 'bigint' ? v.toString() : v));
    if (dataKey !== lastKey || TV.lang !== lastLang) {
      if (dataKey !== lastKey) {
        idx = 0;
        stop();
      }
      lastKey = dataKey;
      lastLang = TV.lang;
      steps = buildSteps(r);
      idx = Math.min(idx, steps.length - 1);
      $('#task').innerHTML = taskLine(r);
      $('#progress').innerHTML = steps.map((_, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}"></button>`).join('');
    }
    show();
  }
  function show() {
    if (!steps.length) return;
    const st = steps[idx];
    $('#stage').innerHTML = st.html;
    $('#explain').innerHTML = st.text;
    $('#stepNo').textContent = t('stepOf', idx + 1, steps.length);
    $$('#progress button').forEach((b, i) => b.classList.toggle('on', i <= idx));
    $('#pPrev').disabled = $('#pFirst').disabled = idx === 0;
    $('#pNext').disabled = $('#pLast').disabled = idx === steps.length - 1;
    paintPlay();
    // aktive Zelle in Sicht halten (lange Zahlen scrollen seitlich)
    const hl = $('#stage .hl, #stage .fresh');
    if (hl && hl.scrollIntoView) hl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function paintPlay() {
    $('#pPlay').textContent = timer ? t('pause') : idx === steps.length - 1 && steps.length > 1 ? t('again') : t('play');
  }
  function go(i) {
    idx = Math.max(0, Math.min(steps.length - 1, i));
    show();
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    if (steps.length) paintPlay();
  }
  function play() {
    if (timer) return stop();
    if (idx >= steps.length - 1) go(0);
    timer = setInterval(() => {
      if (idx >= steps.length - 1) return stop();
      go(idx + 1);
    }, SPEEDS[+$('#pSpeed').value]);
    paintPlay();
  }
  // #endregion

  // #region Ablauf
  function render() {
    $$('#viewSeg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === S.view));
    $$('#modeSeg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.mode === S.mode));
    const r = evaluate();
    $('#err').textContent = r.error || '';
    $('#quick').hidden = S.view !== 'quick';
    $('#learn').hidden = S.view !== 'learn';
    if (S.view === 'quick') renderQuick(r);
    else renderLearn(r);
    save();
  }
  let inTimer;
  const later = () => {
    clearTimeout(inTimer);
    inTimer = setTimeout(render, 160);
  };
  function full() {
    renderInputs();
    render();
  }

  $('#viewSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b) return;
    S.view = b.dataset.view;
    stop();
    render();
  });
  $('#modeSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    S.mode = b.dataset.mode;
    stop();
    full();
  });
  const cur = () => ({ convert: S.conv, arith: S.arith, logic: S.logic, tc: S.tc, fp: S.fp, bias: S.bias })[S.mode];
  $('#inputs').addEventListener('input', (e) => {
    const id = e.target.id;
    const map = { cIn: ['conv', 'input'], aA: ['arith', 'a'], aB: ['arith', 'b'], lA: ['logic', 'a'], lB: ['logic', 'b'], lS: ['logic', 'shift'], tIn: ['tc', 'input'], tBits: ['tc', 'bits'], fIn: ['fp', 'input'], fBits: ['fp', 'bits'], bIn: ['bias', 'input'], bBits: ['bias', 'bits'] };
    if (map[id]) {
      S[map[id][0]][map[id][1]] = e.target.value;
      return later();
    }
    if (e.target.dataset.nbase) {
      const v = +e.target.value;
      if (v >= 2 && v <= 36) {
        cur()[e.target.dataset.nbase] = v;
        $$('[data-base="' + e.target.dataset.nbase + '"] button').forEach((x) => x.setAttribute('aria-selected', false));
        e.target.parentElement.classList.add('on');
        later();
      }
    }
  });
  $('#inputs').addEventListener('click', (e) => {
    const bs = e.target.closest('[data-bset]');
    if (bs) {
      const r = evaluate();
      const o = JSON.parse(bs.dataset.bset);
      // Richtungswechsel: aktuelle Zahl mitnehmen
      if (o.dir && r.kind === 'bias') Object.assign(S.bias, { input: String(r.v), bits: g4(biasBits(r)) });
      Object.assign(S.bias, o);
      return full();
    }
    const bb = e.target.closest('[data-b]');
    if (bb) {
      const key = bb.closest('[data-base]').dataset.base;
      const c = cur();
      const nbv = +bb.dataset.b;
      // Eingabe beim Basiswechsel mitnehmen, wenn sie gültig ist (Umrechnen: Zahl bleibt gleich)
      if (S.mode === 'convert' && key === 'from') {
        const p = parseReal(c.input, c.from);
        if (p.frac) c.input = realText(p.value, p.fn, p.fd, nbv, p.neg);
        else if (p.value !== undefined) c.input = fmt(p.value, nbv, false).replace('−', '-');
      } else if (key === 'base') {
        const fields = S.mode === 'arith' ? ['a', 'b'] : ['a', 'b'];
        fields.forEach((f) => {
          const p = parse(c[f], c.base);
          if (p.value !== undefined) c[f] = fmt(p.value, nbv, nbv === 2).replace('−', '-');
        });
      }
      c[key] = nbv;
      return full();
    }
    const op = e.target.closest('[data-op]');
    if (op) {
      cur().op = op.dataset.op;
      return full();
    }
    const fdir = e.target.closest('[data-fdir]');
    if (fdir) {
      const r = evaluate();
      S.fp.dir = fdir.dataset.fdir;
      if (r.kind === 'fp') {
        S.fp.bits = hexOf(r.u, r.w);
        S.fp.input = fpShortest(r.u, r.w);
      }
      return full();
    }
    const fw = e.target.closest('[data-fw]');
    if (fw) {
      const r = evaluate();
      S.fp.width = +fw.dataset.fw;
      // Bitmuster passt nicht mehr → über die Zahl gehen
      if (r.kind === 'fp' && S.fp.dir === 'dec') S.fp.bits = hexOf(fpPack(fpEncode(parseDec(fpShortest(r.u, r.w)), S.fp.width), S.fp.width), S.fp.width);
      return full();
    }
    const fex = e.target.closest('[data-fex]');
    if (fex) {
      S.fp.input = fex.dataset.fex;
      return full();
    }
    const dir = e.target.closest('[data-dir]');
    if (dir) {
      // Richtung wechseln und die aktuelle Zahl mitnehmen
      const r = evaluate();
      S.tc.dir = dir.dataset.dir;
      if (r.kind === 'tc') {
        S.tc.input = String(r.v);
        S.tc.bits = group4(bitsOf(r.u, r.w));
      }
      return full();
    }
    const tw = e.target.closest('[data-tw]');
    if (tw) {
      S.tc.width = +tw.dataset.tw;
      return full();
    }
    const w = e.target.closest('[data-w]');
    if (w) {
      S.logic.width = w.dataset.w === 'auto' ? 'auto' : +w.dataset.w;
      return full();
    }
    if (e.target.closest('#swap')) {
      const c = S.conv;
      const p = parseReal(c.input, c.from);
      [c.from, c.to] = [c.to, c.from];
      if (p.frac) c.input = realText(p.value, p.fn, p.fd, c.from, p.neg);
      else if (p.value !== undefined) c.input = fmt(p.value, c.from, false).replace('−', '-');
      return full();
    }
  });
  $('#quick').addEventListener('click', (e) => {
    const cp = e.target.closest('[data-copyv]');
    if (cp) return TV.copy(cp.dataset.copyv);
    if (e.target.closest('#toLearn')) {
      S.view = 'learn';
      render();
      scrollTo({ top: $('#learn').getBoundingClientRect().top + scrollY - 20, behavior: 'smooth' });
      return;
    }
    const fb = e.target.closest('.fbit[data-k]');
    if (fb) {
      const r = evaluate();
      if (r.kind !== 'fp') return;
      S.fp.dir = 'dec';
      S.fp.bits = hexOf(r.u ^ (1n << BigInt(fb.dataset.k)), r.w);
      return full();
    }
    const bit = e.target.closest('.bit[data-k]');
    if (bit) {
      const r = evaluate();
      if (r.kind !== 'convert') return;
      const w = $$('.bitgrid .bit').length;
      let u = BigInt.asUintN(w, r.v) ^ (1n << BigInt(bit.dataset.k));
      const v = r.v < 0n ? BigInt.asIntN(w, u) : u;
      S.conv.input = fmt(v, S.conv.from, false).replace('−', '-');
      $('#cIn').value = S.conv.input;
      render();
    }
  });
  $('#pFirst').addEventListener('click', () => (stop(), go(0)));
  $('#pPrev').addEventListener('click', () => (stop(), go(idx - 1)));
  $('#pNext').addEventListener('click', () => (stop(), go(idx + 1)));
  $('#pLast').addEventListener('click', () => (stop(), go(steps.length - 1)));
  $('#pPlay').addEventListener('click', play);
  $('#pSpeed').addEventListener('input', () => {
    if (timer) {
      stop();
      play();
    }
  });
  $('#progress').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) (stop(), go(+b.dataset.i));
  });
  document.addEventListener('keydown', (e) => {
    if (S.view !== 'learn' || e.target.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight') (stop(), go(idx + 1));
    else if (k === 'ArrowLeft') (stop(), go(idx - 1));
    else if (k === 'Home') (stop(), go(0));
    else if (k === 'End') (stop(), go(steps.length - 1));
    else if (k === ' ') play();
    else return;
    e.preventDefault();
  });

  // Direktlink, z. B. bits.html#fp öffnet den IEEE-754-Modus
  const hashMode = location.hash.slice(1);
  if (['convert', 'arith', 'logic', 'tc', 'fp', 'bias'].includes(hashMode)) S.mode = hashMode;

  TV.init({
    glyph: '01',
    strings: STRINGS,
    onLang: () => {
      if (!$('#inputs').children.length) return;
      full();
    },
  });
  full();

  // Für Tests: reine Funktionen von außen prüfbar
  window.BitLab = { genFloat, fpEncode, fpDecode, fpPack, fpShortest, fpExact, parseDec, genTwos, genBias, biasEval, parse, parseReal, fracDigits, realText, genConvertReal, fmt, digits, genConvert, genArith, genLogic, calcLogic, autoWidth, state: S, render: full };
  // #endregion
})();
