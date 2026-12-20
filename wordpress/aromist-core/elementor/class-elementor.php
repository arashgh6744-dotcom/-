<?php
/**
 * AROMIST Core — Elementor integration.
 *
 * Registers the «AROMIST» widget category and the AROMIST widgets when
 * Elementor (free or Pro) is active. Everything is guarded with
 * did_action('elementor/loaded') so the plugin stays inert without it.
 *
 * The widgets only add Elementor editor controls; their render() methods
 * delegate to the same builders the shortcodes use, so the logic stays in
 * the plugin and the markup/classes stay identical everywhere.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

namespace Aromist\Core\Elementor;

defined( 'ABSPATH' ) || exit;

require_once dirname( __DIR__ ) . '/frontend/class-templates.php';
require_once dirname( __DIR__ ) . '/frontend/class-product-ui.php';
require_once dirname( __DIR__ ) . '/frontend/class-shortcodes.php';

/**
 * Elementor bootstrap: category + widget registration.
 */
final class Bootstrap {

	/**
	 * Whether boot() has already run.
	 *
	 * @var bool
	 */
	private static $booted = false;

	/**
	 * Hooks the bootstrapper (idempotent, safe to call at any point of the
	 * plugin load sequence).
	 *
	 * @return void
	 */
	public static function init() {
		if ( self::$booted ) {
			return;
		}
		if ( did_action( 'plugins_loaded' ) ) {
			self::boot();
		} else {
			add_action( 'plugins_loaded', array( __CLASS__, 'boot' ), 20 );
		}
	}

	/**
	 * Registers the Elementor hooks, but only when Elementor is loaded.
	 *
	 * @return void
	 */
	public static function boot() {
		if ( self::$booted ) {
			return;
		}
		self::$booted = true;

		if ( ! did_action( 'elementor/loaded' ) ) {
			return; // Elementor (free or Pro) is not active — stay inert.
		}

		add_action( 'elementor/elements/categories_registered', array( __CLASS__, 'register_category' ) );
		add_action( 'elementor/widgets/register', array( __CLASS__, 'register_widgets' ) );
	}

	/**
	 * Registers the «AROMIST» widget category.
	 *
	 * @param \Elementor\Elements_Manager $elements_manager Elements manager.
	 * @return void
	 */
	public static function register_category( $elements_manager ) {
		if ( ! is_object( $elements_manager ) || ! is_callable( array( $elements_manager, 'add_category' ) ) ) {
			return;
		}

		$elements_manager->add_category(
			'aromist',
			array(
				'title' => 'AROMIST',
				'icon'  => 'eicon-cart-medium',
			)
		);
	}

	/**
	 * Registers the AROMIST widgets on `elementor/widgets/register`.
	 *
	 * @param \Elementor\widgets_manager $widgets_manager Widgets manager.
	 * @return void
	 */
	public static function register_widgets( $widgets_manager ) {
		require_once __DIR__ . '/widgets/class-widget-weights.php';
		require_once __DIR__ . '/widgets/class-widget-guide-cta.php';
		require_once __DIR__ . '/widgets/class-widget-price-per-gram.php';
		require_once __DIR__ . '/widgets/class-widget-products.php';
		require_once __DIR__ . '/widgets/class-widget-product-part.php';
		require_once __DIR__ . '/widgets/class-widget-guide-quiz.php';
		require_once __DIR__ . '/widgets/class-widget-shop-loop.php';

		$widgets = array(
			new Widget_Weights(),
			new Widget_Guide_CTA(),
			new Widget_Price_Per_Gram(),
			new Widget_Products(),
			new Widget_Product_Part(),
			new Widget_Guide_Quiz(),
			new Widget_Shop_Loop(),
		);

		foreach ( $widgets as $widget ) {
			if ( is_callable( array( $widgets_manager, 'register' ) ) ) {
				$widgets_manager->register( $widget ); // Elementor ≥ 3.5.
			} elseif ( is_callable( array( $widgets_manager, 'register_widget_type' ) ) ) {
				$widgets_manager->register_widget_type( $widget ); // Elementor < 3.5.
			}
		}
	}
}

Bootstrap::init();
