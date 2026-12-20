<?php
/**
 * Blog index.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="content" class="site-main">
	<div class="shell">
		<header class="entry-header">
			<?php aromist_breadcrumb(); ?>
			<h1 class="entry-title"><?php esc_html_e( 'مجله عطر آرومیست', 'aromist' ); ?></h1>
			<p class="section-sub"><?php esc_html_e( 'راهنماها، معرفی رایحه‌ها و نکته‌های انتخاب عطر.', 'aromist' ); ?></p>
		</header>

		<?php if ( have_posts() ) : ?>
			<div class="mag-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					?>
					<article class="mag-card">
						<a class="mag-card__media" href="<?php the_permalink(); ?>" aria-hidden="true" tabindex="-1">
							<?php if ( has_post_thumbnail() ) : ?>
								<?php the_post_thumbnail( 'aromist-wide', array( 'loading' => 'lazy' ) ); ?>
							<?php else : ?>
								<?php echo aromist_icon( 'sparkles', 44 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
							<?php endif; ?>
						</a>
						<div class="mag-card__body">
							<span class="mag-card__cat"><?php echo esc_html( get_the_date() ); ?></span>
							<h2 class="mag-card__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
							<p class="mag-card__meta"><?php echo esc_html( wp_trim_words( get_the_excerpt(), 18 ) ); ?></p>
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
		<?php else : ?>
			<div class="search-empty">
				<h2><?php esc_html_e( 'هنوز نوشته‌ای منتشر نشده است.', 'aromist' ); ?></h2>
			</div>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
