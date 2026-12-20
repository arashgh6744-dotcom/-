<?php
/**
 * AROMIST Core — plugin bootstrap.
 *
 * Boots every module once WooCommerce is available, keeps the cron sweeper
 * scheduled, applies schema upgrades between releases and shows an admin
 * notice (never a fatal) when WooCommerce is inactive.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Boots the AROMIST Core plugin.
 */
final class AROMIST_Plugin {

	/**
	 * Cron hook that sweeps expired reservations. Also cleared in
	 * uninstall.php and on deactivation.
	 */
	const CRON_HOOK = 'aromist_sweep_expired_reservations';

	/**
	 * Option key holding the installed schema version.
	 */
	const DB_VERSION_OPTION = 'aromist_core_db_version';

	/**
	 * Current schema version. Bump when includes/class-inventory.php
	 * table definitions change.
	 */
	const DB_VERSION = '1.0.0';

	/**
	 * Boots the plugin on plugins_loaded (after WooCommerce is loaded).
	 *
	 * @return void
	 */
	public static function boot() {
		load_plugin_textdomain( 'aromist-core', false, dirname( AROMIST_CORE_BASENAME ) . '/languages' );

		// The custom cron interval must exist before anything schedules it.
		add_filter( 'cron_schedules', array( __CLASS__, 'filter_cron_schedules' ) );
		self::ensure_cron();

		if ( ! self::woocommerce_is_active() ) {
			add_action( 'admin_notices', array( __CLASS__, 'render_woocommerce_missing_notice' ) );
			return;
		}

		self::maybe_upgrade();

		// Frontend layer (weight selector, shortcodes, assets). The files
		// self-register their hooks on include; the autoloader loads them.
		class_exists( 'Aromist\Core\Frontend\Product_UI' );
		class_exists( 'Aromist\Core\Frontend\Shortcodes' );

		// Core modules.
		AROMIST_Cart::init();
		AROMIST_Checkout::init();
		AROMIST_Orders::init();
		AROMIST_Admin_Product_Meta::init();
		AROMIST_Admin::init();
		AROMIST_REST::init();
		AROMIST_Gift::init();
		AROMIST_Guide::init();

		// Elementor integration (stays inert when Elementor is absent).
		require_once AROMIST_CORE_DIR . 'elementor/class-elementor.php';
	}

	/**
	 * Whether WooCommerce is active.
	 *
	 * @return bool
	 */
	public static function woocommerce_is_active() {
		return class_exists( 'WooCommerce' );
	}

	/**
	 * Registers the five-minute cron interval used by the sweeper.
	 *
	 * @param array $schedules Cron schedules.
	 * @return array
	 */
	public static function filter_cron_schedules( $schedules ) {
		$interval = (int) apply_filters( 'aromist_sweep_interval', 5 * MINUTE_IN_SECONDS );

		$schedules['aromist_five_minutes'] = array(
			'interval' => max( 60, $interval ),
			'display'  => __( 'هر ۵ دقیقه (AROMIST)', 'aromist-core' ),
		);

		return $schedules;
	}

	/**
	 * Keeps the reservation sweeper scheduled (idempotent).
	 *
	 * @return void
	 */
	public static function ensure_cron() {
		if ( ! wp_next_scheduled( self::CRON_HOOK ) ) {
			wp_schedule_event( time() + MINUTE_IN_SECONDS, 'aromist_five_minutes', self::CRON_HOOK );
		}
	}

	/**
	 * Activation: create the ledger + reservations tables and schedule the
	 * sweeper. Runs even when WooCommerce is inactive — no WooCommerce API
	 * is needed to install the schema.
	 *
	 * @return void
	 */
	public static function activate() {
		AROMIST_Inventory::create_tables();
		update_option( self::DB_VERSION_OPTION, self::DB_VERSION, false );
		self::ensure_cron();
	}

	/**
	 * Deactivation: unschedule the sweeper only. Tables, ledger rows and
	 * order data are kept (see uninstall.php for the removal policy).
	 *
	 * @return void
	 */
	public static function deactivate() {
		wp_clear_scheduled_hook( self::CRON_HOOK );
	}

	/**
	 * Applies schema upgrades when the bundled version is newer than the
	 * installed one.
	 *
	 * @return void
	 */
	public static function maybe_upgrade() {
		$installed = (string) get_option( self::DB_VERSION_OPTION, '' );
		if ( self::DB_VERSION === $installed ) {
			return;
		}

		AROMIST_Inventory::create_tables();
		update_option( self::DB_VERSION_OPTION, self::DB_VERSION, false );
		self::ensure_cron();
	}

	/**
	 * Admin notice shown when WooCommerce is inactive. Never fatal.
	 *
	 * @return void
	 */
	public static function render_woocommerce_missing_notice() {
		if ( ! current_user_can( 'activate_plugins' ) ) {
			return;
		}

		printf(
			'<div class="notice notice-error"><p>%1$s <a href="%2$s">%3$s</a></p></div>',
			esc_html__( 'افزونه «AROMIST Core» برای کار به ووکامرس نیاز دارد و تا زمان فعال‌شدن ووکامرس غیرفعال می‌ماند. هیچ داده‌ای تغییر نمی‌کند.', 'aromist-core' ),
			esc_url( admin_url( 'plugins.php' ) ),
			esc_html__( 'برو به افزونه‌ها', 'aromist-core' )
		);
	}
}
