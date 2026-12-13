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
| Bit Lab | `bits/` | Convert between bases 2–36 (including fractions with repeating digits), + − × ÷, AND/OR/XOR/NOT/shifts, two's complement and IEEE 754 floats (half/float/double) – instantly or step by step with animated explanations |
| Data Lab | `data/` | Parity (even/odd, row/column), Hamming code with error location, storage sizes (units, images, text encodings), Huffman trees with encode/decode, compression rate/factor and audio sizes – instantly or step by step |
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
