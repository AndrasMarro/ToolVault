/* Logic Lab · Boolesche Algebra mit Rechenweg.
   Modi: Ausdruck → Wahrheitstabelle, KV-Diagramm, Minimalform · Wahrheitstabelle anklicken → Formel · Äquivalenz zweier Ausdrücke.
   Minimierung: Quine-McCluskey + kleinste Überdeckung (bis 6 Variablen). */
(() => {
  'use strict';
  const { esc } = TV;
  const { seg, labeled, ex, row, field, board, line, orow, outs } = TVLab;
  const t = TV.t;
  const de = () => TV.lang === 'de';

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'Logic Lab',
      kicker: '// logic lab · boolesche algebra · kv · dnf',
      title: 'Logic <span class="accent">Lab</span>',
      lead: 'Boolesche Ausdrücke auswerten: Wahrheitstabelle Spalte für Spalte, KV-Diagramm mit Blöcken, kanonische und minimale DNF/KNF, Äquivalenz prüfen – oder umgekehrt aus einer Wahrheitstabelle die Formel finden.',
      m_expr: 'Ausdruck',
      m_table: 'Wahrheitstabelle',
      m_eq: 'Äquivalenz',
      f: 'Ausdruck f',
      g: 'Ausdruck g',
      nota: 'Schreibweise',
      n: 'Variablen',
      hint_ops: 'Erlaubt: Variablen A–Z · NICHT ¬ ! ~ oder A\' · UND ∧ & · * oder einfach AB · ODER ∨ | + · XOR ⊕ ^ · → -> · ↔ <-> · NAND NOR · 0 1 · Klammern.',
      hint_click: 'Klicke in die Spalte f, um 0 → 1 → x (egal) → 0 umzuschalten. „x“ darf die Minimierung frei als 0 oder 1 nehmen.',
      e_parse: (p) => `Ausdruck nicht verstanden${p ? ` (bei „${p}“)` : ''}. Klammern und Operatoren prüfen.`,
      e_empty: 'Bitte einen Ausdruck eingeben, z. B. (A ∧ B) ∨ ¬C.',
      e_vars: 'Höchstens 6 verschiedene Variablen.',
      minDnf: 'Minimale DNF',
      minKnf: 'Minimale KNF',
      canDnf: 'Kanonische DNF',
      canKnf: 'Kanonische KNF',
      prop: 'Eigenschaft',
      taut: 'Tautologie – immer wahr',
      contra: 'Widerspruch – nie wahr',
      sat: (k, n) => `erfüllbar – ${k} von ${n} Zeilen wahr`,
      table: 'Wahrheitstabelle',
      kv: 'KV-Diagramm',
      kvNo: 'Ein KV-Diagramm gibt es hier nur für 2 bis 4 Variablen – die Minimalform kommt aus dem Quine-McCluskey-Verfahren.',
      groups: 'Blöcke',
      same: '✓ f und g sind äquivalent – sie haben in jeder Zeile denselben Wert.',
      diff: (k) => `✗ f und g sind nicht äquivalent – sie unterscheiden sich in ${k} ${k === 1 ? 'Zeile' : 'Zeilen'} (mit ✗ markiert).`,
      parsed: 'Mit allen Klammern',
      // Rechenweg
      s_intro: (v) => `Der Ausdruck wird nach Vorrang gelesen: <b>¬ vor ∧ vor ⊕ vor ∨ vor → vor ↔</b> (wie „Punkt vor Strich“). Variablen: <b>${v}</b>.`,
      s_vars: (n, r) => `${n} ${n === 1 ? 'Variable' : 'Variablen'} → 2${'<sup>' + n + '</sup>'} = <b>${r} Zeilen</b>. Die Eingänge werden wie beim Binärzählen ausgefüllt: von 0 bis ${r - 1}.`,
      s_col: (c, rule) => `Spalte <b>${c}</b>: ${rule}`,
      s_min: (l) => `<b>Minterme</b> sind die Zeilen mit f = 1: Σm(${l}). Jede Zeile wird zu einem UND-Term (Variable mit 0 → verneint). Alle Terme mit ODER verbunden ergeben die <b>kanonische DNF</b>.`,
      s_max: (l) => `<b>Maxterme</b> sind die Zeilen mit f = 0: Πm(${l}). Jede Zeile wird zu einer ODER-Klausel (Variable mit 1 → verneint). Alle Klauseln mit UND verbunden ergeben die <b>kanonische KNF</b>.`,
      s_none1: 'Es gibt keine Zeile mit f = 1 – f ist immer 0 (Widerspruch). Die minimale Form ist einfach <b>0</b>.',
      s_none0: 'Es gibt keine Zeile mit f = 0 – f ist immer 1 (Tautologie). Die minimale Form ist einfach <b>1</b>.',
      s_kv: 'Die Werte ins <b>KV-Diagramm</b> übertragen. Die Achsen sind im Gray-Code beschriftet (00, 01, 11, 10): Nachbarfelder unterscheiden sich in genau einer Variablen – auch über den Rand hinweg.',
      s_grp: (j, k, cells, keep, drop, term) => `Block ${j}: <b>${k} Felder</b> (${cells}). Gleich bleiben ${keep || '–'}; ${drop ? `<b>${drop}</b> ändert sich und fällt weg` : 'nichts fällt weg'} → Term <b>${term}</b>.`,
      s_grpRule: 'Regel: Blöcke enthalten 1, 2, 4, 8 … Felder, so gross und so wenige wie möglich, jede 1 muss in mindestens einem Block liegen (x darf mit).',
      s_qm: (k) => `<b>Quine-McCluskey:</b> Minterme mit genau einem unterschiedlichen Bit werden immer wieder zusammengefasst (– = egal). Was sich nicht weiter zusammenfassen lässt, ist ein <b>Primimplikant</b>. Hier: ${k}.`,
      s_ess: (l) => `<b>Wesentliche</b> Primimplikanten (decken einen Minterm als einzige ab): ${l || 'keine'}. Danach mit möglichst wenigen weiteren alle Einsen abdecken.`,
      s_res: (d, k) => `Ergebnis: <b>minimale DNF</b> f = ${d}. Zum Vergleich die <b>minimale KNF</b> f = ${k} (gleiches Verfahren mit den Nullen).`,
      s_eqF: 'Zuerst die Spalte für f ausrechnen.',
      s_eqG: 'Dann die Spalte für g.',
      rule: {
        NOT: 'NICHT dreht den Wert um.',
        AND: 'UND ist nur 1, wenn beide Seiten 1 sind.',
        OR: 'ODER ist 1, sobald mindestens eine Seite 1 ist.',
        XOR: 'XOR (exklusives ODER) ist 1, wenn genau eine Seite 1 ist.',
        NAND: 'NAND (NICHT UND) ist nur 0, wenn beide Seiten 1 sind.',
        NOR: 'NOR (NICHT ODER) ist nur 1, wenn beide Seiten 0 sind.',
        IMP: 'Die Implikation → ist nur 0, wenn links 1 und rechts 0 steht (aus Wahrem folgt nie Falsches).',
        EQ: 'Die Äquivalenz ↔ ist 1, wenn beide Seiten gleich sind.',
      },
    },
    en: {
      pageTitle: 'Logic Lab',
      kicker: '// logic lab · boolean algebra · k-map · dnf',
      title: 'Logic <span class="accent">Lab</span>',
      lead: 'Evaluate Boolean expressions: truth table column by column, Karnaugh map with groups, canonical and minimal DNF/CNF, equivalence checks – or find the formula from a truth table.',
      m_expr: 'Expression',
      m_table: 'Truth table',
      m_eq: 'Equivalence',
      f: 'Expression f',
      g: 'Expression g',
      nota: 'Notation',
      n: 'Variables',
      hint_ops: "Allowed: variables A–Z · NOT ¬ ! ~ or A' · AND ∧ & · * or just AB · OR ∨ | + · XOR ⊕ ^ · → -> · ↔ <-> · NAND NOR · 0 1 · brackets.",
      hint_click: 'Click in column f to cycle 0 → 1 → x (don’t care) → 0. Minimisation may treat “x” as 0 or 1.',
      e_parse: (p) => `Expression not understood${p ? ` (at “${p}”)` : ''}. Check brackets and operators.`,
      e_empty: 'Please enter an expression, e.g. (A ∧ B) ∨ ¬C.',
      e_vars: 'At most 6 different variables.',
      minDnf: 'Minimal DNF',
      minKnf: 'Minimal CNF',
      canDnf: 'Canonical DNF',
      canKnf: 'Canonical CNF',
      prop: 'Property',
      taut: 'tautology – always true',
      contra: 'contradiction – never true',
      sat: (k, n) => `satisfiable – ${k} of ${n} rows true`,
      table: 'Truth table',
      kv: 'Karnaugh map',
      kvNo: 'A Karnaugh map is only shown for 2 to 4 variables – the minimal form comes from the Quine-McCluskey method.',
      groups: 'Groups',
      same: '✓ f and g are equivalent – they have the same value in every row.',
      diff: (k) => `✗ f and g are not equivalent – they differ in ${k} ${k === 1 ? 'row' : 'rows'} (marked ✗).`,
      parsed: 'Fully bracketed',
      s_intro: (v) => `The expression is read by precedence: <b>¬ before ∧ before ⊕ before ∨ before → before ↔</b> (like “times before plus”). Variables: <b>${v}</b>.`,
      s_vars: (n, r) => `${n} ${n === 1 ? 'variable' : 'variables'} → 2${'<sup>' + n + '</sup>'} = <b>${r} rows</b>. The inputs are filled in like counting in binary: from 0 to ${r - 1}.`,
      s_col: (c, rule) => `Column <b>${c}</b>: ${rule}`,
      s_min: (l) => `<b>Minterms</b> are the rows with f = 1: Σm(${l}). Each row becomes an AND term (variable with 0 → negated). OR-ing all terms gives the <b>canonical DNF</b>.`,
      s_max: (l) => `<b>Maxterms</b> are the rows with f = 0: Πm(${l}). Each row becomes an OR clause (variable with 1 → negated). AND-ing all clauses gives the <b>canonical CNF</b>.`,
      s_none1: 'No row has f = 1 – f is always 0 (contradiction). The minimal form is simply <b>0</b>.',
      s_none0: 'No row has f = 0 – f is always 1 (tautology). The minimal form is simply <b>1</b>.',
      s_kv: 'Copy the values into the <b>Karnaugh map</b>. The axes use Gray code (00, 01, 11, 10): neighbouring cells differ in exactly one variable – across the edges too.',
      s_grp: (j, k, cells, keep, drop, term) => `Group ${j}: <b>${k} cells</b> (${cells}). Constant: ${keep || '–'}; ${drop ? `<b>${drop}</b> changes and drops out` : 'nothing drops out'} → term <b>${term}</b>.`,
      s_grpRule: 'Rule: groups contain 1, 2, 4, 8 … cells, as large and as few as possible, every 1 must be in at least one group (x may join).',
      s_qm: (k) => `<b>Quine-McCluskey:</b> minterms that differ in exactly one bit are merged again and again (– = don’t care). What cannot be merged further is a <b>prime implicant</b>. Here: ${k}.`,
      s_ess: (l) => `<b>Essential</b> prime implicants (the only one covering some minterm): ${l || 'none'}. Then cover the remaining ones with as few as possible.`,
      s_res: (d, k) => `Result: <b>minimal DNF</b> f = ${d}. For comparison the <b>minimal CNF</b> f = ${k} (same method on the zeros).`,
      s_eqF: 'First compute the column for f.',
      s_eqG: 'Then the column for g.',
      rule: {
        NOT: 'NOT flips the value.',
        AND: 'AND is only 1 when both sides are 1.',
        OR: 'OR is 1 as soon as at least one side is 1.',
        XOR: 'XOR (exclusive OR) is 1 when exactly one side is 1.',
        NAND: 'NAND (NOT AND) is only 0 when both sides are 1.',
        NOR: 'NOR (NOT OR) is only 1 when both sides are 0.',
        IMP: 'The implication → is only 0 when the left is 1 and the right is 0 (truth never implies falsehood).',
        EQ: 'The equivalence ↔ is 1 when both sides are equal.',
      },
    },
  };
  const L = () => STRINGS[TV.lang] || STRINGS.en;
  // #endregion

  // #region Parser
  const OPS = [
    ['<->', 'EQ'], ['<=>', 'EQ'], ['↔', 'EQ'], ['⇔', 'EQ'], ['≡', 'EQ'],
    ['->', 'IMP'], ['=>', 'IMP'], ['→', 'IMP'], ['⇒', 'IMP'],
    ['&&', 'AND'], ['||', 'OR'], ['∧', 'AND'], ['&', 'AND'], ['·', 'AND'], ['*', 'AND'], ['⋅', 'AND'],
    ['∨', 'OR'], ['|', 'OR'], ['+', 'OR'], ['⊕', 'XOR'], ['^', 'XOR'], ['⊼', 'NAND'], ['↑', 'NAND'], ['⊽', 'NOR'], ['↓', 'NOR'],
    ['¬', 'NOT'], ['!', 'NOT'], ['~', 'NOT'], ["'", 'POST'], ['’', 'POST'], ['̅', 'POST'],
    ['(', '('], [')', ')'], ['[', '('], [']', ')'], ['0', 'C0'], ['1', 'C1'],
  ];
  const WORDS = { AND: 'AND', UND: 'AND', OR: 'OR', ODER: 'OR', NOT: 'NOT', NICHT: 'NOT', XOR: 'XOR', NAND: 'NAND', NOR: 'NOR', TRUE: 'C1', FALSE: 'C0', WAHR: 'C1', FALSCH: 'C0' };
  function tokenize(s) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      if (/\s/.test(s[i])) {
        i++;
        continue;
      }
      const w = s.slice(i).match(/^[A-Za-z]+/);
      if (w) {
        const W = w[0].toUpperCase();
        if (WORDS[W]) out.push({ t: WORDS[W], at: i });
        else for (const ch of w[0]) out.push({ t: 'VAR', v: ch, at: i });
        i += w[0].length;
        continue;
      }
      const op = OPS.find(([o]) => s.startsWith(o, i));
      if (!op) throw { at: i };
      out.push({ t: op[1], at: i });
      i += op[0].length;
    }
    return out;
  }
  function parse(src) {
    const s = String(src).trim();
    if (!s) return { error: t('e_empty') };
    let toks;
    let pos = 0;
    const near = (at) => esc(s.slice(at, at + 6));
    try {
      toks = tokenize(s);
      const peek = () => toks[pos] && toks[pos].t;
      const bin = (op, a, b) => ({ t: 'bin', op, a, b });
      const pAtom = () => {
        const k = toks[pos++];
        if (!k) throw { at: s.length };
        if (k.t === 'VAR') return { t: 'var', v: k.v };
        if (k.t === 'C0' || k.t === 'C1') return { t: 'const', v: k.t === 'C1' ? 1 : 0 };
        if (k.t === '(') {
          const e = pEq();
          if (!toks[pos] || toks[pos].t !== ')') throw { at: toks[pos] ? toks[pos].at : s.length };
          pos++;
          return e;
        }
        throw { at: k.at };
      };
      const post = (n) => {
        while (peek() === 'POST') pos++, (n = { t: 'not', a: n });
        return n;
      };
      const pNot = () => (peek() === 'NOT' ? (pos++, { t: 'not', a: pNot() }) : post(pAtom()));
      const pAnd = () => {
        let a = pNot();
        for (;;) {
          const k = peek();
          if (k === 'AND' || k === 'NAND') pos++, (a = bin(k, a, pNot()));
          else if (k === 'VAR' || k === 'C0' || k === 'C1' || k === '(' || k === 'NOT') a = bin('AND', a, pNot());
          else return a;
        }
      };
      const pXor = () => {
        let a = pAnd();
        while (peek() === 'XOR') pos++, (a = bin('XOR', a, pAnd()));
        return a;
      };
      const pOr = () => {
        let a = pXor();
        while (peek() === 'OR' || peek() === 'NOR') {
          const op = toks[pos++].t;
          a = bin(op, a, pXor());
        }
        return a;
      };
      const pImp = () => {
        const a = pOr();
        return peek() === 'IMP' ? (pos++, bin('IMP', a, pImp())) : a;
      };
      function pEq() {
        let a = pImp();
        while (peek() === 'EQ') pos++, (a = bin('EQ', a, pImp()));
        return a;
      }
      const ast = pEq();
      if (pos < toks.length) throw { at: toks[pos].at };
      return { ast };
    } catch (e) {
      return { error: t('e_parse', e && e.at !== undefined ? near(e.at) : '') };
    }
  }
  const FN = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), IMP: (a, b) => (1 - a) | b, EQ: (a, b) => (a === b ? 1 : 0) };
  const evalAst = (n, env) => (n.t === 'var' ? env[n.v] : n.t === 'const' ? n.v : n.t === 'not' ? 1 - evalAst(n.a, env) : FN[n.op](evalAst(n.a, env), evalAst(n.b, env)));
  function varsOf(n, set = new Set()) {
    if (n.t === 'var') set.add(n.v);
    if (n.a) varsOf(n.a, set);
    if (n.b) varsOf(n.b, set);
    return set;
  }
  // #endregion

  // #region Schreibweisen
  const SYM = {
    math: { AND: ' ∧ ', OR: ' ∨ ', XOR: ' ⊕ ', NAND: ' ⊼ ', NOR: ' ⊽ ', IMP: ' → ', EQ: ' ↔ ', NOT: '¬' },
    school: { AND: '·', OR: ' + ', XOR: ' ⊕ ', NAND: ' ⊼ ', NOR: ' ⊽ ', IMP: ' → ', EQ: ' ↔ ', NOT: '¬' },
    code: { AND: ' && ', OR: ' || ', XOR: ' ^ ', NAND: ' NAND ', NOR: ' NOR ', IMP: ' -> ', EQ: ' == ', NOT: '!' },
  };
  const PREC = { EQ: 1, IMP: 2, OR: 3, NOR: 3, XOR: 4, AND: 5, NAND: 5 };
  const ASSOC = { AND: 1, OR: 1, XOR: 1, EQ: 1 };
  /** Ausdruck als Text/HTML; html=true erlaubt den Überstrich der Schul-Schreibweise */
  function fmt(n, no = 'math', html = true, pp = 0, side = '') {
    if (n.t === 'var') return esc(n.v);
    if (n.t === 'const') return String(n.v);
    if (n.t === 'not') {
      if (no === 'school' && html) return `<span class="ovl">${fmt(n.a, no, html, 0)}</span>`;
      return SYM[no].NOT + fmt(n.a, no, html, 6);
    }
    const p = PREC[n.op];
    let s = fmt(n.a, no, html, p, 'l') + SYM[no][n.op] + fmt(n.b, no, html, p, 'r');
    const par = p < pp || (p === pp && ((side === 'r' && !ASSOC[n.op]) || (side === 'l' && n.op === 'IMP') || (no === 'code' && pp)));
    if (no === 'code' && pp && p !== pp) return `(${s})`;
    return par ? `(${s})` : s;
  }
  /** Volle Klammerung zum Zeigen der Lese-Reihenfolge */
  const full = (n) => (n.t === 'var' ? n.v : n.t === 'const' ? String(n.v) : n.t === 'not' ? '¬' + full(n.a) : `(${full(n.a)}${SYM.math[n.op]}${full(n.b)})`);
  // #endregion

  // #region Quine-McCluskey
  const pop = (x) => x.toString(2).replace(/0/g, '').length;
  const coversM = (p, m) => (m & p.mask) === p.val;
  function primes(n, ones, dc) {
    const fullM = (1 << n) - 1;
    let cur = new Map();
    for (const m of [...ones, ...dc]) cur.set(`${fullM},${m}`, { mask: fullM, val: m });
    const out = new Map();
    while (cur.size) {
      const arr = [...cur.values()];
      const next = new Map();
      const used = new Set();
      for (let i = 0; i < arr.length; i++)
        for (let j = i + 1; j < arr.length; j++) {
          const a = arr[i];
          const b = arr[j];
          if (a.mask !== b.mask) continue;
          const d = a.val ^ b.val;
          if (!d || d & (d - 1)) continue;
          const mask = a.mask & ~d;
          next.set(`${mask},${a.val & mask}`, { mask, val: a.val & mask });
          used.add(i);
          used.add(j);
        }
      arr.forEach((a, i) => !used.has(i) && out.set(`${a.mask},${a.val}`, a));
      cur = next;
    }
    return [...out.values()];
  }
  /** Kleinste Überdeckung: wesentliche zuerst, Rest exakt (bis 20 Kandidaten), sonst gierig */
  function cover(ones, pis) {
    if (!ones.length) return { pick: [], ess: [] };
    const by = (m) => pis.filter((p) => coversM(p, m));
    const ess = [...new Set(ones.map(by).filter((l) => l.length === 1).map((l) => l[0]))];
    const left = ones.filter((m) => !ess.some((p) => coversM(p, m)));
    if (!left.length) return { pick: ess, ess };
    const cand = pis.filter((p) => !ess.includes(p) && left.some((m) => coversM(p, m)));
    const cost = (set) => set.reduce((s, p) => s + pop(p.mask), 0);
    if (cand.length <= 20) {
      for (let k = 1; k <= cand.length; k++) {
        let best = null;
        const rec = (start, chosen) => {
          if (chosen.length === k) {
            if (left.every((m) => chosen.some((p) => coversM(p, m))) && (!best || cost(chosen) < cost(best))) best = chosen.slice();
            return;
          }
          for (let i = start; i < cand.length; i++) chosen.push(cand[i]), rec(i + 1, chosen), chosen.pop();
        };
        rec(0, []);
        if (best) return { pick: [...ess, ...best], ess };
      }
    }
    // ponytail: gierig bei sehr vielen Primimplikanten – nicht garantiert minimal, kommt bis 6 Variablen kaum vor
    const pick = ess.slice();
    let rest = left.slice();
    while (rest.length) {
      const p = cand.reduce((a, b) => (rest.filter((m) => coversM(b, m)).length > rest.filter((m) => coversM(a, m)).length ? b : a));
      pick.push(p);
      rest = rest.filter((m) => !coversM(p, m));
    }
    return { pick, ess };
  }
  // Implikanten als AST, damit alle Schreibweisen funktionieren
  const lit = (v, pos) => (pos ? { t: 'var', v } : { t: 'not', a: { t: 'var', v } });
  const chain = (op, list, empty) => (list.length ? list.reduce((a, b) => ({ t: 'bin', op, a, b })) : { t: 'const', v: empty });
  const termAst = (p, vars) => chain('AND', vars.map((v, i) => [v, 1 << (vars.length - 1 - i)]).filter(([, b]) => p.mask & b).map(([v, b]) => lit(v, p.val & b)), 1);
  const clauseAst = (p, vars) => chain('OR', vars.map((v, i) => [v, 1 << (vars.length - 1 - i)]).filter(([, b]) => p.mask & b).map(([v, b]) => lit(v, !(p.val & b))), 0);
  const dnfAst = (ps, vars) => chain('OR', ps.map((p) => termAst(p, vars)), 0);
  const knfAst = (ps, vars) => chain('AND', ps.map((p) => clauseAst(p, vars)), 1);
  const imStr = (p, n) => Array.from({ length: n }, (_, i) => (p.mask & (1 << (n - 1 - i)) ? (p.val >> (n - 1 - i)) & 1 : '–')).join('');
  /** Alle Kennzahlen aus der Ausgabespalte (0/1/x) */
  function analyse(vars, outCol) {
    const n = vars.length;
    const R = 1 << n;
    const ones = [];
    const zeros = [];
    const dc = [];
    for (let m = 0; m < R; m++) (outCol[m] === 1 ? ones : outCol[m] === 0 ? zeros : dc).push(m);
    const pis = primes(n, ones, dc);
    const cv = cover(ones, pis);
    const pisZ = primes(n, zeros, dc);
    const cz = cover(zeros, pisZ);
    const minD = ones.length ? (zeros.length ? dnfAst(cv.pick, vars) : { t: 'const', v: 1 }) : { t: 'const', v: 0 };
    const minK = zeros.length ? (ones.length ? knfAst(cz.pick, vars) : { t: 'const', v: 0 }) : { t: 'const', v: 1 };
    const minterm = (m) => ({ mask: R - 1, val: m });
    return {
      vars, n, R, out: outCol, ones, zeros, dc, pis, ess: cv.ess, pick: ones.length && zeros.length ? cv.pick : [],
      minD, minK,
      canD: ones.length ? dnfAst(ones.map(minterm), vars) : { t: 'const', v: 0 },
      canK: zeros.length ? knfAst(zeros.map(minterm), vars) : { t: 'const', v: 1 },
    };
  }
  // #endregion

  // #region Darstellung
  const HUES = [210, 30, 130, 300, 0, 170, 60, 260];
  const gcol = (j) => `hsl(${HUES[j % HUES.length]} 75% 58%)`;
  const badge = (j) => `<i class="gb" style="--g:${gcol(j)}">${j + 1}</i>`;
  /** Wahrheitstabelle; cols = [{lab, vals, cls}] nach den Variablen */
  function truth(A, cols, o = {}) {
    const { vars, R } = A;
    const upto = o.upto ?? cols.length;
    const head = `<tr>${vars.map((v) => `<th class="tv">${esc(v)}</th>`).join('')}${cols.map((c, i) => `<th class="${i === upto - 1 && o.fresh ? 'fresh' : ''} ${c.cls || ''}">${c.lab}</th>`).join('')}${o.mark ? '<th></th>' : ''}</tr>`;
    let body = '';
    for (let m = 0; m < R; m++) {
      const bits = vars.map((_, i) => (m >> (vars.length - 1 - i)) & 1);
      const hl = o.hl && o.hl(m);
      body += `<tr class="${hl ? 'hl' : ''}"><th class="mi">${m}</th>${bits.map((b) => `<td class="tv">${o.noVars ? '' : b}</td>`).join('')}${cols
        .map((c, i) => {
          const v = c.vals[m];
          const txt = i < upto ? (v === 2 ? 'x' : v) : '';
          return `<td class="${c.cls || ''} ${v === 1 && i < upto ? 'one' : ''} ${i === upto - 1 && o.fresh ? 'fresh' : ''}" ${c.click ? `data-tcell="${m}" role="button" tabindex="0"` : ''}>${txt}</td>`;
        })
        .join('')}${o.mark ? `<td class="mk">${o.mark(m) || ''}</td>` : ''}</tr>`;
    }
    return `<div class="pwrap"><table class="htable ttab"><thead><tr><th class="mi">m</th>${head.slice(4)}</thead><tbody>${body}</tbody></table></div>`;
  }
  const GRAY = { 1: [0, 1], 2: [0, 1, 3, 2] };
  /** KV-Diagramm (2–4 Variablen); groups = Implikanten, bis upto sichtbar */
  function kvMap(A, groups = [], upto = groups.length, showVals = true) {
    const { vars, n } = A;
    const cb = Math.ceil(n / 2);
    const rb = n - cb;
    const cv = vars.slice(0, cb).join('');
    const rv = vars.slice(cb).join('');
    const cols = GRAY[cb];
    const rows = GRAY[rb];
    const bits = (x, k) => x.toString(2).padStart(k, '0');
    let h = `<table class="kv"><tr><th class="kvc">${esc(rv)} \\ ${esc(cv)}</th>${cols.map((c) => `<th>${bits(c, cb)}</th>`).join('')}</tr>`;
    for (const r of rows) {
      h += `<tr><th>${bits(r, rb)}</th>`;
      for (const c of cols) {
        const m = (c << rb) | r;
        const v = A.out[m];
        const gs = groups.slice(0, upto).map((p, j) => (coversM(p, m) ? j : -1)).filter((j) => j >= 0);
        const shadow = gs.map((j, k) => `inset 0 0 0 ${3 + k * 3}px ${gcol(j)}`).join(',');
        h += `<td class="${v === 1 && showVals ? 'one' : ''}" style="${shadow ? 'box-shadow:' + shadow : ''}"><small>m${m}</small><b>${showVals ? (v === 2 ? 'x' : v) : ''}</b><span class="gbs">${gs.map(badge).join('')}</span></td>`;
      }
      h += '</tr>';
    }
    return `<div class="kvwrap">${h}</table></div>`;
  }
  /** Teilausdrücke für die Spalten (postorder, ohne Duplikate) */
  function subCols(ast) {
    const list = [];
    const seen = new Set();
    const walk = (n) => {
      if (n.t === 'var' || n.t === 'const') return;
      if (n.a) walk(n.a);
      if (n.b) walk(n.b);
      const k = full(n);
      if (!seen.has(k)) seen.add(k), list.push(n);
    };
    walk(ast);
    if (list.length <= 8) return list;
    return [ast.a, ast.b, ast].filter((x) => x && x.t !== 'var' && x.t !== 'const');
  }
  const opOf = (n) => (n.t === 'not' ? 'NOT' : n.op);
  const notaSeg = (c) => labeled(t('nota'), seg('nota', [['math', '∧ ∨ ¬'], ['school', '· + ‾'], ['code', '&& || !']], c.nota));
  const res = (ast, c) => `<span class="fx">${fmt(ast, c.nota)}</span>`;
  const copyTxt = (ast, c) => fmt(ast, c.nota === 'code' ? 'code' : 'math', false);
  const propOf = (A) => (!A.ones.length ? t('contra') : !A.zeros.length && !A.dc.length ? t('taut') : t('sat', A.ones.length, A.R));
  const mList = (l) => (l.length ? l.join(', ') : '–');

  /** Ergebnis-Box (gemeinsam für Ausdruck und Tabelle) */
  function resultRows(A, c) {
    const short = (ast, l) => (l.length > 16 ? `<span class="hint">Σ ${l.length} Terme</span>` : res(ast, c));
    return outs([
      orow(t('minDnf'), res(A.minD, c), '', copyTxt(A.minD, c), true),
      orow(t('minKnf'), res(A.minK, c), '', copyTxt(A.minK, c)),
      orow(t('canDnf'), short(A.canD, A.ones), `Σm(${mList(A.ones)})${A.dc.length ? ` + d(${A.dc.join(', ')})` : ''}`, copyTxt(A.canD, c)),
      orow(t('canKnf'), short(A.canK, A.zeros), `Πm(${mList(A.zeros)})`, copyTxt(A.canK, c)),
      orow(t('prop'), propOf(A)),
    ]);
  }
  const kvBox = (A) => [t('kv'), A.n >= 2 && A.n <= 4 ? kvMap(A, A.pick) + groupLegend(A) : `<p class="hint">${t('kvNo')}</p>${piTable(A)}`];
  const groupLegend = (A) => (A.pick.length ? `<div class="glist">${A.pick.map((p, j) => `<span>${badge(j)} ${fmt(termAst(p, A.vars), 'math')}</span>`).join('')}</div>` : '');
  const piTable = (A) =>
    A.pis.length
      ? `<div class="pwrap"><table class="htable"><thead><tr><th>${de() ? 'Primimplikant' : 'Prime implicant'}</th><th>${A.vars.join('')}</th><th>${de() ? 'deckt' : 'covers'}</th><th></th></tr></thead><tbody>${A.pis
          .map((p) => `<tr class="${A.pick.includes(p) ? 'hl' : ''}"><td>${fmt(termAst(p, A.vars), 'math')}</td><td class="mono">${imStr(p, A.n)}</td><td class="mono">${A.ones.filter((m) => coversM(p, m)).join(', ')}</td><td>${A.ess.includes(p) ? (de() ? 'wesentlich' : 'essential') : A.pick.includes(p) ? '✓' : ''}</td></tr>`)
          .join('')}</tbody></table></div>`
      : '';
  /** Rechenweg-Schritte ab der fertigen Tabelle (Minterme → KV → Ergebnis) */
  function analysisSteps(A, c, tableCols) {
    const L_ = L();
    const s = [];
    const tb = (o) => truth(A, tableCols, o);
    if (!A.ones.length || (!A.zeros.length && !A.dc.length)) {
      s.push({ html: board(tb({})), text: A.ones.length ? L_.s_none0 : L_.s_none1 });
      return s;
    }
    s.push({ html: board(tb({ hl: (m) => A.out[m] === 1 }) + line(res(A.canD, c), true)), text: L_.s_min(mList(A.ones)) });
    s.push({ html: board(tb({ hl: (m) => A.out[m] === 0 }) + line(res(A.canK, c), true)), text: L_.s_max(mList(A.zeros)) });
    if (A.n >= 2 && A.n <= 4) {
      s.push({ html: board(kvMap(A, [])), text: L_.s_kv + ' ' + L_.s_grpRule });
      A.pick.forEach((p, j) => {
        const cells = [...A.ones, ...A.dc].filter((m) => coversM(p, m)).sort((a, b) => a - b);
        const bit = (i) => 1 << (A.n - 1 - i);
        const keep = A.vars.map((v, i) => (p.mask & bit(i) ? `${v}=${p.val & bit(i) ? 1 : 0}` : '')).filter(Boolean).join(', ');
        const drop = A.vars.filter((_, i) => !(p.mask & bit(i))).join(', ');
        s.push({ html: board(kvMap(A, A.pick, j + 1) + line(res(dnfAst(A.pick.slice(0, j + 1), A.vars), c), true)), text: L_.s_grp(j + 1, cells.length, cells.map((m) => 'm' + m).join(', '), keep, drop, fmt(termAst(p, A.vars), c.nota)) });
      });
    } else {
      s.push({ html: board(piTable(A)), text: L_.s_qm(A.pis.length) });
      s.push({ html: board(piTable(A)), text: L_.s_ess(A.ess.map((p) => fmt(termAst(p, A.vars), c.nota)).join(', ')) });
    }
    s.push({ html: board(line(`f = ${res(A.minD, c)}`, true) + line(`f = ${res(A.minK, c)}`)), text: L_.s_res(fmt(A.minD, c.nota), fmt(A.minK, c.nota)) });
    return s;
  }
  // #endregion

  // #region Modi
  function fromExpr(src) {
    const p = parse(src);
    if (p.error) return p;
    const vars = [...varsOf(p.ast)].sort();
    if (vars.length > 6) return { error: t('e_vars') };
    const R = 1 << vars.length;
    const envs = Array.from({ length: R }, (_, m) => Object.fromEntries(vars.map((v, i) => [v, (m >> (vars.length - 1 - i)) & 1])));
    return { ast: p.ast, vars, envs, out: envs.map((e) => evalAst(p.ast, e)) };
  }
  const expr = {
    def: { f: '(A ∧ B) ∨ (¬A ∧ C) ∨ (B ∧ C)', nota: 'math' },
    inputs: (c) =>
      row(field('f', t('f'), c.f, { mode: 'text' })) +
      row(notaSeg(c)) +
      `<p class="hint">${t('hint_ops')}</p>` +
      ex([
        ['(A ∧ B) ∨ (¬A ∧ C) ∨ (B ∧ C)', { f: '(A ∧ B) ∨ (¬A ∧ C) ∨ (B ∧ C)' }],
        ["AB' + A'B", { f: "AB' + A'B" }],
        ['¬(A ∨ B) ↔ ¬A ∧ ¬B', { f: '¬(A ∨ B) ↔ ¬A ∧ ¬B' }],
        ['A → B', { f: 'A → B' }],
        ['A·B·C + A·B·¬C + ¬A·B·C + A·¬B·C', { f: 'A·B·C + A·B·¬C + ¬A·B·C + A·¬B·C' }],
        ['(A ⊕ B) ∧ (C ∨ D)', { f: '(A ⊕ B) ∧ (C ∨ D)' }],
      ]),
    calc(c) {
      const e = fromExpr(c.f);
      if (e.error) return e;
      const A = analyse(e.vars, e.out);
      const subs = subCols(e.ast);
      const cols = subs.map((n, i) => ({ lab: fmt(n, c.nota), vals: e.envs.map((en) => evalAst(n, en)), cls: i === subs.length - 1 ? 'fcol' : '', node: n }));
      if (!cols.length) cols.push({ lab: 'f', vals: e.out, cls: 'fcol' });
      return { ...e, A, cols };
    },
    quick: (st, c) => [
      [`f = ${fmt(st.A.minD, c.nota)}`, `<p class="hint">${t('parsed')}: <code>${esc(full(st.ast))}</code></p>` + resultRows(st.A, c)],
      kvBox(st.A),
      [t('table'), truth(st.A, st.cols)],
    ],
    task: (st, c) => `f = ${fmt(st.ast, c.nota)}`,
    steps(st, c) {
      const L_ = L();
      const A = st.A;
      const s = [{ html: board(line(`<code>${esc(full(st.ast))}</code>`, true)), text: L_.s_intro(st.vars.join(', ')) }];
      s.push({ html: board(truth(A, st.cols, { upto: 0 })), text: L_.s_vars(A.n, A.R) });
      st.cols.forEach((col, i) => s.push({ html: board(truth(A, st.cols, { upto: i + 1, fresh: true })), text: L_.s_col(col.lab, L_.rule[opOf(col.node || st.ast)] || '') }));
      return s.concat(analysisSteps(A, c, [st.cols[st.cols.length - 1]]));
    },
  };

  const NAMES = 'ABCDEF';
  const fixOut = (c) => {
    const R = 1 << Number(c.n);
    c.out = String(c.out || '').replace(/[^01x]/g, '').padEnd(R, '0').slice(0, R);
  };
  const table = {
    def: { n: '3', out: '00010111', nota: 'math' },
    live: (c) => fixOut(c),
    inputs: (c) =>
      row(labeled(t('n'), seg('n', [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], c.n)), notaSeg(c)) +
      `<p class="hint">${t('hint_click')}</p>` +
      ex([
        [de() ? 'Mehrheit (3)' : 'Majority (3)', { n: '3', out: '00010111' }],
        ['XOR (2)', { n: '2', out: '0110' }],
        [de() ? 'Volladdierer Summe' : 'Full adder sum', { n: '3', out: '01101001' }],
        [de() ? '7-Segment „e“ (BCD, x)' : '7-segment “e” (BCD, x)', { n: '4', out: '1010001010xxxxxx' }],
        [de() ? 'Alle 0' : 'All 0', { n: String(c.n), out: '0'.repeat(1 << Number(c.n)) }],
      ]),
    calc(c) {
      fixOut(c);
      const n = Number(c.n);
      const vars = NAMES.slice(0, n).split('');
      const out = c.out.split('').map((ch) => (ch === 'x' ? 2 : +ch));
      const A = analyse(vars, out);
      return { A, col: { lab: 'f', vals: out, cls: 'fcol', click: true } };
    },
    quick: (st, c) => [[`f = ${fmt(st.A.minD, c.nota)}`, truth(st.A, [st.col]) + resultRows(st.A, c)], kvBox(st.A)],
    task: (st) => `f(${st.A.vars.join(', ')}) = Σm(${mList(st.A.ones)})${st.A.dc.length ? ` + d(${st.A.dc.join(', ')})` : ''}`,
    steps: (st, c) => analysisSteps(st.A, c, [{ ...st.col, click: false }]),
    click(e, c, re) {
      const cell = e.target.closest('[data-tcell]');
      if (!cell) return;
      const m = +cell.dataset.tcell;
      const a = c.out.split('');
      a[m] = { 0: '1', 1: 'x', x: '0' }[a[m]];
      c.out = a.join('');
      re();
      document.querySelector(`[data-tcell="${m}"]`)?.focus();
    },
  };

  const eq = {
    def: { f: '¬(A ∧ B)', g: '¬A ∨ ¬B', nota: 'math' },
    inputs: (c) =>
      row(field('f', t('f'), c.f, { mode: 'text' }), field('g', t('g'), c.g, { mode: 'text' })) +
      row(notaSeg(c)) +
      ex([
        ['De Morgan', { f: '¬(A ∧ B)', g: '¬A ∨ ¬B' }],
        [de() ? 'Distributiv' : 'Distributive', { f: 'A ∧ (B ∨ C)', g: '(A ∧ B) ∨ (A ∧ C)' }],
        [de() ? 'Absorption' : 'Absorption', { f: 'A ∨ (A ∧ B)', g: 'A' }],
        [de() ? 'Implikation' : 'Implication', { f: 'A → B', g: '¬A ∨ B' }],
        [de() ? 'Falle' : 'Trap', { f: '¬(A ∧ B)', g: '¬A ∧ ¬B' }],
        ['XOR', { f: 'A ⊕ B', g: '(A ∨ B) ∧ ¬(A ∧ B)' }],
      ]),
    calc(c) {
      const pf = parse(c.f);
      if (pf.error) return pf;
      const pg = parse(c.g);
      if (pg.error) return pg;
      const vars = [...new Set([...varsOf(pf.ast), ...varsOf(pg.ast)])].sort();
      if (vars.length > 6) return { error: t('e_vars') };
      const R = 1 << vars.length;
      const envs = Array.from({ length: R }, (_, m) => Object.fromEntries(vars.map((v, i) => [v, (m >> (vars.length - 1 - i)) & 1])));
      const F = envs.map((e) => evalAst(pf.ast, e));
      const G = envs.map((e) => evalAst(pg.ast, e));
      const bad = F.map((x, m) => (x !== G[m] ? m : -1)).filter((m) => m >= 0);
      return { f: pf.ast, g: pg.ast, A: { vars, R, n: vars.length, out: F }, F, G, bad };
    },
    cols: (st, c) => [
      { lab: 'f = ' + fmt(st.f, c.nota), vals: st.F, cls: 'fcol' },
      { lab: 'g = ' + fmt(st.g, c.nota), vals: st.G, cls: 'fcol' },
    ],
    quick: (st, c) => [
      [
        st.bad.length ? (de() ? 'Nicht äquivalent' : 'Not equivalent') : de() ? 'Äquivalent' : 'Equivalent',
        `<p class="msg ${st.bad.length ? 'bad' : 'ok'}">${st.bad.length ? t('diff', st.bad.length) : t('same')}</p>` + truth(st.A, eq.cols(st, c), { hl: (m) => st.bad.includes(m), mark: (m) => (st.bad.includes(m) ? '✗' : '✓') }),
      ],
    ],
    task: (st, c) => `${fmt(st.f, c.nota)} ≟ ${fmt(st.g, c.nota)}`,
    steps(st, c) {
      const L_ = L();
      const cols = eq.cols(st, c);
      return [
        { html: board(line(`<code>${esc(full(st.f))}</code>`) + line(`<code>${esc(full(st.g))}</code>`)), text: L_.s_intro(st.A.vars.join(', ')) },
        { html: board(truth(st.A, cols, { upto: 0 })), text: L_.s_vars(st.A.n, st.A.R) },
        { html: board(truth(st.A, cols, { upto: 1, fresh: true })), text: L_.s_eqF },
        { html: board(truth(st.A, cols, { upto: 2, fresh: true })), text: L_.s_eqG },
        { html: board(truth(st.A, cols, { hl: (m) => st.bad.includes(m), mark: (m) => (st.bad.includes(m) ? '✗' : '✓') })), text: st.bad.length ? t('diff', st.bad.length) : t('same') },
      ];
    },
  };
  // #endregion

  const lab = TVLab({ store: 'tv-logic', glyph: '∧', strings: STRINGS, modes: { expr, table, eq } });
  window.LogicLab = Object.assign(lab, { parse, fmt, analyse, fromExpr, primes, evalAst, full });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-tcell]')) {
      e.preventDefault();
      e.target.click();
    }
  });
})();
