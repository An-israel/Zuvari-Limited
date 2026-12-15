# ZUVGO admin guide

For the shop owner. No technical knowledge needed. Everything happens in **Shopify admin** (your store address + `/admin`). *Screenshots are added to this guide during the training session, once the live store exists, so they show your real screens.*

## The daily, weekly and monthly routine
**Every day (10 to 20 minutes)**
1. Orders > check new orders. Print the label (Click & Drop) and post. The tracking number emails the customer by itself.
2. Reply to messages: email `admin@zuvari.co.uk`, WhatsApp +44 7508 397080, and the contact form (they arrive by email).

**Every week**
1. Add new products (see "Adding products").
2. Run the weekly report (or read the Monday email/file) and fix what it lists.
3. Refresh **New Arrivals** (remove the `new-arrival` tag from old items) and **Special Offers**.

**Every month**
1. Look at Analytics: best sellers, visits, where customers drop out.
2. Remove apps you no longer use (Apps).
3. Run the backup export (`npm run backup`) and keep the folder safe.

## Adding and editing a product
**One at a time:** Products > Add product.
1. Title and description (your own words). Problem, solution, features, size.
2. Photos: 3 to 6, with a short description each (alt text). See `PHOTO_GUIDE.md`.
3. Price. Leave **Compare-at price** empty unless it is a **genuine** earlier price.
4. Inventory: tick **Track quantity**, enter how many, **untick "Continue selling when out of stock"**. Add the SKU, barcode (if any) and **weight**.
5. Right-hand side: Type, Vendor (ZUVGO), **Tags** (a category tag, plus `new-arrival` for a new product).
6. Scroll to **Metafields**: fill *Benefit line* (one short line, 80 characters), *What it solves*, *Dimensions*, *Materials*, *What's in the box*, *Care*, and **Safety information** (required for electrical, battery, children's and cosmetic items), *Manufacturer*, *Age restricted*.
7. Search engine listing: edit the title and description (under 160 characters).
8. Set Status to **Active** when ready. Save.

**Many at once:** use the CSV template (`CATALOGUE_GUIDE.md`).

## Prices and promotions (honestly)
- A reduced price: set the Price to the new price and **Compare-at price** to the genuine old price. The "was" price then shows. Only do this if you really sold at the old price recently, and keep a note of dates.
- Discount codes: Discounts > Create discount. Automatic discounts: Discounts > Automatic discount.
- Never use fake countdowns or "only 2 left" messages. The site only shows low stock when the number is real.

## Stock
Products > Inventory. Change numbers there. A product at 0 shows **Sold out** and cannot be bought.

## Orders, labels and tracking
1. Orders > open the order > **Fulfill items**. If Click & Drop is connected, create the label there; the tracking number comes back into the order. Otherwise enter the carrier and tracking number by hand.
2. Click **Fulfill**. The customer gets the shipping email with the tracking link.
3. Customers can follow the order from that email, or from their account (Track your order page explains this).

## Refunds and returns
1. A customer asks to return (see the Returns page). Agree and give them the address.
2. When the item arrives: Orders > open the order > **Refund**. Choose the items and amount, tick whether to send an email, and refund to the original payment method.
3. Remember the 14-day rules on the Returns and Refunds pages. Faulty goods: refund in full and pay the return postage.

## Editing the home page and text
Online Store > Themes > **Customize**. Click a section on the left to edit its words, photos and links. Click the eye icon to hide a section. Click **Theme settings** (paint brush) for the logo, company details, trust points, WhatsApp, announcement bar.
- **Trust points** appear only when you switch each one on. Switch on only what is true.
- **Announcement bar** is off by default. Use it for a genuine message only.
- **Reviews** stay hidden until real reviews exist.

## Pages, policies and menus
- Online Store > Pages: edit a page and Save. Remove the yellow "DRAFT" box once the wording is approved.
- Online Store > Navigation: change menus. Empty categories never show on the site.

## Blog posts
Online Store > Blog posts > Create. Add title, text, a photo with description, and publish. The first three are saved as drafts for you to approve.

## Reading reports
Analytics > Reports and Dashboard. Useful: *Sales over time*, *Top products*, *Sessions by traffic source*, *Conversion funnel*. The Monday report also lists housekeeping tasks.

## Keeping the store safe
- Use 2-step verification on your login.
- Never share your password. Give staff their own accounts with limited permissions.
- If you see something odd or the site is down, open `RUNBOOK.md`.
