# AROMIST Core — Installation Guide

AROMIST Core turns a WooCommerce store into a **premium Persian (RTL) fragrance shop that sells perfume by weight**: one fragrance = one simple product with a **price per gram** and one **shared stock in grams**. Customers pick a fixed weight (20/30/50/100 g), the total is recomputed server-side, and checkout holds the grams for **15 minutes**.

---

## 1. Requirements

| Component  | Version | Required |
| ---------- | ------- | -------- |
| PHP        | 8.0+    | ✅       |
| WordPress  | 6.4+    | ✅       |
| WooCommerce | 8.0+   | ✅ (HPOS compatible) |
| MySQL / MariaDB | 5.7+ / 10.3+ | ✅ |
| Elementor (free or Pro) | 3.5+ | optional — enables the AROMIST widgets |

See `DEPENDENCIES.md` for the full matrix. No Composer libraries, no CDN assets.

## 2. Installation

### A. WordPress admin (recommended)

1. Zip the `aromist-core` folder as `aromist-core.zip` (the ZIP must contain the `aromist-core` folder with `aromist-core.php` at its top level).
2. In wp-admin go to **پلاگین‌ها → افزودن → بارگذاری پلاگین** (Plugins → Add New → Upload Plugin).
3. Upload `aromist-core.zip` and click **Install Now**.
4. Click **Activate**. If WooCommerce is not active, AROMIST Core shows an admin notice and stays dormant — activate WooCommerce first.

### B. FTP / SFTP

1. Upload the `aromist-core` folder to `wp-content/plugins/`.
2. Activate **AROMIST Core** from **Plugins → Installed Plugins**.

### C. WP-CLI

```bash
wp plugin install ./aromist-core.zip --activate
wp plugin activate woocommerce
wp plugin list --status=active
```

## 3. First-time setup

1. **Permalinks.** AROMIST uses a REST endpoint (`/wp-json/aromist/v1/reservation`) and the `/fragrance-guide/` page. In **Settings → Permalinks** choose anything but “Plain” and save once:
   ```bash
   wp option get permalink_structure
   wp rewrite flush --hard
   ```
2. **Fragrance-guide page.** Create a page at the slug `fragrance-guide` (or hook the `aromist_guide_url` filter to point the CTA elsewhere). Add the CTA section anywhere with the `[aromist_guide_cta]` shortcode or the Elementor widget.
3. **Currency.** AROMIST formats every price itself (Persian digits, thousands separator, «تومان», `IRT`). Keep the WooCommerce currency set to Iranian Toman; the plugin never trusts client-side prices — totals are always recomputed server-side.

## 4. Product setup (the gram-based model)

For each fragrance:

1. **Products → Add new.** Product type must be **Simple (ساده)** — one fragrance = one simple product. Do **not** use variable products or product weight attributes.
2. Fill in the AROMIST fields provided by the plugin on the product edit screen (side meta box **«AROMIST — فروش بر اساس گرم»**):
   - **قیمت هر گرم** — price per gram in Toman (e.g. `1200` → the 20 g chip totals `24٬000 تومان`). Saving it also mirrors the per-gram price into the WooCommerce regular price, so loops show «از … تومان / هر گرم».
   - **موجودی (گرم)** — the shared stock in grams (e.g. `450`). Every change to it is written to the gram audit ledger (reason: ویرایش محصول).
   - The box also shows **رزرو فعال** (grams held by active 15-minute checkout holds), **قابل فروش** (stock − reservations) and the fixed weight list.
3. The fixed weight options (20/30/50/100 g) are managed by the plugin; the storefront selector:
   - shows «وزن مورد نظر (گرم)» with chips `۲۰ گرم / ۳۰ گرم / ۵۰ گرم / ۱۰۰ گرم`;
   - strikes out and disables any chip heavier than the currently available grams (stock minus active reservations), with a tooltip «موجودی کافی برای این وزن وجود ندارد»;
   - prints the total for the selected weight and the hint «قیمت هر گرم: … تومان · موجودی: … گرم»;
   - submits the chosen weight in the hidden `aromist_grams` field of the add-to-cart form.
4. Shop/loop cards automatically show «از … تومان / هر گرم» — never a misleading total.

> **JS is optional.** With JavaScript disabled, the server-rendered default weight (the first available weight) is still submitted with the form. The JS layer only chips in for live total updates and the countdown.

## 5. Checkout page

The WordPress checkout page **must contain the WooCommerce checkout block or the `[woocommerce_checkout]` shortcode** — the reservation logic and the countdown pill hook into the WooCommerce checkout flow.

- When a customer reaches checkout, the ordered grams are **reserved for 15 minutes**.
- A countdown pill (`.aromist-countdown`, Persian `mm:ss`) shows the remaining hold time and, at zero, reads «زمان رزرو به پایان رسید؛ برای ادامه صفحه را بازخوانی کنید.».
- **Refreshing checkout does not create duplicate reservations:** the frontend POSTs once to `/wp-json/aromist/v1/reservation` per page load and the endpoint is idempotent.

## 6. Admin screens (inventory, ledger, restock)

**WooCommerce → AROMIST موجودی** (`manage_woocommerce` required):

- one row per gram-based fragrance: قیمت هر گرم، موجودی (گرم)، رزرو فعال (گرم)، قابل فروش (گرم);
- an **adjust form per product** — set an absolute balance (موجودی جدید) **or** a signed change (یا تغییر ±), with a **required reason** (دلیل، الزامی) and an optional note. Every adjustment is appended to the ledger;
- the **دفتر ثبت جابه‌جایی گرم‌ها** — the paginated, append-only audit ledger: time, product, signed change, balance after, reason, order/reservation ids, approving admin and note.

**Order screens** (HPOS and classic): the side meta box **«AROMIST — گرم‌های سفارش»** lists the grams per line and — only for cancelled/refunded/failed orders whose grams were deducted — shows the button **«تأیید بازگشت گرم‌ها به موجودی»**. Cancelling/refunding never restocks automatically; the approval runs **once per order** (afterwards the box says بازگشت موجودی قبلاً یک بار انجام شده است) and the movement is recorded in the ledger with the approving admin.

### REST API (`aromist/v1`)

| Route | Method | Permission |
| ----- | ------ | ---------- |
| `/wp-json/aromist/v1/stock` (`?product_id=` optional) | GET | `manage_woocommerce` |
| `/wp-json/aromist/v1/stock/adjust` — `product_id`, `reason` (required), `set_grams` **or** `delta_grams`, optional `note` | POST | `manage_woocommerce` |
| `/wp-json/aromist/v1/reservation` — idempotent checkout-hold sync used by `aromist.js` | POST | valid `X-WP-Nonce` |

The activation creates two custom tables: `{prefix}aromist_reservations` and `{prefix}aromist_ledger` (via `dbDelta`). Uninstalling removes only options and cron events — the tables, ledger rows and order data stay.

## 7. Cron note (important)

Reservation expiry (releasing grams back to stock after 15 minutes) runs through **WP-Cron**. On low-traffic stores WP-Cron only fires on page visits, so an abandoned checkout may hold grams for longer than 15 minutes.

- Recommended: a real cron hit every 5 minutes.
  ```bash
  # crontab -e (after defining DISABLE_WP_CRON in wp-config.php)
  */5 * * * * curl -s https://example.com/wp-cron.php > /dev/null
  # or, with WP-CLI:
  */5 * * * * cd /var/www/example.com/htdocs && wp cron event run --due-now > /dev/null
  ```
- Verify the AROMIST cron events are scheduled:
  ```bash
  wp cron event list --fields=hook,next_run_relative | grep -i aromist
  ```

## 8. Useful WP-CLI commands

```bash
wp plugin install ./aromist-core.zip --activate   # install + activate
wp plugin activate woocommerce                    # dependency
wp option get permalink_structure                 # permalink sanity check
wp rewrite flush --hard                           # after changing slugs
wp cron event list --fields=hook,next_run_relative | grep -i aromist
wp eval 'var_dump( class_exists( "Aromist\\Core\\Product" ) );'   # API loaded?
# REST endpoint sanity check (expect 401/400 for a bare POST, not 404):
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://example.com/wp-json/aromist/v1/reservation
```

## 9. Elementor (optional)

With Elementor active, an **«AROMIST»** widget category appears with three widgets:

| Widget | Persian title | Same markup as |
| ------ | ------------- | -------------- |
| `aromist-weights` | انتخاب وزن عطر (AROMIST) | `[aromist_weights]` |
| `aromist-guide-cta` | راهنمای انتخاب عطر (AROMIST) | `[aromist_guide_cta]` |
| `aromist-price-per-gram` | قیمت هر گرم (AROMIST) | `[aromist_price_per_gram]` |

Elementor Pro is **not** required — the widgets work with the free version.

## 10. Shortcodes

| Shortcode | Purpose |
| --------- | ------- |
| `[aromist_weights id="123"]` | Weight selector for product `123` (omit `id` inside the loop / on a product page). |
| `[aromist_price_per_gram id="123"]` | «قیمت هر گرم: … تومان» line. |
| `[aromist_guide_cta]` | Premium fragrance-guide CTA section. Optional attrs: `eyebrow`, `headline`, `description`, `steps` (one per line), `button_label`, `button_url`. |

Filters: `aromist_guide_url` (CTA target, default `/fragrance-guide/`), `aromist_guide_steps` (the three bullets).

## 11. Template overrides

Copy a plugin template into your theme keeping the `aromist/` prefix — the theme copy always wins:

```
yourtheme/aromist/single-product/aromist-weights.php
yourtheme/aromist/sections/guide-cta.php
```

## 12. Troubleshooting

| Symptom | Likely cause / fix |
| ------- | ------------------ |
| Weight selector missing on a product page | Product must be **simple** with a price-per-gram > 0. Also, block-based single-product templates (Woo product blocks) may not fire the classic `woocommerce_before_add_to_cart_button` hook — use the Elementor widget or the classic template. |
| All chips disabled | Available grams (stock − active reservations) are below 20 g. Add stock through the **approved restock** flow; abandoned reservations release after 15 minutes via cron (see §7). |
| Countdown not ticking / totals not live | The `aromist-core` script is enqueued on product/shop/cart/checkout pages. A page-cache or JS-error in the theme console will break it — check the browser console and exclude `/wp-json/aromist/` from page caches. |
| Checkout refresh seems to duplicate reservations | It does not — the refresh guard POSTs once per page load and the endpoint is idempotent. If a security plugin blocks the REST nonce, whitelist the `X-WP-Nonce` header. |
| Persian digits look wrong | The plugin inherits theme fonts on purpose; ship a Persian font stack in your theme (do not add a CDN font). |
| Elementor widgets missing | Elementor is not active, or is older than 3.5 (needs the `elementor/widgets/register` API). |
| «AROMIST موجودی» menu missing | WooCommerce is inactive (the plugin stays dormant with an admin notice) or your account lacks `manage_woocommerce`. |
| Adjust form rejects a change | The **reason field is required** on every stock movement; provide a value (or use the REST `reason` parameter). |
| Restock button missing on an order | It appears only for **cancelled / refunded / failed** orders whose grams were deducted and not restocked yet — cancelling alone never restocks, by design. |
| Abandoned checkout still blocks grams | The sweeper is a WP-Cron event; run a real cron every 5 minutes (§7) or `wp cron event run aromist_sweep_expired_reservations`. |

---

## بخش فارسی — راهنمای سریع مدیر فروشگاه

۱. افزونه‌ها → افزودن → بارگذاری پلاگین → فایل `aromist-core.zip` را بارگذاری و فعال کنید. ووکامرس باید فعال باشد.

۲. برای هر عطر یک محصول **ساده** بسازید و در فیلدهای اختصاصی افزونه، **قیمت هر گرم** (تومان) و **موجودی به گرم** را وارد کنید. وزن‌های ثابت ۲۰، ۳۰، ۵۰ و ۱۰۰ گرم به‌صورت خودکار نمایش داده می‌شوند.

۳. قیمت نهایی همیشه سمت سرور از «قیمت هر گرم × تعداد گرم» محاسبه می‌شود؛ وزن‌های سنگین‌تر از موجودی فعال به‌صورت خط‌خورده و غیرفعال نمایش داده می‌شوند.

۴. صفحه «پرداخت» باید بلوک پرداخت ووکامرس یا کد کوتاه `[woocommerce_checkout]` را داشته باشد. با ورود مشتری به صفحه پرداخت، گرم‌های سفارش به مدت **۱۵ دقیقه** رزرو می‌شوند و شمارش معکوس نمایش داده می‌شود. بازخوانی صفحه پرداخت رزرو تکراری ایجاد نمی‌کند.

۵. برای آزادشدن خودکار رزروها حتماً cron وردپرس را با یک زمان‌بند واقعی (هر ۵ دقیقه) اجرا کنید؛ بخش ۷ همین سند را ببینید.

۶. صفحه‌ای با نامک `fragrance-guide` بسازید و بخش دعوت «راهنمای انتخاب عطر» را با کد کوتاه `[aromist_guide_cta]` یا ویجت المنتور در صفحه نخست قرار دهید.

۷. برای سفارشی‌سازی ظاهر، قالب‌های افزونه را با مسیر `yourtheme/aromist/…` در قالب سایت کپی کنید تا به‌روزرسانی افزونه تغییری در آن‌ها ایجاد نکند.

۸. فهرست موجودی و دفتر ثبت گرم‌ها در **ووکامرس → AROMIST موجودی** است؛ هر تغییر موجودی باید **دلیل** داشته باشد و در دفتر ثبت ثبت می‌شود.

۹. لغو یا مرجوع کردن سفارش موجودی را برنمی‌گرداند؛ در صفحه سفارش، با دکمه «تأیید بازگشت گرم‌ها به موجودی» (فقط یک بار برای هر سفارش) انجام می‌شود.
