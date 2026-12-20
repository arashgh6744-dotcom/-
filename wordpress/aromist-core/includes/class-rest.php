<?php
/**
 * AROMIST Core — REST namespace `aromist/v1`.
 *
 * Routes:
 *   GET  /aromist/v1/stock          — stock/reserved/sellable grams
 *                                     (manage_woocommerce).
 *   POST /aromist/v1/stock/adjust   — stock adjustment with a required
 *                                     reason (manage_woocommerce).
 *   POST /aromist/v1/reservation    — idempotent checkout reservation sync
 *                                     used by assets/js/aromist.js
 *                                     (valid WP REST nonce, session-scoped).
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * REST endpoints of the plugin.
 */
final class AROMIST_REST {

	/**
	 * REST namespace.
	 */
	const ROUTE_NAMESPACE = 'aromist/v1';

	/**
	 * Registers the routes.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Permission callback for the shop-management endpoints.
	 *
	 * @return bool
	 */
	public static function user_can_manage() {
		return current_user_can( 'manage_woocommerce' );
	}

	/**
	 * Registers every route of the namespace.
	 *
	 * @return void
	 */
	public static function register_routes() {
		register_rest_route(
			self::ROUTE_NAMESPACE,
			'/stock',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_stock' ),
					'permission_callback' => array( __CLASS__, 'user_can_manage' ),
					'args'                => array(
						'product_id' => array(
							'type'              => 'integer',
							'required'          => false,
							'sanitize_callback' => 'absint',
						),
					),
				),
			)
		);

		register_rest_route(
			self::ROUTE_NAMESPACE,
			'/stock/adjust',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'adjust_stock' ),
					'permission_callback' => array( __CLASS__, 'user_can_manage' ),
					'args'                => array(
						'product_id' => array(
							'type'              => 'integer',
							'required'          => true,
							'sanitize_callback' => 'absint',
						),
						'set_grams'  => array(
							'type'              => 'integer',
							'required'          => false,
							'sanitize_callback' => 'absint',
						),
						'delta_grams' => array(
							'type'              => 'integer',
							'required'          => false,
							'sanitize_callback' => 'intval',
						),
						'reason'     => array(
							'type'              => 'string',
							'required'          => true,
							'sanitize_callback' => 'sanitize_text_field',
						),
						'note'       => array(
							'type'              => 'string',
							'required'          => false,
							'sanitize_callback' => 'sanitize_text_field',
						),
					),
				),
			)
		);

		register_rest_route(
			self::ROUTE_NAMESPACE,
			'/products',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'get_products' ),
					'permission_callback' => '__return_true',
					'args'                => array(
						'ids' => array(
							'required'          => true,
							'sanitize_callback' => 'sanitize_text_field',
						),
					),
				),
			)
		);

		register_rest_route(
			self::ROUTE_NAMESPACE,
			'/reservation',
			array(
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, 'sync_reservation' ),
					'permission_callback' => '__return_true', // Session-scoped; the WP REST nonce is required inside.
				),
			)
		);
	}

	/**
	 * GET /aromist/v1/stock — one product or every gram product.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function get_stock( $request ) {
		$product_id = absint( $request->get_param( 'product_id' ) );

		if ( $product_id ) {
			if ( 'product' !== get_post_type( $product_id ) ) {
				return new WP_Error(
					'aromist_product_not_found',
					__( 'محصول یافت نشد.', 'aromist-core' ),
					array( 'status' => 404 )
				);
			}

			return rest_ensure_response( self::stock_payload( $product_id ) );
		}

		$products = get_posts(
			array(
				'post_type'      => 'product',
				'post_status'    => 'any',
				'numberposts'    => 200,
				'orderby'        => 'title',
				'order'          => 'ASC',
				'fields'         => 'ids',
				'suppress_filters' => true,
				'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- bounded to gram products.
					array(
						'key'     => AROMIST_Product::META_PRICE_PER_GRAM,
						'compare' => 'EXISTS',
					),
				),
			)
		);

		$items = array();
		foreach ( (array) $products as $id ) {
			$items[] = self::stock_payload( absint( $id ) );
		}

		return rest_ensure_response( $items );
	}

	/**
	 * Builds the stock payload of one product.
	 *
	 * @param int $product_id Product ID.
	 * @return array<string, mixed>
	 */
	private static function stock_payload( $product_id ) {
		$product_id = absint( $product_id );

		return array(
			'product_id'         => $product_id,
			'name'               => get_the_title( $product_id ),
			'price_per_gram'      => AROMIST_Product::get_price_per_gram( $product_id ),
			'stock_grams'         => AROMIST_Inventory::get_stock_grams( $product_id ),
			'reserved_grams'      => AROMIST_Inventory::reserved_grams( $product_id ),
			'sellable_grams'      => AROMIST_Inventory::available_grams( $product_id ),
			'weight_options'      => AROMIST_Product::weight_options(),
			'purchasable_weights' => AROMIST_Product::available_weights( $product_id ),
			'price_per_gram_toman' => AROMIST_Product::get_price_per_gram( $product_id ),
		);
	}

	/**
	 * POST /aromist/v1/stock/adjust — adjust the shared gram balance with a
	 * required reason.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function adjust_stock( $request ) {
		$product_id = absint( $request->get_param( 'product_id' ) );
		$reason     = trim( (string) $request->get_param( 'reason' ) );
		$set_grams  = $request->has_param( 'set_grams' ) ? absint( $request->get_param( 'set_grams' ) ) : null;
		$delta      = (int) $request->get_param( 'delta_grams' );

		if ( null === $set_grams && 0 === $delta ) {
			return new WP_Error(
				'aromist_missing_amount',
				__( 'یکی از مقادیر set_grams یا delta_grams الزامی است.', 'aromist-core' ),
				array( 'status' => 400 )
			);
		}

		$result = AROMIST_Inventory::adjust_stock(
			$product_id,
			$reason,
			array(
				'set'      => $set_grams,
				'delta'    => $delta,
				'admin_id' => get_current_user_id(),
				'note'     => (string) $request->get_param( 'note' ),
			)
		);

		if ( is_wp_error( $result ) ) {
			$error_data = array( 'status' => 400 );
			return new WP_Error( $result->get_error_code(), $result->get_error_message(), $error_data );
		}

		return rest_ensure_response( self::stock_payload( $product_id ) );
	}

	/**
	 * GET /aromist/v1/products?ids=1,2,3 — public product cards by ID.
	 *
	 * Used by the wishlist (IDs live in the visitor's localStorage), so only
	 * published products are returned and nothing private is exposed.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public static function get_products( $request ) {
		$ids = array_filter( array_map( 'absint', explode( ',', (string) $request->get_param( 'ids' ) ) ) );
		$ids = array_slice( array_values( array_unique( $ids ) ), 0, 24 );

		$html  = '';
		$count = 0;

		foreach ( $ids as $id ) {
			if ( 'product' !== get_post_type( $id ) || 'publish' !== get_post_status( $id ) ) {
				continue;
			}

			$card = \Aromist\Core\Frontend\Cards::html( $id );
			if ( '' !== $card ) {
				$html .= $card;
				$count++;
			}
		}

		return rest_ensure_response(
			array(
				'count' => $count,
				'html'  => $html,
			)
		);
	}

	/**
	 * POST /aromist/v1/reservation — idempotent checkout hold sync for the
	 * refresh guard in assets/js/aromist.js. Requires a valid WP REST
	 * nonce; the payload is scoped to the caller's session and cart.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function sync_reservation( $request ) {
		$nonce = $request->get_header( 'X-WP-Nonce' );

		if ( ! is_string( $nonce ) || '' === $nonce || false === wp_verify_nonce( $nonce, 'wp_rest' ) ) {
			return new WP_Error(
				'aromist_rest_forbidden',
				__( 'درخواست غیرمجاز است.', 'aromist-core' ),
				array( 'status' => 403 )
			);
		}

		if ( ! function_exists( 'WC' ) ) {
			return new WP_Error(
				'aromist_woocommerce_inactive',
				__( 'ووکامرس فعال نیست.', 'aromist-core' ),
				array( 'status' => 503 )
			);
		}

		$expires_at = AROMIST_Checkout::sync_reservations();

		return rest_ensure_response(
			array(
				'ok'                => true,
				'expires_at'        => (int) $expires_at,
				'remaining_seconds' => max( 0, (int) $expires_at - time() ),
				'window_seconds'    => AROMIST_Inventory::reservation_window(),
			)
		);
	}
}
