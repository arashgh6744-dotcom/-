<?php
/**
 * AROMIST Core — main plugin file.
 *
 * Premium Persian (RTL) fragrance store engine for WooCommerce: sells
 * perfume by weight. One fragrance = one simple product with a single
 * price per gram and one shared stock balance in grams; customers pick a
 * fixed weight (20 / 30 / 50 / 100 g), the line price is always recomputed
 * server-side, checkout holds the grams for 15 minutes, paid orders consume
 * the hold exactly once, restocks need an explicit admin approval, and every
 * gram movement is appended to an audit ledger.
 *
 * @package Aromist\Core
 *
 * Plugin Name:          AROMIST Core
 * Plugin URI:           https://aromist.ir/
 * Description:          فروش عطر بر اساس گرم برای ووکامرس — قیمت هر گرم، موجودی مشترک به گرم، رزرو ۱۵ دقیقه‌ای در تسویه‌حساب و دفتر ثبت جابه‌جایی گرم‌ها.
 * Version:              1.0.0
 * Requires at least:    6.4
 * Requires PHP:         8.0
 * Requires Plugins:     woocommerce
 * WC requires at least: 8.0
 * WC tested up to:      9.9
 * Author:               AROMIST
 * License:              GPL-2.0-or-later
 * License URI:          https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:          aromist-core
 * Domain Path:          /languages
 */

defined( 'ABSPATH' ) || exit;

/*
 * Plugin constants (prefix AROMIST_CORE_). The frontend classes fall back to
 * sensible values when these are somehow not defined, but the bootstrap
 * always defines them before anything else runs.
 */
define( 'AROMIST_CORE_VERSION', '1.0.0' );
define( 'AROMIST_CORE_FILE', __FILE__ );
define( 'AROMIST_CORE_DIR', plugin_dir_path( __FILE__ ) );
define( 'AROMIST_CORE_URL', plugin_dir_url( __FILE__ ) );
define( 'AROMIST_CORE_BASENAME', plugin_basename( __FILE__ ) );

/*
 * Autoloader for the `includes/` and `frontend/` classes.
 *
 * Two naming conventions resolve to the same files:
 *   AROMIST_Product                     → includes/class-product.php   (WordPress-style class prefix)
 *   Aromist\Core\Product                → includes/class-product.php   (namespaced alias of the class above)
 *   Aromist\Core\Frontend\Product_UI     → frontend/class-product-ui.php
 *
 * The namespaced `Aromist\Core\Product` alias is created inside
 * includes/class-product.php, so the shipped frontend classes keep working
 * whether the autoloader was asked for the prefixed or the namespaced name.
 *
 * @param string $class_name Class name being autoloaded.
 * @return void
 */
function aromist_core_autoload( $class_name ) {
	$class_name = (string) $class_name;

	if ( 0 === strpos( $class_name, 'Aromist\\Core\\Frontend\\' ) ) {
		$short = strtolower( substr( $class_name, strlen( 'Aromist\\Core\\Frontend\\' ) ) );
		$dir   = 'frontend';
	} elseif ( 0 === strpos( $class_name, 'Aromist\\Core\\' ) ) {
		$short = strtolower( substr( $class_name, strlen( 'Aromist\\Core\\' ) ) );
		$dir   = 'includes';
	} elseif ( 0 === strpos( $class_name, 'AROMIST_' ) ) {
		$short = strtolower( substr( $class_name, strlen( 'AROMIST_' ) ) );
		$dir   = 'includes';
	} else {
		return;
	}

	$file = 'class-' . str_replace( '_', '-', $short ) . '.php';
	$path = AROMIST_CORE_DIR . $dir . '/' . $file;

	if ( is_file( $path ) ) {
		require_once $path;
	}
}
spl_autoload_register( 'aromist_core_autoload' );

/*
 * HPOS (custom order tables) compatibility declaration. Runs before
 * WooCommerce initializes, so it must live in the main file — it is a no-op
 * when WooCommerce is not active because the hook simply never fires.
 */
add_action(
	'before_woocommerce_init',
	static function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', AROMIST_CORE_FILE, true );
		}
	}
);

register_activation_hook( AROMIST_CORE_FILE, array( 'AROMIST_Plugin', 'activate' ) );
register_deactivation_hook( AROMIST_CORE_FILE, array( 'AROMIST_Plugin', 'deactivate' ) );

// The WP-Cron sweeper is registered even without WooCommerce: releasing
// expired reservations never touches order data.
add_action( AROMIST_Plugin::CRON_HOOK, array( 'AROMIST_Inventory', 'sweep_expired_reservations' ) );

add_action( 'plugins_loaded', array( 'AROMIST_Plugin', 'boot' ), 20 );
