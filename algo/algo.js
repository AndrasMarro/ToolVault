/* Algo Lab · Algorithmen Schritt für Schritt.
   Modi: Sortieren (Bubble, Selection, Insertion, Merge, Quick) · Suchen (linear, binär) · Big-O (Wachstum vergleichen).
   Jeder Algorithmus läuft als Generator von Bildern { a, mark, done, range, text } und zählt Vergleiche/Vertauschungen. */
(() => {
  'use strict';
  const { esc } = TV;
  const { nf, field, seg, labeled, ex, row, board, orow, outs } = TVLab;
  const t = TV.t;
  const de = () => TV.lang === 'de';

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'Algo Lab',
      kicker: '// algo lab · sortieren · suchen · big-o',
      title: 'Algo <span class="accent">Lab</span>',
      lead: 'Sortier- und Suchalgorithmen Schritt für Schritt: jeder Vergleich, jede Vertauschung sichtbar. Dazu Vergleiche zählen und sehen, wie schnell O(n²) gegen O(n log n) wächst.',
      m_sort: 'Sortieren',
      m_search: 'Suchen',
      m_big: 'Big-O',
      arr: 'Zahlen (mit Leerzeichen oder Komma)',
      algo: 'Verfahren',
      e_arr: 'Bitte 2 bis 200 Zahlen eingeben.',
      tooLong: 'Für den Rechenweg höchstens 16 Zahlen eingeben – der Rechner oben zählt auch bei mehr.',
      rnd: '🎲 Zufall',
      nearly: 'fast sortiert',
      rev: 'umgekehrt',
      dups: 'viele gleiche',
      sorted: 'Sortiert',
      cmp: 'Vergleiche',
      swp: 'Vertauschungen',
      wr: 'Schreibzugriffe',
      steps: 'Schritte im Rechenweg',
      best: 'bester Fall',
      avg: 'Durchschnitt',
      worst: 'schlechtester Fall',
      mem: 'Zusatzspeicher',
      stable: 'stabil',
      all: 'Alle Verfahren mit diesen Zahlen',
      yes: 'ja',
      no: 'nein',
      legend: 'Legende: ▲ wird verglichen · ⇄ wird getauscht · ↓ wird geschrieben · P Pivot · min kleinstes bisher · ★ einzusortieren · ✓ fertig',
      names: { bubble: 'Bubble Sort', selection: 'Selection Sort', insertion: 'Insertion Sort', merge: 'Merge Sort', quick: 'Quick Sort' },
      idea: {
        bubble: '<b>Bubble Sort:</b> Immer zwei Nachbarn vergleichen und tauschen, wenn sie falsch herum stehen. Nach jedem Durchgang „blubbert“ die grösste Zahl ans Ende.',
        selection: '<b>Selection Sort:</b> Das kleinste Element im unsortierten Teil suchen und an dessen Anfang tauschen. Der sortierte Teil wächst von links.',
        insertion: '<b>Insertion Sort:</b> Wie Spielkarten in der Hand: das nächste Element nehmen und nach links schieben, bis es an der richtigen Stelle steht.',
        merge: '<b>Merge Sort</b> (Teile und herrsche): Die Liste halbieren, bis nur noch einzelne Elemente übrig sind, dann jeweils zwei sortierte Hälften zusammenführen (mischen).',
        quick: '<b>Quick Sort</b> (Teile und herrsche): Ein Pivot-Element wählen (hier das letzte), kleinere nach links, grössere nach rechts. Danach steht das Pivot endgültig richtig – beide Seiten werden genauso sortiert.',
      },
      c_gt: (a, b) => `${a} &gt; ${b} → tauschen.`,
      c_le: (a, b) => `${a} ≤ ${b} → stehen lassen.`,
      sw: (a, b) => `${a} und ${b} getauscht.`,
      b_pass: (k, v) => `Durchgang ${k} fertig: ${v} steht ganz rechts an der richtigen Stelle.`,
      b_early: 'In diesem Durchgang wurde nichts getauscht → die Liste ist sortiert, wir können früher aufhören.',
      s_start: (i, v) => `Position ${i + 1}: Wir suchen das Minimum im Rest. Vorläufig kleinstes: ${v}.`,
      s_cmp: (v, m, y) => (y ? `${v} &lt; ${m} → neues Minimum ${v}.` : `${v} ≥ ${m} → Minimum bleibt ${m}.`),
      s_sw: (m, v, i) => `Minimum ${m} mit ${v} an Position ${i + 1} tauschen.`,
      s_stay: (m) => `${m} steht schon richtig.`,
      i_take: (v) => `Nächste Karte: ${v} (★). Links davon ist schon sortiert.`,
      i_cmp: (a, b, y) => (y ? `${a} &gt; ${b} → ${b} eins nach links schieben.` : `${a} ≤ ${b} → ${b} ist an seinem Platz.`),
      m_split: (l, r) => `Teilen: Bereich ${l + 1}–${r + 1} wird halbiert.`,
      m_cmp: (a, b, w) => `Mischen: vorderste Elemente ${a} und ${b} vergleichen → ${w} kommt als Nächstes.`,
      m_rest: (v) => `Eine Hälfte ist leer → ${v} direkt übernehmen.`,
      m_done: (l, r) => `Bereich ${l + 1}–${r + 1} ist sortiert zusammengeführt.`,
      q_pivot: (p, l, r) => `Bereich ${l + 1}–${r + 1}: Pivot ist ${p} (das letzte Element).`,
      q_cmp: (v, p, y) => (y ? `${v} &lt; ${p} → gehört nach links.` : `${v} ≥ ${p} → bleibt rechts.`),
      q_place: (p, i) => `Pivot ${p} an Position ${i + 1} setzen – links alles kleiner, rechts alles grösser. Es steht jetzt endgültig.`,
      fin: (c, s, w) => `Fertig sortiert. ${c} Vergleiche, ${s} Vertauschungen${w ? `, ${w} Schreibzugriffe` : ''}.`,
      // Suchen
      target: 'Gesucht',
      how: 'Verfahren',
      lin: 'Linear',
      bin: 'Binär',
      found: (v, i) => `${v} gefunden an Position ${i + 1}.`,
      notFound: (v) => `${v} kommt nicht vor.`,
      srt: 'Für die binäre Suche muss die Liste sortiert sein – sie wurde sortiert.',
      maxCmp: 'höchstens',
      l_intro: '<b>Lineare Suche:</b> Von vorne nach hinten jedes Element ansehen. Funktioniert auch unsortiert, braucht aber bis zu n Vergleiche – O(n).',
      b_intro: (n, k) => `<b>Binäre Suche:</b> In der sortierten Liste immer die Mitte ansehen und die falsche Hälfte wegwerfen. Bei ${n} Elementen höchstens ${k} Vergleiche – O(log n).`,
      l_cmp: (i, v, x, y) => `Position ${i + 1}: ${v} ${y ? '=' : '≠'} ${x}.`,
      b_cmp: (l, r, m, v, x) => `Bereich ${l + 1}–${r + 1}, Mitte ⌊(${l + 1}+${r + 1})/2⌋ = ${m + 1}: ${v} ${v === x ? '=' : v < x ? '&lt;' : '&gt;'} ${x}${v === x ? ' → gefunden!' : v < x ? ' → rechts weitersuchen.' : ' → links weitersuchen.'}`,
      b_empty: 'Der Bereich ist leer → die Zahl kommt nicht vor.',
      // Big-O
      n: 'Eingabegrösse n',
      speed: 'Rechenschritte pro Sekunde',
      cls: 'Klasse',
      ops: 'Schritte',
      time: 'Dauer',
      ex: 'Beispiel',
      bigHint: 'Big-O beschreibt, wie der Aufwand wächst, wenn n grösser wird – Konstanten fallen weg. Ab einigen Tausend Elementen entscheidet die Klasse, nicht der Computer.',
      exs: ['Array-Zugriff, Hash-Tabelle', 'Binäre Suche', 'Lineare Suche, Summe bilden', 'Merge Sort, Quick Sort (Ø)', 'Bubble/Selection/Insertion Sort', 'Drei verschachtelte Schleifen', 'Alle Teilmengen ausprobieren', 'Alle Reihenfolgen ausprobieren (Rundreise)'],
      units: { ns: 'ns', us: 'µs', ms: 'ms', s: 's', min: 'min', h: 'h', d: 'Tage', y: 'Jahre' },
      universe: '× Alter des Universums',
    },
    en: {
      pageTitle: 'Algo Lab',
      kicker: '// algo lab · sorting · searching · big-o',
      title: 'Algo <span class="accent">Lab</span>',
      lead: 'Sorting and searching algorithms step by step: every comparison, every swap visible. Count comparisons and see how fast O(n²) grows against O(n log n).',
      m_sort: 'Sorting',
      m_search: 'Searching',
      m_big: 'Big-O',
      arr: 'Numbers (separated by spaces or commas)',
      algo: 'Algorithm',
      e_arr: 'Please enter 2 to 200 numbers.',
      tooLong: 'For the step-by-step view enter at most 16 numbers – the calculator above counts for more, too.',
      rnd: '🎲 Random',
      nearly: 'nearly sorted',
      rev: 'reversed',
      dups: 'many equal',
      sorted: 'Sorted',
      cmp: 'Comparisons',
      swp: 'Swaps',
      wr: 'Writes',
      steps: 'Steps in the walkthrough',
      best: 'best case',
      avg: 'average',
      worst: 'worst case',
      mem: 'extra memory',
      stable: 'stable',
      all: 'All algorithms with these numbers',
      yes: 'yes',
      no: 'no',
      legend: 'Legend: ▲ compared · ⇄ swapped · ↓ written · P pivot · min smallest so far · ★ to insert · ✓ done',
      names: { bubble: 'Bubble sort', selection: 'Selection sort', insertion: 'Insertion sort', merge: 'Merge sort', quick: 'Quick sort' },
      idea: {
        bubble: '<b>Bubble sort:</b> always compare two neighbours and swap them if they are the wrong way round. After each pass the largest number "bubbles" to the end.',
        selection: '<b>Selection sort:</b> find the smallest element in the unsorted part and swap it to its front. The sorted part grows from the left.',
        insertion: '<b>Insertion sort:</b> like playing cards in your hand: take the next element and move it left until it is in the right place.',
        merge: '<b>Merge sort</b> (divide and conquer): halve the list until only single elements remain, then merge two sorted halves at a time.',
        quick: '<b>Quick sort</b> (divide and conquer): pick a pivot (here the last element), smaller ones go left, larger ones right. The pivot is then in its final place – both sides are sorted the same way.',
      },
      c_gt: (a, b) => `${a} &gt; ${b} → swap.`,
      c_le: (a, b) => `${a} ≤ ${b} → leave.`,
      sw: (a, b) => `${a} and ${b} swapped.`,
      b_pass: (k, v) => `Pass ${k} done: ${v} is in its final place on the right.`,
      b_early: 'Nothing was swapped in this pass → the list is sorted, we can stop early.',
      s_start: (i, v) => `Position ${i + 1}: find the minimum of the rest. Smallest so far: ${v}.`,
      s_cmp: (v, m, y) => (y ? `${v} &lt; ${m} → new minimum ${v}.` : `${v} ≥ ${m} → minimum stays ${m}.`),
      s_sw: (m, v, i) => `Swap minimum ${m} with ${v} at position ${i + 1}.`,
      s_stay: (m) => `${m} is already in place.`,
      i_take: (v) => `Next card: ${v} (★). Everything to its left is sorted.`,
      i_cmp: (a, b, y) => (y ? `${a} &gt; ${b} → move ${b} one to the left.` : `${a} ≤ ${b} → ${b} is in its place.`),
      m_split: (l, r) => `Divide: range ${l + 1}–${r + 1} is halved.`,
      m_cmp: (a, b, w) => `Merge: compare front elements ${a} and ${b} → ${w} comes next.`,
      m_rest: (v) => `One half is empty → take ${v} directly.`,
      m_done: (l, r) => `Range ${l + 1}–${r + 1} is merged in order.`,
      q_pivot: (p, l, r) => `Range ${l + 1}–${r + 1}: pivot is ${p} (the last element).`,
      q_cmp: (v, p, y) => (y ? `${v} &lt; ${p} → belongs on the left.` : `${v} ≥ ${p} → stays on the right.`),
      q_place: (p, i) => `Put pivot ${p} at position ${i + 1} – everything left is smaller, everything right larger. It is now final.`,
      fin: (c, s, w) => `Sorted. ${c} comparisons, ${s} swaps${w ? `, ${w} writes` : ''}.`,
      target: 'Looking for',
      how: 'Method',
      lin: 'Linear',
      bin: 'Binary',
      found: (v, i) => `${v} found at position ${i + 1}.`,
      notFound: (v) => `${v} does not occur.`,
      srt: 'Binary search needs a sorted list – it was sorted.',
      maxCmp: 'at most',
      l_intro: '<b>Linear search:</b> look at every element from front to back. Works unsorted too, but needs up to n comparisons – O(n).',
      b_intro: (n, k) => `<b>Binary search:</b> in the sorted list always look at the middle and throw away the wrong half. With ${n} elements at most ${k} comparisons – O(log n).`,
      l_cmp: (i, v, x, y) => `Position ${i + 1}: ${v} ${y ? '=' : '≠'} ${x}.`,
      b_cmp: (l, r, m, v, x) => `Range ${l + 1}–${r + 1}, middle ⌊(${l + 1}+${r + 1})/2⌋ = ${m + 1}: ${v} ${v === x ? '=' : v < x ? '&lt;' : '&gt;'} ${x}${v === x ? ' → found!' : v < x ? ' → search right.' : ' → search left.'}`,
      b_empty: 'The range is empty → the number does not occur.',
      n: 'Input size n',
      speed: 'Steps per second',
      cls: 'Class',
      ops: 'Steps',
      time: 'Time',
      ex: 'Example',
      bigHint: 'Big-O describes how the effort grows as n gets bigger – constants are dropped. From a few thousand elements on, the class decides, not the computer.',
      exs: ['array access, hash table', 'binary search', 'linear search, summing', 'merge sort, quick sort (avg.)', 'bubble/selection/insertion sort', 'three nested loops', 'trying all subsets', 'trying all orders (travelling salesman)'],
      units: { ns: 'ns', us: 'µs', ms: 'ms', s: 's', min: 'min', h: 'h', d: 'days', y: 'years' },
      universe: '× age of the universe',
    },
  };
  const L = () => STRINGS[TV.lang] || STRINGS.en;
  // #endregion

  // #region Sortierverfahren
  const INFO = {
    bubble: ['O(n)', 'O(n²)', 'O(n²)', 'O(1)', 1],
    selection: ['O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 0],
    insertion: ['O(n)', 'O(n²)', 'O(n²)', 'O(1)', 1],
    merge: ['O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 1],
    quick: ['O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 0],
  };
  /** Führt ein Verfahren aus; rec=true sammelt Bilder für den Rechenweg */
  function run(kind, input, rec) {
    const a = input.slice();
    const n = a.length;
    const done = new Set();
    const cnt = { cmp: 0, swap: 0, set: 0 };
    const frames = [];
    const L_ = L();
    const F = (mark, text, range = null, pre = 0) => rec && frames.push({ a: a.slice(), mark, done: [...done], range, text, pre });
    const swap = (i, j) => {
      [a[i], a[j]] = [a[j], a[i]];
      cnt.swap++;
    };
    const less = (x, y) => (cnt.cmp++, x < y);
    if (kind === 'bubble') {
      for (let i = 0; i < n - 1; i++) {
        let sw = false;
        for (let j = 0; j < n - 1 - i; j++) {
          const gt = less(a[j + 1], a[j]);
          F({ [j]: 'cmp', [j + 1]: 'cmp' }, gt ? L_.c_gt(a[j], a[j + 1]) : L_.c_le(a[j], a[j + 1]));
          if (gt) {
            swap(j, j + 1);
            sw = true;
            F({ [j]: 'swap', [j + 1]: 'swap' }, L_.sw(a[j + 1], a[j]));
          }
        }
        done.add(n - 1 - i);
        if (!sw) {
          for (let k = 0; k < n; k++) done.add(k);
          F({}, L_.b_early);
          break;
        }
        F({}, L_.b_pass(i + 1, a[n - 1 - i]));
      }
    } else if (kind === 'selection') {
      for (let i = 0; i < n - 1; i++) {
        let m = i;
        F({ [i]: 'min' }, L_.s_start(i, a[i]));
        for (let j = i + 1; j < n; j++) {
          const y = less(a[j], a[m]);
          F({ [m]: 'min', [j]: 'cmp' }, L_.s_cmp(a[j], a[m], y));
          if (y) m = j;
        }
        if (m !== i) {
          const [mv, iv] = [a[m], a[i]];
          swap(i, m);
          done.add(i);
          F({ [i]: 'swap', [m]: 'swap' }, L_.s_sw(mv, iv, i));
        } else {
          done.add(i);
          F({ [i]: 'min' }, L_.s_stay(a[i]));
        }
      }
    } else if (kind === 'insertion') {
      for (let i = 1; i < n; i++) {
        F({ [i]: 'key' }, L_.i_take(a[i]), null, i);
        for (let j = i; j > 0; j--) {
          const y = less(a[j], a[j - 1]);
          F({ [j - 1]: 'cmp', [j]: 'key' }, L_.i_cmp(a[j - 1], a[j], y), null, i);
          if (!y) break;
          swap(j - 1, j);
          F({ [j - 1]: 'key', [j]: 'swap' }, L_.sw(a[j], a[j - 1]), null, i);
        }
      }
    } else if (kind === 'merge') {
      const ms = (lo, hi) => {
        if (hi <= lo) return;
        const mid = (lo + hi) >> 1;
        F({}, L_.m_split(lo, hi), [lo, hi]);
        ms(lo, mid);
        ms(mid + 1, hi);
        const aux = a.slice(lo, hi + 1);
        let i = lo;
        let j = mid + 1;
        for (let k = lo; k <= hi; k++) {
          if (i > mid) a[k] = aux[j++ - lo];
          else if (j > hi) a[k] = aux[i++ - lo];
          else {
            const x = aux[i - lo];
            const y = aux[j - lo];
            const takeR = less(y, x);
            a[k] = takeR ? (j++, y) : (i++, x);
            cnt.set++;
            F({ [k]: 'set' }, L_.m_cmp(x, y, a[k]), [lo, hi]);
            continue;
          }
          cnt.set++;
          F({ [k]: 'set' }, L_.m_rest(a[k]), [lo, hi]);
        }
        if (lo === 0 && hi === n - 1) for (let k = 0; k < n; k++) done.add(k);
        F({}, L_.m_done(lo, hi), [lo, hi]);
      };
      ms(0, n - 1);
    } else {
      const qs = (lo, hi) => {
        if (lo > hi) return;
        if (lo === hi) return void done.add(lo);
        const p = a[hi];
        F({ [hi]: 'pivot' }, L_.q_pivot(p, lo, hi), [lo, hi]);
        let i = lo;
        for (let j = lo; j < hi; j++) {
          const y = less(a[j], p);
          F({ [j]: 'cmp', [hi]: 'pivot', [i]: j === i ? 'cmp' : 'ptr' }, L_.q_cmp(a[j], p, y), [lo, hi]);
          if (y) {
            if (i !== j) swap(i, j), F({ [i]: 'swap', [j]: 'swap', [hi]: 'pivot' }, L_.sw(a[j], a[i]), [lo, hi]);
            i++;
          }
        }
        if (i !== hi) swap(i, hi);
        done.add(i);
        F({ [i]: 'pivot' }, L_.q_place(p, i), [lo, hi]);
        qs(lo, i - 1);
        qs(i + 1, hi);
      };
      qs(0, n - 1);
    }
    for (let k = 0; k < n; k++) done.add(k);
    F({}, L_.fin(cnt.cmp, cnt.swap, cnt.set));
    return { a, cnt, frames };
  }
  // #endregion

  // #region Balken
  const MARK = { cmp: '▲', swap: '⇄', set: '↓', pivot: 'P', min: 'min', key: '★', ptr: '·', lo: 'L', hi: 'R', mid: '▲', found: '✓' };
  function bars(f, o = {}) {
    const lo = Math.min(...f.a);
    const hi = Math.max(...f.a);
    const h = (v) => (hi === lo ? 70 : 12 + ((v - lo) / (hi - lo)) * 88);
    const done = new Set(f.done || []);
    return `<div class="bars ${f.a.length > 24 ? 'dense' : ''}">${f.a
      .map((v, i) => {
        const m = f.mark?.[i];
        const out = f.range && (i < f.range[0] || i > f.range[1]);
        const cls = [m ? 's-' + m : '', done.has(i) ? 'done' : '', out ? 'out' : '', f.pre && i <= f.pre && !m ? 'pre' : ''].join(' ');
        return `<div class="bar ${cls}"><i style="height:${h(v)}%"></i><b>${esc(String(v))}</b><em>${m ? MARK[m] : done.has(i) && !o.noTick ? '✓' : ''}</em></div>`;
      })
      .join('')}</div>`;
  }
  // #endregion

  // #region Eingaben
  const parseArr = (s) => {
    const l = String(s).split(/[\s,;]+/).filter(Boolean).map((x) => Number(x.replace(',', '.')));
    return l.length >= 2 && l.length <= 200 && l.every(Number.isFinite) ? l : null;
  };
  const rnd = (n, max = 99) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * max)).join(' ');
  const arrEx = () =>
    ex([
      [t('rnd'), { arr: rnd(10) }],
      [t('nearly'), { arr: '1 2 4 3 5 6 8 7 9 10' }],
      [t('rev'), { arr: '10 9 8 7 6 5 4 3 2 1' }],
      [t('dups'), { arr: '3 1 3 2 1 3 2 1' }],
      ['8 Bsp.', { arr: '38 27 43 3 9 82 10 15' }],
      ['100 🎲', { arr: rnd(100, 999) }],
    ]);
  // #endregion

  // #region Modi
  const ALGOS = ['bubble', 'selection', 'insertion', 'merge', 'quick'];
  const sort = {
    def: { arr: '38 27 43 3 9 82 10 15', algo: 'bubble' },
    inputs: (c) => row(field('arr', t('arr'), c.arr, { mode: 'text' })) + row(labeled(t('algo'), seg('algo', ALGOS.map((k) => [k, L().names[k]]), c.algo))) + arrEx(),
    calc(c) {
      const a = parseArr(c.arr);
      if (!a) return { error: t('e_arr') };
      const all = Object.fromEntries(ALGOS.map((k) => [k, run(k, a, false)]));
      return { a, all, r: all[c.algo] };
    },
    quick(st, c) {
      const L_ = L();
      const I = INFO[c.algo];
      const head = `<tr><th>${t('algo')}</th><th>${t('cmp')}</th><th>${t('swp')} / ${t('wr')}</th><th>${t('best')}</th><th>${t('avg')}</th><th>${t('worst')}</th><th>${t('mem')}</th><th>${t('stable')}</th></tr>`;
      const rows = ALGOS.map((k) => {
        const x = st.all[k].cnt;
        const i = INFO[k];
        return `<tr class="${k === c.algo ? 'hl' : ''}"><td>${L_.names[k]}</td><td>${nf(x.cmp)}</td><td>${nf(x.swap + x.set)}</td><td>${i[0]}</td><td>${i[1]}</td><td>${i[2]}</td><td>${i[3]}</td><td>${i[4] ? t('yes') : t('no')}</td></tr>`;
      }).join('');
      return [
        [
          `${L_.names[c.algo]} · ${nf(st.r.cnt.cmp)} ${t('cmp')}`,
          bars({ a: st.r.a, done: st.r.a.map((_, i) => i) }, { noTick: true }) +
            `<p class="hint">${L_.idea[c.algo]}</p>` +
            outs([
              orow(t('sorted'), esc(st.r.a.join(' ')), '', st.r.a.join(' '), true),
              orow(t('cmp'), nf(st.r.cnt.cmp), `${t('worst')}: ${I[2]}`),
              orow(c.algo === 'merge' ? t('wr') : t('swp'), nf(c.algo === 'merge' ? st.r.cnt.set : st.r.cnt.swap)),
              orow(t('stable'), I[4] ? t('yes') : t('no'), de() ? 'gleiche Werte behalten ihre Reihenfolge' : 'equal values keep their order'),
            ]),
        ],
        [t('all'), `<div class="pwrap"><table class="htable"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`],
      ];
    },
    task: (st, c) => `${L().names[c.algo]} · ${esc(st.a.join(' '))}`,
    steps(st, c) {
      if (st.a.length > 16) return [{ html: board(bars({ a: st.a })), text: t('tooLong') }];
      const fr = run(c.algo, st.a, true).frames;
      return [{ html: board(bars({ a: st.a }) + `<p class="hint">${t('legend')}</p>`), text: L().idea[c.algo] }].concat(fr.map((f) => ({ html: board(bars(f)), text: f.text })));
    },
  };

  const search = {
    def: { arr: '3 9 10 15 27 38 43 82', x: '27', how: 'bin' },
    inputs: (c) => row(field('arr', t('arr'), c.arr, { mode: 'text' }), field('x', t('target'), c.x, { cls: '' })) + row(labeled(t('how'), seg('how', [['bin', t('bin')], ['lin', t('lin')]], c.how))) + arrEx(),
    calc(c) {
      const a0 = parseArr(c.arr);
      const x = Number(String(c.x).replace(',', '.'));
      if (!a0 || !String(c.x).trim() || !Number.isFinite(x)) return { error: t('e_arr') };
      const s = a0.slice().sort((p, q) => p - q);
      const wasSorted = s.every((v, i) => v === a0[i]);
      // linear
      const lin = [];
      let li = -1;
      for (let i = 0; i < a0.length; i++) {
        lin.push({ a: a0, mark: { [i]: a0[i] === x ? 'found' : 'cmp' }, done: [], text: L().l_cmp(i, a0[i], x, a0[i] === x) });
        if (a0[i] === x) {
          li = i;
          break;
        }
      }
      // binär
      const bin = [];
      let lo = 0;
      let hi = s.length - 1;
      let bi = -1;
      while (lo <= hi) {
        const m = (lo + hi) >> 1;
        const mark = { [lo]: 'lo', [hi]: 'hi', [m]: s[m] === x ? 'found' : 'mid' };
        bin.push({ a: s, mark, range: [lo, hi], text: L().b_cmp(lo, hi, m, s[m], x) });
        if (s[m] === x) {
          bi = m;
          break;
        }
        if (s[m] < x) lo = m + 1;
        else hi = m - 1;
      }
      if (bi < 0) bin.push({ a: s, mark: {}, range: [lo, hi], text: L().b_empty });
      return { a0, s, x, wasSorted, lin, li, bin, bi, max: Math.ceil(Math.log2(s.length + 1)) };
    },
    quick(st, c) {
      const isB = c.how === 'bin';
      const fr = isB ? st.bin : st.lin;
      const idx = isB ? st.bi : st.li;
      const last = fr[fr.length - 1];
      return [
        [
          idx >= 0 ? t('found', st.x, idx) : t('notFound', st.x),
          bars(last) +
            (isB && !st.wasSorted ? `<p class="hint">${t('srt')}</p>` : '') +
            outs([
              orow(`${t('bin')} · ${t('cmp')}`, String(st.bin.filter((f) => f.mark && Object.keys(f.mark).length).length), `${t('maxCmp')} ⌈log₂(${st.s.length}+1)⌉ = ${st.max}`, null, isB),
              orow(`${t('lin')} · ${t('cmp')}`, String(st.lin.length), `${t('maxCmp')} n = ${st.a0.length}`, null, !isB),
            ]),
        ],
      ];
    },
    task: (st, c) => `${c.how === 'bin' ? t('bin') : t('lin')} · ${st.x}`,
    steps(st, c) {
      const isB = c.how === 'bin';
      const fr = isB ? st.bin : st.lin;
      const intro = isB ? L().b_intro(st.s.length, st.max) + (st.wasSorted ? '' : ' ' + t('srt')) : L().l_intro;
      const end = (isB ? st.bi : st.li) >= 0 ? t('found', st.x, isB ? st.bi : st.li) : t('notFound', st.x);
      const s = [{ html: board(bars({ a: isB ? st.s : st.a0 })), text: intro }].concat(fr.map((f) => ({ html: board(bars(f)), text: f.text })));
      s[s.length - 1].text += ' ' + end;
      return s;
    },
  };

  // Big-O: Zehnerlogarithmus der Schrittzahl, damit auch 2ⁿ und n! nicht überlaufen
  const log10Fact = (n) => (n < 1000 ? Array.from({ length: n }, (_, i) => Math.log10(i + 1)).reduce((s, x) => s + x, 0) : n * Math.log10(n / Math.E) + 0.5 * Math.log10(2 * Math.PI * n));
  const CLASSES = [
    ['O(1)', () => 0],
    ['O(log n)', (n) => Math.log10(Math.max(1, Math.log2(n)))],
    ['O(n)', (n) => Math.log10(n)],
    ['O(n log n)', (n) => Math.log10(n * Math.max(1, Math.log2(n)))],
    ['O(n²)', (n) => 2 * Math.log10(n)],
    ['O(n³)', (n) => 3 * Math.log10(n)],
    ['O(2ⁿ)', (n) => n * Math.log10(2)],
    ['O(n!)', log10Fact],
  ];
  const big10 = (lg) => (lg < 15 ? nf(Math.round(10 ** lg)) : `10<sup>${nf(Math.floor(lg))}</sup>`);
  function dur(lg) {
    const U = L().units;
    const secLg = lg;
    if (secLg > 9) {
      const y = secLg - Math.log10(31557600);
      if (y > 10.14) return `≈ 10<sup>${nf(Math.floor(y - 10.14))}</sup> ${L().universe}`;
      return `${nf(10 ** y, 1)} ${U.y}`;
    }
    const s = 10 ** secLg;
    const steps = [[1e-6, 1e9, U.ns], [1e-3, 1e6, U.us], [1, 1e3, U.ms], [60, 1, U.s], [3600, 1 / 60, U.min], [86400, 1 / 3600, U.h], [31557600, 1 / 86400, U.d], [Infinity, 1 / 31557600, U.y]];
    const [, f, u] = steps.find(([lim]) => s < lim);
    return `${nf(s * f, s * f < 10 ? 2 : 0)} ${u}`;
  }
  const big = {
    def: { n: '1000', ops: '1e9' },
    inputs: (c) =>
      row(field('n', t('n'), c.n, { cls: '' }), field('ops', t('speed'), c.ops, { cls: '' })) +
      ex([['n = 10', { n: '10' }], ['n = 100', { n: '100' }], ['n = 1000', { n: '1000' }], ['n = 1 Mio.', { n: '1000000' }], ['n = 1 Mrd.', { n: '1000000000' }]]),
    calc(c) {
      const n = Number(String(c.n).replace(/['\s]/g, ''));
      const ops = Number(String(c.ops).replace(/['\s]/g, ''));
      if (!Number.isFinite(n) || n < 1 || n > 1e12 || !Number.isFinite(ops) || ops <= 0) return { error: t('e_num') };
      return { n, ops, rows: CLASSES.map(([k, f], i) => ({ k, lg: f(n), ex: L().exs[i] })) };
    },
    quick(st) {
      const maxLg = Math.max(...st.rows.map((r) => Math.min(r.lg, 60)), 1);
      return [
        [
          `n = ${nf(st.n)}`,
          `<div class="pwrap"><table class="htable bigo"><thead><tr><th>${t('cls')}</th><th>${t('ops')}</th><th>${t('time')}</th><th></th><th>${t('ex')}</th></tr></thead><tbody>${st.rows
            .map((r) => `<tr><td class="mono"><b>${r.k}</b></td><td class="mono">${big10(r.lg)}</td><td>${dur(r.lg - Math.log10(st.ops))}</td><td class="gbar"><i style="width:${Math.max(2, (Math.min(r.lg, 60) / maxLg) * 100)}%"></i></td><td>${r.ex}</td></tr>`)
            .join('')}</tbody></table></div><p class="hint">${t('bigHint')}</p>`,
        ],
      ];
    },
  };
  // #endregion

  window.AlgoLab = Object.assign(TVLab({ store: 'tv-algo', glyph: '⇅', strings: STRINGS, modes: { sort, search, big } }), { run, parseArr });
})();
