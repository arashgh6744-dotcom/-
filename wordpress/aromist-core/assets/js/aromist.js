/**
 * AROMIST Core — storefront behaviour.
 *
 * Vanilla JavaScript with zero runtime dependencies (jQuery is not required;
 * the code never touches it even when present). Everything here is
 * progressive enhancement: with JavaScript disabled the server-rendered
 * default weight keeps working, because the hidden `aromist_grams` input and
 * the pre-selected chip are printed by PHP.
 *
 * Expected global config (printed by wp_localize_script):
 *   window.AromistConfig = { ajaxUrl, restUrl, nonce, currency: 'IRT', locale: 'fa' }
 *
 * 1. Weight selector — keeps the hidden input, chips and the running total
 *    in sync; recomputes the total from data-price-per-gram × grams.
 * 2. Reservation countdown — ticks mm:ss in Persian digits and flips to the
 *    expired message at zero.
 * 3. Checkout refresh guard — POSTs to /wp-json/aromist/v1/reservation once
 *    per page load so refreshing checkout re-syncs instead of duplicating.
 */
(function (window, document) {
	'use strict';

	var config = window.AromistConfig || {};

	var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
	var THOUSANDS_SEP = '٬'; // U+066C ARABIC THOUSANDS SEPARATOR
	var DECIMAL_SEP = '٫'; // U+066B ARABIC DECIMAL SEPARATOR

	/* ------------------------------------------------------------------
	 * Persian number helpers.
	 * ---------------------------------------------------------------- */

	function toFaDigits(value) {
		return String(value).replace(/[0-9]/g, function (digit) {
			return FA_DIGITS[Number(digit)];
		});
	}

	function groupThousands(digits) {
		return digits.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEP);
	}

	function formatMoney(amount) {
		amount = Number(amount);
		if (!isFinite(amount)) {
			amount = 0;
		}
		var sign = amount < 0 ? '−' : '';
		var value = Math.abs(amount);
		var rounded = Math.round(value * 100) / 100;
		var text;
		if (Math.abs(rounded - Math.round(rounded)) < 0.001) {
			text = String(Math.round(rounded));
		} else {
			text = rounded.toFixed(2).replace('.', DECIMAL_SEP);
		}
		return sign + toFaDigits(groupThousands(text)) + ' تومان';
	}

	/* ------------------------------------------------------------------
	 * 1. Weight selector.
	 * ---------------------------------------------------------------- */

	function initWeights(root) {
		var input = root.querySelector('input[name="aromist_grams"]');
		var totalEl = root.querySelector('.aromist-weights__total');
		var buttons = Array.prototype.slice.call(
			root.querySelectorAll('.aromist-weights__option')
		);

		var perGram = parseFloat(root.getAttribute('data-price-per-gram'));
		if (isNaN(perGram)) {
			perGram = 0;
		}

		// data-stock-grams is the raw stock; data-available-grams is stock
		// minus current reservations. Prefer the latter when present.
		var available = parseFloat(root.getAttribute('data-available-grams'));
		if (isNaN(available)) {
			available = parseFloat(root.getAttribute('data-stock-grams'));
		}
		var hasAvailable = !isNaN(available) && available >= 0;

		function gramsOf(button) {
			return parseInt(button.getAttribute('data-grams'), 10) || 0;
		}

		function updateTotal(grams) {
			if (!totalEl) {
				return;
			}
			totalEl.textContent = 'مجموع: ' + formatMoney(perGram * grams);
		}

		function select(button) {
			buttons.forEach(function (other) {
				var isSelected = other === button;
				other.classList.toggle('is-selected', isSelected);
				other.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
			});
			if (input) {
				input.value = String(gramsOf(button));
			}
			updateTotal(gramsOf(button));
		}

		// The server already renders disabled chips for sold-out weights;
		// re-apply the rule client-side so JS stays consistent with PHP.
		buttons.forEach(function (button) {
			if (hasAvailable && gramsOf(button) > available) {
				button.disabled = true;
				button.setAttribute('aria-disabled', 'true');
				if (!button.getAttribute('title')) {
					button.setAttribute(
						'title',
						'موجودی کافی برای این وزن وجود ندارد'
					);
				}
			}
			button.addEventListener('click', function () {
				if (button.disabled) {
					return;
				}
				select(button);
			});
		});

		// Sync the chips with the server-rendered hidden input. If the input
		// is missing or stale, fall back to the first enabled chip.
		var current = input ? parseInt(input.value, 10) : NaN;
		var initial = null;
		buttons.some(function (button) {
			if (!button.disabled && gramsOf(button) === current) {
				initial = button;
				return true;
			}
			return false;
		});
		if (!initial) {
			buttons.some(function (button) {
				if (!button.disabled) {
					initial = button;
					return true;
				}
				return false;
			});
		}
		if (initial) {
			select(initial);
		} else if (!isNaN(current)) {
			updateTotal(current);
		}
	}

	/* ------------------------------------------------------------------
	 * 2. Reservation countdown.
	 * ---------------------------------------------------------------- */

	/**
	 * Accepts a unix timestamp (seconds or milliseconds) or any string
	 * Date.parse understands (ISO 8601 or MySQL's "Y-m-d H:i:s").
	 */
	function parseExpiresAt(raw) {
		if (!raw) {
			return NaN;
		}
		raw = String(raw).trim();
		if (/^\d+$/.test(raw)) {
			var numeric = parseInt(raw, 10);
			return raw.length >= 13 ? numeric : numeric * 1000;
		}
		return Date.parse(raw.replace(' ', 'T'));
	}

	function initCountdown(el) {
		var expiresAt = parseExpiresAt(el.getAttribute('data-expires-at'));
		if (isNaN(expiresAt)) {
			return;
		}

		var timer = null;

		function twoDigits(value) {
			var text = String(value);
			while (text.length < 2) {
				text = '0' + text;
			}
			return toFaDigits(text);
		}

		function tick() {
			var remaining = Math.floor((expiresAt - Date.now()) / 1000);
			if (isNaN(remaining) || remaining <= 0) {
				if (timer) {
					window.clearInterval(timer);
					timer = null;
				}
				el.classList.add('is-expired');
				el.textContent =
					'زمان رزرو به پایان رسید؛ برای ادامه صفحه را بازخوانی کنید.';
				return;
			}
			var minutes = Math.floor(remaining / 60);
			var seconds = remaining % 60;
			el.textContent = twoDigits(minutes) + ':' + twoDigits(seconds);
		}

		tick();
		timer = window.setInterval(tick, 1000);
	}

	/* ------------------------------------------------------------------
	 * 3. Checkout refresh guard.
	 * ---------------------------------------------------------------- */

	function isCheckoutPage() {
		return (
			document.body.classList.contains('woocommerce-checkout') ||
			Boolean(document.querySelector('.woocommerce-checkout'))
		);
	}

	function syncReservation() {
		if (!isCheckoutPage() || !config.restUrl) {
			return;
		}
		var url =
			String(config.restUrl).replace(/\/+$/, '') +
			'/aromist/v1/reservation';
		var headers = {
			'Content-Type': 'application/json',
			Accept: 'application/json'
		};
		if (config.nonce) {
			headers['X-WP-Nonce'] = config.nonce;
		}

		// POSTed exactly once per page load. The endpoint is idempotent, so a
		// checkout refresh re-syncs the existing reservation instead of
		// creating a duplicate one.
		window
			.fetch(url, {
				method: 'POST',
				headers: headers,
				credentials: 'same-origin',
				body: '{}'
			})
			.catch(function () {
				// Abort silently: a failed sync must never break checkout.
			});
	}

	/* ------------------------------------------------------------------
	 * 4. Fragrance guide quiz.
	 * ---------------------------------------------------------------- */

	function escapeHtml(text) {
		return String(text == null ? '' : text)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	function initQuiz(root) {
		var rest = root.getAttribute('data-rest');
		var steps = Array.prototype.slice.call(
			root.querySelectorAll('.aromist-quiz__step')
		);
		var results = root.querySelector('[data-aromist-quiz-results]');
		var grid = results ? results.querySelector('.aromist-quiz__grid') : null;
		var restart = root.querySelector('[data-aromist-quiz-restart]');
		var answers = {};
		var index = 0;

		if (!steps.length || !results || !grid) {
			return; // Server-rendered results (no-JS path) — nothing to drive.
		}

		function showStep(next) {
			index = Math.max(0, Math.min(steps.length - 1, next));
			steps.forEach(function (step, i) {
				step.classList.toggle('is-active', i === index);
			});
		}

		function submit() {
			steps.forEach(function (step) {
				step.classList.remove('is-active');
			});
			results.hidden = false;
			results.classList.add('is-visible');
			grid.innerHTML = '<p class="aromist-quiz__loading">در حال انتخاب پیشنهادها…</p>';

			var params = [];
			Object.keys(answers).forEach(function (key) {
				params.push(encodeURIComponent(key) + '=' + encodeURIComponent(answers[key]));
			});
			var url = rest + (rest.indexOf('?') === -1 ? '?' : '&') + params.join('&');

			window
				.fetch(url, { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
				.then(function (response) {
					return response.json();
				})
				.then(function (data) {
					if (!data || !data.items || !data.items.length) {
						grid.innerHTML = '<p class="aromist-quiz__loading">فعلاً محصول مناسبی برای این ترکیب پیدا نشد؛ از فروشگاه شروع کنید.</p>';
						return;
					}
					grid.innerHTML = data.items
						.map(function (item) {
							return (
								'<div class="aromist-quiz__result">' +
								(item.html || '') +
								'<p class="aromist-quiz__reason">دلیل پیشنهاد: ' +
								escapeHtml(item.reason) +
								'</p></div>'
							);
						})
						.join('');
				})
				.catch(function () {
					grid.innerHTML = '<p class="aromist-quiz__loading">دریافت پیشنهادها ممکن نشد؛ دوباره تلاش کنید.</p>';
				});
		}

		steps.forEach(function (step) {
			var key = step.getAttribute('data-key');

			Array.prototype.forEach.call(
				step.querySelectorAll('.aromist-quiz__option'),
				function (button) {
					button.addEventListener('click', function () {
						if (!button.hasAttribute('data-skip')) {
							answers[key] = button.getAttribute('data-value');
						}
						if (index < steps.length - 1) {
							showStep(index + 1);
						} else {
							submit();
						}
					});
				}
			);

			var back = step.querySelector('[data-back]');
			if (back) {
				back.addEventListener('click', function () {
					showStep(index - 1);
				});
			}
		});

		if (restart) {
			restart.addEventListener('click', function () {
				answers = {};
				results.hidden = true;
				results.classList.remove('is-visible');
				grid.innerHTML = '';
				showStep(0);
			});
		}

		showStep(0);
	}

	/* ------------------------------------------------------------------
	 * 5. Gift label toggle at checkout.
	 * ---------------------------------------------------------------- */

	function syncGiftField() {
		var checkbox = document.getElementById('aromist_is_gift');
		var field = document.getElementById('aromist_gift_label_field');
		if (!checkbox || !field) {
			return;
		}
		field.hidden = !checkbox.checked;
		if (!checkbox.checked) {
			var input = field.querySelector('input');
			if (input) {
				input.value = '';
			}
		}
	}

	/* ------------------------------------------------------------------
	 * Boot.
	 * ---------------------------------------------------------------- */

	function boot() {
		Array.prototype.forEach.call(
			document.querySelectorAll('.aromist-weights'),
			initWeights
		);
		Array.prototype.forEach.call(
			document.querySelectorAll(
				'[data-aromist-countdown][data-expires-at]'
			),
			initCountdown
		);
		Array.prototype.forEach.call(
			document.querySelectorAll('[data-aromist-quiz]'),
			initQuiz
		);
		syncGiftField();
		document.addEventListener('change', function (event) {
			if (event.target && event.target.id === 'aromist_is_gift') {
				syncGiftField();
			}
		});
		syncReservation();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', boot);
	} else {
		boot();
	}
})(window, document);
