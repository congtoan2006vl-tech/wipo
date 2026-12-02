/* Slider dùng chung của Wipo (banner trang chủ, Tin tức trang chủ, "Nổi bật nhất").
 * Tự chạy, dừng khi rê chuột / chạm / ẩn tab, có nút, chấm và vuốt.
 * Hỗ trợ nhiều thẻ trong một lượt: mỗi bước trượt đúng một thẻ, số vị trí = số thẻ - số thẻ đang thấy + 1. */
(function () {
	function init(box) {
		var sel = box.getAttribute('data-es-track-sel');
		var track = sel ? box.querySelector(sel) : box.querySelector('[data-es-track]');
		if (!track) return;
		// Nhóm block ở theme cổ điển có thêm lớp bọc bên trong
		if (track.children.length === 1 && track.firstElementChild.classList.contains('wp-block-group__inner-container')) track = track.firstElementChild;
		track.classList.add('es-track');
		var slides = track.children, n = slides.length;
		if (n < 2) return;
		var wait = +box.getAttribute('data-es-slider') || 5000;
		var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		var dotsBox = box.querySelector('[data-es-dots]'), dots = [];
		var i = 0, timer = null, positions = 1, perView = 1;

		function measure() {
			var w = track.clientWidth || 1;
			perView = Math.max(1, Math.round(w / (slides[0].getBoundingClientRect().width || w)));
			positions = Math.max(1, n - perView + 1);
		}
		function buildDots() {
			if (!dotsBox) return;
			dotsBox.innerHTML = ''; dots = [];
			if (positions < 2) return;
			for (var k = 0; k < positions; k++) {
				var b = document.createElement('button');
				b.type = 'button';
				b.setAttribute('aria-label', (/^en/i.test(document.documentElement.lang) ? 'Go to slide ' : 'Chuyển tới mục ') + (k + 1));
				(function (j) { b.addEventListener('click', function () { go(j); play(); }); })(k);
				dotsBox.appendChild(b); dots.push(b);
			}
		}
		function go(k) {
			i = (k + positions) % positions;
			var x = slides[i].offsetLeft - slides[0].offsetLeft;
			track.style.transform = 'translateX(' + (-x) + 'px)';
			for (var d = 0; d < dots.length; d++) dots[d].classList.toggle('is-active', d === i);
			for (var s = 0; s < n; s++) {
				var shown = s >= i && s < i + perView;
				slides[s].setAttribute('aria-hidden', shown ? 'false' : 'true');
				var links = slides[s].querySelectorAll('a, button');
				for (var l = 0; l < links.length; l++) links[l].tabIndex = shown ? 0 : -1;
			}
		}
		function stop() { if (timer) { clearInterval(timer); timer = null; } }
		function play() { stop(); if (!still && positions > 1) timer = setInterval(function () { go(i + 1); }, wait); }

		var prev = box.querySelector('[data-es-prev]'), next = box.querySelector('[data-es-next]');
		if (prev) prev.addEventListener('click', function () { go(i - 1); play(); });
		if (next) next.addEventListener('click', function () { go(i + 1); play(); });
		if (!box.hasAttribute('data-es-nohover')) {
			box.addEventListener('mouseenter', stop);
			box.addEventListener('mouseleave', play);
		}
		box.addEventListener('focusin', function (e) { if (!box.hasAttribute('data-es-nohover') || e.target.matches(':focus-visible')) stop(); });
		box.addEventListener('focusout', play);
		var x0 = null;
		box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
		box.addEventListener('touchend', function (e) {
			if (x0 !== null) { var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; }
			play();
		});
		document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else play(); });
		var rt = null;
		window.addEventListener('resize', function () {
			clearTimeout(rt);
			rt = setTimeout(function () {
				var old = positions; measure();
				if (old !== positions) buildDots();
				go(Math.min(i, positions - 1));
			}, 150);
		});

		measure(); buildDots(); go(0); play();
	}
	var boxes = document.querySelectorAll('[data-es-slider]');
	for (var b = 0; b < boxes.length; b++) init(boxes[b]);
})();
