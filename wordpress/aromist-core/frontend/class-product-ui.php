<?php
/**
 * AROMIST Core — frontend product UI.
 *
 * Renders the gram-based weight selector on simple products, the
 * price-per-gram line in the single-product summary, and the
 * «از … تومان / هر گرم» suffix in shop loops.
 *
 * Pricing rules of the weight model (all enforced server-side):
 *  - one fragrance = one simple product with a price per gram and a shared
 *    stock in grams;
 *  - price = price_per_gram × grams, recomputed server-side on every request;
 *  - weights heavier than the available grams are rendered disabled.
 *
 * The JS layer is progressive enhancement only: with JavaScript disabled
 * the server-rendered default weight still submits `aromist_grams`.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

namespace Aromist\Core\Frontend;

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/class-templates.php';

/**
 * Frontend product UI for the weight-based fragrance model.
 */
final class Product_UI {

	/**
	 * Singleton instance (init() is idempotent; the constructor is also
	 * safe to call directly from the plugin bootstrap).
	 *
	 * @var self|null
	 */
	private static $instance = null;

	/**
	 * Weight options used when the product API is unavailable.
	 *
	 * @var int[]
	 */
	const FALLBACK_WEIGHTS = array( 20, 30, 50, 100 );

	/**
	 * Boots the UI hooks (idempotent).
	 *
	 * @return self
	 */
	public static function init() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Constructor — wires the WooCommerce template hooks and the assets.
	 */
	public function __construct() {
		add_action( 'wp_enqueue_scripts', array( $this, 'register_assets' ) );
		add_action( 'woocommerce_before_add_to_cart_button', array( $this, 'render_weights' ), 15 );
		add_action( 'woocommerce_single_product_summary', array( $this, 'render_price_per_gram' ), 15 );
		add_filter( 'woocommerce_loop_add_to_cart_link', array( $this, 'filter_loop_add_to_cart_link' ), 10, 3 );
	}

	/* ---------------------------------------------------------------------
	 * Assets.
	 * ------------------------------------------------------------------- */

	/**
	 * Registers the plugin assets on every request and enqueues them on the
	 * pages that need them (product, shop, cart, checkout).
	 *
	 * @return void
	 */
	public function register_assets() {
		self::ensure_assets_registered();
		if ( self::should_enqueue() ) {
			self::enqueue_assets();
		}
	}

	/**
	 * Registers (once) the `aromist-core` style and script plus the
	 * localized AromistConfig object. Versioned with filemtime so every
	 * release busts caches without touching the constants.
	 *
	 * @return void
	 */
	public static function ensure_assets_registered() {
		$dir = self::plugin_dir_path();
		$url = self::plugin_dir_url();

		$css_rel = 'assets/css/aromist.css';
		$js_rel  = 'assets/js/aromist.js';

		if ( ! wp_style_is( 'aromist-core', 'registered' ) ) {
			$css_ver = file_exists( $dir . $css_rel ) ? (string) filemtime( $dir . $css_rel ) : self::version();
			wp_register_style( 'aromist-core', $url . $css_rel, array(), $css_ver );
		}

		if ( ! wp_script_is( 'aromist-core', 'registered' ) ) {
			$js_ver = file_exists( $dir . $js_rel ) ? (string) filemtime( $dir . $js_rel ) : self::version();
			wp_register_script( 'aromist-core', $url . $js_rel, array(), $js_ver, true );
			wp_localize_script( 'aromist-core', 'AromistConfig', self::script_config() );
		}
	}

	/**
	 * Enqueues the registered `aromist-core` style and script.
	 *
	 * Safe to call during shortcode/widget rendering: WordPress prints
	 * late-enqueued scripts in the footer.
	 *
	 * @return void
	 */
	public static function enqueue_assets() {
		self::ensure_assets_registered();
		wp_enqueue_style( 'aromist-core' );
		wp_enqueue_script( 'aromist-core' );
	}

	/**
	 * Whether the current request is a page where the assets are always needed.
	 *
	 * @return bool
	 */
	public static function should_enqueue() {
		if ( function_exists( 'is_woocommerce' ) && is_woocommerce() ) {
			return true;
		}
		if ( function_exists( 'is_product' ) && is_product() ) {
			return true;
		}
		if ( function_exists( 'is_cart' ) && is_cart() ) {
			return true;
		}
		if ( function_exists( 'is_checkout' ) && is_checkout() ) {
			return true;
		}
		return false;
	}

	/**
	 * The localized configuration object consumed by aromist.js.
	 *
	 * @return array<string, string>
	 */
	private static function script_config() {
		return array(
			'ajaxUrl'  => esc_url_raw( admin_url( 'admin-ajax.php' ) ),
			'restUrl'  => esc_url_raw( rest_url() ),
			'nonce'    => wp_create_nonce( 'wp_rest' ),
			'currency' => 'IRT',
			'locale'   => 'fa',
		);
	}

	/**
	 * Plugin version (falls back when the bootstrap constant is absent).
	 *
	 * @return string
	 */
	private static function version() {
		return defined( 'AROMIST_CORE_VERSION' ) ? (string) constant( 'AROMIST_CORE_VERSION' ) : '1.0.0';
	}

	/**
	 * Absolute trailingslashed plugin directory.
	 *
	 * @return string
	 */
	public static function plugin_dir_path() {
		if ( defined( 'AROMIST_CORE_DIR' ) ) {
			return (string) constant( 'AROMIST_CORE_DIR' );
		}
		// This file lives in `frontend/`, so the plugin root is one level up.
		return trailingslashit( dirname( __DIR__ ) );
	}

	/**
	 * Trailingslashed plugin URL.
	 *
	 * @return string
	 */
	public static function plugin_dir_url() {
		if ( defined( 'AROMIST_CORE_URL' ) ) {
			return (string) constant( 'AROMIST_CORE_URL' );
		}
		return plugin_dir_url( self::plugin_dir_path() . 'aromist-core.php' );
	}

	/* ---------------------------------------------------------------------
	 * Product API wrappers (Aromist\Core\Product) with safe fallbacks.
	 * ------------------------------------------------------------------- */

	/**
	 * Fully-qualified product API class name, or '' when not available.
	 *
	 * @return string
	 */
	private static function product_class() {
		return class_exists( 'Aromist\Core\Product' ) ? 'Aromist\Core\Product' : '';
	}

	/**
	 * Fixed weight options in grams (20/30/50/100 by default).
	 *
	 * @return int[]
	 */
	public static function weight_options() {
		$class = self::product_class();
		if ( $class && method_exists( $class, 'weight_options' ) ) {
			$options = (array) $class::weight_options();
			// The API may return a list of grams or a grams => label map.
			$options = array_is_list( $options )
				? array_map( 'absint', array_values( $options ) )
				: array_map( 'absint', array_keys( $options ) );
			$options = array_values( array_unique( array_filter( $options ) ) );
			if ( ! empty( $options ) ) {
				return $options;
			}
		}
		return self::FALLBACK_WEIGHTS;
	}

	/**
	 * Price per gram in Toman.
	 *
	 * @param int $product_id Product ID.
	 * @return float
	 */
	public static function price_per_gram( $product_id ) {
		$product_id = absint( $product_id );
		$class      = self::product_class();
		if ( $class && method_exists( $class, 'get_price_per_gram' ) ) {
			return (float) $class::get_price_per_gram( $product_id );
		}

		// Fallback: treat the regular Woo price as the per-gram price.
		if ( function_exists( 'wc_get_product' ) ) {
			$product = wc_get_product( $product_id );
			if ( $product && '' !== $product->get_regular_price() ) {
				return (float) $product->get_regular_price();
			}
		}
		return 0.0;
	}

	/**
	 * Total stock in grams (ignores active reservations).
	 *
	 * @param int $product_id Product ID.
	 * @return float
	 */
	public static function stock_grams( $product_id ) {
		$product_id = absint( $product_id );
		$class      = self::product_class();
		if ( $class && method_exists( $class, 'get_stock_grams' ) ) {
			return (float) $class::get_stock_grams( $product_id );
		}

		if ( function_exists( 'wc_get_product' ) ) {
			$product = wc_get_product( $product_id );
			if ( $product && $product->managing_stock() && null !== $product->get_stock_quantity() ) {
				return (float) $product->get_stock_quantity();
			}
		}
		return 0.0;
	}

	/**
	 * Grams available right now: stock minus active 15-minute reservations.
	 *
	 * @param int $product_id Product ID.
	 * @return float
	 */
	public static function available_grams( $product_id ) {
		$product_id = absint( $product_id );
		$class      = self::product_class();
		if ( $class && method_exists( $class, 'available_grams' ) ) {
			return (float) $class::available_grams( $product_id );
		}
		return self::stock_grams( $product_id );
	}

	/**
	 * Weight options that can be purchased right now.
	 *
	 * @param int   $product_id Product ID.
	 * @param array $weights    Optional. Weight list to filter; defaults to weight_options().
	 * @return int[]
	 */
	public static function available_weights( $product_id, $weights = null ) {
		$product_id = absint( $product_id );
		$weights    = null === $weights ? self::weight_options() : array_map( 'absint', (array) $weights );
		$weights    = array_values( array_filter( $weights ) );

		$class = self::product_class();
		if ( $class && method_exists( $class, 'available_weights' ) ) {
			$api = array_map( 'absint', (array) $class::available_weights( $product_id ) );
			return array_values( array_intersect( $weights, array_filter( $api ) ) );
		}

		$available = self::available_grams( $product_id );
		return array_values(
			array_filter(
				$weights,
				static function ( $grams ) use ( $available ) {
					return $grams <= $available;
				}
			)
		);
	}

	/**
	 * Total price for a given number of grams (server-side recomputation).
	 *
	 * @param int   $product_id Product ID.
	 * @param float $grams      Grams to price.
	 * @return float
	 */
	public static function price_for( $product_id, $grams ) {
		$product_id = absint( $product_id );
		$grams      = (float) $grams;
		$class      = self::product_class();
		if ( $class && method_exists( $class, 'price_for' ) ) {
			return (float) $class::price_for( $product_id, $grams );
		}
		return self::price_per_gram( $product_id ) * $grams;
	}

	/**
	 * Resolves a product ID from the argument, the global product or the current post.
	 *
	 * @param int $product_id Product ID (0 = current product).
	 * @return int
	 */
	private static function resolve_product_id( $product_id ) {
		$product_id = absint( $product_id );
		if ( $product_id ) {
			return $product_id;
		}

		global $product;
		if ( $product && is_callable( array( $product, 'get_id' ) ) ) {
			return absint( $product->get_id() );
		}

		$post_id = get_the_ID();
		if ( $post_id && 'product' === get_post_type( $post_id ) ) {
			return absint( $post_id );
		}
		return 0;
	}

	/* ---------------------------------------------------------------------
	 * Persian number formatting helpers.
	 * ------------------------------------------------------------------- */

	/**
	 * Converts Western digits (0-9) to Persian digits (۰-۹).
	 *
	 * @param string|int|float $value Value to convert.
	 * @return string
	 */
	public static function fa_digits( $value ) {
		$western = array( '0', '1', '2', '3', '4', '5', '6', '7', '8', '9' );
		$persian = array( '۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹' );
		return str_replace( $western, $persian, (string) $value );
	}

	/**
	 * Formats a number with Persian digits and the Arabic thousands separator «٬».
	 *
	 * @param string|int|float $number   Number to format.
	 * @param int|null        $decimals  Decimal places; null = auto (0 for integers).
	 * @return string
	 */
	public static function fa_number( $number, $decimals = null ) {
		$number = (float) $number;
		if ( null === $decimals ) {
			$decimals = ( abs( $number - round( $number ) ) < 0.0001 ) ? 0 : 2;
		}
		return self::fa_digits( number_format( $number, (int) $decimals, '.', '٬' ) );
	}

	/**
	 * Formats an amount as a Persian price with «تومان», e.g. «۱٬۲۰۰ تومان».
	 *
	 * @param string|int|float $amount Amount in Toman.
	 * @return string
	 */
	public static function fa_price( $amount ) {
		return self::fa_number( $amount ) . ' ' . __( 'تومان', 'aromist-core' );
	}

	/* ---------------------------------------------------------------------
	 * Markup builders (shared by hooks, shortcodes and Elementor widgets).
	 * ------------------------------------------------------------------- */

	/**
	 * Builds the weight selector markup.
	 *
	 * @param int $product_id Product ID (0 = current product).
	 * @return string '' when the product is not a valid gram-based product.
	 */
	public static function weights_html( $product_id = 0 ) {
		$product_id = self::resolve_product_id( $product_id );
		if ( ! $product_id ) {
			return '';
		}

		$price_per_gram = self::price_per_gram( $product_id );
		if ( $price_per_gram <= 0 ) {
			return '';
		}

		$weights           = self::weight_options();
		$stock_grams       = self::stock_grams( $product_id );
		$available_grams   = self::available_grams( $product_id );
		$available_weights = self::available_weights( $product_id, $weights );

		// The hidden input's default is the first available weight so the
		// add-to-cart form works with JavaScript disabled. When nothing is
		// available, fall back to the first option; the server rejects the
		// add-to-cart attempt anyway.
		$selected = 0;
		foreach ( $weights as $grams ) {
			if ( (int) $grams <= $available_grams ) {
				$selected = (int) $grams;
				break;
			}
		}
		if ( ! $selected ) {
			$selected = (int) reset( $weights );
		}

		$args = array(
			'product_id'        => $product_id,
			'weights'           => $weights,
			'price_per_gram'    => $price_per_gram,
			'stock_grams'       => $stock_grams,
			'available_grams'   => $available_grams,
			'available_weights' => $available_weights,
			'selected_grams'    => $selected,
			'instance'          => sanitize_html_class( 'aromist-weights-' . $product_id . '-' . wp_unique_id() ),
		);

		ob_start();
		aromist_get_template( 'single-product/aromist-weights.php', $args );
		return (string) ob_get_clean();
	}

	/**
	 * Builds the price-per-gram line.
	 *
	 * @param int $product_id Product ID (0 = current product).
	 * @return string
	 */
	public static function price_per_gram_html( $product_id = 0 ) {
		$product_id = self::resolve_product_id( $product_id );
		if ( ! $product_id ) {
			return '';
		}

		$per_gram = self::price_per_gram( $product_id );
		if ( $per_gram <= 0 ) {
			return '';
		}

		return '<p class="aromist-price-per-gram">' .
			sprintf(
				/* translators: %s: formatted per-gram price. */
				esc_html__( 'قیمت هر گرم: %s', 'aromist-core' ),
				'<strong>' . esc_html( self::fa_price( $per_gram ) ) . '</strong>'
			) .
			'</p>';
	}

	/* ---------------------------------------------------------------------
	 * Hook callbacks.
	 * ------------------------------------------------------------------- */

	/**
	 * Renders the weight selector before the add-to-cart button.
	 *
	 * @return void
	 */
	public function render_weights() {
		$html = self::weights_html( 0 );
		if ( '' === $html ) {
			return;
		}
		self::enqueue_assets();
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- assembled from a fully escaped template (esc_html/esc_attr on every dynamic value).
		echo $html;
	}

	/**
	 * Renders the price-per-gram line in the single-product summary.
	 *
	 * @return void
	 */
	public function render_price_per_gram() {
		$html = self::price_per_gram_html( 0 );
		if ( '' === $html ) {
			return;
		}
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- every dynamic value is escaped in price_per_gram_html().
		echo $html;
	}

	/**
	 * Appends the per-gram price to the shop-loop add-to-cart link without
	 * showing a misleading total.
	 *
	 * @param string           $html    Loop add-to-cart link HTML.
	 * @param \WC_Product|null $product Product object.
	 * @param array            $args    Link args.
	 * @return string
	 */
	public function filter_loop_add_to_cart_link( $html, $product, $args = array() ) {
		if ( ! is_object( $product ) || ! is_callable( array( $product, 'get_id' ) ) ) {
			return $html;
		}

		$per_gram = self::price_per_gram( $product->get_id() );
		if ( $per_gram <= 0 ) {
			return $html;
		}

		$suffix = '<span class="aromist-loop-price">' .
			sprintf(
				/* translators: %s: formatted per-gram price. */
				esc_html__( 'از %s / هر گرم', 'aromist-core' ),
				esc_html( self::fa_price( $per_gram ) )
			) .
			'</span>';

		return $html . $suffix;
	}
}

Product_UI::init();
