<?php
/**
 * Built-in footer.
 *
 * @package Aromist
 */

defined( 'ABSPATH' ) || exit;

$aromist_benefits = array(
	array( 'shield', __( 'ضمانت اصالت کالا', 'aromist' ), __( 'تمام محصولات اورجینال', 'aromist' ) ),
	array( 'truck', __( 'ارسال سریع', 'aromist' ), __( 'تهران و سراسر ایران', 'aromist' ) ),
	array( 'rotate', __( '۷ روز ضمانت بازگشت', 'aromist' ), __( 'در صورت باز نشدن پلمب', 'aromist' ) ),
	array( 'lock', __( 'پرداخت امن', 'aromist' ), __( 'درگاه بانکی معتبر', 'aromist' ) ),
);

$aromist_footer_links = array(
	'footer_shop'  => array(
		'title' => __( 'خرید', 'aromist' ),
		'links' => array(
			array( __( 'همه عطرها', 'aromist' ), aromist_shop_url() ),
			array( __( 'عطر زنانه', 'aromist' ), add_query_arg( 'gender', 'women', aromist_shop_url() ) ),
			array( __( 'عطر مردانه', 'aromist' ), add_query_arg( 'gender', 'men', aromist_shop_url() ) ),
			array( __( 'عطر مشترک', 'aromist' ), add_query_arg( 'gender', 'unisex', aromist_shop_url() ) ),
			array( __( 'تخفیف‌ها', 'aromist' ), add_query_arg( 'on_sale', '1', aromist_shop_url() ) ),
		),
	),
	'footer_help'  => array(
		'title' => __( 'خدمات مشتریان', 'aromist' ),
		'links' => array(
			array( __( 'راهنمای خرید', 'aromist' ), home_url( '/faq/' ) ),
			array( __( 'شرایط ارسال', 'aromist' ), home_url( '/shipping/' ) ),
			array( __( 'شرایط بازگشت کالا', 'aromist' ), home_url( '/returns/' ) ),
			array( __( 'پیگیری سفارش', 'aromist' ), aromist_account_url() ),
			array( __( 'تماس با ما', 'aromist' ), home_url( '/contact/' ) ),
		),
	),
	'footer_about' => array(
		'title' => __( 'آرومیست', 'aromist' ),
		'links' => array(
			array( __( 'درباره آرومیست', 'aromist' ), home_url( '/about/' ) ),
			array( __( 'راهنمای انتخاب عطر', 'aromist' ), home_url( '/fragrance-guide/' ) ),
			array( __( 'مجله عطر', 'aromist' ), home_url( '/magazine/' ) ),
			array( __( 'حریم خصوصی', 'aromist' ), home_url( '/privacy/' ) ),
			array( __( 'قوانین و مقررات', 'aromist' ), home_url( '/terms/' ) ),
		),
	),
);
?>
<footer class="site-footer">
	<div class="shell">
		<div class="benefits">
			<?php foreach ( $aromist_benefits as $aromist_benefit ) : ?>
				<div class="benefit">
					<span class="benefit__icon"><?php echo aromist_icon( $aromist_benefit[0], 17 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?></span>
					<div>
						<p class="benefit__title"><?php echo esc_html( $aromist_benefit[1] ); ?></p>
						<p class="benefit__desc"><?php echo esc_html( $aromist_benefit[2] ); ?></p>
					</div>
				</div>
			<?php endforeach; ?>
		</div>

		<div class="footer-grid">
			<div class="footer-brand">
				<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
					<span class="brand__mark">
						<span class="brand__word">AROMIST</span>
						<span class="brand__tag">THE ART OF FRAGRANCE</span>
					</span>
					<span class="brand__dot" aria-hidden="true"></span>
				</a>

				<p class="footer-brand__about"><?php echo esc_html( aromist_brand( 'about' ) ); ?></p>

				<ul class="footer-contact">
					<li>
						<?php echo aromist_icon( 'phone', 15 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
						<span class="num"><?php echo esc_html( aromist_brand( 'phone' ) ); ?></span>
						<span>(<?php echo esc_html( aromist_brand( 'working_hours' ) ); ?>)</span>
					</li>
					<li>
						<?php echo aromist_icon( 'mail', 15 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
						<span><?php echo esc_html( aromist_brand( 'email' ) ); ?></span>
					</li>
					<li>
						<?php echo aromist_icon( 'truck', 15 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
						<span><?php echo esc_html( aromist_brand( 'address' ) ); ?></span>
					</li>
				</ul>

				<div class="social-row">
					<a href="<?php echo esc_url( aromist_brand( 'instagram' ) ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php esc_attr_e( 'اینستاگرام', 'aromist' ); ?>">
						<?php echo aromist_icon( 'instagram', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
					</a>
					<a href="<?php echo esc_url( aromist_brand( 'telegram' ) ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php esc_attr_e( 'تلگرام', 'aromist' ); ?>">
						<?php echo aromist_icon( 'telegram', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
					</a>
					<a href="<?php echo esc_url( aromist_brand( 'whatsapp' ) ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php esc_attr_e( 'واتس‌اپ', 'aromist' ); ?>">
						<?php echo aromist_icon( 'whatsapp', 17 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG. ?>
					</a>
				</div>
			</div>

			<?php foreach ( $aromist_footer_links as $aromist_location => $aromist_column ) : ?>
				<div class="footer-col">
					<h3><?php echo esc_html( $aromist_column['title'] ); ?></h3>
					<?php if ( has_nav_menu( $aromist_location ) ) : ?>
						<?php
						wp_nav_menu(
							array(
								'theme_location' => $aromist_location,
								'container'      => false,
								'menu_class'     => 'footer-menu',
								'depth'          => 1,
								'fallback_cb'    => false,
							)
						);
						?>
					<?php else : ?>
						<ul>
							<?php foreach ( $aromist_column['links'] as $aromist_link ) : ?>
								<li><a href="<?php echo esc_url( $aromist_link[1] ); ?>"><?php echo esc_html( $aromist_link[0] ); ?></a></li>
							<?php endforeach; ?>
						</ul>
					<?php endif; ?>
				</div>
			<?php endforeach; ?>
		</div>

		<div class="footer-newsletter">
			<div class="newsletter">
				<div>
					<h3><?php esc_html_e( 'عضویت در خبرنامه آرومیست', 'aromist' ); ?></h3>
					<p><?php esc_html_e( 'از کالکشن‌های جدید و پیشنهادهای ویژه زودتر از دیگران باخبر شوید.', 'aromist' ); ?></p>
				</div>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="aromist_newsletter" />
					<?php wp_nonce_field( 'aromist_newsletter', 'aromist_newsletter_nonce' ); ?>
					<label class="sr-only" for="aromist-newsletter-email"><?php esc_html_e( 'ایمیل', 'aromist' ); ?></label>
					<input type="email" id="aromist-newsletter-email" name="aromist_email" placeholder="<?php esc_attr_e( 'ایمیل شما', 'aromist' ); ?>" required />
					<button type="submit" class="btn btn--gold"><?php esc_html_e( 'عضویت', 'aromist' ); ?></button>
				</form>
			</div>
		</div>
	</div>

	<div class="footer-bottom">
		<div class="shell footer-bottom__inner">
			<p>© <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php esc_html_e( 'آرومیست — تمامی حقوق محفوظ است.', 'aromist' ); ?></p>
			<p class="footer-pay">
				<span><?php esc_html_e( 'پرداخت امن از طریق درگاه بانکی', 'aromist' ); ?></span>
				<span class="hide-sm" aria-hidden="true">·</span>
				<span><?php esc_html_e( 'نماد اعتماد الکترونیکی', 'aromist' ); ?></span>
			</p>
		</div>
	</div>
</footer>
