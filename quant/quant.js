/* Quanten Lab · Quantenphysik und Quantencomputing mit Rechenweg.
   Modi: Qubit (Bloch-Kugel, Gatter) · Schaltung (1–3 Qubits, Zustandsvektor, Verschränkung, Messung)
         · Photon (λ ↔ f ↔ E) · Wasserstoff (Bohr, Spektrallinien) · Materiewelle (de Broglie, Unschärfe). */
(() => {
  'use strict';
  const { esc } = TV;
  const { nf, sig, num, si, eng, field, seg, labeled, ex, row, board, line, orow, outs, lineSteps } = TVLab;
  const t = TV.t;
  const de = () => TV.lang === 'de';

  // #region Konstanten (CODATA 2018)
  const h = 6.62607015e-34;
  const hbar = h / (2 * Math.PI);
  const c0 = 299792458;
  const e0 = 1.602176634e-19;
  const RH = 1.09677583e7; // Rydberg-Konstante für Wasserstoff, 1/m
  const EH = (RH * h * c0) / e0; // ≈ 13,598 eV
  const HC = (h * c0) / e0 / 1e-9; // ≈ 1239,84 eV·nm
  // #endregion

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'Quanten Lab',
      kicker: '// quanten lab · qubit · photon · bohr',
      title: 'Quanten <span class="accent">Lab</span>',
      lead: 'Qubits auf der Bloch-Kugel drehen, kleine Quantenschaltungen mit Verschränkung simulieren und messen, dazu Photonen-Energie, Wasserstoff-Spektrum und Materiewellen – jeweils mit Rechenweg.',
      m_qubit: 'Qubit',
      m_circ: 'Schaltung',
      m_photon: 'Photon',
      m_bohr: 'Wasserstoff',
      m_wave: 'Materiewelle',
      // Qubit
      q_th: 'Start θ (Grad, 0–180)',
      q_ph: 'Start φ (Grad)',
      q_seq: 'Gatter-Folge (z. B. H Z H)',
      q_start: 'Startzustand',
      q_gates: 'Gatter anhängen',
      q_err: 'Bitte θ zwischen 0 und 180 und eine Zahl für φ eingeben.',
      q_errG: (g) => `„${g}“ ist kein Gatter. Möglich: X Y Z H S T.`,
      q_state: 'Zustand',
      q_amp0: 'Amplitude α (für |0⟩)',
      q_amp1: 'Amplitude β (für |1⟩)',
      q_p0: 'P(0) = |α|²',
      q_p1: 'P(1) = |β|²',
      q_xyz: 'Bloch-Vektor (x, y, z)',
      q_angles: 'Winkel θ, φ',
      q_path: 'Weg',
      q_hint: 'Die Bloch-Kugel zeigt einen Qubit-Zustand als Pfeil: oben |0⟩, unten |1⟩, am Äquator die Überlagerungen. Jedes Gatter ist eine Drehung der Kugel.',
      q_s0: (k, th, ph) => `<b>Start:</b> ${k}. Ein Qubit ist <b>α|0⟩ + β|1⟩</b> mit komplexen Zahlen α, β und |α|² + |β|² = 1. Mit θ = ${th}° und φ = ${ph}° gilt α = cos(θ/2), β = e<sup>iφ</sup>·sin(θ/2).`,
      q_sG: (g, info) => `<b>Gatter ${g}:</b> ${info} Gerechnet wird Matrix × Vektor.`,
      q_sEnd: (p0, p1) => `<b>Messen:</b> Mit ${p0} kommt 0 heraus, mit ${p1} eine 1. Danach ist die Überlagerung weg – das Qubit ist dann genau |0⟩ oder |1⟩.`,
      // Schaltung
      c_n: 'Qubits',
      c_prog: 'Schaltung (ein Gatter pro Zeile)',
      c_syntax: 'Befehle: <code>H 0</code> · <code>X 1</code> · <code>Y</code> <code>Z</code> <code>S</code> <code>T</code> · <code>CX 0 1</code> (Steuer, Ziel) · <code>CZ 0 1</code> · <code>SWAP 0 1</code> · <code>CCX 0 1 2</code> (Toffoli). Qubit 0 steht im Ket links: |q0 q1 q2⟩.',
      c_errL: (l) => `Zeile „${l}“ ist nicht gültig.`,
      c_errG: (g) => `Unbekanntes Gatter „${g}“.`,
      c_errA: (g, n) => `${g} braucht ${n} Qubit-Nummer${n > 1 ? 'n' : ''}.`,
      c_errQ: (q, n) => `Qubit ${q} gibt es nicht – bei ${n} Qubits gehen 0 bis ${n - 1}.`,
      c_errD: 'Die Qubits eines Gatters müssen verschieden sein.',
      c_final: 'Endzustand',
      c_basis: 'Basis',
      c_amp: 'Amplitude',
      c_prob: 'Wahrscheinlichkeit',
      c_meas: (n) => `Messung (${n}×)`,
      c_count: 'gemessen',
      c_exp: 'erwartet',
      c_again: '🎲 Neu messen',
      c_ent: (l) => `⇄ Verschränkt: ${l} lassen sich nicht einzeln beschreiben. Misst man eines, steht das Ergebnis der anderen fest.`,
      c_noEnt: 'Nicht verschränkt: Jedes Qubit hat einen eigenen Zustand.',
      c_measHint: 'Gemessen wird zufällig nach den Wahrscheinlichkeiten. Je mehr Messungen, desto näher liegen die Häufigkeiten an den %-Werten.',
      c_s0: (n, k) => `<b>Start:</b> Alle ${n} Qubits sind |0⟩, zusammen ${k}. Ein Zustand aus n Qubits hat 2<sup>n</sup> Amplituden – eine für jede Bitfolge.`,
      c_sG: (g, q, info) => `<b>${g} auf ${q}:</b> ${info} Geänderte Zeilen sind mit ▲ markiert.`,
      c_sEnd: (ent) => `<b>Ergebnis:</b> Beim Messen kommt jede Bitfolge mit ihrer Wahrscheinlichkeit |Amplitude|² heraus. ${ent}`,
      // Photon
      p_kind: 'Gegeben',
      p_l: 'Wellenlänge λ',
      p_f: 'Frequenz f',
      p_e: 'Energie E',
      p_lIn: 'Wellenlänge λ in nm',
      p_fIn: 'Frequenz f in Hz (2.4G = 2,4 GHz)',
      p_eIn: 'Energie E in eV',
      p_err: 'Bitte eine positive Zahl eingeben.',
      p_range: 'Bereich',
      p_mom: 'Impuls p = h/λ',
      p_count: 'Photonen pro Sekunde bei 1 mW',
      p_s0: (g) => `<b>Gegeben:</b> ${g}. Licht besteht aus Photonen – kleinen Energiepaketen. Ihre Energie hängt nur von der Frequenz ab.`,
      p_sC: '<b>Lichtgeschwindigkeit:</b> c = λ · f. Daraus folgt die fehlende Grösse.',
      p_sE: '<b>Planck:</b> E = h · f mit h = 6,626 · 10<sup>−34</sup> J·s.',
      p_sV: '<b>In Elektronenvolt:</b> 1 eV = 1,602 · 10<sup>−19</sup> J. Abkürzung: E (eV) ≈ 1240 / λ (nm).',
      p_sP: '<b>Impuls:</b> Photonen haben keine Masse, aber einen Impuls p = h / λ – darum drückt Licht (z. B. Sonnensegel).',
      p_sR: (r) => `<b>Einordnung:</b> ${r}.`,
      bands: { gamma: 'Gammastrahlung', xray: 'Röntgenstrahlung', uv: 'Ultraviolett (UV)', vis: 'sichtbares Licht', ir: 'Infrarot', micro: 'Mikrowellen', radio: 'Radiowellen' },
      cols: { violet: 'Violett', blue: 'Blau', cyan: 'Türkis', green: 'Grün', yellow: 'Gelb', orange: 'Orange', red: 'Rot' },
      // Bohr
      b_hi: 'Oberes Niveau n (oder ∞)',
      b_lo: 'Unteres Niveau n',
      b_err: 'Bitte ganze Zahlen mit oben > unten ≥ 1 eingeben (oben auch ∞).',
      b_eHi: 'Energie oben',
      b_eLo: 'Energie unten',
      b_dE: 'Energiedifferenz ΔE',
      b_l: 'Wellenlänge λ',
      b_series: 'Serie',
      b_ser: { 1: 'Lyman (UV)', 2: 'Balmer (sichtbar/UV)', 3: 'Paschen (IR)', 4: 'Brackett (IR)', 5: 'Pfund (IR)', 6: 'Humphreys (IR)' },
      b_ion: 'Ionisierung – das Elektron verlässt das Atom.',
      b_hint: 'Fällt das Elektron von oben nach unten (Emission ↓), wird ein Photon mit genau ΔE ausgesandt. Für den Weg nach oben (Absorption ↑) muss es ein Photon mit genau dieser Energie schlucken.',
      b_s0: (a, b) => `<b>Aufgabe:</b> Übergang zwischen n = ${a} und n = ${b} im Wasserstoffatom. Nach Bohr darf das Elektron nur bestimmte Energien haben: <b>E<sub>n</sub> = −13,6 eV / n²</b>.`,
      b_sE: (n, v) => `E<sub>${n}</sub> = −13,6 eV / ${n}² = <b>${v}</b>.`,
      b_sD: 'Die Differenz ist die Energie des Photons.',
      b_sL: '<b>Wellenlänge:</b> λ = h·c / ΔE. Praktisch: h·c ≈ 1239,84 eV·nm.',
      b_sR: (s, r) => `Alle Übergänge auf n = ${s} heissen <b>${r}</b>.`,
      // Materiewelle
      w_m: 'Masse m in kg',
      w_v: 'Geschwindigkeit v in m/s',
      w_dx: 'Ortsunschärfe Δx in m',
      w_err: 'Bitte positive Zahlen eingeben, v kleiner als die Lichtgeschwindigkeit.',
      w_p: 'Impuls p = m·v',
      w_l: 'de-Broglie-Wellenlänge λ',
      w_ek: 'Bewegungsenergie',
      w_cmp: 'Vergleich',
      w_dp: 'Δp mindestens',
      w_dv: 'Δv mindestens',
      w_rel: '⚠ Über 10 % der Lichtgeschwindigkeit – die einfache Formel p = m·v wird ungenau (relativistisch).',
      w_like: (s) => `etwa so gross wie ${s}`,
      w_sizes: [
        [1e-15, 'ein Atomkern'],
        [1e-10, 'ein Atom'],
        [1e-9, 'ein kleines Molekül'],
        [5e-7, 'eine Lichtwelle'],
        [1e-5, 'eine Zelle'],
        [1e-3, 'ein Sandkorn'],
      ],
      w_tiny: 'viel kleiner als ein Atomkern – keine Welleneffekte messbar',
      w_s0: '<b>Idee (de Broglie, 1924):</b> Nicht nur Licht, auch Teilchen mit Masse verhalten sich wie Wellen. Die Wellenlänge hängt vom Impuls ab.',
      w_sP: '<b>Impuls:</b> p = m · v.',
      w_sL: '<b>Wellenlänge:</b> λ = h / p. Je schwerer und schneller, desto kürzer die Welle.',
      w_sE: '<b>Bewegungsenergie:</b> E = ½ · m · v².',
      w_sU: '<b>Unschärfe (Heisenberg):</b> Δx · Δp ≥ ħ/2. Kennt man den Ort auf Δx genau, ist der Impuls mindestens um Δp unbestimmt.',
      w_sV: '<b>Geschwindigkeit:</b> Δv = Δp / m.',
      w_sC: (s) => `<b>Fazit:</b> λ ist ${s}. Welleneffekte (z. B. Beugung) sieht man nur, wenn λ ähnlich gross ist wie Spalt oder Hindernis.`,
      // Gatter
      G: {
        X: 'Bit-Flip (NOT): tauscht die Amplituden von |0⟩ und |1⟩. Auf der Bloch-Kugel eine halbe Drehung um die x-Achse.',
        Y: 'Bit- und Phasen-Flip: tauscht und multipliziert mit ±i. Halbe Drehung um die y-Achse.',
        Z: 'Phasen-Flip: |1⟩ bekommt ein Minus. Die Messwahrscheinlichkeiten bleiben gleich, die Phase ändert sich – wichtig für Interferenz. Halbe Drehung um die z-Achse.',
        H: 'Hadamard: macht aus |0⟩ die Überlagerung (|0⟩+|1⟩)/√2 und aus |1⟩ die Überlagerung (|0⟩−|1⟩)/√2. Zweimal H hebt sich auf.',
        S: 'Phase 90°: |1⟩ wird mit i multipliziert. Viertel-Drehung um die z-Achse.',
        T: 'Phase 45°: |1⟩ wird mit e<sup>iπ/4</sup> multipliziert. Achtel-Drehung um die z-Achse.',
        CX: 'CNOT: Ist das Steuer-Qubit 1, wird das Ziel-Qubit umgedreht. Steht das Steuer-Qubit in Überlagerung, entsteht so Verschränkung.',
        CZ: 'Controlled-Z: Sind beide Qubits 1, bekommt dieser Teil ein Minus.',
        SWAP: 'SWAP: tauscht die Zustände zweier Qubits.',
        CCX: 'Toffoli: dreht das Ziel nur, wenn beide Steuer-Qubits 1 sind – ein umkehrbares UND.',
      },
    },
    en: {
      pageTitle: 'Quantum Lab',
      kicker: '// quantum lab · qubit · photon · bohr',
      title: 'Quantum <span class="accent">Lab</span>',
      lead: 'Rotate qubits on the Bloch sphere, simulate and measure small quantum circuits with entanglement, plus photon energy, the hydrogen spectrum and matter waves – each with worked steps.',
      m_qubit: 'Qubit',
      m_circ: 'Circuit',
      m_photon: 'Photon',
      m_bohr: 'Hydrogen',
      m_wave: 'Matter wave',
      q_th: 'Start θ (degrees, 0–180)',
      q_ph: 'Start φ (degrees)',
      q_seq: 'Gate sequence (e.g. H Z H)',
      q_start: 'Start state',
      q_gates: 'Append gate',
      q_err: 'Please enter θ between 0 and 180 and a number for φ.',
      q_errG: (g) => `“${g}” is not a gate. Possible: X Y Z H S T.`,
      q_state: 'State',
      q_amp0: 'Amplitude α (for |0⟩)',
      q_amp1: 'Amplitude β (for |1⟩)',
      q_p0: 'P(0) = |α|²',
      q_p1: 'P(1) = |β|²',
      q_xyz: 'Bloch vector (x, y, z)',
      q_angles: 'Angles θ, φ',
      q_path: 'Path',
      q_hint: 'The Bloch sphere shows a qubit state as an arrow: |0⟩ at the top, |1⟩ at the bottom, superpositions on the equator. Every gate is a rotation of the sphere.',
      q_s0: (k, th, ph) => `<b>Start:</b> ${k}. A qubit is <b>α|0⟩ + β|1⟩</b> with complex numbers α, β and |α|² + |β|² = 1. With θ = ${th}° and φ = ${ph}°: α = cos(θ/2), β = e<sup>iφ</sup>·sin(θ/2).`,
      q_sG: (g, info) => `<b>Gate ${g}:</b> ${info} It is computed as matrix × vector.`,
      q_sEnd: (p0, p1) => `<b>Measuring:</b> with ${p0} you get 0, with ${p1} you get 1. Afterwards the superposition is gone – the qubit is then exactly |0⟩ or |1⟩.`,
      c_n: 'Qubits',
      c_prog: 'Circuit (one gate per line)',
      c_syntax: 'Commands: <code>H 0</code> · <code>X 1</code> · <code>Y</code> <code>Z</code> <code>S</code> <code>T</code> · <code>CX 0 1</code> (control, target) · <code>CZ 0 1</code> · <code>SWAP 0 1</code> · <code>CCX 0 1 2</code> (Toffoli). Qubit 0 is on the left of the ket: |q0 q1 q2⟩.',
      c_errL: (l) => `Line “${l}” is not valid.`,
      c_errG: (g) => `Unknown gate “${g}”.`,
      c_errA: (g, n) => `${g} needs ${n} qubit number${n > 1 ? 's' : ''}.`,
      c_errQ: (q, n) => `There is no qubit ${q} – with ${n} qubits use 0 to ${n - 1}.`,
      c_errD: 'The qubits of one gate must be different.',
      c_final: 'Final state',
      c_basis: 'Basis',
      c_amp: 'Amplitude',
      c_prob: 'Probability',
      c_meas: (n) => `Measurement (${n}×)`,
      c_count: 'measured',
      c_exp: 'expected',
      c_again: '🎲 Measure again',
      c_ent: (l) => `⇄ Entangled: ${l} cannot be described one by one. Measuring one fixes the result of the others.`,
      c_noEnt: 'Not entangled: each qubit has a state of its own.',
      c_measHint: 'Each measurement is random, following the probabilities. The more measurements, the closer the counts get to the % values.',
      c_s0: (n, k) => `<b>Start:</b> all ${n} qubits are |0⟩, together ${k}. A state of n qubits has 2<sup>n</sup> amplitudes – one for every bit string.`,
      c_sG: (g, q, info) => `<b>${g} on ${q}:</b> ${info} Changed rows are marked with ▲.`,
      c_sEnd: (ent) => `<b>Result:</b> measuring gives each bit string with its probability |amplitude|². ${ent}`,
      p_kind: 'Given',
      p_l: 'Wavelength λ',
      p_f: 'Frequency f',
      p_e: 'Energy E',
      p_lIn: 'Wavelength λ in nm',
      p_fIn: 'Frequency f in Hz (2.4G = 2.4 GHz)',
      p_eIn: 'Energy E in eV',
      p_err: 'Please enter a positive number.',
      p_range: 'Range',
      p_mom: 'Momentum p = h/λ',
      p_count: 'Photons per second at 1 mW',
      p_s0: (g) => `<b>Given:</b> ${g}. Light consists of photons – small packets of energy. Their energy depends only on the frequency.`,
      p_sC: '<b>Speed of light:</b> c = λ · f. This gives the missing quantity.',
      p_sE: '<b>Planck:</b> E = h · f with h = 6.626 · 10<sup>−34</sup> J·s.',
      p_sV: '<b>In electron volts:</b> 1 eV = 1.602 · 10<sup>−19</sup> J. Shortcut: E (eV) ≈ 1240 / λ (nm).',
      p_sP: '<b>Momentum:</b> photons have no mass but a momentum p = h / λ – that is why light pushes (e.g. solar sails).',
      p_sR: (r) => `<b>Classification:</b> ${r}.`,
      bands: { gamma: 'gamma rays', xray: 'X-rays', uv: 'ultraviolet (UV)', vis: 'visible light', ir: 'infrared', micro: 'microwaves', radio: 'radio waves' },
      cols: { violet: 'violet', blue: 'blue', cyan: 'cyan', green: 'green', yellow: 'yellow', orange: 'orange', red: 'red' },
      b_hi: 'Upper level n (or ∞)',
      b_lo: 'Lower level n',
      b_err: 'Please enter whole numbers with upper > lower ≥ 1 (upper may be ∞).',
      b_eHi: 'Energy upper',
      b_eLo: 'Energy lower',
      b_dE: 'Energy difference ΔE',
      b_l: 'Wavelength λ',
      b_series: 'Series',
      b_ser: { 1: 'Lyman (UV)', 2: 'Balmer (visible/UV)', 3: 'Paschen (IR)', 4: 'Brackett (IR)', 5: 'Pfund (IR)', 6: 'Humphreys (IR)' },
      b_ion: 'Ionisation – the electron leaves the atom.',
      b_hint: 'When the electron falls from the upper to the lower level (emission ↓), a photon with exactly ΔE is sent out. To go up (absorption ↑) it has to absorb a photon with exactly this energy.',
      b_s0: (a, b) => `<b>Task:</b> transition between n = ${a} and n = ${b} in the hydrogen atom. According to Bohr, the electron may only have certain energies: <b>E<sub>n</sub> = −13.6 eV / n²</b>.`,
      b_sE: (n, v) => `E<sub>${n}</sub> = −13.6 eV / ${n}² = <b>${v}</b>.`,
      b_sD: 'The difference is the energy of the photon.',
      b_sL: '<b>Wavelength:</b> λ = h·c / ΔE. Handy: h·c ≈ 1239.84 eV·nm.',
      b_sR: (s, r) => `All transitions down to n = ${s} are called the <b>${r}</b> series.`,
      w_m: 'Mass m in kg',
      w_v: 'Speed v in m/s',
      w_dx: 'Position uncertainty Δx in m',
      w_err: 'Please enter positive numbers, v below the speed of light.',
      w_p: 'Momentum p = m·v',
      w_l: 'de Broglie wavelength λ',
      w_ek: 'Kinetic energy',
      w_cmp: 'Comparison',
      w_dp: 'Δp at least',
      w_dv: 'Δv at least',
      w_rel: '⚠ Above 10 % of the speed of light – the simple formula p = m·v gets inaccurate (relativistic).',
      w_like: (s) => `about the size of ${s}`,
      w_sizes: [
        [1e-15, 'a nucleus'],
        [1e-10, 'an atom'],
        [1e-9, 'a small molecule'],
        [5e-7, 'a light wave'],
        [1e-5, 'a cell'],
        [1e-3, 'a grain of sand'],
      ],
      w_tiny: 'far smaller than a nucleus – no wave effects measurable',
      w_s0: '<b>Idea (de Broglie, 1924):</b> not only light, but also particles with mass behave like waves. The wavelength depends on the momentum.',
      w_sP: '<b>Momentum:</b> p = m · v.',
      w_sL: '<b>Wavelength:</b> λ = h / p. The heavier and faster, the shorter the wave.',
      w_sE: '<b>Kinetic energy:</b> E = ½ · m · v².',
      w_sU: '<b>Uncertainty (Heisenberg):</b> Δx · Δp ≥ ħ/2. If the position is known to within Δx, the momentum is uncertain by at least Δp.',
      w_sV: '<b>Speed:</b> Δv = Δp / m.',
      w_sC: (s) => `<b>Conclusion:</b> λ is ${s}. Wave effects (e.g. diffraction) only show when λ is similar to the size of the slit or obstacle.`,
      G: {
        X: 'Bit flip (NOT): swaps the amplitudes of |0⟩ and |1⟩. On the Bloch sphere a half turn around the x axis.',
        Y: 'Bit and phase flip: swaps and multiplies by ±i. Half turn around the y axis.',
        Z: 'Phase flip: |1⟩ gets a minus sign. The measurement probabilities stay the same, the phase changes – important for interference. Half turn around the z axis.',
        H: 'Hadamard: turns |0⟩ into the superposition (|0⟩+|1⟩)/√2 and |1⟩ into (|0⟩−|1⟩)/√2. Two H in a row cancel out.',
        S: 'Phase 90°: |1⟩ is multiplied by i. Quarter turn around the z axis.',
        T: 'Phase 45°: |1⟩ is multiplied by e<sup>iπ/4</sup>. Eighth turn around the z axis.',
        CX: 'CNOT: if the control qubit is 1, the target qubit is flipped. If the control is in superposition, this creates entanglement.',
        CZ: 'Controlled-Z: if both qubits are 1, that part gets a minus sign.',
        SWAP: 'SWAP: swaps the states of two qubits.',
        CCX: 'Toffoli: flips the target only if both control qubits are 1 – a reversible AND.',
      },
    },
  };
  const L = () => STRINGS[TV.lang];
  // #endregion

  // #region Komplexe Zahlen und Formatierung
  const cx = (re, im = 0) => [re, im];
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const abs2 = (a) => a[0] * a[0] + a[1] * a[1];
  const EPS = 1e-9;
  const NICE = [
    [1, '1'],
    [Math.SQRT1_2, '1/√2'],
    [0.5, '1/2'],
    [Math.sqrt(3) / 2, '√3/2'],
    [Math.SQRT1_2 / 2, '1/(2√2)'],
    [0.25, '1/4'],
  ];
  const fmtR = (x) => {
    if (Math.abs(x) < EPS) return '0';
    const n = NICE.find(([v]) => Math.abs(Math.abs(x) - v) < 1e-9);
    return (x < 0 ? '−' : '') + (n ? n[1] : nf(+Math.abs(x).toFixed(4), 4));
  };
  /** komplexe Zahl lesbar: 1/√2, −i/2, 1/2 + 1/2·i */
  function fmtC(a) {
    const [re, im] = a;
    if (Math.abs(im) < EPS) return fmtR(re);
    const ims = fmtR(Math.abs(im));
    const ip = ims === '1' ? 'i' : ims + '·i';
    if (Math.abs(re) < EPS) return (im < 0 ? '−' : '') + ip;
    return `${fmtR(re)} ${im < 0 ? '−' : '+'} ${ip}`;
  }
  const pct = (p) => `${nf(+(p * 100).toFixed(1), 1)} %`;
  const deg = (r) => nf(+((r * 180) / Math.PI).toFixed(1), 1) + '°';
  /** Grösse mit Einheit: technische Schreibweise oder Zehnerpotenz */
  const q = (x, unit) => (Math.abs(x) >= 1e-12 && Math.abs(x) < 1e15 ? eng(x, unit) : `${sig(x)} ${unit}`);
  // #endregion

  // #region Gatter und Simulation
  const s2 = Math.SQRT1_2;
  const G1 = {
    X: [
      [cx(0), cx(1)],
      [cx(1), cx(0)],
    ],
    Y: [
      [cx(0), cx(0, -1)],
      [cx(0, 1), cx(0)],
    ],
    Z: [
      [cx(1), cx(0)],
      [cx(0), cx(-1)],
    ],
    H: [
      [cx(s2), cx(s2)],
      [cx(s2), cx(-s2)],
    ],
    S: [
      [cx(1), cx(0)],
      [cx(0), cx(0, 1)],
    ],
    T: [
      [cx(1), cx(0)],
      [cx(0), cx(s2, s2)],
    ],
  };
  const ARITY = { X: 1, Y: 1, Z: 1, H: 1, S: 1, T: 1, CX: 2, CZ: 2, SWAP: 2, CCX: 3 };
  const ALIAS = { CNOT: 'CX', TOFFOLI: 'CCX', NOT: 'X' };

  /** Gatter auf Zustandsvektor anwenden (Qubit 0 = höchstwertiges Bit, steht im Ket links) */
  function apply(st, n, g, qs) {
    const s = st.map((a) => a.slice());
    const bit = (k) => 1 << (n - 1 - k);
    if (G1[g]) {
      const M = G1[g];
      const b = bit(qs[0]);
      for (let i = 0; i < s.length; i++) {
        if (i & b) continue;
        const a0 = st[i];
        const a1 = st[i | b];
        s[i] = cadd(cmul(M[0][0], a0), cmul(M[0][1], a1));
        s[i | b] = cadd(cmul(M[1][0], a0), cmul(M[1][1], a1));
      }
      return s;
    }
    const swapIf = (cond, j) => {
      for (let i = 0; i < s.length; i++) if (cond(i)) [s[i], s[j(i)]] = [st[j(i)].slice(), st[i].slice()];
    };
    if (g === 'CX') swapIf((i) => i & bit(qs[0]) && !(i & bit(qs[1])), (i) => i | bit(qs[1]));
    if (g === 'CCX') swapIf((i) => i & bit(qs[0]) && i & bit(qs[1]) && !(i & bit(qs[2])), (i) => i | bit(qs[2]));
    if (g === 'SWAP') swapIf((i) => i & bit(qs[0]) && !(i & bit(qs[1])), (i) => (i ^ bit(qs[0])) | bit(qs[1]));
    if (g === 'CZ') for (let i = 0; i < s.length; i++) if (i & bit(qs[0]) && i & bit(qs[1])) s[i] = [-st[i][0], -st[i][1]];
    return s;
  }
  const zero = (n) => Array.from({ length: 2 ** n }, (_, i) => cx(i ? 0 : 1));
  const ket = (i, n) => i.toString(2).padStart(n, '0');
  /** Zustand als Formel: 1/√2|00⟩ + 1/√2|11⟩ */
  function ketSum(st, n) {
    let out = '';
    st.forEach((a, i) => {
      if (abs2(a) < EPS) return;
      let k = fmtC(a);
      if (Math.abs(a[0]) > EPS && Math.abs(a[1]) > EPS) k = `(${k})`;
      const neg = k.startsWith('−');
      if (neg) k = k.slice(1);
      if (k === '1') k = '';
      out += (out ? (neg ? ' − ' : ' + ') : neg ? '−' : '') + `${k}|${ket(i, n)}⟩`;
    });
    return out;
  }
  /** Qubits, die mit dem Rest verschränkt sind (Reinheit der reduzierten Dichtematrix < 1) */
  function entangled(st, n) {
    const out = [];
    for (let k = 0; k < n && n > 1; k++) {
      const b = 1 << (n - 1 - k);
      let p0 = 0;
      let p1 = 0;
      let co = cx(0);
      for (let i = 0; i < st.length; i++) {
        if (i & b) p1 += abs2(st[i]);
        else {
          p0 += abs2(st[i]);
          co = cadd(co, cmul(st[i], [st[i | b][0], -st[i | b][1]]));
        }
      }
      if (p0 * p0 + p1 * p1 + 2 * abs2(co) < 1 - 1e-6) out.push(k);
    }
    return out;
  }
  /** reproduzierbarer Zufall für die Messung */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function measure(st, shots, seed) {
    const r = rng(seed);
    const counts = st.map(() => 0);
    for (let s = 0; s < shots; s++) {
      let x = r();
      let i = 0;
      while (i < st.length - 1 && (x -= abs2(st[i])) > 0) i++;
      counts[i]++;
    }
    return counts;
  }
  // #endregion

  // #region Bilder
  /** Bloch-Kugel: x zum Betrachter, y nach rechts, z nach oben */
  function bloch(v, prev = null) {
    const R = 86;
    const C = 120;
    const P = ([x, y, z]) => [C + R * (y - 0.42 * x), C - R * (z - 0.26 * x)];
    const pt = (p) => P(p).map((n) => n.toFixed(1)).join(',');
    const ring = (f) =>
      Array.from({ length: 73 }, (_, i) => {
        const a = (i / 72) * 2 * Math.PI;
        return pt(f(Math.cos(a), Math.sin(a)));
      }).join(' ');
    const axis = (a, b, la, lb) => {
      const [x1, y1] = P(a.map((n) => n * 1.0));
      const [x2, y2] = P(b);
      const k = a[0] ? 1.42 : 1.22;
      const [l1x, l1y] = P(a.map((n) => n * k));
      const [l2x, l2y] = P(b.map((n) => n * k));
      return `<line class="ax" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><text x="${l1x}" y="${l1y}">${la}</text><text x="${l2x}" y="${l2y}">${lb}</text>`;
    };
    const arrow = (p, cls) => {
      const [x, y] = P(p);
      const [fx, fy] = P([p[0], p[1], 0]);
      return `<line class="drop ${cls}" x1="${x}" y1="${y}" x2="${fx}" y2="${fy}"/><line class="vec ${cls}" x1="${C}" y1="${C}" x2="${x}" y2="${y}"/><circle class="tip ${cls}" cx="${x}" cy="${y}" r="${cls ? 4 : 6}"/>`;
    };
    return `<svg class="bloch" viewBox="0 0 240 240" role="img" aria-label="Bloch">
      <circle class="sph" cx="${C}" cy="${C}" r="${R}"/>
      <polyline class="eq" points="${ring((a, b) => [a, b, 0])}"/>
      <polyline class="eq" points="${ring((a, b) => [a, 0, b])}"/>
      ${axis([0, 0, 1], [0, 0, -1], '|0⟩', '|1⟩')}${axis([1, 0, 0], [-1, 0, 0], '|+⟩', '|−⟩')}${axis([0, 1, 0], [0, -1, 0], '|+i⟩', '|−i⟩')}
      ${prev ? arrow(prev, 'old') : ''}${arrow(v, '')}</svg>`;
  }
  /** Qubit-Zustand → Bloch-Vektor */
  function blochOf([a, b]) {
    const th = 2 * Math.acos(Math.min(1, Math.sqrt(abs2(a))));
    const ph = abs2(b) < EPS || abs2(a) < EPS ? 0 : Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]);
    const v = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)].map((x) => (Math.abs(x) < 1e-9 ? 0 : x));
    return { v, th, ph: ((ph % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) };
  }
  const vecH = (vals) => `<span class="qm v">${vals.map((x) => `<span>${x}</span>`).join('')}</span>`;
  const matH = (M) => `<span class="qm m">${M.flat().map((x) => `<span>${fmtC(x)}</span>`).join('')}</span>`;
  const bar = (p) => `<span class="pbar"><i style="width:${(p * 100).toFixed(1)}%"></i></span><b class="mono">${pct(p)}</b>`;

  /** Schaltbild: ein Gatter pro Spalte, hi = aktuelle Spalte */
  function circuit(n, ops, hi = -1) {
    const W = 56;
    const H = 44;
    const X0 = 64;
    const w = X0 + Math.max(1, ops.length) * W + 24;
    const hgt = n * H + 8;
    const y = (k) => 26 + k * H;
    let s = '';
    for (let k = 0; k < n; k++) s += `<text class="wl" x="4" y="${y(k) + 5}">q${k} |0⟩</text><line class="wire" x1="58" y1="${y(k)}" x2="${w - 8}" y2="${y(k)}"/>`;
    ops.forEach((o, i) => {
      const x = X0 + i * W + W / 2;
      const cls = i === hi ? 'on' : hi >= 0 && i > hi ? 'dim' : '';
      let g = '';
      const dot = (k) => `<circle class="dot" cx="${x}" cy="${y(k)}" r="5"/>`;
      const plus = (k) => `<circle class="oplus" cx="${x}" cy="${y(k)}" r="11"/><line class="gl" x1="${x - 11}" y1="${y(k)}" x2="${x + 11}" y2="${y(k)}"/><line class="gl" x1="${x}" y1="${y(k) - 11}" x2="${x}" y2="${y(k) + 11}"/>`;
      const cross = (k) => `<path class="gl" d="M${x - 7} ${y(k) - 7}l14 14M${x + 7} ${y(k) - 7}l-14 14"/>`;
      const vline = (a, b) => `<line class="gl" x1="${x}" y1="${y(Math.min(a, b))}" x2="${x}" y2="${y(Math.max(a, b))}"/>`;
      const q_ = o.q;
      if (G1[o.g]) g = `<rect class="gbox" x="${x - 15}" y="${y(q_[0]) - 15}" width="30" height="30" rx="6"/><text class="gt" x="${x}" y="${y(q_[0]) + 5}">${o.g}</text>`;
      else if (o.g === 'CX') g = vline(q_[0], q_[1]) + dot(q_[0]) + plus(q_[1]);
      else if (o.g === 'CCX') g = vline(Math.min(...q_), Math.max(...q_)) + dot(q_[0]) + dot(q_[1]) + plus(q_[2]);
      else if (o.g === 'CZ') g = vline(q_[0], q_[1]) + dot(q_[0]) + dot(q_[1]);
      else if (o.g === 'SWAP') g = vline(q_[0], q_[1]) + cross(q_[0]) + cross(q_[1]);
      s += `<g class="col ${cls}">${i === hi ? `<rect class="hl" x="${x - W / 2 + 3}" y="2" width="${W - 6}" height="${hgt - 4}" rx="8"/>` : ''}${g}</g>`;
    });
    return `<div class="qcwrap"><svg class="qcirc" viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}" role="img" aria-label="Circuit">${s}</svg></div>`;
  }
  function stateTable(st, n, prev = null, counts = null) {
    const shots = counts ? counts.reduce((a, b) => a + b, 0) : 0;
    const rows = st
      .map((a, i) => {
        const p = abs2(a);
        const chg = prev && (Math.abs(prev[i][0] - a[0]) > EPS || Math.abs(prev[i][1] - a[1]) > EPS);
        if (counts) return `<tr class="${p < EPS ? 'zero' : ''}"><td class="mono"><b>|${ket(i, n)}⟩</b></td><td class="mono">${pct(p)}</td><td class="pcell">${bar(counts[i] / shots)}<small class="mono"> (${counts[i]})</small></td></tr>`;
        return `<tr class="${p < EPS ? 'zero' : ''} ${chg ? 'chg' : ''}"><td class="mono"><b>|${ket(i, n)}⟩</b>${chg ? ' ▲' : ''}</td><td class="mono">${fmtC(a)}</td><td class="pcell">${bar(p)}</td></tr>`;
      })
      .join('');
    return `<div class="pwrap"><table class="htable qtab"><thead><tr><th>${t('c_basis')}</th>${counts ? `<th>${t('c_exp')}</th><th>${t('c_count')}</th>` : `<th>${t('c_amp')}</th><th>${t('c_prob')}</th>`}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  // #endregion

  // #region Modus Qubit
  const PRESETS = [
    ['|0⟩', 0, 0],
    ['|1⟩', 180, 0],
    ['|+⟩', 90, 0],
    ['|−⟩', 90, 180],
    ['|+i⟩', 90, 90],
    ['|−i⟩', 90, 270],
  ];
  const startName = (th, ph) => {
    const p = PRESETS.find(([, a, b]) => a === th && (th === 0 || th === 180 || ((b - ph) % 360) === 0));
    return p ? p[0] : `θ = ${nf(th)}°, φ = ${nf(ph)}°`;
  };
  const qubit = {
    def: { th: '0', ph: '0', seq: 'H' },
    inputs: (c) =>
      row(field('th', t('q_th'), c.th, { cls: '' }), field('ph', t('q_ph'), c.ph, { cls: '' }), field('seq', t('q_seq'), c.seq, { mode: 'text' })) +
      labeled(t('q_start'), ex(PRESETS.map(([l, a, b]) => [l, { th: String(a), ph: String(b) }]))) +
      labeled(
        t('q_gates'),
        `<div class="row ex">${Object.keys(G1)
          .map((g) => `<button type="button" class="btn sm gbtn" data-gate="${g}">${g}</button>`)
          .join('')}<button type="button" class="btn sm" data-gate="⌫" title="⌫">⌫</button><button type="button" class="btn sm" data-gate="✕">✕</button></div>`,
      ),
    calc(c) {
      const th = num(c.th);
      const ph = num(c.ph);
      if (th === null || ph === null || th < 0 || th > 180) return { error: t('q_err') };
      const gs = String(c.seq).toUpperCase().match(/[A-Z]+/g) || [];
      const bad = gs.find((g) => !G1[g]);
      if (bad) return { error: t('q_errG', bad) };
      const tr = (th * Math.PI) / 180;
      const pr = (ph * Math.PI) / 180;
      let s = [cx(Math.cos(tr / 2)), cx(Math.cos(pr) * Math.sin(tr / 2), Math.sin(pr) * Math.sin(tr / 2))].map((a) => a.map((x) => (Math.abs(x) < 1e-12 ? 0 : x)));
      const hist = [{ s }];
      for (const g of gs) {
        s = apply(s, 1, g, [0]);
        hist.push({ g, s });
      }
      return { th, ph, gs, hist, s, b: blochOf(s) };
    },
    quick(st) {
      const [a, b] = st.s;
      const v = st.b.v;
      const path = [startName(st.th, st.ph), ...st.gs].join(' → ');
      return [
        [
          `|ψ⟩ = ${ketSum(st.s, 1)}`,
          `<div class="qgrid">${bloch(v)}<div>${outs([
            orow(t('q_amp0'), fmtC(a), '', fmtC(a)),
            orow(t('q_amp1'), fmtC(b), '', fmtC(b)),
            orow(t('q_p0'), bar(abs2(a)), '', null, true),
            orow(t('q_p1'), bar(abs2(b)), '', null, true),
            orow(t('q_xyz'), v.map((x) => nf(+x.toFixed(3), 3)).join(' · ')),
            orow(t('q_angles'), `${deg(st.b.th)} · ${deg(st.b.ph)}`),
            orow(t('q_path'), esc(path)),
          ])}</div></div><p class="hint">${t('q_hint')}</p>`,
        ],
      ];
    },
    task: (st) => [startName(st.th, st.ph), ...st.gs].join(' → '),
    steps(st) {
      const L_ = L();
      const out = [{ html: board(`<div class="qgrid">${bloch(blochOf(st.hist[0].s).v)}${line(`|ψ⟩ = ${ketSum(st.hist[0].s, 1)}`)}</div>`), text: L_.q_s0(startName(st.th, st.ph), nf(st.th), nf(st.ph)) }];
      for (let i = 1; i < st.hist.length; i++) {
        const { g, s } = st.hist[i];
        const p = st.hist[i - 1].s;
        out.push({
          html: board(
            `<div class="qgrid">${bloch(blochOf(s).v, blochOf(p).v)}<div>${line(`${g} · ${vecH(p.map(fmtC))} = ${matH(G1[g])} · ${vecH(p.map(fmtC))} = ${vecH(s.map(fmtC))}`, true)}${line(`|ψ⟩ = ${ketSum(s, 1)}`)}${line(
              `P(0) = ${pct(abs2(s[0]))} · P(1) = ${pct(abs2(s[1]))}`,
            )}</div></div>`,
          ),
          text: L_.q_sG(g, L_.G[g]),
        });
      }
      out.push({ html: board(`<div class="qgrid">${bloch(st.b.v)}<div>${line(bar(abs2(st.s[0])) + ' → 0')}${line(bar(abs2(st.s[1])) + ' → 1')}</div></div>`), text: L_.q_sEnd(pct(abs2(st.s[0])), pct(abs2(st.s[1]))) });
      return out;
    },
    click(e, c, re) {
      const b = e.target.closest('[data-gate]');
      if (!b) return;
      const g = b.dataset.gate;
      const parts = String(c.seq).trim().split(/\s+/).filter(Boolean);
      if (g === '⌫') parts.pop();
      else if (g === '✕') parts.length = 0;
      else parts.push(g);
      c.seq = parts.join(' ');
      re();
    },
  };
  // #endregion

  // #region Modus Schaltung
  function parseProg(src, n) {
    const ops = [];
    for (const raw of String(src).split(/[\n;]+/)) {
      const l = raw.trim();
      if (!l || l.startsWith('#') || l.startsWith('//')) continue;
      const m = l.match(/^([A-Za-z]+)\s*(.*)$/);
      if (!m) throw t('c_errL', l);
      let g = m[1].toUpperCase();
      g = ALIAS[g] || g;
      if (!ARITY[g]) throw t('c_errG', m[1]);
      let ids = m[2].match(/\d+/g) || [];
      if (ids.length === 1 && ARITY[g] > 1 && ids[0].length === ARITY[g]) ids = ids[0].split(''); // CX01 = CX 0 1
      const qs = ids.map(Number);
      if (qs.length !== ARITY[g]) throw t('c_errA', g, ARITY[g]);
      const badQ = qs.find((k) => k >= n);
      if (badQ !== undefined) throw t('c_errQ', badQ, n);
      if (new Set(qs).size !== qs.length) throw t('c_errD');
      ops.push({ g, q: qs });
    }
    return ops;
  }
  const opName = (o) => (o.g === 'CX' ? `q${o.q[0]} → q${o.q[1]}` : o.g === 'CCX' ? `q${o.q[0]}, q${o.q[1]} → q${o.q[2]}` : o.q.map((k) => 'q' + k).join(', '));
  const SHOTS = 1000;
  const circ = {
    def: { n: '2', prog: 'H 0\nCX 0 1', seed: 1 },
    inputs: (c) =>
      labeled(t('c_n'), seg('n', [['1', '1'], ['2', '2'], ['3', '3']], c.n)) +
      row(field('prog', t('c_prog'), c.prog, { area: true, rows: 4 })) +
      `<p class="hint">${t('c_syntax')}</p>` +
      ex([
        [de() ? 'Überlagerung' : 'Superposition', { n: '1', prog: 'H 0' }],
        [de() ? 'Interferenz H·H' : 'Interference H·H', { n: '1', prog: 'H 0\nH 0' }],
        ['Bell |Φ+⟩', { n: '2', prog: 'H 0\nCX 0 1' }],
        ['Bell |Ψ−⟩', { n: '2', prog: 'X 0\nX 1\nH 0\nCX 0 1' }],
        ['GHZ', { n: '3', prog: 'H 0\nCX 0 1\nCX 1 2' }],
        ['Deutsch', { n: '2', prog: 'X 1\nH 0\nH 1\nCX 0 1\nH 0' }],
        ['SWAP', { n: '2', prog: 'X 0\nSWAP 0 1' }],
        ['Toffoli', { n: '3', prog: 'X 0\nX 1\nCCX 0 1 2' }],
        [de() ? 'Alle 8 gleich' : 'All 8 equal', { n: '3', prog: 'H 0\nH 1\nH 2' }],
      ]),
    calc(c) {
      const n = Math.max(1, Math.min(3, +c.n || 2));
      let ops;
      try {
        ops = parseProg(c.prog, n);
      } catch (err) {
        return { error: String(err) };
      }
      let s = zero(n);
      const hist = [s];
      for (const o of ops) hist.push((s = apply(s, n, o.g, o.q)));
      return { n, ops, hist, s, ent: entangled(s, n), counts: measure(s, SHOTS, c.seed || 1) };
    },
    entText: (st) => (st.ent.length ? t('c_ent', st.ent.map((k) => 'q' + k).join(', ')) : t('c_noEnt')),
    quick(st) {
      const ent = `<p class="msg ${st.ent.length ? 'ok' : ''}">${circ.entText(st)}</p>`;
      return [
        [t('c_final'), circuit(st.n, st.ops) + `<p class="sum big mono">|ψ⟩ = ${ketSum(st.s, st.n)}</p>` + (st.n > 1 ? ent : '') + stateTable(st.s, st.n)],
        [t('c_meas', SHOTS), stateTable(st.s, st.n, null, st.counts) + `<div class="row ex"><button type="button" class="btn sm" data-remeasure>${t('c_again')}</button></div><p class="hint">${t('c_measHint')}</p>`],
      ];
    },
    task: (st) => st.ops.map((o) => `${o.g} ${o.q.join(' ')}`).join(' · ') || '|' + '0'.repeat(st.n) + '⟩',
    steps(st) {
      const L_ = L();
      const out = [{ html: board(circuit(st.n, st.ops, -1) + stateTable(st.hist[0], st.n)), text: L_.c_s0(st.n, `|${'0'.repeat(st.n)}⟩`) }];
      st.ops.forEach((o, i) => {
        out.push({
          html: board(circuit(st.n, st.ops, i) + line(`|ψ⟩ = ${ketSum(st.hist[i + 1], st.n)}`, true) + stateTable(st.hist[i + 1], st.n, st.hist[i])),
          text: L_.c_sG(o.g, opName(o), L_.G[o.g]),
        });
      });
      out.push({ html: board(circuit(st.n, st.ops) + stateTable(st.s, st.n, null, st.counts)), text: L_.c_sEnd(st.n > 1 ? circ.entText(st) : '') });
      return out;
    },
    click(e, c, re) {
      if (!e.target.closest('[data-remeasure]')) return;
      c.seed = (c.seed || 1) + 1;
      re();
    },
  };
  // #endregion

  // #region Modus Photon
  function band(l) {
    const B = L().bands;
    const C_ = L().cols;
    const nm = l * 1e9;
    if (nm < 0.01) return [B.gamma, 'gamma'];
    if (nm < 10) return [B.xray, 'xray'];
    if (nm < 380) return [B.uv, 'uv'];
    if (nm <= 750) {
      const col = nm < 450 ? C_.violet : nm < 485 ? C_.blue : nm < 500 ? C_.cyan : nm < 565 ? C_.green : nm < 590 ? C_.yellow : nm < 625 ? C_.orange : C_.red;
      return [`${B.vis} · ${col}`, 'vis'];
    }
    if (nm < 1e6) return [B.ir, 'ir'];
    if (nm < 1e9) return [B.micro, 'micro'];
    return [B.radio, 'radio'];
  }
  /** Spektrum-Leiste, logarithmisch 1 pm … 1 km, mit Marker ▲ */
  function spectrum(l) {
    const pos = (x) => ((Math.log10(x) + 12) / 15) * 100;
    const B = L().bands;
    const seg_ = [
      ['gamma', 1e-12, 1e-11],
      ['xray', 1e-11, 1e-8],
      ['uv', 1e-8, 3.8e-7],
      ['vis', 3.8e-7, 7.5e-7],
      ['ir', 7.5e-7, 1e-3],
      ['micro', 1e-3, 1],
      ['radio', 1, 1e3],
    ];
    const p = Math.max(0, Math.min(100, pos(l)));
    return `<div class="spec">${seg_.map(([k, a, b]) => `<span class="sb ${k}" style="left:${pos(a)}%;width:${pos(b) - pos(a)}%" title="${B[k]}"></span>`).join('')}<span class="mk" style="left:${p}%">▲</span></div><div class="speclab"><span>γ</span><span>${de() ? 'Röntgen' : 'X-ray'}</span><span>UV</span><span>${de() ? 'Licht' : 'light'}</span><span>IR</span><span>${de() ? 'Mikro' : 'micro'}</span><span>Radio</span></div>`;
  }
  const photon = {
    def: { k: 'l', v: '532' },
    inputs: (c) =>
      labeled(t('p_kind'), seg('k', [['l', t('p_l')], ['f', t('p_f')], ['e', t('p_e')]], c.k)) +
      row(field('v', t({ l: 'p_lIn', f: 'p_fIn', e: 'p_eIn' }[c.k]), c.v, { mode: c.k === 'f' ? 'text' : 'decimal' })) +
      ex([
        [de() ? 'Grüner Laser 532 nm' : 'Green laser 532 nm', { k: 'l', v: '532' }],
        [de() ? 'Roter Laser 650 nm' : 'Red laser 650 nm', { k: 'l', v: '650' }],
        ['UV-C 254 nm', { k: 'l', v: '254' }],
        [de() ? 'Röntgen 0,1 nm' : 'X-ray 0.1 nm', { k: 'l', v: '0.1' }],
        ['WLAN 2,4 GHz', { k: 'f', v: '2.4G' }],
        ['UKW 100 MHz', { k: 'f', v: '100M' }],
        ['1 eV', { k: 'e', v: '1' }],
      ]),
    calc(c) {
      const x = c.k === 'f' ? si(c.v) : num(c.v);
      if (x === null || !(x > 0)) return { error: t('p_err') };
      const l = c.k === 'l' ? x * 1e-9 : c.k === 'f' ? c0 / x : (HC / x) * 1e-9;
      const f = c0 / l;
      const E = h * f;
      return { k: c.k, x, l, f, E, eV: E / e0, p: h / l, N: 1e-3 / E, band: band(l) };
    },
    given: (st) => (st.k === 'l' ? `λ = ${q(st.l, 'm')}` : st.k === 'f' ? `f = ${q(st.f, 'Hz')}` : `E = ${sig(st.eV)} eV`),
    quick: (st) => [
      [
        `${q(st.l, 'm')} · ${sig(st.eV)} eV · ${st.band[0]}`,
        spectrum(st.l) +
          outs([
            orow(t('p_l'), q(st.l, 'm'), '', String(st.l), st.k !== 'l'),
            orow(t('p_f'), q(st.f, 'Hz'), '', String(st.f), st.k !== 'f'),
            orow(t('p_e'), `${sig(st.eV)} eV`, q(st.E, 'J'), String(st.eV), st.k !== 'e'),
            orow(t('p_mom'), `${sig(st.p)} kg·m/s`),
            orow(t('p_range'), st.band[0]),
            orow(t('p_count'), sig(st.N), 'N = P / E'),
          ]),
      ],
    ],
    task: (st) => photon.given(st),
    steps(st) {
      const L_ = L();
      const pic = () => spectrum(st.l);
      const items = [];
      if (st.k === 'l') items.push({ line: `f = c / λ = 299 792 458 m/s / ${q(st.l, 'm')} = <b>${q(st.f, 'Hz')}</b>`, text: L_.p_sC });
      if (st.k === 'f') items.push({ line: `λ = c / f = 299 792 458 m/s / ${q(st.f, 'Hz')} = <b>${q(st.l, 'm')}</b>`, text: L_.p_sC });
      if (st.k === 'e') {
        items.push({ line: `E = ${sig(st.eV)} eV · 1,602·10<sup>−19</sup> J/eV = <b>${q(st.E, 'J')}</b>`, text: L_.p_sV });
        items.push({ line: `f = E / h = ${q(st.E, 'J')} / 6,626·10<sup>−34</sup> J·s = <b>${q(st.f, 'Hz')}</b>`, text: L_.p_sE });
        items.push({ line: `λ = c / f = <b>${q(st.l, 'm')}</b>`, text: L_.p_sC });
      } else {
        items.push({ line: `E = h · f = 6,626·10<sup>−34</sup> J·s · ${q(st.f, 'Hz')} = <b>${q(st.E, 'J')}</b>`, text: L_.p_sE });
        items.push({ line: `E = ${q(st.E, 'J')} / 1,602·10<sup>−19</sup> J/eV = <b>${sig(st.eV)} eV</b> (≈ 1240 / ${sig(st.l * 1e9)})`, text: L_.p_sV });
      }
      items.push({ line: `p = h / λ = <b>${sig(st.p)} kg·m/s</b>`, text: L_.p_sP });
      items.push({ line: `→ <b>${st.band[0]}</b>`, text: L_.p_sR(st.band[0]) });
      return lineSteps(L_.p_s0(photon.given(st)), items, pic);
    },
  };
  // #endregion

  // #region Modus Wasserstoff
  const En = (n) => (n === Infinity ? 0 : -EH / (n * n));
  const eV = (x) => `${nf(+x.toFixed(3), 3)} eV`;
  function levels(hi, lo) {
    const W = 320;
    const Hh = 250;
    const top = 26;
    const y = (E) => top + (E / -EH) * (Hh - top - 16);
    const ns = [...new Set([1, 2, 3, 4, 5, 6, lo, hi].filter((n) => n !== Infinity && n <= 12))].sort((a, b) => a - b);
    let s = `<line class="lv inf" x1="70" y1="${y(0)}" x2="${W - 92}" y2="${y(0)}"/><text class="ll" x="8" y="${y(0) + 4}">n = ∞</text><text class="le" x="${W - 6}" y="${y(0) + 4}">0 eV</text>`;
    ns.forEach((n) => {
      const on = n === hi || n === lo;
      const yy = y(En(n));
      s += `<line class="lv ${on ? 'on' : ''}" x1="70" y1="${yy}" x2="${W - 92}" y2="${yy}"/>`;
      if (n <= 3 || on) s += `<text class="ll ${on ? 'on' : ''}" x="8" y="${yy + 4}">n = ${n}</text><text class="le" x="${W - 6}" y="${yy + 4}">${eV(En(n))}</text>`;
    });
    const y1 = y(En(hi));
    const y2 = y(En(lo));
    const ax = (70 + W - 92) / 2;
    s += `<line class="tr" x1="${ax}" y1="${y1}" x2="${ax}" y2="${y2 - 8}"/><path class="trh" d="M${ax - 6} ${y2 - 10} L${ax} ${y2} L${ax + 6} ${y2 - 10}Z"/>`;
    return `<svg class="levels" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Bohr">${s}</svg>`;
  }
  const bohr = {
    def: { hi: '3', lo: '2' },
    inputs: (c) =>
      row(field('hi', t('b_hi'), c.hi, { mode: 'text', cls: '' }), field('lo', t('b_lo'), c.lo, { cls: '' })) +
      ex([
        ['Hα 3 → 2', { hi: '3', lo: '2' }],
        ['Hβ 4 → 2', { hi: '4', lo: '2' }],
        ['Hγ 5 → 2', { hi: '5', lo: '2' }],
        ['Lyman α 2 → 1', { hi: '2', lo: '1' }],
        ['Paschen α 4 → 3', { hi: '4', lo: '3' }],
        [de() ? 'Ionisierung ∞ → 1' : 'Ionisation ∞ → 1', { hi: '∞', lo: '1' }],
      ]),
    calc(c) {
      const hs = String(c.hi).trim().toLowerCase();
      const hi = ['∞', 'inf', 'unendlich', 'infinity'].includes(hs) ? Infinity : /^\d+$/.test(hs) ? +hs : NaN;
      const lo = /^\d+$/.test(String(c.lo).trim()) ? +c.lo : NaN;
      if (!(lo >= 1) || !(hi > lo) || (hi !== Infinity && hi > 1000)) return { error: t('b_err') };
      const dE = En(hi) - En(lo);
      const l = (HC / dE) * 1e-9;
      return { hi, lo, dE, l, band: band(l) };
    },
    nh: (st) => (st.hi === Infinity ? '∞' : st.hi),
    quick(st) {
      const ser = L().b_ser[st.lo] || '–';
      return [
        [
          `${bohr.nh(st)} → ${st.lo} · ${q(st.l, 'm')} · ${st.band[0]}`,
          `<div class="qgrid">${levels(st.hi, st.lo)}<div>${outs([
            orow(t('b_eHi'), eV(En(st.hi))),
            orow(t('b_eLo'), eV(En(st.lo))),
            orow(t('b_dE'), eV(st.dE), '', String(st.dE), true),
            orow(t('b_l'), q(st.l, 'm'), '', String(st.l), true),
            orow(t('b_series'), ser),
            orow(t('p_range'), st.band[0]),
          ])}${st.hi === Infinity ? `<p class="msg">${t('b_ion')}</p>` : ''}</div></div>` +
            spectrum(st.l) +
            `<p class="hint">${t('b_hint')}</p>`,
        ],
      ];
    },
    task: (st) => `n = ${bohr.nh(st)} → n = ${st.lo}`,
    steps(st) {
      const L_ = L();
      const nh = bohr.nh(st);
      const items = [
        { line: st.hi === Infinity ? `E<sub>∞</sub> = 0 eV` : `E<sub>${nh}</sub> = −13,6 eV / ${nh}² = <b>${eV(En(st.hi))}</b>`, text: st.hi === Infinity ? L_.b_ion : L_.b_sE(nh, eV(En(st.hi))) },
        { line: `E<sub>${st.lo}</sub> = −13,6 eV / ${st.lo}² = <b>${eV(En(st.lo))}</b>`, text: L_.b_sE(st.lo, eV(En(st.lo))) },
        { line: `ΔE = ${eV(En(st.hi))} − (${eV(En(st.lo))}) = <b>${eV(st.dE)}</b>`, text: L_.b_sD },
        { line: `λ = 1239,84 eV·nm / ${eV(st.dE)} = <b>${q(st.l, 'm')}</b>`, text: L_.b_sL },
      ];
      if (L_.b_ser[st.lo]) items.push({ line: `→ <b>${L_.b_ser[st.lo]}</b> · ${st.band[0]}`, text: L_.b_sR(st.lo, L_.b_ser[st.lo]) });
      return lineSteps(L_.b_s0(nh, st.lo), items, () => levels(st.hi, st.lo));
    },
  };
  // #endregion

  // #region Modus Materiewelle
  const ME = 9.1093837015e-31;
  const MP = 1.67262192369e-27;
  const MN = 1.67492749804e-27;
  function sizeOf(l) {
    const S = L().w_sizes;
    if (l < 1e-16) return L().w_tiny;
    const best = S.reduce((a, b) => (Math.abs(Math.log10(b[0] / l)) < Math.abs(Math.log10(a[0] / l)) ? b : a));
    return t('w_like', best[1]);
  }
  const wave = {
    def: { m: String(ME), v: '1e6', dx: '1e-10' },
    inputs: (c) =>
      row(field('m', t('w_m'), c.m, { mode: 'text' }), field('v', t('w_v'), c.v, { mode: 'text', cls: '' }), field('dx', t('w_dx'), c.dx, { mode: 'text', cls: '' })) +
      ex([
        [de() ? 'Elektron · 10⁶ m/s' : 'Electron · 10⁶ m/s', { m: String(ME), v: '1e6', dx: '1e-10' }],
        [de() ? 'Elektron · 1 % c' : 'Electron · 1 % c', { m: String(ME), v: '2997924.58', dx: '1e-10' }],
        [de() ? 'Proton · 10⁵ m/s' : 'Proton · 10⁵ m/s', { m: String(MP), v: '1e5', dx: '1e-15' }],
        [de() ? 'Neutron thermisch' : 'Thermal neutron', { m: String(MN), v: '2200', dx: '1e-10' }],
        [de() ? 'Tennisball · 50 m/s' : 'Tennis ball · 50 m/s', { m: '0.057', v: '50', dx: '1e-3' }],
      ]),
    calc(c) {
      const m = num(c.m);
      const v = num(c.v);
      const dx = num(c.dx);
      if (!(m > 0) || !(v > 0) || v >= c0 || !(dx > 0)) return { error: t('w_err') };
      const p = m * v;
      const l = h / p;
      const Ek = 0.5 * m * v * v;
      const dp = hbar / (2 * dx);
      return { m, v, dx, p, l, Ek, dp, dv: dp / m, rel: v > 0.1 * c0 };
    },
    quick: (st) => [
      [
        `λ = ${q(st.l, 'm')} · ${sizeOf(st.l)}`,
        outs([
          orow(t('w_p'), `${sig(st.p)} kg·m/s`),
          orow(t('w_l'), q(st.l, 'm'), '', String(st.l), true),
          orow(t('w_ek'), q(st.Ek, 'J'), `${sig(st.Ek / e0)} eV`),
          orow(t('w_cmp'), sizeOf(st.l)),
          orow(t('w_dp'), `${sig(st.dp)} kg·m/s`, `Δx = ${q(st.dx, 'm')}`),
          orow(t('w_dv'), `${sig(st.dv)} m/s`, `${sig((st.dv / st.v) * 100, 3)} % v`, null, true),
        ]) + (st.rel ? `<p class="msg bad">${t('w_rel')}</p>` : ''),
      ],
    ],
    task: (st) => `m = ${sig(st.m)} kg · v = ${sig(st.v)} m/s`,
    steps(st) {
      const L_ = L();
      return lineSteps(L_.w_s0, [
        { line: `p = ${sig(st.m)} kg · ${sig(st.v)} m/s = <b>${sig(st.p)} kg·m/s</b>`, text: L_.w_sP },
        { line: `λ = 6,626·10<sup>−34</sup> J·s / ${sig(st.p)} kg·m/s = <b>${q(st.l, 'm')}</b>`, text: L_.w_sL },
        { line: `E = ½ · ${sig(st.m)} kg · (${sig(st.v)} m/s)² = <b>${q(st.Ek, 'J')}</b> = ${sig(st.Ek / e0)} eV`, text: L_.w_sE },
        { line: `Δp ≥ ħ / (2·Δx) = 1,055·10<sup>−34</sup> J·s / (2 · ${q(st.dx, 'm')}) = <b>${sig(st.dp)} kg·m/s</b>`, text: L_.w_sU },
        { line: `Δv = Δp / m = <b>${sig(st.dv)} m/s</b> (${sig((st.dv / st.v) * 100, 3)} % ${de() ? 'von' : 'of'} v)`, text: L_.w_sV },
        { line: `→ <b>${sizeOf(st.l)}</b>`, text: L_.w_sC(sizeOf(st.l)) },
      ]);
    },
  };
  // #endregion

  const lab = TVLab({ store: 'tv-quant', glyph: 'ψ', strings: STRINGS, modes: { qubit, circ, photon, bohr, wave } });
  window.QuantLab = Object.assign(lab, { apply, zero, ketSum, entangled, measure, blochOf, fmtC, parseProg, band, En, HC, EH });
})();
