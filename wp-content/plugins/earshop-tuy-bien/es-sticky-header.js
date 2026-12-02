/* Header Wipo đi theo khi cuộn: giữ chỗ đúng chiều cao header cũ để trang không bị giật,
 * cuộn qua khỏi header thì hiện bản gọn (logo + ô tìm kiếm + giỏ hàng + tài khoản) dính ở đầu màn hình. */
(function () {
	var head = document.getElementById('masthead');
	var bar = document.getElementById('top-header');
	if (!head || !bar) return;
	var root = document.documentElement, stuck = false, h = 0;

	function adminBar() {
		var ab = document.getElementById('wpadminbar');
		return ab && getComputedStyle(ab).position === 'fixed' ? ab.offsetHeight : 0;
	}
	function measure() {
		if (stuck) return;
		head.style.minHeight = '';
		h = head.offsetHeight;
		head.style.minHeight = h + 'px';
	}
	function update() {
		var top = adminBar();
		root.style.setProperty('--es-adminbar', top + 'px');
		var limit = head.offsetTop + h - top;
		var want = window.scrollY > limit + 40 || (stuck && window.scrollY > limit);
		if (want !== stuck) {
			stuck = want;
			head.classList.toggle('es-stuck', stuck);
		}
	}
	var tick = false;
	window.addEventListener('scroll', function () {
		if (tick) return;
		tick = true;
		requestAnimationFrame(function () { tick = false; update(); });
	}, { passive: true });
	window.addEventListener('resize', function () {
		var was = stuck;
		if (was) { head.classList.remove('es-stuck'); stuck = false; }
		measure(); update();
	});
	window.addEventListener('load', function () { measure(); update(); });
	measure(); update();
})();
