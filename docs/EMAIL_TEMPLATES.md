# Branded notification emails

Shopify keeps email templates in the admin, not in the theme, and has no way to upload them from code. So: do this once by hand (about 30 minutes).

1. Settings > Brand: upload the logo, set the brand colour `#123D36` (forest green) and the accent `#D5A34B` (gold, for backgrounds only, never for text on white).
2. Settings > Notifications > open each email below > **Edit code**.
3. Paste the **header** block directly under the first line, and the **footer** block at the very end, then **Preview** and **Save**.

Emails to do: Order confirmation, Shipping confirmation, Shipping update, Out for delivery, Delivered, Refund notification, Abandoned checkout, Customer account welcome, Customer account (email code), Contact customer.

## Header (paste near the top)
```html
<table style="width:100%;border-collapse:collapse;background:#123D36">
  <tr>
    <td style="padding:20px 24px;text-align:left">
      {% if shop.email_logo_url %}
        <img src="{{ shop.email_logo_url }}" alt="{{ shop.name }}" width="{{ shop.email_logo_width }}" style="display:block;border:0;max-width:100%;height:auto">
      {% else %}
        <span style="font-family:Arial,Helvetica,sans-serif;font-size:26px;letter-spacing:3px;font-weight:bold;color:#F7F5EF">ZUVGO</span>
      {% endif %}
    </td>
  </tr>
  <tr><td style="height:4px;background:#D5A34B;font-size:0;line-height:0">&nbsp;</td></tr>
</table>
```

## Footer (paste at the very end)
```html
<table style="width:100%;border-collapse:collapse;margin-top:32px;background:#F7F5EF">
  <tr>
    <td style="padding:20px 24px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#222222">
      <strong>Questions?</strong> Reply to this email, write to admin@zuvari.co.uk or message us on WhatsApp: +44 7508 397080.<br><br>
      <span style="color:#5F6368;font-size:13px">
        ZUVGO is a trading name of Zuvari Limited. Registered in England and Wales, company no. [TO CONFIRM]. Registered office: [TO CONFIRM].
        [TO CONFIRM: VAT number, if VAT-registered.]
      </span>
    </td>
  </tr>
</table>
```

## Wording checks
- Shipping confirmation: keep the `{{ fulfillment.tracking_url }}` button. Use plain wording such as "Track your parcel".
- Refund: say clearly how many days to expect the money [TO CONFIRM wording with the Refunds page].
- Abandoned checkout: friendly, no fake urgency ("only a few left" is forbidden unless true). Include an unsubscribe line (Shopify adds it) and send only to customers who agreed to marketing emails (PECR).
- Send a test order and read every email on a phone.
