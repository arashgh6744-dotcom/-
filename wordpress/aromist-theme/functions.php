<?php
/**
 * AROMIST theme bootstrap.
 *
 * The theme owns the presentation layer only. Every gram/pricing/stock rule
 * lives in the AROMIST Core plugin so that rebuilding a page in Elementor can
 * never change a business rule.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

define( 'AROMIST_THEME_VERSION', '1.0.0' );
define( 'AROMIST_THEME_DIR', get_template_directory() );
define( 'AROMIST_THEME_URI', get_template_directory_uri() );

require_once AROMIST_THEME_DIR . '/inc/template-tags.php';
require_once AROMIST_THEME_DIR . '/inc/layouts.php';
require_once AROMIST_THEME_DIR . '/inc/customizer.php';
require_once AROMIST_THEME_DIR . '/inc/newsletter.php';
require_once AROMIST_THEME_DIR . '/inc/shortcodes.php';

if ( class_exists( 'WooCommerce' ) ) {
	require_once AROMIST_THEME_DIR . '/inc/woocommerce.php';
}

/**
 * Theme supports, menus and image sizes.
 *
 * @return void
 */
function aromist_setup() {
	load_theme_textdomain( 'aromist', AROMIST_THEME_DIR . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 56,
			'width'       => 220,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);
	add_theme_support(
		'html5',
		array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' )
	);
	add_theme_support( 'align-wide' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'customize-selective-refresh-widgets' );

	// WooCommerce: the theme renders the chrome, WooCommerce renders the shop.
	add_theme_support(
		'woocommerce',
		array(
			'thumbnail_image_width' => 600,
			'single_image_width'    => 1000,
			'product_grid'          => array(
				'default_columns' => 4,
				'min_columns'     => 2,
				'max_columns'     => 6,
			),
		)
	);
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	register_nav_menus(
		array(
			'primary'      => __( 'منوی اصلی (دسکتاپ)', 'aromist' ),
			'mobile'       => __( 'منوی موبایل', 'aromist' ),
			'footer_shop'  => __( 'فوتر — خرید', 'aromist' ),
			'footer_help'  => __( 'فوتر — خدمات مشتریان', 'aromist' ),
			'footer_about' => __( 'فوتر — آرومیست', 'aromist' ),
		)
	);

	add_image_size( 'aromist-card', 600, 750, true );
	add_image_size( 'aromist-wide', 1200, 700, true );
}
add_action( 'after_setup_theme', 'aromist_setup' );

/**
 * Content width for embeds.
 *
 * @return void
 */
function aromist_content_width() {
	$GLOBALS['content_width'] = 1320;
}
add_action( 'after_setup_theme', 'aromist_content_width', 0 );

/**
 * Front-end assets.
 *
 * @return void
 */
function aromist_assets() {
	wp_enqueue_style( 'aromist', get_stylesheet_uri(), array(), AROMIST_THEME_VERSION );
	wp_enqueue_script( 'aromist', AROMIST_THEME_URI . '/assets/js/theme.js', array(), AROMIST_THEME_VERSION, true );

	wp_localize_script(
		'aromist',
		'AromistTheme',
		array(
			'ajaxUrl'  => esc_url_raw( admin_url( 'admin-ajax.php' ) ),
			'restUrl'  => esc_url_raw( rest_url( 'aromist/v1/' ) ),
			'nonce'    => wp_create_nonce( 'wp_rest' ),
			'cartUrl'  => function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ),
			'isRtl'    => is_rtl(),
			'wishlist' => __( 'علاقه‌مندی‌ها', 'aromist' ),
		)
	);
}
add_action( 'wp_enqueue_scripts', 'aromist_assets' );

/**
 * Body classes used by the stylesheet.
 *
 * @param string[] $classes Body classes.
 * @return string[]
 */
function aromist_body_classes( $classes ) {
	if ( function_exists( 'aromist_is_elementor_page' ) && aromist_is_elementor_page() ) {
		$classes[] = 'aromist-elementor-page';
	}
	if ( ! is_active_sidebar( 'sidebar-1' ) ) {
		$classes[] = 'aromist-no-sidebar';
	}
	return $classes;
}
add_filter( 'body_class', 'aromist_body_classes' );

/**
 * Elementor Theme Builder locations.
 *
 * Registering the core locations is what lets Elementor Pro display its
 * Header / Footer / Single / Archive templates on this theme.
 *
 * @param object $manager Elementor locations manager.
 * @return void
 */
function aromist_register_elementor_locations( $manager ) {
	if ( is_object( $manager ) && method_exists( $manager, 'register_all_core_location' ) ) {
		$manager->register_all_core_location();
	}
}
add_action( 'elementor/theme/register_locations', 'aromist_register_elementor_locations' );

/**
 * Renders an Elementor-built layout slot (header/footer/mobile nav/archive/product).
 *
 * Used when Elementor Pro Theme Builder is not in play: the layout is a normal
 * page built with Elementor, chosen in Appearance → Customize → AROMIST.
 *
 * @param string $slot Slot key.
 * @return bool True when a layout was rendered.
 */
function aromist_render_layout( $slot ) {
	$post_id = aromist_layout_id( $slot );
	if ( ! $post_id ) {
		return false;
	}

	if ( class_exists( '\Elementor\Plugin' ) && \Elementor\Plugin::$instance->documents->get( $post_id )->is_built_with_elementor() ) {
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Elementor renders escaped widget output.
		echo \Elementor\Plugin::$instance->frontend->get_builder_content_for_display( $post_id, true );
		return true;
	}

	$content = get_post_field( 'post_content', $post_id );
	if ( is_string( $content ) && '' !== trim( $content ) ) {
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the_content applies WordPress/Elementor filters.
		echo apply_filters( 'the_content', $content );
		return true;
	}

	return false;
}

/**
 * Whether the current singular request is built with Elementor.
 *
 * @return bool
 */
function aromist_is_elementor_page() {
	if ( ! is_singular() || ! class_exists( '\Elementor\Plugin' ) ) {
		return false;
	}
	$document = \Elementor\Plugin::$instance->documents->get( get_queried_object_id() );
	return $document && $document->is_built_with_elementor();
}

/**
 * Adds a pingback header and the skip link target.
 *
 * @return void
 */
function aromist_head_cleanup() {
	remove_action( 'wp_head', 'wp_generator' );
}
add_action( 'init', 'aromist_head_cleanup' );

/**
 * Search form markup.
 *
 * @param string $form Form HTML.
 * @return string
 */
function aromist_search_form( $form ) {
	$id = 'search-' . wp_unique_id();

	$form = '<form role="search" method="get" class="search-form" action="' . esc_url( home_url( '/' ) ) . '">';
	$form .= '<label class="sr-only" for="' . esc_attr( $id ) . '">' . esc_html__( 'جستجو', 'aromist' ) . '</label>';
	$form .= '<input type="search" id="' . esc_attr( $id ) . '" class="search-field" placeholder="' . esc_attr__( 'جستجوی عطر، برند یا رایحه…', 'aromist' ) . '" value="' . esc_attr( get_search_query() ) . '" name="s" />';
	$form .= '<button type="submit" aria-label="' . esc_attr__( 'جستجو', 'aromist' ) . '">' . aromist_icon( 'search' ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
	$form .= '</form>';

	return $form;
}
add_filter( 'get_search_form', 'aromist_search_form' );
