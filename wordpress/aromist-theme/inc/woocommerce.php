<?php
/**
 * WooCommerce integration: chrome, product cards and cart fragments.
 *
 * The theme only changes presentation. Weight selection, pricing, stock and
 * reservations are provided by the AROMIST Core plugin.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

/**
 * Shop page chrome.
 *
 * @return void
 */
function aromist_woo_wrapper_start() {
	echo '<div class="shell shop-shell">';
	if ( function_exists( 'woocommerce_breadcrumb' ) ) {
		woocommerce_breadcrumb();
	} else {
		aromist_breadcrumb();
	}
}
add_action( 'woocommerce_before_main_content', 'aromist_woo_wrapper_start', 10 );

/**
 * Closes the shop wrapper.
 *
 * @return void
 */
function aromist_woo_wrapper_end() {
	echo '</div>';
}
add_action( 'woocommerce_after_main_content', 'aromist_woo_wrapper_end', 10 );

remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );

/**
 * Replaces the default loop markup with the AROMIST product card.
 *
 * @return void
 */
function aromist_replace_loop_markup() {
	remove_action( 'woocommerce_before_shop_loop_item', 'woocommerce_template_loop_product_link_open', 10 );
	remove_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 10 );
	remove_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_template_loop_product_thumbnail', 10 );
	remove_action( 'woocommerce_shop_loop_item_title', 'woocommerce_template_loop_product_title', 10 );
	remove_action( 'woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_rating', 5 );
	remove_action( 'woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_price', 10 );
	remove_action( 'woocommerce_after_shop_loop_item', 'woocommerce_template_loop_product_link_close', 5 );
	remove_action( 'woocommerce_after_shop_loop_item', 'woocommerce_template_loop_add_to_cart', 10 );

	add_action( 'woocommerce_before_shop_loop_item', 'aromist_loop_card', 10 );
}
add_action( 'init', 'aromist_replace_loop_markup' );

/**
 * Prints one card inside the loop's <li>.
 *
 * @return void
 */
function aromist_loop_card() {
	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- aromist_product_card_html() escapes every dynamic value.
	echo aromist_product_card_html();
}

/**
 * Toolbar wrapper around the result count and the ordering select.
 *
 * @return void
 */
function aromist_shop_toolbar_open() {
	echo '<div class="shop-toolbar">';
}
add_action( 'woocommerce_before_shop_loop', 'aromist_shop_toolbar_open', 15 );

/**
 * Closes the toolbar wrapper.
 *
 * @return void
 */
function aromist_shop_toolbar_close() {
	echo '</div>';
}
add_action( 'woocommerce_before_shop_loop', 'aromist_shop_toolbar_close', 35 );

/**
 * Keeps the header and mobile-bar cart counters in sync after AJAX adds.
 *
 * @param array $fragments Cart fragments.
 * @return array
 */
function aromist_cart_count_fragments( $fragments ) {
	$count = aromist_cart_count();

	$fragments['span.header-cart-count'] = '<span class="icon-btn__count header-cart-count"' . ( $count ? '' : ' hidden' ) . '>' . esc_html( aromist_number( $count ) ) . '</span>';
	$fragments['span.mobile-nav__count'] = '<span class="mobile-nav__count" data-cart-count' . ( $count ? '' : ' hidden' ) . '>' . esc_html( aromist_number( $count ) ) . '</span>';

	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'aromist_cart_count_fragments' );

/**
 * Product page: shows the per-gram price line right under the title even when
 * the AROMIST Core plugin's own hook is not rendered (e.g. a custom layout).
 *
 * @return void
 */
function aromist_single_price_hint() {
	global $product;
	if ( ! $product instanceof WC_Product ) {
		return;
	}
	$per_gram = aromist_price_per_gram( $product->get_id() );
	if ( $per_gram <= 0 ) {
		return;
	}
	echo '<p class="aromist-price-per-gram">' . esc_html__( 'قیمت هر گرم:', 'aromist' ) . ' <strong>' . esc_html( aromist_price( $per_gram ) ) . '</strong></p>';
}
add_action( 'woocommerce_single_product_summary', 'aromist_single_price_hint', 11 );

/**
 * Number of products per row on the shop archive.
 *
 * @return int
 */
function aromist_loop_columns() {
	return 4;
}
add_filter( 'loop_shop_columns', 'aromist_loop_columns' );

/**
 * Related products: four per row.
 *
 * @param array $args Related product args.
 * @return array
 */
function aromist_related_products_args( $args ) {
	$args['posts_per_page'] = 4;
	$args['columns']        = 4;
	return $args;
}
add_filter( 'woocommerce_output_related_products_args', 'aromist_related_products_args' );

/**
 * Wishlist shortcode: reads the visitor's saved IDs from localStorage and
 * asks the plugin's REST endpoint for the matching cards.
 *
 * @return string
 */
function aromist_wishlist_shortcode() {
	wp_enqueue_script( 'aromist', AROMIST_THEME_URI . '/assets/js/theme.js', array(), AROMIST_THEME_VERSION, true );

	return '<div class="aromist-wishlist" data-aromist-wishlist>'
		. '<p class="aromist-wishlist__empty">' . esc_html__( 'در حال بارگذاری علاقه‌مندی‌ها…', 'aromist' ) . '</p>'
		. '</div>';
}
add_shortcode( 'aromist_wishlist', 'aromist_wishlist_shortcode' );

/**
 * Adds the wishlist page to the account menu when the page exists.
 *
 * @param array $items Menu items.
 * @return array
 */
function aromist_account_menu_items( $items ) {
	$page = get_page_by_path( 'wishlist' );
	if ( $page ) {
		$new = array();
		foreach ( $items as $key => $label ) {
			$new[ $key ] = $label;
			if ( 'dashboard' === $key ) {
				$new['wishlist'] = __( 'علاقه‌مندی‌ها', 'aromist' );
			}
		}
		return $new;
	}
	return $items;
}
add_filter( 'woocommerce_account_menu_items', 'aromist_account_menu_items' );
