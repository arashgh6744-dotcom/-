<?php
/**
 * Page template.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

get_header();

$aromist_is_elementor = aromist_is_elementor_page();
$aromist_is_woo_page  = function_exists( 'is_cart' ) && ( is_cart() || is_checkout() || is_account_page() );

?>
<main id="content" class="site-main<?php echo $aromist_is_elementor ? ' is-elementor' : ''; ?>">
	<?php
	while ( have_posts() ) :
		the_post();
		?>
		<?php if ( $aromist_is_elementor ) : ?>
			<?php the_content(); ?>
		<?php else : ?>
			<div class="shell">
				<?php if ( ! $aromist_is_woo_page ) : ?>
					<div class="page-shell">
				<?php endif; ?>

				<header class="entry-header">
					<?php aromist_breadcrumb(); ?>
					<h1 class="entry-title"><?php the_title(); ?></h1>
				</header>

				<div class="entry-content">
					<?php
					the_content();
					wp_link_pages(
						array(
							'before' => '<nav class="page-links">',
							'after'  => '</nav>',
						)
					);
					?>
				</div>

				<?php if ( ! $aromist_is_woo_page ) : ?>
					</div>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<?php
	endwhile;
	?>
</main>
<?php
get_footer();
