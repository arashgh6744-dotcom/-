<?php
/**
 * AROMIST Core — Elementor widget: one product field.
 *
 * Lets a single-product layout be assembled entirely in Elementor: drop the
 * gallery, title, price, weight selector, add-to-cart form, tabs, attributes,
 * reviews or related products wherever you want. Each part calls the same
 * WooCommerce template function the default page uses, so behaviour never
 * diverges from the business layer.
 *
 * @package Aromist\Core
 * @since   1.1.0
 */

namespace Aromist\Core\Elementor;

defined( 'ABSPATH' ) || exit;

use Aromist\Core\Frontend\Product_UI;
use Elementor\Controls_Manager;
use Elementor\Widget_Base;

/**
 * Product field widget.
 */
class Widget_Product_Part extends Widget_Base {

	/**
	 * Widget slug.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'aromist-product-part';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'بخش محصول (AROMIST)', 'aromist-core' );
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
		return array( 'aromist', 'محصول', 'گالری', 'قیمت', 'خرید', 'product', 'gallery', 'tabs', 'reviews' );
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
			'aromist_part',
			array( 'label' => __( 'بخش محصول', 'aromist-core' ) )
		);

		$this->add_control(
			'field',
			array(
				'label'   => __( 'کدام بخش؟', 'aromist-core' ),
				'type'    => Controls_Manager::SELECT,
				'default' => 'title',
				'options' => array(
					'gallery'        => __( 'گالری تصاویر (با زوم و لایت‌باکس)', 'aromist-core' ),
					'title'          => __( 'نام محصول', 'aromist-core' ),
					'rating'         => __( 'امتیاز و نظرات (خلاصه)', 'aromist-core' ),
					'price'          => __( 'قیمت', 'aromist-core' ),
					'price_per_gram' => __( 'قیمت هر گرم', 'aromist-core' ),
					'excerpt'        => __( 'توضیح کوتاه', 'aromist-core' ),
					'add_to_cart'    => __( 'انتخاب وزن و افزودن به سبد', 'aromist-core' ),
					'stock'          => __( 'موجودی به گرم', 'aromist-core' ),
					'meta'           => __( 'دسته‌ها و برچسب‌ها', 'aromist-core' ),
					'attributes'     => __( 'جدول مشخصات', 'aromist-core' ),
					'tabs'           => __( 'تب‌های اطلاعات محصول', 'aromist-core' ),
					'reviews'        => __( 'نظرات مشتریان', 'aromist-core' ),
					'related'        => __( 'محصولات مرتبط', 'aromist-core' ),
				),
			)
		);

		$this->add_control(
			'product_id',
			array(
				'label'       => __( 'شناسه محصول', 'aromist-core' ),
				'type'        => Controls_Manager::TEXT,
				'default'     => '',
				'description' => __( 'خالی بماند تا محصول جاری صفحه استفاده شود (برای پیش‌نمایش در ادیتور می‌توانید یک شناسه وارد کنید).', 'aromist-core' ),
			)
		);

		$this->end_controls_section();
	}

	/**
	 * Resolves the product and sets up the WooCommerce globals.
	 *
	 * @param int $product_id Product ID from the control (0 = current).
	 * @return \WC_Product|null
	 */
	private static function resolve( $product_id ) {
		if ( ! function_exists( 'wc_get_product' ) ) {
			return null;
		}

		$product_id = absint( $product_id );
		if ( ! $product_id ) {
			$product_id = get_the_ID();
		}
		if ( ! $product_id || 'product' !== get_post_type( $product_id ) ) {
			return null;
		}

		$product = wc_get_product( $product_id );
		if ( ! $product ) {
			return null;
		}

		$GLOBALS['product'] = $product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WooCommerce template contract.
		$post               = get_post( $product_id );
		if ( $post ) {
			$GLOBALS['post'] = $post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WooCommerce template contract.
			setup_postdata( $post );
			wc_setup_product_data( $post );
		}

		return $product;
	}

	/**
	 * Render.
	 *
	 * @return void
	 */
	protected function render() {
		$settings = $this->get_settings_for_display();
		$product  = self::resolve( isset( $settings['product_id'] ) ? $settings['product_id'] : 0 );

		if ( ! $product ) {
			if ( \Elementor\Plugin::$instance->editor->is_edit_mode() ) {
				echo '<p class="aromist-empty">' . esc_html__( 'برای پیش‌نمایش، یک شناسهٔ محصول وارد کنید یا این ویجت را در قالب صفحهٔ محصول استفاده کنید.', 'aromist-core' ) . '</p>';
			}
			return;
		}

		Product_UI::enqueue_assets();
		$field = (string) $settings['field'];

		switch ( $field ) {
			case 'gallery':
				if ( function_exists( 'woocommerce_show_product_images' ) ) {
					echo '<div class="woocommerce-product-gallery-wrap">';
					woocommerce_show_product_images();
					echo '</div>';
				}
				break;

			case 'title':
				echo '<h1 class="product_title entry-title">' . esc_html( $product->get_name() ) . '</h1>';
				break;

			case 'rating':
				if ( function_exists( 'woocommerce_template_single_rating' ) ) {
					woocommerce_template_single_rating();
				}
				break;

			case 'price':
				if ( function_exists( 'woocommerce_template_single_price' ) ) {
					woocommerce_template_single_price();
				}
				break;

			case 'price_per_gram':
				// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped inside the builder.
				echo Product_UI::price_per_gram_html( $product->get_id() );
				break;

			case 'excerpt':
				if ( function_exists( 'woocommerce_template_single_excerpt' ) ) {
					woocommerce_template_single_excerpt();
				}
				break;

			case 'add_to_cart':
				if ( function_exists( 'woocommerce_template_single_add_to_cart' ) ) {
					woocommerce_template_single_add_to_cart();
				}
				break;

			case 'stock':
				$available = class_exists( 'AROMIST_Inventory' ) ? AROMIST_Inventory::available_grams( $product->get_id() ) : 0;
				echo '<p class="aromist-stock">' . esc_html__( 'موجودی قابل خرید:', 'aromist-core' ) . ' <strong>' . esc_html( Product_UI::fa_number( $available ) ) . ' ' . esc_html__( 'گرم', 'aromist-core' ) . '</strong></p>';
				break;

			case 'meta':
				if ( function_exists( 'woocommerce_template_single_meta' ) ) {
					woocommerce_template_single_meta();
				}
				break;

			case 'attributes':
				$attributes = $product->get_attributes();
				if ( empty( $attributes ) ) {
					break;
				}
				echo '<table class="woocommerce-product-attributes shop_attributes"><tbody>';
				foreach ( $attributes as $attribute ) {
					$name = wc_attribute_label( $attribute->get_name() );
					$vals = $attribute->is_taxonomy()
						? wc_get_product_terms( $product->get_id(), $attribute->get_name(), array( 'fields' => 'names' ) )
						: $attribute->get_options();
					echo '<tr><th>' . esc_html( $name ) . '</th><td>' . esc_html( implode( '، ', (array) $vals ) ) . '</td></tr>';
				}
				echo '</tbody></table>';
				break;

			case 'tabs':
				if ( function_exists( 'woocommerce_output_product_data_tabs' ) ) {
					woocommerce_output_product_data_tabs();
				}
				break;

			case 'reviews':
				if ( function_exists( 'comments_template' ) ) {
					$GLOBALS['withcomments'] = true; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- comments_template() contract.
					comments_template();
				}
				break;

			case 'related':
				if ( function_exists( 'woocommerce_output_related_products' ) ) {
					woocommerce_output_related_products();
				}
				break;
		}
	}
}
