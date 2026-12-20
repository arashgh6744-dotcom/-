<?php
/**
 * Built-in landing page used until an Elementor homepage is assigned.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

$aromist_bestsellers = array();
if ( function_exists( 'wc_get_products' ) ) {
	$aromist_bestsellers = wc_get_products(
		array(
			'status'  => 'publish',
			'limit'   => 8,
			'orderby' => 'meta_value_num',
			'order'   => 'DESC',
			'meta_key' => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- small catalogue query, matches WooCommerce best-seller ordering.
		)
	);

	if ( empty( $aromist_bestsellers ) ) {
		$aromist_bestsellers = wc_get_products(
			array(
				'status'  => 'publish',
				'limit'   => 8,
				'orderby' => 'date',
				'order'   => 'DESC',
			)
		);
	}
}

$aromist_categories = array();
if ( taxonomy_exists( 'product_cat' ) ) {
	$aromist_terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => false,
			'parent'     => 0,
			'number'     => 6,
		)
	);
	if ( ! is_wp_error( $aromist_terms ) ) {
		$aromist_categories = $aromist_terms;
	}
}
?>
<div class="shell">
	<section class="hero" aria-label="<?php esc_attr_e( 'معرفی آرومیست', 'aromist' ); ?>">
		<div class="hero__viewport">
			<div class="hero__slide is-active">
				<div class="hero__content">
					<span class="hero__badge"><?php esc_html_e( 'بوتیک عطر آرومیست', 'aromist' ); ?></span>
					<h1 class="hero__title"><?php esc_html_e( 'عطر اورجینال را با گرم انتخاب کنید', 'aromist' ); ?></h1>
					<p class="hero__sub"><?php esc_html_e( 'به اندازهٔ نیازتان بخرید: وزن دلخواه را انتخاب کنید و قیمت همان لحظه بر اساس قیمت هر گرم محاسبه می‌شود.', 'aromist' ); ?></p>
					<div class="hero__cta">
						<a class="btn btn--gold" href="<?php echo esc_url( aromist_shop_url() ); ?>"><?php esc_html_e( 'شروع خرید', 'aromist' ); ?></a>
						<a class="btn btn--ghost" href="<?php echo esc_url( home_url( '/fragrance-guide/' ) ); ?>"><?php esc_html_e( 'راهنمای انتخاب عطر', 'aromist' ); ?></a>
					</div>
				</div>
				<div class="hero__art"><?php echo aromist_bottle_svg( 'aromist-hero' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></div>
			</div>
		</div>
	</section>
</div>

<?php if ( $aromist_categories ) : ?>
	<section class="cat-circles">
		<div class="shell">
			<div class="cat-circles__card">
				<div class="cat-circles__row">
					<?php foreach ( $aromist_categories as $aromist_cat ) : ?>
						<a class="cat-circle" href="<?php echo esc_url( get_term_link( $aromist_cat ) ); ?>">
							<span class="cat-circle__ring"><?php echo aromist_bottle_svg( $aromist_cat->slug ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
							<span class="cat-circle__label"><?php echo esc_html( $aromist_cat->name ); ?></span>
						</a>
					<?php endforeach; ?>
				</div>
			</div>
		</div>
	</section>
<?php endif; ?>

<?php if ( $aromist_bestsellers ) : ?>
	<section class="section">
		<div class="shell">
			<div class="section-head">
				<div>
					<h2 class="section-title"><?php esc_html_e( 'پرفروش‌ترین رایحه‌ها', 'aromist' ); ?></h2>
					<p class="section-sub"><?php esc_html_e( 'انتخاب مشتریان آرومیست', 'aromist' ); ?></p>
				</div>
				<a class="section-link" href="<?php echo esc_url( add_query_arg( 'orderby', 'popularity', aromist_shop_url() ) ); ?>"><?php esc_html_e( 'مشاهده همه', 'aromist' ); ?></a>
			</div>
			<div class="p-rail">
				<?php
				foreach ( $aromist_bestsellers as $aromist_product ) {
					// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- card builder escapes every value.
					echo aromist_product_card_html( $aromist_product );
				}
				?>
			</div>
		</div>
	</section>
<?php endif; ?>

<?php if ( shortcode_exists( 'aromist_guide_cta' ) ) : ?>
	<section class="section">
		<div class="shell"><?php echo do_shortcode( '[aromist_guide_cta]' ); ?></div>
	</section>
<?php endif; ?>

<?php if ( $aromist_bestsellers ) : ?>
	<section class="section">
		<div class="shell">
			<div class="section-head">
				<div>
					<h2 class="section-title"><?php esc_html_e( 'تازه‌ها', 'aromist' ); ?></h2>
					<p class="section-sub"><?php esc_html_e( 'جدیدترین‌های رسیده به بوتیک', 'aromist' ); ?></p>
				</div>
				<a class="section-link" href="<?php echo esc_url( aromist_shop_url() ); ?>"><?php esc_html_e( 'مشاهده همه', 'aromist' ); ?></a>
			</div>
			<div class="p-grid">
				<?php
				$aromist_newest = function_exists( 'wc_get_products' ) ? wc_get_products(
					array(
						'status'  => 'publish',
						'limit'   => 4,
						'orderby' => 'date',
						'order'   => 'DESC',
					)
				) : array();

				foreach ( $aromist_newest as $aromist_product ) {
					// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- card builder escapes every value.
					echo aromist_product_card_html( $aromist_product );
				}
				?>
			</div>
		</div>
	</section>
<?php endif; ?>
