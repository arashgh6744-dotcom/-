<?php
/**
 * Newsletter form handler (footer).
 *
 * Addresses are stored in a single option so the store works without an
 * external email provider; swap in your provider's API later if needed.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

/**
 * Stores a subscriber and redirects back to the page the form was on.
 *
 * @return void
 */
function aromist_newsletter_subscribe() {
	check_admin_referer( 'aromist_newsletter', 'aromist_newsletter_nonce' );

	$email    = isset( $_POST['aromist_email'] ) ? sanitize_email( wp_unslash( $_POST['aromist_email'] ) ) : '';
	$redirect = wp_get_referer() ? wp_get_referer() : home_url( '/' );

	if ( is_email( $email ) ) {
		$list = (array) get_option( 'aromist_newsletter_subscribers', array() );
		$list = array_values( array_unique( array_filter( array_map( 'sanitize_email', $list ) ) ) );

		if ( ! in_array( $email, $list, true ) ) {
			$list[] = $email;
			update_option( 'aromist_newsletter_subscribers', array_slice( $list, -5000 ), false );
		}

		$redirect = add_query_arg( 'newsletter', 'ok', $redirect );
	} else {
		$redirect = add_query_arg( 'newsletter', 'invalid', $redirect );
	}

	wp_safe_redirect( $redirect );
	exit;
}
add_action( 'admin_post_aromist_newsletter', 'aromist_newsletter_subscribe' );
add_action( 'admin_post_nopriv_aromist_newsletter', 'aromist_newsletter_subscribe' );
