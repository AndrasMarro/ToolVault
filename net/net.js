/* Net Lab · Netzwerk-Rechner mit Rechenweg.
   Modi: Subnetz (IPv4/CIDR) · Subnetting (gleich grosse Netze oder VLSM) · IPv6 kürzen/ausschreiben · Ports (Nachschlagen). */
(() => {
  'use strict';
  const { esc } = TV;
  const { nf, field, seg, labeled, ex, row, board, line, orow, outs, lineSteps } = TVLab;
  const t = TV.t;
  const de = () => TV.lang === 'de';

  // #region Texte
  const STRINGS = {
    de: {
      pageTitle: 'Net Lab',
      kicker: '// net lab · ip · subnetz · cidr',
      title: 'Net <span class="accent">Lab</span>',
      lead: 'Subnetze berechnen, Netze aufteilen (auch VLSM), IPv6-Adressen kürzen und ausschreiben, Ports nachschlagen – mit Binär-Rechenweg Bit für Bit.',
      m_sub: 'Subnetz',
      m_split: 'Subnetting',
      m_v6: 'IPv6',
      m_ports: 'Ports',
      e_ip: 'Bitte eine gültige IPv4-Adresse eingeben (z. B. 192.168.10.77).',
      e_pre: 'Präfix /0 … /32 oder eine gültige Subnetzmaske eingeben (z. B. /26 oder 255.255.255.192).',
      e_mask: 'Diese Maske ist ungültig: Die Einsen müssen lückenlos links stehen.',
      // Subnetz
      s_ip: 'IP-Adresse',
      s_pre: 'Präfix /n oder Subnetzmaske',
      s_ip2: 'Zweite IP (optional): im selben Netz?',
      ip: 'IP-Adresse',
      mask: 'Subnetzmaske',
      wild: 'Wildcard-Maske',
      net: 'Netzadresse',
      bc: 'Broadcast',
      first: 'Erster Host',
      last: 'Letzter Host',
      hosts: 'Nutzbare Hosts',
      next: 'Nächstes Netz',
      kind: 'Art',
      netPart: (n) => `Netzanteil · ${n} Bit`,
      hostPart: (h) => `Hostanteil · ${h} Bit`,
      same: (b) => `✓ ${b} liegt im selben Netz.`,
      other: (b, n) => `✗ ${b} liegt in einem anderen Netz (${n}).`,
      k_priv: 'privat (RFC 1918) – nicht im Internet geroutet',
      k_pub: 'öffentlich',
      k_loop: 'Loopback (eigener Rechner)',
      k_link: 'Link-Local (APIPA, kein DHCP)',
      k_cgn: 'Carrier-Grade NAT (Provider)',
      k_multi: 'Multicast (Klasse D)',
      k_res: 'reserviert (Klasse E)',
      k_zero: '„dieses Netz“ (0.0.0.0/8)',
      cls: (c) => `Klasse ${c} (historisch)`,
      s_intro: (ip, n) => `<b>Aufgabe:</b> Zu ${ip}/${n} Netzadresse, Broadcast und Hostbereich bestimmen. Das <b>Präfix /${n}</b> sagt: Die ersten ${n} Bit gehören zum Netz, die restlichen ${32 - n} Bit zum Host.`,
      s_bin: 'Die IP-Adresse in Binär schreiben – jedes Oktett (Zahl zwischen den Punkten) als 8 Bit mit den Stellenwerten 128 64 32 16 8 4 2 1.',
      s_mask: (n, m) => `Die Subnetzmaske hat <b>${n} Einsen</b> von links, dann Nullen. In Dezimal: <b>${m}</b>.`,
      s_and: '<b>Netzadresse = IP UND Maske</b> (bitweise AND: nur 1 und 1 ergibt 1). Praktisch heisst das: Netzanteil abschreiben, alle Hostbits auf 0 setzen.',
      s_bc: '<b>Broadcast</b> = Netzanteil abschreiben, alle Hostbits auf 1 setzen. An diese Adresse geht eine Nachricht an alle Geräte im Netz.',
      s_range: 'Der <b>erste Host</b> ist Netzadresse + 1, der <b>letzte Host</b> ist Broadcast − 1. Alles dazwischen kann an Geräte vergeben werden.',
      s_hosts: (h, all, n) => `Mit ${h} Hostbits gibt es 2${'<sup>' + h + '</sup>'} = ${all} Adressen. Netzadresse und Broadcast sind reserviert → <b>${n} nutzbare Hosts</b>.`,
      s_h31: 'Bei /31 gibt es nur 2 Adressen – beide werden für eine Punkt-zu-Punkt-Verbindung genutzt (RFC 3021), es gibt keinen Broadcast.',
      s_h32: 'Bei /32 ist die Adresse genau ein einzelner Host.',
      s_cmp: (b) => `Liegt ${b} im selben Netz? Auch diese IP mit der Maske verUNDen und die Netzadressen vergleichen.`,
      oct: (o, v, sum) => `${v} = ${sum || '0'} → <b>${o}</b>`,
      // Subnetting
      sp_base: 'Ausgangsnetz (mit /n)',
      sp_how: 'Aufteilen nach',
      sp_count: 'Anzahl Netze',
      sp_hosts: 'Hosts pro Netz (VLSM)',
      sp_n: 'Wie viele Netze?',
      sp_list: 'Benötigte Hosts (Leerzeichen getrennt)',
      sp_fixed: (a) => `Hinweis: Die Adresse war keine Netzadresse – gerechnet wird mit ${a}.`,
      sp_tooMany: 'So viele Netze passen nicht hinein (höchstens bis /30).',
      sp_noFit: (need, have) => `Das passt nicht: Es werden ${need} Adressen gebraucht, das Netz hat nur ${have}.`,
      sp_bad: 'Bitte positive ganze Zahlen eingeben.',
      sp_need: 'Bedarf',
      sp_size: 'Grösse',
      sp_free: (a, n) => `Frei bleibt ab ${a}: ${n} Adressen.`,
      sp_more: (n) => `… und ${n} weitere Netze`,
      sp_intro: (b, n) => `<b>Aufgabe:</b> ${b} in ${n} gleich grosse Netze aufteilen. Dazu „leiht“ man sich Bits vom Hostanteil und hängt sie an den Netzanteil an.`,
      sp_borrow: (n, b, p) => `Wie viele Bits braucht es für ${n} Netze? 2${'<sup>' + b + '</sup>'} = ${2 ** b} ≥ ${n} → <b>${b} Bit</b> leihen. Neues Präfix: /${p}.`,
      sp_block: (s, o, k) => `Jedes Netz hat 2${'<sup>' + (32 - k) + '</sup>'} = <b>${s} Adressen</b>. Die Netze folgen sich also in Schritten von ${s}${o}.`,
      sp_row: (i, a) => `Netz ${i}: beginnt bei <b>${a}</b>. Broadcast ist die Adresse direkt vor dem nächsten Netz.`,
      sp_rest: 'Nach demselben Muster geht es weiter bis zum Ende des Ausgangsnetzes.',
      vl_intro: (b) => `<b>VLSM</b> (Variable Length Subnet Mask): ${b} wird in unterschiedlich grosse Netze aufgeteilt – jedes nur so gross wie nötig. Wichtig: <b>zuerst das grösste Netz</b> vergeben, dann passen alle sauber hintereinander.`,
      vl_sort: (l) => `Bedarf der Grösse nach sortieren: ${l}.`,
      vl_step: (h, k, s, p, a) => `${h} Hosts + Netzadresse + Broadcast = ${h + 2} ≤ 2${'<sup>' + k + '</sup>'} = ${s} → <b>/${p}</b> ab <b>${a}</b>.`,
      vl_done: (f) => `Fertig. ${f}`,
      // IPv6
      v6_in: 'IPv6-Adresse (optional mit /Präfix)',
      v6_bad: 'Keine gültige IPv6-Adresse: 8 Blöcke aus 1–4 Hex-Ziffern, „::“ höchstens einmal.',
      v6_full: 'Ausgeschrieben',
      v6_short: 'Gekürzt (RFC 5952)',
      v6_bin: 'Binär',
      v6_pre: 'Netzpräfix',
      v6_sub: '/64-Netze darin',
      v6_ifc: 'Interface-ID',
      v6_kind: 'Art',
      v6k: {
        loop: 'Loopback (::1)',
        unspec: 'unspezifiziert (::)',
        link: 'Link-Local (fe80::/10) – nur im lokalen Netz',
        ula: 'Unique Local (fc00::/7) – wie private IPv4',
        multi: 'Multicast (ff00::/8)',
        doc: 'Dokumentation (2001:db8::/32) – nur für Beispiele',
        map: 'IPv4-mapped (::ffff:0:0/96)',
        global: 'Global Unicast (2000::/3) – öffentlich',
        other: 'reserviert / sonstige',
      },
      v6_intro: 'Eine IPv6-Adresse hat <b>128 Bit</b>, geschrieben als <b>8 Blöcke à 16 Bit</b> in Hex, getrennt durch Doppelpunkte.',
      v6_split: (n) => `In Blöcke zerlegen: ${n} Blöcke sind angegeben.`,
      v6_dbl: (m) => `„::“ steht für <b>${m} Blöcke</b> aus lauter Nullen (8 − angegebene Blöcke).`,
      v6_pad: 'Jeden Block mit führenden Nullen auf 4 Ziffern auffüllen → ausgeschriebene Form.',
      v6_lead: 'Zum Kürzen: <b>Regel 1</b> – führende Nullen in jedem Block weglassen (0db8 → db8, 0000 → 0).',
      v6_zero: (n) => `<b>Regel 2</b> – die längste Folge von Null-Blöcken (hier ${n}) durch „::“ ersetzen. Nur einmal erlaubt, sonst wäre unklar, wie viele Nullen wo fehlen.`,
      v6_noZero: '<b>Regel 2</b> – es gibt keine Folge von mindestens zwei Null-Blöcken, also kein „::“.',
      v6_kindS: (k) => `Art der Adresse (an den ersten Bits erkennbar): ${k}.`,
      v6_preS: (p, n) => `Das Präfix /${p} bedeutet: die ersten ${p} Bit sind das Netz. Hostbits auf 0 → Netzpräfix <b>${n}</b>.`,
      // Ports
      p_find: 'Port, Dienst oder Stichwort',
      p_port: 'Port',
      p_proto: 'Protokoll',
      p_name: 'Dienst',
      p_what: 'Wofür',
      p_none: 'Nichts gefunden.',
      p_hint: 'Ports 0–1023 sind „well-known“ (Systemdienste), 1024–49151 registriert, 49152–65535 dynamisch/privat (z. B. für die Client-Seite einer Verbindung).',
    },
    en: {
      pageTitle: 'Net Lab',
      kicker: '// net lab · ip · subnet · cidr',
      title: 'Net <span class="accent">Lab</span>',
      lead: 'Calculate subnets, split networks (VLSM too), shorten and expand IPv6 addresses, look up ports – with a bit-by-bit binary walkthrough.',
      m_sub: 'Subnet',
      m_split: 'Subnetting',
      m_v6: 'IPv6',
      m_ports: 'Ports',
      e_ip: 'Please enter a valid IPv4 address (e.g. 192.168.10.77).',
      e_pre: 'Enter a prefix /0 … /32 or a valid subnet mask (e.g. /26 or 255.255.255.192).',
      e_mask: 'This mask is invalid: the ones must be contiguous on the left.',
      s_ip: 'IP address',
      s_pre: 'Prefix /n or subnet mask',
      s_ip2: 'Second IP (optional): same network?',
      ip: 'IP address',
      mask: 'Subnet mask',
      wild: 'Wildcard mask',
      net: 'Network address',
      bc: 'Broadcast',
      first: 'First host',
      last: 'Last host',
      hosts: 'Usable hosts',
      next: 'Next network',
      kind: 'Type',
      netPart: (n) => `Network part · ${n} bits`,
      hostPart: (h) => `Host part · ${h} bits`,
      same: (b) => `✓ ${b} is in the same network.`,
      other: (b, n) => `✗ ${b} is in a different network (${n}).`,
      k_priv: 'private (RFC 1918) – not routed on the internet',
      k_pub: 'public',
      k_loop: 'loopback (this computer)',
      k_link: 'link-local (APIPA, no DHCP)',
      k_cgn: 'carrier-grade NAT (ISP)',
      k_multi: 'multicast (class D)',
      k_res: 'reserved (class E)',
      k_zero: '"this network" (0.0.0.0/8)',
      cls: (c) => `class ${c} (historic)`,
      s_intro: (ip, n) => `<b>Task:</b> find network address, broadcast and host range of ${ip}/${n}. The <b>prefix /${n}</b> says: the first ${n} bits belong to the network, the remaining ${32 - n} bits to the host.`,
      s_bin: 'Write the IP address in binary – each octet (number between the dots) as 8 bits with place values 128 64 32 16 8 4 2 1.',
      s_mask: (n, m) => `The subnet mask has <b>${n} ones</b> from the left, then zeros. In decimal: <b>${m}</b>.`,
      s_and: '<b>Network address = IP AND mask</b> (bitwise AND: only 1 and 1 gives 1). In practice: copy the network part, set all host bits to 0.',
      s_bc: '<b>Broadcast</b> = copy the network part, set all host bits to 1. A message to this address reaches every device in the network.',
      s_range: 'The <b>first host</b> is network address + 1, the <b>last host</b> is broadcast − 1. Everything in between can be given to devices.',
      s_hosts: (h, all, n) => `With ${h} host bits there are 2${'<sup>' + h + '</sup>'} = ${all} addresses. Network address and broadcast are reserved → <b>${n} usable hosts</b>.`,
      s_h31: 'A /31 only has 2 addresses – both are used for a point-to-point link (RFC 3021), there is no broadcast.',
      s_h32: 'A /32 is exactly one single host.',
      s_cmp: (b) => `Is ${b} in the same network? AND this IP with the mask too and compare the network addresses.`,
      oct: (o, v, sum) => `${v} = ${sum || '0'} → <b>${o}</b>`,
      sp_base: 'Base network (with /n)',
      sp_how: 'Split by',
      sp_count: 'Number of networks',
      sp_hosts: 'Hosts per network (VLSM)',
      sp_n: 'How many networks?',
      sp_list: 'Hosts needed (separated by spaces)',
      sp_fixed: (a) => `Note: the address was not a network address – using ${a}.`,
      sp_tooMany: 'That many networks do not fit (at most down to /30).',
      sp_noFit: (need, have) => `That does not fit: ${need} addresses are needed, the network only has ${have}.`,
      sp_bad: 'Please enter positive whole numbers.',
      sp_need: 'Need',
      sp_size: 'Size',
      sp_free: (a, n) => `Free from ${a}: ${n} addresses.`,
      sp_more: (n) => `… and ${n} more networks`,
      sp_intro: (b, n) => `<b>Task:</b> split ${b} into ${n} networks of equal size. You "borrow" bits from the host part and add them to the network part.`,
      sp_borrow: (n, b, p) => `How many bits are needed for ${n} networks? 2${'<sup>' + b + '</sup>'} = ${2 ** b} ≥ ${n} → borrow <b>${b} bits</b>. New prefix: /${p}.`,
      sp_block: (s, o, k) => `Each network has 2${'<sup>' + (32 - k) + '</sup>'} = <b>${s} addresses</b>. So the networks follow each other in steps of ${s}${o}.`,
      sp_row: (i, a) => `Network ${i}: starts at <b>${a}</b>. Its broadcast is the address right before the next network.`,
      sp_rest: 'The same pattern continues to the end of the base network.',
      vl_intro: (b) => `<b>VLSM</b> (variable length subnet mask): ${b} is split into networks of different sizes – each only as big as needed. Important: <b>assign the biggest network first</b>, then they all line up cleanly.`,
      vl_sort: (l) => `Sort the needs by size: ${l}.`,
      vl_step: (h, k, s, p, a) => `${h} hosts + network + broadcast = ${h + 2} ≤ 2${'<sup>' + k + '</sup>'} = ${s} → <b>/${p}</b> from <b>${a}</b>.`,
      vl_done: (f) => `Done. ${f}`,
      v6_in: 'IPv6 address (optionally with /prefix)',
      v6_bad: 'Not a valid IPv6 address: 8 groups of 1–4 hex digits, "::" at most once.',
      v6_full: 'Expanded',
      v6_short: 'Shortened (RFC 5952)',
      v6_bin: 'Binary',
      v6_pre: 'Network prefix',
      v6_sub: '/64 networks inside',
      v6_ifc: 'Interface ID',
      v6_kind: 'Type',
      v6k: {
        loop: 'loopback (::1)',
        unspec: 'unspecified (::)',
        link: 'link-local (fe80::/10) – local network only',
        ula: 'unique local (fc00::/7) – like private IPv4',
        multi: 'multicast (ff00::/8)',
        doc: 'documentation (2001:db8::/32) – examples only',
        map: 'IPv4-mapped (::ffff:0:0/96)',
        global: 'global unicast (2000::/3) – public',
        other: 'reserved / other',
      },
      v6_intro: 'An IPv6 address has <b>128 bits</b>, written as <b>8 groups of 16 bits</b> in hex, separated by colons.',
      v6_split: (n) => `Split into groups: ${n} groups are given.`,
      v6_dbl: (m) => `"::" stands for <b>${m} groups</b> of zeros (8 − groups given).`,
      v6_pad: 'Pad each group with leading zeros to 4 digits → expanded form.',
      v6_lead: 'To shorten: <b>rule 1</b> – drop leading zeros in each group (0db8 → db8, 0000 → 0).',
      v6_zero: (n) => `<b>Rule 2</b> – replace the longest run of zero groups (here ${n}) with "::". Only once, otherwise it would be unclear how many zeros are missing where.`,
      v6_noZero: '<b>Rule 2</b> – there is no run of at least two zero groups, so no "::".',
      v6_kindS: (k) => `Type of address (recognised by the first bits): ${k}.`,
      v6_preS: (p, n) => `The prefix /${p} means: the first ${p} bits are the network. Host bits to 0 → network prefix <b>${n}</b>.`,
      p_find: 'Port, service or keyword',
      p_port: 'Port',
      p_proto: 'Protocol',
      p_name: 'Service',
      p_what: 'Used for',
      p_none: 'Nothing found.',
      p_hint: 'Ports 0–1023 are "well-known" (system services), 1024–49151 registered, 49152–65535 dynamic/private (e.g. the client side of a connection).',
    },
  };
  const L = () => STRINGS[TV.lang] || STRINGS.en;
  // #endregion

  // #region IPv4-Grundlagen
  const ipNum = (s) => {
    const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return null;
    const o = m.slice(1).map(Number);
    return o.some((x) => x > 255) ? null : ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0;
  };
  const ipStr = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
  const maskOf = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
  const bin32 = (n) => n.toString(2).padStart(32, '0');
  /** Präfix aus „/26“, „26“ oder „255.255.255.192“; null = ungültig, -1 = Maske mit Lücke */
  function prefixOf(s) {
    s = String(s).trim().replace(/^\//, '');
    if (/^\d{1,2}$/.test(s)) return +s <= 32 ? +s : null;
    const m = ipNum(s);
    if (m === null) return null;
    const b = bin32(m);
    return /^1*0*$/.test(b) ? b.indexOf('0') === -1 ? 32 : b.indexOf('0') : -1;
  }
  /** „a.b.c.d/n“ → {ip, p}; mit getrenntem Präfix-Feld als Rückfall */
  function parseCidr(ipIn, preIn) {
    const [a, b] = String(ipIn).trim().split('/');
    const ip = ipNum(a);
    if (ip === null) return { error: t('e_ip') };
    const p = prefixOf(b !== undefined ? b : preIn);
    if (p === -1) return { error: t('e_mask') };
    if (p === null) return { error: t('e_pre') };
    return { ip, p };
  }
  function kindOf(ip) {
    const a = ip >>> 24;
    const b = (ip >>> 16) & 255;
    const L_ = L();
    let k = L_.k_pub;
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) k = L_.k_priv;
    else if (a === 127) k = L_.k_loop;
    else if (a === 169 && b === 254) k = L_.k_link;
    else if (a === 100 && b >= 64 && b <= 127) k = L_.k_cgn;
    else if (a >= 224 && a <= 239) k = L_.k_multi;
    else if (a >= 240) k = L_.k_res;
    else if (a === 0) k = L_.k_zero;
    const c = a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D' : 'E';
    return `${k} · ${L_.cls(c)}`;
  }
  function subnet(ip, p) {
    const mask = maskOf(p);
    const net = (ip & mask) >>> 0;
    const bc = (net | ~mask) >>> 0;
    const size = 2 ** (32 - p);
    const hosts = p === 32 ? 1 : p === 31 ? 2 : size - 2;
    return { ip, p, mask, net, bc, size, hosts, first: p >= 31 ? net : net + 1, last: p >= 31 ? bc : bc - 1, wild: ~mask >>> 0 };
  }
  // #endregion

  // #region Bit-Raster
  /** Zeilen mit 32 Bit; Netzbits fett/unterstrichen, Hostbits gedämpft, Trennstrich nach Bit p */
  function bitGrid(rows, p, o = {}) {
    const head =
      o.head === false
        ? ''
        : `<div class="ngrow nghead"><span class="nglab"></span><span class="ngparts"><span class="ngpart n" style="flex:${Math.max(p, 0.001)}">${p ? '◀ ' + L().netPart(p) : ''}</span><span class="ngpart h" style="flex:${Math.max(32 - p, 0.001)}">${32 - p ? L().hostPart(32 - p) + ' ▶' : ''}</span></span><span class="ngdec"></span></div>`;
    const body = rows
      .map((r) => {
        const b = bin32(r.v);
        const bits = b
          .split('')
          .map((ch, i) => `<span class="nb ${i < p ? 'n' : 'h'} ${ch === '1' ? 'one' : ''} ${i === p && p ? 'cut' : ''} ${i % 8 === 0 && i ? 'oct' : ''}">${ch}</span>`)
          .join('');
        return `<div class="ngrow ${r.cls || ''}"><span class="nglab">${r.lab}</span><span class="ngbits">${bits}</span><code class="ngdec">${ipStr(r.v)}${r.suf || ''}</code></div>`;
      })
      .join('');
    return `<div class="ngwrap"><div class="nggrid">${head}${body}</div></div>`;
  }
  const octSum = (v) =>
    [128, 64, 32, 16, 8, 4, 2, 1]
      .filter((w) => v & w)
      .join(' + ');
  // #endregion

  // #region Subnetz
  const sub = {
    def: { ip: '192.168.10.77', pre: '/26', ip2: '' },
    inputs: (c) =>
      row(field('ip', t('s_ip'), c.ip, { mode: 'text' }), field('pre', t('s_pre'), c.pre, { mode: 'text', cls: '' }), field('ip2', t('s_ip2'), c.ip2, { mode: 'text', ph: '192.168.10.130' })) +
      ex([
        ['192.168.10.77 /26', { ip: '192.168.10.77', pre: '/26', ip2: '192.168.10.130' }],
        ['10.0.5.200 /255.255.252.0', { ip: '10.0.5.200', pre: '255.255.252.0', ip2: '' }],
        ['172.16.33.7 /20', { ip: '172.16.33.7', pre: '/20', ip2: '' }],
        ['192.168.1.1 /24', { ip: '192.168.1.1', pre: '/24', ip2: '' }],
        ['10.10.10.1 /30', { ip: '10.10.10.1', pre: '/30', ip2: '10.10.10.2' }],
      ]),
    calc(c) {
      const r = parseCidr(c.ip, c.pre);
      if (r.error) return r;
      const st = subnet(r.ip, r.p);
      if (String(c.ip2).trim()) {
        const b = ipNum(c.ip2);
        if (b === null) return { error: t('e_ip') };
        st.ip2 = b;
        st.net2 = (b & st.mask) >>> 0;
      }
      return st;
    },
    rows: (st) => ({
      ip: { lab: t('ip'), v: st.ip },
      mask: { lab: t('mask'), v: st.mask, suf: ` /${st.p}`, cls: 'mask' },
      net: { lab: t('net'), v: st.net, cls: 'res' },
      bc: { lab: t('bc'), v: st.bc, cls: 'res' },
    }),
    quick(st) {
      const R = sub.rows(st);
      const cmp = st.ip2 !== undefined ? `<p class="msg ${st.net2 === st.net ? 'ok' : 'bad'}">${st.net2 === st.net ? t('same', ipStr(st.ip2)) : t('other', ipStr(st.ip2), ipStr(st.net2) + '/' + st.p)}</p>` : '';
      return [
        [
          `${ipStr(st.net)}/${st.p} · ${nf(st.hosts)} ${t('hosts')}`,
          bitGrid([R.ip, R.mask, R.net, R.bc], st.p) +
            cmp +
            outs([
              orow(t('net'), `${ipStr(st.net)}/${st.p}`, '', `${ipStr(st.net)}/${st.p}`, true),
              orow(t('mask'), ipStr(st.mask), `/${st.p}`, ipStr(st.mask)),
              orow(t('wild'), ipStr(st.wild), 'ACL/OSPF', ipStr(st.wild)),
              orow(t('first'), ipStr(st.first), '', ipStr(st.first)),
              orow(t('last'), ipStr(st.last), '', ipStr(st.last)),
              orow(t('bc'), st.p >= 31 ? '–' : ipStr(st.bc), '', st.p >= 31 ? null : ipStr(st.bc)),
              orow(t('hosts'), nf(st.hosts), st.p <= 30 ? `2${'<sup>' + (32 - st.p) + '</sup>'} − 2` : '', String(st.hosts), true),
              orow(t('next'), st.p ? ipStr((st.bc + 1) >>> 0) + '/' + st.p : '–'),
              orow(t('kind'), kindOf(st.ip)),
            ]),
        ],
      ];
    },
    task: (st) => `${ipStr(st.ip)}/${st.p}`,
    steps(st) {
      const L_ = L();
      const R = sub.rows(st);
      const g = (rows, fresh) => bitGrid(rows.map((r, i) => (i === rows.length - 1 && fresh ? { ...r, cls: (r.cls || '') + ' fresh' } : r)), st.p);
      const octs = [24, 16, 8, 0].map((s) => (st.ip >>> s) & 255);
      const s = [];
      s.push({ html: board(`<div class="sum big">${ipStr(st.ip)} /${st.p}</div>`), text: L_.s_intro(ipStr(st.ip), st.p) });
      s.push({
        html: board(g([R.ip], true) + octs.map((o) => line(L_.oct(o.toString(2).padStart(8, '0'), o, octSum(o)))).join('')),
        text: L_.s_bin,
      });
      s.push({ html: board(g([R.ip, R.mask], true)), text: L_.s_mask(st.p, ipStr(st.mask)) });
      s.push({ html: board(g([R.ip, R.mask, R.net], true)), text: L_.s_and });
      s.push({ html: board(g([R.ip, R.mask, R.net, R.bc], true)), text: st.p >= 31 ? (st.p === 31 ? L_.s_h31 : L_.s_h32) : L_.s_bc });
      if (st.p < 31) {
        s.push({
          html: board(g([R.net, R.bc]) + line(`${t('first')}: ${ipStr(st.net)} + 1 = <b>${ipStr(st.first)}</b>`) + line(`${t('last')}: ${ipStr(st.bc)} − 1 = <b>${ipStr(st.last)}</b>`, true)),
          text: L_.s_range,
        });
        s.push({ html: board(line(`2${'<sup>' + (32 - st.p) + '</sup>'} − 2 = ${nf(st.size)} − 2 = <b>${nf(st.hosts)}</b>`, true)), text: L_.s_hosts(32 - st.p, nf(st.size), nf(st.hosts)) });
      }
      if (st.ip2 !== undefined) {
        const ok = st.net2 === st.net;
        s.push({
          html: board(g([{ lab: 'IP 2', v: st.ip2 }, R.mask, { lab: t('net') + ' 2', v: st.net2, cls: 'res' }], true) + `<p class="msg ${ok ? 'ok' : 'bad'}">${ok ? t('same', ipStr(st.ip2)) : t('other', ipStr(st.ip2), ipStr(st.net2) + '/' + st.p)}</p>`),
          text: L_.s_cmp(ipStr(st.ip2)),
        });
      }
      s[s.length - 1].text += ` ${t('kind')}: ${kindOf(st.ip)}.`;
      return s;
    },
  };
  // #endregion

  // #region Subnetting
  /** Schrittweite im „interessanten“ Oktett, z. B. „ (im 3. Oktett: 4)“ */
  const octStep = (size) => {
    for (let k = 3; k >= 0; k--) {
      const unit = 256 ** (3 - k);
      if (size >= unit && size % unit === 0 && size / unit < 256) return de() ? ` (im ${k + 1}. Oktett: ${size / unit})` : ` (in octet ${k + 1}: ${size / unit})`;
    }
    return '';
  };
  const split = {
    def: { base: '192.168.1.0/24', how: 'count', n: '4', need: '60 30 12 2' },
    inputs: (c) =>
      row(field('base', t('sp_base'), c.base, { mode: 'text' }), labeled(t('sp_how'), seg('how', [['count', t('sp_count')], ['hosts', t('sp_hosts')]], c.how))) +
      row(c.how === 'count' ? field('n', t('sp_n'), c.n, { cls: '', mode: 'numeric' }) : field('need', t('sp_list'), c.need, { mode: 'text' })) +
      ex([
        ['/24 → 4', { base: '192.168.1.0/24', how: 'count', n: '4' }],
        ['/24 → 6', { base: '192.168.1.0/24', how: 'count', n: '6' }],
        ['10.0.0.0/16 → 8', { base: '10.0.0.0/16', how: 'count', n: '8' }],
        ['VLSM 60 30 12 2', { base: '192.168.1.0/24', how: 'hosts', need: '60 30 12 2' }],
        ['VLSM 100 50 25 10', { base: '172.16.0.0/24', how: 'hosts', need: '100 50 25 10' }],
      ]),
    calc(c) {
      const r = parseCidr(c.base, '');
      if (r.error) return r;
      const base = subnet(r.ip, r.p);
      const fixed = base.net !== r.ip;
      if (c.how === 'count') {
        const n = Number(c.n);
        if (!Number.isInteger(n) || n < 1) return { error: t('sp_bad') };
        const b = Math.ceil(Math.log2(n) - 1e-12);
        const np = r.p + b;
        if (np > 30) return { error: t('sp_tooMany') };
        const size = 2 ** (32 - np);
        const total = 2 ** b;
        const list = [];
        for (let i = 0; i < Math.min(total, 256); i++) list.push(subnet((base.net + i * size) >>> 0, np));
        return { how: 'count', base, fixed, n, b, np, size, total, list };
      }
      const needs = String(c.need)
        .split(/[\s,;]+/)
        .filter(Boolean)
        .map(Number);
      if (!needs.length || needs.some((x) => !Number.isInteger(x) || x < 1) || needs.length > 64) return { error: t('sp_bad') };
      const order = needs.map((h, i) => ({ h, i })).sort((a, b) => b.h - a.h);
      let cur = base.net;
      const list = [];
      for (const o of order) {
        const k = Math.max(2, Math.ceil(Math.log2(o.h + 2) - 1e-12));
        const size = 2 ** k;
        list.push({ ...o, k, size, s: subnet(cur, 32 - k) });
        cur += size;
      }
      const used = cur - base.net;
      if (used > base.size) return { error: t('sp_noFit', nf(used), nf(base.size)) };
      return { how: 'hosts', base, fixed, list, used, free: base.size - used, freeAt: cur >>> 0 };
    },
    table(st, upto = Infinity) {
      const vl = st.how === 'hosts';
      const rows = st.list.slice(0, upto).map((x, i) => {
        const s = vl ? x.s : x;
        return `<tr class="${i === upto - 1 ? 'hl' : ''}"><td>${i + 1}</td>${vl ? `<td>${x.h}</td><td>${x.size}</td>` : ''}<td class="mono">${ipStr(s.net)}/${s.p}</td><td class="mono">${ipStr(s.first)} – ${ipStr(s.last)}</td><td class="mono">${ipStr(s.bc)}</td><td>${nf(s.hosts)}</td></tr>`;
      });
      const more = !vl && st.total > st.list.length && upto >= st.list.length ? `<tr><td colspan="5">${t('sp_more', nf(st.total - st.list.length))}</td></tr>` : '';
      return `<div class="pwrap"><table class="htable"><thead><tr><th>#</th>${vl ? `<th>${t('sp_need')}</th><th>${t('sp_size')}</th>` : ''}<th>${t('net')}</th><th>${t('first')} – ${t('last')}</th><th>${t('bc')}</th><th>${t('hosts')}</th></tr></thead><tbody>${rows.join('')}${more}</tbody></table></div>`;
    },
    quick(st) {
      const note = st.fixed ? `<p class="hint">${t('sp_fixed', `${ipStr(st.base.net)}/${st.base.p}`)}</p>` : '';
      if (st.how === 'count')
        return [[`${nf(st.total)} × /${st.np} · ${nf(st.list[0].hosts)} ${t('hosts')}`, note + split.table(st) + outs([orow(t('mask'), ipStr(maskOf(st.np)), `/${st.np}`, ipStr(maskOf(st.np)), true)])]];
      return [[`VLSM · ${st.list.length} × · ${nf(st.used)} / ${nf(st.base.size)}`, note + split.table(st) + `<p class="hint">${t('sp_free', ipStr(st.freeAt), nf(st.free))}</p>`]];
    },
    task: (st) => `${ipStr(st.base.net)}/${st.base.p} → ${st.how === 'count' ? st.n : st.list.map((x) => x.h).join(' · ')}`,
    steps(st) {
      const L_ = L();
      const b = `${ipStr(st.base.net)}/${st.base.p}`;
      if (st.how === 'count') {
        const s = [{ html: board(bitGrid([{ lab: t('net'), v: st.base.net }], st.base.p)), text: L_.sp_intro(b, st.n) }];
        s.push({ html: board(bitGrid([{ lab: t('net'), v: st.base.net }, { lab: `/${st.np}`, v: maskOf(st.np), cls: 'mask fresh' }], st.np)), text: L_.sp_borrow(st.n, st.b, st.np) });
        s.push({ html: board(line(`2${'<sup>' + (32 - st.np) + '</sup>'} = <b>${nf(st.size)}</b>`, true)), text: L_.sp_block(nf(st.size), octStep(st.size), st.np) });
        const show = Math.min(st.list.length, 6);
        for (let i = 1; i <= show; i++) s.push({ html: board(split.table(st, i)), text: L_.sp_row(i, ipStr(st.list[i - 1].net)) });
        if (st.list.length > show || st.total > st.list.length) s.push({ html: board(split.table(st)), text: L_.sp_rest });
        return s;
      }
      const s = [{ html: board(`<div class="sum big">${b}</div>`), text: L_.vl_intro(b) }];
      s.push({ html: board(line(st.list.map((x) => x.h).join(' ≥ '), true)), text: L_.vl_sort(st.list.map((x) => x.h).join(', ')) });
      st.list.forEach((x, i) => s.push({ html: board(split.table(st, i + 1)), text: L_.vl_step(x.h, x.k, x.size, x.s.p, ipStr(x.s.net)) }));
      s.push({ html: board(split.table(st)), text: L_.vl_done(t('sp_free', ipStr(st.freeAt), nf(st.free))) });
      return s;
    },
  };
  // #endregion

  // #region IPv6
  /** → 8 Blöcke (Zahlen) oder null; given = Anzahl angegebener Blöcke, dbl = „::“ vorhanden */
  function parse6(s) {
    s = String(s).trim().toLowerCase();
    const m4 = s.match(/^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/);
    if (m4) {
      const v = ipNum(m4[2]);
      if (v === null) return null;
      s = m4[1] + (v >>> 16).toString(16) + ':' + (v & 0xffff).toString(16);
    }
    if (!/^[0-9a-f:]+$/.test(s) || (s.match(/::/g) || []).length > 1 || /:::/.test(s)) return null;
    const dbl = s.includes('::');
    const [l, r] = dbl ? s.split('::') : [s, null];
    const part = (x) => (x ? x.split(':') : []);
    const left = part(l);
    const right = dbl ? part(r) : [];
    const given = left.length + right.length;
    if ([...left, ...right].some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
    if (dbl ? given > 7 : given !== 8) return null;
    const groups = [...left, ...Array(8 - given).fill('0'), ...right].map((g) => parseInt(g, 16));
    return { groups, given, dbl, raw: [...left, ...(dbl ? ['::'] : []), ...right] };
  }
  const hex4 = (g) => g.toString(16).padStart(4, '0');
  /** Längste Null-Folge (≥ 2 Blöcke), bei Gleichstand die erste */
  function zeroRun(gs) {
    let best = { i: -1, n: 0 };
    for (let i = 0; i < 8; ) {
      if (gs[i]) {
        i++;
        continue;
      }
      let j = i;
      while (j < 8 && !gs[j]) j++;
      if (j - i > best.n) best = { i, n: j - i };
      i = j;
    }
    return best.n >= 2 ? best : { i: -1, n: 0 };
  }
  function short6(gs) {
    const z = zeroRun(gs);
    const h = gs.map((g) => g.toString(16));
    if (z.i < 0) return h.join(':');
    return h.slice(0, z.i).join(':') + '::' + h.slice(z.i + z.n).join(':');
  }
  function kind6(gs) {
    const K = L().v6k;
    if (gs.every((g, i) => (i === 7 ? g === 1 : !g))) return K.loop;
    if (gs.every((g) => !g)) return K.unspec;
    if ((gs[0] & 0xffc0) === 0xfe80) return K.link;
    if ((gs[0] & 0xfe00) === 0xfc00) return K.ula;
    if ((gs[0] & 0xff00) === 0xff00) return K.multi;
    if (gs[0] === 0x2001 && gs[1] === 0x0db8) return K.doc;
    if (gs.slice(0, 5).every((g) => !g) && gs[5] === 0xffff) return K.map;
    if ((gs[0] & 0xe000) === 0x2000) return K.global;
    return K.other;
  }
  const v6 = {
    def: { addr: '2001:0db8:0000:0000:0008:0800:200c:417a/64' },
    inputs: (c) =>
      row(field('addr', t('v6_in'), c.addr, { mode: 'text' })) +
      ex([
        ['2001:0db8:0000:0000:0008:0800:200c:417a', { addr: '2001:0db8:0000:0000:0008:0800:200c:417a/64' }],
        ['fe80::1ff:fe23:4567:890a', { addr: 'fe80::1ff:fe23:4567:890a' }],
        ['2001:db8:0:0:1:0:0:1', { addr: '2001:db8:0:0:1:0:0:1' }],
        ['::1', { addr: '::1' }],
        ['::ffff:192.168.1.10', { addr: '::ffff:192.168.1.10' }],
        ['2a02:1210:4c00::/40', { addr: '2a02:1210:4c00::/40' }],
      ]),
    calc(c) {
      const [a, p] = String(c.addr).trim().split('/');
      const r = parse6(a);
      if (!r) return { error: t('v6_bad') };
      let pre = null;
      if (p !== undefined) {
        if (!/^\d{1,3}$/.test(p) || +p > 128) return { error: t('v6_bad') };
        const n = +p;
        const net = r.groups.map((g, i) => {
          const keep = Math.max(0, Math.min(16, n - i * 16));
          return keep ? g & ((0xffff << (16 - keep)) & 0xffff) : 0;
        });
        pre = { n, net };
      }
      const mapped = r.groups.slice(0, 5).every((g) => !g) && r.groups[5] === 0xffff;
      // RFC 5952: IPv4-mapped mit Punktschreibweise am Ende
      const short = mapped ? `::ffff:${ipStr(((r.groups[6] << 16) | r.groups[7]) >>> 0)}` : short6(r.groups);
      return { ...r, full: r.groups.map(hex4).join(':'), short, z: zeroRun(r.groups), kind: kind6(r.groups), pre };
    },
    blocks: (gs, z, fmt) => `<div class="v6">${gs.map((g, i) => `<span class="${z && i >= z.i && i < z.i + z.n ? 'zr' : ''}">${fmt(g)}</span>`).join('<i>:</i>')}</div>`,
    quick(st) {
      const sub64 = st.pre && st.pre.n <= 64 ? 2n ** BigInt(64 - st.pre.n) : null;
      return [
        [
          st.short + (st.pre ? '/' + st.pre.n : ''),
          v6.blocks(st.groups, st.z, hex4) +
            outs([
              orow(t('v6_short'), st.short, '', st.short, true),
              orow(t('v6_full'), st.full, '', st.full),
              st.pre ? orow(t('v6_pre'), `${short6(st.pre.net)}/${st.pre.n}`, '', `${short6(st.pre.net)}/${st.pre.n}`) : '',
              sub64 !== null ? orow(t('v6_sub'), sub64.toLocaleString(de() ? 'de-CH' : 'en-US'), `2${'<sup>' + (64 - st.pre.n) + '</sup>'}`) : '',
              orow(t('v6_ifc'), st.groups.slice(4).map(hex4).join(':'), de() ? 'letzte 64 Bit' : 'last 64 bits'),
              orow(t('v6_kind'), st.kind),
            ]) +
            `<details class="v6bin"><summary>${t('v6_bin')}</summary><code>${st.groups.map((g) => g.toString(2).padStart(16, '0')).join(' ')}</code></details>`,
        ],
      ];
    },
    task: (st, c) => esc(c.addr),
    steps(st, c) {
      const L_ = L();
      const s = [{ html: board(`<div class="sum big">${esc(String(c.addr).split('/')[0])}</div>`), text: L_.v6_intro }];
      s.push({ html: board(`<div class="v6">${st.raw.map((g) => `<span class="${g === '::' ? 'zr' : ''}">${esc(g)}</span>`).join('<i> </i>')}</div>`), text: L_.v6_split(st.given) });
      if (st.dbl) s.push({ html: board(v6.blocks(st.groups, null, (g) => g.toString(16))), text: L_.v6_dbl(8 - st.given) });
      s.push({ html: board(v6.blocks(st.groups, null, hex4) + line(st.full, true)), text: L_.v6_pad });
      s.push({ html: board(v6.blocks(st.groups, st.z, (g) => g.toString(16))), text: L_.v6_lead });
      s.push({ html: board(v6.blocks(st.groups, st.z, (g) => g.toString(16)) + line(st.short, true)), text: st.z.n ? L_.v6_zero(st.z.n) : L_.v6_noZero });
      if (st.pre) s.push({ html: board(line(`${short6(st.pre.net)}/${st.pre.n}`, true)), text: L_.v6_preS(st.pre.n, `${short6(st.pre.net)}/${st.pre.n}`) });
      s[s.length - 1].text += ' ' + L_.v6_kindS(st.kind);
      return s;
    },
  };
  // #endregion

  // #region Ports
  const PORTS = [
    [20, 'TCP', 'FTP-Data', 'Dateiübertragung (Daten)', 'file transfer (data)'],
    [21, 'TCP', 'FTP', 'Dateiübertragung (Steuerung)', 'file transfer (control)'],
    [22, 'TCP', 'SSH / SFTP / SCP', 'verschlüsselte Fernanmeldung und Dateiübertragung', 'encrypted remote login and file transfer'],
    [23, 'TCP', 'Telnet', 'unverschlüsselte Fernanmeldung (veraltet)', 'unencrypted remote login (obsolete)'],
    [25, 'TCP', 'SMTP', 'E-Mail zwischen Servern senden', 'sending e-mail between servers'],
    [53, 'TCP/UDP', 'DNS', 'Namen in IP-Adressen auflösen', 'resolving names to IP addresses'],
    [67, 'UDP', 'DHCP (Server)', 'IP-Adressen automatisch vergeben', 'automatic IP address assignment'],
    [68, 'UDP', 'DHCP (Client)', 'Antwort an den Client', 'reply to the client'],
    [69, 'UDP', 'TFTP', 'einfache Dateiübertragung (z. B. PXE-Boot)', 'simple file transfer (e.g. PXE boot)'],
    [80, 'TCP', 'HTTP', 'Webseiten unverschlüsselt', 'web pages, unencrypted'],
    [88, 'TCP/UDP', 'Kerberos', 'Anmeldung im Active Directory', 'Active Directory authentication'],
    [110, 'TCP', 'POP3', 'E-Mails abholen', 'fetching e-mail'],
    [119, 'TCP', 'NNTP', 'Usenet-News', 'Usenet news'],
    [123, 'UDP', 'NTP', 'Uhrzeit synchronisieren', 'time synchronisation'],
    [135, 'TCP', 'MS-RPC', 'Windows-Fernaufrufe', 'Windows remote procedure calls'],
    [137, 'UDP', 'NetBIOS-NS', 'Windows-Namensdienst', 'Windows name service'],
    [139, 'TCP', 'NetBIOS-SSN', 'alte Windows-Freigaben', 'legacy Windows shares'],
    [143, 'TCP', 'IMAP', 'E-Mails auf dem Server verwalten', 'managing e-mail on the server'],
    [161, 'UDP', 'SNMP', 'Netzwerkgeräte überwachen', 'monitoring network devices'],
    [162, 'UDP', 'SNMP-Trap', 'Meldungen von Geräten', 'notifications from devices'],
    [389, 'TCP/UDP', 'LDAP', 'Verzeichnisdienst (z. B. Active Directory)', 'directory service (e.g. Active Directory)'],
    [443, 'TCP/UDP', 'HTTPS', 'Webseiten verschlüsselt (TLS, mit UDP: HTTP/3)', 'web pages, encrypted (TLS, over UDP: HTTP/3)'],
    [445, 'TCP', 'SMB', 'Windows-Dateifreigaben', 'Windows file shares'],
    [465, 'TCP', 'SMTPS', 'E-Mail senden mit TLS', 'sending e-mail with TLS'],
    [514, 'UDP', 'Syslog', 'Protokollmeldungen sammeln', 'collecting log messages'],
    [587, 'TCP', 'SMTP Submission', 'E-Mail vom Programm an den Server senden', 'sending e-mail from a client to the server'],
    [636, 'TCP', 'LDAPS', 'LDAP mit TLS', 'LDAP with TLS'],
    [853, 'TCP', 'DNS over TLS', 'verschlüsseltes DNS', 'encrypted DNS'],
    [989, 'TCP', 'FTPS-Data', 'FTP mit TLS (Daten)', 'FTP with TLS (data)'],
    [990, 'TCP', 'FTPS', 'FTP mit TLS (Steuerung)', 'FTP with TLS (control)'],
    [993, 'TCP', 'IMAPS', 'IMAP mit TLS', 'IMAP with TLS'],
    [995, 'TCP', 'POP3S', 'POP3 mit TLS', 'POP3 with TLS'],
    [1194, 'UDP', 'OpenVPN', 'VPN-Verbindung', 'VPN connection'],
    [1433, 'TCP', 'MS SQL Server', 'Datenbank', 'database'],
    [1812, 'UDP', 'RADIUS', 'Anmeldung (z. B. WLAN mit 802.1X)', 'authentication (e.g. Wi-Fi with 802.1X)'],
    [1883, 'TCP', 'MQTT', 'IoT-Nachrichten', 'IoT messaging'],
    [3306, 'TCP', 'MySQL / MariaDB', 'Datenbank', 'database'],
    [3389, 'TCP', 'RDP', 'Windows-Remotedesktop', 'Windows Remote Desktop'],
    [5060, 'TCP/UDP', 'SIP', 'Internettelefonie (VoIP)', 'internet telephony (VoIP)'],
    [5432, 'TCP', 'PostgreSQL', 'Datenbank', 'database'],
    [5900, 'TCP', 'VNC', 'Bildschirmfreigabe', 'screen sharing'],
    [6379, 'TCP', 'Redis', 'Schlüssel-Wert-Speicher', 'key-value store'],
    [8080, 'TCP', 'HTTP-Alt', 'Webserver/Proxy zum Testen', 'web server/proxy for testing'],
    [8443, 'TCP', 'HTTPS-Alt', 'alternativer HTTPS-Port', 'alternative HTTPS port'],
    [27017, 'TCP', 'MongoDB', 'Datenbank', 'database'],
    [51820, 'UDP', 'WireGuard', 'VPN-Verbindung', 'VPN connection'],
  ];
  const ports = {
    def: { q: '' },
    inputs: (c) => row(field('q', t('p_find'), c.q, { mode: 'text', ph: '443, ssh, mail …' })) + ex([['Web', { q: 'http' }], ['Mail', { q: 'mail' }], ['VPN', { q: 'vpn' }], [de() ? 'Datenbank' : 'Database', { q: de() ? 'datenbank' : 'database' }], ['Windows', { q: 'windows' }], ['✕', { q: '' }]]),
    calc(c) {
      const q = String(c.q).trim().toLowerCase();
      const list = PORTS.filter((p) => !q || String(p[0]) === q || p.slice(1).join(' ').toLowerCase().includes(q) || (q.length > 1 && String(p[0]).startsWith(q)));
      return { list };
    },
    quick: (st) => [
      [
        `${st.list.length} / ${PORTS.length} ${t('p_port')}s`,
        (st.list.length
          ? `<div class="pwrap"><table class="htable ports"><thead><tr><th>${t('p_port')}</th><th>${t('p_proto')}</th><th>${t('p_name')}</th><th>${t('p_what')}</th></tr></thead><tbody>${st.list
              .map((p) => `<tr><td class="mono"><b>${p[0]}</b></td><td>${p[1]}</td><td>${p[2]}</td><td>${de() ? p[3] : p[4]}</td></tr>`)
              .join('')}</tbody></table></div>`
          : `<p class="hint">${t('p_none')}</p>`) + `<p class="hint">${t('p_hint')}</p>`,
      ],
    ],
  };
  // #endregion

  const lab = TVLab({ store: 'tv-net', glyph: '⇄', strings: STRINGS, modes: { sub, split, v6, ports } });
  window.NetLab = Object.assign(lab, { ipNum, ipStr, prefixOf, subnet, parse6, short6, zeroRun });
})();
