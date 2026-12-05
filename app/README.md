# Kua Farmers App — real web app (v1.0.0)

Built Dec 3, 2026. Follows the same pattern as the Daily Word 360 Journal
and Word of Life Bible web apps: static files, offline-first, data saved
on the device, PWA install.

## File layout

```
kua-farmers-app/
  index.html                  App shell: onboarding + Home / Records / Stock / Money / Profile
  manifest.webmanifest        PWA manifest (name, icons, theme #092b1d)
  sw.js                       Service worker — caches the app shell, works fully offline
  assets/
    app.css                   Styles (white background, green + gold text, flat buttons, no arrows)
    app.js                    All app logic + localStorage persistence
    kua-farmers-app-logo.png  Godwin's logo, exactly as sent (do not alter)
    icon-192.png              PWA icon, resized from the logo
    icon-512.png              PWA icon, resized from the logo
    icon-maskable-512.png     Maskable icon (green square cropped from the logo)
    apple-touch-icon.png      iOS home-screen icon
    favicon-48.png            Favicon
  vendor/
    qrcode-generator.min.js   qrcode-generator 1.4.4 (MIT) — real QR codes, vendored for offline use
```

## What works (all verified in a real browser, Dec 3, 2026)

- Sign-up: name, farm name, country picker (10 countries, starts blank,
  choosing sets the currency), farming types Crop / Livestock / Fish /
  Mixed (Mixed = more than one; picking 2+ counts as mixed), farm logo
  upload (becomes profile picture and prints on invoices).
- Home: weather card, today's market prices (maize, catfish, tilapia),
  earned / spent / profit at a glance, reminders (vaccinations due,
  feeding due, harvest windows, low stock, manual reminders).
- Livestock: add/edit/delete animals, each with a real QR tag (decodes to
  https://kuafarmersapp.com/a/<id>), vaccination history with next-due
  dates, heat and breeding notes, photo records (resized before saving).
- Fish ponds: catfish and tilapia, stocking, feeding log, "mark fed today",
  harvest windows.
- Crop plots: crop, area, planted and harvest dates, notes log.
- Stock and inventory: feed, seed, medicine, tools, produce; quantity
  steppers; low-stock warnings (gold) on the Stock screen and in reminders.
- Money: cash book (sales + expenses), quick sale (updates cash book and
  stock together), invoice/receipt generator with the farm logo — share,
  download (.html), print, mark paid / unpaid.
- No free plan — the 7-day free trial is the only free offer. After sign-up the farmer chooses a paid tier (Small $0.99, Farm $2.99, Commercial $19.99 / month) and approves it in PayPal; the trial starts on approval and PayPal charges the monthly price after 7 days unless cancelled in PayPal.
- Tester codes (invite-only, Dec 5, 2026): a code from Kua starts a 30-day unlimited trial on that phone — no PayPal, no payment. One code per tester (BVS Butchery first). Codes are 8 characters max and live only in TESTER_CODES in app.js. Entry: a centered "Redeem Code" box with the code input, below the plan tiers and in the Profile plan card.
  Upgrade connected to PayPal Subscriptions (plan P-2Y923127109934506NMIVIOQ)
  — the PayPal button loads when the upgrade sheet opens; on approval the
  plan flips to Pro on the device.
- Contact email: help@kuafarmersapp.com (free Namecheap forwarding to
  dailyword360@gmail.com, live Dec 3, 2026). Shown in privacy.html,
  terms.html and the website contact section.
- PWA: manifest + service worker + green Install button + Install Guide
  (same wording as the Journal/Bible apps). Verified: app loads and works
  fully offline after first load; all data survives reload (localStorage
  key `kua-farmers-app-v1`).
- Data: backup (JSON download) and restore in Profile; erase-all with
  confirmation.
- Positioning: made for farmers generally — no Ghana-specific and no
  young-farmer-specific copy anywhere in the app.

## What is SAMPLE for now (labelled as such in the UI)

- Market prices and weather are sample values, clearly labelled.
  Live prices and forecasts come with the next update.
- The QR tag links to kuafarmersapp.com/a/<id> — the live domain is not
  pointed at the app yet, so scanning goes nowhere until deploy.

## NOT done (needs Godwin)

1. Deploy: upload this folder to GitHub Pages (new repo, e.g.
   goforidjan-debug/kua-farmers-app) and point kuafarmersapp.com at it.
   Nothing has been deployed and DNS has not been touched.
2. Payments: PayPal Subscriptions are live in the app (Dec 3, 2026) and
   PayPal is THE payment method. A switch to Paystack was decided and then
   reversed by Godwin on Dec 3 — do not add Paystack.
3. Live prices/weather feeds (currently sample data).
4. In-app QR scanning (the QR tags are real and decode, but the app has
   no camera scanner yet — records open by tapping in the app).

## Verification

41 automated end-to-end checks passed in headless Chromium (Dec 3, 2026),
plus a separate QR decode check (jsQR decoded the tag to the exact animal
URL) and a logo-transparency check. Test scripts live in /tmp/kua-test
(verify.js, qr-check.js) — ephemeral, not part of the app.
