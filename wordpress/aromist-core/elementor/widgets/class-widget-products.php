<?php
/**
 * AROMIST Core — Elementor widget: product grid / rail.
 *
 * Renders dynamic products (bestsellers, newest, offers, a category, the
 * current product's related items or a manual list) through the same card
 * builder the shop loop uses. Layout is a control, so a section can be
 * re-arranged in Elementor without touching WooCommerce templates.
 *
 * @package Aromist\Core
 * @since   1.1.0
 */

namespace Aromist\Core\Elementor;

defined( 'ABSPATH' ) || exit;

use Aromist\Core\Frontend\Cards;
use Aromist\Core\Frontend\Product_UI;
use Elementor\Controls_Manager;
use Elementor\Widget_Base;

/**
 * Product grid / rail widget.
 */
class Widget_Products extends Widget_Base {

	/**
	 * Widget slug.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'aromist-products';
	}

	/**
	 * Widget title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'شبکهٔ محصولات (AROMIST)', 'aromist-core' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-products';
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
		return array( 'aromist', 'محصولات', 'products', 'grid', 'carousel', 'پرفروش' );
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
			'aromist_products_query',
			array( 'label' => __( 'محصولات', 'aromist-core' ) )
		);

		$this->add_control(
			'source',
			array(
				'label'   => __( 'منبع محصولات', 'aromist-core' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'bestsellers',
				'options' => array(
					'bestsellers' => __( 'پرفروش‌ترین‌ها', 'aromist-core' ),
					'newest'      => __( 'جدیدترین‌ها', 'aromist-core' ),
					'offers'      => __( 'تخفیف‌دارها', 'aromist-core' ),
					'featured'    => __( 'ویژه', 'aromist-core' ),
					'related'     => __( 'مرتبط با محصول جاری', 'aromist-core' ),
					'category'    => __( 'یک دستهٔ خاص', 'aromist-core' ),
					'ids'         => __( 'شناسه‌های دلخواه', 'aromist-core' ),
				),
			)
		);

		$this->add_control(
			'category',
			array(
				'label'       => __( 'نامک دسته (slug)', 'aromist-core' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => '',
				'placeholder' => 'perfume-women',
				'condition'   => array( 'source' => 'category' ),
			)
		);

		$this->add_control(
			'ids',
			array(
				'label'       => __( 'شناسه‌ها (با کاما جدا کنید)', 'aromist-core' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => '',
				'placeholder' => '12, 34, 56',
				'condition'   => array( 'source' => 'ids' ),
			)
		);

		$this->add_control(
			'limit',
			array(
				'label'   => __( 'تعداد', 'aromist-core' ),
				'type'    => Controls_Manager::NUMBER,
				'min'     => 1,
				'max'     => 16,
				'default' => 8,
			)
		);

		$this->end_controls_section();

		$this->start_controls_section(
			'aromist_products_layout',
			array( 'label' => __( 'چیدمان', 'aromist-core' ) )
		);

		$this->add_control(
			'layout',
			array(
				'label'   => __( 'نوع نمایش', 'aromist-core' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'rail',
				'options' => array(
					'rail' => __( 'نوار افقی (اسلایدری)', 'aromist-core' ),
					'grid' => __( 'شبکه', 'aromist-core' ),
				),
			)
		);

		$this->add_responsive_control(
			'columns',
			array(
				'label'      => __( 'تعداد ستون', 'aromist-core' ),
				'type'       => Controls_Manager::SELECT,
				'default'    => '4',
				'options'    => array(
					'2' => '۲',
					'3' => '۳',
					'4' => '۴',
					'5' => '۵',
					'6' => '۶',
				),
				'condition'  => array( 'layout' => 'grid' ),
				'selectors'  => array(),
			)
		);

		$this->add_control(
			'compact',
			array(
				'label'        => __( 'بدون دکمهٔ خرید در کارت', 'aromist-core' ),
				'type'         => Controls_Manager::SWITCHER,
				'return_value' => 'yes',
				'default'      => '',
			)
		);

		$this->end_controls_section();
	}

	/**
	 * Queries the products for the current settings.
	 *
	 * @param array $settings Widget settings.
	 * @return \WC_Product[]
	 */
	private static function query( $settings ) {
		if ( ! function_exists( 'wc_get_products' ) ) {
			return array();
		}

		$limit  = max( 1, min( 16, (int) $settings['limit'] ) );
		$source = (string) $settings['source'];
		$args   = array(
			'status' => 'publish',
			'limit'  => $limit,
		);

		switch ( $source ) {
			case 'newest':
				$args['orderby'] = 'date';
				$args['order']   = 'DESC';
				break;

			case 'offers':
				$on_sale = function_exists( 'wc_get_product_ids_on_sale' ) ? wc_get_product_ids_on_sale() : array();
				if ( empty( $on_sale ) ) {
					return array();
				}
				$args['include'] = array_slice( $on_sale, 0, $limit );
				break;

			case 'featured':
				$args['featured'] = true;
				break;

			case 'related':
				$product_id = get_the_ID();
				if ( $product_id && 'product' === get_post_type( $product_id ) && function_exists( 'wc_get_related_products' ) ) {
					$ids = wc_get_related_products( $product_id, $limit );
					if ( $ids ) {
						$args['include'] = $ids;
						break;
					}
				}
				$args['orderby'] = 'rand';
				break;

			case 'category':
				$slug = sanitize_title( (string) $settings['category'] );
				if ( '' === $slug ) {
					return array();
				}
				$args['category'] = array( $slug );
				break;

			case 'ids':
				$ids = array_filter( array_map( 'absint', explode( ',', (string) $settings['ids'] ) ) );
				if ( empty( $ids ) ) {
					return array();
				}
				$args['include'] = array_slice( $ids, 0, $limit );
				break;

			case 'bestsellers':
			default:
				$args['orderby']  = 'meta_value_num';
				$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- best-seller ordering, same as WooCommerce.
				$args['order']    = 'DESC';
				break;
		}

		$products = wc_get_products( $args );

		// A freshly imported catalogue may not have a total_sales row yet,
		// and a meta_key query excludes products without that meta. Fall back
		// to the newest products so a best-seller section is never empty.
		if ( empty( $products ) && 'bestsellers' === $source ) {
			$products = wc_get_products(
				array(
					'status'  => 'publish',
					'limit'   => $limit,
					'orderby' => 'date',
					'order'   => 'DESC',
				)
			);
		}

		return is_array( $products ) ? $products : array();
	}

	/**
	 * Render.
	 *
	 * @return void
	 */
	protected function render() {
		$settings = $this->get_settings_for_display();
		$products = self::query( $settings );

		Product_UI::enqueue_assets();

		if ( empty( $products ) ) {
			echo '<p class="aromist-empty">' . esc_html__( 'محصولی برای نمایش پیدا نشد.', 'aromist-core' ) . '</p>';
			return;
		}

		$layout = ( 'grid' === $settings['layout'] ) ? 'p-grid' : 'p-rail';
		$style  = '';

		if ( 'p-grid' === $layout ) {
			$columns = absint( $settings['columns'] );
			$columns = $columns ? $columns : 4;
			$mobile  = min( 2, $columns );
			$style   = sprintf( ' style="--cols:%1$d;--cols-md:%2$d;--cols-mobile:%3$d"', $columns, min( 3, $columns ), $mobile );
		}

		echo '<div class="' . esc_attr( $layout ) . '"' . $style . '>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- style string is built from absint() values above.

		foreach ( $products as $product ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Cards::html() escapes every value.
			echo Cards::html( $product, array( 'compact' => 'yes' === $settings['compact'] ) );
		}

		echo '</div>';
	}
}
