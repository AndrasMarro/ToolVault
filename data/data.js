/* Data Lab · Daten prüfen, speichern und komprimieren – mit Rechenweg.
   Modi: Parität · Hamming · Speicher (Einheiten, Übertragung, Platz, Bild/Scan, 1-Bit-Bild, Text, Textdatei/Hex) · Huffman · Kompression (KF/KR, RLE, Audio) · Codes (Hamming-Abstand, CRC).
   Jede Berechnung liefert Schritte { html, text } für die Ansicht „Rechenweg“. */
(() => {
  'use strict';
  const { $, $$, esc } = TV;
  const sup = (n) => `<sup>${n}</sup>`;
  const pl = (n, one, many) => (n === 1 ? one : many);
  const SPEEDS = [2600, 1800, 1200, 750, 400];

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'Data Lab',
      kicker: '// data lab · prüfen · speichern · komprimieren',
      title: 'Data <span class="accent">Lab</span>',
      lead: 'Paritätsbits und Hamming-Code, Speicherbedarf von Einheiten, Bildern und Text, Huffman-Codierung und Kompression – sofort ausgerechnet oder Schritt für Schritt erklärt.',
      v_quick: 'Rechner',
      v_learn: 'Rechenweg',
      m_parity: 'Parität',
      m_hamming: 'Hamming',
      m_mem: 'Speicher',
      m_huff: 'Huffman',
      m_comp: 'Kompression',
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
      result: 'Ergebnis',
      copy: 'Kopieren',
      reset: 'Zurücksetzen',
      // Parität
      p_rows: 'Datenbits (eine Zeile pro Block-Zeile)',
      p_type: 'Parität',
      even: 'gerade (even)',
      odd: 'ungerade (odd)',
      p_hint: 'Klicke auf ein Bit im Block, um einen Übertragungsfehler zu simulieren.',
      p_rowChk: 'Zeile',
      p_colChk: 'Spalte',
      p_ok: '✓ Alles korrekt übertragen.',
      p_one: (r) => `✗ Fehler erkannt (Prüfung von Zeile ${r} stimmt nicht). Mit nur einer Prüfsumme pro Zeile lässt er sich nicht lokalisieren.`,
      p_loc: (r, c) => `✗ Genau eine Zeile (${r}) und eine Spalte (${c}) stimmen nicht → das Bit an der Kreuzung ist falsch und kann korrigiert werden.`,
      p_undet: (n) => `⚠ ${n} Bits wurden verändert, aber alle Prüfungen stimmen – eine gerade Anzahl Fehler bleibt unentdeckt.`,
      p_multi: '✗ Fehler erkannt, aber mehrere Zeilen/Spalten stimmen nicht → nicht eindeutig lokalisierbar.',
      p_fix: 'Bit korrigieren',
      p_bad: 'Nur 0 und 1 erlaubt, alle Zeilen gleich lang.',
      ps_intro: (even) =>
        `<b>Paritätsbit:</b> Ein zusätzliches Bit, das die Anzahl Einsen ${even ? '<b>gerade</b> macht (even parity)' : '<b>ungerade</b> macht (odd parity)'}. Kippt bei der Übertragung ein Bit, stimmt die Anzahl nicht mehr – der Fehler ist <b>erkannt</b>.`,
      ps_row: (i, ones, even, p) => `Zeile ${i}: ${ones} ${pl(ones, 'Eins', 'Einsen')} → ${ones % 2 ? 'ungerade' : 'gerade'} → Paritätsbit <b>${p}</b>, damit die Anzahl ${even ? 'gerade' : 'ungerade'} wird.`,
      ps_col: (c, ones, p) => `Spalte ${c}: ${ones} ${pl(ones, 'Eins', 'Einsen')} → Paritätsbit <b>${p}</b> in der untersten Zeile.`,
      ps_2d: '<b>Zeilen- und Spaltenparität:</b> Jede Zeile <i>und</i> jede Spalte bekommt ein Paritätsbit. So lässt sich ein einzelner Fehler nicht nur erkennen, sondern auch <b>lokalisieren</b> – an der Kreuzung der falschen Zeile und Spalte.',
      ps_send: 'Der Block ist fertig und wird übertragen. Klicke im Rechner auf ein Bit, um einen Fehler zu simulieren – dann zeigt der Rechenweg, wie er gefunden wird.',
      ps_recv: (n) => `Empfangen: ${n} ${pl(n, 'Bit ist', 'Bits sind')} gekippt (⚡ markiert).`,
      ps_chkRows: 'Empfänger zählt die Einsen jeder Zeile (inklusive Paritätsbit) neu:',
      ps_chkCols: 'und jeder Spalte:',
      // Hamming
      h_data: 'Datenbits',
      h_checkBits: 'Prüfbits',
      h_hint: 'Klicke auf ein Bit im Codewort, um es bei der Übertragung kippen zu lassen.',
      h_pos: 'Position',
      h_posBin: 'binär',
      h_role: 'Rolle',
      h_code: 'Codewort',
      h_recv: 'Empfangen',
      h_syn: 'Syndrom',
      h_okMsg: '✓ Syndrom 0 → kein Fehler.',
      h_errMsg: (p) => `✗ Syndrom ${p} → das Bit an <b>Position ${p}</b> ist falsch und wird umgedreht.`,
      h_bigMsg: (p) => `✗ Syndrom ${p} zeigt auf eine Position, die es nicht gibt → mehr als ein Fehler.`,
      h_dataOut: 'Daten zurückgewonnen',
      h_bad: 'Nur 0 und 1 erlaubt (1 bis 57 Bits).',
      hs_r: (m, r, n) =>
        `<b>Wie viele Prüfbits?</b> Für ${m} Datenbits braucht man r Prüfbits mit 2${sup('r')} ≥ m + r + 1. Kleinstes r = <b>${r}</b> (2${sup(r)} = ${2 ** r} ≥ ${m + r + 1}). Codewort: ${m} + ${r} = <b>${n} Bits</b>.`,
      hs_place: 'Die Prüfbits stehen an den Positionen, die <b>Zweierpotenzen</b> sind (1, 2, 4, 8 …). Die Datenbits füllen der Reihe nach die übrigen Positionen.',
      hs_par: (p, list, val) => `Prüfbit an Position <b>${p}</b> prüft alle Positionen, deren Binärzahl an der Stelle ${p} eine 1 hat: ${list}. XOR (gerade Parität) → <b>${val}</b>.`,
      hs_done: 'Das Codewort ist fertig und wird gesendet.',
      hs_noErr: 'Klicke im Rechner auf ein Bit, um einen Fehler zu simulieren – dann zeigt der Rechenweg, wie Hamming ihn findet.',
      hs_recv: (p) => `Empfangen: Bit an Position ${p} ist gekippt (⚡).`,
      hs_chk: (p, list, val) => `Prüfung ${p}: XOR über ${list} (inkl. Prüfbit) = <b>${val}</b>${val ? ' → stimmt nicht' : ' → stimmt'}.`,
      hs_syn: (bits, val) => `Die Prüfergebnisse von oben nach unten als Binärzahl gelesen (Prüfung 1 = rechte Stelle): <b>${bits}</b> = ${val}. Das Syndrom ist die <b>Position des Fehlers</b>.`,
      hs_fix: (p) => `Bit an Position ${p} umdrehen → Fehler korrigiert. Die Datenbits stehen wieder an den Nicht-Zweierpotenz-Positionen.`,
      // Speicher
      mem_units: 'Einheiten',
      mem_image: 'Bild',
      mem_text: 'Text',
      mem_value: 'Wert',
      mem_unit: 'Einheit',
      mem_w: 'Breite (px)',
      mem_h: 'Höhe (px)',
      mem_depth: 'Farbtiefe (Bit pro Pixel)',
      mem_textIn: 'Text',
      mem_si: '<b>Dezimal (SI):</b> k = 1000, M = 1000², G = 1000³ … · <b>Binär (IEC):</b> Ki = 1024, Mi = 1024², Gi = 1024³ … · 1 Byte = 8 Bit.',
      mem_colors: (d, n) => `${d} Bit pro Pixel → 2${sup(d)} = ${n} mögliche Farben`,
      mem_pixels: 'Pixel',
      mem_alpha: 'Alphabet',
      mem_distinct: (n) => `${n} verschiedene Zeichen`,
      mem_minBits: 'Minimal (eigenes Alphabet)',
      mem_ascii: 'ASCII (7 Bit)',
      mem_ext: 'Erweitertes ASCII / Latin-1 (8 Bit)',
      mem_utf8: 'UTF-8 (1–4 Byte)',
      mem_utf16: 'UTF-16 (2 oder 4 Byte)',
      mem_utf32: 'UTF-32 / Unicode-Codepunkt (4 Byte)',
      mem_na: 'nicht möglich – enthält Zeichen außerhalb',
      mem_char: 'Zeichen',
      perChar: 'pro Zeichen',
      mem_cp: 'Codepunkt',
      mem_bytes: 'UTF-8-Bytes',
      ms_unit: (v, u, b, f) => `${v} ${u} in Byte: ${f} = <b>${b} Byte</b>.`,
      ms_bits: (b, bits) => `In Bit: ${b} Byte × 8 = <b>${bits} Bit</b>.`,
      ms_conv: 'In jede Einheit umrechnen: Byte ÷ Faktor der Einheit.',
      ms_imgPix: (w, h, p) => `<b>Pixelanzahl</b> = Breite × Höhe = ${w} × ${h} = <b>${p}</b> Pixel.`,
      ms_imgBits: (p, d, b) => `<b>Speicher</b> = Pixel × Farbtiefe = ${p} × ${d} Bit = <b>${b} Bit</b>.`,
      ms_imgBytes: (b, B) => `In Byte: ${b} ÷ 8 = <b>${B} Byte</b>.`,
      ms_imgUnits: 'Umgerechnet (ohne Kompression, ohne Dateikopf):',
      ms_txtCount: (n, d) => `Der Text hat <b>${n} Zeichen</b>, davon <b>${d} verschiedene</b>.`,
      ms_txtLog: (d, b) => `Mit b Bits kann man 2${sup('b')} Zeichen unterscheiden. Nötig: 2${sup('b')} ≥ ${d} → kleinstes b = <b>${b}</b> (2${sup(b)} = ${2 ** b}${b > 0 ? `, 2${sup(b - 1)} = ${2 ** (b - 1)} reicht nicht` : ''}).`,
      ms_txtTot: (n, b, t) => `Minimaler Speicher: ${n} Zeichen × ${b} Bit = <b>${t} Bit</b>.`,
      ms_txtCmp: 'Zum Vergleich mit festen Zeichencodierungen:',
      // Huffman
      hf_text: 'Text oder Häufigkeiten (z. B. A:5 B:2 C:1)',
      hf_decode: 'Bitfolge decodieren',
      hf_table: 'Codetabelle',
      hf_char: 'Zeichen',
      hf_freq: 'Häufigkeit',
      hf_codeCol: 'Code',
      hf_len: 'Länge',
      hf_bitsCol: 'Bits',
      hf_total: 'Huffman gesamt',
      hf_fixed: (b) => `Feste Länge (${b} Bit pro Zeichen)`,
      hf_ascii: 'ASCII (8 Bit pro Zeichen)',
      hf_avg: 'Mittlere Codelänge',
      hf_encoded: 'Codierter Text',
      hf_decoded: 'Decodiert',
      hf_decErr: 'Bitfolge endet mitten in einem Code oder enthält andere Zeichen als 0/1.',
      hf_tie: 'Gleichstand: zuerst Zeichen (alphabetisch), dann zusammengesetzte Knoten in Entstehungsreihenfolge. Andere Bäume sind auch richtig – die Gesamtlänge bleibt gleich.',
      hf_needTwo: 'Mindestens ein Zeichen eingeben.',
      hs_freq: 'Zuerst wird gezählt, wie oft jedes Zeichen vorkommt.',
      hs_forest: 'Jedes Zeichen ist ein eigener kleiner Baum (Blatt) mit seiner Häufigkeit – sortiert von klein nach groß.',
      hs_merge: (a, b, s) => `Die zwei <b>kleinsten</b> Häufigkeiten (${a} und ${b}) werden zu einem neuen Knoten mit ${a} + ${b} = <b>${s}</b> verbunden. Links (kleiner) bekommt 0, rechts 1.`,
      hs_tree: 'Nur noch ein Baum übrig – der Huffman-Baum ist fertig. Die Wurzel enthält die Gesamtzahl der Zeichen.',
      hs_codes: 'Code ablesen: von der Wurzel zum Zeichen laufen, links = 0, rechts = 1. Häufige Zeichen bekommen kurze Codes.',
      hs_enc: 'Codieren: jedes Zeichen durch seinen Code ersetzen und alles aneinanderhängen.',
      hs_cmp: (h, f, a) => `Huffman braucht <b>${h} Bit</b> – mit fester Länge wären es ${f} Bit, mit ASCII ${a} Bit.`,
      hs_dec: 'Decodieren: Bits lesen und im Baum laufen (0 = links, 1 = rechts). Erreicht man ein Blatt, ist ein Zeichen fertig – zurück zur Wurzel. Weil kein Code der Anfang eines anderen ist (präfixfrei), ist das eindeutig.',
      // Kompression
      c_rate: 'Rate & Faktor',
      c_audio: 'Audio',
      c_basics: 'Grundlagen',
      c_orig: 'Originalgröße',
      c_comp: 'Komprimierte Größe',
      c_rateLbl: 'Kompressionsfaktor KF',
      c_factorLbl: 'Kompressionsrate KR',
      c_saving: 'Ersparnis',
      c_def: '<b>Kompressionsfaktor KF</b> = komprimiert ÷ original (in %, kleiner = besser) · <b>Kompressionsrate KR</b> = original ÷ komprimiert = 1 ÷ KF (wie oft kleiner, „x : 1“). Achtung: Manche Bücher vertauschen die beiden Namen – im Zweifel die Definition aus dem Unterricht nehmen.',
      c_sr: 'Abtastrate (Hz)',
      c_bd: 'Bittiefe (Bit)',
      c_ch: 'Kanäle',
      c_sec: 'Dauer (s)',
      c_br: 'MP3-Bitrate (kbit/s)',
      c_raw: 'Unkomprimiert (PCM/WAV)',
      c_bitrate: 'Datenrate',
      c_mp3: 'Als MP3',
      cs_rate: (c, o, r) => `<b>Kompressionsfaktor KF</b> = komprimiert ÷ original = ${c} ÷ ${o} = <b>${r}</b>.`,
      cs_save: (r, s) => `<b>Ersparnis</b> = 1 − KF = 1 − ${r} = <b>${s}</b>.`,
      cs_factor: (o, c, f) => `<b>Kompressionsrate KR</b> = original ÷ komprimiert = ${o} ÷ ${c} = <b>${f}</b> → „${f} : 1“ (= 1 ÷ KF).`,
      cs_same: 'Zuerst beide Größen in dieselbe Einheit (Byte) umrechnen:',
      cs_aBits: (sr, bd, ch, s, b) => `Bits = Abtastrate × Bittiefe × Kanäle × Dauer = ${sr} × ${bd} × ${ch} × ${s} = <b>${b} Bit</b>.`,
      cs_aBytes: (b, B) => `In Byte: ${b} ÷ 8 = <b>${B} Byte</b>.`,
      cs_aRate: (r) => `Datenrate unkomprimiert: Abtastrate × Bittiefe × Kanäle = <b>${r} kbit/s</b>.`,
      cs_mp3: (br, s, B) => `MP3 mit ${br} kbit/s: ${br} × 1000 × ${s} ÷ 8 = <b>${B} Byte</b>.`,
      cs_aFactor: (f) => `Kompressionsrate KR (WAV → MP3) = <b>${f} : 1</b>, also KF = 1 ÷ ${f}.`,
      basics: [
        ['🎧 Abtastung (Sampling)', 'Ein Mikrofon liefert eine Spannung, die sich ständig ändert. Beim Digitalisieren wird sie <b>Abtastrate</b>-mal pro Sekunde gemessen (CD: 44 100 Hz) und jede Messung mit der <b>Bittiefe</b> gespeichert (CD: 16 Bit = 65 536 Stufen). Nach dem Abtasttheorem muss die Abtastrate mehr als doppelt so hoch sein wie die höchste Frequenz – Menschen hören bis ca. 20 kHz.'],
        ['👂 Psychoakustik', 'MP3 und AAC lassen weg, was wir ohnehin nicht hören: Töne unter der <b>Hörschwelle</b>, leise Töne, die von lauten in der Nähe <b>verdeckt (maskiert)</b> werden, und Töne kurz nach einem lauten Knall (zeitliche Maskierung). Das ist <b>verlustbehaftete</b> Kompression – die weggeworfenen Daten kommen nicht zurück.'],
        ['🎨 RGB (additiv)', 'Bildschirme mischen Licht: Rot + Grün + Blau, je 0–255 (8 Bit pro Kanal = 24 Bit pro Pixel = 16,7 Mio. Farben). Alle voll = Weiß, alle aus = Schwarz.'],
        ['🖨 CMYK (subtraktiv)', 'Drucker mischen Farbe auf Papier: Cyan, Magenta, Gelb und Schwarz (Key). Jede Farbe schluckt Licht – alle zusammen ergeben (fast) Schwarz.'],
        ['🌈 HSV / HSL', 'Farbton (Winkel auf dem Farbkreis), Sättigung und Helligkeit – näher daran, wie Menschen Farben beschreiben. Praktisch zum Aussuchen von Farben.'],
        ['📷 YCbCr & JPEG', 'JPEG trennt Helligkeit (Y) von Farbe (Cb, Cr). Das Auge sieht Helligkeit genauer als Farbe, darum wird Farbe oft mit halber Auflösung gespeichert (Chroma-Subsampling) – ein Teil der Kompression.'],
      ],
      e_num: 'Bitte gültige positive Zahlen eingeben.',
    },
    en: {
      pageTitle: 'Data Lab',
      kicker: '// data lab · check · store · compress',
      title: 'Data <span class="accent">Lab</span>',
      lead: 'Parity bits and Hamming code, storage needs of units, images and text, Huffman coding and compression – calculated instantly or explained step by step.',
      v_quick: 'Calculator',
      v_learn: 'Step by step',
      m_parity: 'Parity',
      m_hamming: 'Hamming',
      m_mem: 'Storage',
      m_huff: 'Huffman',
      m_comp: 'Compression',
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
      toLearn: 'Show the steps →',
      result: 'Result',
      copy: 'Copy',
      reset: 'Reset',
      p_rows: 'Data bits (one line per block row)',
      p_type: 'Parity',
      even: 'even',
      odd: 'odd',
      p_hint: 'Click a bit in the block to simulate a transmission error.',
      p_rowChk: 'Row',
      p_colChk: 'Column',
      p_ok: '✓ Everything arrived correctly.',
      p_one: (r) => `✗ Error detected (check of row ${r} fails). With only one checksum per row it cannot be located.`,
      p_loc: (r, c) => `✗ Exactly one row (${r}) and one column (${c}) fail → the bit at the crossing is wrong and can be corrected.`,
      p_undet: (n) => `⚠ ${n} bits were changed but all checks pass – an even number of errors goes undetected.`,
      p_multi: '✗ Error detected, but several rows/columns fail → cannot be located uniquely.',
      p_fix: 'Correct bit',
      p_bad: 'Only 0 and 1, all lines the same length.',
      ps_intro: (even) =>
        `<b>Parity bit:</b> one extra bit that makes the number of ones ${even ? '<b>even</b> (even parity)' : '<b>odd</b> (odd parity)'}. If a bit flips during transmission, the count no longer matches – the error is <b>detected</b>.`,
      ps_row: (i, ones, even, p) => `Row ${i}: ${ones} ${pl(ones, 'one', 'ones')} → ${ones % 2 ? 'odd' : 'even'} → parity bit <b>${p}</b> so the count becomes ${even ? 'even' : 'odd'}.`,
      ps_col: (c, ones, p) => `Column ${c}: ${ones} ${pl(ones, 'one', 'ones')} → parity bit <b>${p}</b> in the bottom row.`,
      ps_2d: '<b>Row and column parity:</b> every row <i>and</i> every column gets a parity bit. A single error can then not only be detected but also <b>located</b> – at the crossing of the failing row and column.',
      ps_send: 'The block is ready and sent. Click a bit in the calculator to simulate an error – the steps then show how it is found.',
      ps_recv: (n) => `Received: ${n} ${pl(n, 'bit has', 'bits have')} flipped (marked ⚡).`,
      ps_chkRows: 'The receiver counts the ones of every row again (including the parity bit):',
      ps_chkCols: 'and of every column:',
      h_data: 'Data bits',
      h_checkBits: 'check bits',
      h_hint: 'Click a bit in the code word to flip it during transmission.',
      h_pos: 'Position',
      h_posBin: 'binary',
      h_role: 'Role',
      h_code: 'Code word',
      h_recv: 'Received',
      h_syn: 'Syndrome',
      h_okMsg: '✓ Syndrome 0 → no error.',
      h_errMsg: (p) => `✗ Syndrome ${p} → the bit at <b>position ${p}</b> is wrong and gets flipped.`,
      h_bigMsg: (p) => `✗ Syndrome ${p} points to a position that does not exist → more than one error.`,
      h_dataOut: 'Recovered data',
      h_bad: 'Only 0 and 1 (1 to 57 bits).',
      hs_r: (m, r, n) =>
        `<b>How many check bits?</b> For ${m} data bits you need r check bits with 2${sup('r')} ≥ m + r + 1. Smallest r = <b>${r}</b> (2${sup(r)} = ${2 ** r} ≥ ${m + r + 1}). Code word: ${m} + ${r} = <b>${n} bits</b>.`,
      hs_place: 'Check bits sit at the positions that are <b>powers of two</b> (1, 2, 4, 8 …). The data bits fill the remaining positions in order.',
      hs_par: (p, list, val) => `Check bit at position <b>${p}</b> covers all positions whose binary number has a 1 at the ${p} place: ${list}. XOR (even parity) → <b>${val}</b>.`,
      hs_done: 'The code word is complete and sent.',
      hs_noErr: 'Click a bit in the calculator to simulate an error – the steps then show how Hamming finds it.',
      hs_recv: (p) => `Received: the bit at position ${p} flipped (⚡).`,
      hs_chk: (p, list, val) => `Check ${p}: XOR over ${list} (incl. check bit) = <b>${val}</b>${val ? ' → fails' : ' → passes'}.`,
      hs_syn: (bits, val) => `Read the check results as a binary number (check 1 = rightmost digit): <b>${bits}</b> = ${val}. The syndrome is the <b>position of the error</b>.`,
      hs_fix: (p) => `Flip the bit at position ${p} → error corrected. The data bits are again at the non-power-of-two positions.`,
      mem_units: 'Units',
      mem_image: 'Image',
      mem_text: 'Text',
      mem_value: 'Value',
      mem_unit: 'Unit',
      mem_w: 'Width (px)',
      mem_h: 'Height (px)',
      mem_depth: 'Colour depth (bits per pixel)',
      mem_textIn: 'Text',
      mem_si: '<b>Decimal (SI):</b> k = 1000, M = 1000², G = 1000³ … · <b>Binary (IEC):</b> Ki = 1024, Mi = 1024², Gi = 1024³ … · 1 byte = 8 bits.',
      mem_colors: (d, n) => `${d} bits per pixel → 2${sup(d)} = ${n} possible colours`,
      mem_pixels: 'pixels',
      mem_alpha: 'Alphabet',
      mem_distinct: (n) => `${n} different characters`,
      mem_minBits: 'Minimum (own alphabet)',
      mem_ascii: 'ASCII (7 bit)',
      mem_ext: 'Extended ASCII / Latin-1 (8 bit)',
      mem_utf8: 'UTF-8 (1–4 bytes)',
      mem_utf16: 'UTF-16 (2 or 4 bytes)',
      mem_utf32: 'UTF-32 / Unicode code point (4 bytes)',
      mem_na: 'not possible – contains characters outside',
      mem_char: 'Char',
      perChar: 'per character',
      mem_cp: 'Code point',
      mem_bytes: 'UTF-8 bytes',
      ms_unit: (v, u, b, f) => `${v} ${u} in bytes: ${f} = <b>${b} bytes</b>.`,
      ms_bits: (b, bits) => `In bits: ${b} bytes × 8 = <b>${bits} bits</b>.`,
      ms_conv: 'Convert to every unit: bytes ÷ the unit factor.',
      ms_imgPix: (w, h, p) => `<b>Pixel count</b> = width × height = ${w} × ${h} = <b>${p}</b> pixels.`,
      ms_imgBits: (p, d, b) => `<b>Storage</b> = pixels × colour depth = ${p} × ${d} bits = <b>${b} bits</b>.`,
      ms_imgBytes: (b, B) => `In bytes: ${b} ÷ 8 = <b>${B} bytes</b>.`,
      ms_imgUnits: 'Converted (uncompressed, without file header):',
      ms_txtCount: (n, d) => `The text has <b>${n} characters</b>, <b>${d} of them different</b>.`,
      ms_txtLog: (d, b) => `With b bits you can tell 2${sup('b')} characters apart. Needed: 2${sup('b')} ≥ ${d} → smallest b = <b>${b}</b> (2${sup(b)} = ${2 ** b}${b > 0 ? `, 2${sup(b - 1)} = ${2 ** (b - 1)} is not enough` : ''}).`,
      ms_txtTot: (n, b, t) => `Minimum storage: ${n} characters × ${b} bits = <b>${t} bits</b>.`,
      ms_txtCmp: 'Compared with fixed character encodings:',
      hf_text: 'Text or frequencies (e.g. A:5 B:2 C:1)',
      hf_decode: 'Decode a bit sequence',
      hf_table: 'Code table',
      hf_char: 'Char',
      hf_freq: 'Frequency',
      hf_codeCol: 'Code',
      hf_len: 'Length',
      hf_bitsCol: 'Bits',
      hf_total: 'Huffman total',
      hf_fixed: (b) => `Fixed length (${b} bits per char)`,
      hf_ascii: 'ASCII (8 bits per char)',
      hf_avg: 'Average code length',
      hf_encoded: 'Encoded text',
      hf_decoded: 'Decoded',
      hf_decErr: 'The bit sequence ends in the middle of a code or contains characters other than 0/1.',
      hf_tie: 'Ties: characters first (alphabetical), then merged nodes in creation order. Other trees are also correct – the total length stays the same.',
      hf_needTwo: 'Enter at least one character.',
      hs_freq: 'First count how often each character appears.',
      hs_forest: 'Every character is its own little tree (leaf) with its frequency – sorted from small to large.',
      hs_merge: (a, b, s) => `The two <b>smallest</b> frequencies (${a} and ${b}) are joined into a new node with ${a} + ${b} = <b>${s}</b>. Left (smaller) gets 0, right gets 1.`,
      hs_tree: 'Only one tree is left – the Huffman tree is complete. The root holds the total number of characters.',
      hs_codes: 'Read the code: walk from the root to the character, left = 0, right = 1. Frequent characters get short codes.',
      hs_enc: 'Encode: replace every character by its code and join everything.',
      hs_cmp: (h, f, a) => `Huffman needs <b>${h} bits</b> – fixed length would be ${f} bits, ASCII ${a} bits.`,
      hs_dec: 'Decode: read bits and walk the tree (0 = left, 1 = right). Reaching a leaf completes a character – back to the root. Because no code is the start of another (prefix-free), this is unambiguous.',
      c_rate: 'Rate & factor',
      c_audio: 'Audio',
      c_basics: 'Basics',
      c_orig: 'Original size',
      c_comp: 'Compressed size',
      c_rateLbl: 'Size ratio KF',
      c_factorLbl: 'Compression ratio KR',
      c_saving: 'Saving',
      c_def: '<b>Size ratio KF</b> = compressed ÷ original (in %, smaller = better) · <b>Compression ratio KR</b> = original ÷ compressed = 1 ÷ KF (how many times smaller, "x : 1"). Careful: some books swap the two names – if in doubt use the definition from class.',
      c_sr: 'Sample rate (Hz)',
      c_bd: 'Bit depth (bits)',
      c_ch: 'Channels',
      c_sec: 'Duration (s)',
      c_br: 'MP3 bitrate (kbit/s)',
      c_raw: 'Uncompressed (PCM/WAV)',
      c_bitrate: 'Data rate',
      c_mp3: 'As MP3',
      cs_rate: (c, o, r) => `<b>Size ratio KF</b> = compressed ÷ original = ${c} ÷ ${o} = <b>${r}</b>.`,
      cs_save: (r, s) => `<b>Saving</b> = 1 − KF = 1 − ${r} = <b>${s}</b>.`,
      cs_factor: (o, c, f) => `<b>Compression ratio KR</b> = original ÷ compressed = ${o} ÷ ${c} = <b>${f}</b> → "${f} : 1" (= 1 ÷ KF).`,
      cs_same: 'First convert both sizes to the same unit (bytes):',
      cs_aBits: (sr, bd, ch, s, b) => `Bits = sample rate × bit depth × channels × duration = ${sr} × ${bd} × ${ch} × ${s} = <b>${b} bits</b>.`,
      cs_aBytes: (b, B) => `In bytes: ${b} ÷ 8 = <b>${B} bytes</b>.`,
      cs_aRate: (r) => `Uncompressed data rate: sample rate × bit depth × channels = <b>${r} kbit/s</b>.`,
      cs_mp3: (br, s, B) => `MP3 at ${br} kbit/s: ${br} × 1000 × ${s} ÷ 8 = <b>${B} bytes</b>.`,
      cs_aFactor: (f) => `Compression ratio KR (WAV → MP3) = <b>${f} : 1</b>, so KF = 1 ÷ ${f}.`,
      basics: [
        ['🎧 Sampling', 'A microphone delivers a voltage that keeps changing. Digitising measures it <b>sample rate</b> times per second (CD: 44,100 Hz) and stores each measurement with the <b>bit depth</b> (CD: 16 bits = 65,536 levels). By the sampling theorem the rate must be more than twice the highest frequency – humans hear up to about 20 kHz.'],
        ['👂 Psychoacoustics', 'MP3 and AAC drop what we cannot hear anyway: sounds below the <b>threshold of hearing</b>, quiet sounds <b>masked</b> by loud ones nearby, and sounds right after a loud bang (temporal masking). This is <b>lossy</b> compression – the discarded data does not come back.'],
        ['🎨 RGB (additive)', 'Screens mix light: red + green + blue, 0–255 each (8 bits per channel = 24 bits per pixel = 16.7 million colours). All full = white, all off = black.'],
        ['🖨 CMYK (subtractive)', 'Printers mix ink on paper: cyan, magenta, yellow and black (key). Every ink absorbs light – all together give (almost) black.'],
        ['🌈 HSV / HSL', 'Hue (angle on the colour wheel), saturation and lightness – closer to how people describe colours. Handy for picking colours.'],
        ['📷 YCbCr & JPEG', 'JPEG separates brightness (Y) from colour (Cb, Cr). The eye sees brightness more precisely than colour, so colour is often stored at half resolution (chroma subsampling) – part of the compression.'],
      ],
      e_num: 'Please enter valid positive numbers.',
    },
  };
  const t = TV.t;
  const L = () => STRINGS[TV.lang] || STRINGS.en;
  // #endregion

  // #region Hilfen
  const nf = (x, max = 4) => new Intl.NumberFormat(TV.lang === 'de' ? 'de-CH' : 'en-US', { maximumFractionDigits: max }).format(x);
  const board = (inner, cls = '') => `<div class="board ${cls}">${inner}</div>`;
  const line = (html, fresh) => `<div class="calc ${fresh ? 'fresh' : ''}">${html}</div>`;
  /** Schritte, die eine Rechnung Zeile für Zeile aufbauen */
  function lineSteps(intro, items) {
    const steps = [{ html: board(''), text: intro }];
    const done = [];
    items.forEach((it) => {
      done.push(it.line);
      steps.push({ html: board(done.map((l, i) => line(l, i === done.length - 1)).join('')), text: it.text });
    });
    return steps;
  }
  const charLabel = (c) => (c === ' ' ? '␣' : c === '\n' ? '↵' : c === '\t' ? '⇥' : c);
  // #endregion

  // #region Parität
  const parityBit = (bits, even) => {
    const ones = bits.filter((b) => b === 1).length;
    return even ? ones % 2 : 1 - (ones % 2);
  };
  /** Datenzeilen → Block mit Zeilenparität (rechts) und, bei >1 Zeile, Spaltenparität (unten) */
  function parityBlock(rows, even) {
    const M = rows.map((r) => r.slice());
    M.forEach((r) => r.push(parityBit(r, even)));
    if (rows.length > 1) {
      const pr = [];
      for (let c = 0; c < M[0].length; c++) pr.push(parityBit(M.map((r) => r[c]), even));
      M.push(pr);
    }
    return M;
  }
  function parityCheck(M, even) {
    const ok = (bits) => bits.filter((b) => b === 1).length % 2 === (even ? 0 : 1);
    const rows = M.map((r) => ok(r));
    const cols = M.length > 1 ? M[0].map((_, c) => ok(M.map((r) => r[c]))) : [];
    return { rows, cols };
  }
  function parityTable(M, o = {}) {
    const R = M.length;
    const C = M[0].length;
    const two = o.two;
    const flips = o.flips || new Set();
    let h = '<table class="ptab"><tbody>';
    M.forEach((row, i) => {
      const parRow = two && i === R - 1;
      h += '<tr>';
      row.forEach((b, j) => {
        const par = j === C - 1 || parRow;
        // noch nicht berechnete Paritätsbits verdecken (rowsDone/colsDone)
        const hidden = o.done && par && (parRow ? j >= o.done.cols : i >= o.done.rows);
        if (hidden) {
          h += `<td class="pc par todo">·</td>`;
          return;
        }
        const fl = flips.has(i + ',' + j);
        const cls = ['pc', par ? 'par' : '', fl ? 'flip' : '', o.hl && o.hl(i, j) ? 'hl' : '', o.fresh && o.fresh(i, j) ? 'fresh' : '', o.bad && o.bad(i, j) ? 'bad' : ''].join(' ');
        h += `<td class="${cls}"${o.click ? ` data-cell="${i},${j}" tabindex="0" role="button"` : ''}>${b}${fl ? '<i>⚡</i>' : ''}</td>`;
      });
      if (o.rowChk) h += `<td class="chk ${o.rowChk[i] ? 'ok' : 'no'}">${o.rowChk[i] ? '✓' : '✗'}</td>`;
      h += '</tr>';
    });
    if (o.colChk && o.colChk.length) h += '<tr>' + o.colChk.map((ok) => `<td class="chk ${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'}</td>`).join('') + '</tr>';
    return h + '</tbody></table>';
  }
  function parityState() {
    const c = S.parity;
    const rows = c.rows
      .split('\n')
      .map((l) => l.replace(/\s/g, ''))
      .filter(Boolean);
    if (!rows.length || rows.some((r) => /[^01]/.test(r)) || rows.some((r) => r.length !== rows[0].length) || rows[0].length > 32 || rows.length > 16) return { error: t('p_bad') };
    const data = rows.map((r) => r.split('').map(Number));
    const even = c.type === 'even';
    const M = parityBlock(data, even);
    const flips = new Set(c.flips.filter((k) => {
      const [i, j] = k.split(',').map(Number);
      return i < M.length && j < M[0].length;
    }));
    const recv = M.map((r, i) => r.map((b, j) => (flips.has(i + ',' + j) ? 1 - b : b)));
    const chk = parityCheck(recv, even);
    const two = data.length > 1;
    const badR = chk.rows.map((ok, i) => (ok ? -1 : i)).filter((i) => i >= 0);
    const badC = chk.cols.map((ok, j) => (ok ? -1 : j)).filter((j) => j >= 0);
    let status;
    let loc = null;
    if (!badR.length && !badC.length) status = flips.size ? t('p_undet', flips.size) : t('p_ok');
    else if (!two) status = t('p_one', badR[0] + 1);
    else if (badR.length === 1 && badC.length === 1) {
      loc = [badR[0], badC[0]];
      status = t('p_loc', badR[0] + 1, badC[0] + 1);
    } else status = t('p_multi');
    return { data, M, recv, flips, chk, two, even, status, loc, ok: !badR.length && !badC.length };
  }
  function genParity(st) {
    const { data, M, two, even, flips } = st;
    const steps = [{ html: board(parityTable(M, { two, done: { rows: 0, cols: 0 } })), text: L().ps_intro(even) + (two ? ' ' + L().ps_2d : '') }];
    const C = M[0].length;
    // Zeilen
    data.forEach((r, i) => {
      const ones = r.filter((b) => b === 1).length;
      steps.push({
        html: board(parityTable(M, { two, done: { rows: i + 1, cols: 0 }, hl: (a, b) => a === i && b < C - 1, fresh: (a, b) => a === i && b === C - 1 })),
        text: L().ps_row(i + 1, ones, even, M[i][C - 1]),
      });
    });
    if (two) {
      for (let j = 0; j < C; j++) {
        const ones = data.map((_, i) => M[i][j]).filter((b) => b === 1).length;
        steps.push({
          html: board(parityTable(M, { two, done: { rows: data.length, cols: j + 1 }, hl: (a, b) => b === j && a < M.length - 1, fresh: (a, b) => a === M.length - 1 && b === j })),
          text: L().ps_col(j + 1, ones, M[M.length - 1][j]),
        });
      }
    }
    if (!flips.size) {
      steps.push({ html: board(parityTable(M, { two })), text: L().ps_send });
      return steps;
    }
    steps.push({ html: board(parityTable(st.recv, { two, flips })), text: L().ps_recv(flips.size) });
    steps.push({ html: board(parityTable(st.recv, { two, flips, rowChk: st.chk.rows, bad: (i) => !st.chk.rows[i] })), text: L().ps_chkRows });
    if (two) steps.push({ html: board(parityTable(st.recv, { two, flips, rowChk: st.chk.rows, colChk: st.chk.cols, bad: (i, j) => !st.chk.rows[i] && !st.chk.cols[j] })), text: L().ps_chkCols + ' ' + st.status });
    else steps[steps.length - 1].text += ' ' + st.status;
    return steps;
  }
  // #endregion

  // #region Hamming
  const isPow2 = (j) => (j & (j - 1)) === 0;
  function hamEncode(data) {
    const m = data.length;
    let r = 0;
    while (2 ** r < m + r + 1) r++;
    const n = m + r;
    const pos = Array(n + 1).fill(0);
    let di = 0;
    for (let j = 1; j <= n; j++) if (!isPow2(j)) pos[j] = data[di++];
    const pars = [];
    for (let k = 0; k < r; k++) {
      const p = 2 ** k;
      const cov = [];
      let x = 0;
      for (let j = 1; j <= n; j++)
        if (j & p && j !== p) {
          cov.push(j);
          x ^= pos[j];
        }
      pos[p] = x;
      pars.push({ p, cov, val: x });
    }
    return { m, r, n, bits: pos.slice(1), pars };
  }
  function hamCheck(bits, r) {
    const n = bits.length;
    const checks = [];
    let syn = 0;
    for (let k = 0; k < r; k++) {
      const p = 2 ** k;
      const cov = [];
      let x = 0;
      for (let j = 1; j <= n; j++)
        if (j & p) {
          cov.push(j);
          x ^= bits[j - 1];
        }
      checks.push({ p, cov, val: x });
      if (x) syn += p;
    }
    return { checks, syn };
  }
  const hamData = (bits) => bits.filter((_, i) => !isPow2(i + 1));
  function hamState() {
    const raw = S.hamming.data.replace(/\s/g, '');
    if (!raw || /[^01]/.test(raw) || raw.length > 57) return { error: t('h_bad') };
    const rtl = !!S.hamming.rtl;
    const dataIn = raw.split('').map(Number);
    const enc = hamEncode(rtl ? dataIn.slice().reverse() : dataIn);
    const flip = S.hamming.flip && S.hamming.flip <= enc.n ? S.hamming.flip : null;
    const recv = enc.bits.map((b, i) => (flip === i + 1 ? 1 - b : b));
    const chk = hamCheck(recv, enc.r);
    const fixed = recv.slice();
    if (chk.syn && chk.syn <= enc.n) fixed[chk.syn - 1] ^= 1;
    const out = hamData(fixed);
    return { enc, flip, recv, chk, fixed, rtl, out: rtl ? out.reverse() : out, word: (b) => (rtl ? b.slice().reverse() : b).join('') };
  }
  // Tabelle: Positionen 1..n mit Rolle und Abdeckung
  function hamTable(st, o = {}) {
    const { enc } = st;
    const n = enc.n;
    const r = enc.r;
    const posRow = Array.from({ length: n }, (_, i) => i + 1);
    let di = 0;
    const roleOf = Object.fromEntries(posRow.map((j) => [j, isPow2(j) ? 'P' + j : 'D' + (st.rtl ? enc.m - di++ : ++di)]));
    if (st.rtl) posRow.reverse();
    const roles = posRow.map((j) => roleOf[j]);
    const bits = o.bits || enc.bits;
    const cell = (j, content, extra = '') => `<td class="hc ${isPow2(j) ? 'par' : ''} ${o.hlCol === j ? 'hl' : ''} ${extra}">${content}</td>`;
    let h = '<table class="htab"><tbody>';
    h += `<tr><th>${t('h_pos')}</th>${posRow.map((j) => cell(j, j)).join('')}</tr>`;
    h += `<tr><th>${t('h_posBin')}</th>${posRow.map((j) => cell(j, j.toString(2).padStart(r, '0'), 'bin')).join('')}</tr>`;
    h += `<tr><th>${t('h_role')}</th>${posRow.map((j, i) => cell(j, roles[i], 'role')).join('')}</tr>`;
    if (o.cover !== false)
      for (let k = 0; k < r; k++) {
        const p = 2 ** k;
        h += `<tr class="cov ${o.hlRow === p ? 'hl' : ''}"><th>P${p}</th>${posRow
          .map((j) => cell(j, j & p ? (o.showVals ? bits[j - 1] : '●') : '', j & p ? 'on' : ''))
          .join('')}</tr>`;
      }
    const shown = o.upto === undefined ? n : o.upto;
    h += `<tr class="word"><th>${o.label || t('h_code')}</th>${posRow
      .map((j) => {
        const vis = isPow2(j) ? (o.parDone || []).includes(j) || o.upto === undefined : shown > 0;
        const fl = o.flip === j;
        return `<td class="hc hb ${isPow2(j) ? 'par' : ''} ${bits[j - 1] ? 'one' : ''} ${fl ? 'flip' : ''} ${o.fresh === j ? 'fresh' : ''} ${o.hlCol === j ? 'hl' : ''}" ${o.click ? `data-pos="${j}" role="button" tabindex="0"` : ''}>${vis ? bits[j - 1] : '·'}${fl ? '<i>⚡</i>' : ''}</td>`;
      })
      .join('')}</tr>`;
    return h + '</tbody></table>';
  }
  function genHamming(st) {
    const { enc } = st;
    const steps = [];
    const data = st.rtl ? hamData(enc.bits).reverse() : hamData(enc.bits);
    steps.push({ html: board(`<div class="sum big">${data.join('')}</div>`), text: L().hs_r(enc.m, enc.r, enc.n) });
    steps.push({ html: board(hamTable(st, { cover: false, parDone: [], upto: 1 })), text: st.rtl ? L().hs_placeR : L().hs_place });
    const ones = (bits, dataOnly) => bits.map((b, i) => (b && !(dataOnly && isPow2(i + 1)) ? i + 1 : 0)).filter(Boolean).sort((a, b) => b - a);
    const xs = xorBox(ones(enc.bits, true), enc.r);
    steps.push({ html: board(xs.html), text: L().hs_xorS(xs.bin) });
    const done = [];
    enc.pars.forEach((pp) => {
      done.push(pp.p);
      const list = pp.cov.map((j) => `${j}(${enc.bits[j - 1]})`).join(', ');
      steps.push({ html: board(hamTable(st, { parDone: done.slice(), upto: 1, hlRow: pp.p, fresh: pp.p, showVals: true })), text: L().hs_par(pp.p, list, pp.val) });
    });
    steps.push({ html: board(hamTable(st, { cover: false }) + `<div class="sum big fresh">${st.word(enc.bits)}</div>`), text: L().hs_done });
    if (!st.flip) {
      steps[steps.length - 1].text += ' ' + L().hs_noErr;
      return steps;
    }
    steps.push({ html: board(hamTable(st, { cover: false, bits: st.recv, flip: st.flip, label: t('h_recv') })), text: L().hs_recv(st.flip) });
    st.chk.checks.forEach((c) => {
      const list = c.cov.map((j) => `${j}(${st.recv[j - 1]})`).join(', ');
      steps.push({ html: board(hamTable(st, { bits: st.recv, flip: st.flip, label: t('h_recv'), hlRow: c.p, showVals: true })), text: L().hs_chk(c.p, list, c.val) });
    });
    const synBits = st.chk.checks.map((c) => c.val).reverse().join('');
    steps.push({
      html: board(`<div class="sum big fresh">${t('h_syn')}: ${st.chk.checks.map((c) => `<span class="sb">${c.val}<sub>P${c.p}</sub></span>`).reverse().join('')} = ${st.chk.syn}</div>`),
      text: L().hs_syn(synBits, st.chk.syn),
    });
    const xr = xorBox(ones(st.recv, false), enc.r);
    steps.push({ html: board(hamTable(st, { cover: false, bits: st.recv, flip: st.flip, label: t('h_recv') }) + xr.html), text: L().hs_xorR(xr.bin, xr.x) });
    if (st.chk.syn && st.chk.syn <= enc.n)
      steps.push({
        html: board(hamTable(st, { cover: false, bits: st.fixed, label: '✓', hlCol: st.chk.syn, fresh: st.chk.syn }) + `<div class="sum big fresh">${t('h_dataOut')}: ${st.out.join('')}</div>`),
        text: L().hs_fix(st.chk.syn),
      });
    return steps;
  }
  // #endregion

  // #region Speicher
  const UNITS = [
    ['bit', 1 / 8, 'B × 8'],
    ['Byte', 1, 'B'],
    ['kB', 1e3, 'B ÷ 1000'],
    ['KiB', 1024, 'B ÷ 1024'],
    ['MB', 1e6, 'B ÷ 1000²'],
    ['MiB', 1024 ** 2, 'B ÷ 1024²'],
    ['GB', 1e9, 'B ÷ 1000³'],
    ['GiB', 1024 ** 3, 'B ÷ 1024³'],
    ['TB', 1e12, 'B ÷ 1000⁴'],
    ['TiB', 1024 ** 4, 'B ÷ 1024⁴'],
  ];
  const UF = Object.fromEntries(UNITS.map(([u, f]) => [u, f]));
  const factorText = (u) => ({ bit: '÷ 8', Byte: '× 1', kB: '× 1000', KiB: '× 1024', MB: '× 1000²', MiB: '× 1024²', GB: '× 1000³', GiB: '× 1024³', TB: '× 1000⁴', TiB: '× 1024⁴' })[u];
  const unitTable = (bytes, hl) =>
    `<div class="outs">${UNITS.map(
      ([u, f, form]) =>
        `<div class="out-row ${u === hl ? 'on' : ''}"><span class="ob">${u}</span><code class="ov">${nf(u === 'bit' ? bytes * 8 : bytes / f, 6)}</code><span class="oc">${form}</span><button class="btn sm" data-copyv="${u === 'bit' ? bytes * 8 : bytes / f}">${t('copy')}</button></div>`,
    ).join('')}</div>`;
  const posNum = (v) => {
    const x = Number(String(v).replace(',', '.').replace(/['\s]/g, ''));
    return Number.isFinite(x) && x >= 0 ? x : null;
  };
  function memState() {
    const c = S.mem;
    if (c.sub === 'units') {
      const v = posNum(c.value);
      if (v === null) return { error: t('e_num') };
      return { sub: 'units', v, unit: c.unit, bytes: v * UF[c.unit] };
    }
    if (c.sub === 'image') {
      let w = posNum(c.w);
      let h = posNum(c.h);
      let scan = null;
      if (c.scan === 'cm') {
        const cw = posNum(c.cmW);
        const ch = posNum(c.cmH);
        const dpi = posNum(c.dpi);
        if (!cw || !ch || !dpi) return { error: t('e_num') };
        w = Math.round((cw / 2.54) * dpi);
        h = Math.round((ch / 2.54) * dpi);
        scan = { cw, ch, dpi };
      }
      const d = posNum(c.depth);
      if (!w || !h || !d) return { error: t('e_num') };
      const px = w * h;
      const bits = px * d;
      return { sub: 'image', w, h, d, px, bits, bytes: bits / 8, scan };
    }
    const chars = Array.from(c.text);
    if (!chars.length) return { error: t('hf_needTwo') };
    const distinct = [...new Set(chars)];
    const b = Math.max(1, Math.ceil(Math.log2(distinct.length)));
    const cps = chars.map((ch) => ch.codePointAt(0));
    const utf8 = new TextEncoder().encode(c.text).length;
    const utf16 = c.text.length; // Code-Units
    return { sub: 'text', chars, distinct, b, min: chars.length * b, ascii: cps.every((x) => x < 128) ? chars.length * 7 : null, ext: cps.every((x) => x < 256) ? chars.length * 8 : null, utf8: utf8 * 8, utf16: utf16 * 16, utf32: chars.length * 32 };
  }
  /** Scan: Zentimeter → Zoll → Pixel (Rechner und Rechenweg) */
  const scanItems = (st) =>
    st.scan
      ? [
          [st.scan.cw, st.w],
          [st.scan.ch, st.h],
        ].map(([cm, px]) => ({ line: `${nf(cm, 3)} cm ÷ 2,54 × ${nf(st.scan.dpi)} dpi = ${nf(cm / 2.54, 3)} × ${nf(st.scan.dpi)} ≈ <b>${nf(px)} px</b>`, text: L().sc_s(nf(cm, 3), nf(cm / 2.54, 3), nf(px)) }))
      : [];
  function textCompare(st) {
    const row = (lab, bits, on) =>
      `<div class="out-row ${on ? 'on' : ''}"><span class="ob wide">${lab}</span><code class="ov">${bits === null ? `<span class="muted">${t('mem_na')}</span>` : `${nf(bits)} Bit = ${nf(bits / 8, 3)} Byte`}</code><span class="oc">${bits === null ? '' : st.chars.length ? nf(bits / st.chars.length, 2) + ' Bit/Z' : ''}</span><span></span></div>`;
    return `<div class="outs memcmp">${row(t('mem_minBits') + ` (${st.b} Bit)`, st.min, true)}${row(t('mem_ascii'), st.ascii)}${row(t('mem_ext'), st.ext)}${row(t('mem_utf8'), st.utf8)}${row(t('mem_utf16'), st.utf16)}${row(t('mem_utf32'), st.utf32)}</div>`;
  }
  function genMem(st) {
    const L_ = L();
    if (st.sub === 'units') {
      const items = [
        { line: `${nf(st.v, 6)} ${st.unit} = ${nf(st.v, 6)} ${factorText(st.unit)} = <b>${nf(st.bytes, 6)} Byte</b>`, text: L_.ms_unit(nf(st.v, 6), st.unit, nf(st.bytes, 6), `${nf(st.v, 6)} ${factorText(st.unit)}`) },
        { line: `${nf(st.bytes, 6)} Byte × 8 = <b>${nf(st.bytes * 8, 6)} Bit</b>`, text: L_.ms_bits(nf(st.bytes, 6), nf(st.bytes * 8, 6)) },
      ];
      const steps = lineSteps(t('mem_si'), items);
      steps.push({ html: board(unitTable(st.bytes, st.unit)), text: L_.ms_conv });
      return steps;
    }
    if (st.sub === 'image') {
      const steps = lineSteps(t('mem_colors', st.d, nf(2 ** Math.min(st.d, 64), 0)), [
        ...scanItems(st),
        { line: `${nf(st.w)} × ${nf(st.h)} = <b>${nf(st.px)}</b> ${t('mem_pixels')}`, text: L_.ms_imgPix(nf(st.w), nf(st.h), nf(st.px)) },
        { line: `${nf(st.px)} × ${st.d} Bit = <b>${nf(st.bits)} Bit</b>`, text: L_.ms_imgBits(nf(st.px), st.d, nf(st.bits)) },
        { line: `${nf(st.bits)} ÷ 8 = <b>${nf(st.bytes)} Byte</b>`, text: L_.ms_imgBytes(nf(st.bits), nf(st.bytes)) },
      ]);
      steps.push({ html: board(unitTable(st.bytes, st.bytes >= 1024 ** 2 ? 'MiB' : 'KiB')), text: L_.ms_imgUnits });
      return steps;
    }
    const chips = st.distinct.map((c) => `<span class="chip">${esc(charLabel(c))}</span>`).join('');
    const steps = [];
    steps.push({ html: board(`<div class="sum big">${esc(S.mem.text)}</div><div class="chips">${chips}</div>`), text: L_.ms_txtCount(st.chars.length, st.distinct.length) });
    const powers = Array.from({ length: st.b + 1 }, (_, i) => `<span class="pow ${i === st.b ? 'ok' : i === st.b - 1 ? 'no' : ''}">2${sup(i)} = ${2 ** i}</span>`).join('');
    steps.push({ html: board(`<div class="pows">${powers}</div>`), text: L_.ms_txtLog(st.distinct.length, st.b) });
    steps.push({ html: board(line(`${st.chars.length} × ${st.b} Bit = <b>${st.min} Bit</b> = ${nf(st.min / 8, 3)} Byte`, true)), text: L_.ms_txtTot(st.chars.length, st.b, st.min) });
    steps.push({ html: board(textCompare(st)), text: L_.ms_txtCmp });
    return steps;
  }
  // #endregion

  // #region Huffman
  function huffInput(raw) {
    const fm = raw.trim().match(/^((\S)\s*[:=]\s*\d+[\s,;]*)+$/u);
    if (fm) {
      const freqs = [];
      for (const m of raw.matchAll(/(\S)\s*[:=]\s*(\d+)/gu)) if (+m[2] > 0) freqs.push({ ch: m[1], f: +m[2] });
      return { freqs, text: null };
    }
    const chars = Array.from(raw);
    const map = new Map();
    chars.forEach((c) => map.set(c, (map.get(c) || 0) + 1));
    return { freqs: [...map.entries()].map(([ch, f]) => ({ ch, f })), text: raw };
  }
  function huffBuild(freqs) {
    let id = 0;
    const leaves = freqs.slice().sort((a, b) => (a.ch < b.ch ? -1 : 1)).map((x) => ({ ch: x.ch, w: x.f, id: id++, leaf: true }));
    let queue = leaves.slice();
    const sortQ = () => queue.sort((a, b) => a.w - b.w || a.id - b.id);
    sortQ();
    const initial = queue.slice();
    const merges = [];
    while (queue.length > 1) {
      const a = queue.shift();
      const b = queue.shift();
      const n = { w: a.w + b.w, id: id++, left: a, right: b };
      queue.push(n);
      sortQ();
      merges.push({ a, b, n, forest: queue.slice() });
    }
    const root = queue[0];
    const codes = {};
    (function walk(n, c) {
      if (n.leaf) codes[n.ch] = c || '0';
      else {
        walk(n.left, c + '0');
        walk(n.right, c + '1');
      }
    })(root, '');
    return { root, codes, merges, initial, leaves };
  }
  function huffDecode(root, bits) {
    if (/[^01]/.test(bits)) return null;
    if (root.leaf) return bits.length ? Array.from(bits, () => root.ch).join('') : '';
    let out = '';
    let n = root;
    for (const b of bits) {
      n = b === '0' ? n.left : n.right;
      if (n.leaf) {
        out += n.ch;
        n = root;
      }
    }
    return n === root ? out : null;
  }
  /** Baum als SVG: Blätter nebeneinander, innere Knoten mittig über ihren Kindern */
  function treeSvg(root, o = {}) {
    const nodes = [];
    let x = 0;
    (function rec(n, d) {
      if (n.leaf) n._x = x++;
      else {
        rec(n.left, d + 1);
        rec(n.right, d + 1);
        n._x = (n.left._x + n.right._x) / 2;
      }
      n._d = d;
      nodes.push(n);
    })(root, 0);
    const DX = 48;
    const DY = 64;
    const P = 26;
    const depth = Math.max(...nodes.map((n) => n._d));
    const W = Math.max(1, x) * DX + P;
    const H = depth * DY + P * 2 + 26;
    const X = (n) => P / 2 + n._x * DX + DX / 2;
    const Y = (n) => P + n._d * DY;
    const hl = o.hl || new Set();
    let s = '';
    nodes.forEach((n) => {
      if (n.leaf) return;
      [
        [n.left, '0'],
        [n.right, '1'],
      ].forEach(([c, lab]) => {
        const on = hl.has(c.id) && hl.has(n.id);
        s += `<line x1="${X(n)}" y1="${Y(n)}" x2="${X(c)}" y2="${Y(c)}" class="edge ${on ? 'on' : ''}"/>`;
        if (o.bits !== false) s += `<text x="${(X(n) + X(c)) / 2 + (lab === '0' ? -9 : 9)}" y="${(Y(n) + Y(c)) / 2}" class="elab ${on ? 'on' : ''}">${lab}</text>`;
      });
    });
    nodes.forEach((n) => {
      const cls = `${n.leaf ? 'leaf' : 'inner'} ${hl.has(n.id) ? 'on' : ''} ${o.fresh === n.id ? 'freshn' : ''} ${o.pick && o.pick.includes(n.id) ? 'pick' : ''}`;
      s += `<g class="node ${cls}"><circle cx="${X(n)}" cy="${Y(n)}" r="15"/><text x="${X(n)}" y="${Y(n) + 4}" class="w">${n.w}</text>`;
      if (n.leaf) s += `<text x="${X(n)}" y="${Y(n) + 34}" class="ch">${esc(charLabel(n.ch))}</text>`;
      s += '</g>';
    });
    return `<svg class="tree" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">${s}</svg>`;
  }
  const forestHtml = (forest, o = {}) => `<div class="forest">${forest.map((tr) => treeSvg(tr, o)).join('')}</div>`;
  function huffState() {
    const inp = huffInput(S.huff.text);
    if (!inp.freqs.length) return { error: t('hf_needTwo') };
    const h = huffBuild(inp.freqs);
    const N = inp.freqs.reduce((a, x) => a + x.f, 0);
    const total = inp.freqs.reduce((a, x) => a + x.f * h.codes[x.ch].length, 0);
    const fixedB = Math.max(1, Math.ceil(Math.log2(inp.freqs.length)));
    const encoded = inp.text !== null ? Array.from(inp.text).map((c) => h.codes[c]).join('') : null;
    const decIn = S.huff.bits.replace(/\s/g, '');
    const decoded = decIn ? huffDecode(h.root, decIn) : '';
    return { ...h, inp, N, total, fixedB, fixed: N * fixedB, ascii: N * 8, encoded, decIn, decoded };
  }
  function huffTable(st, hlCh) {
    const rows = st.inp.freqs
      .slice()
      .sort((a, b) => b.f - a.f || (a.ch < b.ch ? -1 : 1))
      .map((x) => `<tr class="${hlCh === x.ch ? 'hl' : ''}" data-ch="${esc(x.ch)}"><td class="mono">${esc(charLabel(x.ch))}</td><td>${x.f}</td><td class="mono code">${st.codes[x.ch]}</td><td>${st.codes[x.ch].length}</td><td>${x.f} × ${st.codes[x.ch].length} = ${x.f * st.codes[x.ch].length}</td></tr>`)
      .join('');
    return `<table class="htable"><thead><tr><th>${t('hf_char')}</th><th>${t('hf_freq')}</th><th>${t('hf_codeCol')}</th><th>${t('hf_len')}</th><th>${t('hf_bitsCol')}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="4">${t('hf_total')}</td><td><b>${st.total}</b></td></tr></tfoot></table>`;
  }
  const encodedHtml = (st, limit = 400) => {
    if (st.encoded === null) return '';
    const parts = Array.from(st.inp.text).slice(0, limit).map((c, i) => `<span class="enc ${i % 2 ? 'b' : 'a'}" title="${esc(charLabel(c))}"><small>${esc(charLabel(c))}</small>${st.codes[c]}</span>`);
    return `<div class="encs">${parts.join('')}${st.inp.text.length > limit ? '…' : ''}</div>`;
  };
  function pathIds(root, ch) {
    const ids = new Set();
    (function find(n) {
      if (n.leaf) return n.ch === ch ? (ids.add(n.id), true) : false;
      if (find(n.left) || find(n.right)) {
        ids.add(n.id);
        return true;
      }
      return false;
    })(root);
    return ids;
  }
  function genHuff(st) {
    const L_ = L();
    const steps = [];
    const freqRows = st.inp.freqs
      .slice()
      .sort((a, b) => b.f - a.f || (a.ch < b.ch ? -1 : 1))
      .map((x) => `<span class="chip">${esc(charLabel(x.ch))}: <b>${x.f}</b></span>`)
      .join('');
    steps.push({ html: board(`<div class="chips">${freqRows}</div>`), text: L_.hs_freq });
    steps.push({ html: board(forestHtml(st.initial, { bits: false })), text: L_.hs_forest + ' ' + t('hf_tie') });
    st.merges.forEach((m, i) => {
      // vorher: die zwei markieren, danach: neuer Knoten
      const before = i === 0 ? st.initial : st.merges[i - 1].forest;
      steps.push({ html: board(forestHtml(before, { bits: false, pick: [m.a.id, m.b.id] })), text: L_.hs_merge(m.a.w, m.b.w, m.n.w) });
      steps.push({ html: board(forestHtml(m.forest, { fresh: m.n.id })), text: L_.hs_merge(m.a.w, m.b.w, m.n.w) });
    });
    steps.push({ html: board(treeSvg(st.root)), text: L_.hs_tree });
    const first = st.inp.freqs.slice().sort((a, b) => b.f - a.f)[0];
    steps.push({ html: board(`<div class="huffgrid">${treeSvg(st.root, { hl: pathIds(st.root, first.ch) })}${huffTable(st, first.ch)}</div>`), text: L_.hs_codes });
    if (st.encoded !== null) {
      steps.push({ html: board(encodedHtml(st, 120) + `<div class="sum">${st.encoded.length} Bit</div>`), text: L_.hs_enc });
      steps.push({ html: board(line(`Huffman: <b>${st.total} Bit</b> · ${t('hf_fixed', st.fixedB)}: ${st.fixed} Bit · ASCII: ${st.ascii} Bit`, true) + line(`KF = ${st.total} ÷ ${st.ascii} = <b>${nf((st.total / st.ascii) * 100, 1)} %</b> · KR = ${st.ascii} ÷ ${st.total} = <b>${nf(st.ascii / st.total, 2)}</b>`)), text: L_.hs_cmp(st.total, st.fixed, st.ascii) });
    }
    steps.push({ html: board(treeSvg(st.root)), text: L_.hs_dec });
    return steps;
  }
  // #endregion

  // #region Kompression + Audio
  function compState() {
    const c = S.comp;
    if (c.sub === 'rate') {
      const o = posNum(c.orig);
      const k = posNum(c.comp);
      if (!o || !k) return { error: t('e_num') };
      const ob = o * UF[c.origUnit];
      const kb = k * UF[c.compUnit];
      return { sub: 'rate', o, k, ob, kb, rate: kb / ob, factor: ob / kb };
    }
    if (c.sub === 'audio') {
      const sr = posNum(c.sr);
      const bd = posNum(c.bd);
      const ch = posNum(c.ch);
      const sec = posNum(c.sec);
      const br = posNum(c.br);
      if (!sr || !bd || !ch || !sec) return { error: t('e_num') };
      const bits = sr * bd * ch * sec;
      const mp3 = br ? (br * 1000 * sec) / 8 : null;
      return { sub: 'audio', sr, bd, ch, sec, br, bits, bytes: bits / 8, kbps: (sr * bd * ch) / 1000, mp3, factor: mp3 ? bits / 8 / mp3 : null };
    }
    return { sub: 'basics' };
  }
  /** Rechenzeilen für Rate/Faktor und Audio – genutzt von Rechner und Rechenweg */
  function compItems(st) {
    const L_ = L();
    const c = S.comp;
    const items = [];
    if (st.sub === 'rate') {
      if (c.origUnit !== c.compUnit) items.push({ line: `${nf(st.o, 6)} ${c.origUnit} = ${nf(st.ob, 3)} Byte · ${nf(st.k, 6)} ${c.compUnit} = ${nf(st.kb, 3)} Byte`, text: L_.cs_same });
      const O = c.origUnit === c.compUnit ? `${nf(st.o, 6)} ${c.origUnit}` : `${nf(st.ob, 3)} B`;
      const K = c.origUnit === c.compUnit ? `${nf(st.k, 6)} ${c.compUnit}` : `${nf(st.kb, 3)} B`;
      items.push({ line: `${t('c_rateLbl')} = ${K} ÷ ${O} = <b>${nf(st.rate, 4)} = ${nf(st.rate * 100, 2)} %</b>`, text: L_.cs_rate(K, O, `${nf(st.rate, 4)} = ${nf(st.rate * 100, 2)} %`) });
      items.push({ line: `${t('c_saving')} = 1 − ${nf(st.rate, 4)} = <b>${nf((1 - st.rate) * 100, 2)} %</b>`, text: L_.cs_save(nf(st.rate, 4), `${nf((1 - st.rate) * 100, 2)} %`) });
      items.push({ line: `${t('c_factorLbl')} = ${O} ÷ ${K} = <b>${nf(st.factor, 3)} : 1</b>`, text: L_.cs_factor(O, K, nf(st.factor, 3)) });
    } else if (st.sub === 'audio') {
      items.push({ line: `${nf(st.sr)} × ${st.bd} × ${st.ch} × ${nf(st.sec)} = <b>${nf(st.bits)} Bit</b>`, text: L_.cs_aBits(nf(st.sr), st.bd, st.ch, nf(st.sec), nf(st.bits)) });
      items.push({ line: `${nf(st.bits)} ÷ 8 = <b>${nf(st.bytes)} Byte</b> = ${nf(st.bytes / 1e6, 2)} MB = ${nf(st.bytes / 1024 ** 2, 2)} MiB`, text: L_.cs_aBytes(nf(st.bits), nf(st.bytes)) });
      items.push({ line: `${nf(st.sr)} × ${st.bd} × ${st.ch} = <b>${nf(st.kbps, 1)} kbit/s</b>`, text: L_.cs_aRate(nf(st.kbps, 1)) });
      if (st.mp3) {
        items.push({ line: `${nf(st.br)} × 1000 × ${nf(st.sec)} ÷ 8 = <b>${nf(st.mp3)} Byte</b> = ${nf(st.mp3 / 1e6, 2)} MB`, text: L_.cs_mp3(nf(st.br), nf(st.sec), nf(st.mp3)) });
        items.push({ line: `${nf(st.bytes)} ÷ ${nf(st.mp3)} = <b>${nf(st.factor, 2)} : 1</b>`, text: L_.cs_aFactor(nf(st.factor, 2)) });
      }
    }
    return items;
  }
  function genComp(st) {
    const L_ = L();
    if (st.sub === 'rate') return lineSteps(t('c_def'), compItems(st));
    if (st.sub === 'audio') return lineSteps(L_.basics[0][1], compItems(st));
    return L_.basics.map(([h, txt]) => ({ html: board(`<div class="sum big">${h}</div>`), text: txt }));
  }
  // #endregion

  // #region Erweiterungen (Spickzettel Modul 114): Übertragung, Platz, Textdatei/Hex, 1-Bit-Bild, RLE, Codes, CRC
  Object.assign(STRINGS.de, {
    m_codes: 'Codes & CRC',
    mem_transfer: 'Übertragung',
    mem_fit: 'Wie viele passen?',
    mem_file: 'Textdatei & Hex',
    mem_bitmap: '1-Bit-Bild',
    c_rle: 'Lauflänge (RLE)',
    co_dist: 'Hamming-Abstand',
    co_crc: 'CRC',
    // Übertragung
    tr_amt: 'Datenmenge',
    tr_rate: 'Übertragungsrate',
    tr_time: 'Dauer',
    tr_intro: '<b>Übertragungsdauer:</b> Achtung, Übertragungsraten werden fast immer in <b>Bit</b> pro Sekunde angegeben (Mb/s, kleines b), Dateigrössen in <b>Byte</b> (MB, grosses B). 1 Byte = 8 Bit.',
    tr_s1: 'Rate von Bit/s in Byte/s umrechnen: ÷ 8.',
    tr_s2: 'Datenmenge in dieselbe Einheit bringen (SI: 1 GB = 1000 MB).',
    tr_s3: 'Zeit = Datenmenge ÷ Rate.',
    tr_s4: 'Sekunden in Minuten (÷ 60) und Rest-Sekunden aufteilen.',
    // Platz
    fi_disk: 'Speicherplatz',
    fi_file: 'Grösse einer Datei',
    fi_count: 'Anzahl Dateien',
    fi_intro: '<b>Wie viele Dateien passen?</b> Beide Grössen in dieselbe Einheit bringen und teilen. Richtwerte: Word-Datei ≈ 100 kB, MP3-Song ≈ 3 MB, Film ≈ 10 GB.',
    fi_s1: 'Beide Grössen in Byte umrechnen.',
    fi_s2: 'Speicherplatz ÷ Dateigrösse = Anzahl (abrunden – eine halbe Datei passt nicht).',
    fi_s3: (g) => `Zum Vergleich: Windows rechnet binär (IEC) und zeigt dieselbe Disk als ${g} an – darum scheint sie „kleiner“.`,
    // Textdatei
    fl_src: 'Quelle',
    fl_text: 'Text eintippen',
    fl_open: 'Datei öffnen',
    fl_enc: 'Speichern als',
    fl_ansi: 'ANSI (Windows-1252)',
    fl_u8: 'UTF-8',
    fl_u8b: 'UTF-8 mit BOM',
    fl_u16: 'UTF-16 LE (Unicode)',
    fl_eol: 'Zeilenumbruch',
    fl_crlf: 'CR LF (Windows)',
    fl_lf: 'LF (Mac/Linux)',
    fl_size: 'Dateigrösse',
    fl_chars: (n, k) => `${n} Zeichen + ${k} ${k === 1 ? 'Zeilenumbruch' : 'Zeilenumbrüche'}`,
    fl_bad: (n) => `⚠ ${n} Zeichen gibt es in ANSI nicht – sie werden als „?“ (3F) gespeichert.`,
    fl_pick: 'Datei wählen oder hierher ziehen',
    fl_noFile: 'Noch keine Datei gewählt. Jede Datei ist nur eine Folge von Bytes – der Hex-Editor zeigt die ersten davon.',
    fl_kind: 'Erkannt am Dateikopf',
    fl_unknown: 'unbekannt (kein bekannter Dateikopf)',
    fl_first: (n, all) => `Erste ${n} von ${all} Byte`,
    fl_legend: 'Farbig: BOM (Kennung am Anfang) · CR LF (Zeilenumbruch) · Zeichen mit mehreren Bytes',
    fl_intro: '<b>Jede Datei ist nur eine Bitfolge.</b> Wie viele Bytes ein Text braucht, hängt von der Codierung ab. Ein Hex-Editor zeigt jedes Byte als zweistellige Hex-Zahl.',
    fl_s_count: 'Zuerst zählen: alle Zeichen inklusive Leerzeichen und Satzzeichen, dazu die Zeilenumbrüche.',
    fl_s_ansi: (crlf) => `<b>ANSI:</b> 1 Byte pro Zeichen (auch ä, ö, ü). Ein Zeilenumbruch ${crlf ? 'besteht unter Windows aus 2 Steuerzeichen: 0D (Carriage Return) + 0A (Line Feed) – ein Relikt der Schreibmaschine' : 'ist nur 0A (Line Feed)'}.`,
    fl_s_u16: '<b>UTF-16 LE:</b> 2 Byte pro Zeichen (Emojis 4), auch für jedes Steuerzeichen. Windows schreibt zusätzlich die 2 Byte <b>FF FE</b> an den Anfang (BOM).',
    fl_s_u8: (bom) => `<b>UTF-8:</b> ASCII-Zeichen 1 Byte, Umlaute 2, € 3, Emojis 4 Byte.${bom ? ' Mit BOM kommen 3 Byte EF BB BF dazu.' : ''}`,
    fl_s_hex: 'So sieht die Datei im Hex-Editor aus – links die Bytes in Hex, rechts als Text.',
    // 1-Bit-Bild
    bm_size: 'Grösse',
    bm_hint: 'Klicke Pixel an: weiss = 0, schwarz = 1. Je 4 Pixel ergeben eine Hex-Ziffer.',
    bm_clear: 'Leeren',
    bm_inv: 'Umkehren',
    bm_hex: 'Hex pro Zeile',
    bm_bits: 'Speicher',
    bm_intro: '<b>Schwarzweiss-Bild (1 Bit pro Pixel):</b> Jedes Pixel ist entweder weiss (0) oder schwarz (1). Zeile für Zeile werden je 4 Pixel zu einer Hex-Ziffer zusammengefasst.',
    bm_row: (i, bits, hex) => `Zeile ${i}: ${bits} → in 4er-Gruppen → <b>${hex}</b>.`,
    bm_tot: (w, h, b) => `Speicher: ${w} × ${h} Pixel × 1 Bit = <b>${b} Bit</b> = ${b / 8} Byte.`,
    bm_types: [
      ['Schwarzweiss', 1, '0 weiss, 1 schwarz'],
      ['Graustufen', 4, '16 Grautöne'],
      ['GIF', 8, 'Farbpalette'],
      ['Real Color', 15, 'je 5 Bit R/G/B'],
      ['True Color (BMP)', 24, 'je 8 Bit = 3 Byte/Pixel'],
    ],
    bm_type: 'Bildtyp',
    bm_depth: 'Tiefe',
    bm_colors: 'Farben',
    bm_build: 'Aufbau',
    // Scan
    sc_mode: 'Angabe',
    sc_px: 'Pixel',
    sc_cm: 'Scan (cm + dpi)',
    sc_w: 'Breite (cm)',
    sc_h: 'Höhe (cm)',
    sc_dpi: 'Auflösung (dpi)',
    sc_s: (cm, inch, px) => `Zentimeter in Zoll (1 Zoll = 2,54 cm): ${cm} ÷ 2,54 = ${inch} Zoll, mal dpi = <b>${px} Pixel</b>.`,
    // RLE
    rl_in: 'Text',
    rl_out: 'Codiert',
    rl_runs: (n) => `${n} Läufe`,
    rl_intro: '<b>Lauflängencodierung (RLE):</b> Gleiche Zeichen hintereinander werden durch <b>Anzahl + Zeichen</b> ersetzt: AAAAABB → 5A2B. Verlustfrei, aber nur bei langen Wiederholungen effizient.',
    rl_run: (n, c, code) => `${n} × „${c}“ hintereinander → <b>${code}</b>.`,
    rl_cmp: (o, e) => `Original ${o} Zeichen, codiert ${e} Zeichen (je 8 Bit).`,
    rl_worse: '⚠ Hier wird es länger – zu wenige Wiederholungen. RLE lohnt sich nur bei langen Läufen (z. B. einfarbige Flächen in Bildern).',
    // Codes
    co_words: 'Gültige Codewörter (mit Leerzeichen trennen)',
    co_bad: 'Bitte mindestens 2 Codewörter aus 0 und 1, alle gleich lang (höchstens 16 Bit, 256 Wörter).',
    co_n: 'Länge n',
    co_k: 'Gültige Codewörter k',
    co_all: 'Kombinationen 2ⁿ',
    co_R: 'Redundanz R',
    co_d: 'Hamming-Abstand d',
    co_det: 'Sicher erkennbar',
    co_cor: 'Korrigierbar',
    co_bits: (n) => `${n} Bitfehler`,
    co_pair: (a, b) => `kleinster Abstand z. B. zwischen ${a} und ${b}`,
    co_intro: '<b>Redundanz:</b> Nicht alle möglichen Bitmuster sind gültige Codewörter. Die ungenutzten Kombinationen machen den Code sicherer: Ein Fehler führt oft auf ein ungültiges Wort und fällt auf.',
    co_s_n: (n, all) => `Jedes Wort hat n = ${n} Bit → 2${sup(n)} = <b>${all}</b> mögliche Kombinationen.`,
    co_s_R: 'Redundanz R = ungenutzte Kombinationen ÷ alle Kombinationen = (2ⁿ − k) ÷ 2ⁿ.',
    co_s_pair: (a, b, d) => `Hamming-Abstand zweier Wörter = Anzahl Stellen, die sich unterscheiden (XOR, Einsen zählen): ${a} und ${b} → <b>${d}</b>.`,
    co_s_d: (d) => `Der <b>Hamming-Abstand des Codes</b> ist der kleinste Abstand aller Paare: d = <b>${d}</b>.`,
    co_s_det: (d, e, c) => `Bis d − 1 = <b>${e}</b> Bitfehler werden sicher erkannt, bis ⌊(d − 1) ÷ 2⌋ = <b>${c}</b> lassen sich korrigieren (nächstes gültiges Wort).`,
    // CRC
    cr_dir: 'Rolle',
    cr_send: 'Sender',
    cr_recv: 'Empfänger',
    cr_m: 'Nachricht m (Bits)',
    cr_g: 'Generator-Polynom g (Bits, beginnt mit 1)',
    cr_r: 'Empfangene Bitfolge',
    cr_bad: 'Nur 0 und 1. g muss mit 1 beginnen und kürzer als die Nachricht sein (höchstens 64 Bit).',
    cr_rest: 'Rest (Prüfziffer)',
    cr_send2: 'Gesendet m″',
    cr_ok: '✓ Rest 0 → keine Fehler erkannt. Die letzten n − 1 Bit entfernen ergibt die Nachricht.',
    cr_err: '✗ Rest ≠ 0 → Übertragungsfehler erkannt.',
    cr_intro: '<b>CRC (Cyclic Redundancy Check):</b> Binäre Polynomdivision ohne Übertrag – statt Minus rechnet man XOR (0⊕0 = 0, 1⊕1 = 0, 1⊕0 = 1). Der Rest der Division ist die Prüfziffer. Verwendet z. B. bei Ethernet, ZIP und PNG (CRC-32).',
    cr_s_pad: (n) => `n − 1 = ${n - 1} Nullen an die Nachricht anhängen → m′.`,
    cr_s_recv: 'Der Empfänger teilt die ganze empfangene Bitfolge durch g.',
    cr_s_xor: (i) => `g unter die erste 1 schreiben (Stelle ${i + 1}) und XOR rechnen. Führende Nullen überspringen.`,
    cr_s_rest: (r) => `Keine 1 mehr, unter die g passt → der Rest ist <b>${r}</b>.`,
    cr_s_app: (m) => `Den Rest an die Nachricht anhängen: m″ = <b>${m}</b>. Das wird gesendet.`,
    // Hamming
    h_dir: 'Plätze nummerieren',
    h_ltr: '1 → n (links → rechts)',
    h_rtl: 'n … 1 (rechts → links, wie im Unterricht)',
    h_over: 'Overhead (Prüfbits ÷ alle)',
    hs_placeR: 'Plätze <b>von rechts nach links</b> nummerieren. Plätze mit Zweierpotenzen (8, 4, 2, 1) = Prüfbits, Rest = Daten. Die Datenbits werden von links nach rechts in die höchsten freien Plätze geschrieben.',
    hs_xorS: (b) => `<b>Schneller (Platznummern-XOR):</b> Die Platznummern aller Datenbits mit 1 binär untereinander schreiben und spaltenweise XOR rechnen (ungerade Anzahl Einsen → 1). Ergebnis <b>${b}</b> = direkt die Prüfbits (von der grössten Zweierpotenz bis 1).`,
    hs_xorR: (b, s) => `<b>Empfänger, schnell:</b> XOR der Platznummern aller Plätze mit 1 (Daten und Prüfbits). Ergebnis ${b} = <b>${s}</b>${s ? ' → Nummer des falschen Platzes' : ' → fehlerfrei'}.`,
    // Kompressionskennzahlen am Huffman
    hf_kf: 'KF (Huffman ÷ ASCII)',
    hf_kr: 'KR (ASCII ÷ Huffman)',
  });
  Object.assign(STRINGS.en, {
    m_codes: 'Codes & CRC',
    mem_transfer: 'Transfer',
    mem_fit: 'How many fit?',
    mem_file: 'Text file & hex',
    mem_bitmap: '1-bit image',
    c_rle: 'Run length (RLE)',
    co_dist: 'Hamming distance',
    co_crc: 'CRC',
    tr_amt: 'Amount of data',
    tr_rate: 'Transfer rate',
    tr_time: 'Duration',
    tr_intro: '<b>Transfer time:</b> careful – transfer rates are almost always given in <b>bits</b> per second (Mb/s, small b), file sizes in <b>bytes</b> (MB, capital B). 1 byte = 8 bits.',
    tr_s1: 'Convert the rate from bit/s to byte/s: ÷ 8.',
    tr_s2: 'Bring the amount into the same unit (SI: 1 GB = 1000 MB).',
    tr_s3: 'Time = amount ÷ rate.',
    tr_s4: 'Split seconds into minutes (÷ 60) and remaining seconds.',
    fi_disk: 'Storage space',
    fi_file: 'Size of one file',
    fi_count: 'Number of files',
    fi_intro: '<b>How many files fit?</b> Bring both sizes into the same unit and divide. Typical values: Word file ≈ 100 kB, MP3 song ≈ 3 MB, film ≈ 10 GB.',
    fi_s1: 'Convert both sizes into bytes.',
    fi_s2: 'Space ÷ file size = count (round down – half a file does not fit).',
    fi_s3: (g) => `For comparison: Windows counts in binary (IEC) and shows the same disk as ${g} – that is why it looks “smaller”.`,
    fl_src: 'Source',
    fl_text: 'Type text',
    fl_open: 'Open file',
    fl_enc: 'Save as',
    fl_ansi: 'ANSI (Windows-1252)',
    fl_u8: 'UTF-8',
    fl_u8b: 'UTF-8 with BOM',
    fl_u16: 'UTF-16 LE (Unicode)',
    fl_eol: 'Line break',
    fl_crlf: 'CR LF (Windows)',
    fl_lf: 'LF (Mac/Linux)',
    fl_size: 'File size',
    fl_chars: (n, k) => `${n} characters + ${k} line ${k === 1 ? 'break' : 'breaks'}`,
    fl_bad: (n) => `⚠ ${n} characters do not exist in ANSI – they are stored as “?” (3F).`,
    fl_pick: 'Choose a file or drop it here',
    fl_noFile: 'No file chosen yet. Every file is just a sequence of bytes – the hex editor shows the first ones.',
    fl_kind: 'Detected from the header',
    fl_unknown: 'unknown (no known file header)',
    fl_first: (n, all) => `First ${n} of ${all} bytes`,
    fl_legend: 'Coloured: BOM (marker at the start) · CR LF (line break) · characters with several bytes',
    fl_intro: '<b>Every file is just a sequence of bits.</b> How many bytes a text needs depends on the encoding. A hex editor shows each byte as a two-digit hex number.',
    fl_s_count: 'First count: all characters including spaces and punctuation, plus the line breaks.',
    fl_s_ansi: (crlf) => `<b>ANSI:</b> 1 byte per character (ä, ö, ü too). A line break ${crlf ? 'on Windows consists of 2 control characters: 0D (carriage return) + 0A (line feed) – a typewriter relic' : 'is just 0A (line feed)'}.`,
    fl_s_u16: '<b>UTF-16 LE:</b> 2 bytes per character (emoji 4), control characters too. Windows also writes the 2 bytes <b>FF FE</b> at the start (BOM).',
    fl_s_u8: (bom) => `<b>UTF-8:</b> ASCII characters 1 byte, umlauts 2, € 3, emoji 4 bytes.${bom ? ' With BOM add 3 bytes EF BB BF.' : ''}`,
    fl_s_hex: 'This is how the file looks in a hex editor – bytes in hex on the left, as text on the right.',
    bm_size: 'Size',
    bm_hint: 'Click pixels: white = 0, black = 1. Every 4 pixels make one hex digit.',
    bm_clear: 'Clear',
    bm_inv: 'Invert',
    bm_hex: 'Hex per row',
    bm_bits: 'Storage',
    bm_intro: '<b>Black-and-white image (1 bit per pixel):</b> each pixel is either white (0) or black (1). Row by row, every 4 pixels are combined into one hex digit.',
    bm_row: (i, bits, hex) => `Row ${i}: ${bits} → in groups of 4 → <b>${hex}</b>.`,
    bm_tot: (w, h, b) => `Storage: ${w} × ${h} pixels × 1 bit = <b>${b} bits</b> = ${b / 8} bytes.`,
    bm_types: [
      ['Black & white', 1, '0 white, 1 black'],
      ['Greyscale', 4, '16 greys'],
      ['GIF', 8, 'colour palette'],
      ['Real colour', 15, '5 bits each R/G/B'],
      ['True colour (BMP)', 24, '8 bits each = 3 bytes/pixel'],
    ],
    bm_type: 'Image type',
    bm_depth: 'Depth',
    bm_colors: 'Colours',
    bm_build: 'Structure',
    sc_mode: 'Given as',
    sc_px: 'Pixels',
    sc_cm: 'Scan (cm + dpi)',
    sc_w: 'Width (cm)',
    sc_h: 'Height (cm)',
    sc_dpi: 'Resolution (dpi)',
    sc_s: (cm, inch, px) => `Centimetres to inches (1 inch = 2.54 cm): ${cm} ÷ 2.54 = ${inch} in, times dpi = <b>${px} pixels</b>.`,
    rl_in: 'Text',
    rl_out: 'Encoded',
    rl_runs: (n) => `${n} runs`,
    rl_intro: '<b>Run-length encoding (RLE):</b> identical characters in a row are replaced by <b>count + character</b>: AAAAABB → 5A2B. Lossless, but only efficient with long repetitions.',
    rl_run: (n, c, code) => `${n} × “${c}” in a row → <b>${code}</b>.`,
    rl_cmp: (o, e) => `Original ${o} characters, encoded ${e} characters (8 bits each).`,
    rl_worse: '⚠ This gets longer – too few repetitions. RLE only pays off with long runs (e.g. single-colour areas in images).',
    co_words: 'Valid code words (separate with spaces)',
    co_bad: 'Please enter at least 2 code words of 0 and 1, all the same length (max. 16 bits, 256 words).',
    co_n: 'Length n',
    co_k: 'Valid code words k',
    co_all: 'Combinations 2ⁿ',
    co_R: 'Redundancy R',
    co_d: 'Hamming distance d',
    co_det: 'Reliably detected',
    co_cor: 'Correctable',
    co_bits: (n) => `${n} bit errors`,
    co_pair: (a, b) => `smallest distance e.g. between ${a} and ${b}`,
    co_intro: '<b>Redundancy:</b> not every possible bit pattern is a valid code word. The unused combinations make the code safer: an error often leads to an invalid word and is noticed.',
    co_s_n: (n, all) => `Each word has n = ${n} bits → 2${sup(n)} = <b>${all}</b> possible combinations.`,
    co_s_R: 'Redundancy R = unused combinations ÷ all combinations = (2ⁿ − k) ÷ 2ⁿ.',
    co_s_pair: (a, b, d) => `Hamming distance of two words = number of positions that differ (XOR, count the ones): ${a} and ${b} → <b>${d}</b>.`,
    co_s_d: (d) => `The <b>Hamming distance of the code</b> is the smallest distance of all pairs: d = <b>${d}</b>.`,
    co_s_det: (d, e, c) => `Up to d − 1 = <b>${e}</b> bit errors are reliably detected, up to ⌊(d − 1) ÷ 2⌋ = <b>${c}</b> can be corrected (nearest valid word).`,
    cr_dir: 'Role',
    cr_send: 'Sender',
    cr_recv: 'Receiver',
    cr_m: 'Message m (bits)',
    cr_g: 'Generator polynomial g (bits, starts with 1)',
    cr_r: 'Received bits',
    cr_bad: 'Only 0 and 1. g must start with 1 and be shorter than the message (max. 64 bits).',
    cr_rest: 'Remainder (check value)',
    cr_send2: 'Sent m″',
    cr_ok: '✓ Remainder 0 → no error detected. Removing the last n − 1 bits gives the message.',
    cr_err: '✗ Remainder ≠ 0 → transmission error detected.',
    cr_intro: '<b>CRC (cyclic redundancy check):</b> binary polynomial division without carry – instead of minus you use XOR (0⊕0 = 0, 1⊕1 = 0, 1⊕0 = 1). The remainder is the check value. Used e.g. in Ethernet, ZIP and PNG (CRC-32).',
    cr_s_pad: (n) => `Append n − 1 = ${n - 1} zeros to the message → m′.`,
    cr_s_recv: 'The receiver divides the whole received bit string by g.',
    cr_s_xor: (i) => `Write g under the first 1 (position ${i + 1}) and XOR. Skip leading zeros.`,
    cr_s_rest: (r) => `No 1 left that g fits under → the remainder is <b>${r}</b>.`,
    cr_s_app: (m) => `Append the remainder to the message: m″ = <b>${m}</b>. This is sent.`,
    h_dir: 'Number positions',
    h_ltr: '1 → n (left → right)',
    h_rtl: 'n … 1 (right → left, as in class)',
    h_over: 'Overhead (check bits ÷ all)',
    hs_placeR: 'Number the positions <b>from right to left</b>. Powers of two (8, 4, 2, 1) = check bits, the rest = data. The data bits are written left to right into the highest free positions.',
    hs_xorS: (b) => `<b>Faster (position XOR):</b> write the position numbers of all data bits that are 1 in binary below each other and XOR column by column (odd number of ones → 1). Result <b>${b}</b> = the check bits directly (from the highest power of two down to 1).`,
    hs_xorR: (b, s) => `<b>Receiver, fast:</b> XOR the position numbers of all positions holding a 1 (data and check bits). Result ${b} = <b>${s}</b>${s ? ' → number of the wrong position' : ' → no error'}.`,
    hf_kf: 'KF (Huffman ÷ ASCII)',
    hf_kr: 'KR (ASCII ÷ Huffman)',
  });

  const de = () => TV.lang === 'de';
  const sp = (o) => esc(JSON.stringify(o));
  const segK = (k, opts, cur) => `<span class="seg small">${opts.map(([v, l]) => `<button type="button" data-set="${sp({ [k]: v })}" aria-selected="${String(cur) === String(v)}">${l}</button>`).join('')}</span>`;
  const fieldK = (k, label, val, cls = 'grow', area = false) =>
    `<label class="field ${cls}"><span>${label}</span>${area ? `<textarea data-k="${k}" rows="3" spellcheck="false">${esc(val)}</textarea>` : `<input type="text" data-k="${k}" value="${esc(val)}" spellcheck="false" autocomplete="off">`}</label>`;
  const unitK = (k, cur, list = UNITS.map(([u]) => u)) => `<select data-k="${k}">${list.map((u) => `<option ${u === cur ? 'selected' : ''}>${u}</option>`).join('')}</select>`;
  const exK = (list) => `<div class="row ex">${list.map(([l, o]) => `<button type="button" class="btn sm" data-set="${sp(o)}">${esc(l)}</button>`).join('')}</div>`;
  const orowX = (lab, val, note = '', copy = null, on = false) =>
    `<div class="out-row ${on ? 'on' : ''}"><span class="ob wide">${lab}</span><code class="ov">${val}</code><span class="oc">${note}</span>${copy === null ? '<span></span>' : `<button class="btn sm" data-copyv="${esc(copy)}">${t('copy')}</button>`}</div>`;
  const hex2 = (b) => b.toString(16).toUpperCase().padStart(2, '0');
  const RATES = [
    ['bit/s', 1 / 8],
    ['kbit/s', 1e3 / 8],
    ['Mbit/s', 1e6 / 8],
    ['Gbit/s', 1e9 / 8],
    ['B/s', 1],
    ['kB/s', 1e3],
    ['MB/s', 1e6],
    ['GB/s', 1e9],
  ];
  const RF = Object.fromEntries(RATES);
  const hms = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s - h * 3600 - m * 60;
    return `${h ? h + ' h ' : ''}${h || m ? m + ' min ' : ''}${nf(r, 1)} s`;
  };
  /** Bytes in die „passende“ SI-Einheit */
  const siUnit = (b) => (b >= 1e9 ? ['GB', 1e9] : b >= 1e6 ? ['MB', 1e6] : b >= 1e3 ? ['kB', 1e3] : ['Byte', 1]);

  // Windows-1252: 0x80–0x9F weichen von Latin-1 ab
  const CP1252 = { '€': 0x80, '‚': 0x82, ƒ: 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, ˆ: 0x88, '‰': 0x89, Š: 0x8a, '‹': 0x8b, Œ: 0x8c, Ž: 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, š: 0x9a, '›': 0x9b, œ: 0x9c, ž: 0x9e, Ÿ: 0x9f };
  /** Text → Bytes in der gewählten Codierung; marks: Index → Klasse fürs Hex-Bild */
  function encodeText(text, enc, crlf) {
    const s = text.replace(/\r\n?|\n/g, crlf ? '\r\n' : '\n');
    const out = [];
    const marks = {};
    let bad = 0;
    const mark = (from, cls) => {
      for (let i = from; i < out.length; i++) marks[i] = cls;
    };
    if (enc === 'u8b') out.push(0xef, 0xbb, 0xbf), mark(0, 'bom');
    if (enc === 'u16') out.push(0xff, 0xfe), mark(0, 'bom');
    for (const ch of s) {
      const at = out.length;
      const cp = ch.codePointAt(0);
      if (enc === 'ansi') {
        const b = cp < 0x80 || (cp >= 0xa0 && cp <= 0xff) ? cp : CP1252[ch];
        if (b === undefined) out.push(0x3f), bad++, mark(at, 'bad');
        else out.push(b);
      } else if (enc === 'u16') {
        for (let i = 0; i < ch.length; i++) {
          const u = ch.charCodeAt(i);
          out.push(u & 0xff, u >> 8);
        }
        if (ch.length > 1) mark(at, 'multi');
      } else {
        out.push(...new TextEncoder().encode(ch));
        if (out.length - at > 1) mark(at, 'multi');
      }
      if (ch === '\r' || ch === '\n') mark(at, 'eol');
    }
    return { bytes: Uint8Array.from(out), marks, bad, s };
  }
  /** Hex-Editor-Ansicht: Offset · 16 Bytes · Text */
  function hexDump(bytes, marks = {}, max = 512) {
    const n = Math.min(bytes.length, max);
    let h = '<div class="hexdump" role="table">';
    for (let o = 0; o < n; o += 16) {
      let hx = '';
      let tx = '';
      for (let i = o; i < o + 16; i++) {
        if (i >= n) {
          hx += '<span class="hb0">  </span>';
          continue;
        }
        const b = bytes[i];
        const c = marks[i] ? ` class="${marks[i]}"` : '';
        hx += `<span${c}>${hex2(b)}</span>`;
        tx += `<span${c}>${b >= 32 && b < 127 ? esc(String.fromCharCode(b)) : b === 13 ? '␍' : b === 10 ? '␊' : '·'}</span>`;
      }
      h += `<div class="hrow"><span class="ho">${o.toString(16).toUpperCase().padStart(6, '0')}</span><span class="hx">${hx}</span><span class="ht">${tx}</span></div>`;
    }
    return h + '</div>';
  }
  /** Dateityp am Dateikopf („Magic Bytes“) erkennen, bei WAV/BMP/PNG auch Eckdaten */
  function sniff(b) {
    const at = (o, ...v) => v.every((x, i) => b[o + i] === x);
    const str = (o, s) => [...s].every((c, i) => b[o + i] === c.charCodeAt(0));
    const u16 = (o) => b[o] | (b[o + 1] << 8);
    const u32 = (o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
    const be32 = (o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
    if (str(0, 'RIFF') && str(8, 'WAVE')) return ['WAV (Audio, RIFF…WAVE)', `${u16(22)} ${de() ? 'Kanäle' : 'channels'} · ${nf(u32(24))} Hz · ${u16(34)} Bit`];
    if (str(0, 'RIFF') && str(8, 'WEBP')) return ['WebP', ''];
    if (str(0, 'RIFF') && str(8, 'AVI ')) return ['AVI', ''];
    if (at(0, 0x89, 0x50, 0x4e, 0x47)) return ['PNG', `${be32(16)} × ${be32(20)} px · ${b[24]} Bit/${de() ? 'Kanal' : 'channel'}`];
    if (at(0, 0xff, 0xd8, 0xff)) return ['JPEG', str(6, 'Exif') ? (de() ? 'enthält EXIF-Metadaten (Kamera, Datum, evtl. GPS)' : 'contains EXIF metadata (camera, date, maybe GPS)') : ''];
    if (str(0, 'GIF8')) return ['GIF', `${u16(6)} × ${u16(8)} px`];
    if (str(0, 'BM')) return ['BMP (Bitmap)', `${u32(18)} × ${u32(22)} px · ${u16(28)} Bit/Pixel`];
    if (str(0, '%PDF')) return ['PDF', ''];
    if (at(0, 0x50, 0x4b, 0x03, 0x04)) return ['ZIP (auch .docx, .xlsx, .pptx)', ''];
    if (at(0, 0x37, 0x7a, 0xbc, 0xaf)) return ['7z', ''];
    if (at(0, 0x1f, 0x8b)) return ['GZIP', ''];
    if (str(0, 'ID3') || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return ['MP3', ''];
    if (str(4, 'ftyp')) return ['MP4 / MOV', ''];
    if (str(0, 'OggS')) return ['OGG', ''];
    if (str(0, 'fLaC')) return ['FLAC', ''];
    if (str(0, 'MZ')) return [de() ? 'Programm (Windows .exe/.dll)' : 'Program (Windows .exe/.dll)', ''];
    if (at(0, 0x7f, 0x45, 0x4c, 0x46)) return ['ELF (Linux-Programm)', ''];
    if (at(0, 0xef, 0xbb, 0xbf)) return [de() ? 'Text, UTF-8 mit BOM' : 'Text, UTF-8 with BOM', ''];
    if (at(0, 0xff, 0xfe)) return [de() ? 'Text, UTF-16 LE (BOM FF FE)' : 'Text, UTF-16 LE (BOM FF FE)', ''];
    if (at(0, 0xfe, 0xff)) return [de() ? 'Text, UTF-16 BE' : 'Text, UTF-16 BE', ''];
    if (str(0, '<svg') || str(0, '<?xml')) return ['SVG / XML', ''];
    if (/^\s*<(!doctype|html)/i.test(String.fromCharCode(...b.slice(0, 20)))) return ['HTML', ''];
    return null;
  }
  let fileBuf = null;
  let fileInfo = null;
  async function loadFile(f) {
    if (!f) return;
    fileBuf = new Uint8Array(await f.slice(0, 4096).arrayBuffer());
    fileInfo = { name: f.name, size: f.size };
    render();
  }

  // 1-Bit-Bilder
  const BMP = {
    smiley: ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100'],
    heart: ['00000000', '01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'],
    arrow: ['00011000', '00111100', '01111110', '11111111', '00011000', '00011000', '00011000', '00011000'],
  };
  const bmpRows = (c) =>
    String(c.bmp)
      .split(/\n/)
      .map((r) => r.replace(/[^01]/g, ''))
      .filter(Boolean);
  // CRC: Division ohne Übertrag
  function crcDiv(bits, g) {
    const reg = bits.split('').map(Number);
    const gg = g.split('').map(Number);
    const steps = [];
    for (let i = 0; i + gg.length <= reg.length; i++) {
      if (!reg[i]) continue;
      for (let j = 0; j < gg.length; j++) reg[i + j] ^= gg[j];
      steps.push({ i, after: reg.join('') });
    }
    return { steps, rest: reg.slice(reg.length - gg.length + 1).join('') };
  }
  function crcBoard(st, upto = Infinity) {
    const n = st.g.length;
    const W = st.div.length;
    const cell = (ch, cls = '') => `<span class="${cls}">${ch}</span>`;
    let h = `<div class="crcwrap"><div class="crc"><div>${st.div
      .split('')
      .map((ch, i) => cell(ch, i >= W - (n - 1) && st.dir === 'send' ? 'pad' : ''))
      .join('')}<em>${st.dir === 'send' ? 'm′' : 'r'}</em></div>`;
    st.cdiv.steps.forEach((s, k) => {
      if (k >= upto) return;
      const last = k === Math.min(upto, st.cdiv.steps.length) - 1;
      h += `<div>${' '
        .repeat(s.i)
        .split('')
        .map(() => cell(' '))
        .join('')}${st.g
        .split('')
        .map((ch) => cell(ch, 'g ' + (last ? 'fresh' : '')))
        .join('')}<em>⊕ g</em></div>`;
      h += `<div class="ln">${s.after
        .split('')
        .map((ch, i) => cell(ch, i <= s.i ? 'done' : i >= W - (n - 1) && k === st.cdiv.steps.length - 1 ? 'rest' : ''))
        .join('')}</div>`;
    });
    return h + '</div></div>';
  }

  const X = {
    'mem:transfer': {
      inputs: (c) =>
        `<div class="inrow">${fieldK('amt', t('tr_amt'), c.amt, '')}<label class="field"><span>&nbsp;</span>${unitK('amtU', c.amtU)}</label>${fieldK('rate', t('tr_rate'), c.rate, '')}<label class="field"><span>&nbsp;</span>${unitK('rateU', c.rateU, RATES.map(([u]) => u))}</label></div>` +
        exK([
          ['5 GB · 100 Mbit/s', { amt: '5', amtU: 'GB', rate: '100', rateU: 'Mbit/s' }],
          ['3 MB · 16 Mbit/s', { amt: '3', amtU: 'MB', rate: '16', rateU: 'Mbit/s' }],
          ['10 GB · 1 Gbit/s', { amt: '10', amtU: 'GB', rate: '1', rateU: 'Gbit/s' }],
        ]),
      state(c) {
        const a = posNum(c.amt);
        const r = posNum(c.rate);
        if (!a || !r) return { error: t('e_num') };
        const bytes = a * UF[c.amtU];
        const bps = r * RF[c.rateU];
        return { a, r, bytes, bps, sec: bytes / bps, au: c.amtU, ru: c.rateU };
      },
      items(st) {
        const [U, f] = siUnit(Math.max(st.bytes, st.bps));
        const items = [];
        const bitRate = /bit/.test(st.ru);
        items.push({ line: bitRate ? `${nf(st.r, 6)} ${st.ru} ÷ 8 = <b>${nf(st.bps / f, 6)} ${U}/s</b>` : `${nf(st.r, 6)} ${st.ru} = <b>${nf(st.bps / f, 6)} ${U}/s</b>`, text: L().tr_s1 });
        items.push({ line: `${nf(st.a, 6)} ${st.au} = <b>${nf(st.bytes / f, 6)} ${U}</b>`, text: L().tr_s2 + (/i/.test(st.au) ? ' (KiB/MiB/GiB: × 1024)' : '') });
        items.push({ line: `t = ${nf(st.bytes / f, 6)} ${U} ÷ ${nf(st.bps / f, 6)} ${U}/s = <b>${nf(st.sec, 3)} s</b>`, text: L().tr_s3 });
        items.push({ line: `${nf(st.sec, 3)} s = <b>${hms(st.sec)}</b>`, text: L().tr_s4 });
        return items;
      },
      quick(st) {
        return boxT(`${t('tr_time')}: ${hms(st.sec)}`, X['mem:transfer'].items(st).map((i) => line(i.line)).join('') + `<div class="outs">${orowX(t('tr_time'), hms(st.sec), `${nf(st.sec, 3)} s`, String(st.sec), true)}</div>`);
      },
      steps: (st) => lineSteps(L().tr_intro, X['mem:transfer'].items(st)),
      task: (st) => `${nf(st.a, 6)} ${st.au} @ ${nf(st.r, 6)} ${st.ru}`,
    },
    'mem:fit': {
      inputs: (c) =>
        `<div class="inrow">${fieldK('disk', t('fi_disk'), c.disk, '')}<label class="field"><span>&nbsp;</span>${unitK('diskU', c.diskU)}</label>${fieldK('fsz', t('fi_file'), c.fsz, '')}<label class="field"><span>&nbsp;</span>${unitK('fszU', c.fszU)}</label></div>` +
        exK([
          ['Word 100 kB', { fsz: '100', fszU: 'kB' }],
          ['MP3 3 MB', { fsz: '3', fszU: 'MB' }],
          [de() ? 'Film 10 GB' : 'Film 10 GB', { fsz: '10', fszU: 'GB' }],
          ['500 GB', { disk: '500', diskU: 'GB' }],
        ]),
      state(c) {
        const d = posNum(c.disk);
        const f = posNum(c.fsz);
        if (!d || !f) return { error: t('e_num') };
        const db = d * UF[c.diskU];
        const fb = f * UF[c.fszU];
        return { d, f, db, fb, n: Math.floor(db / fb + 1e-9), du: c.diskU, fu: c.fszU };
      },
      items: (st) => [
        { line: `${nf(st.d, 6)} ${st.du} = ${nf(st.db)} B · ${nf(st.f, 6)} ${st.fu} = ${nf(st.fb)} B`, text: L().fi_s1 },
        { line: `${nf(st.db)} ÷ ${nf(st.fb)} = ${nf(st.db / st.fb, 2)} → <b>${nf(st.n, 0)}</b>`, text: L().fi_s2 },
        { line: `${nf(st.db)} B ÷ 1024³ = <b>${nf(st.db / 1024 ** 3, 2)} GiB</b>`, text: L().fi_s3(`${nf(st.db / 1024 ** 3, 2)} GiB`) },
      ],
      quick: (st) => boxT(`${t('fi_count')}: ${nf(st.n, 0)}`, X['mem:fit'].items(st).map((i) => line(i.line)).join('') + `<div class="outs">${orowX(t('fi_count'), nf(st.n, 0), '', String(st.n), true)}</div>`),
      steps: (st) => lineSteps(L().fi_intro, X['mem:fit'].items(st)),
      task: (st) => `${nf(st.d, 6)} ${st.du} ÷ ${nf(st.f, 6)} ${st.fu}`,
    },
    'mem:file': {
      inputs(c) {
        const top = `<div class="inrow">${segK('src', [['text', t('fl_text')], ['file', t('fl_open')]], c.src)}</div>`;
        if (c.src === 'file') return top + `<label class="drop"><input type="file" id="fileIn"><span>📂 ${t('fl_pick')}</span>${fileInfo ? `<b>${esc(fileInfo.name)}</b>` : ''}</label>`;
        return (
          top +
          `<div class="inrow">${fieldK('ftext', t('mem_textIn'), c.ftext, 'grow', true)}</div><div class="inrow"><div class="field-base"><span class="lbl">${t('fl_enc')}</span>${segK('enc', [['ansi', t('fl_ansi')], ['u8', t('fl_u8')], ['u8b', t('fl_u8b')], ['u16', t('fl_u16')]], c.enc)}</div><div class="field-base"><span class="lbl">${t('fl_eol')}</span>${segK('eol', [['crlf', t('fl_crlf')], ['lf', t('fl_lf')]], c.eol)}</div></div>` +
          exK([
            ['rot↵blau↵grün', { ftext: 'rot\nblau\ngrün' }],
            ['Weiterbildung ist clever!', { ftext: 'Weiterbildung ist clever!' }],
            ['A B C D', { ftext: 'A B C D' }],
            ['Grüezi €5 👋', { ftext: 'Grüezi €5 👋' }],
          ])
        );
      },
      state(c) {
        if (c.src === 'file') return { file: true };
        const e = encodeText(String(c.ftext), c.enc, c.eol === 'crlf');
        const lines = String(c.ftext).split(/\r\n?|\n/);
        const k = lines.length - 1;
        const n = Array.from(lines.join('')).length;
        const units = lines.join('').length;
        return { file: false, ...e, n, k, units, enc: c.enc, crlf: c.eol === 'crlf' };
      },
      formula(st) {
        const eol = st.crlf ? 2 : 1;
        if (st.enc === 'ansi') return `${st.n} × 1 B${st.k ? ` + ${st.k} × ${eol} B` : ''} = <b>${st.bytes.length} B</b>`;
        if (st.enc === 'u16') return `2 B (FF FE) + ${st.units}${st.k ? ` + ${st.k} × ${eol}` : ''} × 2 B = <b>${st.bytes.length} B</b>`.replace(`${st.units} + `, `(${st.units} + `).replace(` × ${eol} × 2`, ` × ${eol}) × 2`);
        return `${st.enc === 'u8b' ? '3 B (BOM) + ' : ''}${st.bytes.length - (st.enc === 'u8b' ? 3 : 0) - st.k * eol} B${st.k ? ` + ${st.k} × ${eol} B` : ''} = <b>${st.bytes.length} B</b>`;
      },
      quick(st) {
        if (st.file) {
          if (!fileBuf) return `<div class="box"><p class="hint">${t('fl_noFile')}</p></div>`;
          const k = sniff(fileBuf);
          return boxT(
            `${esc(fileInfo.name)} · ${nf(fileInfo.size)} Byte`,
            `<div class="outs">${orowX(t('fl_kind'), k ? esc(k[0]) : t('fl_unknown'), k ? esc(k[1]) : '', null, true)}${orowX(t('fl_size'), `${nf(fileInfo.size)} B`, `${nf(fileInfo.size / 1e3, 2)} kB · ${nf(fileInfo.size / 1024, 2)} KiB`)}</div><p class="hint">${t('fl_first', Math.min(512, fileBuf.length), nf(fileInfo.size))}</p>${hexDump(fileBuf)}`,
          );
        }
        const hex = [...st.bytes].map(hex2).join(' ');
        return boxT(
          `${t('fl_size')}: ${st.bytes.length} Byte`,
          `${line(t('fl_chars', st.n, st.k))}${line(X['mem:file'].formula(st))}${st.bad ? `<p class="msg bad">${t('fl_bad', st.bad)}</p>` : ''}${hexDump(st.bytes, st.marks)}<p class="hint">${t('fl_legend')}</p><div class="outs">${orowX(t('fl_size'), `${st.bytes.length} Byte`, `${st.bytes.length * 8} Bit`, hex, true)}</div>`,
        );
      },
      steps(st) {
        if (st.file) return [{ html: board(st.file && fileBuf ? hexDump(fileBuf, {}, 128) : ''), text: t('fl_noFile') }];
        const enc = { ansi: L().fl_s_ansi(st.crlf), u16: L().fl_s_u16, u8: L().fl_s_u8(false), u8b: L().fl_s_u8(true) }[st.enc];
        return [
          { html: board(`<div class="sum big">${esc(String(S.mem.ftext)).replace(/\n/g, '<span class="eolm">↵</span>')}</div>`), text: L().fl_intro },
          { html: board(line(t('fl_chars', st.n, st.k), true)), text: L().fl_s_count },
          { html: board(line(t('fl_chars', st.n, st.k)) + line(X['mem:file'].formula(st), true)), text: enc },
          { html: board(hexDump(st.bytes, st.marks)), text: L().fl_s_hex + ' ' + t('fl_legend') + '.' },
        ];
      },
      task: (st) => (st.file ? (fileInfo ? esc(fileInfo.name) : '–') : `„${esc(String(S.mem.ftext).replace(/\n/g, '↵').slice(0, 30))}“ · ${{ ansi: 'ANSI', u8: 'UTF-8', u8b: 'UTF-8 BOM', u16: 'UTF-16 LE' }[st.enc]}`),
    },
    'mem:bitmap': {
      inputs: (c) =>
        `<div class="inrow"><label class="field grow"><span>${t('bm_hint')}</span><textarea data-k="bmp" rows="4" spellcheck="false">${esc(c.bmp)}</textarea></label></div>` +
        exK([
          ['🙂', { bmp: BMP.smiley.join('\n') }],
          ['♥', { bmp: BMP.heart.join('\n') }],
          ['↑', { bmp: BMP.arrow.join('\n') }],
          ['4 × 2', { bmp: '1011\n0001' }],
          [`${t('bm_clear')} 8×8`, { bmp: Array(8).fill('00000000').join('\n') }],
          [`${t('bm_clear')} 16×8`, { bmp: Array(8).fill('0000000000000000').join('\n') }],
        ]),
      state(c) {
        const rows = bmpRows(c);
        if (!rows.length || rows.length > 32 || rows.some((r) => r.length !== rows[0].length) || rows[0].length > 32) return { error: t('p_bad') };
        const w = rows[0].length;
        const pad = (4 - (w % 4)) % 4;
        const hexRows = rows.map((r) => (r + '0'.repeat(pad)).match(/.{4}/g).map((q) => parseInt(q, 2).toString(16).toUpperCase()));
        return { rows, w, h: rows.length, pad, hexRows };
      },
      grid: (st, upto = Infinity, hl = -1, click = false) =>
        `<div class="bmgrid" style="--w:${st.w}">${st.rows
          .map(
            (r, i) =>
              `<div class="bmrow ${i === hl ? 'hl' : ''}">${r
                .split('')
                .map((p, j) => `<span class="px ${p === '1' ? 'on' : ''} ${j % 4 === 3 && j < st.w - 1 ? 'nib' : ''}" ${click ? `data-px="${i},${j}" role="button" tabindex="0" aria-label="${i + 1}/${j + 1}: ${p}"` : ''}></span>`)
                .join('')}<code class="bmhex">${i < upto ? st.hexRows[i].join('') : ''}</code></div>`,
          )
          .join('')}</div>`,
      quick(st) {
        const tb = `<table class="htable"><thead><tr><th>${t('bm_type')}</th><th>${t('bm_depth')}</th><th>${t('bm_colors')}</th><th>${t('bm_build')}</th></tr></thead><tbody>${L()
          .bm_types.map(([n, d, b]) => `<tr><td>${n}</td><td>${d} Bit</td><td>${nf(2 ** d, 0)}</td><td>${b}</td></tr>`)
          .join('')}</tbody></table>`;
        const bits = st.w * st.h;
        return (
          boxT(
            `${st.w} × ${st.h} px · ${bits} Bit = ${nf(bits / 8, 3)} Byte`,
            `<div class="pwrap">${X['mem:bitmap'].grid(st, Infinity, -1, true)}</div><div class="row"><button class="btn sm" data-bm="inv">${t('bm_inv')}</button></div><div class="outs">${orowX(t('bm_hex'), st.hexRows.map((r) => r.join('')).join(' '), st.pad ? `+${st.pad} × 0` : '', st.hexRows.map((r) => r.join('')).join(' '), true)}${orowX(t('bm_bits'), `${st.w} × ${st.h} × 1 Bit = ${bits} Bit`, `${nf(bits / 8, 3)} Byte`)}</div>`,
          ) + `<div class="box">${tb}</div>`
        );
      },
      steps(st) {
        const s = [{ html: board(X['mem:bitmap'].grid(st, 0)), text: L().bm_intro }];
        st.rows.forEach((r, i) => s.push({ html: board(X['mem:bitmap'].grid(st, i + 1, i)), text: L().bm_row(i + 1, (r + '0'.repeat(st.pad)).match(/.{4}/g).join(' '), st.hexRows[i].join('')) }));
        s.push({ html: board(X['mem:bitmap'].grid(st) + line(`${st.w} × ${st.h} × 1 Bit = <b>${st.w * st.h} Bit</b>`, true)), text: L().bm_tot(st.w, st.h, st.w * st.h) });
        return s;
      },
      task: (st) => `${st.w} × ${st.h} px · 1 Bit`,
    },
    'comp:rle': {
      inputs: (c) => `<div class="inrow">${fieldK('rtext', t('rl_in'), c.rtext)}</div>` + exK([['AAAAABB', { rtext: 'AAAAABB' }], ['AAAAABBBCCCCCCDA', { rtext: 'AAAAABBBCCCCCCDA' }], ['WWWWWWWWWWWWBWWWWWWWWWWWWBBB', { rtext: 'WWWWWWWWWWWWBWWWWWWWWWWWWBBB' }], ['ABCDEF', { rtext: 'ABCDEF' }]]),
      state(c) {
        const ch = Array.from(String(c.rtext));
        if (!ch.length) return { error: t('hf_needTwo') };
        const runs = [];
        for (const x of ch) runs.length && runs[runs.length - 1].c === x ? runs[runs.length - 1].n++ : runs.push({ c: x, n: 1 });
        const out = runs.map((r) => r.n + r.c).join('');
        const o = ch.length;
        const e = Array.from(out).length;
        return { runs, out, o, e, kf: e / o, kr: o / e };
      },
      chips: (st, upto = Infinity) => `<div class="runs">${st.runs.map((r, i) => `<span class="run ${i === upto - 1 ? 'fresh' : ''} ${i >= upto ? 'dim' : ''}"><b>${esc(charLabel(r.c)).repeat(Math.min(r.n, 12))}${r.n > 12 ? '…' : ''}</b><i>${i < upto ? esc(r.n + charLabel(r.c)) : ''}</i></span>`).join('')}</div>`,
      quick(st) {
        return boxT(
          `${t('rl_out')}: ${esc(st.out.slice(0, 60))}${st.out.length > 60 ? '…' : ''}`,
          `${X['comp:rle'].chips(st)}<div class="outs">${orowX(t('rl_out'), esc(st.out), t('rl_runs', st.runs.length), st.out, true)}${orowX(t('c_rateLbl'), `${st.e} ÷ ${st.o} = ${nf(st.kf * 100, 1)} %`)}${orowX(t('c_factorLbl'), `${st.o} ÷ ${st.e} = ${nf(st.kr, 2)}`)}</div>${st.e >= st.o ? `<p class="msg bad">${t('rl_worse')}</p>` : ''}`,
        );
      },
      steps(st) {
        const s = [{ html: board(X['comp:rle'].chips(st, 0)), text: L().rl_intro }];
        const R = st.runs.slice(0, 24);
        R.forEach((r, i) => s.push({ html: board(X['comp:rle'].chips(st, i + 1) + line(st.runs.slice(0, i + 1).map((x) => x.n + x.c).join(''), true)), text: L().rl_run(r.n, esc(charLabel(r.c)), esc(r.n + r.c)) }));
        s.push({ html: board(line(`KF = ${st.e} ÷ ${st.o} = <b>${nf(st.kf * 100, 1)} %</b> · KR = ${st.o} ÷ ${st.e} = <b>${nf(st.kr, 2)}</b>`, true)), text: L().rl_cmp(st.o, st.e) + ' ' + (st.e >= st.o ? L().rl_worse : '') });
        return s;
      },
      task: (st) => esc(String(S.comp.rtext).slice(0, 40)),
    },
    'codes:dist': {
      inputs: (c) =>
        `<div class="inrow">${fieldK('words', t('co_words'), c.words)}</div>` +
        exK([
          ['1-aus-10', { words: Array.from({ length: 10 }, (_, i) => '0'.repeat(9 - i) + '1' + '0'.repeat(i)).join(' ') }],
          ['2-aus-5', { words: ['11000', '10100', '10010', '10001', '01100', '01010', '01001', '00110', '00101', '00011'].join(' ') }],
          [de() ? 'Parität (3 + 1)' : 'Parity (3 + 1)', { words: '0000 0011 0101 0110 1001 1010 1100 1111' }],
          [de() ? 'Wiederholung 000/111' : 'Repetition 000/111', { words: '000 111' }],
          ['Hamming (7,4)', { words: Array.from({ length: 16 }, (_, d) => hamEncode(d.toString(2).padStart(4, '0').split('').map(Number)).bits.join('')).join(' ') }],
        ]),
      state(c) {
        const w = [...new Set(String(c.words).split(/[\s,;]+/).filter(Boolean))];
        if (w.length < 2 || w.length > 256 || w.some((x) => /[^01]/.test(x) || x.length !== w[0].length) || w[0].length > 16) return { error: t('co_bad') };
        const n = w[0].length;
        const dist = (a, b) => [...a].filter((ch, i) => ch !== b[i]).length;
        let d = Infinity;
        let pair = null;
        for (let i = 0; i < w.length; i++)
          for (let j = i + 1; j < w.length; j++) {
            const x = dist(w[i], w[j]);
            if (x < d) (d = x), (pair = [w[i], w[j]]);
          }
        const all = 2 ** n;
        return { w, n, k: w.length, all, R: (all - w.length) / all, d, pair, dist };
      },
      matrix(st) {
        if (st.k > 12) return '';
        return `<div class="pwrap"><table class="htable dmat"><thead><tr><th></th>${st.w.map((x) => `<th class="mono">${x}</th>`).join('')}</tr></thead><tbody>${st.w
          .map((a) => `<tr><th class="mono">${a}</th>${st.w.map((b) => (a === b ? '<td>–</td>' : `<td class="${st.dist(a, b) === st.d ? 'min' : ''}">${st.dist(a, b)}</td>`)).join('')}</tr>`)
          .join('')}</tbody></table></div>`;
      },
      quick(st) {
        const e = st.d - 1;
        const c = Math.floor((st.d - 1) / 2);
        return boxT(
          `n = ${st.n} · k = ${st.k} · d = ${st.d} · R = ${nf(st.R * 100, 1)} %`,
          `${X['codes:dist'].matrix(st)}<div class="outs">${orowX(t('co_all'), `2${sup(st.n)} = ${nf(st.all, 0)}`)}${orowX(t('co_k'), `${st.k} ${de() ? 'gültig' : 'valid'} / ${nf(st.all - st.k, 0)} ${de() ? 'ungültig' : 'invalid'}`)}${orowX(t('co_R'), `(${nf(st.all, 0)} − ${st.k}) ÷ ${nf(st.all, 0)} = ${nf(st.R * 100, 2)} %`, '', String(st.R), true)}${orowX(t('co_d'), String(st.d), t('co_pair', st.pair[0], st.pair[1]), null, true)}${orowX(t('co_det'), t('co_bits', e))}${orowX(t('co_cor'), t('co_bits', c))}</div>`,
        );
      },
      steps(st) {
        const [a, b] = st.pair;
        const x = [...a].map((ch, i) => (ch === b[i] ? '0' : '1')).join('');
        return lineSteps(L().co_intro, [
          { line: `n = ${st.n} → 2${sup(st.n)} = <b>${nf(st.all, 0)}</b>`, text: L().co_s_n(st.n, nf(st.all, 0)) },
          { line: `R = (${nf(st.all, 0)} − ${st.k}) ÷ ${nf(st.all, 0)} = <b>${nf(st.R * 100, 2)} %</b>`, text: L().co_s_R },
          { line: `${a} ⊕ ${b} = ${x} → <b>${st.d}</b>`, text: L().co_s_pair(a, b, st.d) },
          { line: `d = min = <b>${st.d}</b>`, text: L().co_s_d(st.d) },
          { line: `${t('co_det')}: <b>${st.d - 1}</b> · ${t('co_cor')}: <b>${Math.floor((st.d - 1) / 2)}</b>`, text: L().co_s_det(st.d, st.d - 1, Math.floor((st.d - 1) / 2)) },
        ]);
      },
      task: (st) => `${st.k} × ${st.n} Bit`,
    },
    'codes:crc': {
      inputs: (c) =>
        `<div class="inrow">${segK('crcDir', [['send', t('cr_send')], ['recv', t('cr_recv')]], c.crcDir)}</div><div class="inrow">${c.crcDir === 'send' ? fieldK('crcM', t('cr_m'), c.crcM) : fieldK('crcR', t('cr_r'), c.crcR)}${fieldK('crcG', t('cr_g'), c.crcG, '')}</div>` +
        exK([
          ['m = 1001010 · g = 1101', { crcM: '1001010', crcG: '1101', crcR: '1001010101' }],
          ['m = 1101011011 · g = 10011', { crcM: '1101011011', crcG: '10011', crcR: '11010110111110' }],
          [de() ? 'Empfang mit Fehler' : 'Received with error', { crcDir: 'recv', crcR: '1001110101', crcG: '1101' }],
        ]),
      state(c) {
        const g = String(c.crcG).replace(/\s/g, '');
        const m = String(c.crcDir === 'send' ? c.crcM : c.crcR).replace(/\s/g, '');
        if (!/^1[01]*$/.test(g) || g.length < 2 || /[^01]/.test(m) || !m || m.length > 64 || g.length > m.length + (c.crcDir === 'send' ? 1 : 0)) return { error: t('cr_bad') };
        const div = c.crcDir === 'send' ? m + '0'.repeat(g.length - 1) : m;
        const cdiv = crcDiv(div, g);
        return { dir: c.crcDir, m, g, div, cdiv, rest: cdiv.rest, sent: c.crcDir === 'send' ? m + cdiv.rest : m, ok: !/1/.test(cdiv.rest) };
      },
      quick(st) {
        return boxT(
          st.dir === 'send' ? `${t('cr_rest')}: ${st.rest} · m″ = ${st.sent}` : `${t('cr_rest')}: ${st.rest}`,
          `${crcBoard(st)}<div class="outs">${orowX(t('cr_rest'), st.rest, `n − 1 = ${st.g.length - 1} Bit`, st.rest, true)}${st.dir === 'send' ? orowX(t('cr_send2'), `${st.m}<span class="crest">${st.rest}</span>`, '', st.sent) : ''}</div>${st.dir === 'recv' ? `<p class="msg ${st.ok ? 'ok' : 'bad'}">${st.ok ? t('cr_ok') : t('cr_err')}</p>` : ''}`,
        );
      },
      steps(st) {
        const s = [{ html: board(`<div class="sum big">${st.m} ÷ ${st.g}</div>`), text: L().cr_intro }];
        s.push({ html: board(crcBoard(st, 0)), text: st.dir === 'send' ? L().cr_s_pad(st.g.length) : L().cr_s_recv });
        st.cdiv.steps.forEach((x, k) => s.push({ html: board(crcBoard(st, k + 1)), text: L().cr_s_xor(x.i) }));
        s.push({ html: board(crcBoard(st) + line(`${t('cr_rest')}: <b>${st.rest}</b>`, true)), text: L().cr_s_rest(st.rest) + (st.dir === 'recv' ? ' ' + (st.ok ? t('cr_ok') : t('cr_err')) : '') });
        if (st.dir === 'send') s.push({ html: board(line(`m″ = ${st.m}<span class="crest">${st.rest}</span>`, true)), text: L().cr_s_app(st.sent) });
        return s;
      },
      task: (st) => `${st.m} ÷ ${st.g}`,
    },
  };
  const ext = () => X[S.mode + ':' + (S[S.mode] && S[S.mode].sub)];
  /** Hamming: Platznummern-XOR als Tabelle */
  function xorBox(positions, r) {
    const rows = positions.map((p) => `<div><span>${p}</span><code>${p.toString(2).padStart(r, '0')}</code></div>`).join('');
    const x = positions.reduce((a, p) => a ^ p, 0);
    return { html: `<div class="xorbox">${rows}<div class="xr"><span>XOR</span><code>${x.toString(2).padStart(r, '0')}</code><b>= ${x}</b></div></div>`, x, bin: x.toString(2).padStart(r, '0') };
  }
  // #endregion

  // #region Zustand
  const STORE = 'tv-data';
  const S = {
    view: 'quick',
    mode: 'parity',
    parity: { rows: '1011001\n0110100\n1110001\n0001111', type: 'even', flips: [] },
    hamming: { data: '10011001', flip: 6, rtl: true },
    mem: { sub: 'text', value: '5', unit: 'MiB', w: '4000', h: '3000', depth: '24', text: 'Honolulu', scan: 'px', cmW: '27', cmH: '20', dpi: '300', amt: '5', amtU: 'GB', rate: '100', rateU: 'Mbit/s', disk: '500', diskU: 'GB', fsz: '100', fszU: 'kB', src: 'text', ftext: 'rot\nblau\ngrün', enc: 'ansi', eol: 'crlf', bmp: BMP.smiley.join('\n') },
    huff: { text: 'ABRACADABRA', bits: '' },
    comp: { sub: 'rate', orig: '712', origUnit: 'kB', comp: '195', compUnit: 'kB', sr: '44100', bd: '16', ch: '2', sec: '1020', br: '128', rtext: 'AAAAABB' },
    codes: { sub: 'dist', words: '11000 10100 10010 10001 01100 01010 01001 00110 00101 00011', crcDir: 'send', crcM: '1001010', crcG: '1101', crcR: '1001010101' },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved) for (const k of Object.keys(S)) if (saved[k] !== undefined) S[k] = typeof S[k] === 'object' ? Object.assign(S[k], saved[k]) : saved[k];
  } catch (e) {}
  const hashMode = location.hash.slice(1);
  if (['parity', 'hamming', 'mem', 'huff', 'comp', 'codes'].includes(hashMode)) S.mode = hashMode;
  const save = () => {
    try {
      localStorage.setItem(STORE, JSON.stringify(S));
    } catch (e) {}
  };
  // #endregion

  // #region Eingaben
  const field = (id, label, val, cls = 'grow', type = 'text') => `<label class="field ${cls}"><span>${label}</span><input type="${type}" id="${id}" value="${esc(val)}" spellcheck="false" autocomplete="off"></label>`;
  const seg = (id, key, opts, cur) => `<span class="seg small" id="${id}">${opts.map(([v, l]) => `<button type="button" data-${key}="${v}" aria-selected="${String(cur) === String(v)}">${l}</button>`).join('')}</span>`;
  const unitSel = (id, cur) => `<select id="${id}">${UNITS.map(([u]) => `<option ${u === cur ? 'selected' : ''}>${u}</option>`).join('')}</select>`;
  function renderInputs() {
    const el = $('#inputs');
    const m = S.mode;
    if (m === 'parity') {
      el.innerHTML = `<div class="inrow"><label class="field grow"><span>${t('p_rows')}</span><textarea id="pRows" rows="4" spellcheck="false">${esc(S.parity.rows)}</textarea></label></div>
        <div class="inrow"><div class="field-base"><span class="lbl">${t('p_type')}</span>${seg('pType', 'ptype', [['even', t('even')], ['odd', t('odd')]], S.parity.type)}</div>
        <div class="row ex"><button class="btn sm" data-pex="1">7 Bit · 1 Zeile</button><button class="btn sm" data-pex="4">ASCII „Hi!?“ · 4 Zeilen</button></div></div><div class="msg bad" id="err"></div>`;
    } else if (m === 'hamming') {
      el.innerHTML = `<div class="inrow">${field('hData', t('h_data'), S.hamming.data)}<div class="field-base"><span class="lbl">${t('h_dir')}</span>${segK('rtl', [[true, t('h_rtl')], [false, t('h_ltr')]], !!S.hamming.rtl)}</div></div><div class="inrow"><div class="row ex"><button class="btn sm" data-set="${sp({ data: '10011001', flip: 6, rtl: true })}">${de() ? 'Unterricht: 10011001, Fehler auf 6' : 'Class: 10011001, error at 6'}</button><button class="btn sm" data-hex="1011">1011 → (7,4)</button><button class="btn sm" data-hex="11010110">8 Bit</button><button class="btn sm" data-hex="10110011101">11 Bit → (15,11)</button></div></div><div class="msg bad" id="err"></div>`;
    } else if (m === 'mem') {
      const c = S.mem;
      let body = '';
      if (X['mem:' + c.sub]) body = X['mem:' + c.sub].inputs(c);
      else if (c.sub === 'units') body = `<div class="inrow">${field('mValue', t('mem_value'), c.value)}<label class="field"><span>${t('mem_unit')}</span>${unitSel('mUnit', c.unit)}</label></div><p class="hint">${t('mem_si')}</p>`;
      else if (c.sub === 'image')
        body = `<div class="inrow">${segK('scan', [['px', t('sc_px')], ['cm', t('sc_cm')]], c.scan)}</div><div class="inrow">${c.scan === 'cm' ? fieldK('cmW', t('sc_w'), c.cmW, '') + fieldK('cmH', t('sc_h'), c.cmH, '') + fieldK('dpi', t('sc_dpi'), c.dpi, '') : field('mW', t('mem_w'), c.w) + field('mH', t('mem_h'), c.h)}${field('mD', t('mem_depth'), c.depth)}</div><div class="row ex"><button class="btn sm" data-set="${sp({ scan: 'cm', cmW: '27', cmH: '20', dpi: '300', depth: '24' })}">Scan 27 × 20 cm · 300 dpi</button>${[1, 4, 8, 15, 16, 24, 32, 48].map((d) => `<button class="btn sm" data-depth="${d}">${d} Bit</button>`).join('')}<button class="btn sm" data-res="1920x1080">Full HD</button><button class="btn sm" data-res="4000x3000">12 MP</button></div>`;
      else body = `<div class="inrow">${field('mText', t('mem_textIn'), c.text)}</div><div class="row ex">${['Honolulu', 'MISSISSIPPI', 'Grüezi', 'Hello 👋'].map((w) => `<button class="btn sm" data-word="${w}">${w}</button>`).join('')}</div>`;
      el.innerHTML = `<div class="inrow">${seg('memSub', 'msub', [['units', t('mem_units')], ['transfer', t('mem_transfer')], ['fit', t('mem_fit')], ['image', t('mem_image')], ['bitmap', t('mem_bitmap')], ['text', t('mem_text')], ['file', t('mem_file')]], c.sub)}</div>${body}<div class="msg bad" id="err"></div>`;
    } else if (m === 'codes') {
      el.innerHTML = `<div class="inrow">${segK('sub', [['dist', t('co_dist')], ['crc', t('co_crc')]], S.codes.sub)}</div>${ext().inputs(S.codes)}<div class="msg bad" id="err"></div>`;
    } else if (m === 'huff') {
      el.innerHTML = `<div class="inrow">${field('hfText', t('hf_text'), S.huff.text)}</div><div class="row ex">${['ABRACADABRA', 'MISSISSIPPI', 'A:15 B:7 C:6 D:6 E:5'].map((w) => `<button class="btn sm" data-hword="${w}">${w}</button>`).join('')}</div>
        <div class="inrow">${field('hfBits', t('hf_decode'), S.huff.bits)}</div><div class="msg bad" id="err"></div>`;
    } else {
      const c = S.comp;
      let body = '';
      if (X['comp:' + c.sub]) body = X['comp:' + c.sub].inputs(c);
      else if (c.sub === 'rate') body = `<div class="inrow">${field('cO', t('c_orig'), c.orig)}<label class="field"><span>&nbsp;</span>${unitSel('cOU', c.origUnit)}</label>${field('cK', t('c_comp'), c.comp)}<label class="field"><span>&nbsp;</span>${unitSel('cKU', c.compUnit)}</label></div><p class="hint">${t('c_def')}</p>`;
      else if (c.sub === 'audio')
        body = `<div class="inrow">${field('aSr', t('c_sr'), c.sr)}${field('aBd', t('c_bd'), c.bd)}${field('aCh', t('c_ch'), c.ch)}${field('aSec', t('c_sec'), c.sec)}${field('aBr', t('c_br'), c.br)}</div><div class="row ex"><button class="btn sm" data-audio="44100,16,2">CD</button><button class="btn sm" data-audio="48000,24,2">Studio</button><button class="btn sm" data-audio="8000,8,1">Telefon</button></div>`;
      el.innerHTML = `<div class="inrow">${seg('compSub', 'csub', [['rate', t('c_rate')], ['rle', t('c_rle')], ['audio', t('c_audio')], ['basics', t('c_basics')]], c.sub)}</div>${body}<div class="msg bad" id="err"></div>`;
    }
  }
  // #endregion

  // #region Auswerten + Rechner-Ausgabe
  function evaluate() {
    if (ext()) return ext().state(S[S.mode]);
    return { parity: parityState, hamming: hamState, mem: memState, huff: huffState, comp: compState }[S.mode]();
  }
  const learnBtn = () => `<button class="btn" id="toLearn" type="button">${t('toLearn')}</button>`;
  const boxT = (title, inner) => `<div class="box"><h2 class="box-title"><span>${title}</span>${learnBtn()}</h2>${inner}</div>`;
  function renderQuick(st) {
    const q = $('#quick');
    if (st.error) return (q.innerHTML = '');
    if (ext()) return (q.innerHTML = ext().quick(st));
    const m = S.mode;
    if (m === 'parity') {
      q.innerHTML = boxT(
        `${t('m_parity')} · ${st.even ? t('even') : t('odd')}`,
        `<div class="pwrap">${parityTable(st.recv, { two: st.two, flips: st.flips, click: true, rowChk: st.chk.rows, colChk: st.chk.cols, bad: (i, j) => st.loc && st.loc[0] === i && st.loc[1] === j })}</div>
        <p class="hint">${t('p_hint')}</p><p class="msg ${st.ok && !st.flips.size ? 'ok' : 'bad'}">${st.status}</p>
        <div class="row">${st.loc ? `<button class="btn primary" id="pFix">${t('p_fix')}</button>` : ''}${st.flips.size ? `<button class="btn" id="pReset">${t('reset')}</button>` : ''}</div>`,
      );
    } else if (m === 'hamming') {
      const msg = !st.chk.syn ? t('h_okMsg') : st.chk.syn > st.enc.n ? t('h_bigMsg', st.chk.syn) : t('h_errMsg', st.chk.syn);
      q.innerHTML = boxT(
        `Hamming (${st.enc.n},${st.enc.m}) · ${st.enc.r} ${t('h_checkBits')}`,
        `<div class="pwrap">${hamTable(st, { bits: st.recv, flip: st.flip, click: true, label: st.flip ? t('h_recv') : t('h_code') })}</div><p class="hint">${t('h_hint')}</p>
        <div class="outs">
          <div class="out-row"><span class="ob wide">${t('h_code')}</span><code class="ov">${st.word(st.enc.bits)}</code><span class="oc"></span><button class="btn sm" data-copyv="${st.word(st.enc.bits)}">${t('copy')}</button></div>
          <div class="out-row"><span class="ob wide">${t('h_syn')}</span><code class="ov">${st.chk.checks.map((c) => c.val).reverse().join('')} = ${st.chk.syn}</code><span class="oc"></span><span></span></div>
          <div class="out-row on"><span class="ob wide">${t('h_dataOut')}</span><code class="ov">${st.out.join('')}</code><span class="oc"></span><span></span></div>
          <div class="out-row"><span class="ob wide">${t('h_over')}</span><code class="ov">${st.enc.r} ÷ ${st.enc.n} = ${nf((st.enc.r / st.enc.n) * 100, 1)} %</code><span class="oc"></span><span></span></div>
        </div><p class="msg ${st.chk.syn ? 'bad' : 'ok'}">${msg}</p>${st.flip ? `<button class="btn" id="hReset">${t('reset')}</button>` : ''}`,
      );
    } else if (m === 'mem') {
      if (st.sub === 'units') q.innerHTML = boxT(`${nf(st.v, 6)} ${st.unit}`, `<div class="calc">${nf(st.v, 6)} ${st.unit} = ${nf(st.v, 6)} ${factorText(st.unit)} = <b>${nf(st.bytes, 6)} Byte</b> = <b>${nf(st.bytes * 8, 6)} Bit</b></div>${unitTable(st.bytes, st.unit)}`);
      else if (st.sub === 'image')
        q.innerHTML = boxT(
          `${nf(st.w)} × ${nf(st.h)} px · ${st.d} Bit`,
          `${scanItems(st).map((i) => line(i.line)).join('')}<div class="calc">${nf(st.w)} × ${nf(st.h)} = <b>${nf(st.px)}</b> ${t('mem_pixels')}</div><div class="calc">${nf(st.px)} × ${st.d} Bit = <b>${nf(st.bits)} Bit</b></div><div class="calc">${nf(st.bits)} ÷ 8 = <b>${nf(st.bytes)} Byte</b> ≈ ${nf(st.bytes / 1e6, 2)} MB</div><p class="hint">${t('mem_colors', st.d, nf(2 ** Math.min(st.d, 64), 0))}</p>${unitTable(st.bytes, st.bytes >= 1024 ** 2 ? 'MiB' : 'KiB')}`,
        );
      else {
        const per = st.chars
          .slice(0, 80)
          .map((ch) => {
            const cp = ch.codePointAt(0);
            const bytes = [...new TextEncoder().encode(ch)];
            return `<tr><td class="mono">${esc(charLabel(ch))}</td><td class="mono">U+${cp.toString(16).toUpperCase().padStart(4, '0')} · ${cp}</td><td class="mono">${bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}</td><td>${bytes.length * 8}</td></tr>`;
          })
          .join('');
        q.innerHTML =
          boxT(
            `${t('mem_text')} · ${st.chars.length} · ${t('mem_distinct', st.distinct.length)}`,
            `<div class="chips">${st.distinct.map((c) => `<span class="chip">${esc(charLabel(c))}</span>`).join('')}</div>
            <div class="calc">⌈log₂ ${st.distinct.length}⌉ = <b>${st.b} Bit</b> ${t('perChar')} → ${st.chars.length} × ${st.b} = <b>${st.min} Bit</b></div>${textCompare(st)}`,
          ) +
          `<div class="box"><h2 class="box-title"><span>${t('mem_cp')}</span></h2><table class="htable"><thead><tr><th>${t('mem_char')}</th><th>${t('mem_cp')}</th><th>${t('mem_bytes')}</th><th>Bit</th></tr></thead><tbody>${per}</tbody></table></div>`;
      }
    } else if (m === 'huff') {
      const dec = st.decIn ? (st.decoded === null ? `<p class="msg bad">${t('hf_decErr')}</p>` : `<div class="out-row on"><span class="ob wide">${t('hf_decoded')}</span><code class="ov">${esc(st.decoded)}</code><span></span><span></span></div>`) : '';
      q.innerHTML =
        boxT(
          `Huffman · ${st.N} ${t('mem_char')} · ${st.inp.freqs.length} ${t('mem_alpha')}`,
          `<div class="huffgrid"><div class="treebox">${treeSvg(st.root)}</div>${huffTable(st)}</div><p class="hint">${t('hf_tie')}</p>
          <div class="outs">
            <div class="out-row on"><span class="ob wide">${t('hf_total')}</span><code class="ov">${st.total} Bit</code><span class="oc">${t('hf_avg')}: ${nf(st.total / st.N, 3)}</span><span></span></div>
            <div class="out-row"><span class="ob wide">${t('hf_fixed', st.fixedB)}</span><code class="ov">${st.fixed} Bit</code><span class="oc">−${nf((1 - st.total / st.fixed) * 100, 1)} %</span><span></span></div>
            <div class="out-row"><span class="ob wide">${t('hf_ascii')}</span><code class="ov">${st.ascii} Bit</code><span class="oc">−${nf((1 - st.total / st.ascii) * 100, 1)} %</span><span></span></div>
            <div class="out-row"><span class="ob wide">${t('hf_kf')}</span><code class="ov">${st.total} ÷ ${st.ascii} = ${nf((st.total / st.ascii) * 100, 1)} %</code><span class="oc"></span><span></span></div>
            <div class="out-row"><span class="ob wide">${t('hf_kr')}</span><code class="ov">${st.ascii} ÷ ${st.total} = ${nf(st.ascii / st.total, 2)}</code><span class="oc"></span><span></span></div>
          </div>`,
        ) +
        (st.encoded !== null ? `<div class="box"><h2 class="box-title"><span>${t('hf_encoded')}</span><button class="btn sm" data-copyv="${st.encoded}">${t('copy')}</button></h2>${encodedHtml(st)}<p class="hint mono">${st.encoded}</p>${dec}</div>` : dec ? `<div class="box">${dec}</div>` : '');
    } else {
      if (st.sub === 'basics') {
        q.innerHTML = `<div class="basics">${L().basics.map(([h, txt]) => `<div class="box"><h3>${h}</h3><p>${txt}</p></div>`).join('')}</div>`;
        return;
      }
      const lines = compItems(st)
        .map((it) => line(it.line))
        .join('');
      const head = st.sub === 'rate' ? `${t('c_rateLbl')} ${nf(st.rate * 100, 2)} % · ${t('c_factorLbl')} ${nf(st.factor, 3)} : 1` : `${t('c_raw')}: ${nf(st.bytes / 1e6, 2)} MB${st.mp3 ? ` · ${t('c_mp3')}: ${nf(st.mp3 / 1e6, 2)} MB` : ''}`;
      q.innerHTML = boxT(head, lines + (st.sub === 'rate' ? `<div class="meter"><span style="width:${Math.min(100, st.rate * 100)}%"></span></div>` : ''));
    }
  }
  // #endregion

  // #region Rechenweg + Player
  let steps = [];
  let idx = 0;
  let timer = null;
  let lastKey = '';
  let lastLang = '';
  const buildSteps = (st) => ext() ? ext().steps(st) : ({ parity: genParity, hamming: genHamming, mem: genMem, huff: genHuff, comp: genComp }[S.mode](st));
  function taskLine(st) {
    if (ext()) return ext().task(st);
    const m = S.mode;
    if (m === 'parity') return `${t('m_parity')} · ${st.data.length} × ${st.data[0].length} Bit`;
    if (m === 'hamming') return `Hamming · ${(st.rtl ? hamData(st.enc.bits).reverse() : hamData(st.enc.bits)).join('')}`;
    if (m === 'mem') return st.sub === 'text' ? `„${esc(S.mem.text)}“` : st.sub === 'image' ? `${nf(st.w)} × ${nf(st.h)} × ${st.d} Bit` : `${nf(st.v, 6)} ${st.unit}`;
    if (m === 'huff') return `Huffman · ${esc(S.huff.text.slice(0, 40))}`;
    return st.sub === 'rate' ? `${S.comp.orig} ${S.comp.origUnit} → ${S.comp.comp} ${S.comp.compUnit}` : st.sub === 'audio' ? `${S.comp.sr} Hz · ${S.comp.bd} Bit · ${S.comp.ch} ch · ${S.comp.sec} s` : t('c_basics');
  }
  function renderLearn(st) {
    if (st.error) {
      ['#task', '#stage', '#explain', '#progress'].forEach((q) => ($(q).innerHTML = ''));
      $('#stepNo').textContent = '';
      return stop();
    }
    const key = S.mode + JSON.stringify(S[S.mode]);
    if (key !== lastKey || TV.lang !== lastLang) {
      if (key !== lastKey) {
        idx = 0;
        stop();
      }
      lastKey = key;
      lastLang = TV.lang;
      steps = buildSteps(st);
      idx = Math.min(idx, steps.length - 1);
      $('#task').innerHTML = taskLine(st);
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
    timer = setInterval(() => (idx >= steps.length - 1 ? stop() : go(idx + 1)), SPEEDS[+$('#pSpeed').value]);
    paintPlay();
  }
  // #endregion

  // #region Ablauf + Ereignisse
  function render() {
    $$('#viewSeg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === S.view));
    $$('#modeSeg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.mode === S.mode));
    const st = evaluate();
    $('#err').textContent = st.error || '';
    $('#quick').hidden = S.view !== 'quick';
    $('#learn').hidden = S.view !== 'learn';
    if (S.view === 'quick') renderQuick(st);
    else renderLearn(st);
    save();
  }
  const full = () => (renderInputs(), render());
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
    if (b) (S.mode = b.dataset.mode), stop(), full();
  });
  const MAP = {
    pRows: ['parity', 'rows'],
    hData: ['hamming', 'data'],
    mValue: ['mem', 'value'],
    mUnit: ['mem', 'unit'],
    mW: ['mem', 'w'],
    mH: ['mem', 'h'],
    mD: ['mem', 'depth'],
    mText: ['mem', 'text'],
    hfText: ['huff', 'text'],
    hfBits: ['huff', 'bits'],
    cO: ['comp', 'orig'],
    cOU: ['comp', 'origUnit'],
    cK: ['comp', 'comp'],
    cKU: ['comp', 'compUnit'],
    aSr: ['comp', 'sr'],
    aBd: ['comp', 'bd'],
    aCh: ['comp', 'ch'],
    aSec: ['comp', 'sec'],
    aBr: ['comp', 'br'],
  };
  const onInput = (e) => {
    if (e.target.id === 'fileIn') return e.type === 'change' && loadFile(e.target.files[0]);
    const dk = e.target.dataset.k;
    if (dk) return (S[S.mode][dk] = e.target.value), later();
    const k = MAP[e.target.id];
    if (!k) return;
    S[k[0]][k[1]] = e.target.value;
    if (e.target.id === 'pRows') S.parity.flips = [];
    if (e.target.id === 'hData') S.hamming.flip = null;
    later();
  };
  $('#inputs').addEventListener('input', onInput);
  $('#inputs').addEventListener('change', onInput);
  const EX_PARITY = { 1: '1011001', 4: '1001000\n1101001\n0100001\n0111111' };
  $('#inputs').addEventListener('click', (e) => {
    const d = (k) => e.target.closest('[data-' + k + ']')?.dataset[k.replace(/-(.)/g, (m, c) => c.toUpperCase())];
    let v;
    const ds = e.target.closest('[data-set]');
    if (ds) {
      Object.assign(S[S.mode], JSON.parse(ds.dataset.set));
      return stop(), full();
    }
    if ((v = d('ptype'))) S.parity.type = v;
    else if ((v = d('pex'))) (S.parity.rows = EX_PARITY[v]), (S.parity.flips = []);
    else if ((v = d('hex'))) (S.hamming.data = v), (S.hamming.flip = null);
    else if ((v = d('msub'))) S.mem.sub = v;
    else if ((v = d('depth'))) S.mem.depth = v;
    else if ((v = d('res'))) [S.mem.w, S.mem.h] = v.split('x');
    else if ((v = d('word'))) S.mem.text = v;
    else if ((v = d('hword'))) (S.huff.text = v), (S.huff.bits = '');
    else if ((v = d('csub'))) S.comp.sub = v;
    else if ((v = d('audio'))) [S.comp.sr, S.comp.bd, S.comp.ch] = v.split(',');
    else return;
    full();
  });
  $('#inputs').addEventListener('dragover', (e) => e.target.closest('.drop') && e.preventDefault());
  $('#inputs').addEventListener('drop', (e) => {
    if (!e.target.closest('.drop')) return;
    e.preventDefault();
    loadFile(e.dataTransfer.files[0]);
  });
  $('#quick').addEventListener('click', (e) => {
    const cp = e.target.closest('[data-copyv]');
    if (cp) return TV.copy(cp.dataset.copyv);
    const px = e.target.closest('[data-px]');
    const inv = e.target.closest('[data-bm]');
    if (px || inv) {
      const rows = bmpRows(S.mem).map((r) => r.split(''));
      if (px) {
        const [i, j] = px.dataset.px.split(',').map(Number);
        rows[i][j] = rows[i][j] === '1' ? '0' : '1';
      } else rows.forEach((r) => r.forEach((b, j) => (r[j] = b === '1' ? '0' : '1')));
      S.mem.bmp = rows.map((r) => r.join('')).join('\n');
      full();
      if (px) $(`[data-px="${px.dataset.px}"]`)?.focus();
      return;
    }
    if (e.target.closest('#toLearn')) {
      S.view = 'learn';
      render();
      return scrollTo({ top: $('#learn').getBoundingClientRect().top + scrollY - 20, behavior: 'smooth' });
    }
    const cell = e.target.closest('[data-cell]');
    if (cell) {
      const k = cell.dataset.cell;
      const f = new Set(S.parity.flips);
      f.has(k) ? f.delete(k) : f.add(k);
      S.parity.flips = [...f];
      return render();
    }
    if (e.target.id === 'pFix') {
      const st = parityState();
      if (st.loc) S.parity.flips = S.parity.flips.filter((k) => k !== st.loc.join(','));
      return render();
    }
    if (e.target.id === 'pReset') return (S.parity.flips = []), render();
    const pos = e.target.closest('[data-pos]');
    if (pos) {
      const p = +pos.dataset.pos;
      S.hamming.flip = S.hamming.flip === p ? null : p;
      return render();
    }
    if (e.target.id === 'hReset') return (S.hamming.flip = null), render();
    const tr = e.target.closest('.htable tr[data-ch]');
    if (tr && S.mode === 'huff') {
      const st = huffState();
      $('.treebox').innerHTML = treeSvg(st.root, { hl: pathIds(st.root, tr.dataset.ch) });
      $$('.htable tr[data-ch]').forEach((x) => x.classList.toggle('hl', x === tr));
    }
  });
  // Tastatur: Bits mit Enter/Leertaste umschalten
  $('#quick').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-cell], [data-pos], [data-px]')) {
      e.preventDefault();
      e.target.click();
    }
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
    if (S.view !== 'learn' || e.target.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    const a = { ArrowRight: () => go(idx + 1), ArrowLeft: () => go(idx - 1), Home: () => go(0), End: () => go(steps.length - 1) }[e.key];
    if (a) (stop(), a());
    else if (e.key === ' ') play();
    else return;
    e.preventDefault();
  });
  TV.init({ glyph: '⌗', strings: STRINGS, onLang: () => $('#inputs').children.length && full() });
  full();
  window.DataLab = { X, crcDiv, encodeText, sniff, hexDump, parityBlock, parityCheck, hamEncode, hamCheck, huffBuild, huffDecode, huffInput, memState, compState, state: S, render: full };
  // #endregion
})();
