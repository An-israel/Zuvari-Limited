# Adding products with the CSV template (plain English)

Use `catalogue/zuvgo_products_template.csv`. It opens in Excel or Google Sheets. **Delete the example rows before you start** (they begin with `example-`).

## One product, step by step
1. **Rows:** each product starts with one row with all the details. If it has sizes or colours, add one extra row per extra variant (same Handle, new SKU). Extra rows can also carry extra photos.
2. Fill the columns below. Columns marked **required** must not be empty or the checker will stop the product.
3. Take photos (see `docs/PHOTO_GUIDE.md`), name them `SKU something.jpg`, and run `npm run products:images`.
4. Run the checker: `npm run products:validate -- --file catalogue/my-products.csv`. Open the report in `reports/` and fix each line.
5. Import 10 products as **drafts** first: `npm run products:import -- --file catalogue/my-products.csv --apply --sample`. Check them in Shopify, then approve.
6. Full import: `npm run products:import -- --file catalogue/my-products.csv --apply`. Safe to run again; it updates, never duplicates. Rows that fail go to `reports/failed_rows.csv` with the reason.

## Columns
| Column | Required | What to write |
|---|---|---|
| Handle | yes | The web address part: lowercase words and dashes, e.g. `stackable-storage-box`. Same on every row of the product. |
| Title | yes | Clear product name. |
| Body (HTML) | yes | Description in **your own words**, never copied from a supplier. Problem, solution, features, specifications. |
| Vendor | | Brand name. Defaults to ZUVGO. |
| Type | yes | e.g. Storage. |
| Tags | recommended | Comma separated. Category tags make it appear in categories: `kitchen`, `organisation`, `cleaning`, `bathroom`, `bedroom-living`, `bags`, `fashion`, `kids`, `beauty`, `essentials`. Add `new-arrival` for New Arrivals. |
| Status | | `draft` or `active`. Use draft until approved. |
| Option1 Name / Value | if variants | e.g. Size / Medium. |
| Variant SKU | yes | Unique code for each variant. No spaces. |
| Variant Grams | yes | Weight in grams, for delivery rates. |
| Variant Inventory Tracker | yes | `shopify` |
| Variant Inventory Qty | yes | How many you have. |
| Variant Inventory Policy | yes | `deny` (never sell more than you have). |
| Variant Price | yes | In pounds, e.g. 9.99. |
| Variant Compare At Price | | **Only** a genuine earlier price you really charged. Leave empty otherwise. |
| Variant Barcode | | 8 to 14 digits, if there is one. |
| Cost per item | | What you pay (private). |
| Image Src / Position / Alt Text | yes (3 to 6 photos) | Photo file name (e.g. `images/box-001-1.jpg`) or web address; position 1, 2, 3; a short description of what the photo shows. |
| SEO Title / Description | | Under 160 characters for the description. |
| Benefit line | yes | One short line, up to 80 characters: what it does for the customer. |
| What it solves | | The everyday problem. |
| Dimensions, Materials, What's in the box, Care | | Fill what you know. |
| Safety info | required for electrical, battery, children's and cosmetic items | Warnings and age limits. Ask the supplier if unsure. |
| Manufacturer or importer | where required by law | Name and address. |
| Age restricted | | TRUE or FALSE. |

## Words we cannot use
"cheapest in the UK", "cheapest", "lowest price", "best price", "guaranteed", "100% safe", "number one", "miracle", "clinically proven", "doctor recommended", "risk free". If you have written proof, keep it on file and add the tag `substantiated`.

## If you edit a product in Shopify
The import will **skip** that product next time and say so, so your edits are never overwritten by mistake.
