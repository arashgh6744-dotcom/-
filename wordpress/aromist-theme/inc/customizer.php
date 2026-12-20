<?php
/**
 * Customizer: brand details and Elementor layout slots.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the AROMIST panel.
 *
 * @param WP_Customize_Manager $wp_customize Customizer manager.
 * @return void
 */
function aromist_customize_register( $wp_customize ) {
	$wp_customize->add_panel(
		'aromist',
		array(
			'title'       => __( 'تنظیمات آرومیست', 'aromist' ),
			'description' => __( 'چیدمان‌های المنتور، اطلاعات تماس و شبکه‌های اجتماعی.', 'aromist' ),
			'priority'    => 20,
		)
	);

	/* ---------------------------------------------------------------------
	 * Layouts.
	 * ------------------------------------------------------------------- */

	$wp_customize->add_section(
		'aromist_layouts',
		array(
			'title'       => __( 'چیدمان‌های المنتور', 'aromist' ),
			'description' => __( 'هر بخش را می‌توانید با یک برگهٔ ساخته‌شده در المنتور جایگزین کنید. برگه را با المنتور بسازید و اینجا انتخاب کنید؛ تغییرات بعدی همان برگه، بلافاصله در سایت دیده می‌شود.', 'aromist' ),
			'panel'       => 'aromist',
			'priority'    => 10,
		)
	);

	foreach ( aromist_layout_slots() as $slot => $label ) {
		$wp_customize->add_setting(
			'aromist_' . $slot . '_layout',
			array(
				'default'           => 0,
				'sanitize_callback' => 'absint',
				'transport'         => 'refresh',
			)
		);

		$wp_customize->add_control(
			'aromist_' . $slot . '_layout',
			array(
				'label'       => $label,
				'description' => __( 'برگهٔ ساخته‌شده با المنتور را انتخاب کنید. «— انتخاب نشده —» یعنی چیدمان پیش‌فرض قالب.', 'aromist' ),
				'section'     => 'aromist_layouts',
				'type'        => 'dropdown-pages',
				'allow_addition' => false,
			)
		);
	}

	/* ---------------------------------------------------------------------
	 * Brand details used by the footer and the contact blocks.
	 * ------------------------------------------------------------------- */

	$wp_customize->add_section(
		'aromist_brand',
		array(
			'title'    => __( 'اطلاعات برند', 'aromist' ),
			'panel'    => 'aromist',
			'priority' => 20,
		)
	);

	$fields = array(
		'phone'         => array( __( 'تلفن', 'aromist' ), '021-00000000' ),
		'working_hours' => array( __( 'ساعات پاسخگویی', 'aromist' ), 'شنبه تا پنجشنبه ۱۰ تا ۱۹' ),
		'email'         => array( __( 'ایمیل', 'aromist' ), 'hello@aromist.ir' ),
		'address'       => array( __( 'نشانی', 'aromist' ), 'تهران، خیابان ولیعصر' ),
		'about'         => array( __( 'معرفی کوتاه', 'aromist' ), 'آرومیست بوتیک آنلاین عطر و رایحه؛ عطر اورجینال را بر اساس گرم انتخاب کنید و به اندازهٔ نیازتان بخرید.' ),
		'instagram'     => array( __( 'اینستاگرام (URL)', 'aromist' ), 'https://instagram.com/' ),
		'telegram'      => array( __( 'تلگرام (URL)', 'aromist' ), 'https://t.me/' ),
		'whatsapp'      => array( __( 'واتس‌اپ (URL)', 'aromist' ), 'https://wa.me/' ),
	);

	foreach ( $fields as $key => $field ) {
		$is_url = in_array( $key, array( 'instagram', 'telegram', 'whatsapp' ), true );

		$wp_customize->add_setting(
			'aromist_' . $key,
			array(
				'default'           => $field[1],
				'sanitize_callback' => $is_url ? 'esc_url_raw' : 'sanitize_text_field',
			)
		);

		$wp_customize->add_control(
			'aromist_' . $key,
			array(
				'label'   => $field[0],
				'section' => 'aromist_brand',
				'type'    => 'about' === $key ? 'textarea' : 'text',
			)
		);
	}
}
add_action( 'customize_register', 'aromist_customize_register' );

/**
 * Brand setting with a default.
 *
 * @param string $key Setting key without the prefix.
 * @return string
 */
function aromist_brand( $key ) {
	$defaults = array(
		'phone'         => '021-00000000',
		'working_hours' => 'شنبه تا پنجشنبه ۱۰ تا ۱۹',
		'email'         => 'hello@aromist.ir',
		'address'       => 'تهران، خیابان ولیعصر',
		'about'         => 'آرومیست بوتیک آنلاین عطر و رایحه؛ عطر اورجینال را بر اساس گرم انتخاب کنید و به اندازهٔ نیازتان بخرید.',
		'instagram'     => 'https://instagram.com/',
		'telegram'      => 'https://t.me/',
		'whatsapp'      => 'https://wa.me/',
	);

	$default = isset( $defaults[ $key ] ) ? $defaults[ $key ] : '';
	return (string) get_theme_mod( 'aromist_' . $key, $default );
}
