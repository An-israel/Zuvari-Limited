# Design self-review

**Honest status.** The theme has not yet been rendered by Shopify (no store is connected to this repository yet), so a full template-by-template score against real products is **not possible yet** and is not claimed here.

What was checked now: the real `assets/theme.css` rendered with representative markup (header, hero, trust strip, category tiles, "solve it" blocks, product cards, newsletter, footer, WhatsApp button) at 360, 390, 768 and 1440 px. Screenshots are in `docs/design-review/`. No horizontal scrolling at any of the four widths.

| Check | Result |
|---|---|
| Body text 17px (18px from 750px), buttons 48px tall | Built into the CSS |
| Contrast (all pairs verified by script) | Forest on cream 11.0:1, white on forest 12.0:1, charcoal on cream 14.6:1, muted grey on white 6.1:1. Gold is used only for decoration or on forest (5.25:1); text gold on light backgrounds uses the darker `#886830` (4.6:1+) |
| Focus visible, skip link, reduced motion, forced colours | Built in |
| Layout at 360, 390, 768, 1440 | No overflow; two-column product grid on phones |

**To do once the theme is installed on Shopify** (needs real products and photos): run the Playwright screenshots against the preview theme at the four widths and score the home, collection and product templates out of 10 on trust, clarity, readability for older users, findability, brand distinctiveness, mobile usability and speed feel. Fix anything below 8. Then stop for the owner's approval of the look and wording.

Known visual limitation: the logo is a text placeholder until the client approves a logo.
