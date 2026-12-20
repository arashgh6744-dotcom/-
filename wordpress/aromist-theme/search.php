<?php
/**
 * Search results (products first, then content).
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

get_header();

$aromist_query    = get_search_query();
$aromist_products = array();

if ( function_exists( 'wc_get_products' ) && '' !== $aromist_query ) {
	$aromist_products = wc_get_products(
		array(
			'status' => 'publish',
			'limit'  => 12,
			's'      => $aromist_query,
		)
	);
}
?>
<main id="content" class="site-main">
	<div class="shell">
		<header class="entry-header">
			<?php aromist_breadcrumb(); ?>
			<h1 class="entry-title">
				<?php
				printf(
					/* translators: %s: search query. */
					esc_html__( 'نتایج جستجو برای «%s»', 'aromist' ),
					esc_html( $aromist_query )
				);
				?>
			</h1>
		</header>

		<?php if ( $aromist_products ) : ?>
			<div class="p-grid">
				<?php
				foreach ( $aromist_products as $aromist_product ) {
					// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- card builder escapes every value.
					echo aromist_product_card_html( $aromist_product );
				}
				?>
			</div>
		<?php endif; ?>

		<?php if ( have_posts() ) : ?>
			<div class="section-head" style="margin-top:32px">
				<h2 class="section-title"><?php esc_html_e( 'مطالب مرتبط', 'aromist' ); ?></h2>
			</div>
			<div class="mag-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					?>
					<article class="mag-card">
						<div class="mag-card__body">
							<span class="mag-card__cat"><?php echo esc_html( get_the_date() ); ?></span>
							<h2 class="mag-card__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
							<p class="mag-card__meta"><?php echo esc_html( wp_trim_words( get_the_excerpt(), 16 ) ); ?></p>
						</div>
					</article>
				<?php endwhile; ?>
			</div>

			<?php
			the_posts_pagination(
				array(
					'mid_size'  => 1,
					'prev_text' => esc_html__( 'قبلی', 'aromist' ),
					'next_text' => esc_html__( 'بعدی', 'aromist' ),
				)
			);
			?>
		<?php endif; ?>

		<?php if ( ! $aromist_products && ! have_posts() ) : ?>
			<div class="search-empty">
				<h2><?php esc_html_e( 'چیزی پیدا نشد', 'aromist' ); ?></h2>
				<p><?php esc_html_e( 'عبارت دیگری را امتحان کنید یا از فروشگاه شروع کنید.', 'aromist' ); ?></p>
				<a class="btn btn--gold" href="<?php echo esc_url( aromist_shop_url() ); ?>"><?php esc_html_e( 'رفتن به فروشگاه', 'aromist' ); ?></a>
			</div>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
