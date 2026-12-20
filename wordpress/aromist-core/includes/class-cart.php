<?php
/**
 * AROMIST Core — cart layer: weight capture, validation and server-side
 * price recalculation.
 *
 * The selected weight travels as cart item data (key `aromist_grams`); it is
 * NOT a product variation. The line price is recomputed on every request as
 * price_per_gram × grams (WooCommerce then multiplies by the quantity), so a
 * tampered client price can never reach an order.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Cart hooks for the gram-based model.
 */
final class AROMIST_Cart {

	/**
	 * Cart item data key holding the selected weight.
	 */
	const ITEM_GRAMS_KEY = 'aromist_grams';

	/**
	 * Registers the cart hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_filter( 'woocommerce_add_to_cart_validation', array( __CLASS__, 'filter_add_to_cart_validation' ), 10, 5 );
		add_filter( 'woocommerce_add_cart_item_data', array( __CLASS__, 'filter_add_cart_item_data' ), 10, 4 );
		add_filter( 'woocommerce_add_cart_item', array( __CLASS__, 'filter_add_cart_item' ), 10, 2 );
		add_filter( 'woocommerce_get_cart_item_from_session', array( __CLASS__, 'filter_cart_item_from_session' ), 10, 2 );
		add_action( 'woocommerce_before_calculate_totals', array( __CLASS__, 'action_recalculate_totals' ) );
		add_action( 'woocommerce_check_cart_items', array( __CLASS__, 'action_check_cart_items' ) );
		add_filter( 'woocommerce_get_item_data', array( __CLASS__, 'filter_get_item_data' ), 10, 2 );
	}

	/**
	 * The grams submitted with the add-to-cart form, or 0.
	 *
	 * Only ever read from the request and validated against the fixed weight
	 * list; the value is never trusted for pricing.
	 *
	 * @return int
	 */
	public static function requested_grams() {
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- read-only weight choice, validated below.
		if ( ! isset( $_POST['aromist_grams'] ) ) {
			return 0;
		}

		return absint( wp_unslash( $_POST['aromist_grams'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- absint() sanitizes.
	}

	/**
	 * Validates the add-to-cart request: the weight must be one of the four
	 * fixed weights and the sellable grams (stock − active reservations)
	 * must cover the requested grams × quantity, including what is already
	 * in the cart.
	 *
	 * @param bool $passed         Whether previous validation passed.
	 * @param int  $product_id     Product ID.
	 * @param int  $quantity       Quantity.
	 * @param int  $variation_id   Variation ID (unused).
	 * @param array $cart_item_data Cart item data.
	 * @return bool
	 */
	public static function filter_add_to_cart_validation( $passed, $product_id, $quantity = 1, $variation_id = 0, $cart_item_data = array() ) {
		if ( ! $passed || ! AROMIST_Product::is_gram_product( $product_id ) ) {
			return $passed;
		}

		$grams = self::requested_grams();

		if ( $grams <= 0 ) {
			// Server-side default: the first sellable fixed weight. Used by
			// shop-loop add-to-cart links that post no weight.
			$grams = AROMIST_Product::default_weight( $product_id );
		}

		if ( $grams <= 0 ) {
			wc_add_notice(
				esc_html__( 'برای افزودن این عطر به سبد خرید، ابتدا یک وزن انتخاب کنید.', 'aromist-core' ),
				'error'
			);
			return false;
		}

		if ( ! AROMIST_Product::is_valid_weight( $grams ) ) {
			wc_add_notice(
				esc_html__( 'وزن انتخاب‌شده معتبر نیست؛ یکی از وزن‌های ۲۰، ۳۰، ۵۰ یا ۱۰۰ گرم را انتخاب کنید.', 'aromist-core' ),
				'error'
			);
			return false;
		}

		$quantity  = max( 1, absint( $quantity ) );
		$available = AROMIST_Inventory::available_grams( $product_id, AROMIST_Inventory::session_key() );
		$in_cart   = self::cart_grams_for_product( $product_id );

		if ( ( $grams * $quantity + $in_cart ) > $available ) {
			wc_add_notice(
				sprintf(
					/* translators: %s: formatted sellable grams. */
					esc_html__( 'موجودی کافی نیست؛ در حال حاضر %s گرم از این عطر قابل فروش است.', 'aromist-core' ),
					esc_html( AROMIST_Format::fa_number( $available ) )
				),
				'error'
			);
			return false;
		}

		return true;
	}

	/**
	 * Captures the validated weight as cart item data.
	 *
	 * @param array $cart_item_data Cart item data being built.
	 * @param int   $product_id     Product ID.
	 * @param int   $variation_id   Variation ID (unused).
	 * @param int   $quantity       Quantity (unused).
	 * @return array
	 */
	public static function filter_add_cart_item_data( $cart_item_data, $product_id, $variation_id = 0, $quantity = 1 ) {
		if ( ! AROMIST_Product::is_gram_product( $product_id ) ) {
			return $cart_item_data;
		}

		$grams = self::requested_grams();

		if ( $grams <= 0 ) {
			// No weight posted (shop-loop link): use the first sellable weight.
			$grams = AROMIST_Product::default_weight( $product_id );
		}

		if ( $grams <= 0 ) {
			throw new Exception( esc_html__( 'برای افزودن این عطر به سبد خرید، ابتدا یک وزن انتخاب کنید.', 'aromist-core' ) );
		}

		// WooCommerce 11 validates through exceptions raised inside
		// add_to_cart(); older versions also run the dedicated validation
		// filter above. Checking here keeps the rule identical on both.
		self::assert_purchasable_grams( $product_id, $grams, $quantity );

		$cart_item_data[ self::ITEM_GRAMS_KEY ] = $grams;

		return $cart_item_data;
	}

	/**
	 * Throws when the requested grams are not one of the fixed weights or do
	 * not fit the sellable grams.
	 *
	 * @param int $product_id Product ID.
	 * @param int $grams      Requested weight.
	 * @param int $quantity   Quantity.
	 * @return void
	 * @throws Exception When the weight or the stock is not acceptable.
	 */
	private static function assert_purchasable_grams( $product_id, $grams, $quantity = 1 ) {
		if ( ! AROMIST_Product::is_valid_weight( $grams ) ) {
			throw new Exception( esc_html__( 'وزن انتخاب‌شده معتبر نیست؛ یکی از وزن‌های ۲۰، ۳۰، ۵۰ یا ۱۰۰ گرم را انتخاب کنید.', 'aromist-core' ) );
		}

		$quantity  = max( 1, absint( $quantity ) );
		$available = AROMIST_Inventory::available_grams( $product_id, AROMIST_Inventory::session_key() );
		$in_cart   = self::cart_grams_for_product( $product_id );

		if ( ( $grams * $quantity + $in_cart ) > $available ) {
			throw new Exception(
				sprintf(
					/* translators: %s: formatted sellable grams. */
					esc_html__( 'موجودی کافی نیست؛ در حال حاضر %s گرم از این عطر قابل فروش است.', 'aromist-core' ),
					esc_html( AROMIST_Format::fa_number( $available ) )
				)
			);
		}
	}

	/**
	 * Applies the recalculated unit price when the item is added.
	 *
	 * @param array $cart_item Cart item.
	 * @param int   $cart_item_key Cart item key (unused).
	 * @return array
	 */
	public static function filter_add_cart_item( $cart_item, $cart_item_key = '' ) {
		if ( empty( $cart_item[ self::ITEM_GRAMS_KEY ] ) ) {
			return $cart_item;
		}

		return self::apply_item_price( $cart_item );
	}

	/**
	 * Restores the weight and the recalculated price from the session.
	 *
	 * @param array $cart_item Cart item restored from the session.
	 * @param array $values    Stored session values.
	 * @return array
	 */
	public static function filter_cart_item_from_session( $cart_item, $values = array() ) {
		if ( empty( $values[ self::ITEM_GRAMS_KEY ] ) ) {
			return $cart_item;
		}

		$cart_item[ self::ITEM_GRAMS_KEY ] = absint( $values[ self::ITEM_GRAMS_KEY ] );

		return self::apply_item_price( $cart_item );
	}

	/**
	 * Recalculates every gram-based line price on each pass of the totals.
	 * WooCommerce multiplies the unit price by the quantity, so the line
	 * total becomes price_per_gram × grams × quantity — always server-side.
	 *
	 * @param WC_Cart|null $cart Cart object.
	 * @return void
	 */
	public static function action_recalculate_totals( $cart ) {
		if ( is_admin() && ! defined( 'DOING_AJAX' ) ) {
			return;
		}

		if ( did_action( 'woocommerce_before_calculate_totals' ) > 1 ) {
			return;
		}

		if ( ! $cart instanceof WC_Cart ) {
			return;
		}

		foreach ( $cart->get_cart() as $cart_item ) {
			if ( empty( $cart_item[ self::ITEM_GRAMS_KEY ] ) ) {
				continue;
			}

			self::apply_item_price( $cart_item );
		}
	}

	/**
	 * Final gate before checkout: the cart's gram demand per product must
	 * still fit the sellable grams (stock − other people's active holds).
	 *
	 * @return void
	 */
	public static function action_check_cart_items() {
		if ( ! function_exists( 'WC' ) || null === WC()->cart ) {
			return;
		}

		$session_key = AROMIST_Inventory::session_key();
		$demands     = array();

		foreach ( WC()->cart->get_cart() as $cart_item ) {
			if ( empty( $cart_item[ self::ITEM_GRAMS_KEY ] ) ) {
				continue;
			}

			$product_id = absint( $cart_item['product_id'] );
			$grams      = absint( $cart_item[ self::ITEM_GRAMS_KEY ] ) * max( 1, absint( $cart_item['quantity'] ) );

			$demands[ $product_id ] = ( isset( $demands[ $product_id ] ) ? $demands[ $product_id ] : 0 ) + $grams;
		}

		foreach ( $demands as $product_id => $grams ) {
			// The customer's own open checkout hold backs this exact cart, so
			// it is excluded from the reserved grams.
			$available = AROMIST_Inventory::available_grams( $product_id, $session_key );

			if ( $grams > $available ) {
				wc_add_notice(
					sprintf(
						/* translators: 1: product name, 2: formatted grams available. */
						esc_html__( 'موجودی گرم «%1$s» تغییر کرده است؛ در حال حاضر %2$s گرم قابل فروش است. لطفاً سبد خرید را به‌روزرسانی کنید.', 'aromist-core' ),
						esc_html( get_the_title( $product_id ) ),
						esc_html( AROMIST_Format::fa_number( $available ) )
					),
					'error'
				);
			}
		}
	}

	/**
	 * Adds the weight row to the cart/checkout line meta display.
	 *
	 * @param array $item_data  Display rows.
	 * @param array $cart_item  Cart item.
	 * @return array
	 */
	public static function filter_get_item_data( $item_data, $cart_item = array() ) {
		if ( empty( $cart_item[ self::ITEM_GRAMS_KEY ] ) ) {
			return $item_data;
		}

		$grams = absint( $cart_item[ self::ITEM_GRAMS_KEY ] );
		if ( $grams <= 0 ) {
			return $item_data;
		}

		$item_data[] = array(
			'key'     => __( 'وزن', 'aromist-core' ),
			'value'   => AROMIST_Format::fa_number( $grams ) . ' ' . __( 'گرم', 'aromist-core' ),
			'display' => '',
		);

		return $item_data;
	}

	/**
	 * Sets the line price on the cart item product: price_per_gram × grams.
	 *
	 * @param array $cart_item Cart item.
	 * @return array
	 */
	private static function apply_item_price( $cart_item ) {
		if ( empty( $cart_item['data'] ) || ! is_object( $cart_item['data'] ) ) {
			return $cart_item;
		}

		$grams      = absint( $cart_item[ self::ITEM_GRAMS_KEY ] );
		$product_id = absint( $cart_item['product_id'] );

		if ( $grams <= 0 || ! AROMIST_Product::is_gram_product( $product_id ) ) {
			return $cart_item;
		}

		$price = AROMIST_Product::price_for( $product_id, $grams );

		if ( $price > 0 && is_callable( array( $cart_item['data'], 'set_price' ) ) ) {
			$cart_item['data']->set_price( $price );
		}

		return $cart_item;
	}

	/**
	 * Grams of one product already demanded by the cart (grams × quantity).
	 *
	 * @param int $product_id Product ID.
	 * @return int
	 */
	private static function cart_grams_for_product( $product_id ) {
		if ( ! function_exists( 'WC' ) || null === WC()->cart ) {
			return 0;
		}

		$product_id = absint( $product_id );
		$total      = 0;

		foreach ( WC()->cart->get_cart() as $cart_item ) {
			if ( absint( $cart_item['product_id'] ) !== $product_id ) {
				continue;
			}

			if ( empty( $cart_item[ self::ITEM_GRAMS_KEY ] ) ) {
				continue;
			}

			$total += absint( $cart_item[ self::ITEM_GRAMS_KEY ] ) * max( 1, absint( $cart_item['quantity'] ) );
		}

		return $total;
	}
}
