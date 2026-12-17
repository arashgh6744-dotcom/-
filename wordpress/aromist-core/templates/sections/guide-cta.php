<?php
/**
 * Fragrance-guide CTA section.
 *
 * Loaded via aromist_get_template() from
 * Aromist\Core\Frontend\Shortcodes::guide_cta_html().
 *
 * Override it by copying to:
 *   yourtheme/aromist/sections/guide-cta.php
 *
 * Template variables (extracted from $args):
 *
 * @var string $eyebrow      Small eyebrow line above the headline.
 * @var string $headline     Section headline, «راهنمای انتخاب عطر» by default.
 * @var string $description  Two-line explanation.
 * @var array  $steps        Three step bullets (already strings).
 * @var string $button_label CTA button label.
 * @var string $button_url   CTA target URL (filtered by `aromist_guide_url`).
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;
?>
<section class="aromist-guide">
	<div class="aromist-guide__inner">
		<?php if ( ! empty( $eyebrow ) ) : ?>
			<p class="aromist-guide__eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
		<?php endif; ?>

		<?php if ( ! empty( $headline ) ) : ?>
			<h2 class="aromist-guide__headline"><?php echo esc_html( $headline ); ?></h2>
		<?php endif; ?>

		<?php if ( ! empty( $description ) ) : ?>
			<p class="aromist-guide__description"><?php echo esc_html( $description ); ?></p>
		<?php endif; ?>

		<?php if ( ! empty( $steps ) ) : ?>
			<ul class="aromist-guide__steps">
				<?php foreach ( array_values( $steps ) as $index => $step_text ) : ?>
					<li class="aromist-guide__step">
						<span class="aromist-guide__step-index" aria-hidden="true">
							<?php echo esc_html( \Aromist\Core\Frontend\Product_UI::fa_number( $index + 1 ) ); ?>
						</span>
						<span class="aromist-guide__step-text"><?php echo esc_html( $step_text ); ?></span>
					</li>
				<?php endforeach; ?>
			</ul>
		<?php endif; ?>

		<?php if ( ! empty( $button_url ) && ! empty( $button_label ) ) : ?>
			<a class="aromist-guide__cta" href="<?php echo esc_url( $button_url ); ?>">
				<?php echo esc_html( $button_label ); ?>
			</a>
		<?php endif; ?>
	</div>
</section>
