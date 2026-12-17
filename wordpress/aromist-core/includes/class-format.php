<?php
/**
 * AROMIST Core — Persian (fa-IR) number formatting for admin, cart and REST
 * output. Mirrors the digit handling of the shipped frontend helpers so
 * backend screens render the same Persian digits and «تومان» suffix.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Persian number formatting helpers.
 */
final class AROMIST_Format {

	/**
	 * Converts Western digits (0-9) to Persian digits (۰-۹).
	 *
	 * @param string|int|float $value Value to convert.
	 * @return string
	 */
	public static function fa_digits( $value ) {
		$western = array( '0', '1', '2', '3', '4', '5', '6', '7', '8', '9' );
		$persian = array( '۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹' );

		return str_replace( $western, $persian, (string) $value );
	}

	/**
	 * Formats a number with Persian digits and the Arabic thousands
	 * separator «٬». Whole numbers stay whole.
	 *
	 * @param string|int|float $number  Number to format.
	 * @param int|null         $decimals Decimal places; null = auto (0 for integers).
	 * @return string
	 */
	public static function fa_number( $number, $decimals = null ) {
		$number = (float) $number;

		if ( null === $decimals ) {
			$decimals = ( abs( $number - round( $number ) ) < 0.0001 ) ? 0 : 2;
		}

		return self::fa_digits( number_format( $number, (int) $decimals, '.', '٬' ) );
	}

	/**
	 * Formats a signed gram change for the ledger (+ / −).
	 *
	 * @param int $change Signed gram change.
	 * @return string
	 */
	public static function fa_change( $change ) {
		$change = (int) $change;

		if ( $change > 0 ) {
			return '+' . self::fa_number( $change );
		}
		if ( $change < 0 ) {
			return '−' . self::fa_number( abs( $change ) );
		}

		return self::fa_number( 0 );
	}

	/**
	 * Formats an amount as a Persian price with «تومان».
	 *
	 * @param string|int|float $amount Amount in Toman.
	 * @return string
	 */
	public static function fa_price( $amount ) {
		return self::fa_number( $amount ) . ' ' . __( 'تومان', 'aromist-core' );
	}

	/**
	 * Human label for a ledger reason key.
	 *
	 * @param string $reason Reason key.
	 * @return string
	 */
	public static function reason_label( $reason ) {
		$labels = array(
			AROMIST_Inventory::REASON_PURCHASE      => __( 'فروش (پرداخت‌شده)', 'aromist-core' ),
			AROMIST_Inventory::REASON_LATE_PURCHASE => __( 'فروش (رزرو منقضی‌شده)', 'aromist-core' ),
			AROMIST_Inventory::REASON_RESTOCK       => __( 'بازگشت به موجودی (تأیید مدیر)', 'aromist-core' ),
			AROMIST_Inventory::REASON_ADJUST        => __( 'تنظیم دستی موجودی', 'aromist-core' ),
			AROMIST_Inventory::REASON_EDIT          => __( 'ویرایش محصول', 'aromist-core' ),
		);

		$reason = (string) $reason;

		return isset( $labels[ $reason ] ) ? $labels[ $reason ] : $reason;
	}
}
