<?php
/**
 * WooCommerce wrapper.
 *
 * Order of precedence:
 *   1. Elementor Pro Theme Builder template (single / archive location).
 *   2. An Elementor page assigned to the "product" or "archive" slot in the
 *      Customizer (works with Elementor Free).
 *   3. WooCommerce's own templates, styled by the theme.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

$aromist_is_product = function_exists( 'is_product' ) && is_product();
$aromist_is_archive = function_exists( 'is_shop' ) && ( is_shop() || is_product_taxonomy() );
$aromist_uses_layout = ( $aromist_is_product && aromist_has_layout( 'product' ) )
	|| ( $aromist_is_archive && aromist_has_layout( 'archive' ) );

get_header();
?>
<main id="content" class="site-main<?php echo $aromist_uses_layout ? ' is-elementor' : ''; ?>">
	<?php
	$aromist_handled = false;

	if ( function_exists( 'elementor_theme_do_location' ) ) {
		if ( $aromist_is_product ) {
			$aromist_handled = (bool) elementor_theme_do_location( 'single' );
		} elseif ( $aromist_is_archive ) {
			$aromist_handled = (bool) elementor_theme_do_location( 'archive' );
		}
	}

	if ( ! $aromist_handled ) {
		if ( $aromist_is_product && aromist_has_layout( 'product' ) ) {
			while ( have_posts() ) {
				the_post();
			}

			$aromist_product = wc_get_product( get_the_ID() );
			if ( $aromist_product ) {
				$GLOBALS['product'] = $aromist_product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WooCommerce template contract.
				wc_setup_product_data( get_post( get_the_ID() ) );
			}

			aromist_render_layout( 'product' );
		} elseif ( $aromist_is_archive && aromist_has_layout( 'archive' ) ) {
			aromist_render_layout( 'archive' );
		} else {
			woocommerce_content();
		}
	}
	?>
</main>
<?php
get_footer();
