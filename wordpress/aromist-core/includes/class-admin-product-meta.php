<?php
/**
 * AROMIST Core — product edit screen: the gram fields (price per gram and
 * shared stock in grams) with an availability summary.
 *
 * Saving requires the `edit_products` capability and a nonce; every stock
 * write goes through the inventory API so the ledger stays complete.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Product meta box and save handler for the gram fields.
 */
final class AROMIST_Admin_Product_Meta {

	/**
	 * Nonce action for the meta box form.
	 */
	const NONCE_ACTION = 'aromist_save_product_grams';

	/**
	 * Nonce field name.
	 */
	const NONCE_NAME = 'aromist_product_grams_nonce';

	/**
	 * Registers the hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'add_meta_boxes', array( __CLASS__, 'register_meta_box' ) );
		add_action( 'woocommerce_process_product_meta', array( __CLASS__, 'save_product_grams' ), 20 );
	}

	/**
	 * Adds the AROMIST meta box to the product edit screen.
	 *
	 * @return void
	 */
	public static function register_meta_box() {
		add_meta_box(
			'aromist-product-grams',
			__( 'AROMIST — فروش بر اساس گرم', 'aromist-core' ),
			array( __CLASS__, 'render_meta_box' ),
			'product',
			'side',
			'high'
		);
	}

	/**
	 * Renders the gram fields and the availability summary.
	 *
	 * @param WP_Post $post Post object.
	 * @return void
	 */
	public static function render_meta_box( $post ) {
		$product_id = $post ? absint( $post->ID ) : 0;
		if ( ! $product_id ) {
			return;
		}

		wp_nonce_field( self::NONCE_ACTION, self::NONCE_NAME );

		$price_per_gram = AROMIST_Product::get_price_per_gram( $product_id );
		$stock          = AROMIST_Inventory::get_stock_grams( $product_id );
		$reserved       = AROMIST_Inventory::reserved_grams( $product_id );
		$sellable       = AROMIST_Inventory::available_grams( $product_id );

		$weights = AROMIST_Product::weight_options();
		?>
		<p>
			<label for="aromist_price_per_gram">
				<strong><?php esc_html_e( 'قیمت هر گرم (تومان)', 'aromist-core' ); ?></strong>
			</label>
			<input type="number" min="0" step="1" class="short" style="width:100%;"
				name="aromist_price_per_gram" id="aromist_price_per_gram"
				value="<?php echo esc_attr( $price_per_gram ); ?>">
			<span class="description">
				<?php esc_html_e( 'قیمت پایه محصول = قیمت هر گرم؛ مجموع با «قیمت هر گرم × وزن انتخابی» محاسبه می‌شود.', 'aromist-core' ); ?>
			</span>
		</p>
		<p>
			<label for="aromist_stock_grams">
				<strong><?php esc_html_e( 'موجودی (گرم)', 'aromist-core' ); ?></strong>
			</label>
			<input type="number" min="0" step="1" class="short" style="width:100%;"
				name="aromist_stock_grams" id="aromist_stock_grams"
				value="<?php echo esc_attr( $stock ); ?>">
			<span class="description">
				<?php esc_html_e( 'یک موجودی مشترک برای همه وزن‌ها. هر تغییر فروش یا تنظیم، در دفتر ثبت ثبت می‌شود.', 'aromist-core' ); ?>
			</span>
		</p>
		<hr>
		<p>
			<?php
			printf(
				/* translators: 1: reserved grams, 2: sellable grams. */
				esc_html__( 'رزرو فعال: %1$s گرم · قابل فروش: %2$s گرم', 'aromist-core' ),
				esc_html( AROMIST_Format::fa_number( $reserved ) ),
				esc_html( AROMIST_Format::fa_number( $sellable ) )
			);
			?>
			<br>
			<?php
			printf(
				/* translators: %s: weight list. */
				esc_html__( 'وزن‌های فروش: %s', 'aromist-core' ),
				esc_html( implode( ' / ', array_map( array( 'AROMIST_Format', 'fa_number' ), $weights ) ) )
			);
			?>
		</p>
		<?php
	}

	/**
	 * Saves the gram fields. Nonce + capability checked; a stock change is
	 * routed through the inventory API (ledger reason: product edit).
	 *
	 * @param int $post_id Product post ID.
	 * @return void
	 */
	public static function save_product_grams( $post_id ) {
		$post_id = absint( $post_id );

		if ( ! $post_id || 'product' !== get_post_type( $post_id ) ) {
			return;
		}

		if ( ! current_user_can( 'edit_post', $post_id ) || ! current_user_can( 'edit_products' ) ) {
			return;
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- verified right below.
		if ( ! isset( $_POST[ self::NONCE_NAME ] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST[ self::NONCE_NAME ] ) ), self::NONCE_ACTION ) ) {
			return;
		}

		// phpcs:disable WordPress.Security.NonceVerification.Missing -- nonce verified above; every value sanitized on read.
		$price_raw = isset( $_POST['aromist_price_per_gram'] ) ? absint( wp_unslash( $_POST['aromist_price_per_gram'] ) ) : null;
		$stock_raw = isset( $_POST['aromist_stock_grams'] ) ? absint( wp_unslash( $_POST['aromist_stock_grams'] ) ) : null;
		// phpcs:enable

		if ( null !== $price_raw ) {
			AROMIST_Product::set_price_per_gram( $post_id, $price_raw );
		}

		if ( null !== $stock_raw ) {
			AROMIST_Inventory::adjust_stock(
				$post_id,
				AROMIST_Inventory::REASON_EDIT,
				array(
					'set'      => $stock_raw,
					'admin_id' => get_current_user_id(),
				)
			);
		}
	}
}
