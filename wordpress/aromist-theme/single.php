<?php
/**
 * Single post.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="content" class="site-main">
	<div class="shell">
		<?php
		while ( have_posts() ) :
			the_post();
			?>
			<article <?php post_class( 'page-shell' ); ?>>
				<header class="entry-header">
					<?php aromist_breadcrumb(); ?>
					<h1 class="entry-title"><?php the_title(); ?></h1>
					<p class="entry-meta">
						<?php echo esc_html( get_the_date() ); ?>
						<?php if ( get_the_author() ) : ?>
							· <?php echo esc_html( get_the_author() ); ?>
						<?php endif; ?>
					</p>
				</header>

				<?php if ( has_post_thumbnail() ) : ?>
					<figure class="entry-media"><?php the_post_thumbnail( 'aromist-wide', array( 'loading' => 'lazy' ) ); ?></figure>
				<?php endif; ?>

				<div class="entry-content">
					<?php the_content(); ?>
				</div>

				<?php
				if ( comments_open() || get_comments_number() ) {
					comments_template();
				}
				?>
			</article>
			<?php
		endwhile;
		?>
	</div>
</main>
<?php
get_footer();
