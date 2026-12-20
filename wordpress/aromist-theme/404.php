<?php
/**
 * 404.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="content" class="site-main">
	<div class="shell">
		<div class="error-404">
			<h1>۴۰۴</h1>
			<h2><?php esc_html_e( 'این صفحه پیدا نشد', 'aromist' ); ?></h2>
			<p><?php esc_html_e( 'ممکن است نشانی تغییر کرده باشد. از فروشگاه یا جستجو ادامه دهید.', 'aromist' ); ?></p>
			<div class="hero__cta" style="justify-content:center">
				<a class="btn btn--gold" href="<?php echo esc_url( aromist_shop_url() ); ?>"><?php esc_html_e( 'رفتن به فروشگاه', 'aromist' ); ?></a>
				<a class="btn btn--ghost" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'صفحه اصلی', 'aromist' ); ?></a>
			</div>
			<div style="max-width:420px;margin:24px auto 0"><?php get_search_form(); ?></div>
		</div>
	</div>
</main>
<?php
get_footer();
