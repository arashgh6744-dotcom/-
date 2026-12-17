# AROMIST Core — Dependencies

AROMIST Core is intentionally dependency-free: no Composer packages, no CDN assets, no external font or script includes. Everything ships inside the plugin.

## Runtime requirements

| Component | Minimum version | Required? | Notes |
| --------- | --------------- | --------- | ----- |
| PHP | **8.0** | ✅ required | The plugin header declares `Requires PHP: 8.0`; the code uses PHP 8 syntax (spread, named-argument-free, `str_contains`-free) and is `php -l` clean under 8.0+. |
| WordPress | **6.4** | ✅ required | Needs the modern REST nonce handling and template APIs. |
| WooCommerce | **8.0** | ✅ required | Declares **HPOS compatibility**. The weight model uses simple products only — no variable products. |
| MySQL | **5.7** | ✅ required | InnoDB recommended (transactions guard the gram stock). |
| MariaDB | **10.3** | ✅ alternative | Equivalent to MySQL 5.7+. |
| Elementor (free) | **3.5** | ❌ optional | Needed only for the AROMIST widget category and widgets (`elementor/widgets/register` API). |
| Elementor Pro | any | ❌ optional | Not required; the widgets work with free Elementor. Nothing is gated behind Pro. |

## Explicit non-dependencies

- **No external PHP libraries.** No Composer, no Guzzle, no framework. All REST calls go through the WordPress HTTP/REST APIs.
- **No CDN assets.** `assets/css/aromist.css` and `assets/js/aromist.js` are served from the plugin directory (`/wp-content/plugins/aromist-core/assets/…`) and versioned with `filemtime`. No Google Fonts, no icon CDNs — the CSS inherits theme fonts by design.
- **No jQuery.** `aromist.js` is vanilla ES5 syntax (plus `classList`, `fetch`, `Date.parse`, `padStart`-free formatting) and never requires jQuery, even though it stays compatible with themes that load it.
- **No build step required for the plugin itself.**

## Frontend browser support

- The JS is progressive enhancement: with JavaScript disabled, the server-rendered default weight (`aromist_grams` hidden input) still works and the price/total lines are printed server-side.
- `fetch` is required for the checkout refresh guard (one idempotent POST per checkout page load). On browsers without `fetch` the guard silently skips — checkout itself is unaffected.
- The CSS uses CSS custom properties (`--aromist-*`), `clamp()`, `:focus-visible` and `prefers-reduced-motion`. Modern evergreen browsers (Chrome/Firefox/Safari/Edge) and mobile Safari/Chrome are fully supported. IE11 is out of scope.

## Theme expectations

- The single-product hooks `woocommerce_before_add_to_cart_button` and `woocommerce_single_product_summary` must fire (classic WooCommerce product templates do). Block-based product templates that skip these hooks need the Elementor widget or a template override.
- The checkout page must render the WooCommerce checkout block or the `[woocommerce_checkout]` shortcode for reservations and the countdown pill.
- Everything is RTL-first; `.aromist-*` wrappers scope `direction: rtl` locally, so LTR themes are not disturbed elsewhere.

## Server environment

- REST endpoints owned by the plugin (namespace `aromist/v1`):
  - `POST /wp-json/aromist/v1/reservation` — idempotent checkout-hold sync used by the frontend; authenticated with the standard WP REST nonce `X-WP-Nonce` (session-scoped).
  - `GET /wp-json/aromist/v1/stock` and `POST /wp-json/aromist/v1/stock/adjust` — shop-management endpoints; `permission_callback` requires the `manage_woocommerce` capability. The adjust call requires a `reason`.
- Custom tables created on activation via `dbDelta()` (no external schema tooling): `{prefix}aromist_reservations` (checkout holds) and `{prefix}aromist_ledger` (append-only gram audit trail). `uninstall.php` removes only options and cron events and deliberately keeps the tables and all order data.
- WP-Cron must be able to run for the 15-minute reservation expiry (see `INSTALL.md` §7): the `aromist_sweep_expired_reservations` event fires every 5 minutes by default (custom `aromist_five_minutes` schedule, interval filterable via `aromist_sweep_interval`).
- HPOS: the plugin declares `custom_order_tables` compatibility on `before_woocommerce_init` and reads order data only through the CRUD API (`wc_get_order`, `WC_Order::get_meta`/`update_meta_data`), never `get_post_meta` on orders.
