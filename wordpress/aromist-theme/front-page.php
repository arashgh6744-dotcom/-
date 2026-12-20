<?php
/**
 * Front page: renders the Elementor-built homepage, or a built-in landing
 * page when no content has been assigned yet.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

get_header();

$aromist_is_elementor = aromist_is_elementor_page();
?>
<main id="content" class="site-main<?php echo $aromist_is_elementor ? ' is-elementor' : ''; ?>">
	<?php
	if ( is_page() && have_posts() ) {
		while ( have_posts() ) {
			the_post();

			if ( $aromist_is_elementor ) {
				the_content();
			} elseif ( '' !== trim( wp_strip_all_tags( get_the_content() ) ) ) {
				echo '<div class="shell"><div class="page-shell"><div class="entry-content">';
				the_content();
				echo '</div></div></div>';
			} else {
				get_template_part( 'template-parts/home-fallback' );
			}
		}
	} else {
		get_template_part( 'template-parts/home-fallback' );
	}
	?>
</main>
<?php
get_footer();
