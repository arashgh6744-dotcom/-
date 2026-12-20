<?php
/**
 * Builds the Elementor JSON templates shipped in public/downloads/elementor.
 *
 * Run from the repository root:
 *   php wordpress/tools/build-elementor-templates.php
 *
 * Every template is a genuine Elementor export document: `content` is a tree
 * of section → column → widget elements, `type` is the Elementor template
 * type, and the widgets are either Elementor core widgets or the AROMIST Core
 * widgets (aromist-products, aromist-product-part, aromist-guide-quiz,
 * aromist-shop-loop, aromist-guide-cta, aromist-weights,
 * aromist-price-per-gram).
 *
 * @package Aromist
 */

$root = dirname( __DIR__, 2 );
$out  = $root . '/public/downloads/elementor';

if ( ! is_dir( $out ) ) {
	mkdir( $out, 0775, true );
}

/**
 * Unique Elementor element id.
 *
 * @return string
 */
function ar_id() {
	static $counter = 0;
	$counter++;
	return substr( md5( 'aromist-' . $counter . '-' . mt_rand() ), 0, 7 );
}

/**
 * Widget element.
 *
 * @param string $type     Widget type.
 * @param array  $settings Settings.
 * @return array
 */
function ar_widget( $type, $settings = array() ) {
	return array(
		'id'         => ar_id(),
		'elType'     => 'widget',
		'settings'   => $settings,
		'elements'   => array(),
		'widgetType' => $type,
	);
}

/**
 * Column element.
 *
 * @param array $elements Child elements.
 * @param int   $size     Column size in percent.
 * @return array
 */
function ar_column( $elements, $size = 100 ) {
	return array(
		'id'       => ar_id(),
		'elType'   => 'column',
		'settings' => array(
			'_column_size' => (int) $size,
			'_inline_size' => null,
		),
		'elements' => $elements,
		'isInner'  => false,
	);
}

/**
 * Section element.
 *
 * @param array $columns  Columns.
 * @param array $settings Extra section settings.
 * @return array
 */
function ar_section( $columns, $settings = array() ) {
	return array(
		'id'       => ar_id(),
		'elType'   => 'section',
		'settings' => array_merge(
			array(
				'layout' => 'boxed',
				'gap'    => 'default',
			),
			$settings
		),
		'elements' => $columns,
		'isInner'  => false,
	);
}

/**
 * Section padding.
 *
 * @param int $top    Top.
 * @param int $bottom Bottom.
 * @return array
 */
function ar_padding( $top = 28, $bottom = 28 ) {
	return array(
		'unit'     => 'px',
		'top'      => (string) $top,
		'right'    => '0',
		'bottom'   => (string) $bottom,
		'left'     => '0',
		'isLinked' => false,
	);
}

/**
 * Heading widget.
 *
 * @param string $text  Text.
 * @param string $tag   HTML tag.
 * @param array  $extra Extra settings.
 * @return array
 */
function ar_heading( $text, $tag = 'h2', $extra = array() ) {
	return ar_widget(
		'heading',
		array_merge(
			array(
				'title'       => $text,
				'header_size' => $tag,
				'align'       => 'right',
				'title_color' => '#241E17',
			),
			$extra
		)
	);
}

/**
 * Text widget.
 *
 * @param string $html  HTML.
 * @param array  $extra Extra settings.
 * @return array
 */
function ar_text( $html, $extra = array() ) {
	return ar_widget(
		'text-editor',
		array_merge(
			array(
				'editor'     => '<p>' . $html . '</p>',
				'align'      => 'right',
				'text_color' => '#4A4136',
			),
			$extra
		)
	);
}

/**
 * Button widget.
 *
 * @param string $label Button label.
 * @param string $url   Target.
 * @param string $style solid|outline|gold.
 * @return array
 */
function ar_button( $label, $url, $style = 'solid' ) {
	$settings = array(
		'text'         => $label,
		'link'         => array(
			'url'         => $url,
			'is_external' => '',
			'nofollow'    => '',
		),
		'align'        => 'right',
		'size'         => 'sm',
		'border_radius' => array(
			'unit'     => 'px',
			'top'      => '999',
			'right'    => '999',
			'bottom'   => '999',
			'left'     => '999',
			'isLinked' => true,
		),
	);

	if ( 'outline' === $style ) {
		$settings['background_color'] = 'rgba(255,255,255,0)';
		$settings['button_text_color'] = '#241E17';
		$settings['border_border']     = 'solid';
		$settings['border_width']      = array(
			'unit'     => 'px',
			'top'      => '1',
			'right'    => '1',
			'bottom'   => '1',
			'left'     => '1',
			'isLinked' => true,
		);
		$settings['border_color']      = '#E6DCC9';
	} elseif ( 'gold' === $style ) {
		$settings['background_color']  = '#B26A12';
		$settings['button_text_color'] = '#FFFFFF';
	} else {
		$settings['background_color']  = '#241E17';
		$settings['button_text_color'] = '#FFFFFF';
	}

	return ar_widget( 'button', $settings );
}

/**
 * Image widget pointing at a theme asset.
 *
 * @param string $file Relative file under the theme's assets/img.
 * @param string $alt  Alt text.
 * @return array
 */
function ar_image( $file, $alt = '' ) {
	return ar_widget(
		'image',
		array(
			'image'      => array(
				'url' => '/wp-content/themes/aromist/assets/img/' . $file,
				'id'  => '',
				'alt' => $alt,
			),
			'image_size' => 'full',
			'align'      => 'center',
			'width'      => array(
				'unit' => '%',
				'size' => 62,
			),
		)
	);
}

/**
 * AROMIST products widget.
 *
 * @param string $source bestsellers|newest|offers|featured|related|category|ids.
 * @param int    $limit  Limit.
 * @param string $layout rail|grid.
 * @param int    $cols   Grid columns.
 * @param array  $extra  Extra settings.
 * @return array
 */
function ar_products( $source = 'bestsellers', $limit = 8, $layout = 'rail', $cols = 4, $extra = array() ) {
	return ar_widget(
		'aromist-products',
		array_merge(
			array(
				'source'  => $source,
				'limit'   => $limit,
				'layout'  => $layout,
				'columns' => (string) $cols,
				'compact' => '',
			),
			$extra
		)
	);
}

/**
 * AROMIST product field widget.
 *
 * @param string $field Field key.
 * @return array
 */
function ar_product_part( $field ) {
	return ar_widget( 'aromist-product-part', array( 'field' => $field, 'product_id' => '' ) );
}

/**
 * Shortcode widget.
 *
 * @param string $shortcode Shortcode string.
 * @return array
 */
function ar_shortcode( $shortcode ) {
	return ar_widget( 'shortcode', array( 'shortcode' => $shortcode ) );
}

/**
 * Icon-list widget from label/url pairs.
 *
 * @param array  $items     Pairs [label, url].
 * @param string $direction inline|block.
 * @param string $icon      Font Awesome class.
 * @return array
 */
function ar_links( $items, $direction = 'inline', $icon = 'fas fa-chevron-left' ) {
	$list = array();
	foreach ( $items as $item ) {
		$list[] = array(
			'text'          => $item[0],
			'selected_icon' => array(
				'value'   => $icon,
				'library' => 'fa-solid',
			),
			'link'          => array(
				'url'         => $item[1],
				'is_external' => '',
				'nofollow'    => '',
			),
			'_id'           => ar_id(),
		);
	}

	return ar_widget(
		'icon-list',
		array(
			'icon_list'      => $list,
			'view'           => $direction,
			'space_between'  => array(
				'unit' => 'px',
				'size' => 'inline' === $direction ? 18 : 8,
			),
			'icon_color'     => '#B4883F',
			'text_color'     => '#3F3F3F',
			'icon_size'      => array(
				'unit' => 'px',
				'size' => 11,
			),
		)
	);
}

/**
 * Wraps a document.
 *
 * @param string $title Title.
 * @param string $type  Elementor template type.
 * @param array  $content Elements.
 * @param array  $page_settings Page settings.
 * @return array
 */
function ar_document( $title, $type, $content, $page_settings = array() ) {
	return array(
		'content'       => $content,
		'page_settings' => $page_settings,
		'version'       => '0.4',
		'title'         => $title,
		'type'          => $type,
	);
}

/* ==========================================================================
 * Shared content blocks.
 * ========================================================================== */

$shop_url  = '/shop/';
$guide_url = '/fragrance-guide/';

$nav_items = array(
	array( 'خانه', '/' ),
	array( 'همه عطرها', '/shop/' ),
	array( 'عطر زنانه', '/shop/?gender=women' ),
	array( 'عطر مردانه', '/shop/?gender=men' ),
	array( 'عطر مشترک', '/shop/?gender=unisex' ),
	array( 'راهنمای انتخاب عطر', '/fragrance-guide/' ),
	array( 'مجله عطر', '/magazine/' ),
	array( 'درباره ما', '/about/' ),
	array( 'تماس با ما', '/contact/' ),
);

$benefits = array(
	array( 'ضمانت اصالت کالا', 'تمام محصولات اورجینال' ),
	array( 'ارسال سریع', 'تهران و سراسر ایران' ),
	array( '۷ روز ضمانت بازگشت', 'در صورت باز نشدن پلمب' ),
	array( 'پرداخت امن', 'درگاه بانکی معتبر' ),
);

/* ==========================================================================
 * 01 — Homepage.
 * ========================================================================== */

$home = array();

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'بوتیک عطر آرومیست', 'h6', array( 'title_color' => '#B26A12' ) ),
				ar_heading( 'عطر اورجینال را با گرم انتخاب کنید', 'h1' ),
				ar_text( 'به اندازهٔ نیازتان بخرید: وزن دلخواه را انتخاب کنید و قیمت همان لحظه بر اساس قیمت هر گرم محاسبه می‌شود.' ),
				ar_button( 'شروع خرید', $shop_url, 'gold' ),
				ar_button( 'راهنمای انتخاب عطر', $guide_url, 'outline' ),
			),
			55
		),
		ar_column(
			array( ar_image( 'bottle.svg', 'بطری عطر آرومیست' ) ),
			45
		),
	),
	array(
		'background_background' => 'classic',
		'background_color'      => '#F9EDD8',
		'padding'               => ar_padding( 40, 40 ),
		'border_radius'         => array(
			'unit'     => 'px',
			'top'      => '24',
			'right'    => '24',
			'bottom'   => '24',
			'left'     => '24',
			'isLinked' => true,
		),
	)
);

$category_tiles = array(
	array( 'عطر زنانه', '/shop/?gender=women' ),
	array( 'عطر مردانه', '/shop/?gender=men' ),
	array( 'عطر مشترک', '/shop/?gender=unisex' ),
	array( 'عطرهای خاص', '/shop/?avail=exclusive' ),
	array( 'پرفروش‌ها', '/shop/?orderby=popularity' ),
	array( 'ست هدیه', '/shop/?gift=1' ),
);

$cat_columns = array();
foreach ( $category_tiles as $tile ) {
	$cat_columns[] = ar_column(
		array(
			ar_image( 'bottle.svg', $tile[0] ),
			ar_heading( $tile[0], 'h3', array( 'align' => 'center' ) ),
			ar_button( 'مشاهده', $tile[1], 'outline' ),
		),
		16
	);
}

$home[] = ar_section(
	array( ar_column( array( ar_heading( 'دسته‌بندی‌های محبوب', 'h2' ), ar_text( 'از کجا شروع کنیم؟' ) ) ) ),
	array( 'padding' => ar_padding( 24, 4 ) )
);
$home[] = ar_section( $cat_columns, array( 'padding' => ar_padding( 4, 28 ) ) );

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'پیشنهادهای ویژه', 'h2', array( 'title_color' => '#FFFFFF' ) ),
				ar_text( 'فرصت محدود روی رایحه‌های منتخب', array( 'text_color' => 'rgba(255,255,255,0.85)' ) ),
				ar_products( 'offers', 8, 'rail' ),
				ar_button( 'همهٔ تخفیف‌ها', '/shop/?on_sale=1', 'outline' ),
			)
		),
	),
	array(
		'background_background' => 'classic',
		'background_color'      => '#B4701F',
		'padding'               => ar_padding( 28, 28 ),
		'border_radius'         => array(
			'unit'     => 'px',
			'top'      => '22',
			'right'    => '22',
			'bottom'   => '22',
			'left'     => '22',
			'isLinked' => true,
		),
	)
);

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'پرفروش‌ترین رایحه‌ها', 'h2' ),
				ar_text( 'انتخاب مشتریان آرومیست' ),
				ar_products( 'bestsellers', 8, 'rail' ),
				ar_button( 'مشاهده همه', '/shop/?orderby=popularity', 'outline' ),
			)
		),
	),
	array( 'padding' => ar_padding( 32, 32 ) )
);

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'تازه‌ها', 'h2' ),
				ar_text( 'جدیدترین‌های رسیده به بوتیک' ),
				ar_products( 'newest', 8, 'grid', 4 ),
			)
		),
	),
	array( 'background_background' => 'classic', 'background_color' => '#FFFCF6', 'padding' => ar_padding( 32, 32 ) )
);

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'برندهای منتخب', 'h2' ),
				ar_text( 'از خانه‌های عطرسازی معتبر جهان؛ همه با ضمانت اصالت.' ),
				ar_links(
					array(
						array( 'دیور', '/shop/?brand=dior' ),
						array( 'شنل', '/shop/?brand=chanel' ),
						array( 'تام فورد', '/shop/?brand=tom-ford' ),
						array( 'ایو سن لورن', '/shop/?brand=ysl' ),
						array( 'لانکوم', '/shop/?brand=lancome' ),
					)
				),
			)
		),
	),
	array( 'padding' => ar_padding( 24, 24 ) )
);

$families = array(
	array( 'گلی', 'Floral' ),
	array( 'چوبی', 'Woody' ),
	array( 'شرقی', 'Oriental' ),
	array( 'تازه', 'Fresh' ),
	array( 'گورماند', 'Gourmand' ),
	array( 'چیپره', 'Chypre' ),
);

$family_columns = array();
foreach ( $families as $family ) {
	$family_columns[] = ar_column(
		array(
			ar_heading( $family[0], 'h3', array( 'align' => 'center' ) ),
			ar_text( $family[1], array( 'align' => 'center', 'text_color' => '#7C7266' ) ),
		),
		16
	);
}

$home[] = ar_section(
	array( ar_column( array( ar_heading( 'خانواده‌های بویایی', 'h2' ), ar_text( 'از کدام خانواده شروع می‌کنید؟' ) ) ) ),
	array( 'padding' => ar_padding( 24, 4 ) )
);
$home[] = ar_section( $family_columns, array( 'padding' => ar_padding( 4, 28 ) ) );

$home[] = ar_section(
	array( ar_column( array( ar_widget( 'aromist-guide-cta', array() ) ) ) ),
	array( 'padding' => ar_padding( 24, 24 ) )
);

$seasons = array(
	array( 'بهار', 'رایحه‌های سبک و گلی' ),
	array( 'تابستان', 'مرکباتی و تازه' ),
	array( 'پاییز', 'چوبی و ادویه‌ای' ),
	array( 'زمستان', 'گرم و امبری' ),
);

$season_columns = array();
foreach ( $seasons as $season ) {
	$season_columns[] = ar_column(
		array(
			ar_heading( $season[0], 'h3', array( 'title_color' => '#FFFFFF' ) ),
			ar_text( $season[1], array( 'text_color' => 'rgba(255,255,255,0.8)' ) ),
		),
		25
	);
}

$home[] = ar_section(
	array( ar_column( array( ar_heading( 'عطر هر فصل', 'h2' ) ) ) ),
	array( 'padding' => ar_padding( 24, 4 ) )
);
$home[] = ar_section(
	$season_columns,
	array(
		'background_background' => 'classic',
		'background_color'      => '#4A3D2D',
		'padding'               => ar_padding( 24, 24 ),
	)
);

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'کالکشن هدیه', 'h2' ),
				ar_text( 'هدیه‌ای که فراموش نمی‌شود؛ با کارت هدیهٔ اختصاصی.' ),
				ar_products( 'featured', 4, 'grid', 4 ),
			)
		),
	),
	array( 'padding' => ar_padding( 32, 32 ) )
);

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'کمیاب‌ترین رایحه‌های جهان', 'h2', array( 'title_color' => '#FFFFFF' ) ),
				ar_text( 'انتخاب‌هایی برای کسانی که دنبال چیزهای معمولی نیستند.', array( 'text_color' => 'rgba(255,255,255,0.7)' ) ),
				ar_products( 'offers', 8, 'rail' ),
			)
		),
	),
	array(
		'background_background' => 'classic',
		'background_color'      => '#221C15',
		'padding'               => ar_padding( 32, 32 ),
	)
);

$home[] = ar_section(
	array(
		ar_column( array( ar_heading( 'از مجلهٔ عطر', 'h2' ), ar_text( 'راهنماها و نکته‌های انتخاب رایحه' ) ) )
	),
	array( 'padding' => ar_padding( 28, 4 ) )
);

$article_titles = array(
	'چطور عطر مناسب پوست خود را انتخاب کنیم؟',
	'تفاوت ادوپرفیوم و ادوتویلت در چیست؟',
	'پنج رایحهٔ مردانه برای پاییز',
);
$article_columns = array();
foreach ( $article_titles as $article_title ) {
	$article_columns[] = ar_column(
		array(
			ar_heading( $article_title, 'h3' ),
			ar_text( 'مطالعهٔ کامل در مجلهٔ آرومیست', array( 'text_color' => '#7C7266' ) ),
			ar_button( 'خواندن مقاله', '/magazine/', 'outline' ),
		),
		33
	);
}
$home[] = ar_section( $article_columns, array( 'padding' => ar_padding( 4, 28 ) ) );

$benefit_columns = array();
foreach ( $benefits as $benefit ) {
	$benefit_columns[] = ar_column(
		array(
			ar_heading( $benefit[0], 'h3' ),
			ar_text( $benefit[1], array( 'text_color' => '#7C7266' ) ),
		),
		25
	);
}
$home[] = ar_section( $benefit_columns, array( 'background_background' => 'classic', 'background_color' => '#FBF3E4', 'padding' => ar_padding( 24, 24 ) ) );

$home[] = ar_section(
	array(
		ar_column(
			array(
				ar_heading( 'عضویت در خبرنامه آرومیست', 'h2' ),
				ar_text( 'از کالکشن‌های جدید و پیشنهادهای ویژه زودتر از دیگران باخبر شوید.' ),
				ar_shortcode( '[aromist_newsletter]' ),
			)
		),
	),
	array( 'padding' => ar_padding( 24, 32 ) )
);

/* ==========================================================================
 * 02 — Header.
 * ========================================================================== */

$header_content = array(
	ar_section(
		array(
			ar_column( array( ar_shortcode( '[aromist_brand]' ) ), 25 ),
			ar_column( array( ar_shortcode( '[aromist_search]' ) ), 45 ),
			ar_column( array( ar_shortcode( '[aromist_header_tools]' ) ), 30 ),
		),
		array(
			'background_background' => 'classic',
			'background_color'      => '#FFFFFF',
			'padding'               => ar_padding( 12, 12 ),
			'structure'             => '30',
			'css_classes'           => 'aromist-header-layout',
		)
	),
	ar_section(
		array( ar_column( array( ar_links( $nav_items ) ) ) ),
		array(
			'background_background' => 'classic',
			'background_color'      => '#FFFFFF',
			'padding'               => ar_padding( 0, 8 ),
			'border_border'         => 'solid',
			'border_width'          => array(
				'unit'     => 'px',
				'top'      => '1',
				'right'    => '0',
				'bottom'   => '0',
				'left'     => '0',
				'isLinked' => false,
			),
			'border_color'          => '#E6DCC9',
		)
	),
);

/* ==========================================================================
 * 03 — Footer.
 * ========================================================================== */

$footer_content = array(
	ar_section(
		array(
			ar_column(
				array(
					ar_heading( 'AROMIST', 'h3' ),
					ar_text( 'بوتیک آنلاین عطر و رایحه؛ عطر اورجینال را بر اساس گرم انتخاب کنید و به اندازهٔ نیازتان بخرید.' ),
					ar_links(
						array(
							array( '۰۲۱-۰۰۰۰۰۰۰۰', 'tel:02100000000' ),
							array( 'hello@aromist.ir', 'mailto:hello@aromist.ir' ),
							array( 'تهران، خیابان ولیعصر', '/contact/' ),
						),
						'block'
					),
				),
				40
			),
			ar_column(
				array(
					ar_heading( 'خرید', 'h3' ),
					ar_links(
						array(
							array( 'همه عطرها', '/shop/' ),
							array( 'عطر زنانه', '/shop/?gender=women' ),
							array( 'عطر مردانه', '/shop/?gender=men' ),
							array( 'تخفیف‌ها', '/shop/?on_sale=1' ),
						),
						'block'
					),
				),
				20
			),
			ar_column(
				array(
					ar_heading( 'خدمات مشتریان', 'h3' ),
					ar_links(
						array(
							array( 'راهنمای خرید', '/faq/' ),
							array( 'شرایط ارسال', '/shipping/' ),
							array( 'بازگشت کالا', '/returns/' ),
							array( 'تماس با ما', '/contact/' ),
						),
						'block'
					),
				),
				20
			),
			ar_column(
				array(
					ar_heading( 'آرومیست', 'h3' ),
					ar_links(
						array(
							array( 'درباره آرومیست', '/about/' ),
							array( 'راهنمای انتخاب عطر', '/fragrance-guide/' ),
							array( 'مجله عطر', '/magazine/' ),
							array( 'حریم خصوصی', '/privacy/' ),
						),
						'block'
					),
				),
				20
			),
		),
		array(
			'background_background' => 'classic',
			'background_color'      => '#FFFFFF',
			'padding'               => ar_padding( 36, 24 ),
			'structure'             => '40',
			'css_classes'           => 'aromist-footer-layout',
		)
	),
	ar_section(
		array(
			ar_column(
				array(
					ar_heading( 'عضویت در خبرنامه', 'h3' ),
					ar_shortcode( '[aromist_newsletter]' ),
				)
			),
		),
		array(
			'background_background' => 'classic',
			'background_color'      => '#FBF3E4',
			'padding'               => ar_padding( 20, 20 ),
		)
	),
	ar_section(
		array( ar_column( array( ar_text( '© آرومیست — تمامی حقوق محفوظ است. · پرداخت امن از طریق درگاه بانکی', array( 'align' => 'center', 'text_color' => '#7C7266' ) ) ) ) ),
		array(
			'background_background' => 'classic',
			'background_color'      => '#FAFAF8',
			'padding'               => ar_padding( 12, 12 ),
		)
	),
);

/* ==========================================================================
 * 04 — Shop archive.
 * ========================================================================== */

$archive_content = array(
	ar_section(
		array(
			ar_column(
				array(
					ar_heading( 'همه عطرها', 'h1' ),
					ar_text( 'عطر اورجینال را با وزن دلخواه بخرید؛ قیمت هر گرم روی هر کارت مشخص است.' ),
					ar_widget(
						'aromist-shop-loop',
						array(
							'show_toolbar'    => 'yes',
							'show_pagination' => 'yes',
							'columns'         => '4',
						)
					),
				)
			),
		),
		array( 'padding' => ar_padding( 24, 32 ), 'css_classes' => 'aromist-archive-layout' )
	),
);

/* ==========================================================================
 * 05 — Single product.
 * ========================================================================== */

$product_content = array(
	ar_section(
		array(
			ar_column( array( ar_product_part( 'gallery' ) ), 50 ),
			ar_column(
				array(
					ar_product_part( 'title' ),
					ar_product_part( 'rating' ),
					ar_product_part( 'price' ),
					ar_product_part( 'price_per_gram' ),
					ar_product_part( 'excerpt' ),
					ar_product_part( 'add_to_cart' ),
					ar_product_part( 'stock' ),
					ar_product_part( 'meta' ),
				),
				50
			),
		),
		array( 'padding' => ar_padding( 24, 16 ), 'css_classes' => 'aromist-product-layout' )
	),
	ar_section( array( ar_column( array( ar_product_part( 'tabs' ) ) ) ), array( 'padding' => ar_padding( 8, 24 ) ) ),
	ar_section( array( ar_column( array( ar_product_part( 'related' ) ) ) ), array( 'padding' => ar_padding( 8, 32 ) ) ),
);

/* ==========================================================================
 * 06 — Product card (design reference / Pro Loop item).
 * ========================================================================== */

$card_content = array(
	ar_section(
		array(
			ar_column(
				array(
					ar_image( 'bottle.svg', 'تصویر محصول' ),
					ar_heading( 'نام عطر', 'h3', array( 'align' => 'center' ) ),
					ar_text( 'از ۱٬۲۰۰ تومان / هر گرم', array( 'align' => 'center', 'text_color' => '#B26A12' ) ),
					ar_button( 'انتخاب وزن', '/shop/', 'solid' ),
				)
			),
		),
		array(
			'background_background' => 'classic',
			'background_color'      => '#FFFCF6',
			'padding'               => ar_padding( 12, 12 ),
		)
	),
);

/* ==========================================================================
 * 07 — Fragrance guide.
 * ========================================================================== */

$guide_content = array(
	ar_section(
		array(
			ar_column(
				array(
					ar_heading( 'راهنمای انتخاب عطر', 'h1' ),
					ar_text( 'در چند پرسش کوتاه، وزن و رایحهٔ مناسب خود را پیدا کنید. پیشنهادها بر اساس محصولات موجود و قیمت هر گرم محاسبه می‌شوند.' ),
				)
			),
		),
		array( 'padding' => ar_padding( 24, 8 ) )
	),
	ar_section( array( ar_column( array( ar_widget( 'aromist-guide-quiz', array( 'title' => 'عطر مناسب من', 'description' => 'با چند پرسش کوتاه، رایحه‌ای متناسب با سلیقه، فصل و موقعیت خود پیدا کنید.' ) ) ) ) ) ),
	ar_section( array( ar_column( array( ar_widget( 'aromist-guide-cta', array() ) ) ) ), array( 'padding' => ar_padding( 24, 32 ) ) ),
);

/* ==========================================================================
 * 08 — About.
 * ========================================================================== */

$about_content = array(
	ar_section(
		array(
			ar_column(
				array(
					ar_heading( 'درباره آرومیست', 'h1' ),
					ar_text( 'آرومیست بوتیک آنلاین عطر و رایحه است؛ جایی که عطر اورجینال را بر اساس گرم انتخاب می‌کنید و فقط به اندازهٔ نیازتان می‌خرید.' ),
				),
				60
			),
			ar_column( array( ar_image( 'bottle.svg', 'آرومیست' ) ), 40 ),
		),
		array( 'background_background' => 'classic', 'background_color' => '#F9EDD8', 'padding' => ar_padding( 36, 36 ) )
	),
	ar_section(
		array(
			ar_column(
				array(
					ar_heading( 'چرا خرید با گرم؟', 'h2' ),
					ar_text( 'هر عطر یک قیمت هر گرم دارد و موجودی آن به گرم نگهداری می‌شود. با انتخاب وزن ۲۰، ۳۰، ۵۰ یا ۱۰۰ گرم، قیمت همان لحظه محاسبه می‌شود؛ بدون قیمت‌های پنهان و بدون بطری‌های نیمه‌پر.' ),
					ar_text( 'همهٔ محصولات با ضمانت اصالت و بسته‌بندی تازه توزین ارسال می‌شوند.' ),
				)
			),
		),
		array( 'padding' => ar_padding( 24, 24 ) )
	),
	ar_section( $benefit_columns, array( 'background_background' => 'classic', 'background_color' => '#FBF3E4', 'padding' => ar_padding( 24, 24 ) ) ),
);

/* ==========================================================================
 * 09 — Contact.
 * ========================================================================== */

$contact_content = array(
	ar_section(
		array(
			ar_column(
				array(
					ar_heading( 'تماس با آرومیست', 'h1' ),
					ar_text( 'برای مشاورهٔ انتخاب عطر، پیگیری سفارش یا هر پرسش دیگری با ما در تماس باشید.' ),
					ar_links(
						array(
							array( '۰۲۱-۰۰۰۰۰۰۰۰ (شنبه تا پنجشنبه ۱۰ تا ۱۹)', 'tel:02100000000' ),
							array( 'hello@aromist.ir', 'mailto:hello@aromist.ir' ),
							array( 'تهران، خیابان ولیعصر', '/contact/' ),
						),
						'block',
						'fas fa-circle'
					),
				),
				50
			),
			ar_column(
				array(
					ar_heading( 'پیام بفرستید', 'h2' ),
					ar_text( 'فرم تماس را با افزونهٔ فرم دلخواه (مثلاً Contact Form 7) در همین ستون قرار دهید؛ جایگاه آن از قبل آماده است.' ),
					ar_button( 'ارسال ایمیل', 'mailto:hello@aromist.ir', 'gold' ),
				),
				50
			),
		),
		array( 'padding' => ar_padding( 32, 32 ) )
	),
);

/* ==========================================================================
 * 10 — FAQ.
 * ========================================================================== */

$faq_items = array(
	array( 'قیمت هر گرم چگونه محاسبه می‌شود؟', 'قیمت هر گرم روی صفحهٔ هر محصول نوشته شده است. با انتخاب وزن (۲۰، ۳۰، ۵۰ یا ۱۰۰ گرم) مبلغ نهایی همان لحظه و به‌صورت سرور-ساید محاسبه می‌شود.' ),
	array( 'موجودی به گرم یعنی چه؟', 'هر عطر یک موجودی مشترک بر حسب گرم دارد. وزن‌هایی که از موجودی بیشتر باشند غیرفعال می‌شوند و سفارش شما هنگام تسویه‌حساب ۱۵ دقیقه رزرو می‌شود.' ),
	array( 'ارسال چقدر طول می‌کشد؟', 'سفارش‌ها پس از توزین و بسته‌بندی، در تهران ۲۴ تا ۴۸ ساعت و در شهرستان‌ها ۲ تا ۴ روز کاری ارسال می‌شوند.' ),
	array( 'امکان بازگشت کالا وجود دارد؟', 'در صورت باز نشدن پلمب، تا ۷ روز امکان بازگشت وجود دارد. برای هماهنگی با پشتیبانی تماس بگیرید.' ),
	array( 'کارت هدیه چگونه کار می‌کند؟', 'در مرحلهٔ پرداخت گزینهٔ «این سفارش هدیه است» را فعال کنید و نام دلخواه را وارد کنید؛ کارت هدیه همراه سفارش ارسال می‌شود.' ),
);

$accordion_tabs = array();
foreach ( $faq_items as $faq ) {
	$accordion_tabs[] = array(
		'tab_title'   => $faq[0],
		'tab_content' => '<p>' . $faq[1] . '</p>',
		'_id'         => ar_id(),
	);
}

$faq_content = array(
	ar_section( array( ar_column( array( ar_heading( 'پرسش‌های متداول', 'h1' ), ar_text( 'پاسخ پرتکرارترین پرسش‌های مشتریان آرومیست.' ) ) ) ), array( 'padding' => ar_padding( 24, 8 ) ) ),
	ar_section(
		array(
			ar_column(
				array(
					ar_widget(
						'accordion',
						array(
							'tabs'                 => $accordion_tabs,
							'selected_icon'        => array( 'value' => 'fas fa-plus', 'library' => 'fa-solid' ),
							'selected_active_icon' => array( 'value' => 'fas fa-minus', 'library' => 'fa-solid' ),
							'title_color'          => '#241E17',
							'tab_active_color'     => '#B26A12',
						)
					),
				)
			),
		),
		array( 'padding' => ar_padding( 8, 32 ) )
	),
);

/* ==========================================================================
 * 11–14 — WooCommerce pages.
 * ========================================================================== */

$cart_content = array(
	ar_section( array( ar_column( array( ar_heading( 'سبد خرید', 'h1' ), ar_shortcode( '[woocommerce_cart]' ) ) ) ), array( 'padding' => ar_padding( 24, 32 ) ) ),
);

$checkout_content = array(
	ar_section( array( ar_column( array( ar_heading( 'تسویه‌حساب', 'h1' ), ar_shortcode( '[woocommerce_checkout]' ) ) ) ), array( 'padding' => ar_padding( 24, 32 ) ) ),
);

$account_content = array(
	ar_section( array( ar_column( array( ar_heading( 'حساب کاربری', 'h1' ), ar_shortcode( '[woocommerce_my_account]' ) ) ) ), array( 'padding' => ar_padding( 24, 32 ) ) ),
);

$wishlist_content = array(
	ar_section( array( ar_column( array( ar_heading( 'علاقه‌مندی‌ها', 'h1' ), ar_text( 'عطرهایی که ذخیره کرده‌اید؛ روی همین دستگاه نگهداری می‌شوند.' ), ar_shortcode( '[aromist_wishlist]' ) ) ) ), array( 'padding' => ar_padding( 24, 32 ) ) ),
);

/* ==========================================================================
 * 17 — Mobile bottom navigation.
 * ========================================================================== */

$mobile_nav_content = array(
	ar_section(
		array(
			ar_column(
				array(
					ar_links(
						array(
							array( 'خانه', '/' ),
							array( 'فروشگاه', '/shop/' ),
							array( 'راهنمای عطر', '/fragrance-guide/' ),
							array( 'سبد خرید', '/cart/' ),
							array( 'حساب من', '/my-account/' ),
						)
					),
				)
			),
		),
		array(
			'padding'     => ar_padding( 0, 0 ),
			'css_classes' => 'aromist-mobile-nav-layout',
		)
	),
);

/* ==========================================================================
 * Write the files.
 * ========================================================================== */

$templates = array(
	'01-home.json'                         => ar_document( 'AROMIST — صفحهٔ اصلی', 'page', $home, array( 'hide_title' => 'yes' ) ),
	'02-header.json'                       => ar_document( 'AROMIST — هدر', 'page', $header_content, array( 'hide_title' => 'yes' ) ),
	'02b-header-theme-builder.json'        => ar_document( 'AROMIST — هدر (Theme Builder)', 'header', $header_content, array( 'display_condition' => 'include/general' ) ),
	'03-footer.json'                       => ar_document( 'AROMIST — فوتر', 'page', $footer_content, array( 'hide_title' => 'yes' ) ),
	'03b-footer-theme-builder.json'        => ar_document( 'AROMIST — فوتر (Theme Builder)', 'footer', $footer_content, array( 'display_condition' => 'include/general' ) ),
	'04-shop-archive.json'                 => ar_document( 'AROMIST — بایگانی فروشگاه', 'page', $archive_content, array( 'hide_title' => 'yes' ) ),
	'04b-shop-archive-theme-builder.json'  => ar_document( 'AROMIST — بایگانی فروشگاه (Theme Builder)', 'archive', $archive_content, array( 'display_condition' => 'include/product_archive' ) ),
	'05-product-single.json'               => ar_document( 'AROMIST — صفحهٔ محصول', 'page', $product_content, array( 'hide_title' => 'yes' ) ),
	'05b-product-single-theme-builder.json' => ar_document( 'AROMIST — صفحهٔ محصول (Theme Builder)', 'single', $product_content, array( 'display_condition' => 'include/product' ) ),
	'06-product-card.json'                 => ar_document( 'AROMIST — کارت محصول (مرجع طراحی)', 'section', $card_content ),
	'07-fragrance-guide.json'              => ar_document( 'AROMIST — راهنمای انتخاب عطر', 'page', $guide_content, array( 'hide_title' => 'yes' ) ),
	'08-about.json'                        => ar_document( 'AROMIST — درباره ما', 'page', $about_content, array( 'hide_title' => 'yes' ) ),
	'09-contact.json'                      => ar_document( 'AROMIST — تماس با ما', 'page', $contact_content, array( 'hide_title' => 'yes' ) ),
	'10-faq.json'                          => ar_document( 'AROMIST — پرسش‌های متداول', 'page', $faq_content, array( 'hide_title' => 'yes' ) ),
	'11-cart.json'                         => ar_document( 'AROMIST — سبد خرید', 'page', $cart_content, array( 'hide_title' => 'yes' ) ),
	'12-checkout.json'                     => ar_document( 'AROMIST — تسویه‌حساب', 'page', $checkout_content, array( 'hide_title' => 'yes' ) ),
	'13-account.json'                      => ar_document( 'AROMIST — حساب کاربری', 'page', $account_content, array( 'hide_title' => 'yes' ) ),
	'14-wishlist.json'                     => ar_document( 'AROMIST — علاقه‌مندی‌ها', 'page', $wishlist_content, array( 'hide_title' => 'yes' ) ),
	'15-weights-block.json'                => ar_document(
		'AROMIST — بلوک انتخاب وزن و قیمت هر گرم',
		'section',
		array(
			ar_section(
				array(
					ar_column(
						array(
							ar_widget( 'aromist-price-per-gram', array( 'product_id' => '' ) ),
							ar_widget( 'aromist-weights', array( 'product_id' => '' ) ),
						)
					),
				)
			),
		)
	),
	'16-guide-cta-block.json'              => ar_document(
		'AROMIST — بلوک راهنمای انتخاب عطر',
		'section',
		array( ar_section( array( ar_column( array( ar_widget( 'aromist-guide-cta', array() ) ) ) ) ) )
	),
	'17-mobile-nav.json'                   => ar_document( 'AROMIST — ناوبری پایین موبایل', 'page', $mobile_nav_content, array( 'hide_title' => 'yes' ) ),
);

$manifest = array();

foreach ( $templates as $filename => $document ) {
	$json = wp_json_encode_pretty( $document );
	file_put_contents( $out . '/' . $filename, $json );

	$manifest[] = array(
		'file'  => $filename,
		'title' => $document['title'],
		'type'  => $document['type'],
		'bytes' => strlen( $json ),
	);

	echo "wrote {$filename} (" . strlen( $json ) . " bytes)\n";
}

file_put_contents( $out . '/manifest.json', wp_json_encode_pretty( $manifest ) );
echo "wrote manifest.json\n";

/**
 * Pretty JSON with unicode preserved.
 *
 * @param mixed $data Data.
 * @return string
 */
function wp_json_encode_pretty( $data ) {
	return (string) json_encode( $data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
}
