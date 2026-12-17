<?php
/**
 * AROMIST Core — orders: immutable line snapshots, consume-once payment
 * handling and the admin-approved restock.
 *
 * Line snapshots: every order line stores the product name, the grams, the
 * historical price per gram, the unit price and the line total at purchase
 * time (meta keys `_aromist_*`). Later price or weight edits can therefore
 * never change an existing order.
 *
 * Payment: when the gateway (or an admin) marks the order paid, the order
 * consumes its reservations exactly once (the ACTIVE → CONSUMED transition
 * is the guard) and the shared gram balance is decremented once per order
 * (order meta guard).
 *
 * Restock: cancelling or refunding never touches stock automatically. An
 * administrator must explicitly approve a restock, and it runs once per
 * order (order meta guard).
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Order hooks for the gram-based model.
 */
final class AROMIST_Orders {

	/**
	 * Order meta: 'yes' once the paid grams were deducted from stock.
	 */
	const META_CONSUMED = '_aromist_grams_consumed';

	/**
	 * Order meta: 'yes' once an admin approved the restock of this order.
	 */
	const META_RESTOCKED = '_aromist_grams_restocked';

	/**
	 * Line item meta: grams chosen by the customer.
	 */
	const ITEM_META_GRAMS = '_aromist_grams';

	/**
	 * Line item meta: historical price per gram at purchase time.
	 */
	const ITEM_META_PRICE_PER_GRAM = '_aromist_price_per_gram';

	/**
	 * Line item meta: historical unit price (price per gram × grams).
	 */
	const ITEM_META_UNIT_PRICE = '_aromist_unit_price';

	/**
	 * Line item meta: historical line total (unit price × quantity).
	 */
	const ITEM_META_LINE_TOTAL = '_aromist_line_total';

	/**
	 * Line item meta: product name at purchase time.
	 */
	const ITEM_META_PRODUCT_NAME = '_aromist_product_name';

	/**
	 * Registers the order hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'woocommerce_checkout_create_order_line_item', array( __CLASS__, 'action_snapshot_line_item' ), 10, 4 );

		// Online gateways fire `woocommerce_payment_complete`; offline /
		// manually-confirmed payments surface through the status transitions.
		add_action( 'woocommerce_payment_complete', array( __CLASS__, 'action_maybe_consume' ) );
		add_action( 'woocommerce_order_status_processing', array( __CLASS__, 'action_maybe_consume' ) );
		add_action( 'woocommerce_order_status_completed', array( __CLASS__, 'action_maybe_consume' ) );

		// Keep the hidden snapshot meta out of the editable meta list.
		add_filter( 'woocommerce_hidden_order_itemmeta', array( __CLASS__, 'filter_hidden_order_item_meta' ) );
	}

	/**
	 * Snapshots the gram data on the order line. Runs once, at line
	 * creation; nothing here is ever recalculated later.
	 *
	 * @param WC_Order_Item_Product $item          Line item.
	 * @param string                $cart_item_key Cart item key (unused).
	 * @param array                 $values        Cart item values (holds the weight).
	 * @param WC_Order              $order         Order (unused).
	 * @return void
	 */
	public static function action_snapshot_line_item( $item, $cart_item_key, $values, $order ) {
		$grams = isset( $values[ AROMIST_Cart::ITEM_GRAMS_KEY ] ) ? absint( $values[ AROMIST_Cart::ITEM_GRAMS_KEY ] ) : 0;

		if ( $grams <= 0 || ! $item instanceof WC_Order_Item_Product ) {
			return;
		}

		$product = $item->get_product();
		if ( ! $product ) {
			return;
		}

		$product_id   = $product->get_id();
		$price_per_gram = AROMIST_Product::get_price_per_gram( $product_id );

		if ( $price_per_gram <= 0 ) {
			return;
		}

		$unit_price  = $price_per_gram * $grams;
		$line_total = $unit_price * max( 1, $item->get_quantity() );

		$item->add_meta_data( self::ITEM_META_GRAMS, $grams, true );
		$item->add_meta_data( self::ITEM_META_PRICE_PER_GRAM, $price_per_gram, true );
		$item->add_meta_data( self::ITEM_META_UNIT_PRICE, $unit_price, true );
		$item->add_meta_data( self::ITEM_META_LINE_TOTAL, $line_total, true );
		$item->add_meta_data( self::ITEM_META_PRODUCT_NAME, $item->get_name(), true );
	}

	/**
	 * Hidden order item meta keys (the immutable snapshot).
	 *
	 * @param string[] $keys Hidden keys.
	 * @return string[]
	 */
	public static function filter_hidden_order_item_meta( $keys ) {
		$keys[] = self::ITEM_META_GRAMS;
		$keys[] = self::ITEM_META_PRICE_PER_GRAM;
		$keys[] = self::ITEM_META_UNIT_PRICE;
		$keys[] = self::ITEM_META_LINE_TOTAL;
		$keys[] = self::ITEM_META_PRODUCT_NAME;

		return $keys;
	}

	/**
	 * Consumes the order's reservations and deducts the shared gram balance.
	 * Guarded to run exactly once per order.
	 *
	 * @param int $order_id Order ID.
	 * @return bool True when this call performed the consumption.
	 */
	public static function action_maybe_consume( $order_id ) {
		$order = wc_get_order( $order_id );

		if ( ! $order instanceof WC_Order ) {
			return false;
		}

		if ( 'yes' === $order->get_meta( self::META_CONSUMED ) ) {
			return false;
		}

		// Reserve the once-only flag before any work, so concurrent
		// payment hooks cannot double-deduct.
		$order->update_meta_data( self::META_CONSUMED, 'yes' );
		$order->save();

		// 1) Holds attached to this order consume exactly once each (the
		//    ACTIVE → CONSUMED transition is the guard).
		$covered = AROMIST_Inventory::consume_reservations_for_order( $order->get_id() );

		// 2) Any line grams that no active hold covers (the hold expired
		//    before the payment arrived) are deducted directly, so the
		//    balance stays truthful either way.
		foreach ( self::order_line_grams( $order ) as $product_id => $grams ) {
			$uncovered = $grams - ( isset( $covered[ $product_id ] ) ? (int) $covered[ $product_id ] : 0 );

			if ( $uncovered <= 0 ) {
				continue;
			}

			$balance = AROMIST_Inventory::get_stock_grams( $product_id );

			AROMIST_Inventory::set_stock(
				$product_id,
				max( 0, $balance - $uncovered ),
				AROMIST_Inventory::REASON_LATE_PURCHASE,
				array( 'order_id' => $order->get_id() )
			);
		}

		return true;
	}

	/**
	 * Grams per product recorded in the order line snapshots.
	 *
	 * @param WC_Order $order Order.
	 * @return array<int, int> product_id => grams.
	 */
	public static function order_line_grams( $order ) {
		$grams_per_product = array();

		foreach ( $order->get_items( 'line_item' ) as $item ) {
			$grams = absint( $item->get_meta( self::ITEM_META_GRAMS ) );
			if ( $grams <= 0 ) {
				continue;
			}

			$product_id = $item->get_product_id();
			$quantity   = max( 1, absint( $item->get_quantity() ) );

			$grams_per_product[ $product_id ] = ( isset( $grams_per_product[ $product_id ] ) ? $grams_per_product[ $product_id ] : 0 ) + ( $grams * $quantity );
		}

		return $grams_per_product;
	}

	/**
	 * Whether an admin may still approve a restock for this order: the paid
	 * grams were deducted, the order is cancelled/refunded/failed and no
	 * restock has been approved yet.
	 *
	 * @param WC_Order $order Order.
	 * @return bool
	 */
	public static function restock_available( $order ) {
		if ( ! $order instanceof WC_Order ) {
			return false;
		}

		if ( 'yes' !== $order->get_meta( self::META_CONSUMED ) ) {
			return false;
		}

		if ( 'yes' === $order->get_meta( self::META_RESTOCKED ) ) {
			return false;
		}

		return $order->has_status( array( 'cancelled', 'refunded', 'failed' ) );
	}

	/**
	 * Admin-approved restock: returns the deducted grams to the shared
	 * balance, once per order, with the approving admin recorded in the
	 * ledger.
	 *
	 * @param int $order_id Order ID.
	 * @param int $admin_id Approving admin user ID.
	 * @return true|WP_Error
	 */
	public static function approve_restock( $order_id, $admin_id ) {
		$order = wc_get_order( $order_id );

		if ( ! $order instanceof WC_Order ) {
			return new WP_Error( 'aromist_order_not_found', __( 'سفارش یافت نشد.', 'aromist-core' ) );
		}

		if ( 'yes' !== $order->get_meta( self::META_CONSUMED ) ) {
			return new WP_Error( 'aromist_nothing_consumed', __( 'از این سفارش گرمی از موجودی کم نشده است.', 'aromist-core' ) );
		}

		if ( 'yes' === $order->get_meta( self::META_RESTOCKED ) ) {
			return new WP_Error( 'aromist_already_restocked', __( 'بازگشت موجودی برای این سفارش قبلاً یک بار انجام شده است.', 'aromist-core' ) );
		}

		if ( ! $order->has_status( array( 'cancelled', 'refunded', 'failed' ) ) ) {
			return new WP_Error( 'aromist_wrong_status', __( 'بازگشت موجودی فقط برای سفارش‌های لغوشده، مرجوعی یا ناموفق ممکن است.', 'aromist-core' ) );
		}

		$line_grams = self::order_line_grams( $order );
		if ( empty( $line_grams ) ) {
			return new WP_Error( 'aromist_no_gram_lines', __( 'این سفارش شامل قلم گرمی نیست.', 'aromist-core' ) );
		}

		// Reserve the once-only flag first.
		$order->update_meta_data( self::META_RESTOCKED, 'yes' );
		$order->save();

		foreach ( $line_grams as $product_id => $grams ) {
			$balance = AROMIST_Inventory::get_stock_grams( $product_id );

			AROMIST_Inventory::set_stock(
				$product_id,
				$balance + $grams,
				AROMIST_Inventory::REASON_RESTOCK,
				array(
					'order_id' => $order->get_id(),
					'admin_id' => absint( $admin_id ),
				)
			);
		}

		// The order's note is intentionally empty: the ledger is the record.
		$order->add_order_note(
			sprintf(
				/* translators: %s: admin user login. */
				__( 'بازگشت گرم‌ها به موجودی با تأیید %s انجام شد.', 'aromist-core' ),
				get_userdata( absint( $admin_id ) ) ? get_userdata( absint( $admin_id ) )->user_login : __( 'مدیر', 'aromist-core' )
			)
		);

		return true;
	}
}
