<?php
/**
 * AROMIST Core — fragrance guide (recommendation engine + quiz UI).
 *
 * The guide is data, not layout: answers are scored against the product's
 * categories, tags and attributes, and the recommendation list is returned by
 * the REST route `/aromist/v1/guide/recommend`. Elementor widgets and the
 * [aromist_guide_quiz] shortcode render the same engine, so the quiz can be
 * dropped into any page without changing a business rule.
 *
 * @package Aromist\Core
 * @since   1.1.0
 */

defined( 'ABSPATH' ) || exit;

/**
 * Fragrance guide engine.
 */
final class AROMIST_Guide {

	/**
	 * REST namespace (shared with AROMIST_REST).
	 */
	const ROUTE_NAMESPACE = 'aromist/v1';

	/**
	 * Hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
		add_shortcode( 'aromist_guide_quiz', array( __CLASS__, 'render_shortcode' ) );
	}

	/**
	 * REST route used by the quiz.
	 *
	 * @return void
	 */
	public static function register_routes() {
		register_rest_route(
			self::ROUTE_NAMESPACE,
			'/guide/recommend',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( __CLASS__, 'rest_recommend' ),
					'permission_callback' => '__return_true',
					'args'                => array(
						'gender'    => array( 'sanitize_callback' => 'sanitize_title' ),
						'family'    => array( 'sanitize_callback' => 'sanitize_title' ),
						'season'    => array( 'sanitize_callback' => 'sanitize_title' ),
						'occasion'  => array( 'sanitize_callback' => 'sanitize_title' ),
						'intensity' => array( 'sanitize_callback' => 'sanitize_title' ),
						'limit'     => array(
							'sanitize_callback' => 'absint',
							'default'           => 6,
						),
					),
				),
			)
		);
	}

	/**
	 * REST callback.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public static function rest_recommend( $request ) {
		$answers = array(
			'gender'    => (string) $request->get_param( 'gender' ),
			'family'    => (string) $request->get_param( 'family' ),
			'season'    => (string) $request->get_param( 'season' ),
			'occasion'  => (string) $request->get_param( 'occasion' ),
			'intensity' => (string) $request->get_param( 'intensity' ),
		);

		$limit = (int) $request->get_param( 'limit' );
		$limit = $limit > 0 ? min( 12, $limit ) : 6;

		return rest_ensure_response(
			array(
				'ok'      => true,
				'answers' => array_filter( $answers ),
				'items'   => self::recommend( $answers, $limit ),
			)
		);
	}

	/**
	 * Quiz questions (single choice per step).
	 *
	 * @return array<int, array<string, mixed>>
	 */
	public static function questions() {
		return array(
			array(
				'key'    => 'gender',
				'title'  => __( 'این عطر را برای چه کسی می‌خواهید؟', 'aromist-core' ),
				'options' => array(
					array( 'value' => 'women', 'label' => __( 'زنانه', 'aromist-core' ) ),
					array( 'value' => 'men', 'label' => __( 'مردانه', 'aromist-core' ) ),
					array( 'value' => 'unisex', 'label' => __( 'مشترک', 'aromist-core' ) ),
				),
			),
			array(
				'key'    => 'family',
				'title'  => __( 'کدام خانوادهٔ بویایی را بیشتر دوست دارید؟', 'aromist-core' ),
				'options' => array(
					array( 'value' => 'floral', 'label' => __( 'گلی', 'aromist-core' ) ),
					array( 'value' => 'woody', 'label' => __( 'چوبی', 'aromist-core' ) ),
					array( 'value' => 'oriental', 'label' => __( 'شرقی / امبر', 'aromist-core' ) ),
					array( 'value' => 'fresh', 'label' => __( 'تازه / مرکباتی', 'aromist-core' ) ),
					array( 'value' => 'gourmand', 'label' => __( 'شیرین / گورماند', 'aromist-core' ) ),
					array( 'value' => 'chypre', 'label' => __( 'چیپره / خزه‌ای', 'aromist-core' ) ),
				),
			),
			array(
				'key'    => 'season',
				'title'  => __( 'بیشتر در چه فصلی استفاده می‌کنید؟', 'aromist-core' ),
				'options' => array(
					array( 'value' => 'spring', 'label' => __( 'بهار', 'aromist-core' ) ),
					array( 'value' => 'summer', 'label' => __( 'تابستان', 'aromist-core' ) ),
					array( 'value' => 'autumn', 'label' => __( 'پاییز', 'aromist-core' ) ),
					array( 'value' => 'winter', 'label' => __( 'زمستان', 'aromist-core' ) ),
				),
			),
			array(
				'key'    => 'occasion',
				'title'  => __( 'برای چه موقعیتی می‌خواهید؟', 'aromist-core' ),
				'options' => array(
					array( 'value' => 'daily', 'label' => __( 'روزمره', 'aromist-core' ) ),
					array( 'value' => 'office', 'label' => __( 'محیط کار', 'aromist-core' ) ),
					array( 'value' => 'evening', 'label' => __( 'شب و مهمانی', 'aromist-core' ) ),
					array( 'value' => 'special', 'label' => __( 'مناسبت ویژه', 'aromist-core' ) ),
				),
			),
			array(
				'key'    => 'intensity',
				'title'  => __( 'شدت رایحه چقدر باشد؟', 'aromist-core' ),
				'options' => array(
					array( 'value' => 'light', 'label' => __( 'ملایم و نزدیک به پوست', 'aromist-core' ) ),
					array( 'value' => 'moderate', 'label' => __( 'متعادل', 'aromist-core' ) ),
					array( 'value' => 'strong', 'label' => __( 'پرقدرت و ماندگار', 'aromist-core' ) ),
				),
			),
		);
	}

	/**
	 * Scores the catalogue against the answers.
	 *
	 * Matching is done on term slugs across product categories, tags and every
	 * WooCommerce attribute taxonomy (pa_gender, pa_family, pa_season, …), so
	 * the shop owner can drive the guide purely by filling product data.
	 *
	 * @param array $answers Answers keyed by question key.
	 * @param int   $limit   Maximum number of products.
	 * @return array<int, array<string, mixed>>
	 */
	public static function recommend( $answers, $limit = 6 ) {
		if ( ! function_exists( 'wc_get_products' ) ) {
			return array();
		}

		$answers = array_filter( array_map( 'strval', (array) $answers ) );
		if ( empty( $answers ) ) {
			return array();
		}

		$taxonomies = array( 'product_cat', 'product_tag' );
		if ( function_exists( 'wc_get_attribute_taxonomy_names' ) ) {
			$taxonomies = array_merge( $taxonomies, (array) wc_get_attribute_taxonomy_names() );
		}

		$products = wc_get_products(
			array(
				'status'  => 'publish',
				'limit'   => 100,
				'orderby' => 'popularity',
				'order'   => 'DESC',
			)
		);

		$scored = array();

		foreach ( $products as $product ) {
			$product_id = $product->get_id();

			if ( ! AROMIST_Product::is_gram_product( $product_id ) ) {
				continue;
			}

			$available = AROMIST_Inventory::available_grams( $product_id );
			if ( $available <= 0 ) {
				continue;
			}

			$score   = 0.0;
			$reasons = array();

			foreach ( $taxonomies as $taxonomy ) {
				$terms = get_the_terms( $product_id, $taxonomy );
				if ( is_wp_error( $terms ) || empty( $terms ) ) {
					continue;
				}

				foreach ( $terms as $term ) {
					$slug = strtolower( (string) $term->slug );

					foreach ( $answers as $key => $value ) {
						$value = strtolower( (string) $value );
						if ( '' === $value ) {
							continue;
						}

						if ( $slug === $value ) {
							$score += ( 'gender' === $key ) ? 5 : 3;
							$reasons[ $term->name ] = true;
						} elseif ( false !== strpos( $slug, $value ) || false !== strpos( $value, $slug ) ) {
							$score += 1;
							$reasons[ $term->name ] = true;
						}
					}
				}
			}

			// Gentle tie-breakers: rating and real sales, never enough to
			// outrank a genuine attribute match.
			$score += min( 2, (float) $product->get_average_rating() * 0.3 );
			$score += min( 1.5, (int) $product->get_total_sales() / 100 );

			$scored[] = array(
				'product' => $product,
				'score'   => $score,
				'reasons' => array_keys( $reasons ),
			);
		}

		usort(
			$scored,
			static function ( $a, $b ) {
				return $b['score'] <=> $a['score'];
			}
		);

		$limit = max( 1, (int) $limit );
		$items = array();

		foreach ( array_slice( $scored, 0, $limit ) as $row ) {
			$product   = $row['product'];
			$product_id = $product->get_id();
			$per_gram  = AROMIST_Product::get_price_per_gram( $product_id );

			$reason = ! empty( $row['reasons'] )
				? implode( ' · ', array_slice( $row['reasons'], 0, 3 ) )
				: __( 'منتخب آرومیست', 'aromist-core' );

			$items[] = array(
				'id'                => $product_id,
				'name'              => $product->get_name(),
				'url'               => get_permalink( $product_id ),
				'price_per_gram'    => $per_gram,
				'price_per_gram_fa' => class_exists( '\Aromist\Core\Frontend\Product_UI' )
					? \Aromist\Core\Frontend\Product_UI::fa_price( $per_gram )
					: (string) $per_gram,
				'available_grams'   => $available,
				'weights'           => AROMIST_Product::available_weights( $product_id ),
				'reason'            => $reason,
				'score'             => round( $row['score'], 2 ),
				'html'              => class_exists( '\Aromist\Core\Frontend\Cards' )
					? \Aromist\Core\Frontend\Cards::html( $product )
					: '',
			);
		}

		return $items;
	}

	/**
	 * [aromist_guide_quiz] shortcode.
	 *
	 * @param array|string $atts Shortcode attributes.
	 * @return string
	 */
	public static function render_shortcode( $atts = array() ) {
		$atts = shortcode_atts(
			array(
				'title'       => __( 'عطر مناسب من', 'aromist-core' ),
				'description' => __( 'با چند پرسش کوتاه، رایحه‌ای متناسب با سلیقه، فصل و موقعیت خود پیدا کنید.', 'aromist-core' ),
			),
			$atts,
			'aromist_guide_quiz'
		);

		\Aromist\Core\Frontend\Product_UI::enqueue_assets();

		// Server-side results for the no-JS path: /fragrance-guide/?aromist_guide=1&gender=…
		$answers = array();
		$items   = array();

		if ( isset( $_GET['aromist_guide'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only recommendation.
			foreach ( array( 'gender', 'family', 'season', 'occasion', 'intensity' ) as $key ) {
				if ( ! empty( $_GET[ $key ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
					$answers[ $key ] = sanitize_title( wp_unslash( $_GET[ $key ] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				}
			}
			if ( $answers ) {
				$items = self::recommend( $answers, 6 );
			}
		}

		ob_start();
		include AROMIST_CORE_DIR . 'templates/sections/guide-quiz.php';
		return (string) ob_get_clean();
	}
}
