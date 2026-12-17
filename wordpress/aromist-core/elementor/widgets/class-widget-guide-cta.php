<?php
/**
 * AROMIST Core — Elementor widget: fragrance-guide CTA.
 *
 * Renders the same markup as [aromist_guide_cta] through
 * Aromist\Core\Frontend\Shortcodes::guide_cta_html(), so the CTA target and
 * the step bullets stay filterable by the plugin's filters.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

namespace Aromist\Core\Elementor;

defined( 'ABSPATH' ) || exit;

use Aromist\Core\Frontend\Product_UI;
use Aromist\Core\Frontend\Shortcodes;
use Elementor\Controls_Manager;
use Elementor\Widget_Base;

/**
 * Fragrance-guide CTA widget.
 */
class Widget_Guide_CTA extends Widget_Base {

	/**
	 * Widget slug.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'aromist-guide-cta';
	}

	/**
	 * Widget title (Persian).
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'راهنمای انتخاب عطر (AROMIST)', 'aromist-core' );
	}

	/**
	 * Widget icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-banner';
	}

	/**
	 * Widget categories.
	 *
	 * @return string[]
	 */
	public function get_categories() {
		return array( 'aromist' );
	}

	/**
	 * Search keywords (Persian + English).
	 *
	 * @return string[]
	 */
	public function get_keywords() {
		return array( 'aromist', 'عطر', 'راهنما', 'fragrance', 'guide', 'cta' );
	}

	/**
	 * Styles this widget depends on.
	 *
	 * @return string[]
	 */
	public function get_style_depends() {
		return array( 'aromist-core' );
	}

	/**
	 * Editor controls. Defaults are intentionally empty so the plugin's
	 * (filterable) Persian defaults apply unless the editor overrides them.
	 *
	 * @return void
	 */
	protected function register_controls() {
		$this->start_controls_section(
			'aromist_section_content',
			array(
				'label' => __( 'محتوا', 'aromist-core' ),
			)
		);

		$this->add_control(
			'eyebrow',
			array(
				'label'       => __( 'عنوان کوچک', 'aromist-core' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => '',
				'placeholder' => __( 'راهنمای خرید', 'aromist-core' ),
			)
		);

		$this->add_control(
			'headline',
			array(
				'label'       => __( 'تیتر', 'aromist-core' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => '',
				'placeholder' => __( 'راهنمای انتخاب عطر', 'aromist-core' ),
			)
		);

		$this->add_control(
			'description',
			array(
				'label'       => __( 'توضیح', 'aromist-core' ),
				'type'        => Controls_Manager::TEXTAREA,
				'default'     => '',
				'rows'        => 4,
				'description' => __( 'توضیح کوتاه بخش؛ خالی بماند تا متن پیش‌فرض افزونه نمایش داده شود.', 'aromist-core' ),
			)
		);

		$this->add_control(
			'steps',
			array(
				'label'       => __( 'مرحله‌ها (هر خط یک مرحله)', 'aromist-core' ),
				'type'        => Controls_Manager::TEXTAREA,
				'default'     => '',
				'rows'        => 4,
				'description' => __( 'خالی بماند تا مراحل پیش‌فرض افزونه نمایش داده شود.', 'aromist-core' ),
			)
		);

		$this->add_control(
			'button_label',
			array(
				'label'       => __( 'متن دکمه', 'aromist-core' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => '',
				'placeholder' => __( 'شروع راهنمای انتخاب عطر', 'aromist-core' ),
			)
		);

		$this->add_control(
			'button_url',
			array(
				'label'       => __( 'لینک دکمه', 'aromist-core' ),
				'type'        => Controls_Manager::URL,
				'default'     => array(),
				'description' => __( 'در صورت خالی‌گذاشتن، مسیر راهنمای عطر استفاده می‌شود.', 'aromist-core' ),
			)
		);

		$this->end_controls_section();
	}

	/**
	 * Frontend render — delegates to the shared builder.
	 *
	 * @return void
	 */
	protected function render() {
		$settings = $this->get_settings_for_display();

		// Only pass non-empty values so the plugin's filterable defaults apply.
		$args = array();
		foreach ( array( 'eyebrow', 'headline', 'description', 'steps', 'button_label' ) as $key ) {
			if ( ! empty( $settings[ $key ] ) ) {
				$args[ $key ] = $settings[ $key ];
			}
		}
		if ( ! empty( $settings['button_url']['url'] ) ) {
			$args['button_url'] = $settings['button_url']['url'];
		}

		Product_UI::enqueue_assets();

		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- assembled from a fully escaped template (esc_html/esc_url on every dynamic value).
		echo Shortcodes::guide_cta_html( $args );
	}
}
