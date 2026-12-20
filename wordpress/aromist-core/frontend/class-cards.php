<?php
/**
 * AROMIST Core — product card rendering for widgets and REST responses.
 *
 * Uses the active theme's card builder when the AROMIST theme is active, so
 * every surface (shop loop, widgets, wishlist) shares one markup. Falls back
 * to a self-contained card when another theme is used.
 *
 * @package Aromist\Core
 * @since   1.1.0
 */

namespace Aromist\Core\Frontend;

defined( 'ABSPATH' ) || exit;

/**
 * Product card builder.
 */
final class Cards {

	/**
	 * Renders one product card.
	 *
	 * @param int|\WC_Product $product Product ID or object.
	 * @param array           $args    Optional flags passed to the theme builder.
	 * @return string
	 */
	public static function html( $product, $args = array() ) {
		if ( is_numeric( $product ) ) {
			$product = function_exists( 'wc_get_product' ) ? wc_get_product( (int) $product ) : null;
		}
		if ( ! $product instanceof \WC_Product ) {
			return '';
		}

		if ( function_exists( 'aromist_product_card_html' ) ) {
			return (string) aromist_product_card_html( $product, $args );
		}

		$id        = $product->get_id();
		$permalink = get_permalink( $id );
		$per_gram  = (int) get_post_meta( $id, '_aromist_price_per_gram', true );

		$price = $per_gram > 0
			? sprintf(
				/* translators: %s: per-gram price. */
				esc_html__( 'از %s / هر گرم', 'aromist-core' ),
				esc_html( Product_UI::fa_price( $per_gram ) )
			)
			: wp_kses_post( $product->get_price_html() );

		return '<div class="aromist-card">'
			. '<a class="aromist-card__media" href="' . esc_url( $permalink ) . '">' . $product->get_image( 'woocommerce_thumbnail' ) . '</a>'
			. '<div class="aromist-card__body">'
			. '<a class="aromist-card__title" href="' . esc_url( $permalink ) . '">' . esc_html( $product->get_name() ) . '</a>'
			. '<span class="aromist-card__price">' . $price . '</span>'
			. '</div></div>';
	}

	/**
	 * Renders a list of product cards.
	 *
	 * @param int[] $ids  Product IDs.
	 * @param array $args Optional flags.
	 * @return string
	 */
	public static function list_html( $ids, $args = array() ) {
		$html = '';
		foreach ( array_map( 'absint', (array) $ids ) as $id ) {
			$html .= self::html( $id, $args );
		}
		return $html;
	}
}
