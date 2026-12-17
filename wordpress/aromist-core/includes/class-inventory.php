<?php
/**
 * AROMIST Core — inventory: gram ledger, reservations and expiry sweeper.
 *
 * Two custom tables are created with dbDelta() on activation:
 *   {prefix}aromist_reservations — the 15-minute checkout holds;
 *   {prefix}aromist_ledger       — the append-only audit trail of every
 *                                  gram movement of the shared balance.
 *
 * Reservation lifecycle:
 *   ACTIVE   → CONSUMED   a paid order consumes its hold exactly once
 *                          (guarded UPDATE ... WHERE status = 'ACTIVE');
 *   ACTIVE   → EXPIRED    the cron sweeper released it — but only after
 *                          checking the real payment state of the order,
 *                          so a paid order never loses its grams;
 *   ACTIVE   → RELEASED   replaced by a re-sync (different weight / cart)
 *                          or removed from the cart.
 *
 * Timestamps are UTC unix epochs (BIGINT), so the countdown pill, WP-Cron
 * and wp_date() all agree without timezone arithmetic.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Gram inventory: ledger, reservations, expiry sweeper.
 */
final class AROMIST_Inventory {

	/**
	 * Reservation status: holding grams.
	 */
	const STATUS_ACTIVE = 'ACTIVE';

	/**
	 * Reservation status: consumed by a paid order.
	 */
	const STATUS_CONSUMED = 'CONSUMED';

	/**
	 * Reservation status: expired (grams released by the sweeper).
	 */
	const STATUS_EXPIRED = 'EXPIRED';

	/**
	 * Reservation status: released (superseded or cart emptied).
	 */
	const STATUS_RELEASED = 'RELEASED';

	/**
	 * Ledger reason: grams consumed by a paid order.
	 */
	const REASON_PURCHASE = 'purchase';

	/**
	 * Ledger reason: paid order whose hold had already expired.
	 */
	const REASON_LATE_PURCHASE = 'late-purchase';

	/**
	 * Ledger reason: admin-approved restock of a cancelled/refunded order.
	 */
	const REASON_RESTOCK = 'restock';

	/**
	 * Ledger reason: manual adjustment from the inventory screen / REST.
	 */
	const REASON_ADJUST = 'adjust';

	/**
	 * Ledger reason: stock edited on the product edit screen.
	 */
	const REASON_EDIT = 'product-edit';

	/**
	 * Default checkout hold, in seconds (15 minutes).
	 */
	const RESERVATION_WINDOW = 900;

	/**
	 * Full table name of the reservations table.
	 *
	 * @return string
	 */
	public static function reservations_table() {
		global $wpdb;
		return $wpdb->prefix . 'aromist_reservations';
	}

	/**
	 * Full table name of the ledger table.
	 *
	 * @return string
	 */
	public static function ledger_table() {
		global $wpdb;
		return $wpdb->prefix . 'aromist_ledger';
	}

	/**
	 * Creates/updates the custom tables via dbDelta(). Safe to re-run.
	 *
	 * @return void
	 */
	public static function create_tables() {
		global $wpdb;

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';

		$charset_collate = $wpdb->get_charset_collate();
		$reservations    = self::reservations_table();
		$ledger          = self::ledger_table();

		$sql = "CREATE TABLE {$reservations} (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			product_id BIGINT UNSIGNED NOT NULL,
			grams INT NOT NULL DEFAULT 0,
			status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
			session_key VARCHAR(64) NOT NULL DEFAULT '',
			user_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			order_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			expires_at BIGINT UNSIGNED NOT NULL DEFAULT 0,
			created_at BIGINT UNSIGNED NOT NULL DEFAULT 0,
			updated_at BIGINT UNSIGNED NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			KEY product_status (product_id, status),
			KEY session_key (session_key),
			KEY order_id (order_id),
			KEY expires_at (expires_at)
		) {$charset_collate};
		CREATE TABLE {$ledger} (
			id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
			product_id BIGINT UNSIGNED NOT NULL,
			change_grams INT NOT NULL DEFAULT 0,
			balance_after INT NOT NULL DEFAULT 0,
			reason VARCHAR(64) NOT NULL DEFAULT '',
			order_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			reservation_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			admin_id BIGINT UNSIGNED NOT NULL DEFAULT 0,
			note TEXT NULL,
			created_at BIGINT UNSIGNED NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			KEY product_id (product_id),
			KEY order_id (order_id),
			KEY created_at (created_at)
		) {$charset_collate};";

		dbDelta( $sql );
	}

	/**
	 * The checkout hold window in seconds, filterable.
	 *
	 * @return int
	 */
	public static function reservation_window() {
		return max( 60, (int) apply_filters( 'aromist_reservation_window', self::RESERVATION_WINDOW ) );
	}

	/* ---------------------------------------------------------------------
	 * Ledger.
	 * ------------------------------------------------------------------- */

	/**
	 * Appends one movement to the audit ledger. Every write to the shared
	 * balance must go through this method.
	 *
	 * @param int    $product_id     Product ID.
	 * @param int    $change         Signed gram change of this movement.
	 * @param int    $balance_after  Balance in grams after the movement.
	 * @param string $reason         Machine reason (see the REASON_* constants).
	 * @param array  $args           {
	 *     @type int    $order_id       Order ID (0 = none).
	 *     @type int    $reservation_id Reservation ID (0 = none).
	 *     @type int    $admin_id       Admin user ID (0 = system).
	 *     @type string $note           Free-form note.
	 * }
	 * @return int Inserted ledger row ID (0 on failure).
	 */
	public static function record( $product_id, $change, $balance_after, $reason, $args = array() ) {
		global $wpdb;

		$args = wp_parse_args(
			$args,
			array(
				'order_id'       => 0,
				'reservation_id' => 0,
				'admin_id'       => 0,
				'note'           => '',
			)
		);

		$now  = time();
		$note = sanitize_text_field( (string) $args['note'] );

		$wpdb->insert( // phpcs:ignore WordPress.DB -- values are prepared by $wpdb->insert().
			self::ledger_table(),
			array(
				'product_id'     => absint( $product_id ),
				'change_grams'   => (int) $change,
				'balance_after'  => (int) $balance_after,
				'reason'         => substr( sanitize_key( $reason ), 0, 64 ),
				'order_id'       => absint( $args['order_id'] ),
				'reservation_id' => absint( $args['reservation_id'] ),
				'admin_id'       => absint( $args['admin_id'] ),
				'note'           => '' !== $note ? $note : null,
				'created_at'     => $now,
			),
			array( '%d', '%d', '%d', '%s', '%d', '%d', '%d', '%s', '%d' )
		);

		return absint( $wpdb->insert_id );
	}

	/**
	 * Ledger rows, newest first, for the admin screen.
	 *
	 * @param int $per_page Rows per page.
	 * @param int $offset   Query offset.
	 * @return object[] Database rows.
	 */
	public static function get_ledger_rows( $per_page = 30, $offset = 0 ) {
		global $wpdb;

		$table = self::ledger_table();

		// phpcs:disable WordPress.DB.PreparedSQL.NotPrepared -- table name is built from $wpdb->prefix, ints are absint'd.
		return (array) $wpdb->get_results(
			$wpdb->prepare( "SELECT * FROM {$table} ORDER BY id DESC LIMIT %d OFFSET %d", absint( $per_page ), absint( $offset ) )
		);
		// phpcs:enable
	}

	/**
	 * Total ledger row count (for pagination).
	 *
	 * @return int
	 */
	public static function get_ledger_count() {
		global $wpdb;

		$table = self::ledger_table();

		return absint( $wpdb->get_var( "SELECT COUNT( id ) FROM {$table}" ) ); // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- static table name.
	}

	/* ---------------------------------------------------------------------
	 * Shared balance.
	 * ------------------------------------------------------------------- */

	/**
	 * Current shared balance in grams.
	 *
	 * @param int $product_id Product ID.
	 * @return int
	 */
	public static function get_stock_grams( $product_id ) {
		$product_id = absint( $product_id );
		if ( ! $product_id ) {
			return 0;
		}

		return absint( get_post_meta( $product_id, AROMIST_Product::META_STOCK_GRAMS, true ) );
	}

	/**
	 * Overwrites the shared balance and appends the movement to the ledger.
	 *
	 * @param int    $product_id Product ID.
	 * @param int    $new_grams  New balance in grams (>= 0).
	 * @param string $reason     Ledger reason (required, non-empty).
	 * @param array  $args       See record().
	 * @return int|WP_Error New balance, or WP_Error.
	 */
	public static function set_stock( $product_id, $new_grams, $reason, $args = array() ) {
		$product_id = absint( $product_id );
		$reason     = trim( (string) $reason );
		$new_grams  = absint( $new_grams );

		if ( ! $product_id || 'product' !== get_post_type( $product_id ) ) {
			return new WP_Error( 'aromist_invalid_product', __( 'محصول یافت نشد.', 'aromist-core' ) );
		}

		if ( '' === $reason ) {
			return new WP_Error( 'aromist_reason_required', __( 'ثبت دلیل برای هر تغییر موجودی الزامی است.', 'aromist-core' ) );
		}

		$current = self::get_stock_grams( $product_id );

		update_post_meta( $product_id, AROMIST_Product::META_STOCK_GRAMS, $new_grams );
		update_post_meta( $product_id, '_stock_status', $new_grams > 0 ? 'instock' : 'outofstock' );

		if ( function_exists( 'wc_delete_product_transients' ) ) {
			wc_delete_product_transients( $product_id );
		}

		self::record(
			$product_id,
			$new_grams - $current,
			$new_grams,
			$reason,
			$args
		);

		return $new_grams;
	}

	/**
	 * Adjusts the shared balance by an absolute target or a signed delta.
	 * Exactly one of «set» / «delta» must be provided.
	 *
	 * @param int    $product_id Product ID.
	 * @param string $reason     Ledger reason (required, non-empty).
	 * @param array  $args       {
	 *     @type int|null $set        Absolute new balance in grams.
	 *     @type int     $delta      Signed change in grams (used when set is null).
	 *     @type int     $admin_id   Admin user ID.
	 *     @type int     $order_id   Order ID.
	 *     @type string  $note       Free-form note.
	 * }
	 * @return int|WP_Error New balance, or WP_Error.
	 */
	public static function adjust_stock( $product_id, $reason, $args = array() ) {
		$args = wp_parse_args(
			$args,
			array(
				'set'      => null,
				'delta'    => 0,
				'admin_id' => 0,
				'order_id' => 0,
				'note'     => '',
			)
		);

		$product_id = absint( $product_id );

		if ( null !== $args['set'] ) {
			$new_grams = absint( $args['set'] );
		} else {
			$new_grams = self::get_stock_grams( $product_id ) + (int) $args['delta'];
		}

		if ( $new_grams < 0 ) {
			return new WP_Error( 'aromist_negative_stock', __( 'موجودی گرم نمی‌تواند منفی باشد.', 'aromist-core' ) );
		}

		return self::set_stock(
			$product_id,
			$new_grams,
			$reason,
			array(
				'admin_id' => absint( $args['admin_id'] ),
				'order_id' => absint( $args['order_id'] ),
				'note'     => (string) $args['note'],
			)
		);
	}

	/**
	 * Grams held by ACTIVE, non-expired reservations. Reservations of the
	 * given session that are still open (not attached to an order yet) are
	 * excluded, so a customer's own hold never blocks their own cart.
	 *
	 * @param int    $product_id        Product ID.
	 * @param string $exclude_open_session Session key whose open holds are ignored ('' = count all).
	 * @return int
	 */
	public static function reserved_grams( $product_id, $exclude_open_session = '' ) {
		global $wpdb;

		$product_id = absint( $product_id );
		$table      = self::reservations_table();

		$sql    = "SELECT COALESCE( SUM( grams ), 0 ) FROM {$table} WHERE product_id = %d AND status = %s AND expires_at >= %d";
		$params = array( $product_id, self::STATUS_ACTIVE, time() );

		if ( '' !== $exclude_open_session ) {
			$sql     .= ' AND NOT ( session_key = %s AND order_id = 0 )';
			$params[] = (string) $exclude_open_session;
		}

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared with the params below.
		return absint( $wpdb->get_var( $wpdb->prepare( $sql, $params ) ) );
	}

	/**
	 * Sellable grams: shared balance minus other people's active holds.
	 *
	 * @param int    $product_id  Product ID.
	 * @param string $session_key Optional customer session key.
	 * @return int
	 */
	public static function available_grams( $product_id, $session_key = '' ) {
		$stock = self::get_stock_grams( $product_id );

		if ( $stock <= 0 ) {
			return 0;
		}

		return max( 0, $stock - self::reserved_grams( $product_id, $session_key ) );
	}

	/**
	 * The customer session key used to scope checkout holds.
	 *
	 * @return string '' when no WooCommerce session is available.
	 */
	public static function session_key() {
		if ( ! function_exists( 'WC' ) || null === WC()->session ) {
			return '';
		}

		$customer_id = WC()->session->get_customer_id();

		if ( ! $customer_id ) {
			return '';
		}

		$user_id = function_exists( 'get_current_user_id' ) ? get_current_user_id() : 0;

		return 'wc:' . $user_id . ':' . sanitize_key( (string) $customer_id );
	}

	/* ---------------------------------------------------------------------
	 * Reservations.
	 * ------------------------------------------------------------------- */

	/**
	 * Loads one reservation row.
	 *
	 * @param int $reservation_id Reservation ID.
	 * @return object|null
	 */
	public static function get_reservation( $reservation_id ) {
		global $wpdb;

		$table = self::reservations_table();

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		return $wpdb->get_row( $wpdb->prepare( "SELECT * FROM {$table} WHERE id = %d", absint( $reservation_id ) ) );
	}

	/**
	 * The open (ACTIVE, not yet attached to an order) hold of a session for
	 * a product.
	 *
	 * @param int    $product_id  Product ID.
	 * @param string $session_key Session key.
	 * @return object|null
	 */
	public static function get_open_reservation( $product_id, $session_key ) {
		global $wpdb;

		$table = self::reservations_table();

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		return $wpdb->get_row(
			$wpdb->prepare(
				"SELECT * FROM {$table} WHERE product_id = %d AND session_key = %s AND status = %s AND order_id = 0 AND expires_at >= %d ORDER BY id DESC LIMIT 1",
				absint( $product_id ),
				(string) $session_key,
				self::STATUS_ACTIVE,
				time()
			)
		);
	}

	/**
	 * Creates an ACTIVE reservation. Callers must have checked availability
	 * first — sync_reservation() is the safe entry point.
	 *
	 * @param int    $product_id  Product ID.
	 * @param int    $grams        Grams to hold.
	 * @param string $session_key Session key.
	 * @return int Reservation ID (0 on failure).
	 */
	public static function create_reservation( $product_id, $grams, $session_key ) {
		global $wpdb;

		$product_id = absint( $product_id );
		$grams       = absint( $grams );
		$session_key = (string) $session_key;

		if ( ! $product_id || $grams <= 0 ) {
			return 0;
		}

		$now    = time();
		$window = self::reservation_window();

		$wpdb->insert( // phpcs:ignore WordPress.DB -- values are prepared by $wpdb->insert().
			self::reservations_table(),
			array(
				'product_id' => $product_id,
				'grams'       => $grams,
				'status'      => self::STATUS_ACTIVE,
				'session_key' => substr( $session_key, 0, 64 ),
				'user_id'     => get_current_user_id(),
				'order_id'    => 0,
				'expires_at'  => $now + $window,
				'created_at'  => $now,
				'updated_at'  => $now,
			),
			array( '%d', '%d', '%s', '%s', '%d', '%d', '%d', '%d', '%d' )
		);

		return absint( $wpdb->insert_id );
	}

	/**
	 * Idempotently aligns the session's open hold for a product with the
	 * requested grams:
	 *  - same grams, still ACTIVE → the hold is kept and the window slides;
	 *  - different grams           → the old hold is RELEASED and a new one
	 *                                is created (when the grams are sellable);
	 *  - no hold yet               → a new one is created.
	 *
	 * Refreshing the checkout page therefore never duplicates reservations.
	 *
	 * @param int    $product_id  Product ID.
	 * @param int    $grams       Grams the cart needs.
	 * @param string $session_key Session key.
	 * @return array{ id:int, grams:int, expires_at:int }|WP_Error
	 */
	public static function sync_reservation( $product_id, $grams, $session_key ) {
		$product_id = absint( $product_id );
		$grams       = absint( $grams );
		$session_key = (string) $session_key;

		if ( ! $product_id || $grams <= 0 || '' === $session_key ) {
			return new WP_Error( 'aromist_invalid_sync', __( 'درخواست رزرو معتبر نیست.', 'aromist-core' ) );
		}

		$existing = self::get_open_reservation( $product_id, $session_key );

		if ( $existing && (int) $existing->grams === $grams ) {
			self::extend_reservation( (int) $existing->id );

			return array(
				'id'         => (int) $existing->id,
				'grams'      => $grams,
				'expires_at' => time() + self::reservation_window(),
			);
		}

		if ( $existing ) {
			self::release_reservation( (int) $existing->id, self::STATUS_RELEASED );
		}

		if ( $grams > self::available_grams( $product_id, $session_key ) ) {
			return new WP_Error(
				'aromist_not_sellable',
				__( 'موجودی گرم کافی برای این وزن وجود ندارد.', 'aromist-core' )
			);
		}

		$reservation_id = self::create_reservation( $product_id, $grams, $session_key );

		return array(
			'id'         => $reservation_id,
			'grams'      => $grams,
			'expires_at' => time() + self::reservation_window(),
		);
	}

	/**
	 * Slides the 15-minute window of an ACTIVE reservation.
	 *
	 * @param int $reservation_id Reservation ID.
	 * @return bool
	 */
	public static function extend_reservation( $reservation_id ) {
		global $wpdb;

		$table  = self::reservations_table();
		$now    = time();
		$window = self::reservation_window();

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		$updated = $wpdb->query(
			$wpdb->prepare(
				"UPDATE {$table} SET expires_at = %d, updated_at = %d WHERE id = %d AND status = %s",
				$now + $window,
				$now,
				absint( $reservation_id ),
				self::STATUS_ACTIVE
			)
		);

		return (bool) $updated;
	}

	/**
	 * Moves an ACTIVE reservation to a terminal status. No grams change:
	 * reservations only hold availability, the balance itself moves when a
	 * paid order consumes the hold (or when an admin adjusts it).
	 *
	 * @param int    $reservation_id Reservation ID.
	 * @param string $status        Target status (EXPIRED or RELEASED).
	 * @return bool True when the row was transitioned.
	 */
	public static function release_reservation( $reservation_id, $status = self::STATUS_EXPIRED ) {
		global $wpdb;

		$allowed = array( self::STATUS_EXPIRED, self::STATUS_RELEASED );
		if ( ! in_array( $status, $allowed, true ) ) {
			return false;
		}

		$table = self::reservations_table();

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		return (bool) $wpdb->query(
			$wpdb->prepare(
				"UPDATE {$table} SET status = %s, updated_at = %d WHERE id = %d AND status = %s",
				$status,
				time(),
				absint( $reservation_id ),
				self::STATUS_ACTIVE
			)
		);
	}

	/**
	 * Releases the session's open holds for products that are no longer in
	 * the cart (an item removed between the checkout page and payment).
	 *
	 * @param string $session_key      Session key.
	 * @param int[]  $keep_product_ids Products still in the cart.
	 * @return int Number of released holds.
	 */
	public static function release_session_reservations( $session_key, $keep_product_ids = array() ) {
		global $wpdb;

		$session_key      = (string) $session_key;
		$keep_product_ids = array_map( 'absint', (array) $keep_product_ids );

		if ( '' === $session_key ) {
			return 0;
		}

		// Only ever touch this session's open holds — holds already attached
		// to an order belong to that order's lifecycle.
		$conditions = array( 'order_id = 0' );
		$params     = array();

		if ( ! empty( $keep_product_ids ) ) {
			$placeholders = implode( ',', array_fill( 0, count( $keep_product_ids ), '%d' ) );
			$conditions[] = "product_id NOT IN ( {$placeholders} )";
			$params       = $keep_product_ids;
		}

		$table = self::reservations_table();
		$sql   = "UPDATE {$table} SET status = %s, updated_at = %d WHERE session_key = %s AND status = %s AND expires_at >= %d AND " . implode( ' AND ', $conditions );

		array_unshift(
			$params,
			self::STATUS_RELEASED,
			time(),
			$session_key,
			self::STATUS_ACTIVE,
			time()
		);

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		return (int) $wpdb->query( $wpdb->prepare( $sql, ...$params ) ); // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders.UnfinishedPrepare -- $params matches the placeholders built above.
	}

	/**
	 * Attaches the session's open holds to an order when the order is
	 * created at checkout.
	 *
	 * @param string $session_key Session key.
	 * @param int    $order_id    Order ID.
	 * @return int[] Attached reservation IDs.
	 */
	public static function attach_reservations_to_order( $session_key, $order_id ) {
		global $wpdb;

		$session_key = (string) $session_key;
		$order_id    = absint( $order_id );

		if ( '' === $session_key || ! $order_id ) {
			return array();
		}

		$table = self::reservations_table();

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		$rows = (array) $wpdb->get_results(
			$wpdb->prepare(
				"SELECT id FROM {$table} WHERE session_key = %s AND status = %s AND order_id = 0",
				$session_key,
				self::STATUS_ACTIVE
			)
		);

		$ids = array();
		foreach ( $rows as $row ) {
			$updated = $wpdb->query( // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
				$wpdb->prepare(
					"UPDATE {$table} SET order_id = %d, updated_at = %d WHERE id = %d AND status = %s AND order_id = 0",
					$order_id,
					time(),
					absint( $row->id ),
					self::STATUS_ACTIVE
				)
			);

			if ( $updated ) {
				$ids[] = absint( $row->id );
			}
		}

		return $ids;
	}

	/**
	 * Consumes every ACTIVE hold of an order, exactly once per hold. The
	 * guarded status transition (ACTIVE → CONSUMED) is the concurrency
	 * guard: whichever request flips the status first is the one that
	 * decrements the shared balance.
	 *
	 * @param int $order_id Order ID.
	 * @return array<int, int> product_id => consumed grams.
	 */
	public static function consume_reservations_for_order( $order_id ) {
		global $wpdb;

		$order_id = absint( $order_id );
		if ( ! $order_id ) {
			return array();
		}

		$table = self::reservations_table();

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		$rows = (array) $wpdb->get_results(
			$wpdb->prepare(
				"SELECT id, product_id, grams FROM {$table} WHERE order_id = %d AND status = %s",
				$order_id,
				self::STATUS_ACTIVE
			)
		);

		$consumed = array();

		foreach ( $rows as $row ) {
			$product_id = absint( $row->product_id );
			$grams      = absint( $row->grams );
			$id         = absint( $row->id );

			// The guard: only the request that flips the row to CONSUMED owns
			// the stock decrement.
			$flipped = $wpdb->query( // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
				$wpdb->prepare(
					"UPDATE {$table} SET status = %s, updated_at = %d WHERE id = %d AND status = %s",
					self::STATUS_CONSUMED,
					time(),
					$id,
					self::STATUS_ACTIVE
				)
			);

			if ( ! $flipped || $grams <= 0 ) {
				continue;
			}

			self::set_stock(
				$product_id,
				max( 0, self::get_stock_grams( $product_id ) - $grams ),
				self::REASON_PURCHASE,
				array(
					'order_id'       => $order_id,
					'reservation_id' => $id,
				)
			);

			$consumed[ $product_id ] = ( isset( $consumed[ $product_id ] ) ? $consumed[ $product_id ] : 0 ) + $grams;
		}

		return $consumed;
	}

	/**
	 * The cron sweeper: releases grams of expired holds — but only after
	 * checking the real payment state. When the order attached to an expired
	 * hold turns out to be already paid, the hold is consumed instead of
	 * released so the paid grams can never leak back to stock.
	 *
	 * @return int Number of expired holds processed.
	 */
	public static function sweep_expired_reservations() {
		global $wpdb;

		$table = self::reservations_table();

		// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
		$rows = (array) $wpdb->get_results(
			$wpdb->prepare(
				"SELECT id, product_id, grams, order_id FROM {$table} WHERE status = %s AND expires_at < %d",
				self::STATUS_ACTIVE,
				time()
			)
		);

		foreach ( $rows as $row ) {
			$order_id = absint( $row->order_id );

			if ( $order_id && self::order_is_paid( $order_id ) ) {
				// Late payment: the hold already expired, but the grams are
				// sold — consume them instead of releasing.
				$flipped = $wpdb->query( // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- prepared below.
					$wpdb->prepare(
						"UPDATE {$table} SET status = %s, updated_at = %d WHERE id = %d AND status = %s",
						self::STATUS_CONSUMED,
						time(),
						absint( $row->id ),
						self::STATUS_ACTIVE
					)
				);

				if ( $flipped && (int) $row->grams > 0 ) {
					$product_id = absint( $row->product_id );

					self::set_stock(
						$product_id,
						max( 0, self::get_stock_grams( $product_id ) - (int) $row->grams ),
						self::REASON_PURCHASE,
						array(
							'order_id'       => $order_id,
							'reservation_id' => absint( $row->id ),
						)
					);
				}

				continue;
			}

			self::release_reservation( (int) $row->id, self::STATUS_EXPIRED );
		}

		return count( $rows );
	}

	/**
	 * Whether the order attached to a hold is really paid.
	 *
	 * @param int $order_id Order ID.
	 * @return bool
	 */
	public static function order_is_paid( $order_id ) {
		if ( ! function_exists( 'wc_get_order' ) ) {
			return false; // WooCommerce inactive: never guess a paid state.
		}

		$order = wc_get_order( $order_id );
		if ( ! $order instanceof WC_Order ) {
			return false;
		}

		$paid_statuses = function_exists( 'wc_get_is_paid_statuses' )
			? (array) wc_get_is_paid_statuses()
			: array( 'processing', 'completed' );

		return $order->has_status( $paid_statuses );
	}
}
