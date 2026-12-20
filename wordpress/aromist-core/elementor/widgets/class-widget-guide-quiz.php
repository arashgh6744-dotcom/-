<?php
/**
 * AROMIST Core — Elementor widget: fragrance guide quiz.
 *
 * Renders the same quiz as [aromist_guide_quiz]. Recommendations come from
 * AROMIST_Guide::recommend(), so the widget only owns presentation.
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
 * Guide quiz widget.
 */
class Widget_Guide_Quiz extends Widget_Base {

	/**
	 * Widget slug.
	 *
	 * @return string
	 */
	public function get_name() {
		return 'aromist-guide-quiz';
	}

	/**
	 * Title.
	 *
	 * @return string
	 */
	public function get_title() {
		return __( 'آزمون انتخاب عطر (AROMIST)', 'aromist-core' );
	}

	/**
	 * Icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-form-horizontal';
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
		return array( 'aromist', 'راهنما', 'آزمون', 'quiz', 'guide', 'recommend' );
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
			'aromist_quiz_content',
			array( 'label' => __( 'محتوا', 'aromist-core' ) )
		);

		$this->add_control(
			'title',
			array(
				'label'   => __( 'تیتر', 'aromist-core' ),
				'type'    => Controls_Manager::TEXT,
				'default' => __( 'عطر مناسب من', 'aromist-core' ),
			)
		);

		$this->add_control(
			'description',
			array(
				'label'   => __( 'توضیح', 'aromist-core' ),
				'type'    => Controls_Manager::TEXTAREA,
				'rows'    => 3,
				'default' => __( 'با چند پرسش کوتاه، رایحه‌ای متناسب با سلیقه، فصل و موقعیت خود پیدا کنید.', 'aromist-core' ),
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
		$settings = $this->get_settings_for_display();

		Product_UI::enqueue_assets();

		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the template escapes every value.
		echo \AROMIST_Guide::render_shortcode(
			array(
				'title'       => isset( $settings['title'] ) ? $settings['title'] : '',
				'description' => isset( $settings['description'] ) ? $settings['description'] : '',
			)
		);
	}
}
