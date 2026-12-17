<?php
/**
 * AROMIST Core — admin screens.
 *
 * 1. WooCommerce → AROMIST موجودی: per-product stock, reserved and sellable
 *    grams, an adjust form (reason required) and the gram audit ledger.
 * 2. Order meta box with the admin-approved restock button (runs once per
 *    order; cancelling/refunding never restocks automatically).
 *
 * Every action is protected with a nonce and the manage_woocommerce
 * capability; every output is escaped.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Admin screens for gram inventory.
 */
final class AROMIST_Admin {

	/**
	 * Required capability for every admin action of the plugin.
	 */
	const CAPABILITY = 'manage_woocommerce';

	/**
	 * Menu slug of the inventory screen.
	 */
	const MENU_SLUG = 'aromist-inventory';

	/**
	 * Nonce action for the stock adjust form.
	 */
	const ADJUST_NONCE_ACTION = 'aromist_adjust_stock';

	/**
	 * Nonce action for the order restock approval.
	 */
	const RESTOCK_NONCE_ACTION = 'aromist_approve_restock';

	/**
	 * Ledger rows per page on the inventory screen.
	 */
	const LEDGER_PER_PAGE = 30;

	/**
	 * Registers the admin hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'register_menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'handle_adjust_stock' ) );
		add_action( 'admin_post_aromist_approve_restock', array( __CLASS__, 'handle_restock_approval' ) );
		add_action( 'add_meta_boxes', array( __CLASS__, 'register_meta_boxes' ), 10, 2 );
		add_action( 'admin_notices', array( __CLASS__, 'print_notices' ) );
	}

	/* ---------------------------------------------------------------------
	 * Menu.
	 * ------------------------------------------------------------------- */

	/**
	 * Registers the AROMIST submenu under WooCommerce.
	 *
	 * @return void
	 */
	public static function register_menu() {
		add_submenu_page(
			'woocommerce',
			__( 'AROMIST — موجودی گرم', 'aromist-core' ),
			__( 'AROMIST موجودی', 'aromist-core' ),
			self::CAPABILITY,
			self::MENU_SLUG,
			array( __CLASS__, 'render_inventory_screen' )
		);
	}

	/**
	 * URL of the inventory screen (escaped, ready for output).
	 *
	 * @return string
	 */
	public static function screen_url() {
		return esc_url( admin_url( 'admin.php?page=' . self::MENU_SLUG ) );
	}

	/* ---------------------------------------------------------------------
	 * Inventory screen.
	 * ------------------------------------------------------------------- */

	/**
	 * Renders the inventory screen: product table with adjust forms and the
	 * audit ledger.
	 *
	 * @return void
	 */
	public static function render_inventory_screen() {
		if ( ! current_user_can( self::CAPABILITY ) ) {
			wp_die( esc_html__( 'شما اجازه دسترسی به این بخش را ندارید.', 'aromist-core' ) );
		}

		$products = self::get_gram_products();

		$paged     = isset( $_GET['aromist_ledger_page'] ) ? max( 1, absint( wp_unslash( $_GET['aromist_ledger_page'] ) ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only pagination.
		$per_page  = self::LEDGER_PER_PAGE;
		$total     = AROMIST_Inventory::get_ledger_count();
		$pages     = max( 1, (int) ceil( $total / $per_page ) );
		$paged     = min( $paged, $pages );
		$ledger_rows = AROMIST_Inventory::get_ledger_rows( $per_page, ( $paged - 1 ) * $per_page );
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'AROMIST — موجودی گرم', 'aromist-core' ); ?></h1>
			<p>
				<?php esc_html_e( 'هر عطر یک محصول ساده با یک قیمت هر گرم و یک موجودی مشترک به گرم است. وزن‌های فروش ۲۰، ۳۰، ۵۰ و ۱۰۰ گرم هستند و قیمت هر ردیف همیشه سمت سرور از «قیمت هر گرم × تعداد گرم» محاسبه می‌شود.', 'aromist-core' ); ?>
			</p>

			<h2><?php esc_html_e( 'محصولات', 'aromist-core' ); ?></h2>
			<table class="widefat striped" style="max-width:1100px;">
				<thead>
					<tr>
						<th><?php esc_html_e( 'محصول', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'قیمت هر گرم', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'موجودی (گرم)', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'رزرو فعال (گرم)', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'قابل فروش (گرم)', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'تنظیم موجودی (دلیل الزامی)', 'aromist-core' ); ?></th>
					</tr>
				</thead>
				<tbody>
					<?php if ( empty( $products ) ) : ?>
						<tr><td colspan="6"><?php esc_html_e( 'هنوز محصولی با «قیمت هر گرم» ثبت نشده است. در صفحه ویرایش محصول فیلدهای AROMIST را پر کنید.', 'aromist-core' ); ?></td></tr>
					<?php endif; ?>
					<?php foreach ( $products as $product_id ) : ?>
						<?php self::render_product_row( absint( $product_id ) ); ?>
					<?php endforeach; ?>
				</tbody>
			</table>

			<h2><?php esc_html_e( 'دفتر ثبت جابه‌جایی گرم‌ها', 'aromist-core' ); ?></h2>
			<table class="widefat striped" style="max-width:1100px;">
				<thead>
					<tr>
						<th><?php esc_html_e( 'زمان', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'محصول', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'تغییر (گرم)', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'موجودی پس از تغییر', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'دلیل', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'سفارش / رزرو', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'مدیر', 'aromist-core' ); ?></th>
						<th><?php esc_html_e( 'یادداشت', 'aromist-core' ); ?></th>
					</tr>
				</thead>
				<tbody>
					<?php if ( empty( $ledger_rows ) ) : ?>
						<tr><td colspan="8"><?php esc_html_e( 'هنوز جابه‌جایی‌ای ثبت نشده است.', 'aromist-core' ); ?></td></tr>
					<?php endif; ?>
					<?php foreach ( $ledger_rows as $row ) : ?>
						<?php self::render_ledger_row( $row ); ?>
					<?php endforeach; ?>
				</tbody>
			</table>

			<?php if ( $pages > 1 ) : ?>
				<p class="aromist-ledger-pagination">
					<?php
					$links = paginate_links(
						array(
							'base'    => add_query_arg( 'aromist_ledger_page', '%#%' ),
							'current' => $paged,
							'total'   => $pages,
							'type'    => 'plain',
						)
					);
					// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- core paginate_links() markup; every URL is built by add_query_arg() from a sanitized page number.
					echo $links ? $links : '';
					?>
				</p>
			<?php endif; ?>
		</div>
		<?php
	}

	/**
	 * Renders one product row including its adjust form.
	 *
	 * @param int $product_id Product ID.
	 * @return void
	 */
	private static function render_product_row( $product_id ) {
		$price_per_gram = AROMIST_Product::get_price_per_gram( $product_id );
		$stock          = AROMIST_Inventory::get_stock_grams( $product_id );
		$reserved       = AROMIST_Inventory::reserved_grams( $product_id );
		$sellable       = AROMIST_Inventory::available_grams( $product_id );
		$edit_url       = get_edit_post_link( $product_id, 'raw' );
		?>
		<tr>
			<td>
				<a href="<?php echo esc_url( $edit_url ); ?>">
					<strong><?php echo esc_html( get_the_title( $product_id ) ); ?></strong>
				</a>
				<code><?php echo esc_html( (string) $product_id ); ?></code>
			</td>
			<td><?php echo esc_html( AROMIST_Format::fa_price( $price_per_gram ) ); ?></td>
			<td><?php echo esc_html( AROMIST_Format::fa_number( $stock ) ); ?></td>
			<td><?php echo esc_html( AROMIST_Format::fa_number( $reserved ) ); ?></td>
			<td><strong><?php echo esc_html( AROMIST_Format::fa_number( $sellable ) ); ?></strong></td>
			<td>
				<form method="post" style="display:flex;flex-wrap:wrap;gap:.5rem;align-items:end;">
					<input type="hidden" name="aromist_adjust_product_id" value="<?php echo esc_attr( $product_id ); ?>">
					<?php wp_nonce_field( self::ADJUST_NONCE_ACTION, 'aromist_adjust_nonce' ); ?>
					<span>
						<label for="aromist_set_<?php echo esc_attr( $product_id ); ?>"><?php esc_html_e( 'موجودی جدید', 'aromist-core' ); ?></label>
						<input type="number" min="0" step="1" id="aromist_set_<?php echo esc_attr( $product_id ); ?>"
							name="aromist_set_grams" value="" placeholder="<?php echo esc_attr( $stock ); ?>" style="width:6rem;">
					</span>
					<span>
						<label for="aromist_delta_<?php echo esc_attr( $product_id ); ?>"><?php esc_html_e( 'یا تغییر ±', 'aromist-core' ); ?></label>
						<input type="number" step="1" id="aromist_delta_<?php echo esc_attr( $product_id ); ?>"
							name="aromist_delta_grams" value="" style="width:5rem;">
					</span>
					<span>
						<label for="aromist_reason_<?php echo esc_attr( $product_id ); ?>"><?php esc_html_e( 'دلیل (الزامی)', 'aromist-core' ); ?></label>
						<input type="text" id="aromist_reason_<?php echo esc_attr( $product_id ); ?>"
							name="aromist_adjust_reason" required value="" style="width:10rem;">
					</span>
					<span>
						<label for="aromist_note_<?php echo esc_attr( $product_id ); ?>"><?php esc_html_e( 'یادداشت', 'aromist-core' ); ?></label>
						<input type="text" id="aromist_note_<?php echo esc_attr( $product_id ); ?>"
							name="aromist_adjust_note" value="" style="width:10rem;">
					</span>
					<?php submit_button( __( 'ثبت', 'aromist-core' ), 'secondary small', 'aromist_adjust_submit', false ); ?>
				</form>
			</td>
		</tr>
		<?php
	}

	/**
	 * Renders one ledger row.
	 *
	 * @param object $row Ledger row.
	 * @return void
	 */
	private static function render_ledger_row( $row ) {
		$admin = $row->admin_id ? get_userdata( (int) $row->admin_id ) : null;
		?>
		<tr>
			<td><?php echo esc_html( AROMIST_Format::fa_digits( wp_date( 'Y/m/d H:i', (int) $row->created_at ) ) ); ?></td>
			<td><?php echo esc_html( get_the_title( (int) $row->product_id ) ); ?></td>
			<td><strong><?php echo esc_html( AROMIST_Format::fa_change( (int) $row->change_grams ) ); ?></strong></td>
			<td><?php echo esc_html( AROMIST_Format::fa_number( (int) $row->balance_after ) ); ?></td>
			<td><?php echo esc_html( AROMIST_Format::reason_label( (string) $row->reason ) ); ?></td>
			<td>
				<?php if ( (int) $row->order_id > 0 ) : ?>
					<a href="<?php echo esc_url( get_edit_post_link( (int) $row->order_id, 'raw' ) ); ?>">
						<?php
						printf(
							/* translators: 1: order id, 2: reservation id. */
							esc_html__( 'سفارش %1$s · رزرو %2$s', 'aromist-core' ),
							esc_html( AROMIST_Format::fa_number( (int) $row->order_id ) ),
							esc_html( AROMIST_Format::fa_number( (int) $row->reservation_id ) )
						);
						?>
					</a>
				<?php else : ?>
					<?php echo esc_html( AROMIST_Format::fa_number( (int) $row->reservation_id ) ); ?>
				<?php endif; ?>
			</td>
			<td><?php echo esc_html( $admin ? $admin->user_login : '—' ); ?></td>
			<td><?php echo esc_html( (string) $row->note ); ?></td>
		</tr>
		<?php
	}

	/**
	 * Product IDs that participate in the gram model.
	 *
	 * @return int[]
	 */
	private static function get_gram_products() {
		$posts = get_posts(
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

		return array_map( 'absint', (array) $posts );
	}

	/**
	 * Handles the adjust form (nonce + capability, reason required).
	 *
	 * @return void
	 */
	public static function handle_adjust_stock() {
		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified below.
		if ( ! isset( $_POST['aromist_adjust_nonce'] ) ) {
			return;
		}

		if ( ! current_user_can( self::CAPABILITY ) ) {
			wp_die( esc_html__( 'شما اجازه انجام این کار را ندارید.', 'aromist-core' ) );
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified right below.
		if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['aromist_adjust_nonce'] ) ), self::ADJUST_NONCE_ACTION ) ) {
			wp_die( esc_html__( 'درخواست نامعتبر است؛ دوباره تلاش کنید.', 'aromist-core' ) );
		}

		// phpcs:disable WordPress.Security.NonceVerification.Missing -- nonce verified above; every value sanitized on read.
		$product_id = isset( $_POST['aromist_adjust_product_id'] ) ? absint( wp_unslash( $_POST['aromist_adjust_product_id'] ) ) : 0;
		$set        = isset( $_POST['aromist_set_grams'] ) && '' !== trim( (string) wp_unslash( $_POST['aromist_set_grams'] ) ) ? absint( wp_unslash( $_POST['aromist_set_grams'] ) ) : null;
		$delta      = isset( $_POST['aromist_delta_grams'] ) && '' !== trim( (string) wp_unslash( $_POST['aromist_delta_grams'] ) ) ? (int) wp_unslash( $_POST['aromist_delta_grams'] ) : 0;
		$reason     = isset( $_POST['aromist_adjust_reason'] ) ? sanitize_text_field( wp_unslash( $_POST['aromist_adjust_reason'] ) ) : '';
		$note       = isset( $_POST['aromist_adjust_note'] ) ? sanitize_text_field( wp_unslash( $_POST['aromist_adjust_note'] ) ) : '';
		// phpcs:enable

		$result = AROMIST_Inventory::adjust_stock(
			$product_id,
			$reason,
			array(
				'set'      => $set,
				'delta'    => $delta,
				'admin_id' => get_current_user_id(),
				'note'     => $note,
			)
		);

		$message = is_wp_error( $result ) ? 'adjust_error&code=' . rawurlencode( $result->get_error_code() ) : 'adjust_done';

		wp_safe_redirect( add_query_arg( 'aromist_msg', $message, self::screen_url() ) );
		exit;
	}

	/* ---------------------------------------------------------------------
	 * Order meta box (restock approval).
	 * ------------------------------------------------------------------- */

	/**
	 * Registers the order meta box (HPOS-aware screen ID).
	 *
	 * @param string $post_type Post type (legacy screens).
	 * @return void
	 */
	public static function register_meta_boxes( $post_type = '' ) {
		$screen = function_exists( 'wc_get_page_screen_id' ) ? wc_get_page_screen_id( 'shop-order' ) : 'shop_order';

		if ( empty( $screen ) ) {
			$screen = 'shop_order';
		}

		add_meta_box(
			'aromist_order_grams',
			__( 'AROMIST — گرم‌های سفارش', 'aromist-core' ),
			array( __CLASS__, 'render_order_meta_box' ),
			$screen,
			'side',
			'high'
		);
	}

	/**
	 * Renders the order grams box with the restock approval button.
	 *
	 * @param WP_Post|WC_Order $post_or_order Post (legacy) or order object (HPOS).
	 * @return void
	 */
	public static function render_order_meta_box( $post_or_order ) {
		$order = ( $post_or_order instanceof WC_Order ) ? $post_or_order : wc_get_order( absint( $post_or_order->ID ) );

		if ( ! $order instanceof WC_Order ) {
			return;
		}

		$order_id   = $order->get_id();
		$consumed   = 'yes' === $order->get_meta( AROMIST_Orders::META_CONSUMED );
		$restocked  = 'yes' === $order->get_meta( AROMIST_Orders::META_RESTOCKED );
		$line_grams = AROMIST_Orders::order_line_grams( $order );

		echo '<p>';
		if ( empty( $line_grams ) ) {
			esc_html_e( 'این سفارش شامل قلم گرمی نیست.', 'aromist-core' );
		} else {
			foreach ( $line_grams as $product_id => $grams ) {
				printf(
					/* translators: 1: product name, 2: formatted grams. */
					esc_html__( '%1$s — %2$s گرم', 'aromist-core' ) . '<br>',
					esc_html( get_the_title( (int) $product_id ) ),
					esc_html( AROMIST_Format::fa_number( $grams ) )
				);
			}
		}
		echo '</p>';

		if ( ! $consumed ) {
			printf( '<p><em>%s</em></p>', esc_html__( 'پرداخت این سفارش هنوز از موجودی گرم کم نشده است.', 'aromist-core' ) );
			return;
		}

		if ( $restocked ) {
			printf( '<p><em>%s</em></p>', esc_html__( 'بازگشت موجودی این سفارش قبلاً یک بار انجام شده است.', 'aromist-core' ) );
			return;
		}

		if ( ! AROMIST_Orders::restock_available( $order ) ) {
			printf( '<p><em>%s</em></p>', esc_html__( 'بازگشت موجودی فقط برای سفارش‌های لغوشده، مرجوعی یا ناموفق در دسترس است.', 'aromist-core' ) );
			return;
		}

		?>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="aromist_approve_restock">
			<input type="hidden" name="aromist_restock_order_id" value="<?php echo esc_attr( $order_id ); ?>">
			<?php wp_nonce_field( self::RESTOCK_NONCE_ACTION, 'aromist_restock_nonce' ); ?>
			<p>
				<button type="submit" class="button button-primary">
					<?php esc_html_e( 'تأیید بازگشت گرم‌ها به موجودی', 'aromist-core' ); ?>
				</button>
			</p>
			<p>
				<em><?php esc_html_e( 'لغو یا مرجوع کردن سفارش به‌خودی‌خود موجودی را برنمی‌گرداند؛ این دکمه فقط یک بار قابل اجراست.', 'aromist-core' ); ?></em>
			</p>
		</form>
		<?php
	}

	/**
	 * Handles the restock approval (nonce + capability, runs once per order).
	 *
	 * @return void
	 */
	public static function handle_restock_approval() {
		if ( ! current_user_can( self::CAPABILITY ) ) {
			wp_die( esc_html__( 'شما اجازه انجام این کار را ندارید.', 'aromist-core' ) );
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified right below.
		if ( ! isset( $_POST['aromist_restock_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['aromist_restock_nonce'] ) ), self::RESTOCK_NONCE_ACTION ) ) {
			wp_die( esc_html__( 'درخواست نامعتبر است؛ دوباره تلاش کنید.', 'aromist-core' ) );
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- nonce verified above.
		$order_id = isset( $_POST['aromist_restock_order_id'] ) ? absint( wp_unslash( $_POST['aromist_restock_order_id'] ) ) : 0;

		$result = AROMIST_Orders::approve_restock( $order_id, get_current_user_id() );

		$referer = wp_get_referer();
		if ( ! $referer ) {
			$referer = function_exists( 'wc_get_order' ) && wc_get_order( $order_id ) ? $order_id : '';
		}

		$redirect = $referer ? $referer : admin_url( 'admin.php?page=wc-orders' );
		$message = is_wp_error( $result )
			? 'restock_error&code=' . rawurlencode( $result->get_error_code() )
			: 'restock_done';

		wp_safe_redirect( add_query_arg( 'aromist_msg', $message, $redirect ) );
		exit;
	}

	/* ---------------------------------------------------------------------
	 * Notices.
	 * ------------------------------------------------------------------- */

	/**
	 * Prints the result notices of the admin actions.
	 *
	 * @return void
	 */
	public static function print_notices() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only status flag, escaped below.
		$message = isset( $_GET['aromist_msg'] ) ? sanitize_key( wp_unslash( $_GET['aromist_msg'] ) ) : '';

		if ( '' === $message ) {
			return;
		}

		$notices = array(
			'adjust_done'  => array( 'success', __( 'موجودی گرم به‌روزرسانی و در دفتر ثبت ثبت شد.', 'aromist-core' ) ),
			'adjust_error' => array( 'error', __( 'تنظیم موجودی انجام نشد؛ دلیل تغییر الزامی است و مقادیر باید معتبر باشند.', 'aromist-core' ) ),
			'restock_done' => array( 'success', __( 'گرم‌های سفارش به موجودی بازگشت و در دفتر ثبت ثبت شد.', 'aromist-core' ) ),
			'restock_error' => array( 'error', __( 'بازگشت موجودی انجام نشد؛ این کار فقط یک بار و فقط برای سفارش‌های لغوشده/مرجوعی ممکن است.', 'aromist-core' ) ),
		);

		if ( ! isset( $notices[ $message ] ) ) {
			return;
		}

		list( $type, $text ) = $notices[ $message ];

		printf(
			'<div class="notice notice-%1$s is-dismissible"><p>%2$s</p></div>',
			esc_attr( $type ),
			esc_html( $text )
		);
	}
}
