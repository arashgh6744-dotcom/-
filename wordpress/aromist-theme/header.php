<?php
/**
 * Header: Elementor Pro location → Elementor layout slot → built-in header.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<link rel="profile" href="https://gmpg.org/xfn/11" />
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<a class="skip-link" href="#content"><?php esc_html_e( 'رفتن به محتوا', 'aromist' ); ?></a>

<?php
$aromist_header_done = false;

if ( function_exists( 'elementor_theme_do_location' ) ) {
	$aromist_header_done = (bool) elementor_theme_do_location( 'header' );
}

if ( ! $aromist_header_done ) {
	$aromist_header_done = aromist_render_layout( 'header' );
}

if ( ! $aromist_header_done ) {
	get_template_part( 'template-parts/header-default' );
}
