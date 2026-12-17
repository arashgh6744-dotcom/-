<?php
/**
 * AROMIST Core — uninstall.
 *
 * Removes only plugin-owned options and cron events. The gram ledger and
 * reservation tables, their rows, and all order data (immutable line
 * snapshots, restock flags) are deliberately LEFT INTACT — the ledger is the
 * audit record of every gram movement and order history must never change.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

/**
 * Deletes plugin-owned options and cron events.
 *
 * @param int $site_id Site ID (multisite support).
 * @return void
 */
function aromist_core_uninstall_site( $site_id = 0 ) {
	if ( is_multisite() && $site_id ) {
		switch_to_blog( $site_id );
	}

	// Options owned by the plugin.
	delete_option( 'aromist_core_db_version' );

	// Cron events owned by the plugin.
	wp_clear_scheduled_hook( 'aromist_sweep_expired_reservations' );

	if ( is_multisite() && $site_id ) {
		restore_current_blog();
	}
}

if ( is_multisite() ) {
	$site_ids = get_sites( array( 'fields' => 'ids', 'number' => 0 ) );

	foreach ( (array) $site_ids as $site_id ) {
		aromist_core_uninstall_site( absint( $site_id ) );
	}
} else {
	aromist_core_uninstall_site( get_current_blog_id() );
}
