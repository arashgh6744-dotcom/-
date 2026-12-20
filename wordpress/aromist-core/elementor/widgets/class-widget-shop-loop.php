<?php
/**
 * AROMIST Core — Elementor widget: the real WooCommerce shop loop.
 *
 * Renders the current archive query (so category filters, sorting and
 * pagination keep working) inside any Elementor layout. This is what makes the
 * shop archive editable without Elementor Pro: the owner places the toolbar,
 * the grid and the pagination wherever they want.
 *
 * @package Aromist\Core
 * @since   1.1.0
 */

namespace Aromist\Core\Elementor;

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;
use Elementor\Widget_Base;

/**
 * Shop loop widget.
 */
class Widget_Shop_Loop extends Widget_Base {

	/**
	 * Widget slug.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'aromist-shop-loop';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'حلقهٔ فروشگاه (AROMIST)', 'aromist-core' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-woocommerce';
	}

	/**
	 * Category.
	 *
	 * @return string[]
	 */
	public function get_categories() {
		return array( 'aromist' );
	}

	/**
	 * Keywords.
	 *
	 * @return string[]
	 */
	public function get_keywords() {
		return array( 'aromist', 'فروشگاه', 'shop', 'archive', 'loop', 'محصولات' );
	}

	/**
	 * Styles.
	 *
	 * @return string[]
	 */
	public function get_style_depends() {
		return array( 'aromist-core' );
	}

	/**
	 * Controls.
	 *
	 * @return void
	 */
	protected function register_controls() {
		$this->start_controls_section(
			'aromist_shop_loop',
			array( 'label' => __( 'نوار ابزار و شبکه', 'aromist-core' ) )
		);

		$this->add_control(
			'show_toolbar',
			array(
				'label'        => __( 'نمایش نوار ابزار (تعداد و مرتب‌سازی)', 'aromist-core' ),
				'type'         => Controls_Manager::SWITCHER,
				'return_value' => 'yes',
				'default'      => 'yes',
			)
		);

		$this->add_control(
			'show_pagination',
			array(
				'label'        => __( 'نمایش صفحه‌بندی', 'aromist-core' ),
				'type'         => Controls_Manager::SWITCHER,
				'return_value' => 'yes',
				'default'      => 'yes',
			)
		);

		$this->add_responsive_control(
			'columns',
			array(
				'label'   => __( 'تعداد ستون', 'aromist-core' ),
				'type'    => Controls_Manager::SELECT,
				'default' => '4',
				'options' => array(
					'2' => '۲',
					'3' => '۳',
					'4' => '۴',
					'5' => '۵',
				),
			)
		);

		$this->end_controls_section();
	}

	/**
	 * Render.
	 *
	 * @return void
	 */
	protected function render() {
		if ( ! function_exists( 'woocommerce_product_loop_start' ) ) {
			echo '<p class="aromist-empty">' . esc_html__( 'ووکامرس فعال نیست.', 'aromist-core' ) . '</p>';
			return;
		}

		$settings = $this->get_settings_for_display();
		$columns  = absint( $settings['columns'] );
		$columns  = $columns ? $columns : 4;

		global $wp_query;

		$query = $wp_query instanceof \WP_Query ? $wp_query : null;
		if ( ! $query || ! $query->have_posts() ) {
			echo '<p class="aromist-empty">' . esc_html__( 'محصولی برای نمایش پیدا نشد.', 'aromist-core' ) . '</p>';
			return;
		}

		wc_set_loop_prop( 'columns', $columns );

		if ( 'yes' === $settings['show_toolbar'] ) {
			echo '<div class="shop-toolbar">';
			if ( function_exists( 'woocommerce_result_count' ) ) {
				woocommerce_result_count();
			}
			if ( function_exists( 'woocommerce_catalog_ordering' ) ) {
				woocommerce_catalog_ordering();
			}
			echo '</div>';
		}

		woocommerce_product_loop_start();

		while ( $query->have_posts() ) {
			$query->the_post();
			wc_get_template_part( 'content', 'product' );
		}

		woocommerce_product_loop_end();

		if ( 'yes' === $settings['show_pagination'] && function_exists( 'woocommerce_pagination' ) ) {
			woocommerce_pagination();
		}

		wp_reset_postdata();
	}
}
