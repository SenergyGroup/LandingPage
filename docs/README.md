# SenergyGroup Site — Storefront + Free Widget Picker

## Overview
This app is the SenergyGroup web presence:

| Route | Purpose |
| --- | --- |
| `/` | Homepage — hero, product-type overview, featured widgets, custom-orders teaser, free-widget teaser, about strip |
| `/store` | Full catalog of published widgets (anything in `config/widgets.json` with an `etsyUrl`). Purchases link out to Etsy with UTM tags |
| `/panels` | Shareable Stream Panels catalog with preview cards linking to every available Panel Maker |
| `/claim` | Free widget picker — choose one freebie, confirm email via Kit (ConvertKit), download unlocks |
| `/custom` | Custom commission page — intro pricing table + request form (saved to SQLite `custom_requests`) |
| `/custom/thanks` | Post-submission confirmation |
| `/about` | About the shop |
| `/admin/requests?key=ADMIN_KEY` | Owner-only list of custom commission requests (404 unless `ADMIN_KEY` is set in `.env` and matches) |
| `/check-email`, `/confirmed`, `/download/:token` | Claim-flow fulfillment (unchanged) |
| `/panel-maker/:family` | Self-serve Twitch panel generators for kit buyers |

The whole site shares one retro Win95-style theme (`public/styles.css`): beveled
windows, navy title bars, taskbar-style navigation with a pressed state marking
the current page.

## Setup

1. Copy `.env.example` to `.env` and fill in the values.
2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm start
```

### Environment variables

Beyond the existing Kit/claim settings:

- `ADMIN_KEY` — secret for `/admin/requests`. Unset = admin view disabled.
- `ETSY_SHOP_URL` — defaults to `https://www.etsy.com/shop/SenergyGroup`.
- `COMMISSION_EMAIL` — owner inbox for commission alerts; defaults to `contact.senergy.group@gmail.com`.
- `COMMISSION_FORM_URL` — canonical form URL used for FormSubmit activation; defaults to `https://landingpage-yjg8.onrender.com/custom`. Keep it stable after activation. Live check on November 30 found `www.senergygroup.org/custom` routes to a Kit 404, so do not substitute that older documentation URL.

## Widget configuration

### Matching café companion pilot (staged 2026-11-07)

Guide links may use `/claim?widget={id}`. Only a configured, claimable product
with an available download is preselected. Its preview, platform support and
email signup appear together; users may return to the full picker. Unknown,
paid-only or unavailable IDs fall back to the normal picker. The existing Kit
confirmation and token-gated download remain in place.

The November 8 refinement opens the desktop's Free Widget window directly, with
**Your matching widget** active. Only that preview is shown, already selected;
the email step sits beside it on desktop and immediately below on phones.
**Browse all free widgets** uses `view=all` while retaining `widget={id}` so the
matching tab remains available, including through aesthetic filters. Browser
Back restores the focused selection. This route is reusable for future approved
pairs; only the café pair is configured in this pilot. Existing PDF links work
unchanged. Review the full desktop-shell URL, not only `?embedded=1`.

Local browser QA: `widgets/sku-cc-internet-cafe-order-ticket/check_claim_preview.py`
(run with the parent repo's Python). Both products are checked at desktop and
phone sizes for an active Free Widget window, one selected item, visible email
action, browse/return, browser Back, and no horizontal overflow. Preview email
sending stays disabled. Screenshots are in the alert's `guide/website-preview/`.

The first pair is `sku-47-internet-cafe-receipt` (chat, Streamlabs + StreamElements)
and `sku-cc-internet-cafe-order-ticket` (alert, StreamElements only). Their guides
promote each other free with email signup. Both entries are `freebie:true` and
`storeActive:false` while the paid listings are unpublished. Images are public;
freebie PDFs stay under `assets/zips/{id}/` for gated delivery.

Owner approved the GitHub push on November 8, 2026 and subsequently confirmed
both guide links and the live email claim flow work after the Render deployment.
For future releases, deploy
the code, two catalog rows, two preview images and both freebie guide PDFs
together, then verify both guide links and confirmation/download behavior on the
live site. Do not upload paid guides to the freebie folders or publish Etsy as a
side effect. `npm test` covers both selected IDs and uses mocked Kit only.

The owner confirmed the live pair and approved the confirmed-page redesign, then
authorized the reusable paired workflow. All new chats now include a matching
alert, with each guide offering the other free through email signup. The parent
product repo's `workflows/create_widget_pair.md` and `/widget-pair` coordinate it;
`tools/widget_pair.py link/check/stage` configure, validate and stage both sides.
No site code changes are needed for each new pair. The catalog regression counts
are derived from configured entries so adding a pair does not break fixed totals.
New pairs still require visual and live acceptance; don't inherit the café results.

### Confirmed-page visual update (local review)

`/confirmed` now opens inside the existing Free Widget desktop window; its
`embedded=1` content shows the complete preview image, a PDF download action,
and instructions using the claimed widget's supported platforms. The existing
confirmation lookup and download authorization remain unchanged. Store/free-widget
navigation and browser Back stay within the desktop shell.

In local preview only, `/preview/confirmed?widget={id}` shows the same layout
with an explicitly disabled download button and no subscriber/claim creation.
This preview route returns 404 in production. It does not bypass `/confirmed`
or `/download`, which remain blocked in local preview.

Validation: 22 HTTP regression checks, including real fixture PDF responses and
repeat downloads for both café products. Run the parent repo's Python against
`LandingPage/scripts/check-confirmed-preview.py` for desktop/mobile visual checks;
captures are under `.preview/confirmed/`. The owner approved this confirmed-page
revision and its GitHub push on November 8, 2026; Render deployment stays with
the owner. The previously published paired flow is owner-verified.

Widget definitions live in `config/widgets.json`:

```json
{
  "id": "sku-01-crt-terminal",
  "name": "CRT Terminal",
  "description": "Green-on-black monospace terminal...",
  "category": "chat",
  "productType": "chat",
  "aesthetic": "retro",
  "price": 12.99,
  "etsyUrl": "https://www.etsy.com/listing/...",
  "publishedAt": "2026-04-19",
  "freebie": true
}
```

Field semantics:

- `etsyUrl` set → the widget appears in `/store` (and gets a "View on Etsy" link on its claim card).
- `etsyLinkType: "shop"` → use "Visit Etsy shop" for an upcoming product whose direct listing is not available yet. Keep it paid-only and omit an unconfirmed price. Replace the destination and remove this flag when the direct Etsy listing is supplied.
- `freebie: false` → store-only paid listing; never shown in the claim form. Entries default to freebie when the field is missing.
- `price` → shown on store cards. Missing price renders without a tag (not an error).
- `productType: "bundle"` → gets a Bundle badge and sorts first in the store.
- `badgeText` → optional label for a bundle badge (for example, "Full Stream Kit").
- `/store?type=bundle` shows ready-made kits/bundles; `/store?type=chat` shows chat widgets. Aesthetic filters retain the selected product type. Homepage alerts and scenes point to the kit that includes them; custom commissions remain at `/custom`.

Thumbnails and download PDFs resolve by folder scan: `public/images/{id}/` (first
PNG/JPG/WEBP/SVG) and `assets/zips/{id}/` (first PDF/ZIP). No explicit
`thumbnail`/`zip` fields needed.

The main repo's `/published` skill upserts entries here after an Etsy listing
goes live.

The kit category contains three paid-only entries: Windows XP (`sku-xp-kit-full`),
Win95 (`sku-w95-kit-full`), and Retro Messenger (`sku-mk-kit-full`). XP links to
listing 4573470064, supplied by the user on September 11, 2026. Its price remains
omitted until the live listing price is confirmed. Win95 links to listing
4572959296, verified on the live shop on September 11, 2026 at $29.99.
Both new cards use local approved listing previews. No paid kit guides are
exposed through the public image directory or the free-widget picker.

The Retro Messenger Full Stream Kit is a paid-only entry (`sku-mk-kit-full`). Its
$29.99 price, Etsy listing 4533131913, and platform wording were verified against
the live Etsy listing on September 10, 2026. The parent registry still has older
kit metadata; reconcile that record before running a later `/published` sync so
it does not replace the verified price with the old $44.99 planning price.

## Stream Panels catalog

Share `/panels` to show all available panel styles. The page uses the store's
card grid and site navigation; each card opens its Panel Maker, which links back
to the catalog. Current styles are Retro Messenger, IRC Minimal, and Windows XP.

`config/panels.json` is the single source for catalog cards and the Panel Maker
route allowlist. To add a style, add its `family`, `name`, `description`, and
`aesthetic`; supply `public/panel-makers/{family}.html` and actual About/Schedule
PNG previews at `public/images/panels/{family}/about.png` and `schedule.png`.
Restart the server after changing the catalog. This catalog is independent of
Etsy listings and the email-gated free-widget picker.

## Download access and regression checks

Confirmed and delivered claim tokens both remain valid for repeat downloads,
including from a new browser/device. The first completed local-file transfer sets
`delivered_at`; retries keep that timestamp. HEAD requests and cancelled transfers
do not record a completed download. Download errors after headers are sent close
the response instead of trying to send another error page.

When `DOWNLOAD_BASE_URL` is configured, the app redirects to that host and keeps
the claim usable. A redirect does not establish successful delivery from the
external host; external file availability and inbox delivery require their own
live checks.

Run `npm test` for isolated HTTP regression checks. Tests use temporary fixture
files, an in-memory database, and blocked outbound requests. They never load
the production `.env` or create real subscribers.

## Custom commission pricing

The `/custom` pricing table and its request-form checkboxes both render from the
`CUSTOM_PIECES` array at the top of `server.js` — edit prices there, in one place.

Custom requests are stored in the `custom_requests` SQLite table. Review them at
`/admin/requests?key=...` and reply by email; payment happens through a private
Etsy listing you create per order.

November 30, 2026 pricing: goal bar/panels $75, frame $85, chat/alerts $125,
scene set $190, full kit $425. This scales the previous $35 entry level to $75,
rounding the remaining prices to $5 increments. The kit saves $250 against the
individual pieces; the badge and page description now derive from the price data.

### Commission email notifications

The previous form only saved requests and logged them; it never sent an owner
email. The repaired flow saves each request and its notification atomically, then
the submitting browser forwards the details through [FormSubmit](https://formsubmit.co/) to the owner.
It uses the free, no-registration AJAX endpoint; no payment method or API key is
required. Activate the inbox once using FormSubmit's confirmation email for the
canonical form URL before claiming that delivery works. Customer emails are used
as Reply-To only; this does not subscribe customers to Kit or send them email.

Live verification found that FormSubmit challenges Render's server-side requests
with an HTML 403. Use the documented browser AJAX flow in `public/commission-submit.js`;
do not restore background server sends. The delivery page has no analytics and is
not cached. One-hour, hashed, single-use receipt tokens authorize a claim and a
status callback only; they expose no lookup endpoint for saved customer details.

`commission_notifications` records browser_pending, sending, accepted,
awaiting_activation, failed, or uncertain outcomes. Accepted is a browser-reported
provider acknowledgment, not proof of inbox delivery. A sending state that never
finishes needs manual inbox review. There are no automatic retries after uncertain
outcomes. Errors display a direct owner-email fallback and the saved request ID.
JavaScript-disabled visitors receive the same saved-reference/email instructions.
The owner admin table shows statuses. Local preview blocks all submissions.

Inspect the live queue from Render Shell (read-only, no email):

```sh
node scripts/commission-notifications.mjs
```

Export a specific older submission for an explicitly authorized owner-email recovery
(this prints private customer details; do not commit or share the output elsewhere):

```sh
node scripts/commission-notifications.mjs --export REQUEST_ID
```

Check the owner inbox before recovery to avoid duplicates. The inspection/export
script never sends email. After a manual recovery is verified in the inbox,
record `delivered_verified` for that exact request in `commission_notifications`.
Old submissions are never automatically emailed by a deployment. Preserve `/data`
and `DB_PATH`; the new queue is an additive SQLite table, not a replacement database.
Tests mock all outbound email requests and do not load production credentials.

Live acceptance, November 30, 2026 (CST): commit `288a1119aad80c323f46f8d54fc3fa13d53442ac`
deployed successfully on the existing Render service. All 64 automated tests pass.
Two real browser submissions using the owner's address produced distinct emails,
both verified in the Gmail Inbox; their database records are marked `test`.
Both previously saved customer requests were recovered with owner approval and
verified in the Inbox, with notification state `delivered_verified`. Their request
status remains `new` for owner follow-up. No customer was contacted. Gmail's
not-spam action was applied to the notification sender during activation, and the
four final request emails arrived in Inbox. Live pricing matches the table above.

## Editing landing copy

Homepage and Retro Messenger desktop-app copy live in `desktop-content.mjs`.
`showroom.mjs` owns the shared real-product demo, component metadata and catalog-backed
checkout helper. `desktop-icons.mjs` contains original pixel-style SVG icons.
`server.js` owns their routes and document wrapper, plus `renderStorePage`,
`renderCustomPage`, `renderAboutPage`, `renderClaimPage`, and the smaller
message pages. Showroom styles and browser interactions are scoped in
`public/showroom.css` and `public/showroom.js` (the demo and component browser), and
`public/desktop.css` and `public/desktop.js` (the desktop and window manager).

## Local showroom review (2026-10-25)

From the `LandingPage` directory, run `npm run preview` (PowerShell: `npm.cmd run preview`).
Open `http://127.0.0.1:4173/` and `http://127.0.0.1:4173/looks/retro-messenger`.
Use `PREVIEW_PORT` to choose another port if 4173 is occupied.
Leave the process running while reviewing; Ctrl+C stops a foreground preview.

The preview launcher binds only to 127.0.0.1, skips `.env`, uses an in-memory
database, disables GA4, adds a noindex header, and blocks form submissions,
confirmation, downloads and admin routes. Its top banner identifies preview
mode. **Etsy buttons open the actual existing listings in a new tab.**
The normal `npm start` production behavior is preserved.

Review these paths:

1. Homepage opens Stream Preview first on both desktop and phone. Compare Before → Chat only → Alerts only → Goal only → Full kit.
2. Stream Looks folder → Retro Messenger → What's included → choose any of eight components.
3. Get this look → compare chat-only and full-kit contents and platform support.
4. Both Etsy links use exact listing URLs from `config/widgets.json`, with distinct
   `messenger-chat` / `messenger-kit` UTM placements. The look page sends buyers to
   Etsy for current prices instead of copying unverified prices into new copy.
5. Panel Maker, store filters, free-widget and custom-order navigation still work.
   Forms and private guide downloads are deliberately blocked in preview mode. Panel Maker PNG/ZIP exports are generated locally in the browser.
6. Move windows by their title bars, resize using the corner grip, minimize/restore
   through the taskbar, maximize/restore, close and reopen. Keyboard arrows work on
   title bars and resize grips. Start opens the app menu; Show desktop minimizes apps.
7. Display Properties changes wallpaper and optional dithering. Sound is opt-in;
   the preview chime is synthesized locally. Display preferences and desktop icon positions are saved in
   this browser. Reload restores window layout; no customer or product data is stored.

The October 25 revision follows the user-selected desktop interaction direction:
[Afterlife Pro](https://afterlifepro.neocities.org/),
[React95](https://react95.io/) and [Poolsuite](https://poolsuite.net/).
It uses original icons and window-manager code, with flat teal, gray bevels and blue
title bars. It does not copy those sites' source, artwork, characters or music.
On phones, one window is visible at a time; Start and the horizontally scrollable
taskbar switch apps. Existing store/form/Panel Maker routes are lazy-loaded in
same-origin app windows, and their standalone routes remain available.

The showcase uses actual source-widget recordings, fictional chat/events, and the
user-supplied [Pixabay stock illustration by KoikeYusuke](https://pixabay.com/illustrations/pacman-video-game-7024232/).
The stock image is presentation scenery, not gameplay or a kit asset. Source and
attribution are stored in `public/showroom/credits.json` and linked under the demo.
The extra fake desktop icons and taskbar were removed; the three kit scenes retain
their actual product-rendered desktop. Panels remain in the component browser and
Panel Maker rather than the on-stream showcase.

Play demo runs the relevant chat/events. New follower, New subscriber, Incoming raid,
and Fill the goal replay real widget events. Goal progress is 42/50 to 50/50.
Starting Soon, Be Right Back and Ending are actual scene clips. Playback is silent,
starts by user action, pauses when hidden, and scene-selection autoplay respects
reduced motion. Chat media is cropped to its real border, without the white padding.
No paid widget source, install URL or private guide is publicly served.

To regenerate base assets, run `.venv\Scripts\python.exe LandingPage/scripts/prepare-showroom-assets.py`
from the parent root, **then** `.venv\Scripts\python.exe LandingPage/scripts/prepare-showroom-motion.py`
for the revised crops and animation clips. Both use existing product sources without
changing them. The second script supports `--only` for focused refreshes; inspect its
CLI help before use. Public output is only media. Private harnesses, source hashes,
verification images and logs remain in ignored `.preview/`.

### Local shopping and desktop revision

- `/store` and `/panel-maker/:family` open desktop app windows directly. Their
  `?embedded=1` routes serve the inner tools and keep the existing catalog, filters,
  prices, exact Etsy destinations, panel renderer and whitelist. `shop-app.css`
  gives these tools the same flat gray controls, navy title bars and beveled edges.
- Store filters update the address and retain the desktop. Messenger cards lead
  back to the look page; Panel Maker's kit link now points to the full-kit listing.
- One click or tap opens an icon; Enter also opens it. A 350ms hold picks it up,
  or an intentional movement of 8px starts dragging immediately. Both mouse and
  touch show the same translucent dotted ghost. Releasing drops it without opening
  the app; Escape or a cancelled pointer restores its original position.
  Positions persist separately for phone and desktop layouts. Display → Restore
  default desktop resets both. Alt + arrow keys also moves a focused icon.
  Touch actions are disabled only on icons so mobile browsers do not intercept
  the gesture as scrolling or a link callout; app content retains normal scrolling.
- Mobile panel previews use the 640×200 export canvas at an exact 320×100 CSS size,
  with pixel rendering, rather than squeezing the low-resolution canvas. Narrower
  screens scroll the preview. Bundle thumbnails show the complete source image.
  `image-preview.js` provides Fit / 2× / 100% pixel inspection and panning for catalog
  images and a PNG snapshot of the current panel. Escape closes only the viewer.
- Browser review covered desktop and 390px layouts, catalog filtering, panel text
  updates, full-resolution PNG preview, all comparison modes/scenes, goal completion,
  and icon drag/drop persistence. The IAB download-event check timed out: the unchanged
  file-save flow is **not verified end to end in IAB**. Rendering a full-resolution
  PNG in the image viewer succeeds. No claim of a confirmed file save is made.

Validation: `npm test` exercises existing repeat/aborted downloads, kit filtering,
new routes and local asset links, exact Messenger checkout URLs, and preview
isolation. All 11 tests pass. Desktop and 390px phone layouts were reviewed in a browser,
including playback, comparison states, close-up, keyboard component selection,
window dragging/resizing, maximize/restore, minimize/taskbar restore, Start menu,
wallpaper settings, embedded store filtering and the Panel Maker. Phone taskbar
buttons follow the active app; covered desktop icons are excluded from keyboard
navigation. The final homepage has no browser console errors. This is a
local review build; nothing has been pushed or deployed. Reconfirm listing contents
and current pricing before a separate live-release decision.

## Local desktop/catalog update — October 25, 2026

The homepage now opens Widget Store. Store is first on the desktop and Start menu,
with a permanent taskbar shortcut and a link in each window menu. Free Widget,
Custom Orders, About, and the panel-style directory open in matching desktop
windows; the form, message, and confirmation pages share the gray/navy styling.
The Messenger, XP, and IRC Panel Makers share the same editing chrome while keeping
their original exported panel artwork. Free Widget explicitly supports Streamlabs
and StreamElements. Its existing
eligibility and fulfillment logic is preserved; sending stays disabled in preview.

Desktop icons use shared pointer gestures (click/tap opens; hold/drag moves) and
snap to the closest unoccupied grid cell. Alt + arrow keys skip occupied cells.
Desktop and phone arrangements are saved separately in `senergy-icon-grid-desktop`
and `senergy-icon-grid-mobile`. Resizing reflows colliding or out-of-range slots;
very short viewports can scroll the icon surface. Display's reset restores the grid.

Etsy's authenticated Active listing manager was read without changing any listings.
The recorded USD prices and exact listing IDs are in
[`etsy-catalog-audit-2026-10-25.json`](etsy-catalog-audit-2026-10-25.json).

- 31 active Etsy listings: 12 newly represented, six inactive local listings hidden
  from the paid store with `storeActive: false`. Their records and freebie eligibility
  are retained.
- 28 distinct product cards by default. Four GeoCities listings share one card;
  each purchase includes all four themes. Its disclosure exposes every listing and
  image. “Show all Etsy listings” displays 31 separate cards for comparison.
- Corrected XP kit to $29.99, Pop-Up Stack to $10.99, and Search Results to $11.99.
- New listings use the actual full-size Etsy artwork, copied to
  `public/catalog-etsy/`; source URLs remain in the audit. They are paid-only entries.
- The Windows Chat Mega Bundle is clearly labeled as five chat widgets, separate
  from full stream kits. Checkout stays on the exact Etsy listing, with existing UTMs.

Validation: all 13 automated checks pass, covering listing IDs/prices, both catalog
views, new local images, wrapped/embedded pages, freebie eligibility, grid collisions
across viewport sizes, and the existing download and local-preview safeguards.
Browser review includes desktop and 390px layouts, occupied-cell drops, saved
positions, keyboard grid movement, single-click opening, and the free-widget picker.
Phone-sized testing uses a browser viewport, not a physical handset.

Everything remains local. This price snapshot is not an automatic sync; check Etsy
again before a separately authorized live release.

## Render deployment notes

### Approved desktop-storefront release — October 25, 2026

The user approved publishing the reviewed Windows desktop storefront. Release
preflight reconfirmed all 31 active Etsy listing IDs and USD prices against the
authenticated listing manager with no differences. All 13 regression checks pass.
Render's build surfaced existing dependency advisories; compatible updates to
Express 4.22.3, body-parser 1.20.9, proxy-addr 2.0.8 and qs 6.16.1 resolve them.
The dependency audit reports zero known vulnerabilities and all 13 checks still pass.
The shared Stream Preview now keeps chat and goal stills visible while paused,
after scene changes, and after minimizing/reopening; completed goals retain 50/50.

The existing Render service is `LandingPage` (`srv-d60cpkp4tr6s73e9vhhg`), sourced
from `SenergyGroup/LandingPage` branch `main`. Its build command is `npm install`
and start command is `node server.js`. Publish through that existing service;
do not use `npm run preview` or set `LOCAL_PREVIEW=1` in production. The service
already has a persistent disk mounted at `/data`; preserve its environment and disk.
No database schema changes are part of this release.

The previously live commit is `4dadb366323a1aa4beb305a91ce57c8bd5602aa5`.
If this release fails verification, Render's deployment history can roll the
application back to that commit without restoring or replacing the customer disk.
Verify the deployed desktop, catalog, free-widget picker, Panel Makers and preview
media after Render reports Live. Inbox delivery needs a real opted-in email test;
the automated checks intentionally do not send messages or create subscribers.

- Set `PORT` and `NODE_ENV` in the Render service environment.
- Persist the SQLite database by mounting a disk or migrate to a managed Postgres.
- Ensure `KIT_API_KEY` and `KIT_FORM_ID` are set to enable confirmation emails.
- Set `ADMIN_KEY` to enable the commission-request admin view.

## Stream Setup Builder (November 30, 2026)

`/stream-setup` opens the free builder in the shared desktop window manager.
The desktop icon, Start menu, taskbar and Stream Preview all open the same app.
Closing the window preserves edits in the current tab; refresh/tab close clears them.
The builder offers 24 layouts across six categories, five genuine product families,
the kits' original starting/BRB/ending scenes, and compact/full LimeLink views.

Run `npm run preview` for the local review server. Production uses `node server.js`
on the existing Render service described above. The owner authorized publication
on November 30. See [release acceptance and deployment](stream-setup/RELEASE.md).
Historical [OBS import evidence](stream-setup/README.md), [layout research](stream-setup/LAYOUT-RESEARCH.md)
and [polish review](stream-setup/POLISH-REVIEW.md) remain available.

Public product previews are fixed offline HTML bundles in `assets/stream-setup-demos`,
served only by an allowlisted route. They use genuine owned product code with sample
events, blocked network/audio access and no private runtime URLs. To refresh approved
product sources, run `node scripts/build-stream-setup-demos.mjs` from the full local
workspace and commit the generated bundle and manifest. Production does not need
any parent workspace files or a build-time product source checkout.

OBS downloads contain only native sources, blank Browser Source URLs and geometry.
They contain no paid runtime/artwork. Customer setup steps, verified Windows/OBS
version and hardware limitations are in the downloadable setup instructions.
Builder events are bounded and local; the direct route does not load GA4.
Existing storefront, claims, email and customer disk configuration are unchanged.

## Analytics

GA4 (gtag) is included on normal pages via `formatHtml` in `server.js`, except
in local preview mode. Outbound
Etsy links are UTM-tagged (`utm_source=senergy-landing`, `utm_medium=web`,
`utm_campaign={slug}`, `utm_content={placement}` — placements: `card-cta`,
`store-cta`, `home-featured`, `home-about`, `about-cta`, `confirmed-cta`,
`footer`, `messenger-chat`, `messenger-kit`).
