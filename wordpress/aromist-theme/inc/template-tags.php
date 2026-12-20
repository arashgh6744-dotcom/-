<?php
/**
 * Template helpers: icons, product cards, menus and small formatting utilities.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

/**
 * Inline SVG icon set (stroke based, inherits currentColor).
 *
 * @param string $name Icon name.
 * @param int    $size Pixel size.
 * @return string
 */
function aromist_icon( $name, $size = 20 ) {
	$paths = array(
		'search'     => '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
		'user'       => '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
		'heart'      => '<path d="M12 20s-7-4.4-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 15.6 12 20 12 20Z"/>',
		'bag'        => '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
		'menu'       => '<path d="M4 7h16M4 12h16M4 17h16"/>',
		'close'      => '<path d="M6 6l12 12M18 6L6 18"/>',
		'chevron'    => '<path d="m6 9 6 6 6-6"/>',
		'arrow-left' => '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
		'home'       => '<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/>',
		'shop'       => '<path d="M4 9h16l-1.2 11H5.2L4 9Z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>',
		'sparkles'   => '<path d="M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7L12 4Z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"/>',
		'phone'      => '<path d="M6 3h3l2 5-2 1.5a12 12 0 0 0 5.5 5.5L16 13l5 2v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 5.2 2 2 0 0 1 6 3Z"/>',
		'mail'       => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
		'truck'      => '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
		'shield'     => '<path d="M12 3l7 3v6c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
		'rotate'     => '<path d="M4 10a8 8 0 0 1 13.7-4.7L20 8"/><path d="M20 4v4h-4"/><path d="M20 14A8 8 0 0 1 6.3 18.7L4 16"/><path d="M4 20v-4h4"/>',
		'lock'       => '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V8a4 4 0 0 1 8 0v2"/>',
		'instagram'  => '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1"/>',
		'telegram'   => '<path d="M21 4 3 11l5 2 2 6 3-4 5 3 3-14Z"/><path d="m8 13 9-6-5 8"/>',
		'whatsapp'   => '<path d="M20 12a8 8 0 0 1-12 7l-4 1 1-4A8 8 0 1 1 20 12Z"/><path d="M9 9c0 3 2 5 5 5l1-1-2-1-1 1c-1 0-2-1-2-2l1-1-1-2-1 1Z"/>',
		'star'       => '<path d="m12 4 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.3l5-.7L12 4Z"/>',
		'check'      => '<path d="m5 12 4 4 10-10"/>',
		'gift'       => '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13"/><path d="M12 8c-2 0-4-1-4-3s3-2 4 3Zm0 0c2 0 4-1 4-3s-3-2-4 3Z"/>',
		'filter'     => '<path d="M4 6h16M7 12h10M10 18h4"/>',
		'grid'       => '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
	);

	if ( ! isset( $paths[ $name ] ) ) {
		return '';
	}

	return sprintf(
		'<svg xmlns="http://www.w3.org/2000/svg" width="%1$d" height="%1$d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%2$s</svg>',
		absint( $size ),
		$paths[ $name ]
	);
}

/**
 * Deterministic vector bottle used when a product has no photography.
 *
 * Mirrors the storefront's BottleArt so seeded products and real photos can
 * coexist without breaking the grid.
 *
 * @param string $seed Seed (product slug or ID).
 * @param string $class Extra class names.
 * @return string
 */
function aromist_bottle_svg( $seed = 'aromist', $class = '' ) {
	$palettes = array(
		array( '#C9A227', '#F3E3BE', '#7A5A1E' ),
		array( '#B4701F', '#F7E2C6', '#6E3F12' ),
		array( '#9C6B8E', '#F4E1EC', '#5E3A53' ),
		array( '#4F7F6B', '#DFEFE6', '#2E5142' ),
		array( '#5C6B8A', '#E1E7F4', '#333E56' ),
		array( '#A65A4B', '#F6DED7', '#632F25' ),
	);

	$hash    = crc32( (string) $seed );
	$palette = $palettes[ $hash % count( $palettes ) ];
	$id      = 'g' . substr( md5( (string) $seed ), 0, 8 );

	return sprintf(
		'<svg class="bottle-art %1$s" viewBox="0 0 120 160" role="img" aria-hidden="true" focusable="false">'
		. '<defs><linearGradient id="%2$s" x1="0" y1="0" x2="1" y2="1">'
		. '<stop offset="0" stop-color="%3$s"/><stop offset="1" stop-color="%4$s"/></linearGradient>'
		. '<linearGradient id="%2$sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%5$s" stop-opacity=".95"/><stop offset="1" stop-color="%5$s" stop-opacity=".55"/></linearGradient></defs>'
		. '<rect x="47" y="8" width="26" height="16" rx="4" fill="url(#%2$sc)"/>'
		. '<rect x="44" y="22" width="32" height="8" rx="3" fill="%5$s" opacity=".85"/>'
		. '<path d="M38 40c0-6 6-10 22-10s22 4 22 10v92c0 8-7 14-22 14s-22-6-22-14V40Z" fill="url(#%2$s)" opacity=".92"/>'
		. '<rect x="46" y="72" width="28" height="34" rx="4" fill="#FFFCF6" opacity=".82"/>'
		. '<path d="M50 82h20M50 88h14M50 94h18" stroke="%5$s" stroke-width="1.6" stroke-linecap="round" opacity=".65"/>'
		. '<path d="M44 44c0-4 5-6 16-6" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".45"/>'
		. '</svg>',
		esc_attr( $class ),
		esc_attr( $id ),
		esc_attr( $palette[0] ),
		esc_attr( $palette[1] ),
		esc_attr( $palette[2] )
	);
}

/**
 * Price per gram for a product (0 when not a gram product).
 *
 * @param int $product_id Product ID.
 * @return int
 */
function aromist_price_per_gram( $product_id ) {
	if ( class_exists( 'AROMIST_Product' ) ) {
		return (int) AROMIST_Product::get_price_per_gram( $product_id );
	}
	$price = get_post_meta( $product_id, '_aromist_price_per_gram', true );
	return $price ? absint( $price ) : 0;
}

/**
 * Formats a Toman amount with Persian digits.
 *
 * @param int|float $amount Amount.
 * @return string
 */
function aromist_price( $amount ) {
	if ( class_exists( '\Aromist\Core\Frontend\Product_UI' ) ) {
		return \Aromist\Core\Frontend\Product_UI::fa_price( $amount );
	}
	return number_format_i18n( (float) $amount ) . ' ' . __( 'تومان', 'aromist' );
}

/**
 * Formats a number with Persian digits.
 *
 * @param int|float $number Number.
 * @return string
 */
function aromist_number( $number ) {
	if ( class_exists( '\Aromist\Core\Frontend\Product_UI' ) ) {
		return \Aromist\Core\Frontend\Product_UI::fa_number( $number );
	}
	return number_format_i18n( (float) $number );
}

/**
 * Cart item count (0 without WooCommerce).
 *
 * @return int
 */
function aromist_cart_count() {
	if ( function_exists( 'WC' ) && WC()->cart ) {
		return (int) WC()->cart->get_cart_contents_count();
	}
	return 0;
}

/**
 * Renders the shared product card.
 *
 * Used by the WooCommerce loop, the AROMIST Core product widgets and the
 * wishlist. Everything it prints is escaped; the price itself is always read
 * from the product meta, never from the request.
 *
 * @param WC_Product|int|null $product Product object or ID.
 * @param array               $args    {
 *     @type bool $compact Hide the add-to-cart row.
 *     @type bool $rail    Render as a rail item (no wrapper classes).
 * }
 * @return string
 */
function aromist_product_card_html( $product = null, $args = array() ) {
	if ( ! function_exists( 'wc_get_product' ) ) {
		return '';
	}

	if ( is_numeric( $product ) ) {
		$product = wc_get_product( (int) $product );
	}
	if ( ! $product instanceof WC_Product ) {
		global $product;
	}
	if ( ! $product instanceof WC_Product ) {
		return '';
	}

	$args = wp_parse_args(
		$args,
		array(
			'compact' => false,
			'rail'    => false,
		)
	);

	$id          = $product->get_id();
	$permalink   = get_permalink( $id );
	$per_gram    = aromist_price_per_gram( $id );
	$title       = $product->get_name();
	$image       = $product->get_image( 'woocommerce_thumbnail', array( 'loading' => 'lazy', 'alt' => $title ) );
	$rating      = (float) $product->get_average_rating();
	$review_cnt  = (int) $product->get_review_count();
	$brand       = '';

	if ( taxonomy_exists( 'product_brand' ) ) {
		$terms = get_the_terms( $id, 'product_brand' );
		if ( ! is_wp_error( $terms ) && ! empty( $terms ) ) {
			$brand = $terms[0]->name;
		}
	}

	$badges = array();
	if ( $product->is_on_sale() ) {
		$badges[] = '<span class="p-card__badge p-card__badge--sale">' . esc_html__( 'تخفیف', 'aromist' ) . '</span>';
	}
	$created = get_post_time( 'U', true, $id );
	if ( $created && ( time() - (int) $created ) < MONTH_IN_SECONDS ) {
		$badges[] = '<span class="p-card__badge">' . esc_html__( 'جدید', 'aromist' ) . '</span>';
	}
	if ( ! $product->is_in_stock() ) {
		$badges[] = '<span class="p-card__badge">' . esc_html__( 'ناموجود', 'aromist' ) . '</span>';
	}

	$media  = '<a class="p-card__media" href="' . esc_url( $permalink ) . '" aria-label="' . esc_attr( $title ) . '">';
	$media .= $image ? $image : aromist_bottle_svg( $id );
	if ( $badges ) {
		$media .= '<span class="p-card__badges">' . implode( '', $badges ) . '</span>';
	}
	$media .= '<button type="button" class="p-card__fav" data-wishlist-id="' . esc_attr( $id ) . '" aria-label="' . esc_attr__( 'افزودن به علاقه‌مندی‌ها', 'aromist' ) . '">' . aromist_icon( 'heart', 15 ) . '</button>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG.
	$media .= '</a>';

	$price_line = $per_gram > 0
		? '<span class="p-card__price">' . esc_html( sprintf( /* translators: %s: per-gram price. */ __( 'از %s', 'aromist' ), aromist_price( $per_gram ) ) ) . ' <span class="p-card__per">/ ' . esc_html__( 'هر گرم', 'aromist' ) . '</span></span>'
		: '<span class="p-card__price">' . wp_kses_post( $product->get_price_html() ) . '</span>';

	$actions = '';
	if ( ! $args['compact'] ) {
		if ( $per_gram > 0 ) {
			$actions = '<a class="btn-add button" href="' . esc_url( $permalink ) . '">' . esc_html__( 'انتخاب وزن', 'aromist' ) . '</a>';
		} else {
			ob_start();
			woocommerce_template_loop_add_to_cart();
			$actions = (string) ob_get_clean();
		}
	}

	$html  = '<div class="p-card">';
	$html .= $media;
	$html .= '<div class="p-card__body">';
	if ( $brand ) {
		$html .= '<span class="p-card__brand">' . esc_html( $brand ) . '</span>';
	}
	$html .= '<a class="p-card__title" href="' . esc_url( $permalink ) . '">' . esc_html( $title ) . '</a>';
	if ( $review_cnt > 0 ) {
		$html .= '<span class="p-card__meta"><span class="star-rating" aria-label="' . esc_attr( sprintf( /* translators: %s: rating. */ __( 'امتیاز %s از ۵', 'aromist' ), aromist_number( $rating ) ) ) . '">'
			. aromist_icon( 'star', 12 ) . esc_html( aromist_number( round( $rating, 1 ) ) ) . ' (' . esc_html( aromist_number( $review_cnt ) ) . ')</span></span>';
	}
	$html .= $price_line;
	if ( $actions ) {
		$html .= '<div class="p-card__actions">' . $actions . '</div>';
	}
	$html .= '</div></div>';

	return $html;
}

/**
 * Fallback primary menu when no menu is assigned yet.
 *
 * @return void
 */
function aromist_primary_menu_fallback() {
	$links = array(
		array( __( 'خانه', 'aromist' ), home_url( '/' ) ),
		array( __( 'همه عطرها', 'aromist' ), aromist_shop_url() ),
		array( __( 'زنانه', 'aromist' ), add_query_arg( 'gender', 'women', aromist_shop_url() ) ),
		array( __( 'مردانه', 'aromist' ), add_query_arg( 'gender', 'men', aromist_shop_url() ) ),
		array( __( 'مشترک', 'aromist' ), add_query_arg( 'gender', 'unisex', aromist_shop_url() ) ),
		array( __( 'راهنمای انتخاب عطر', 'aromist' ), home_url( '/fragrance-guide/' ) ),
		array( __( 'مجله عطر', 'aromist' ), home_url( '/magazine/' ) ),
		array( __( 'درباره ما', 'aromist' ), home_url( '/about/' ) ),
		array( __( 'تماس با ما', 'aromist' ), home_url( '/contact/' ) ),
	);

	echo '<ul class="header-nav__inner">';
	foreach ( $links as $link ) {
		printf(
			'<li><a class="nav-link" href="%1$s">%2$s</a></li>',
			esc_url( $link[1] ),
			esc_html( $link[0] )
		);
	}
	echo '</ul>';
}

/**
 * Shop archive URL (falls back to /shop/ before WooCommerce pages exist).
 *
 * @return string
 */
function aromist_shop_url() {
	$shop = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : '';
	return $shop ? $shop : home_url( '/shop/' );
}

/**
 * Account URL.
 *
 * @return string
 */
function aromist_account_url() {
	$page = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : '';
	return $page ? $page : home_url( '/my-account/' );
}

/**
 * Cart URL.
 *
 * @return string
 */
function aromist_cart_url() {
	$page = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : '';
	return $page ? $page : home_url( '/cart/' );
}

/**
 * Prints a simple breadcrumb for non-WooCommerce pages.
 *
 * @return void
 */
function aromist_breadcrumb() {
	if ( is_front_page() ) {
		return;
	}

	echo '<nav class="woocommerce-breadcrumb" aria-label="' . esc_attr__( 'مسیر صفحه', 'aromist' ) . '">';
	echo '<a href="' . esc_url( home_url( '/' ) ) . '">' . esc_html__( 'خانه', 'aromist' ) . '</a>';

	if ( is_singular() ) {
		echo ' <span aria-hidden="true">/</span> ';
		echo '<span>' . esc_html( get_the_title() ) . '</span>';
	} elseif ( is_search() ) {
		echo ' <span aria-hidden="true">/</span> ';
		echo '<span>' . esc_html__( 'نتایج جستجو', 'aromist' ) . '</span>';
	} elseif ( is_archive() ) {
		echo ' <span aria-hidden="true">/</span> ';
		echo '<span>' . esc_html( wp_strip_all_tags( get_the_archive_title() ) ) . '</span>';
	}

	echo '</nav>';
}
