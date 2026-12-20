<?php
/**
 * Attaches the product photography to the imported products by SKU.
 *
 * Usage (inside WordPress, e.g. with WP-CLI):
 *   wp eval-file tools/attach-product-images.php /path/to/product-images
 *
 * The image file name must equal the product SKU (for example
 * bleu-de-chanel-edp.jpg), which is how aromist-product-images.zip is named.
 * Existing featured images are kept unless a second argument is passed.
 *
 * @package Aromist
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	return;
}

require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$directory = isset( $args[0] ) ? (string) $args[0] : '';
$overwrite = isset( $args[1] ) && 'force' === $args[1];

if ( ! $directory || ! is_dir( $directory ) ) {
	WP_CLI::error( 'Usage: wp eval-file attach-product-images.php /path/to/product-images [force]' );
}

if ( ! function_exists( 'wc_get_product_id_by_sku' ) ) {
	WP_CLI::error( 'WooCommerce is not active.' );
}

$files = glob( rtrim( $directory, '/' ) . '/*.{jpg,jpeg,png,webp}', GLOB_BRACE );
if ( ! $files ) {
	WP_CLI::error( 'No images found in ' . $directory );
}

$attached = 0;
$skipped  = 0;
$missing  = array();

foreach ( $files as $file ) {
	$sku        = pathinfo( $file, PATHINFO_FILENAME );
	$product_id = wc_get_product_id_by_sku( $sku );

	if ( ! $product_id ) {
		$missing[] = $sku;
		continue;
	}

	if ( get_post_thumbnail_id( $product_id ) && ! $overwrite ) {
		$skipped++;
		continue;
	}

	$tmp = wp_tempnam( basename( $file ) );
	if ( ! $tmp ) {
		WP_CLI::warning( 'Could not create a temp file for ' . $sku );
		continue;
	}

	if ( ! copy( $file, $tmp ) ) {
		WP_CLI::warning( 'Could not copy ' . $file );
		continue;
	}

	$attachment_id = media_handle_sideload(
		array(
			'name'     => basename( $file ),
			'tmp_name' => $tmp,
		),
		$product_id
	);

	if ( is_wp_error( $attachment_id ) ) {
		@unlink( $tmp ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
		WP_CLI::warning( $sku . ': ' . $attachment_id->get_error_message() );
		continue;
	}

	set_post_thumbnail( $product_id, $attachment_id );
	$attached++;
}

WP_CLI::success( sprintf( 'Attached %d images (%d already had one, %d SKUs without a product).', $attached, $skipped, count( $missing ) ) );

if ( $missing ) {
	WP_CLI::log( 'SKUs without a matching product: ' . implode( ', ', $missing ) );
}
