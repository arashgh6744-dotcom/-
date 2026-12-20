<?php
/**
 * Built-in header.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

$aromist_account_label = is_user_logged_in()
	? wp_get_current_user()->display_name
	: __( 'ورود / ثبت‌نام', 'aromist' );

$aromist_cart_count = aromist_cart_count();
$aromist_wishlist   = get_page_by_path( 'wishlist' );
$aromist_wishlist   = $aromist_wishlist ? get_permalink( $aromist_wishlist ) : aromist_account_url();

$aromist_categories = array();
if ( taxonomy_exists( 'product_cat' ) ) {
	$aromist_terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => false,
			'parent'     => 0,
			'number'     => 8,
		)
	);
	if ( ! is_wp_error( $aromist_terms ) ) {
		$aromist_categories = $aromist_terms;
	}
}
?>
<header class="site-header" data-aromist-header>
	<div class="header-bar">
		<div class="shell header-main">
			<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php esc_attr_e( 'آرومیست، صفحه اصلی', 'aromist' ); ?>">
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

			<div class="header-search"><?php get_search_form(); ?></div>

			<div class="header-actions">
				<a class="account-link" href="<?php echo esc_url( aromist_account_url() ); ?>">
					<?php echo aromist_icon( 'user', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
					<span><?php echo esc_html( $aromist_account_label ); ?></span>
				</a>

				<a class="icon-btn" href="<?php echo esc_url( $aromist_wishlist ); ?>" aria-label="<?php esc_attr_e( 'علاقه‌مندی‌ها', 'aromist' ); ?>">
					<?php echo aromist_icon( 'heart', 19 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				</a>

				<a class="icon-btn" href="<?php echo esc_url( aromist_cart_url() ); ?>" aria-label="<?php esc_attr_e( 'سبد خرید', 'aromist' ); ?>">
					<?php echo aromist_icon( 'bag', 19 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
					<span class="icon-btn__count header-cart-count"<?php echo $aromist_cart_count ? '' : ' hidden'; ?>><?php echo esc_html( aromist_number( $aromist_cart_count ) ); ?></span>
				</a>

				<button type="button" class="icon-btn" data-drawer-open aria-label="<?php esc_attr_e( 'منو', 'aromist' ); ?>" aria-controls="aromist-drawer" aria-expanded="false">
					<?php echo aromist_icon( 'menu', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				</button>
			</div>
		</div>

		<nav class="header-nav" aria-label="<?php esc_attr_e( 'ناوبری اصلی', 'aromist' ); ?>">
			<div class="shell">
				<?php if ( has_nav_menu( 'primary' ) ) : ?>
					<?php
					wp_nav_menu(
						array(
							'theme_location' => 'primary',
							'container'      => false,
							'menu_class'     => 'header-nav__inner',
							'depth'          => 1,
							'fallback_cb'    => false,
						)
					);
					?>
				<?php else : ?>
					<?php aromist_primary_menu_fallback(); ?>
				<?php endif; ?>
			</div>
		</nav>

		<div class="shell header-mobile-search"><?php get_search_form(); ?></div>
	</div>

	<div class="drawer" id="aromist-drawer" data-drawer hidden>
		<div class="drawer__overlay" data-drawer-close></div>
		<div class="drawer__panel" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'منوی موبایل', 'aromist' ); ?>">
			<div class="drawer__head">
				<span class="brand__mark">
					<span class="brand__word">AROMIST</span>
					<span class="brand__tag">THE ART OF FRAGRANCE</span>
				</span>
				<button type="button" class="icon-btn" data-drawer-close aria-label="<?php esc_attr_e( 'بستن', 'aromist' ); ?>">
					<?php echo aromist_icon( 'close', 20 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
				</button>
			</div>

			<nav class="drawer__nav" aria-label="<?php esc_attr_e( 'منوی موبایل', 'aromist' ); ?>">
				<?php if ( has_nav_menu( 'mobile' ) ) : ?>
					<?php
					wp_nav_menu(
						array(
							'theme_location' => 'mobile',
							'container'      => false,
							'menu_class'     => 'drawer__nav-list',
							'depth'          => 1,
							'fallback_cb'    => false,
						)
					);
					?>
				<?php else : ?>
					<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'خانه', 'aromist' ); ?><span aria-hidden="true">‹</span></a>
					<a href="<?php echo esc_url( aromist_shop_url() ); ?>"><?php esc_html_e( 'همه عطرها', 'aromist' ); ?><span aria-hidden="true">‹</span></a>
					<a href="<?php echo esc_url( home_url( '/fragrance-guide/' ) ); ?>"><?php esc_html_e( 'راهنمای انتخاب عطر', 'aromist' ); ?><span aria-hidden="true">‹</span></a>
					<a href="<?php echo esc_url( aromist_account_url() ); ?>"><?php esc_html_e( 'حساب کاربری', 'aromist' ); ?><span aria-hidden="true">‹</span></a>
					<a href="<?php echo esc_url( home_url( '/about/' ) ); ?>"><?php esc_html_e( 'درباره آرومیست', 'aromist' ); ?><span aria-hidden="true">‹</span></a>
					<a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><?php esc_html_e( 'تماس با ما', 'aromist' ); ?><span aria-hidden="true">‹</span></a>
				<?php endif; ?>
			</nav>

			<?php if ( $aromist_categories ) : ?>
				<div class="drawer__section">
					<h3><?php esc_html_e( 'دسته‌بندی‌ها', 'aromist' ); ?></h3>
					<div class="drawer__chips">
						<?php foreach ( $aromist_categories as $aromist_cat ) : ?>
							<a href="<?php echo esc_url( get_term_link( $aromist_cat ) ); ?>"><?php echo esc_html( $aromist_cat->name ); ?></a>
						<?php endforeach; ?>
					</div>
				</div>
			<?php endif; ?>

			<div class="drawer__section">
				<h3><?php esc_html_e( 'حساب من', 'aromist' ); ?></h3>
				<div class="drawer__chips">
					<a href="<?php echo esc_url( aromist_account_url() ); ?>"><?php esc_html_e( 'سفارش‌ها', 'aromist' ); ?></a>
					<a href="<?php echo esc_url( $aromist_wishlist ); ?>"><?php esc_html_e( 'علاقه‌مندی‌ها', 'aromist' ); ?></a>
					<a href="<?php echo esc_url( aromist_cart_url() ); ?>"><?php esc_html_e( 'سبد خرید', 'aromist' ); ?></a>
				</div>
			</div>
		</div>
	</div>
</header>
