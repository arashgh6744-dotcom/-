# AROMIST Core

AROMIST Core is a WordPress + WooCommerce plugin that turns a store into a **premium Persian (RTL) fragrance shop that sells perfume by weight**. It ships the weight-selector UI (chips, per-gram pricing, Persian digits and «تومان»), the server-side pricing/validation engine, 15-minute checkout reservations, an admin-approved restock flow and an append-only audit ledger of every gram movement. No external dependencies — no Composer packages, no CDN assets, no jQuery.

Persian (فارسی) admin/UX copy is on the storefront and the admin screens; the code, comments and this document are in English.

---

## The gram model in one paragraph

One fragrance is **one simple WooCommerce product** — never a variable product — carrying two pieces of product meta: `_aromist_price_per_gram` (integer Toman) and `_aromist_stock_grams` (one shared inventory balance in grams). Customers pick one of **four fixed weights — 20, 30, 50 or 100 grams** — which is not a variation at all: the choice travels as cart item data (`aromist_grams`), and the line price is recomputed **server-side on every request** as `price_per_gram × grams`, with WooCommerce multiplying by the quantity, so a tampered client-side price can never reach an order. A weight is purchasable only while the *sellable* grams — `stock_grams − active reservations` — cover the request. Reaching the checkout holds the cart's grams for **15 minutes** (an ACTIVE reservation); a paid order consumes its hold **exactly once** (the `ACTIVE → CONSUMED` status transition is the concurrency guard) and decrements the shared balance once per order; expired reservations release their grams **only after the sweeper checks the order's real payment state**, so a paid order never loses its grams and an abandoned checkout never blocks stock forever. Every order line stores an **immutable snapshot** (product name, grams, historical price per gram, unit price, line total) so later price or weight edits can never change an existing order, and cancelling/refunding **never auto-restocks** — an administrator must explicitly approve a restock that runs **once per order**. Every movement of the balance (± grams, balance after, reason, order/reservation id, admin id, note) is appended to a database **ledger**.

---

## File map

```
aromist-core/
├── aromist-core.php                      Plugin header, constants (AROMIST_CORE_*), the includes/+frontend/ autoloader,
│                                         HPOS compatibility declaration, activation/deactivation hooks, bootstrap.
├── uninstall.php                         Removes plugin options + cron events on uninstall. Order data, ledger and
│                                         reservation tables are deliberately kept.
├── includes/
│   ├── class-plugin.php                  AROMIST_Plugin — module loader, cron scheduling, schema upgrades,
│   │                                     WooCommerce-missing admin notice (no fatal).
│   ├── class-product.php                 AROMIST_Product (aliased as Aromist\Core\Product) — weight options,
│   │                                     price-per-gram and stock-gram meta API, availability, price_for().
│   ├── class-cart.php                    AROMIST_Cart — captures `aromist_grams` from the add-to-cart form,
│   │                                     validates weight + sellable grams, recalculates line prices server-side,
│   │                                     cart/checkout validation gate, Persian line-meta display.
│   ├── class-checkout.php                AROMIST_Checkout — idempotent 15-minute reservation sync at checkout,
│   │                                     countdown pill, attaches holds to the created order.
│   ├── class-inventory.php               AROMIST_Inventory — dbDelta schema (reservations + ledger), reservation
│   │                                     create/sync/extend/release/consume, WP-Cron sweeper, ledger writes,
│   │                                     adjust/set stock API (reason required).
│   ├── class-orders.php                  AROMIST_Orders — immutable line-item snapshots, consume-once payment
│   │                                     handling, admin-approved restock (once per order).
│   ├── class-admin.php                   AROMIST_Admin — «AROMIST موجودی» screen (stock/reserved/sellable, adjust
│   │                                     form with required reason, paginated ledger), order meta box with the
│   │                                     restock approval button, action notices.
│   ├── class-admin-product-meta.php      AROMIST_Admin_Product_Meta — product-edit meta box (price per gram,
│   │                                     stock grams, availability summary) + nonce/capability-guarded save.
│   ├── class-rest.php                    AROMIST_REST — the `aromist/v1` namespace (see below).
│   └── class-format.php                  AROMIST_Format — Persian digits, «٬»/«تومان» formatting, ledger reason labels.
├── frontend/                              Shipped storefront layer (weight selector, shortcodes, template loader).
├── templates/                             Overridable templates (yourtheme/aromist/… always wins).
├── elementor/                             Optional Elementor widgets (inert without Elementor).
└── assets/                                aromist.css + aromist.js (vanilla, progressive enhancement).
```

---

## Hooks and filters exposed

### Custom tables (dbDelta, activation)

| Table | Purpose |
| ---- | ------- |
| `{prefix}aromist_reservations` | Checkout holds: product_id, grams, status (`ACTIVE`/`CONSUMED`/`EXPIRED`/`RELEASED`), session_key, user_id, order_id, expires_at (UTC epoch), timestamps. |
| `{prefix}aromist_ledger` | Append-only audit: product_id, change_grams (signed), balance_after, reason, order_id, reservation_id, admin_id, note, created_at. |

Timestamps are UTC unix epochs; render with `wp_date()`.

### REST namespace `aromist/v1`

| Route | Method | Auth | Purpose |
| ----- | ------ | ---- | ------- |
| `/aromist/v1/stock` | GET | `manage_woocommerce` | Stock/reserved/sellable grams per product (all gram products, or one via `?product_id=`). |
| `/aromist/v1/stock/adjust` | POST | `manage_woocommerce` | Adjust the shared balance. Params: `product_id`*, `reason`* (required, audited), and exactly one of `set_grams` (absolute) / `delta_grams` (signed); optional `note`. |
| `/aromist/v1/reservation` | POST | valid WP REST nonce (`X-WP-Nonce`), session-scoped | Idempotent checkout hold sync used by `assets/js/aromist.js`. Returns `{ ok, expires_at, remaining_seconds, window_seconds }`. |

### WordPress/WooCommerce filters (read-only, extendable)

| Name | Default | Purpose |
| ---- | ------- | ------- |
| `aromist_weight_options` | `array( 20, 30, 50, 100 )` | The fixed purchasable weights (grams). |
| `aromist_reservation_window` | `900` (15 minutes) | Checkout hold duration in seconds. |
| `aromist_sweep_interval` | `300` | Cron sweeper interval in seconds (custom `aromist_five_minutes` schedule). |
| `aromist_guide_url` | `/fragrance-guide/` | Target of the fragrance-guide CTA (frontend). |
| `aromist_guide_steps` | three Persian bullets | CTA step texts (frontend). |

### WooCommerce integration points (what the plugin hooks)

- `woocommerce_add_to_cart_validation`, `woocommerce_add_cart_item_data`, `woocommerce_add_cart_item`, `woocommerce_get_cart_item_from_session`, `woocommerce_before_calculate_totals`, `woocommerce_check_cart_items`, `woocommerce_get_item_data` — weight capture, validation and **server-side price recalculation**.
- `woocommerce_checkout_create_order_line_item` — immutable per-line snapshots (`_aromist_grams`, `_aromist_price_per_gram`, `_aromist_unit_price`, `_aromist_line_total`, `_aromist_product_name`; hidden from the editable meta list via `woocommerce_hidden_order_itemmeta`).
- `woocommerce_before_checkout_form` — reservation sync + countdown pill; `woocommerce_checkout_order_created` — holds are attached to the order.
- `woocommerce_payment_complete`, `woocommerce_order_status_processing`, `woocommerce_order_status_completed` — consume-once handling.
- `woocommerce_process_product_meta` + `add_meta_boxes` (product and HPOS-aware order screens) — admin fields and the restock approval button.
- `before_woocommerce_init` — HPOS (`custom_order_tables`) compatibility declaration.

### Cron

- `aromist_sweep_expired_reservations` (every 5 minutes by default) — releases expired holds after checking the order's real payment state; paid holds are consumed instead of released.

---

## Reservations and the ledger

**Reservation lifecycle**

```
        add to cart (grams validated against sellable grams)
                         │
        checkout page  ──┤  sync_reservation(): one ACTIVE hold per product per session
                         │  (refresh re-syncs/extends it — never duplicates)
        order created  ──┤  holds attached to the order (order_id set)
                         │
   ┌── paid ─────────────┤  ACTIVE → CONSUMED (guarded UPDATE ... WHERE status='ACTIVE');
   │                     │  shared balance -= grams; ledger entry reason `purchase`.
   │   payment after expiry: balance -= grams; ledger reason `late-purchase`.
   │
   └── 15 min pass (cron)  ACTIVE → EXPIRED, but only after wc_get_order()->has_status( paid )
                           says the order is unpaid. Unpaid orders release their grams;
                           paid orders are consumed (see above).
```

Sellable grams = `stock_grams − Σ ACTIVE holds with expires_at ≥ now` (the customer's own open hold never blocks their own cart).

**Ledger** — every write to the balance goes through `AROMIST_Inventory::set_stock()`, which appends a row: signed change, balance after, reason (`purchase` / `late-purchase` / `restock` / `adjust` / `product-edit`), order id, reservation id, admin id and a note. Manual adjustments require a reason; the ledger screen (WooCommerce → AROMIST موجودی) lists them newest-first with pagination.

**Restock** — cancelling/refunding never touches stock. The AROMIST meta box on a cancelled/refunded/failed order shows «تأیید بازگشت گرم‌ها به موجودی»; the approval (nonce + `manage_woocommerce`) runs **once per order** (order meta `_aromist_grams_restocked`) and returns the snapshot grams to the balance with the approving admin recorded.

---

## How to test the 20 / 30 / 50 / 100 g flow end to end

1. **Setup** — activate WooCommerce, then AROMIST Core. Check **WooCommerce → AROMIST موجودی** opens (empty product list) and `wp cron event list` shows `aromist_sweep_expired_reservations`.
2. **Create a fragrance** — a **simple** product. On the edit screen, in «AROMIST — فروش بر اساس گرم», set قیمت هر گرم = `1200` and موجودی = `450` (grams). Save.
3. **Single product** — four chips `۲۰ گرم / ۳۰ گرم / ۵۰ گرم / ۱۰۰ گرم`, live total «مجموع: … تومان», hint «قیمت هر گرم: ۱٬۲۰۰ تومان · موجودی: ۴۵۰ گرم». Select 50 g and add to cart with quantity 2.
4. **Cart** — the line shows «وزن: ۵۰ گرم» and the unit price is `1200 × 50 = 60٬000` (line `120٬000` for qty 2). Try posting a tampered `aromist_grams=999` — the server rejects it and falls back to a valid weight.
5. **Checkout** — the hold pill appears: «وزن انتخابی شما تا زمان پرداخت رزرو شده است: <countdown>». Refresh the page: the countdown continues (no duplicate hold). In `wp_aromist_reservations` there is exactly one `ACTIVE` row (grams = `100` = 50 × 2).
6. **Concurrent customer** — in another browser, open the same product: chips above the remaining sellable grams (450 − 100) are disabled; the hint shows «موجودی: ۳۵۰ گرم».
7. **Pay** — complete the payment. The reservation row becomes `CONSUMED`, the ledger gains `−100` with reason `فروش (پرداخت‌شده)` and balance after `350`, and the product meta drops to `350`.
8. **No double-deduct** — flip the order status between processing/completed again (or use `wp eval 'do_action("woocommerce_payment_complete", <order_id>);'`): nothing changes; order meta `_aromist_grams_consumed` is `yes`.
9. **Expiry** — start another checkout, abandon it, then run `wp cron event run aromist_sweep_expired_reservations` after 15 minutes: the hold becomes `EXPIRED` and the sellable grams are back. (If the order had actually been paid in the meantime, the sweeper consumes the hold instead — the balance never gives sold grams back.)
10. **Immutable snapshots** — now change the product's price per gram and stock. Re-open the paid order: its lines still show the original grams, price per gram, unit price and total.
11. **Restock, once** — set the order to cancelled. Stock does **not** change. Open the order → the AROMIST meta box → «تأیید بازگشت گرم‌ها به موجودی»: the ledger gains `+100` reason `بازگشت به موجودی (تأیید مدیر)` and the button is gone (`_aromist_grams_restocked` = `yes`). Calling the REST adjust or the button again for that order does nothing.
12. **REST** — as a shop manager:
    ```bash
    # stock
    curl -s -H "X-WP-Nonce: $(wp eval 'echo wp_create_nonce("wp_rest");')" \
         "https://example.com/wp-json/aromist/v1/stock?product_id=42" \
         --cookie "$(wp eval 'echo "wordpress_logged_in_" . COOKIEHASH;')"
    # adjust (reason is required and audited)
    curl -s -X POST .../wp-json/aromist/v1/stock/adjust -d '{"product_id":42,"delta_grams":50,"reason":"تحویل محموله جدید"}'
    ```
    An anonymous `GET /stock` returns `401` (`manage_woocommerce` required), and `POST /reservation` without a valid `X-WP-Nonce` returns `403`.
13. **Elementor (optional)** — with Elementor active, the «AROMIST» category offers انتخاب وزن عطر، قیمت هر گرم and راهنمای انتخاب عطر widgets, rendering exactly the same markup as the shortcodes.

---

## Non-goals / notes

- No product variations, no decimal grams, no client-trusted prices.
- Persian copy in the UI, English in the code comments.
- See `INSTALL.md` (installation + a Persian admin quick-start), `DEPENDENCIES.md` (requirements matrix) and `CHANGELOG.md` for the release history.
