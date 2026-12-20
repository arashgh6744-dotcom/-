/**
 * AROMIST theme behaviour.
 *
 * Progressive enhancement only: header shrink, mobile drawer, hero slider,
 * wishlist storage. No pricing, stock or checkout logic lives here.
 */
(function () {
	'use strict';

	var doc = document;

	/* Header shrink ------------------------------------------------------ */
	var header = doc.querySelector('[data-aromist-header]');
	if (header) {
		var onScroll = function () {
			header.classList.toggle('is-scrolled', window.scrollY > 24);
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
	}

	/* Mobile drawer ------------------------------------------------------ */
	var drawer = doc.querySelector('[data-drawer]');
	var openBtn = doc.querySelector('[data-drawer-open]');
	var closeBtns = doc.querySelectorAll('[data-drawer-close]');

	function setDrawer(open) {
		if (!drawer) return;
		drawer.hidden = !open;
		drawer.classList.toggle('is-open', open);
		doc.body.style.overflow = open ? 'hidden' : '';
		if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
	}

	if (openBtn) {
		openBtn.addEventListener('click', function () {
			setDrawer(true);
		});
	}
	closeBtns.forEach(function (btn) {
		btn.addEventListener('click', function () {
			setDrawer(false);
		});
	});
	doc.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') setDrawer(false);
	});

	/* Hero slider -------------------------------------------------------- */
	var hero = doc.querySelector('.hero');
	if (hero) {
		var slides = hero.querySelectorAll('.hero__slide');
		var dots = hero.querySelectorAll('.hero__dot');
		var index = 0;
		var timer = null;

		function show(next) {
			if (!slides.length) return;
			index = (next + slides.length) % slides.length;
			slides.forEach(function (slide, i) {
				slide.classList.toggle('is-active', i === index);
			});
			dots.forEach(function (dot, i) {
				dot.classList.toggle('is-active', i === index);
			});
		}

		function autoplay() {
			if (slides.length < 2) return;
			window.clearInterval(timer);
			timer = window.setInterval(function () {
				show(index + 1);
			}, 6500);
		}

		dots.forEach(function (dot, i) {
			dot.addEventListener('click', function () {
				show(i);
				autoplay();
			});
		});

		var prev = hero.querySelector('.hero__arrow--prev');
		var next = hero.querySelector('.hero__arrow--next');
		if (prev) prev.addEventListener('click', function () { show(index - 1); autoplay(); });
		if (next) next.addEventListener('click', function () { show(index + 1); autoplay(); });

		autoplay();
	}

	/* Wishlist (localStorage) -------------------------------------------- */
	var KEY = 'aromist_wishlist';

	function readWishlist() {
		try {
			var raw = window.localStorage.getItem(KEY);
			var list = raw ? JSON.parse(raw) : [];
			return Array.isArray(list) ? list.map(String) : [];
		} catch (error) {
			return [];
		}
	}

	function writeWishlist(list) {
		try {
			window.localStorage.setItem(KEY, JSON.stringify(list));
		} catch (error) {
			/* storage disabled — wishlist simply does not persist */
		}
	}

	function syncButtons() {
		var list = readWishlist();
		doc.querySelectorAll('[data-wishlist-id]').forEach(function (btn) {
			var id = String(btn.getAttribute('data-wishlist-id'));
			btn.classList.toggle('is-active', list.indexOf(id) !== -1);
			btn.setAttribute('aria-pressed', list.indexOf(id) !== -1 ? 'true' : 'false');
		});
	}

	doc.addEventListener('click', function (event) {
		var btn = event.target.closest('[data-wishlist-id]');
		if (!btn) return;
		event.preventDefault();
		var id = String(btn.getAttribute('data-wishlist-id'));
		var list = readWishlist();
		var at = list.indexOf(id);
		if (at === -1) {
			list.push(id);
		} else {
			list.splice(at, 1);
		}
		writeWishlist(list);
		syncButtons();
	});

	syncButtons();

	/* Wishlist page ------------------------------------------------------ */
	var wishlistBox = doc.querySelector('[data-aromist-wishlist]');
	if (wishlistBox && window.AromistTheme) {
		var ids = readWishlist();
		if (!ids.length) {
			wishlistBox.innerHTML = '<p class="aromist-wishlist__empty">لیست علاقه‌مندی‌های شما خالی است.</p>';
		} else {
			var url = window.AromistTheme.restUrl + 'products?ids=' + encodeURIComponent(ids.join(','));
			window.fetch(url, { headers: { 'X-WP-Nonce': window.AromistTheme.nonce } })
				.then(function (response) { return response.json(); })
				.then(function (data) {
					if (!data || !data.html) {
						wishlistBox.innerHTML = '<p class="aromist-wishlist__empty">لیست علاقه‌مندی‌های شما خالی است.</p>';
						return;
					}
					wishlistBox.innerHTML = '<div class="p-grid">' + data.html + '</div>';
					syncButtons();
				})
				.catch(function () {
					wishlistBox.innerHTML = '<p class="aromist-wishlist__empty">بارگذاری علاقه‌مندی‌ها ممکن نشد.</p>';
				});
		}
	}

	/* WooCommerce refreshes the header/mobile counters through fragments. */
})();
