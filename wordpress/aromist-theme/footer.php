<?php
/**
 * Footer: Elementor Pro location → Elementor layout slot → built-in footer,
 * then the mobile bottom bar.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

$aromist_footer_done = false;

if ( function_exists( 'elementor_theme_do_location' ) ) {
	$aromist_footer_done = (bool) elementor_theme_do_location( 'footer' );
}

if ( ! $aromist_footer_done ) {
	$aromist_footer_done = aromist_render_layout( 'footer' );
}

if ( ! $aromist_footer_done ) {
	get_template_part( 'template-parts/footer-default' );
}

aromist_mobile_nav();

wp_footer();
?>
</body>
</html>
