<?php
/**
 * Elementor layout slots.
 *
 * AROMIST lets a page built with Elementor take over the header, footer,
 * mobile bottom bar, shop archive or single-product body. This works with
 * Elementor Free (the layout is a normal Elementor page chosen in the
 * Customizer) and, when Elementor Pro's Theme Builder is active, its own
 * templates win through the registered theme locations.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

/**
 * Layout slots exposed in the Customizer.
 *
 * @return array<string, string>
 */
function aromist_layout_slots() {
	return array(
		'header'     => __( 'هدر (Header)', 'aromist' ),
		'footer'     => __( 'فوتر (Footer)', 'aromist' ),
		'mobile_nav' => __( 'ناوبری پایین موبایل', 'aromist' ),
		'archive'    => __( 'بایگانی فروشگاه (Shop)', 'aromist' ),
		'product'    => __( 'صفحهٔ محصول (Single Product)', 'aromist' ),
	);
}

/**
 * Resolved layout page ID for a slot (0 when unset or not published).
 *
 * @param string $slot Slot key.
 * @return int
 */
function aromist_layout_id( $slot ) {
	$slot = sanitize_key( $slot );
	if ( ! array_key_exists( $slot, aromist_layout_slots() ) ) {
		return 0;
	}

	$post_id = (int) get_theme_mod( 'aromist_' . $slot . '_layout', 0 );
	if ( ! $post_id ) {
		return 0;
	}

	$post = get_post( $post_id );
	if ( ! $post || 'publish' !== $post->post_status ) {
		return 0;
	}

	return (int) $post_id;
}

/**
 * Whether a slot has an Elementor layout assigned.
 *
 * @param string $slot Slot key.
 * @return bool
 */
function aromist_has_layout( $slot ) {
	return aromist_layout_id( $slot ) > 0;
}

/**
 * Mobile bottom navigation (5 items).
 *
 * Rendered from the assigned Elementor layout when one exists, otherwise the
 * built-in bar.
 *
 * @return void
 */
function aromist_mobile_nav() {
	if ( aromist_has_layout( 'mobile_nav' ) ) {
		echo '<div class="aromist-mobile-nav-slot">';
		aromist_render_layout( 'mobile_nav' );
		echo '</div>';
		return;
	}

	$items = array(
		array(
			'label' => __( 'خانه', 'aromist' ),
			'url'   => home_url( '/' ),
			'icon'  => 'home',
			'key'   => 'home',
		),
		array(
			'label' => __( 'فروشگاه', 'aromist' ),
			'url'   => aromist_shop_url(),
			'icon'  => 'grid',
			'key'   => 'shop',
		),
		array(
			'label' => __( 'راهنمای عطر', 'aromist' ),
			'url'   => home_url( '/fragrance-guide/' ),
			'icon'  => 'sparkles',
			'key'   => 'guide',
		),
		array(
			'label' => __( 'سبد خرید', 'aromist' ),
			'url'   => aromist_cart_url(),
			'icon'  => 'bag',
			'key'   => 'cart',
		),
		array(
			'label' => __( 'حساب من', 'aromist' ),
			'url'   => aromist_account_url(),
			'icon'  => 'user',
			'key'   => 'account',
		),
	);

	$current = '';
	if ( is_front_page() ) {
		$current = 'home';
	} elseif ( function_exists( 'is_shop' ) && ( is_shop() || is_product_taxonomy() || is_product() ) ) {
		$current = 'shop';
	} elseif ( function_exists( 'is_cart' ) && ( is_cart() || is_checkout() ) ) {
		$current = 'cart';
	} elseif ( function_exists( 'is_account_page' ) && is_account_page() ) {
		$current = 'account';
	} elseif ( is_page( 'fragrance-guide' ) ) {
		$current = 'guide';
	}

	echo '<nav class="mobile-nav" aria-label="' . esc_attr__( 'ناوبری موبایل', 'aromist' ) . '">';
	foreach ( $items as $item ) {
		printf(
			'<a class="mobile-nav__item%1$s" href="%2$s"%3$s>%4$s<span>%5$s</span>%6$s</a>',
			$current === $item['key'] ? ' is-active' : '',
			esc_url( $item['url'] ),
			$current === $item['key'] ? ' aria-current="page"' : '',
			aromist_icon( $item['icon'], 21 ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
			esc_html( $item['label'] ),
			'cart' === $item['key'] ? '<span class="mobile-nav__count" data-cart-count' . ( aromist_cart_count() ? '' : ' hidden' ) . '>' . esc_html( aromist_number( aromist_cart_count() ) ) . '</span>' : ''
		);
	}
	echo '</nav>';
}
