<?php
/**
 * Theme shortcodes used by the Elementor templates.
 *
 * Keeping these in the theme means a header/footer built in Elementor can
 * embed the real search form, newsletter form and cart counters without
 * hard-coding PHP into the template.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

/**
 * [aromist_search]
 *
 * @return string
 */
function aromist_search_shortcode() {
	ob_start();
	get_search_form();
	return (string) ob_get_clean();
}
add_shortcode( 'aromist_search', 'aromist_search_shortcode' );

/**
 * [aromist_newsletter]
 *
 * @return string
 */
function aromist_newsletter_shortcode() {
	ob_start();
	?>
	<form class="newsletter-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="aromist_newsletter" />
		<?php wp_nonce_field( 'aromist_newsletter', 'aromist_newsletter_nonce' ); ?>
		<label class="sr-only" for="aromist-newsletter-embed"><?php esc_html_e( 'ایمیل', 'aromist' ); ?></label>
		<input type="email" id="aromist-newsletter-embed" name="aromist_email" placeholder="<?php esc_attr_e( 'ایمیل شما', 'aromist' ); ?>" required />
		<button type="submit" class="btn btn--gold"><?php esc_html_e( 'عضویت', 'aromist' ); ?></button>
	</form>
	<?php
	return (string) ob_get_clean();
}
add_shortcode( 'aromist_newsletter', 'aromist_newsletter_shortcode' );

/**
 * [aromist_header_tools] — account / wishlist / cart icons with live counts.
 *
 * @return string
 */
function aromist_header_tools_shortcode() {
	$wishlist_page = get_page_by_path( 'wishlist' );
	$wishlist      = $wishlist_page ? get_permalink( $wishlist_page ) : aromist_account_url();
	$count         = aromist_cart_count();

	ob_start();
	?>
	<div class="header-actions">
		<a class="account-link" href="<?php echo esc_url( aromist_account_url() ); ?>">
			<?php echo aromist_icon( 'user', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
			<span><?php echo esc_html( is_user_logged_in() ? wp_get_current_user()->display_name : __( 'ورود / ثبت‌نام', 'aromist' ) ); ?></span>
		</a>
		<a class="icon-btn" href="<?php echo esc_url( $wishlist ); ?>" aria-label="<?php esc_attr_e( 'علاقه‌مندی‌ها', 'aromist' ); ?>">
			<?php echo aromist_icon( 'heart', 19 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
		</a>
		<a class="icon-btn" href="<?php echo esc_url( aromist_cart_url() ); ?>" aria-label="<?php esc_attr_e( 'سبد خرید', 'aromist' ); ?>">
			<?php echo aromist_icon( 'bag', 19 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
			<span class="icon-btn__count header-cart-count"<?php echo $count ? '' : ' hidden'; ?>><?php echo esc_html( aromist_number( $count ) ); ?></span>
		</a>
	</div>
	<?php
	return (string) ob_get_clean();
}
add_shortcode( 'aromist_header_tools', 'aromist_header_tools_shortcode' );

/**
 * [aromist_brand] — logo/wordmark.
 *
 * @return string
 */
function aromist_brand_shortcode() {
	ob_start();
	?>
	<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
		<?php if ( has_custom_logo() ) : ?>
			<?php the_custom_logo(); ?>
		<?php else : ?>
			<span class="brand__mark">
				<span class="brand__word">AROMIST</span>
				<span class="brand__tag">THE ART OF FRAGRANCE</span>
			</span>
			<span class="brand__dot" aria-hidden="true"></span>
		<?php endif; ?>
	</a>
	<?php
	return (string) ob_get_clean();
}
add_shortcode( 'aromist_brand', 'aromist_brand_shortcode' );
