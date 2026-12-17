<?php
/**
 * AROMIST Core — Elementor widget: price per gram.
 *
 * Renders the same markup as [aromist_price_per_gram] through
 * Aromist\Core\Frontend\Product_UI::price_per_gram_html().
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
 * Price-per-gram widget.
 */
class Widget_Price_Per_Gram extends Widget_Base {

	/**
	 * Widget slug.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'aromist-price-per-gram';
	}

	/**
	 * Widget title (Persian).
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'قیمت هر گرم (AROMIST)', 'aromist-core' );
	}

	/**
	 * Widget icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-price-table';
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
		return array( 'aromist', 'عطر', 'قیمت', 'گرم', 'perfume', 'price', 'grams' );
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
				'label' => __( 'تنظیمات قیمت', 'aromist-core' ),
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

		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- every dynamic value is escaped in price_per_gram_html().
		echo Product_UI::price_per_gram_html( isset( $settings['product_id'] ) ? absint( $settings['product_id'] ) : 0 );
	}
}
