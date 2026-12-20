<?php
/**
 * AROMIST Core — gift label.
 *
 * An order can be marked as a gift with a short name written on the label.
 * The data is order-level (not per line), stored as order meta so it survives
 * status changes, appears in the admin order screen and in every customer
 * email, and is never used for pricing or stock.
 *
 * @package Aromist\Core
 * @since   1.1.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Gift label checkout field and order meta.
 */
final class AROMIST_Gift {

	/**
	 * Order meta: whether the order is a gift ("yes" / absent).
	 */
	const META_IS_GIFT = '_aromist_is_gift';

	/**
	 * Order meta: the label name.
	 */
	const META_LABEL = '_aromist_gift_label';

	/**
	 * Maximum label length.
	 */
	const MAX_LABEL = 40;

	/**
	 * Registers the hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'woocommerce_review_order_before_payment', array( __CLASS__, 'render_fields' ) );
		add_action( 'woocommerce_checkout_process', array( __CLASS__, 'validate' ) );
		add_action( 'woocommerce_checkout_create_order', array( __CLASS__, 'save_to_order' ), 20, 1 );
		add_action( 'woocommerce_admin_order_data_after_billing_address', array( __CLASS__, 'render_admin' ) );
		add_action( 'woocommerce_email_after_order_table', array( __CLASS__, 'render_email' ), 20, 4 );
		add_action( 'woocommerce_order_details_after_order_table', array( __CLASS__, 'render_customer' ) );
	}

	/**
	 * Checkout fields, rendered above the payment box.
	 *
	 * @return void
	 */
	public static function render_fields() {
		$checked = ! empty( $_POST['aromist_is_gift'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- re-render after a failed checkout.
		$label   = isset( $_POST['aromist_gift_label'] ) ? sanitize_text_field( wp_unslash( $_POST['aromist_gift_label'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
		?>
		<div class="aromist-gift">
			<p class="form-row form-row-wide aromist-gift__toggle">
				<label class="woocommerce-form__label woocommerce-form__label-for-checkbox checkbox">
					<input type="checkbox" class="woocommerce-form__input woocommerce-form__input-checkbox input-checkbox"
						name="aromist_is_gift" id="aromist_is_gift" value="1" <?php checked( $checked ); ?> />
					<span><?php esc_html_e( 'این سفارش هدیه است (کارت هدیه با نام دلخواه)', 'aromist-core' ); ?></span>
				</label>
			</p>

			<p class="form-row form-row-wide aromist-gift__label" id="aromist_gift_label_field"<?php echo $checked ? '' : ' hidden'; ?>>
				<label for="aromist_gift_label"><?php esc_html_e( 'نام روی کارت هدیه', 'aromist-core' ); ?></label>
				<input type="text" class="input-text" name="aromist_gift_label" id="aromist_gift_label"
					maxlength="<?php echo esc_attr( self::MAX_LABEL ); ?>"
					placeholder="<?php esc_attr_e( 'مثلاً: برای سارا', 'aromist-core' ); ?>"
					value="<?php echo esc_attr( $label ); ?>" />
				<span class="aromist-gift__hint"><?php esc_html_e( 'این نام روی کارت همراه سفارش چاپ می‌شود.', 'aromist-core' ); ?></span>
			</p>
		</div>
		<?php
	}

	/**
	 * Requires a label name when the gift box is checked.
	 *
	 * @return void
	 */
	public static function validate() {
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- WooCommerce verifies the checkout nonce before this hook.
		$is_gift = ! empty( $_POST['aromist_is_gift'] );
		$label   = isset( $_POST['aromist_gift_label'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['aromist_gift_label'] ) ) ) : '';
		// phpcs:enable WordPress.Security.NonceVerification.Missing

		if ( $is_gift && '' === $label ) {
			wc_add_notice( __( 'برای سفارش هدیه، نام روی کارت هدیه را وارد کنید.', 'aromist-core' ), 'error' );
		}

		if ( mb_strlen( $label ) > self::MAX_LABEL ) {
			wc_add_notice( __( 'نام روی کارت هدیه بیش از حد بلند است.', 'aromist-core' ), 'error' );
		}
	}

	/**
	 * Persists the gift data on the order.
	 *
	 * @param WC_Order $order Order being created.
	 * @return void
	 */
	public static function save_to_order( $order ) {
		if ( ! $order instanceof WC_Order ) {
			return;
		}

		// phpcs:disable WordPress.Security.NonceVerification.Missing -- WooCommerce verifies the checkout nonce before this hook.
		$is_gift = ! empty( $_POST['aromist_is_gift'] );
		$label   = isset( $_POST['aromist_gift_label'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['aromist_gift_label'] ) ) ) : '';
		// phpcs:enable WordPress.Security.NonceVerification.Missing

		if ( '' !== $label ) {
			$is_gift = true; // A label without the checkbox still means a gift.
		}

		if ( $is_gift ) {
			$order->update_meta_data( self::META_IS_GIFT, 'yes' );
			$order->update_meta_data( self::META_LABEL, mb_substr( $label, 0, self::MAX_LABEL ) );
		}
	}

	/**
	 * Whether an order is a gift.
	 *
	 * @param WC_Order $order Order.
	 * @return bool
	 */
	public static function is_gift( $order ) {
		return $order instanceof WC_Order && 'yes' === $order->get_meta( self::META_IS_GIFT );
	}

	/**
	 * The label name of an order.
	 *
	 * @param WC_Order $order Order.
	 * @return string
	 */
	public static function label( $order ) {
		return $order instanceof WC_Order ? (string) $order->get_meta( self::META_LABEL ) : '';
	}

	/**
	 * Admin order screen block.
	 *
	 * @param WC_Order $order Order.
	 * @return void
	 */
	public static function render_admin( $order ) {
		if ( ! self::is_gift( $order ) ) {
			return;
		}

		printf(
			'<div class="aromist-gift-admin" style="margin-top:12px;padding:10px 12px;border:1px solid #e6dcc9;border-radius:8px;background:#fbf3e4"><strong>%1$s</strong><br>%2$s</div>',
			esc_html__( 'سفارش هدیه', 'aromist-core' ),
			esc_html( self::label( $order ) )
		);
	}

	/**
	 * Customer order details block.
	 *
	 * @param WC_Order $order Order.
	 * @return void
	 */
	public static function render_customer( $order ) {
		if ( ! self::is_gift( $order ) ) {
			return;
		}

		printf(
			'<p class="aromist-gift-note"><strong>%1$s</strong> %2$s</p>',
			esc_html__( 'کارت هدیه:', 'aromist-core' ),
			esc_html( self::label( $order ) )
		);
	}

	/**
	 * Email block.
	 *
	 * @param WC_Order $order         Order.
	 * @param bool     $sent_to_admin Whether the email goes to the admin.
	 * @param bool     $plain_text    Plain-text email.
	 * @param WC_Email $email         Email object.
	 * @return void
	 */
	public static function render_email( $order, $sent_to_admin = false, $plain_text = false, $email = null ) {
		if ( ! self::is_gift( $order ) ) {
			return;
		}

		$text = sprintf(
			/* translators: %s: label name. */
			__( 'این سفارش هدیه است. نام روی کارت: %s', 'aromist-core' ),
			self::label( $order )
		);

		if ( $plain_text ) {
			echo "\n" . esc_html( $text ) . "\n";
			return;
		}

		printf(
			'<p style="margin:16px 0;padding:12px 14px;border:1px solid #e6dcc9;border-radius:8px;background:#fbf3e4">%s</p>',
			esc_html( $text )
		);
	}
}
