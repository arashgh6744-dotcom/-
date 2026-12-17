<?php
/**
 * AROMIST Core — Elementor widget: weight selector.
 *
 * Renders the same markup as [aromist_weights] through
 * Aromist\Core\Frontend\Product_UI::weights_html().
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

namespace Aromist\Core\Elementor;

defined( 'ABSPATH' ) || exit;

use Aromist\Core\Frontend\Product_UI;
use Elementor\Controls_Manager;
use Elementor\Widget_Base;

/**
 * Weight selector widget.
 */
class Widget_Weights extends Widget_Base {

	/**
	 * Widget slug.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'aromist-weights';
	}

	/**
	 * Widget title (Persian).
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'انتخاب وزن عطر (AROMIST)', 'aromist-core' );
	}

	/**
	 * Widget icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-product-add-to-cart';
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
		return array( 'aromist', 'عطر', 'وزن', 'گرم', 'perfume', 'weight', 'grams' );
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
	 * Editor controls.
	 *
	 * @return void
	 */
	protected function register_controls() {
		$this->start_controls_section(
			'aromist_section_settings',
			array(
				'label' => __( 'تنظیمات وزن', 'aromist-core' ),
			)
		);

		$this->add_control(
			'product_id',
			array(
				'label'       => __( 'شناسه محصول', 'aromist-core' ),
				'type'        => Controls_Manager::TEXT,
				'input_type'  => 'text',
				'default'     => '',
				'description' => __( 'در صورت خالی‌گذاشتن، محصول جاری صفحه استفاده می‌شود.', 'aromist-core' ),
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

		Product_UI::enqueue_assets();

		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- assembled from a fully escaped template (esc_html/esc_attr on every dynamic value).
		echo Product_UI::weights_html( isset( $settings['product_id'] ) ? absint( $settings['product_id'] ) : 0 );
	}
}
