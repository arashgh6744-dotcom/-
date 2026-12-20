<?php
/**
 * Fragrance guide quiz.
 *
 * Loaded by AROMIST_Guide::render_shortcode() and by the Elementor widget.
 *
 * @var array $atts      Shortcode/widget attributes (title, description).
 * @var array $items     Server-rendered recommendations (no-JS path).
 * @var array $answers   Submitted answers (no-JS path).
 *
 * @package Aromist\Core
 */

defined( 'ABSPATH' ) || exit;

$questions = AROMIST_Guide::questions();
$rest_url  = rest_url( 'aromist/v1/guide/recommend' );
?>
<section class="aromist-quiz" data-aromist-quiz data-rest="<?php echo esc_url( $rest_url ); ?>">
	<header class="aromist-quiz__head">
		<p class="aromist-quiz__eyebrow"><?php esc_html_e( 'راهنمای خرید', 'aromist-core' ); ?></p>
		<h2 class="aromist-quiz__title"><?php echo esc_html( $atts['title'] ); ?></h2>
		<p class="aromist-quiz__description"><?php echo esc_html( $atts['description'] ); ?></p>
	</header>

	<?php if ( ! empty( $items ) ) : ?>
		<div class="aromist-quiz__results is-visible" data-aromist-quiz-results>
			<p class="aromist-quiz__results-title"><?php esc_html_e( 'پیشنهادهای مناسب شما', 'aromist-core' ); ?></p>
			<div class="aromist-quiz__grid">
				<?php foreach ( $items as $item ) : ?>
					<div class="aromist-quiz__result">
						<?php echo $item['html']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built by Cards::html() with escaped values. ?>
						<p class="aromist-quiz__reason"><?php echo esc_html( $item['reason'] ); ?></p>
					</div>
				<?php endforeach; ?>
			</div>
			<a class="aromist-quiz__restart" href="<?php echo esc_url( remove_query_arg( array( 'aromist_guide', 'gender', 'family', 'season', 'occasion', 'intensity' ) ) ); ?>">
				<?php esc_html_e( 'شروع دوباره', 'aromist-core' ); ?>
			</a>
		</div>
	<?php else : ?>
		<div class="aromist-quiz__steps" data-aromist-quiz-steps>
			<?php foreach ( $questions as $index => $question ) : ?>
				<div class="aromist-quiz__step<?php echo 0 === $index ? ' is-active' : ''; ?>"
					data-step="<?php echo esc_attr( $index ); ?>"
					data-key="<?php echo esc_attr( $question['key'] ); ?>">
					<p class="aromist-quiz__count">
						<?php
						printf(
							/* translators: 1: current step, 2: total steps. */
							esc_html__( 'گام %1$s از %2$s', 'aromist-core' ),
							esc_html( \Aromist\Core\Frontend\Product_UI::fa_number( $index + 1 ) ),
							esc_html( \Aromist\Core\Frontend\Product_UI::fa_number( count( $questions ) ) )
						);
						?>
					</p>
					<h3 class="aromist-quiz__question"><?php echo esc_html( $question['title'] ); ?></h3>
					<div class="aromist-quiz__options">
						<?php foreach ( $question['options'] as $option ) : ?>
							<button type="button" class="aromist-quiz__option"
								data-value="<?php echo esc_attr( $option['value'] ); ?>">
								<?php echo esc_html( $option['label'] ); ?>
							</button>
						<?php endforeach; ?>
						<button type="button" class="aromist-quiz__option aromist-quiz__option--skip" data-skip="1">
							<?php esc_html_e( 'فرقی نمی‌کند', 'aromist-core' ); ?>
						</button>
					</div>
					<div class="aromist-quiz__nav">
						<button type="button" class="aromist-quiz__back" data-back="1"<?php echo 0 === $index ? ' hidden' : ''; ?>>
							<?php esc_html_e( 'مرحلهٔ قبل', 'aromist-core' ); ?>
						</button>
					</div>
				</div>
			<?php endforeach; ?>
		</div>

		<div class="aromist-quiz__results" data-aromist-quiz-results hidden>
			<p class="aromist-quiz__results-title"><?php esc_html_e( 'در حال انتخاب پیشنهادها…', 'aromist-core' ); ?></p>
			<div class="aromist-quiz__grid"></div>
			<button type="button" class="aromist-quiz__restart" data-aromist-quiz-restart>
				<?php esc_html_e( 'شروع دوباره', 'aromist-core' ); ?>
			</button>
		</div>
	<?php endif; ?>
</section>
