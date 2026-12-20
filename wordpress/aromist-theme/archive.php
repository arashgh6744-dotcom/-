<?php
/**
 * Archive (categories, tags, dates, author).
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
			<h1 class="entry-title"><?php echo esc_html( wp_strip_all_tags( get_the_archive_title() ) ); ?></h1>
			<?php the_archive_description( '<div class="section-sub">', '</div>' ); ?>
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
			<div class="search-empty"><h2><?php esc_html_e( 'موردی یافت نشد.', 'aromist' ); ?></h2></div>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
