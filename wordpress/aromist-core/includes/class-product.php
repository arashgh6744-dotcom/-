<?php
/**
 * AROMIST Core — product API for the gram-based model.
 *
 * One fragrance is ONE simple WooCommerce product with:
 *   _aromist_price_per_gram  (int, Toman)  — the single price per gram;
 *   _aromist_stock_grams     (int, grams)  — the ONE shared stock balance.
 *
 * The four fixed purchase weights (20 / 30 / 50 / 100 g) are NOT product
 * variations; they live in cart item data and are validated server-side on
 * every request.
 *
 * The class is exposed both as AROMIST_Product and (via class_alias) as
 * Aromist\Core\Product — the shipped frontend classes (and INSTALL.md)
 * reference the namespaced form.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Product meta API for gram-based fragrance products.
 */
final class AROMIST_Product {

	/**
	 * Product meta key: price per gram in integer Toman.
	 */
	const META_PRICE_PER_GRAM = '_aromist_price_per_gram';

	/**
	 * Product meta key: shared stock balance in grams.
	 */
	const META_STOCK_GRAMS = '_aromist_stock_grams';

	/**
	 * The four fixed purchase weights in grams. Filterable.
	 *
	 * @var int[]
	 */
	const DEFAULT_WEIGHTS = array( 20, 30, 50, 100 );

	/**
	 * The fixed purchase weights (20 / 30 / 50 / 100 g by default).
	 *
	 * @return int[]
	 */
	public static function weight_options() {
		$weights = apply_filters( 'aromist_weight_options', self::DEFAULT_WEIGHTS );
		$weights = array_map( 'absint', (array) $weights );
		$weights = array_values( array_unique( array_filter( $weights ) ) );

		return $weights ? $weights : self::DEFAULT_WEIGHTS;
	}

	/**
	 * Whether a weight is one of the fixed purchase weights.
	 *
	 * @param int $grams Weight in grams.
	 * @return bool
	 */
	public static function is_valid_weight( $grams ) {
		return in_array( absint( $grams ), self::weight_options(), true );
	}

	/**
	 * Whether the product participates in the gram-based model
	 * (a price per gram greater than zero is configured).
	 *
	 * @param int $product_id Product ID.
	 * @return bool
	 */
	public static function is_gram_product( $product_id ) {
		return self::get_price_per_gram( $product_id ) > 0;
	}

	/**
	 * Price per gram in Toman.
	 *
	 * @param int $product_id Product ID.
	 * @return int
	 */
	public static function get_price_per_gram( $product_id ) {
		$product_id = absint( $product_id );
		if ( ! $product_id ) {
			return 0;
		}

		return absint( get_post_meta( $product_id, self::META_PRICE_PER_GRAM, true ) );
	}

	/**
	 * Sets the price per gram (integer Toman) and mirrors it into the
	 * WooCommerce regular price so the product is purchasable and the store
	 * shows the per-gram price («از … تومان / هر گرم» in loops).
	 *
	 * @param int $product_id Product ID.
	 * @param int $price      Price per gram in Toman.
	 * @return int The stored value.
	 */
	public static function set_price_per_gram( $product_id, $price ) {
		$product_id = absint( $product_id );
		$price      = absint( $price );

		update_post_meta( $product_id, self::META_PRICE_PER_GRAM, $price );

		// Keep the Woo-facing price aligned with the per-gram price. Written
		// directly (no $product->save()) so saving from the product screen
		// cannot recurse into the save handler.
		update_post_meta( $product_id, '_regular_price', $price );
		update_post_meta( $product_id, '_price', $price );

		if ( function_exists( 'wc_delete_product_transients' ) ) {
			wc_delete_product_transients( $product_id );
		}

		return $price;
	}

	/**
	 * Total stock in grams (the shared balance; reservations are NOT
	 * subtracted here — use available_grams()).
	 *
	 * @param int $product_id Product ID.
	 * @return int
	 */
	public static function get_stock_grams( $product_id ) {
		$product_id = absint( $product_id );
		if ( ! $product_id ) {
			return 0;
		}

		return absint( get_post_meta( $product_id, self::META_STOCK_GRAMS, true ) );
	}

	/**
	 * Overwrites the shared stock balance and appends the movement to the
	 * ledger. Direct writes elsewhere are discouraged — go through the
	 * inventory API so nothing escapes the audit trail.
	 *
	 * @param int    $product_id Product ID.
	 * @param int    $grams      New balance in grams (>= 0).
	 * @param string $reason     Ledger reason (required, non-empty).
	 * @param array  $args       {
	 *     @type int    $admin_id      Admin user ID (0 = system).
	 *     @type int    $order_id      Order ID (0 = none).
	 *     @type int    $reservation_id Reservation ID (0 = none).
	 *     @type string $note          Free-form note.
	 * }
	 * @return int|WP_Error New balance, or a WP_Error when the reason is missing.
	 */
	public static function set_stock_grams( $product_id, $grams, $reason, $args = array() ) {
		return AROMIST_Inventory::set_stock( $product_id, absint( $grams ), $reason, $args );
	}

	/**
	 * Grams sellable right now: stock minus ACTIVE, non-expired
	 * reservations. Open reservations belonging to the given session are
	 * excluded, so the customer's own checkout hold does not block their
	 * own cart.
	 *
	 * @param int    $product_id  Product ID.
	 * @param string $session_key Optional customer session key.
	 * @return int
	 */
	public static function available_grams( $product_id, $session_key = '' ) {
		return AROMIST_Inventory::available_grams( $product_id, $session_key );
	}

	/**
	 * Fixed weights that can be purchased right now.
	 *
	 * @param int   $product_id Product ID.
	 * @param int[] $weights    Optional. Subset to filter; defaults to all weights.
	 * @return int[]
	 */
	public static function available_weights( $product_id, $weights = null ) {
		$weights    = null === $weights ? self::weight_options() : array_map( 'absint', (array) $weights );
		$weights    = array_values( array_unique( array_filter( $weights ) ) );
		$available  = self::available_grams( $product_id );
		$purchasable = array();

		foreach ( $weights as $grams ) {
			if ( $grams <= $available ) {
				$purchasable[] = $grams;
			}
		}

		return $purchasable;
	}

	/**
	 * Total price for a number of grams — always recomputed server-side from
	 * the stored per-gram price; client prices are never trusted.
	 *
	 * @param int $product_id Product ID.
	 * @param int $grams      Grams to price.
	 * @return int
	 */
	public static function price_for( $product_id, $grams ) {
		$grams = absint( $grams );
		if ( $grams <= 0 ) {
			return 0;
		}

		return self::get_price_per_gram( $product_id ) * $grams;
	}

	/**
	 * First fixed weight that is purchasable right now (the server-rendered
	 * default for the no-JS add-to-cart path).
	 *
	 * @param int $product_id Product ID.
	 * @return int 0 when nothing is purchasable.
	 */
	public static function default_weight( $product_id ) {
		$weights = self::available_weights( $product_id, self::weight_options() );
		return $weights ? (int) reset( $weights ) : 0;
	}
}

// Namespaced alias: the shipped frontend classes call
// class_exists( 'Aromist\Core\Product' ) and route every product API call
// through that name.
if ( ! class_exists( 'Aromist\Core\Product' ) ) {
	class_alias( 'AROMIST_Product', 'Aromist\Core\Product' );
}
