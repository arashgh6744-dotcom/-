<?php
/**
 * AROMIST Core — shortcodes.
 *
 * Shortcodes:
 *   [aromist_weights id=""]         — the gram weight selector.
 *   [aromist_price_per_gram id=""]  — the price-per-gram line.
 *   [aromist_guide_cta]             — premium fragrance-guide CTA section.
 *
 * The Elementor widgets render through the same builders, so the logic
 * stays in one place and the markup/classes stay identical.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

namespace Aromist\Core\Frontend;

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/class-product-ui.php';
require_once __DIR__ . '/class-templates.php';

/**
 * Shortcode registry and shared markup builders.
 */
final class Shortcodes {

	/**
	 * Whether the shortcodes have already been registered.
	 *
	 * @var bool
	 */
	private static $registered = false;

	/**
	 * Registers the shortcodes (idempotent).
	 *
	 * @return void
	 */
	public static function init() {
		if ( self::$registered ) {
			return;
		}
		self::$registered = true;

		add_shortcode( 'aromist_weights', array( __CLASS__, 'render_weights' ) );
		add_shortcode( 'aromist_price_per_gram', array( __CLASS__, 'render_price_per_gram' ) );
		add_shortcode( 'aromist_guide_cta', array( __CLASS__, 'render_guide_cta' ) );
	}

	/* ---------------------------------------------------------------------
	 * Shortcode callbacks.
	 * ------------------------------------------------------------------- */

	/**
	 * [aromist_weights id=""]
	 *
	 * @param array|string $atts Shortcode attributes.
	 * @return string
	 */
	public static function render_weights( $atts = array() ) {
		$atts = shortcode_atts(
			array(
				'id' => '',
			),
			$atts,
			'aromist_weights'
		);

		$html = Product_UI::weights_html( absint( $atts['id'] ) );
		if ( '' === $html ) {
			return '';
		}

		Product_UI::enqueue_assets();
		return $html;
	}

	/**
	 * [aromist_price_per_gram id=""]
	 *
	 * @param array|string $atts Shortcode attributes.
	 * @return string
	 */
	public static function render_price_per_gram( $atts = array() ) {
		$atts = shortcode_atts(
			array(
				'id' => '',
			),
			$atts,
			'aromist_price_per_gram'
		);

		$html = Product_UI::price_per_gram_html( absint( $atts['id'] ) );
		if ( '' === $html ) {
			return '';
		}

		Product_UI::enqueue_assets();
		return $html;
	}

	/**
	 * [aromist_guide_cta]
	 *
	 * Attributes (all optional, Persian defaults come from the plugin):
	 *   eyebrow, headline, description, steps (one per line), button_label, button_url.
	 *
	 * @param array|string $atts Shortcode attributes.
	 * @return string
	 */
	public static function render_guide_cta( $atts = array() ) {
		$atts = shortcode_atts(
			array(
				'eyebrow'      => '',
				'headline'     => '',
				'description'  => '',
				'steps'        => '',
				'button_label' => '',
				'button_url'   => '',
			),
			$atts,
			'aromist_guide_cta'
		);

		Product_UI::enqueue_assets();
		return self::guide_cta_html( $atts );
	}

	/* ---------------------------------------------------------------------
	 * Shared markup builders.
	 * ------------------------------------------------------------------- */

	/**
	 * Builds the fragrance-guide CTA section.
	 *
	 * The CTA target defaults to /fragrance-guide/ and is filterable with
	 * the `aromist_guide_url` filter; the three step bullets are filterable
	 * with `aromist_guide_steps`.
	 *
	 * @param array $args {
	 *     Optional. Any empty value falls back to the plugin default.
	 *
	 *     @type string $eyebrow      Small eyebrow line above the headline.
	 *     @type string $headline     Section headline.
	 *     @type string $description  Two-line explanation.
	 *     @type array  $steps        Three step bullets. A newline-separated
	 *                                string is accepted and split.
	 *     @type string $button_label CTA button label.
	 *     @type string $button_url   CTA target. Defaults to the filtered guide URL.
	 * }
	 * @return string
	 */
	public static function guide_cta_html( $args = array() ) {
		$default_steps = apply_filters(
			'aromist_guide_steps',
			array(
				__( 'بودجه و وزن موردنظر خود را مشخص کنید؛ قیمت هر عطر بر اساس گرم محاسبه می‌شود.', 'aromist-core' ),
				__( 'با چند پرسش کوتاه، خانواده رایحه متناسب با سلیقه و فصل شما انتخاب می‌شود.', 'aromist-core' ),
				__( 'سفارش را نهایی کنید؛ عطر شما تازه توزین، بسته‌بندی و ارسال می‌شود.', 'aromist-core' ),
			)
		);

		$defaults = array(
			'eyebrow'      => __( 'راهنمای خرید', 'aromist-core' ),
			'headline'     => __( 'راهنمای انتخاب عطر', 'aromist-core' ),
			'description'  => __( 'انتخاب عطر مناسب نباید به حدس سپرده شود. در راهنمای انتخاب عطر بر اساس سلیقه، فصل و بودجه شما، وزن و رایحه مناسب را در چند دقیقه پیدا می‌کنید و عطر شما به‌صورت تازه توزین و ارسال می‌شود.', 'aromist-core' ),
			'steps'        => $default_steps,
			'button_label' => __( 'شروع راهنمای انتخاب عطر', 'aromist-core' ),
			'button_url'   => '',
		);

		$args = wp_parse_args( (array) $args, $defaults );

		if ( empty( $args['button_url'] ) ) {
			$path = apply_filters( 'aromist_guide_url', '/fragrance-guide/' );
			$args['button_url'] = ( is_string( $path ) && preg_match( '#^https?://#i', $path ) )
				? $path
				: home_url( (string) $path );
		}

		// Accept a newline-separated list of steps.
		if ( is_string( $args['steps'] ) ) {
			$lines = preg_split( '/\R/u', trim( (string) $args['steps'] ) );
			$lines = is_array( $lines ) ? $lines : array();
			$args['steps'] = array_values( array_filter( array_map( 'trim', $lines ) ) );
		} else {
			$args['steps'] = array_values( array_filter( array_map( 'strval', (array) $args['steps'] ) ) );
		}
		if ( empty( $args['steps'] ) ) {
			$args['steps'] = $default_steps;
		}

		ob_start();
		aromist_get_template( 'sections/guide-cta.php', $args );
		return (string) ob_get_clean();
	}
}

Shortcodes::init();
