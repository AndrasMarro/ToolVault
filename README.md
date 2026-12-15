# ToolVault
Go-to destination for practical web utilities. Built with care, designed for efficiency.

Everything runs locally in the browser – no build step, no backend. Open `index.html` or serve the folder statically.

| Tool | Path | What it does |
| --- | --- | --- |
| QR Studio | `qr/` | Design and export QR codes (link, Wi-Fi, contact, event …) with logos, gradients and frames, or read them |
| Unit Converter | `unit-converter/` | 15+ unit categories, physics, chemistry, live FX rates (DE/EN) |
| FileFlip | `fileflip/` | Create, merge and split PDFs; convert and compress images; Video tab: MP4/WebM/GIF, MP3/WAV, trim and resize (ffmpeg.wasm, page in `video/`) |
| Icon Builder | `icon/` | Design app and SVG icons (1,890 Lucide glyphs, shapes, text, emoji, gradients, patterns, shadows) and export for iOS, Android, web/PWA, macOS and Windows as one ZIP |
| SVG Studio | `svg/` | Open and edit SVGs live: code and sandboxed preview side by side, click elements to edit attributes, replace colours everywhere, format/minify, export SVG/PNG/data URI, plus a step-by-step path explainer on a coordinate grid |
| Color Converter | `color/` | Colour wheel with harmonies, colour names, gradients, WCAG contrast, all formats |
| Color Vision | `vision/` | Name colours in photos or via camera, colour vision test, simulate and compensate colour blindness |
| JSON Formatter | `json/` | Validate, format, minify, repair and explore JSON as a tree |
| Password Generator | `password/` | Passwords, passphrases and PINs with entropy and a strength check |
| Bit Lab | `bits/` | Convert between bases 2–36 (including fractions with repeating digits), + − × ÷, AND/OR/XOR/NOT/shifts, two's complement, excess/bias integers and IEEE 754 floats (half/float/double) – instantly or step by step with animated explanations |
| Data Lab | `data/` | Parity (even/odd, row/column), Hamming code (left→right or right→left as in class, with position XOR), code redundancy and Hamming distance, CRC polynomial division, storage sizes (units, transfer time, files per disk, images and scans, 1-bit bitmaps → hex, text encodings, text file size in ANSI/UTF-8/UTF-16 with hex-editor view and file-header detection), Huffman trees, run-length encoding, compression ratios KF/KR and audio sizes – instantly or step by step |
| E-Lab | `elab/` | Electronics: Ohm's law and power (any two values), resistors/capacitors/inductors in series and parallel, resistor colour code (4/5 bands, E12/E24), voltage divider with load, LED series resistor, RC time constant with charge curve – with schematics and worked steps |
| Audio Lab | `audio/` | Audio engineering: decibels (dBu, dBV, dB SPL, dBFS, adding levels, distance law), frequency ↔ note/MIDI/cents/wavelength, BPM → note lengths and delay times with tap tempo, sampling/Nyquist/aliasing/bit depth/file size, tone generator with oscilloscope and spectrum – with worked steps |
| Net Lab | `net/` | Networking: subnet from IP and prefix or mask (bit grid, network/broadcast/hosts, same-network check), splitting into equal subnets or VLSM, IPv6 shortening/expanding, common ports – with worked steps |
| Logic Lab | `logic/` | Boolean algebra: expression → truth table, Karnaugh map with groups, minimal DNF/CNF (Quine–McCluskey), clickable truth table with don't-cares, equivalence check of two expressions – with worked steps |
| Algo Lab | `algo/` | Bubble, selection, insertion, merge and quick sort animated with comparison/swap counts, linear and binary search, Big O growth table – step by step |
| Sys Lab | `sys/` | chmod (octal ↔ rwx, clickable grid incl. setuid/setgid/sticky), cron expressions in plain language with next run times, HTTP status codes and methods |
| Quanten Lab | `quant/` | Quantum physics: single qubit on the Bloch sphere with X/Y/Z/H/S/T gates (matrix × vector), circuits with 1–3 qubits (CNOT, CZ, SWAP, Toffoli) with state vector, entanglement check and simulated measurement, photon λ ↔ f ↔ E, hydrogen transitions (Bohr, spectral series), de Broglie wavelength and Heisenberg uncertainty – with worked steps |
| Encode & Hash | `encode/` | Base64, URL, HTML, hex, binary, Unicode · MD5/SHA/HMAC · JWT |
| Text Toolkit | `text/` | Word counts, case conversion, line operations, find & replace |
| Regex Tester | `regex/` | Live regex matching with groups, replace preview and presets |
| Time & Date | `time/` | Unix timestamps, time zones, date differences and business days |
| Markdown | `md/` | Read .md files formatted and edit them live, reading mode with table of contents, HTML/PDF export |
| Diff Checker | `diff/` | Compare texts by line, word or character, with patch export |
| Generator | `generator/` | UUIDs, ULIDs, placeholder text, random numbers, dice and draws |

`shared/` holds the hub look for tool pages (`tv.css`, `tv.js`), the effects layer loaded last on every page
(`fx.css`, `fx.js`: Black theme, animated glow background with a freeze/off switch, glass panels, tool icons,
entry animations, mobile tweaks – remove both files to get the flat look back), the colour library (`color.js`)
and vendored third-party libraries (`shared/vendor/`, see its README for licences).
`qr-decoder/` only redirects to QR Studio so old links keep working.

## Adding a tool
1. Create `my-tool/my-tool.html`. New tools can reuse `shared/tv.css` and `shared/tv.js`
   for the hub's themes, DE/EN switch, back link and copy helpers – see any of the
   newer tools (e.g. `diff/diff.html`) as a template. Existing pages with their own design
   can be brought into the hub look with a `hub-skin.css` override (see `fileflip/`).
2. Add an entry to the `TOOLS` array in `index.html`.
3. Bump `SITE.version` in `index.html`.
