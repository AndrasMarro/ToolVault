/* Sys Lab · Admin-Alltag mit Rechenweg.
   Modi: chmod (Dateirechte oktal ↔ rwx) · Cron (Ausdruck in Klartext + nächste Läufe) · HTTP (Statuscodes und Methoden nachschlagen). */
(() => {
  'use strict';
  const { esc } = TV;
  const { field, ex, row, board, line, orow, outs, lineSteps } = TVLab;
  const t = TV.t;
  const de = () => TV.lang === 'de';

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'Sys Lab',
      kicker: '// sys lab · chmod · cron · http',
      title: 'Sys <span class="accent">Lab</span>',
      lead: 'Dateirechte (chmod) zwischen Zahl und rwx umrechnen, Cron-Ausdrücke in Klartext übersetzen und die nächsten Läufe sehen, HTTP-Statuscodes und Methoden nachschlagen.',
      m_chmod: 'chmod',
      m_cron: 'Cron',
      m_http: 'HTTP',
      // chmod
      c_in: 'Rechte: Zahl (755, 4755) oder rwx (rwxr-xr-x)',
      c_err: 'Bitte 3 oder 4 Ziffern von 0 bis 7 (z. B. 755) oder 9 Zeichen rwx (z. B. rwxr-xr-x) eingeben.',
      c_who: ['Besitzer (u)', 'Gruppe (g)', 'Andere (o)'],
      c_whoShort: ['Besitzer', 'Gruppe', 'Andere'],
      c_r: 'lesen',
      c_w: 'schreiben',
      c_x: 'ausführen',
      c_xd: 'betreten (Ordner)',
      c_sp: 'Spezial',
      c_suid: 'setuid',
      c_sgid: 'setgid',
      c_sticky: 'sticky',
      c_click: 'Kästchen anklicken, um ein Recht ein- oder auszuschalten.',
      c_oct: 'Oktal',
      c_ls: 'ls -l',
      c_num: 'Befehl (Zahl)',
      c_sym: 'Befehl (Buchstaben)',
      c_nothing: 'nichts',
      c_words: 'In Worten',
      c_spWords: { suid: 'läuft mit den Rechten des Besitzers (setuid)', sgid: 'läuft mit den Rechten der Gruppe / neue Dateien erben die Gruppe (setgid)', sticky: 'im Ordner darf jeder nur eigene Dateien löschen (sticky)' },
      c_hint: 'Bei Ordnern heisst x „betreten dürfen“ (cd). Ohne x nützt r beim Ordner wenig: Man sieht die Namen, kommt aber nicht an die Dateien.',
      c_s0: (p) => `<b>Aufgabe:</b> Die Rechte <b>${p}</b> lesen. Es gibt drei Gruppen von Personen – <b>Besitzer</b>, <b>Gruppe</b> und <b>Andere</b> – und für jede drei Rechte: <b>r</b> (lesen), <b>w</b> (schreiben), <b>x</b> (ausführen).`,
      c_sv: 'Jedes Recht hat einen festen Wert: <b>r = 4</b>, <b>w = 2</b>, <b>x = 1</b>. Die Werte der eingeschalteten Rechte werden pro Person zusammengezählt – so entsteht eine Ziffer von 0 bis 7.',
      c_sRow: (who, sum, d) => `<b>${who}:</b> ${sum} = <b>${d}</b>.`,
      c_sSp: (d) => `Die optionale <b>vierte Ziffer vorne</b> steht für Spezialrechte: setuid = 4, setgid = 2, sticky = 1 → <b>${d}</b>. Im ls-Bild ersetzen sie das x durch s bzw. t (gross geschrieben, wenn x fehlt).`,
      c_sEnd: (o, l) => `Zusammengesetzt: <b>${o}</b>. ls -l zeigt dafür <b>${l}</b> – das erste Zeichen ist der Dateityp (- Datei, d Ordner).`,
      // Cron
      k_in: 'Cron-Ausdruck (5 Felder oder @daily …)',
      k_f: ['Minute', 'Stunde', 'Tag (Monat)', 'Monat', 'Wochentag'],
      k_err5: (n) => `Ein Cron-Ausdruck hat genau 5 Felder (Minute Stunde Tag Monat Wochentag) – gefunden: ${n}.`,
      k_errItem: (f, s) => `Feld „${f}“: „${s}“ ist nicht gültig.`,
      k_errRange: (f, v, a, b) => `Feld „${f}“: ${v} liegt ausserhalb von ${a}–${b}.`,
      k_errMacro: (m) => `Unbekanntes Makro „${m}“. Möglich: @yearly @monthly @weekly @daily @hourly @reboot.`,
      k_means: 'Bedeutung',
      k_next: 'Nächste Läufe',
      k_never: 'Dieser Ausdruck trifft in den nächsten 5 Jahren nie zu (z. B. 30. Februar).',
      k_reboot: 'Läuft einmal beim Systemstart – keine festen Zeiten.',
      k_field: 'Feld',
      k_expr: 'Ausdruck',
      k_vals: 'Werte',
      k_syntax: 'Zeichen',
      k_syn: [
        ['*', 'jeder Wert'],
        [',', 'Liste: 1,15 = am 1. und 15.'],
        ['-', 'Bereich: 1-5 = 1 bis 5'],
        ['/', 'Schritt: */15 = alle 15 · 10-50/20 = 10, 30, 50'],
      ],
      k_hint: 'Sonntag ist 0 oder 7. Namen wie MON oder JAN gehen auch. Die Zeiten rechnet der Browser in deiner Zeitzone.',
      k_or: 'Achtung: Tag (Monat) und Wochentag sind beide eingeschränkt – dann reicht es, wenn <b>eines</b> von beiden passt (ODER).',
      k_s0: (e) => `<b>Aufgabe:</b> <code>${e}</code> lesen. Ein Cron-Ausdruck hat fünf Felder, von links nach rechts: <b>Minute · Stunde · Tag des Monats · Monat · Wochentag</b>. Ein Lauf passiert genau dann, wenn alle Felder zur aktuellen Zeit passen.`,
      k_sMacro: (m, e) => `<b>${m}</b> ist eine Abkürzung für <code>${e}</code>.`,
      k_sF: (f, e, txt) => `Feld <b>${f}</b>: <code>${e}</code> → ${txt}.`,
      k_sOr: 'Tag und Wochentag sind <b>beide</b> eingeschränkt. Dann gilt eine Sonderregel: Es reicht, wenn <b>einer</b> der beiden passt (ODER, nicht UND).',
      k_sAnd: 'Mindestens eines der Tag-Felder ist <code>*</code> – dann müssen einfach alle Felder passen (UND).',
      k_sEnd: (d, n) => `Zusammen: <b>${d}</b>${n ? ` Nächster Lauf: <b>${n}</b>.` : ''}`,
      every: { 0: 'jede Minute', 1: 'jede Stunde', 2: 'jeden Tag', 3: 'jeden Monat', 4: 'jeden Wochentag' },
      everyN: { 0: (n) => `alle ${n} Minuten`, 1: (n) => `alle ${n} Stunden`, 2: (n) => `jeden ${n}. Tag`, 3: (n) => `alle ${n} Monate`, 4: (n) => `jeden ${n}. Wochentag` },
      from: (a, b) => `von ${a} bis ${b}`,
      and: ' und ',
      or: ' oder ',
      atMin: (l) => `zur Minute ${l}`,
      atTime: (l) => `um ${l}`,
      inHour: (l) => `in der Stunde ${l}`,
      dom: (l) => `am ${l} des Monats`,
      daily: 'jeden Tag',
      boot: 'Beim Systemstart',
      // HTTP
      h_in: 'Suchen (Code, Name oder 4xx)',
      h_code: 'Code',
      h_name: 'Name',
      h_what: 'Bedeutung',
      h_none: 'Kein Statuscode passt zur Suche.',
      h_cls: { 1: 'Info – es geht weiter', 2: 'Erfolg', 3: 'Umleitung', 4: 'Client-Fehler – die Anfrage ist falsch', 5: 'Server-Fehler – der Server hat ein Problem' },
      h_meth: 'Methoden',
      h_m: 'Methode',
      h_safe: 'sicher',
      h_idem: 'idempotent',
      h_body: 'Body',
      h_mHint: '<b>Sicher</b> = ändert nichts auf dem Server. <b>Idempotent</b> = zweimal senden hat dieselbe Wirkung wie einmal (darum darf man es bei Fehlern wiederholen).',
    },
    en: {
      pageTitle: 'Sys Lab',
      kicker: '// sys lab · chmod · cron · http',
      title: 'Sys <span class="accent">Lab</span>',
      lead: 'Convert file permissions (chmod) between numbers and rwx, translate cron expressions into plain language with the next run times, look up HTTP status codes and methods.',
      m_chmod: 'chmod',
      m_cron: 'Cron',
      m_http: 'HTTP',
      c_in: 'Permissions: number (755, 4755) or rwx (rwxr-xr-x)',
      c_err: 'Please enter 3 or 4 digits from 0 to 7 (e.g. 755) or 9 rwx characters (e.g. rwxr-xr-x).',
      c_who: ['Owner (u)', 'Group (g)', 'Others (o)'],
      c_whoShort: ['Owner', 'Group', 'Others'],
      c_r: 'read',
      c_w: 'write',
      c_x: 'execute',
      c_xd: 'enter (folder)',
      c_sp: 'Special',
      c_suid: 'setuid',
      c_sgid: 'setgid',
      c_sticky: 'sticky',
      c_click: 'Click a box to switch a permission on or off.',
      c_oct: 'Octal',
      c_ls: 'ls -l',
      c_num: 'Command (number)',
      c_sym: 'Command (letters)',
      c_nothing: 'nothing',
      c_words: 'In words',
      c_spWords: { suid: 'runs with the owner’s rights (setuid)', sgid: 'runs with the group’s rights / new files inherit the group (setgid)', sticky: 'in the folder, everyone may only delete their own files (sticky)' },
      c_hint: 'For folders, x means “may enter” (cd). Without x, r on a folder is of little use: you see the names but can’t reach the files.',
      c_s0: (p) => `<b>Task:</b> read the permissions <b>${p}</b>. There are three groups of people – <b>owner</b>, <b>group</b> and <b>others</b> – and each has three permissions: <b>r</b> (read), <b>w</b> (write), <b>x</b> (execute).`,
      c_sv: 'Each permission has a fixed value: <b>r = 4</b>, <b>w = 2</b>, <b>x = 1</b>. The values of the permissions that are on are added per person – that gives one digit from 0 to 7.',
      c_sRow: (who, sum, d) => `<b>${who}:</b> ${sum} = <b>${d}</b>.`,
      c_sSp: (d) => `The optional <b>fourth digit in front</b> holds the special bits: setuid = 4, setgid = 2, sticky = 1 → <b>${d}</b>. In the ls view they replace x with s or t (upper case when x is missing).`,
      c_sEnd: (o, l) => `Put together: <b>${o}</b>. ls -l shows <b>${l}</b> – the first character is the file type (- file, d folder).`,
      k_in: 'Cron expression (5 fields or @daily …)',
      k_f: ['Minute', 'Hour', 'Day (month)', 'Month', 'Weekday'],
      k_err5: (n) => `A cron expression has exactly 5 fields (minute hour day month weekday) – found: ${n}.`,
      k_errItem: (f, s) => `Field “${f}”: “${s}” is not valid.`,
      k_errRange: (f, v, a, b) => `Field “${f}”: ${v} is outside ${a}–${b}.`,
      k_errMacro: (m) => `Unknown macro “${m}”. Possible: @yearly @monthly @weekly @daily @hourly @reboot.`,
      k_means: 'Meaning',
      k_next: 'Next runs',
      k_never: 'This expression never matches in the next 5 years (e.g. 30 February).',
      k_reboot: 'Runs once at system start – no fixed times.',
      k_field: 'Field',
      k_expr: 'Expression',
      k_vals: 'Values',
      k_syntax: 'Characters',
      k_syn: [
        ['*', 'every value'],
        [',', 'list: 1,15 = on the 1st and 15th'],
        ['-', 'range: 1-5 = 1 to 5'],
        ['/', 'step: */15 = every 15 · 10-50/20 = 10, 30, 50'],
      ],
      k_hint: 'Sunday is 0 or 7. Names like MON or JAN work too. Times are computed by your browser in your time zone.',
      k_or: 'Note: day (month) and weekday are both restricted – then it is enough if <b>either</b> matches (OR).',
      k_s0: (e) => `<b>Task:</b> read <code>${e}</code>. A cron expression has five fields, left to right: <b>minute · hour · day of month · month · weekday</b>. A run happens exactly when all fields match the current time.`,
      k_sMacro: (m, e) => `<b>${m}</b> is short for <code>${e}</code>.`,
      k_sF: (f, e, txt) => `Field <b>${f}</b>: <code>${e}</code> → ${txt}.`,
      k_sOr: 'Day and weekday are <b>both</b> restricted. Then a special rule applies: it is enough if <b>either</b> matches (OR, not AND).',
      k_sAnd: 'At least one of the day fields is <code>*</code> – then all fields simply have to match (AND).',
      k_sEnd: (d, n) => `Together: <b>${d}</b>${n ? ` Next run: <b>${n}</b>.` : ''}`,
      every: { 0: 'every minute', 1: 'every hour', 2: 'every day', 3: 'every month', 4: 'every weekday' },
      everyN: { 0: (n) => `every ${n} minutes`, 1: (n) => `every ${n} hours`, 2: (n) => `every ${n} days`, 3: (n) => `every ${n} months`, 4: (n) => `every ${n} weekdays` },
      from: (a, b) => `from ${a} to ${b}`,
      and: ' and ',
      or: ' or ',
      atMin: (l) => `at minute ${l}`,
      atTime: (l) => `at ${l}`,
      inHour: (l) => `during hour ${l}`,
      dom: (l) => `on day ${l} of the month`,
      daily: 'every day',
      boot: 'At system start',
      h_in: 'Search (code, name or 4xx)',
      h_code: 'Code',
      h_name: 'Name',
      h_what: 'Meaning',
      h_none: 'No status code matches the search.',
      h_cls: { 1: 'Info – carry on', 2: 'Success', 3: 'Redirect', 4: 'Client error – the request is wrong', 5: 'Server error – the server has a problem' },
      h_meth: 'Methods',
      h_m: 'Method',
      h_safe: 'safe',
      h_idem: 'idempotent',
      h_body: 'Body',
      h_mHint: '<b>Safe</b> = changes nothing on the server. <b>Idempotent</b> = sending it twice has the same effect as once (so it may be retried after an error).',
    },
  };
  const L = () => STRINGS[TV.lang];
  const yes = (b) => (b ? '✓' : '✗');
  // #endregion

  // #region chmod
  // Bit-Reihenfolge: Spezial (suid, sgid, sticky) dann u r w x, g r w x, o r w x → 12 Bit
  function parsePerm(s) {
    s = String(s).trim();
    if (/^[0-7]{3,4}$/.test(s)) return parseInt(s, 8);
    if (s.length === 10 && '-dlcbps'.includes(s[0])) s = s.slice(1);
    if (s.length !== 9) return null;
    let v = 0;
    for (let c = 0; c < 3; c++) {
      const [r, w, x] = s.slice(c * 3, c * 3 + 3);
      if (!'r-'.includes(r) || !'w-'.includes(w)) return null;
      const sp = c === 2 ? 'tT' : 'sS';
      if (!('x-' + sp).includes(x)) return null;
      const base = 6 - c * 3;
      if (r === 'r') v |= 4 << base;
      if (w === 'w') v |= 2 << base;
      if (x === 'x' || x === sp[0]) v |= 1 << base;
      if (sp.includes(x)) v |= (4 >> c) << 9;
    }
    return v;
  }
  const digit = (v, c) => (v >> (6 - c * 3)) & 7;
  const special = (v) => (v >> 9) & 7;
  const octal = (v) => (special(v) ? special(v).toString(8) : '') + [0, 1, 2].map((c) => digit(v, c)).join('');
  function lsStr(v) {
    let s = '-';
    for (let c = 0; c < 3; c++) {
      const d = digit(v, c);
      const sp = special(v) & (4 >> c);
      s += (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-');
      const ch = c === 2 ? 't' : 's';
      s += sp ? (d & 1 ? ch : ch.toUpperCase()) : d & 1 ? 'x' : '-';
    }
    return s;
  }
  const symCmd = (v) =>
    ['u', 'g', 'o']
      .map((who, c) => {
        const d = digit(v, c);
        let p = (d & 4 ? 'r' : '') + (d & 2 ? 'w' : '') + (d & 1 ? 'x' : '');
        if (special(v) & (4 >> c)) p += c === 2 ? 't' : 's';
        return `${who}=${p}`;
      })
      .join(',');
  const rights = (d) => [d & 4 && t('c_r'), d & 2 && t('c_w'), d & 1 && t('c_x')].filter(Boolean);
  const sumStr = (d) => [d & 4 && '4', d & 2 && '2', d & 1 && '1'].filter(Boolean).join(' + ') || '0';

  function permGrid(v, click) {
    const cell = (on, bit, lab) => `<button type="button" class="pcell ${on ? 'on' : ''}" ${click ? `data-pbit="${bit}"` : 'tabindex="-1"'} aria-pressed="${!!on}" title="${esc(lab)}">${on ? '✓' : '–'}</button>`;
    const head = `<div class="pg-h"></div>${['r · 4', 'w · 2', 'x · 1'].map((h) => `<div class="pg-h">${h}</div>`).join('')}<div class="pg-h">=</div>`;
    const rows = [0, 1, 2]
      .map((c) => {
        const base = 6 - c * 3;
        return `<div class="pg-who">${t('c_who')[c]}</div>${[4, 2, 1].map((b, i) => cell(v & (b << base), b << base, `${t('c_whoShort')[c]} · ${[t('c_r'), t('c_w'), t('c_x')][i]}`)).join('')}<div class="pg-d">${digit(v, c)}</div>`;
      })
      .join('');
    const sp = `<div class="pg-who sp">${t('c_sp')}</div>${[
      [4, t('c_suid')],
      [2, t('c_sgid')],
      [1, t('c_sticky')],
    ]
      .map(([b, l]) => `<div class="pg-sp">${cell(special(v) & b, b << 9, l)}<small>${l} · ${b}</small></div>`)
      .join('')}<div class="pg-d">${special(v)}</div>`;
    return `<div class="permgrid">${head}${rows}${sp}</div>`;
  }

  const chmod = {
    def: { p: '755' },
    inputs: (c) =>
      row(field('p', t('c_in'), c.p, { mode: 'text' })) +
      ex([
        ['755', { p: '755' }],
        ['644', { p: '644' }],
        ['600', { p: '600' }],
        ['700', { p: '700' }],
        ['777', { p: '777' }],
        ['rw-r-----', { p: 'rw-r-----' }],
        ['4755 (passwd)', { p: '4755' }],
        ['1777 (/tmp)', { p: '1777' }],
        ['2775', { p: '2775' }],
      ]),
    calc(c) {
      const v = parsePerm(c.p);
      return v === null ? { error: t('c_err') } : { v };
    },
    quick(st) {
      const v = st.v;
      const o = octal(v);
      const words = [0, 1, 2].map((c) => `${t('c_whoShort')[c]}: ${rights(digit(v, c)).join(', ') || t('c_nothing')}`);
      const sp = [
        [4, 'suid'],
        [2, 'sgid'],
        [1, 'sticky'],
      ]
        .filter(([b]) => special(v) & b)
        .map(([, k]) => L().c_spWords[k]);
      return [
        [
          `chmod ${o} · ${lsStr(v)}`,
          permGrid(v, true) +
            `<p class="hint">${t('c_click')}</p>` +
            outs([
              orow(t('c_oct'), o, '', o, true),
              orow(t('c_ls'), lsStr(v), '', lsStr(v)),
              orow(t('c_num'), `chmod ${o} datei`, '', `chmod ${o} `),
              orow(t('c_sym'), `chmod ${symCmd(v)} datei`, '', `chmod ${symCmd(v)} `),
            ]) +
            `<ul class="plist">${words.concat(sp).map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` +
            `<p class="hint">${t('c_hint')}</p>`,
        ],
      ];
    },
    task: (st) => `${octal(st.v)} · ${lsStr(st.v)}`,
    steps(st) {
      const v = st.v;
      const L_ = L();
      const items = [0, 1, 2].map((c) => ({
        line: `${L_.c_whoShort[c]}: ${lsStr(v).slice(1 + c * 3, 4 + c * 3)} → ${sumStr(digit(v, c))} = <b>${digit(v, c)}</b>`,
        text: L_.c_sRow(L_.c_who[c], sumStr(digit(v, c)), digit(v, c)),
      }));
      items.unshift({ line: 'r = 4 · w = 2 · x = 1', text: L_.c_sv });
      if (special(v)) items.push({ line: `${L_.c_sp}: ${sumStr(special(v))} = <b>${special(v)}</b>`, text: L_.c_sSp(special(v)) });
      items.push({ line: `<b>${octal(v)}</b> = ${lsStr(v)}`, text: L_.c_sEnd(octal(v), lsStr(v)) });
      return lineSteps(L_.c_s0(`${octal(v)} (${lsStr(v)})`), items, () => permGrid(v, false));
    },
    click(e, c, re) {
      const b = e.target.closest('[data-pbit]');
      if (!b) return;
      const v0 = parsePerm(c.p) ?? 0;
      const bit = +b.dataset.pbit;
      c.p = octal(v0 ^ bit);
      re();
      document.querySelector(`[data-pbit="${bit}"]`)?.focus();
    },
  };
  // #endregion

  // #region Cron
  const MACROS = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' };
  const LIM = [
    [0, 59],
    [0, 23],
    [1, 31],
    [1, 12],
    [0, 7],
  ];
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const loc = () => (de() ? 'de-CH' : 'en-GB');
  const monName = (m) => new Intl.DateTimeFormat(loc(), { month: 'long' }).format(new Date(2026, m - 1, 1));
  const dowName = (d) => new Intl.DateTimeFormat(loc(), { weekday: 'long' }).format(new Date(2026, 1, 1 + (d % 7))); // 1.2.2026 ist ein Sonntag
  const pad = (n) => String(n).padStart(2, '0');

  function parseField(s, i) {
    const [lo, hi] = LIM[i];
    const fname = t('k_f')[i];
    const val = (x) => {
      x = x.toUpperCase();
      if (i === 3 && MON.includes(x)) return MON.indexOf(x) + 1;
      if (i === 4 && DOW.includes(x)) return DOW.indexOf(x);
      if (!/^\d+$/.test(x)) throw t('k_errItem', fname, x);
      const n = +x;
      if (n < lo || n > hi) throw t('k_errRange', fname, n, lo, hi);
      return n;
    };
    const items = s.split(',').map((part) => {
      const m = part.match(/^(\*|[A-Za-z0-9]+(?:-[A-Za-z0-9]+)?)(?:\/(\d+))?$/);
      if (!m) throw t('k_errItem', fname, part);
      const step = m[2] ? +m[2] : 0;
      if (m[2] && step < 1) throw t('k_errItem', fname, part);
      let a, b, star = false;
      if (m[1] === '*') [a, b, star] = [lo, hi, true];
      else {
        const [x, y] = m[1].split('-');
        a = val(x);
        b = y === undefined ? (step ? hi : a) : val(y);
        if (b < a) throw t('k_errItem', fname, part);
      }
      return { a, b, step, star, single: !star && a === b && !step };
    });
    const set = new Set();
    for (const it of items) for (let v = it.a; v <= it.b; v += it.step || 1) set.add(i === 4 ? v % 7 : v);
    return { src: s, items, vals: [...set].sort((x, y) => x - y), star: s.startsWith('*') };
  }

  function parseCron(e) {
    e = String(e).trim().replace(/\s+/g, ' ');
    let macro = null;
    if (e.startsWith('@')) {
      const k = e.toLowerCase();
      if (k === '@reboot') return { reboot: true, src: e };
      if (!MACROS[k]) return { error: t('k_errMacro', e) };
      macro = k;
      e = MACROS[k];
    }
    const parts = e ? e.split(' ') : [];
    if (parts.length !== 5) return { error: t('k_err5', parts.length) };
    try {
      return { src: e, macro, F: parts.map(parseField) };
    } catch (err) {
      return { error: String(err) };
    }
  }

  const dayOk = (F, d) => {
    const dom = F[2].vals.includes(d.getDate());
    const dow = F[4].vals.includes(d.getDay());
    if (F[2].star && F[4].star) return true;
    if (F[2].star) return dow;
    if (F[4].star) return dom;
    return dom || dow;
  };
  function nextRuns(F, n = 8, from = new Date()) {
    const out = [];
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    for (let k = 0; k < 366 * 5 && out.length < n; k++, d.setDate(d.getDate() + 1)) {
      if (!F[3].vals.includes(d.getMonth() + 1) || !dayOk(F, d)) continue;
      for (const h of F[1].vals)
        for (const m of F[0].vals) {
          const r = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
          if (r > from && out.length < n) out.push(r);
        }
    }
    return out;
  }
  const fmtRun = (r) => new Intl.DateTimeFormat(loc(), { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(r);

  // Klartext für ein Feld
  const vname = (i, v) => (i === 1 ? `${pad(v)}:00` : i === 2 ? `${v}.` : i === 3 ? monName(v) : i === 4 ? dowName(v) : String(v));
  const joinL = (arr) => (arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + t('and') + arr[arr.length - 1]);
  function itemText(i, it) {
    const L_ = L();
    if (it.star) return it.step > 1 ? L_.everyN[i](it.step) : L_.every[i];
    const hiName = i === 1 ? `${pad(it.b)}:59` : vname(i, it.b);
    if (it.single) return vname(i, it.a);
    const rng = L_.from(vname(i, it.a), hiName);
    return it.step ? `${L_.everyN[i](it.step)} ${rng}` : rng;
  }
  const fieldText = (i, f) => joinL(f.items.map((it) => itemText(i, it)));

  function describe(P) {
    if (P.reboot) return t('boot');
    const L_ = L();
    const [mi, ho, dm, mo, dw] = P.F;
    const singles = (f) => f.items.every((x) => x.single);
    const seg = [];
    if (singles(mi) && singles(ho) && mi.vals.length * ho.vals.length <= 8) {
      seg.push(L_.atTime(joinL(ho.vals.flatMap((h) => mi.vals.map((m) => `${pad(h)}:${pad(m)}`)))));
    } else {
      seg.push(singles(mi) ? L_.atMin(joinL(mi.vals.map(String))) : fieldText(0, mi));
      if (!(ho.star && !ho.items[0].step)) seg.push(singles(ho) ? L_.inHour(joinL(ho.vals.map(String))) : fieldText(1, ho));
      else if (singles(mi)) seg.push(L_.every[1]);
    }
    const dayParts = [];
    if (!dm.star || dm.items[0].step) dayParts.push(singles(dm) ? L_.dom(joinL(dm.vals.map((v) => v + '.'))) : fieldText(2, dm));
    if (!dw.star || dw.items[0].step) dayParts.push(fieldText(4, dw));
    if (dayParts.length) seg.push(dayParts.join(!dm.star && !dw.star ? L_.or : ', '));
    if (!mo.star || mo.items[0].step) seg.push(fieldText(3, mo));
    if (!dayParts.length && mo.star && !mo.items[0].step && singles(ho)) seg.push(L_.daily);
    const s = seg.join(', ');
    return s[0].toUpperCase() + s.slice(1) + '.';
  }
  const valList = (i, f) => {
    const v = f.vals;
    const s = v.length > 16 ? `${v.slice(0, 6).join(', ')} … ${v[v.length - 1]} (${v.length})` : v.join(', ');
    return i === 4 && v.length < 8 ? `${s} · ${v.map((d) => dowName(d).slice(0, 2)).join(' ')}` : s;
  };

  const cronDiagram = (P, hi = -1) =>
    `<div class="crong">${P.F.map(
      (f, i) => `<div class="cg ${i === hi ? 'on' : ''} ${hi >= 0 && i > hi ? 'dim' : ''}"><code>${esc(f.src)}</code><span>${t('k_f')[i]}</span><small>${LIM[i][0]}–${LIM[i][1]}</small></div>`,
    ).join('')}</div>`;

  const cron = {
    def: { e: '*/15 9-17 * * 1-5' },
    inputs: (c) =>
      row(field('e', t('k_in'), c.e, { mode: 'text' })) +
      ex([
        ['*/15 9-17 * * 1-5', { e: '*/15 9-17 * * 1-5' }],
        ['0 3 * * *', { e: '0 3 * * *' }],
        ['30 8 * * MON', { e: '30 8 * * MON' }],
        ['0 0 1 * *', { e: '0 0 1 * *' }],
        ['0 12 1,15 * *', { e: '0 12 1,15 * *' }],
        ['0 0 13 * 5', { e: '0 0 13 * 5' }],
        ['5 */2 * * *', { e: '5 */2 * * *' }],
        ['0 9 * 1-3 *', { e: '0 9 * 1-3 *' }],
        ['@weekly', { e: '@weekly' }],
        ['@reboot', { e: '@reboot' }],
      ]),
    calc(c) {
      const P = parseCron(c.e);
      if (P.error) return P;
      return { P, runs: P.reboot ? [] : nextRuns(P.F) };
    },
    quick(st) {
      const P = st.P;
      const desc = describe(P);
      if (P.reboot) return [[desc, `<p class="sum big">${esc(desc)}</p><p class="hint">${t('k_reboot')}</p>`]];
      const both = !P.F[2].star && !P.F[4].star;
      const table = `<div class="pwrap"><table class="htable"><thead><tr><th>${t('k_field')}</th><th>${t('k_expr')}</th><th>${t('k_vals')}</th></tr></thead><tbody>${P.F.map(
        (f, i) => `<tr><td>${t('k_f')[i]}</td><td class="mono"><b>${esc(f.src)}</b></td><td class="mono">${valList(i, f)}</td></tr>`,
      ).join('')}</tbody></table></div>`;
      const runs = st.runs.length ? `<ol class="runs">${st.runs.map((r) => `<li class="mono">${fmtRun(r)}</li>`).join('')}</ol>` : `<p class="msg bad">✗ ${t('k_never')}</p>`;
      const syn = `<div class="pwrap"><table class="htable"><thead><tr><th>${t('k_syntax')}</th><th>${t('k_means')}</th></tr></thead><tbody>${L()
        .k_syn.map(([k, v]) => `<tr><td class="mono"><b>${k}</b></td><td>${v}</td></tr>`)
        .join('')}</tbody></table></div>`;
      return [
        [
          P.macro ? `${P.macro} = ${P.src}` : P.src,
          cronDiagram(P) + `<p class="sum big">${esc(desc)}</p>` + (both ? `<p class="msg">⚠ ${t('k_or')}</p>` : '') + table,
        ],
        [t('k_next'), runs + `<p class="hint">${t('k_hint')}</p>`],
        [t('k_syntax'), syn],
      ];
    },
    task: (st) => (st.P.macro ? `${st.P.macro} (${st.P.src})` : st.P.src),
    steps(st) {
      const P = st.P;
      const L_ = L();
      if (P.reboot) return [{ html: board(`<div class="sum big">@reboot</div>`), text: L_.k_reboot }];
      const items = P.F.map((f, i) => ({
        line: `${L_.k_f[i]}: <code>${esc(f.src)}</code> → ${valList(i, f)}`,
        text: L_.k_sF(L_.k_f[i], esc(f.src), esc(fieldText(i, f))),
        hi: i,
      }));
      items.push({ line: !P.F[2].star && !P.F[4].star ? `${L_.k_f[2]} ∨ ${L_.k_f[4]}` : `${L_.k_f[2]} ∧ ${L_.k_f[4]}`, text: !P.F[2].star && !P.F[4].star ? L_.k_sOr : L_.k_sAnd, hi: -1 });
      items.push({ line: `<b>${esc(describe(P))}</b>`, text: L_.k_sEnd(esc(describe(P)), st.runs[0] ? fmtRun(st.runs[0]) : ''), hi: -1 });
      const intro = L_.k_s0(esc(P.src)) + (P.macro ? ' ' + L_.k_sMacro(P.macro, P.src) : '');
      return lineSteps(intro, items, (k) => cronDiagram(P, k >= 0 ? items[k].hi : -1));
    },
  };
  // #endregion

  // #region HTTP
  const CODES = [
    [100, 'Continue', 'weiter senden – der Server hat die Kopfzeilen akzeptiert', 'keep sending – the server accepted the headers'],
    [101, 'Switching Protocols', 'Protokollwechsel, z. B. auf WebSocket', 'protocol switch, e.g. to WebSocket'],
    [200, 'OK', 'alles gut, Antwort im Body', 'all good, response in the body'],
    [201, 'Created', 'neu angelegt (nach POST/PUT), Adresse im Location-Header', 'created (after POST/PUT), address in the Location header'],
    [202, 'Accepted', 'angenommen, wird später verarbeitet', 'accepted, processed later'],
    [204, 'No Content', 'erfolgreich, aber kein Body (z. B. nach DELETE)', 'success, but no body (e.g. after DELETE)'],
    [206, 'Partial Content', 'nur ein Teil (Range-Anfrage, z. B. Video-Streaming)', 'only part of it (range request, e.g. video streaming)'],
    [301, 'Moved Permanently', 'dauerhaft umgezogen – Lesezeichen und Suchmaschinen anpassen', 'moved for good – update bookmarks and search engines'],
    [302, 'Found', 'vorübergehend woanders', 'temporarily elsewhere'],
    [303, 'See Other', 'Ergebnis mit GET unter anderer Adresse abholen (nach Formular)', 'fetch the result with GET at another address (after a form)'],
    [304, 'Not Modified', 'unverändert – Browser nimmt die Kopie aus dem Cache', 'unchanged – the browser uses its cached copy'],
    [307, 'Temporary Redirect', 'vorübergehend woanders, Methode bleibt gleich', 'temporarily elsewhere, method stays the same'],
    [308, 'Permanent Redirect', 'dauerhaft woanders, Methode bleibt gleich', 'permanently elsewhere, method stays the same'],
    [400, 'Bad Request', 'Anfrage kaputt (Syntax, fehlende Felder)', 'request is broken (syntax, missing fields)'],
    [401, 'Unauthorized', 'nicht angemeldet – Login/Token fehlt', 'not logged in – login/token missing'],
    [403, 'Forbidden', 'angemeldet, aber keine Berechtigung', 'logged in, but not allowed'],
    [404, 'Not Found', 'gibt es nicht', 'does not exist'],
    [405, 'Method Not Allowed', 'diese Methode ist hier nicht erlaubt (z. B. DELETE)', 'this method is not allowed here (e.g. DELETE)'],
    [408, 'Request Timeout', 'Anfrage kam zu langsam', 'request took too long to arrive'],
    [409, 'Conflict', 'Konflikt mit dem aktuellen Zustand (z. B. gleichzeitige Änderung)', 'conflict with the current state (e.g. concurrent edit)'],
    [410, 'Gone', 'gab es mal, ist endgültig weg', 'existed once, gone for good'],
    [413, 'Content Too Large', 'Upload zu gross', 'upload too large'],
    [415, 'Unsupported Media Type', 'falsches Format (Content-Type)', 'wrong format (Content-Type)'],
    [418, "I'm a teapot", 'Scherz-Code aus RFC 2324 – ich bin eine Teekanne', 'joke code from RFC 2324 – I am a teapot'],
    [422, 'Unprocessable Content', 'Format stimmt, Inhalt ist ungültig (Validierung)', 'format is fine, content is invalid (validation)'],
    [429, 'Too Many Requests', 'zu viele Anfragen – Rate-Limit, später nochmal', 'too many requests – rate limit, try later'],
    [500, 'Internal Server Error', 'Fehler im Server-Code', 'error in the server code'],
    [501, 'Not Implemented', 'Funktion gibt es auf dem Server nicht', 'the server does not support this'],
    [502, 'Bad Gateway', 'Proxy bekam vom Server dahinter eine ungültige Antwort', 'proxy got an invalid answer from the server behind it'],
    [503, 'Service Unavailable', 'überlastet oder Wartung', 'overloaded or under maintenance'],
    [504, 'Gateway Timeout', 'Proxy wartete zu lange auf den Server dahinter', 'proxy waited too long for the server behind it'],
  ];
  const METHODS = [
    ['GET', 1, 1, 0, 'Daten holen', 'fetch data'],
    ['HEAD', 1, 1, 0, 'wie GET, nur die Kopfzeilen', 'like GET, headers only'],
    ['OPTIONS', 1, 1, 0, 'erlaubte Methoden abfragen (CORS)', 'ask which methods are allowed (CORS)'],
    ['POST', 0, 0, 1, 'Neues anlegen / Aktion auslösen', 'create something / trigger an action'],
    ['PUT', 0, 1, 1, 'ganz ersetzen (oder anlegen)', 'replace completely (or create)'],
    ['PATCH', 0, 0, 1, 'teilweise ändern', 'change partly'],
    ['DELETE', 0, 1, 0, 'löschen', 'delete'],
  ];
  const http = {
    def: { q: '' },
    inputs: (c) =>
      row(field('q', t('h_in'), c.q, { mode: 'text', ph: '404, redirect, 5xx …' })) +
      ex([['2xx', { q: '2xx' }], ['3xx', { q: '3xx' }], ['4xx', { q: '4xx' }], ['5xx', { q: '5xx' }], ['404', { q: '404' }], ['Login', { q: 'login' }], ['Cache', { q: 'cache' }], ['✕', { q: '' }]]),
    calc(c) {
      const q = String(c.q).trim().toLowerCase();
      const cls = q.match(/^([1-5])xx$/);
      const list = CODES.filter((r) => (cls ? String(r[0])[0] === cls[1] : !q || String(r[0]).startsWith(q) || r.slice(1).join(' ').toLowerCase().includes(q)));
      return { list };
    },
    quick(st) {
      const L_ = L();
      const cls = `<div class="pwrap"><table class="htable"><tbody>${[1, 2, 3, 4, 5].map((k) => `<tr><td class="mono"><b>${k}xx</b></td><td>${L_.h_cls[k]}</td></tr>`).join('')}</tbody></table></div>`;
      const list = st.list.length
        ? `<div class="pwrap"><table class="htable"><thead><tr><th>${t('h_code')}</th><th>${t('h_name')}</th><th>${t('h_what')}</th></tr></thead><tbody>${st.list
            .map((r) => `<tr><td class="mono"><b>${r[0]}</b></td><td>${esc(r[1])}</td><td>${de() ? r[2] : r[3]}</td></tr>`)
            .join('')}</tbody></table></div>`
        : `<p class="hint">${t('h_none')}</p>`;
      const meth = `<div class="pwrap"><table class="htable"><thead><tr><th>${t('h_m')}</th><th>${t('h_safe')}</th><th>${t('h_idem')}</th><th>${t('h_body')}</th><th>${t('h_what')}</th></tr></thead><tbody>${METHODS.map(
        (m) => `<tr><td class="mono"><b>${m[0]}</b></td><td>${yes(m[1])}</td><td>${yes(m[2])}</td><td>${yes(m[3])}</td><td>${de() ? m[4] : m[5]}</td></tr>`,
      ).join('')}</tbody></table></div><p class="hint">${t('h_mHint')}</p>`;
      return [
        [`${st.list.length} / ${CODES.length} ${t('h_code')}s`, cls + list],
        [t('h_meth'), meth],
      ];
    },
  };
  // #endregion

  const lab = TVLab({ store: 'tv-sys', glyph: '$', strings: STRINGS, modes: { chmod, cron, http } });
  window.SysLab = Object.assign(lab, { parsePerm, octal, lsStr, symCmd, parseCron, nextRuns, describe });
})();
