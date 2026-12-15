# zuvgo-brand

Original brand identity work for ZUVGO (Zuvari Limited). Everything here is hand-built SVG/HTML and owned by Zuvari Limited.

## Stage 1 (awaiting owner decision)

- `stage1/board.html` — the approval board (16 slides at 1920 x 1080)
- `stage1/png/slide-XX.png` — one PNG per slide
- `stage1/ZUVGO_stage1_board.pdf` — the same board as a PDF
- `stage1/logos/{A,B,C,D}/` — standalone SVGs per concept (icon, horizontal, stacked × light / reversed / mono)
- `stage1/palettes.json` — both palette options with computed values

Rebuild: `npm install && npm run stage1`

## Source

- `src/letters.mjs` — custom geometric wordmark letterforms (Z U V G O), built on a 100-unit cap-height grid
- `src/concepts.mjs` — the four logo concepts, drawn on a 100 x 100 construction grid
- `src/tokens.mjs` — colour maths (WCAG contrast, 50–900 scales, CMYK approximations) and both palettes
- `src/mockups.mjs` — flat, self-drawn mockups (no third-party mockup files)
- `src/build-stage1.mjs`, `src/render.mjs` — board builder and Playwright renderer

## Notes

- The tagline in the SVG exports is set in HTML on the board, not outlined. Outlining happens in Stage 2 for the chosen concept.
- Pantone numbers and CMYK are approximate; proof on the real stock before print.
- No trademark clearance has been done. Run a UK IPO search before committing to print.
