# Changelog

All notable changes to **AROMIST Core** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 1.0.0 — Initial release

### Added — gram-based sales model

- One fragrance = one WooCommerce **simple product** with a single **price per gram** and one **shared stock in grams**; no variable products.
- Fixed weight options of **20 / 30 / 50 / 100 g**. The total price is always recomputed server-side as `price_per_gram × grams`; client-side prices are never trusted.
- Weight selector on the single-product add-to-cart form (hidden `aromist_grams` input, `aria-pressed` chips, Persian-digit totals with «تومان», live hint «قیمت هر گرم: … تومان · موجودی: … گرم»).
- Weights heavier than the currently available grams are rendered **disabled, struck through and tooltip-annotated** — both server-side and client-side.
- Shop loop cards show «از … تومان / هر گرم» — a per-gram reference price, never a misleading total.
- Progressive enhancement: with JavaScript disabled the server-rendered first available weight still submits with the add-to-cart form.

### Added — reservations & stock integrity

- **15-minute checkout reservations**: reaching checkout holds the ordered grams and shows a Persian countdown pill; at zero it reads «زمان رزرو به پایان رسید؛ برای ادامه صفحه را بازخوانی کنید.».
- **Idempotent reservation creation**: refreshing the checkout page re-syncs the existing reservation via a single idempotent POST to `/wp-json/aromist/v1/reservation` instead of duplicating it; holds are attached to the order as soon as it is created.
- **Consume-once payment handling**: a paid order transitions its holds `ACTIVE → CONSUMED` under a guarded `UPDATE … WHERE status = 'ACTIVE'` and decrements the shared gram balance exactly once per order (order-meta guard), even when WooCommerce retries order processing. Payments arriving after the hold expired deduct the grams directly (ledger reason «فروش (رزرو منقضی‌شده)»).
- **Payment-aware expiry sweeper**: the WP-Cron event `aromist_sweep_expired_reservations` (every 5 minutes) releases expired holds **only after checking the order's real payment state** — a paid order never leaks its grams back to stock; an abandoned checkout releases them.
- **Admin-approved restocks**: cancelling/refunding never restocks; an administrator must click «تأیید بازگشت گرم‌ها به موجودی» on the order, and it runs **once per order** (order-meta guard), returning the snapshot grams and recording the approving admin in the ledger.
- **Immutable order line snapshots**: every line stores the product name, grams, historical price per gram, unit price and line total at purchase time (`_aromist_*` item meta, hidden from the editable meta list) — later price or weight edits can never change an existing order.
- Prices and availability are recalculated on every request so stale browser data can never over-sell.

### Added — admin, ledger & REST

- **Gram audit ledger**: two `dbDelta()` tables (`{prefix}aromist_reservations`, `{prefix}aromist_ledger`); every movement of the shared balance is appended with a signed change, balance-after, reason, order/reservation ids, admin id and note. Reasons: فروش (پرداخت‌شده)، فروش (رزرو منقضی‌شده)، بازگشت به موجودی، تنظیم دستی، ویرایش محصول.
- **Product meta box**: «AROMIST — فروش بر اساس گرم» on the product edit screen (price per gram + shared stock in grams) with an availability summary, nonce + capability guarded, every stock write audited.
- **Inventory screen**: WooCommerce → AROMIST موجودی — stock, active reservations and sellable grams per fragrance, an adjust form where the **reason is required**, and the paginated ledger list (Persian digits throughout).
- **REST namespace `aromist/v1`**: `GET /stock` and `POST /stock/adjust` (both `permission_callback = manage_woocommerce`, reason required on adjust) plus the session-scoped `POST /reservation` sync used by `aromist.js`.
- **Plugin bootstrap**: `AROMIST_*` class autoloader for `includes/`, HPOS (`custom_order_tables`) compatibility declaration, activation (schema + cron) and deactivation (cron only) hooks, and a graceful admin notice — never a fatal — when WooCommerce is inactive. `uninstall.php` removes only options and cron events; ledger rows and order data stay.

### Added — frontend layer

- Dependency-free RTL-first stylesheet (`assets/css/aromist.css`) with the AROMIST palette custom properties (`--aromist-ink/gold/cream/line/orange`), visible focus rings, 375px-safe responsive rules, and `prefers-reduced-motion` handling.
- Vanilla-JS behaviours (`assets/js/aromist.js`): chip selection + hidden input sync, live total recomputation, sold-out chip disabling, countdown ticker with Persian digits, and the checkout refresh guard. No jQuery.
- Shortcodes: `[aromist_weights id=""]`, `[aromist_price_per_gram id=""]`, `[aromist_guide_cta]` (with `aromist_guide_url` / `aromist_guide_steps` filters).
- Elementor integration: the **«AROMIST»** widget category with three widgets (انتخاب وزن عطر، راهنمای انتخاب عطر، قیمت هر گرم), guarded by `did_action('elementor/loaded')` — Elementor Pro optional.
- Overridable templates via `aromist_get_template()`: theme copies under `yourtheme/aromist/…` always win (`templates/single-product/aromist-weights.php`, `templates/sections/guide-cta.php`).
- Persian number formatting helpers (Persian digits, Arabic thousands separator «٬», «تومان» suffix) used across PHP, and mirrored in JS.
- Documentation: `README.md` (gram model, file map, hooks/filters, reservation/ledger design, end-to-end test script), `INSTALL.md` (including a Persian admin section), `DEPENDENCIES.md`, this changelog.
