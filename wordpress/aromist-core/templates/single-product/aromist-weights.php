<?php
/**
 * Weight selector for gram-based fragrance products.
 *
 * Loaded via aromist_get_template() from
 * Aromist\Core\Frontend\Product_UI::weights_html().
 *
 * Override it by copying to:
 *   yourtheme/aromist/single-product/aromist-weights.php
 *
 * Template variables (extracted from $args):
 *
 * @var int    $product_id        Product ID.
 * @var int[]  $weights           Fixed weight options in grams (20/30/50/100).
 * @var float  $price_per_gram    Price per gram in Toman.
 * @var float  $stock_grams       Total stock in grams.
 * @var float  $available_grams   Stock minus active reservations, in grams.
 * @var int[]  $available_weights Weight options purchasable right now.
 * @var int    $selected_grams    Default (first available) weight; submitted
 *                                by the hidden `aromist_grams` input with JS off.
 * @var string $instance          Unique ID suffix for aria-labelledby.
 *
 * @package Aromist\Core
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

$ui = '\Aromist\Core\Frontend\Product_UI';
?>
<div class="aromist-weights"
	data-product-id="<?php echo esc_attr( $product_id ); ?>"
	data-price-per-gram="<?php echo esc_attr( $price_per_gram ); ?>"
	data-stock-grams="<?php echo esc_attr( $stock_grams ); ?>"
	data-available-grams="<?php echo esc_attr( $available_grams ); ?>">

	<span class="aromist-weights__label" id="<?php echo esc_attr( $instance ); ?>-label">
		<?php esc_html_e( 'وزن مورد نظر (گرم)', 'aromist-core' ); ?>
	</span>

	<div class="aromist-weights__options" role="group" aria-labelledby="<?php echo esc_attr( $instance ); ?>-label">
		<?php foreach ( $weights as $grams ) : ?>
			<?php
			$grams       = (int) $grams;
			$is_selected = ( $grams === (int) $selected_grams );
			$is_disabled = ( $grams > $available_grams );
			?>
			<button type="button"
				class="aromist-weights__option<?php echo $is_selected ? ' is-selected' : ''; ?>"
				data-grams="<?php echo esc_attr( $grams ); ?>"
				aria-pressed="<?php echo $is_selected ? 'true' : 'false'; ?>"
				<?php if ( $is_disabled ) : ?>
					disabled
					aria-disabled="true"
					title="<?php echo esc_attr__( 'موجودی کافی برای این وزن وجود ندارد', 'aromist-core' ); ?>"
				<?php endif; ?>>
				<?php echo esc_html( $ui::fa_number( $grams ) . ' ' . esc_html__( 'گرم', 'aromist-core' ) ); ?>
			</button>
		<?php endforeach; ?>
	</div>

	<p class="aromist-weights__total" aria-live="polite">
		<?php
		printf(
			/* translators: %s: formatted total price for the selected weight. */
			esc_html__( 'مجموع: %s', 'aromist-core' ),
			esc_html( $ui::fa_price( $ui::price_for( $product_id, $selected_grams ) ) )
		);
		?>
	</p>

	<p class="aromist-weights__hint">
		<?php
		printf(
			/* translators: 1: formatted per-gram price, 2: available grams. */
			esc_html__( 'قیمت هر گرم: %1$s · موجودی: %2$s گرم', 'aromist-core' ),
			esc_html( $ui::fa_price( $price_per_gram ) ),
			esc_html( $ui::fa_number( $available_grams ) )
		);
		?>
	</p>

	<input type="hidden" name="aromist_grams" value="<?php echo esc_attr( $selected_grams ); ?>">
</div>
