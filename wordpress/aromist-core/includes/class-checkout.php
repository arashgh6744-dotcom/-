<?php
/**
 * AROMIST Core — checkout: 15-minute reservations and the countdown pill.
 *
 * Reaching the checkout syncs one reservation per gram-based cart line:
 * the grams of the cart (grams × quantity) are held for 15 minutes. The
 * sync is idempotent (refreshing checkout re-syncs the existing hold) and
 * is exposed to the frontend through POST /aromist/v1/reservation so the
 * refresh guard in aromist.js and block-based checkouts behave the same.
 *
 * When the order is created, the session's holds are attached to it; the
 * payment path (includes/class-orders.php) consumes them exactly once.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Checkout reservation hooks.
 */
final class AROMIST_Checkout {

	/**
	 * Registers the checkout hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'woocommerce_before_checkout_form', array( __CLASS__, 'action_render_hold' ), 5 );
		add_action( 'woocommerce_checkout_order_created', array( __CLASS__, 'action_attach_reservations' ), 10, 1 );
	}

	/**
	 * Syncs the cart's gram demand into reservations.
	 *
	 * Reservations of the session whose product left the cart are released
	 * first, so removing an item frees its grams immediately.
	 *
	 * @return int Earliest expiry timestamp of the session holds (0 = none).
	 */
	public static function sync_reservations() {
		if ( ! function_exists( 'WC' ) || null === WC()->cart || null === WC()->session ) {
			return 0;
		}

		$session_key = AROMIST_Inventory::session_key();
		if ( '' === $session_key ) {
			return 0;
		}

		$demand = array();

		foreach ( WC()->cart->get_cart() as $cart_item ) {
			if ( empty( $cart_item[ AROMIST_Cart::ITEM_GRAMS_KEY ] ) ) {
				continue;
			}

			$product_id = absint( $cart_item['product_id'] );
			if ( ! AROMIST_Product::is_gram_product( $product_id ) ) {
				continue;
			}

			$grams = absint( $cart_item[ AROMIST_Cart::ITEM_GRAMS_KEY ] ) * max( 1, absint( $cart_item['quantity'] ) );
			if ( $grams > 0 ) {
				$demand[ $product_id ] = ( isset( $demand[ $product_id ] ) ? $demand[ $product_id ] : 0 ) + $grams;
			}
		}

		AROMIST_Inventory::release_session_reservations( $session_key, array_keys( $demand ) );

		$expires_at = 0;

		foreach ( $demand as $product_id => $grams ) {
			$result = AROMIST_Inventory::sync_reservation( $product_id, $grams, $session_key );

			if ( is_wp_error( $result ) ) {
				// Sellable grams changed between the cart check and here;
				// the checkout gate (check_cart_items) reports the notice.
				continue;
			}

			$expires_at = ( 0 === $expires_at ) ? (int) $result['expires_at'] : min( $expires_at, (int) $result['expires_at'] );
		}

		return $expires_at;
	}

	/**
	 * Renders the reservation hold message + countdown pill above the
	 * checkout form (the pill markup matches the aromist.js contract:
	 * [data-aromist-countdown][data-expires-at]).
	 *
	 * @return void
	 */
	public static function action_render_hold() {
		$expires_at = self::sync_reservations();

		if ( $expires_at <= 0 ) {
			return;
		}

		$remaining = max( 0, $expires_at - time() );

		if ( $remaining <= 0 ) {
			return;
		}

		if ( class_exists( 'Aromist\Core\Frontend\Product_UI' ) ) {
			Aromist\Core\Frontend\Product_UI::enqueue_assets();
		}

		printf(
			'<p class="aromist-checkout-hold">%1$s <span class="aromist-countdown" data-aromist-countdown="1" data-expires-at="%2$s">%3$s</span></p>',
			esc_html__( 'وزن انتخابی شما تا زمان پرداخت رزرو شده است:', 'aromist-core' ),
			esc_attr( $expires_at ),
			esc_html( AROMIST_Format::fa_number( $remaining ) . ' ' . __( 'ثانیه', 'aromist-core' ) )
		);
	}

	/**
	 * Attaches the session's holds to the freshly created order so the
	 * payment path can consume them, and snapshots the expiry on the order.
	 *
	 * @param WC_Order $order Order object.
	 * @return void
	 */
	public static function action_attach_reservations( $order ) {
		if ( ! $order instanceof WC_Order ) {
			return;
		}

		$session_key = AROMIST_Inventory::session_key();
		if ( '' === $session_key ) {
			return;
		}

		$reservation_ids = AROMIST_Inventory::attach_reservations_to_order( $session_key, $order->get_id() );

		if ( ! $reservation_ids ) {
			return;
		}

		$expires_at = PHP_INT_MAX;

		foreach ( $reservation_ids as $reservation_id ) {
			$reservation = AROMIST_Inventory::get_reservation( $reservation_id );
			if ( $reservation ) {
				$expires_at = min( $expires_at, (int) $reservation->expires_at );
			}
		}

		$order->update_meta_data( '_aromist_reservation_ids', array_map( 'absint', $reservation_ids ) );
		$order->update_meta_data( '_aromist_reservation_expires_at', PHP_INT_MAX === $expires_at ? 0 : (int) $expires_at );
		$order->save();
	}
}
