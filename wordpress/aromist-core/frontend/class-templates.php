<?php
/**
 * AROMIST Core — template loader.
 *
 * A tiny wc_get_template()-style helper. It checks the active (parent and
 * child) theme for `aromist/{template}` first, then falls back to the
 * plugin's own `templates/` directory. When WooCommerce is active the lookup
 * is delegated to wc_get_template() so WooCommerce template caching applies.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Returns the trailingslashed path to the plugin's templates directory.
 *
 * @return string
 */
function aromist_core_templates_dir() {
	if ( defined( 'AROMIST_CORE_DIR' ) ) {
		$root = (string) constant( 'AROMIST_CORE_DIR' );
	} else {
		// Fallback when the bootstrap constant is not defined: this file
		// lives in `frontend/`, so the plugin root is one level up.
		$root = trailingslashit( dirname( __DIR__ ) );
	}

	return $root . 'templates/';
}

if ( ! function_exists( 'aromist_get_template' ) ) {
	/**
	 * Loads a template, theme override first.
	 *
	 * Theme override location:  yourtheme/aromist/{template_name}
	 * Plugin fallback location: {plugin}/templates/{template_name}
	 *
	 * Example:
	 *   aromist_get_template( 'sections/guide-cta.php', array( 'headline' => '…' ) );
	 *   → loads yourtheme/aromist/sections/guide-cta.php when it exists,
	 *     otherwise plugins/aromist-core/templates/sections/guide-cta.php.
	 *
	 * @param string $template_name Template path relative to the templates root, e.g. 'single-product/aromist-weights.php'.
	 * @param array  $args          Optional. Extracted into the template scope. Must not contain keys 'template_name', 'located'.
	 * @param string $default_path  Optional. Absolute trailingslashed fallback directory. Defaults to the plugin templates dir.
	 * @return void
	 */
	function aromist_get_template( $template_name, $args = array(), $default_path = '' ) {
		if ( '' === $default_path ) {
			$default_path = aromist_core_templates_dir();
		}

		if ( function_exists( 'wc_get_template' ) ) {
			// wc_get_template() looks for the template in the theme under
			// {template_path}/{template_name} before using $default_path,
			// which gives us the `aromist/` override directory for free.
			wc_get_template( $template_name, $args, 'aromist/', $default_path );
			return;
		}

		// WooCommerce-less fallback: theme (parent or child) first, then plugin.
		$located = locate_template( array( 'aromist/' . $template_name ) );
		if ( ! $located ) {
			$located = $default_path . $template_name;
		}
		if ( ! file_exists( $located ) ) {
			return; // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_trigger_error -- silently skip missing templates.
		}

		// phpcs:ignore WordPress.PHP.DontExtract.extract_extract -- template scope, same contract as wc_get_template().
		extract( $args, EXTR_SKIP );
		include $located;
	}
}
