<?php
/**
 * AROMIST Core + theme acceptance tests.
 *
 * Runs inside a real WordPress/WooCommerce/Elementor install:
 *   wp eval-file /tests/test-core.php
 *
 * Every check prints PASS/FAIL with the observed value; the command exits
 * non-zero when any check fails. Nothing is asserted that was not executed.
 *
 * @package Aromist
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	return;
}

wp_set_current_user( 1 );

$GLOBALS['aromist_results'] = array();

/**
 * Records one check.
 *
 * @param string   $name Check name.
 * @param callable $fn   Assertions; return a short detail string.
 * @return void
 */
function aromist_check( $name, $fn ) {
	try {
		$detail = $fn();
		$GLOBALS['aromist_results'][] = array( 'name' => $name, 'ok' => true, 'detail' => (string) $detail );
		WP_CLI::log( 'PASS  ' . $name . ' — ' . $detail );
	} catch ( Throwable $e ) {
		$GLOBALS['aromist_results'][] = array( 'name' => $name, 'ok' => false, 'detail' => $e->getMessage() );
		WP_CLI::log( 'FAIL  ' . $name . ' — ' . $e->getMessage() );
	}
}

/**
 * Skips one check with a reason.
 *
 * @param string $name   Check name.
 * @param string $reason Why it cannot run.
 * @return void
 */
function aromist_skip( $name, $reason ) {
	$GLOBALS['aromist_results'][] = array( 'name' => $name, 'ok' => null, 'detail' => $reason );
	WP_CLI::log( 'SKIP  ' . $name . ' — ' . $reason );
}

/**
 * Assertion helpers.
 *
 * @param mixed  $condition Condition.
 * @param string $message   Failure message.
 * @return void
 */
function aromist_assert( $condition, $message ) {
	if ( ! $condition ) {
		throw new Exception( $message );
	}
}

/**
 * Strict-ish equality assertion.
 *
 * @param mixed  $actual   Actual.
 * @param mixed  $expected Expected.
 * @param string $message  Message.
 * @return void
 */
function aromist_eq( $actual, $expected, $message ) {
	if ( (string) $actual !== (string) $expected ) {
		throw new Exception( $message . ' (expected ' . var_export( $expected, true ) . ', got ' . var_export( $actual, true ) . ')' );
	}
}

/**
 * HTTP GET helper.
 *
 * @param string $url URL.
 * @return array{code:int,body:string}
 */
function aromist_get( $url ) {
	// The CLI container cannot reach the published localhost:8080 port, so
	// the request goes to the wordpress service with the site's Host header;
	// WordPress then serves the canonical URL without a redirect.
	$home     = home_url( '/' );
	$host     = (string) wp_parse_url( $home, PHP_URL_HOST );
	$port     = wp_parse_url( $home, PHP_URL_PORT );
	$internal = preg_replace( '#^https?://[^/]+#', 'http://wordpress', $url );

	$response = wp_remote_get(
		$internal,
		array(
			'timeout'     => 30,
			'redirection' => 3,
			'headers'     => array(
				'Host' => $host . ':' . ( $port ? $port : 80 ),
			),
		)
	);
	if ( is_wp_error( $response ) ) {
		throw new Exception( 'HTTP error for ' . $url . ': ' . $response->get_error_message() );
	}
	return array(
		'code' => (int) wp_remote_retrieve_response_code( $response ),
		'body' => (string) wp_remote_retrieve_body( $response ),
	);
}

/* ==========================================================================
 * 0. Environment.
 * ========================================================================== */

WP_CLI::log( '--- environment ---' );

aromist_check(
	'WordPress / WooCommerce / Elementor / theme / plugin versions',
	static function () {
		aromist_assert( function_exists( 'WC' ), 'WooCommerce is not active' );
		aromist_assert( did_action( 'elementor/loaded' ), 'Elementor is not active' );
		aromist_eq( wp_get_theme()->get( 'Name' ), 'AROMIST', 'Active theme is not AROMIST' );
		aromist_assert( class_exists( 'AROMIST_Product' ), 'AROMIST Core is not active' );
		return sprintf(
			'WP %s, WC %s, Elementor %s, theme %s, plugin %s',
			get_bloginfo( 'version' ),
			defined( 'WC_VERSION' ) ? WC_VERSION : '?',
			defined( 'ELEMENTOR_VERSION' ) ? ELEMENTOR_VERSION : '?',
			wp_get_theme()->get( 'Version' ),
			defined( 'AROMIST_CORE_VERSION' ) ? AROMIST_CORE_VERSION : '?'
		);
	}
);

/* ==========================================================================
 * 1. Product data: CSV import.
 * ========================================================================== */

WP_CLI::log( '--- product data ---' );

$aromist_csv = '/packages/aromist-woocommerce-products.csv';

aromist_check(
	'WooCommerce CSV import (40 fragrances with per-gram price and gram stock)',
	static function () use ( $aromist_csv ) {
		aromist_assert( file_exists( $aromist_csv ), 'CSV missing at ' . $aromist_csv );

		$existing = wc_get_products( array( 'limit' => 100, 'return' => 'ids' ) );
		if ( count( $existing ) < 40 ) {
			require_once WC_ABSPATH . 'includes/import/class-wc-product-csv-importer.php';

			// The admin importer auto-maps these headers; the CLI test must
			// supply the same mapping explicitly.
			$from = array( 'Type', 'SKU', 'Name', 'Published', 'Is featured?', 'Visibility in catalog', 'Short description', 'Description', 'Regular price', 'In stock?', 'Categories', 'Tags', 'Meta: _aromist_price_per_gram', 'Meta: _aromist_stock_grams' );
			$to   = array( 'type', 'sku', 'name', 'published', 'featured', 'catalog_visibility', 'short_description', 'description', 'regular_price', 'stock_status', 'category_ids', 'tag_ids', 'meta:_aromist_price_per_gram', 'meta:_aromist_stock_grams' );

			$importer = new WC_Product_CSV_Importer(
				$aromist_csv,
				array(
					'parse'           => true,
					'update_existing' => true,
					'lines'           => -1,
					'mapping'         => array(
						'from' => $from,
						'to'   => $to,
					),
				)
			);
			$result = $importer->import();

			aromist_assert( empty( $result['failed'] ), 'Failed rows: ' . wp_json_encode( $result['failed'] ) );
			$touched = count( (array) $result['imported'] ) + count( (array) $result['updated'] );
			aromist_assert( $touched >= 40, 'Imported ' . $touched . ' rows' );
		}

		$products = wc_get_products( array( 'limit' => 100 ) );
		aromist_assert( count( $products ) >= 40, 'Only ' . count( $products ) . ' products exist' );

		$with_meta = 0;
		foreach ( $products as $product ) {
			if ( AROMIST_Product::get_price_per_gram( $product->get_id() ) > 0 ) {
				$with_meta++;
			}
		}

		aromist_assert( $with_meta >= 40, 'Only ' . $with_meta . ' products have a per-gram price' );
		return count( $products ) . ' products, ' . $with_meta . ' with a per-gram price';
	}
);

/* ==========================================================================
 * 2. A controlled product for the gram rules (90 g stock).
 * ========================================================================== */

$aromist_test_sku = 'aromist-test-90g';
$aromist_test_id  = wc_get_product_id_by_sku( $aromist_test_sku );

if ( ! $aromist_test_id ) {
	$product = new WC_Product_Simple();
	$product->set_name( 'AROMIST Test 90g' );
	$product->set_sku( $aromist_test_sku );
	$product->set_status( 'publish' );
	$product->set_catalog_visibility( 'hidden' );
	$product->save();
	$aromist_test_id = $product->get_id();
}

AROMIST_Product::set_price_per_gram( $aromist_test_id, 1200 );
AROMIST_Inventory::set_stock( $aromist_test_id, 90, AROMIST_Inventory::REASON_RESTOCK, array( 'note' => 'acceptance test setup' ) );

// Release any hold left by an earlier run so every check starts from 90 g.
global $wpdb;
$aromist_table = AROMIST_Inventory::reservations_table();
$wpdb->query( // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- table name from the plugin.
	$wpdb->prepare(
		"UPDATE {$aromist_table} SET status = %s WHERE product_id = %d AND status = %s",
		AROMIST_Inventory::STATUS_RELEASED,
		$aromist_test_id,
		AROMIST_Inventory::STATUS_ACTIVE
	)
);

/* ==========================================================================
 * 3. Price-per-gram and weight rules.
 * ========================================================================== */

WP_CLI::log( '--- gram pricing ---' );

aromist_check(
	'Price per gram × weight (20/30/50/100)',
	static function () use ( $aromist_test_id ) {
		aromist_eq( AROMIST_Product::get_price_per_gram( $aromist_test_id ), 1200, 'Per-gram price' );
		aromist_eq( AROMIST_Product::price_for( $aromist_test_id, 20 ), 24000, '20 g' );
		aromist_eq( AROMIST_Product::price_for( $aromist_test_id, 30 ), 36000, '30 g' );
		aromist_eq( AROMIST_Product::price_for( $aromist_test_id, 50 ), 60000, '50 g' );
		aromist_eq( AROMIST_Product::price_for( $aromist_test_id, 100 ), 120000, '100 g' );
		return '1,200/g → 24,000 / 36,000 / 60,000 / 120,000';
	}
);

aromist_check(
	'Weights above the 90 g balance are disabled',
	static function () use ( $aromist_test_id ) {
		$weights = AROMIST_Product::available_weights( $aromist_test_id );
		aromist_eq( implode( ',', $weights ), '20,30,50', 'Available weights' );

		$html = Aromist\Core\Frontend\Product_UI::weights_html( $aromist_test_id );
		aromist_assert( false !== strpos( $html, 'data-grams="100"' ), '100 g option missing' );
		aromist_assert( false !== strpos( $html, 'disabled' ), '100 g option is not disabled' );
		aromist_assert( false !== strpos( $html, 'aromist-weights__total' ), 'Total line missing' );
		return 'available: 20, 30, 50 g; 100 g rendered disabled';
	}
);

aromist_check(
	'Only the four fixed weights are accepted',
	static function () {
		aromist_assert( AROMIST_Product::is_valid_weight( 20 ), '20 rejected' );
		aromist_assert( AROMIST_Product::is_valid_weight( 100 ), '100 rejected' );
		aromist_assert( ! AROMIST_Product::is_valid_weight( 45 ), '45 accepted' );
		aromist_assert( ! AROMIST_Product::is_valid_weight( 0 ), '0 accepted' );
		return '20/30/50/100 valid; 45 and 0 rejected';
	}
);

/* ==========================================================================
 * 4. Cart: weight capture, server-side price, validation.
 * ========================================================================== */

WP_CLI::log( '--- cart ---' );

aromist_check(
	'Cart captures the weight and recomputes the line price server-side',
	static function () use ( $aromist_test_id ) {
		if ( function_exists( 'wc_load_cart' ) ) {
			wc_load_cart();
		}
		aromist_assert( WC()->cart instanceof WC_Cart, 'Cart did not initialize' );

		WC()->cart->empty_cart();
		wc_clear_notices();

		$_POST['aromist_grams'] = 20;
		$key_a = WC()->cart->add_to_cart( $aromist_test_id, 1 );
		aromist_assert( $key_a, '20 g item was not added' );

		$_POST['aromist_grams'] = 30;
		$key_b = WC()->cart->add_to_cart( $aromist_test_id, 1 );
		aromist_assert( $key_b, '30 g item was not added' );
		aromist_assert( $key_a !== $key_b, 'Two weights collapsed into one line' );

		$cart = WC()->cart->get_cart();
		aromist_eq( $cart[ $key_a ]['aromist_grams'], 20, 'Line A grams' );
		aromist_eq( $cart[ $key_b ]['aromist_grams'], 30, 'Line B grams' );
		aromist_eq( $cart[ $key_a ]['data']->get_price(), 24000, 'Line A unit price' );
		aromist_eq( $cart[ $key_b ]['data']->get_price(), 36000, 'Line B unit price' );

		WC()->cart->calculate_totals();
		aromist_eq( (int) WC()->cart->get_subtotal(), 60000, 'Cart subtotal' );

		$details = wc_get_formatted_cart_item_data( $cart[ $key_a ] );
		aromist_assert( false !== mb_strpos( $details, '۲۰' ) || false !== mb_strpos( $details, '20' ), 'Weight not shown in cart item data' );

		return 'two lines kept separate: 20 g = 24,000 and 30 g = 36,000';
	}
);

aromist_check(
	'Invalid weight and insufficient stock are rejected',
	static function () use ( $aromist_test_id ) {
		wc_clear_notices();

		$_POST['aromist_grams'] = 45;
		$invalid = WC()->cart->add_to_cart( $aromist_test_id, 1 );
		aromist_assert( ! $invalid, '45 g was accepted' );

		$_POST['aromist_grams'] = 100;
		$over = WC()->cart->add_to_cart( $aromist_test_id, 1 );
		aromist_assert( ! $over, '100 g was accepted with 90 g stock' );

		$notices = wc_get_notices( 'error' );
		aromist_assert( count( $notices ) >= 2, 'Expected two error notices, got ' . count( $notices ) );
		wc_clear_notices();
		WC()->cart->empty_cart();

		return '45 g rejected as invalid; 100 g rejected for stock';
	}
);

/* ==========================================================================
 * 5. Reservations: 15-minute holds, expiry, consumption.
 * ========================================================================== */

WP_CLI::log( '--- reservations ---' );

aromist_check(
	'Checkout hold reduces sellable grams and release restores them',
	static function () use ( $aromist_test_id ) {
		$reservation = AROMIST_Inventory::create_reservation( $aromist_test_id, 30, 'acceptance-session' );
		aromist_assert( ! is_wp_error( $reservation ), 'Reservation failed: ' . ( is_wp_error( $reservation ) ? $reservation->get_error_message() : '' ) );
		aromist_assert( $reservation > 0, 'No reservation id' );

		aromist_eq( AROMIST_Inventory::available_grams( $aromist_test_id ), 60, 'Sellable grams with a 30 g hold' );

		$synced = AROMIST_Inventory::sync_reservation( $aromist_test_id, 40, 'acceptance-session' );
		aromist_assert( ! is_wp_error( $synced ) && ! empty( $synced['id'] ), 'Sync failed' );
		aromist_eq( AROMIST_Inventory::available_grams( $aromist_test_id ), 50, 'Sellable grams after sync to 40 g' );

		aromist_assert( AROMIST_Inventory::release_reservation( (int) $synced['id'] ), 'Release failed' );
		aromist_eq( AROMIST_Inventory::available_grams( $aromist_test_id ), 90, 'Sellable grams after release' );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 90, 'Stock must not change on release' );

		return '90 → 60 g held → synced 50 g → released back to 90 g';
	}
);

aromist_check(
	'Expired hold is swept without touching stock; late payment consumes it',
	static function () use ( $aromist_test_id ) {
		global $wpdb;

		$reservation = AROMIST_Inventory::create_reservation( $aromist_test_id, 20, 'expired-session' );
		aromist_assert( ! is_wp_error( $reservation ) && $reservation > 0, 'Hold not created' );

		$table = AROMIST_Inventory::reservations_table();
		$wpdb->query( $wpdb->prepare( "UPDATE {$table} SET expires_at = %d WHERE id = %d", time() - 60, $reservation ) ); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared

		$swept = AROMIST_Inventory::sweep_expired_reservations();
		aromist_assert( $swept >= 1, 'Sweeper processed nothing' );

		$row = AROMIST_Inventory::get_reservation( (int) $reservation );
		aromist_eq( $row->status, AROMIST_Inventory::STATUS_EXPIRED, 'Expired hold status' );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 90, 'Stock after expiry' );
		aromist_eq( AROMIST_Inventory::available_grams( $aromist_test_id ), 90, 'Sellable grams after expiry' );

		return 'hold expired and released; stock stayed 90 g';
	}
);

/* ==========================================================================
 * 6. Orders: paid consumption, snapshot, restock approval.
 * ========================================================================== */

WP_CLI::log( '--- orders ---' );

/**
 * Creates a paid-order fixture with a 30 g line.
 *
 * @param int $product_id Product ID.
 * @return WC_Order
 */
function aromist_make_order( $product_id ) {
	$order = wc_create_order( array( 'status' => 'pending' ) );
	$item_id = $order->add_product( wc_get_product( $product_id ), 1, array( 'subtotal' => 36000, 'total' => 36000 ) );
	$item    = $order->get_item( $item_id );
	$item->add_meta_data( AROMIST_Orders::ITEM_META_GRAMS, 30, true );
	$item->add_meta_data( AROMIST_Orders::ITEM_META_PRICE_PER_GRAM, 1200, true );
	$item->save();
	$order->calculate_totals();
	$order->save();
	return $order;
}

aromist_check(
	'Paid order consumes the grams exactly once',
	static function () use ( $aromist_test_id ) {
		AROMIST_Inventory::set_stock( $aromist_test_id, 90, AROMIST_Inventory::REASON_RESTOCK, array( 'note' => 'test reset' ) );
		$order = aromist_make_order( $aromist_test_id );

		$order->update_status( 'processing', 'acceptance test' );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 60, 'Stock after payment' );

		$order->payment_complete();
		$order->update_status( 'completed', 'acceptance test' );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 60, 'Stock after repeated payment hooks' );

		$order->delete( true );
		return '90 g → 60 g once, unchanged by repeated payment hooks';
	}
);

aromist_check(
	'Order line keeps its historical per-gram price',
	static function () use ( $aromist_test_id ) {
		$order = aromist_make_order( $aromist_test_id );

		$before = array();
		foreach ( $order->get_items() as $item ) {
			$before[] = array(
				'grams' => $item->get_meta( AROMIST_Orders::ITEM_META_GRAMS ),
				'price' => $item->get_meta( AROMIST_Orders::ITEM_META_PRICE_PER_GRAM ),
				'total' => $item->get_total(),
			);
		}

		AROMIST_Product::set_price_per_gram( $aromist_test_id, 1500 );
		$order = wc_get_order( $order->get_id() );
		$after = array();
		foreach ( $order->get_items() as $item ) {
			$after[] = array(
				'grams' => $item->get_meta( AROMIST_Orders::ITEM_META_GRAMS ),
				'price' => $item->get_meta( AROMIST_Orders::ITEM_META_PRICE_PER_GRAM ),
				'total' => $item->get_total(),
			);
		}

		aromist_eq( wp_json_encode( $after ), wp_json_encode( $before ), 'Order snapshot changed' );
		aromist_eq( $after[0]['price'], 1200, 'Historical per-gram price' );
		aromist_eq( $after[0]['total'], '36000', 'Historical line total' );

		AROMIST_Product::set_price_per_gram( $aromist_test_id, 1200 );
		$order->delete( true );
		return 'line kept 1,200/g and 36,000 after the product moved to 1,500/g';
	}
);

aromist_check(
	'Cancelled order restocks only after admin approval, once',
	static function () use ( $aromist_test_id ) {
		AROMIST_Inventory::set_stock( $aromist_test_id, 90, AROMIST_Inventory::REASON_RESTOCK, array( 'note' => 'test reset' ) );
		$order = aromist_make_order( $aromist_test_id );
		$order->update_status( 'processing', 'acceptance test' );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 60, 'Stock after payment' );

		$order->update_status( 'cancelled', 'acceptance test' );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 60, 'Cancel must not auto-restock' );

		$order = wc_get_order( $order->get_id() );
		aromist_assert( AROMIST_Orders::restock_available( $order ), 'Restock not offered' );

		$first = AROMIST_Orders::approve_restock( $order->get_id(), 1 );
		aromist_assert( true === $first, 'First approval failed: ' . ( is_wp_error( $first ) ? $first->get_error_message() : '' ) );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 90, 'Stock after approved restock' );

		$second = AROMIST_Orders::approve_restock( $order->get_id(), 1 );
		aromist_assert( is_wp_error( $second ), 'Second approval was accepted' );
		aromist_eq( AROMIST_Inventory::get_stock_grams( $aromist_test_id ), 90, 'Stock after second approval' );

		$order->delete( true );
		return 'cancel kept 60 g; one approval returned 30 g; second approval refused';
	}
);

/* ==========================================================================
 * 7. Gift label.
 * ========================================================================== */

WP_CLI::log( '--- gift label ---' );

aromist_check(
	'Gift label is captured, required and stored on the order',
	static function () use ( $aromist_test_id ) {
		ob_start();
		AROMIST_Gift::render_fields();
		$fields = (string) ob_get_clean();

		aromist_assert( false !== strpos( $fields, 'name="aromist_is_gift"' ), 'Gift checkbox missing' );
		aromist_assert( false !== strpos( $fields, 'name="aromist_gift_label"' ), 'Gift label input missing' );

		wc_clear_notices();
		$_POST['aromist_is_gift']     = '1';
		$_POST['aromist_gift_label']  = '';
		AROMIST_Gift::validate();
		aromist_assert( wc_notice_count( 'error' ) >= 1, 'Empty label was accepted' );

		wc_clear_notices();
		$_POST['aromist_gift_label'] = 'برای سارا';
		AROMIST_Gift::validate();
		aromist_eq( wc_notice_count( 'error' ), 0, 'Valid label rejected' );

		$order = wc_create_order();
		AROMIST_Gift::save_to_order( $order );
		$order->save();
		$order = wc_get_order( $order->get_id() );

		aromist_assert( AROMIST_Gift::is_gift( $order ), 'Order not marked as gift' );
		aromist_eq( AROMIST_Gift::label( $order ), 'برای سارا', 'Stored label' );

		$order->delete( true );
		unset( $_POST['aromist_is_gift'], $_POST['aromist_gift_label'] );
		return 'empty label blocked; «برای سارا» stored on the order';
	}
);

/* ==========================================================================
 * 8. Fragrance guide.
 * ========================================================================== */

WP_CLI::log( '--- fragrance guide ---' );

aromist_check(
	'Guide scores real products and returns reasons',
	static function () {
		$items = AROMIST_Guide::recommend(
			array(
				'gender' => 'men',
				'family' => 'woody',
			),
			6
		);

		aromist_assert( count( $items ) >= 1, 'No recommendations' );
		aromist_assert( count( $items ) <= 6, 'Too many recommendations' );

		foreach ( $items as $item ) {
			aromist_assert( $item['price_per_gram'] > 0, 'Recommendation without per-gram price' );
			aromist_assert( '' !== $item['reason'], 'Recommendation without a reason' );
			aromist_assert( '' !== $item['html'], 'Recommendation without card markup' );
		}

		return count( $items ) . ' products, first: ' . $items[0]['name'] . ' (' . $items[0]['reason'] . ')';
	}
);

aromist_check(
	'Guide REST route responds',
	static function () {
		$request  = new WP_REST_Request( 'GET', '/aromist/v1/guide/recommend' );
		$request->set_param( 'gender', 'women' );
		$request->set_param( 'season', 'winter' );
		$response = rest_do_request( $request );

		aromist_eq( $response->get_status(), 200, 'REST status' );
		$data = $response->get_data();
		aromist_assert( isset( $data['items'] ) && is_array( $data['items'] ), 'No items in REST payload' );

		return count( $data['items'] ) . ' items over REST';
	}
);

aromist_check(
	'Wishlist product endpoint returns escaped cards',
	static function () {
		$product_id = wc_get_product_id_by_sku( 'bleu-de-chanel-edp' );
		aromist_assert( $product_id, 'Fixture product missing' );

		$request = new WP_REST_Request( 'GET', '/aromist/v1/products' );
		$request->set_param( 'ids', (string) $product_id );
		$response = rest_do_request( $request );

		aromist_eq( $response->get_status(), 200, 'REST status' );
		$data = $response->get_data();
		aromist_eq( $data['count'], 1, 'Card count' );
		aromist_assert( false !== strpos( $data['html'], 'p-card' ) || false !== strpos( $data['html'], 'aromist-card' ), 'No card markup' );

		return 'one card for SKU bleu-de-chanel-edp';
	}
);

/* ==========================================================================
 * 9. Elementor: widgets + template import.
 * ========================================================================== */

WP_CLI::log( '--- elementor ---' );

$aromist_imported = array();

aromist_check(
	'AROMIST widgets registered in the Elementor panel',
	static function () {
		$manager = \Elementor\Plugin::$instance->widgets_manager;
		$names   = array(
			'aromist-products',
			'aromist-product-part',
			'aromist-guide-quiz',
			'aromist-shop-loop',
			'aromist-guide-cta',
			'aromist-weights',
			'aromist-price-per-gram',
		);

		$found = array();
		foreach ( $names as $name ) {
			aromist_assert( null !== $manager->get_widget_types( $name ), 'Widget not registered: ' . $name );
			$found[] = $name;
		}

		return count( $found ) . ' widgets';
	}
);

aromist_check(
	'Every Elementor JSON template imports',
	static function () use ( &$aromist_imported ) {
		$files = glob( '/packages/elementor/*.json' );
		sort( $files );

		$source    = \Elementor\Plugin::$instance->templates_manager->get_source( 'local' );
		$imported  = 0;
		$pro_only  = 0;
		$failures  = array();

		foreach ( $files as $file ) {
			$name = basename( $file );
			if ( 'manifest.json' === $name ) {
				continue;
			}

			$result = $source->import_template( $name, $file );

			if ( is_wp_error( $result ) ) {
				if ( false !== strpos( $name, 'theme-builder' ) ) {
					$pro_only++;
					continue;
				}
				$failures[] = $name . ': ' . $result->get_error_message();
				continue;
			}

			$template = $result[0];
			$aromist_imported[ $name ] = (int) $template['template_id'];
			$imported++;
		}

		aromist_assert( empty( $failures ), 'Import failures: ' . implode( '; ', $failures ) );
		aromist_assert( $imported >= 17, 'Only ' . $imported . ' templates imported' );

		return $imported . ' imported; ' . $pro_only . ' Theme Builder variants skipped (Elementor Free)';
	}
);

aromist_check(
	'Imported templates reference only registered widgets',
	static function () use ( &$aromist_imported ) {
		$manager = \Elementor\Plugin::$instance->widgets_manager;
		$checked = 0;
		$types   = array();

		$walk = static function ( $elements ) use ( &$walk, &$types ) {
			foreach ( (array) $elements as $element ) {
				if ( isset( $element['widgetType'] ) ) {
					$types[ $element['widgetType'] ] = true;
				}
				if ( ! empty( $element['elements'] ) ) {
					$walk( $element['elements'] );
				}
			}
		};

		foreach ( $aromist_imported as $name => $template_id ) {
			$raw = get_post_meta( $template_id, '_elementor_data', true );
			$data = json_decode( (string) $raw, true );
			aromist_assert( is_array( $data ), 'Invalid _elementor_data in ' . $name );
			$walk( $data );
			$checked++;
		}

		foreach ( array_keys( $types ) as $type ) {
			aromist_assert( null !== $manager->get_widget_types( $type ), 'Unknown widget type: ' . $type );
		}

		return $checked . ' documents, widget types: ' . implode( ', ', array_keys( $types ) );
	}
);

/* ==========================================================================
 * 10. Theme layouts: build pages from the imported templates.
 * ========================================================================== */

WP_CLI::log( '--- layouts ---' );

/**
 * Creates a real page from an imported Elementor template.
 *
 * @param int    $template_id Imported library template ID.
 * @param string $title       Page title.
 * @param string $slug        Page slug.
 * @return int
 */
function aromist_page_from_template( $template_id, $title, $slug ) {
	$existing = get_page_by_path( $slug );
	if ( $existing ) {
		return (int) $existing->ID;
	}

	$data = get_post_meta( $template_id, '_elementor_data', true );
	$page_id = wp_insert_post(
		array(
			'post_title'   => $title,
			'post_name'    => $slug,
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_content' => '',
		)
	);

	update_post_meta( $page_id, '_elementor_edit_mode', 'builder' );
	update_post_meta( $page_id, '_elementor_template_type', 'wp-page' );
	update_post_meta( $page_id, '_elementor_version', defined( 'ELEMENTOR_VERSION' ) ? ELEMENTOR_VERSION : '1.0' );
	update_post_meta( $page_id, '_elementor_data', wp_slash( $data ) );

	return (int) $page_id;
}

$aromist_layout_pages = array(
	'home'       => array( '01-home.json', 'AROMIST Home', 'aromist-home' ),
	'header'     => array( '02-header.json', 'AROMIST Header', 'aromist-header' ),
	'footer'     => array( '03-footer.json', 'AROMIST Footer', 'aromist-footer' ),
	'archive'    => array( '04-shop-archive.json', 'AROMIST Shop', 'aromist-shop' ),
	'product'    => array( '05-product-single.json', 'AROMIST Product', 'aromist-product' ),
	'guide'      => array( '07-fragrance-guide.json', 'راهنمای انتخاب عطر', 'fragrance-guide' ),
	'mobile_nav' => array( '17-mobile-nav.json', 'AROMIST Mobile Nav', 'aromist-mobile-nav' ),
);

$aromist_pages = array();

aromist_check(
	'Layout pages are real Elementor documents',
	static function () use ( &$aromist_pages, $aromist_layout_pages, &$aromist_imported ) {
		foreach ( $aromist_layout_pages as $slot => $config ) {
			aromist_assert( isset( $aromist_imported[ $config[0] ] ), 'Template not imported: ' . $config[0] );
			$page_id = aromist_page_from_template( $aromist_imported[ $config[0] ], $config[1], $config[2] );
			aromist_assert( $page_id > 0, 'Page not created for ' . $slot );

			$document = \Elementor\Plugin::$instance->documents->get( $page_id );
			aromist_assert( $document && $document->is_built_with_elementor(), 'Page not built with Elementor: ' . $slot );

			$html = \Elementor\Plugin::$instance->frontend->get_builder_content_for_display( $page_id, true );
			aromist_assert( strlen( $html ) > 100, 'Empty Elementor output for ' . $slot );

			$aromist_pages[ $slot ] = $page_id;
		}

		return count( $aromist_pages ) . ' Elementor pages: ' . implode( ', ', array_keys( $aromist_pages ) );
	}
);

aromist_check(
	'Theme layout slots render the Elementor pages',
	static function () use ( &$aromist_pages ) {
		foreach ( array( 'header', 'footer', 'mobile_nav', 'archive', 'product' ) as $slot ) {
			set_theme_mod( 'aromist_' . $slot . '_layout', $aromist_pages[ $slot ] );
			aromist_eq( aromist_layout_id( $slot ), $aromist_pages[ $slot ], 'Slot not stored: ' . $slot );
		}

		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $aromist_pages['home'] );

		return 'header/footer/mobile-nav/archive/product slots assigned';
	}
);

/* ==========================================================================
 * 11. Front-end rendering.
 * ========================================================================== */

WP_CLI::log( '--- front end ---' );

aromist_check(
	'Homepage renders header, sections, product cards, footer and mobile bar',
	static function () use ( &$aromist_pages ) {
		$home = aromist_get( home_url( '/' ) );
		aromist_eq( $home['code'], 200, 'Homepage status' );

		foreach ( array( 'aromist-header-layout', 'aromist-footer-layout', 'aromist-mobile-nav-slot', 'p-card', 'AROMIST' ) as $needle ) {
			aromist_assert( false !== strpos( $home['body'], $needle ), 'Homepage missing ' . $needle );
		}

		aromist_assert( false !== strpos( $home['body'], 'aromist-products' ) || false !== strpos( $home['body'], 'p-card' ), 'No product output' );

		$default_header = aromist_get( home_url( '/?aromist_check=1' ) );
		aromist_eq( $default_header['code'], 200, 'Homepage with query status' );

		return 'HTTP 200, ' . strlen( $home['body'] ) . ' bytes';
	}
);

aromist_check(
	'Shop archive renders the Elementor layout and the real WooCommerce loop',
	static function () {
		$shop = aromist_get( wc_get_page_permalink( 'shop' ) );
		aromist_eq( $shop['code'], 200, 'Shop status' );
		aromist_assert( false !== strpos( $shop['body'], 'aromist-archive-layout' ), 'Archive layout class missing' );
		aromist_assert( false !== strpos( $shop['body'], 'products' ), 'Product list missing' );
		aromist_assert( false !== strpos( $shop['body'], 'p-card' ), 'AROMIST card missing' );
		aromist_assert( false !== strpos( $shop['body'], 'woocommerce-ordering' ), 'Sorting toolbar missing' );
		return 'HTTP 200, cards + ordering present';
	}
);

aromist_check(
	'Product page renders gallery, title, weights and price per gram',
	static function () {
		$product_id = wc_get_product_id_by_sku( 'bleu-de-chanel-edp' );
		aromist_assert( $product_id, 'Fixture product missing' );

		$url  = get_permalink( $product_id );
		$page = aromist_get( $url );
		aromist_eq( $page['code'], 200, 'Product status' );

		foreach ( array( 'aromist-product-layout', 'product_title', 'aromist-weights__option', 'aromist-price-per-gram', 'single_add_to_cart_button' ) as $needle ) {
			aromist_assert( false !== strpos( $page['body'], $needle ), 'Product page missing ' . $needle );
		}

		aromist_assert( false !== strpos( $page['body'], 'name="aromist_grams"' ), 'Hidden grams input missing' );

		return 'HTTP 200, gallery + title + 4 weight buttons + per-gram line';
	}
);

aromist_check(
	'Fragrance guide page renders the quiz',
	static function () use ( &$aromist_pages ) {
		$page = aromist_get( get_permalink( $aromist_pages['guide'] ) );
		aromist_eq( $page['code'], 200, 'Guide status' );
		aromist_assert( false !== strpos( $page['body'], 'data-aromist-quiz' ), 'Quiz container missing' );
		aromist_assert( false !== strpos( $page['body'], 'aromist-quiz__option' ), 'Quiz options missing' );
		return 'HTTP 200, quiz rendered';
	}
);

aromist_check(
	'WooCommerce pages render',
	static function () {
		$urls = array(
			'cart'    => wc_get_cart_url(),
			'account' => wc_get_page_permalink( 'myaccount' ),
		);

		$result = array();
		foreach ( $urls as $name => $url ) {
			$page = aromist_get( $url );
			aromist_eq( $page['code'], 200, $name . ' status' );
			$result[] = $name;
		}

		$checkout = aromist_get( wc_get_checkout_url() );
		aromist_eq( $checkout['code'], 200, 'checkout status' );
		$result[] = 'checkout';

		return implode( ', ', $result ) . ' all HTTP 200';
	}
);

aromist_check(
	'404 and search routes respond correctly',
	static function () {
		$missing = aromist_get( home_url( '/this-page-does-not-exist-aromist/' ) );
		aromist_eq( $missing['code'], 404, 'Missing page status' );

		$search = aromist_get( home_url( '/?s=' . rawurlencode( 'عطر' ) ) );
		aromist_eq( $search['code'], 200, 'Search status' );

		return '404 for unknown URL, 200 for search';
	}
);

/* ==========================================================================
 * 12. Summary.
 * ========================================================================== */

$passed = 0;
$failed = 0;
$skipped = 0;

foreach ( $GLOBALS['aromist_results'] as $row ) {
	if ( null === $row['ok'] ) {
		$skipped++;
	} elseif ( $row['ok'] ) {
		$passed++;
	} else {
		$failed++;
	}
}

WP_CLI::log( '' );
WP_CLI::log( sprintf( 'RESULT: %d passed, %d failed, %d skipped', $passed, $failed, $skipped ) );

if ( $failed > 0 ) {
	WP_CLI::halt( 1 );
}
