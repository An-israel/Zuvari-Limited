# Product photo guide

Good photos sell. Customers cannot touch the product, so the photos must show it clearly and honestly.

## What to shoot (3 to 6 photos per product)
1. **Main photo:** the product alone, centred, on a plain white or very light background. This is the card image, so fill about 80% of the frame.
2. **In use:** the product being used, in a real home setting.
3. **Scale shot:** next to a familiar object (a mug, a hand) so people can judge the size.
4. **Detail:** close-up of a feature, material or fastener.
5. **What's in the box:** everything included, laid out.
6. **Back or underside** if useful.

## How to shoot
- Daylight near a window, no flash. Use a white sheet or card as background.
- Phone is fine: clean the lens, hold it steady, shoot at the highest quality.
- Landscape or portrait both work; keep the product in the middle so it can be cropped square.
- Do not use supplier or other shops' photos unless you have written permission. Never use a photo of something different from what you ship.
- Show the real product. No misleading edits.

## Naming and preparing
1. Name each file with the **SKU, a space, then anything**: `BOX-001 front.jpg`, `BOX-001 in use.jpg`, `BOX-001 scale.jpg`.
2. Put them in `photos/raw/`.
3. Run `npm run products:images`. It straightens phones' sideways photos, squares the main photo on white, limits size to 2048 pixels, compresses, and saves `box-001-1.jpg`, `box-001-2.jpg` into `photos/ready/`. Photos are numbered in alphabetical order, so name them so the main photo sorts first (e.g. `BOX-001 a-main.jpg`).
4. Open `photos/ready/alt-text-to-review.csv`. The alt text there is only a draft: write a real description of each photo, for example "Grey stackable storage box holding tea bags on a kitchen shelf". Put it in the products CSV (Image Alt Text column).

## Alt text rules
Describe what is in the photo in one short sentence. Do not start with "image of". Do not stuff in keywords.
