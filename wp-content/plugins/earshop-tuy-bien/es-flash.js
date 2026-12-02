/* Wipo – đồng hồ Flash Sale (bản tĩnh GitHub Pages): đếm ngược tới 24:00 giờ Việt Nam của hôm nay,
 * tự tính trên trình duyệt, không tải lại trang (bản tĩnh không có danh sách ngày mới). */
(function () {
	var boxes = document.querySelectorAll('[data-es-countdown]');
	if (!boxes.length) return;
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	function nextMidnightVN() {
		var day = 86400000, vn = Date.now() + 7 * 3600000;
		return Math.floor(vn / day) * day + day - 7 * 3600000;
	}
	function tick() {
		var left = Math.max(0, Math.floor((nextMidnightVN() - Date.now()) / 1000));
		for (var i = 0; i < boxes.length; i++) {
			boxes[i].querySelector('[data-h]').textContent = pad(Math.floor(left / 3600));
			boxes[i].querySelector('[data-m]').textContent = pad(Math.floor(left % 3600 / 60));
			boxes[i].querySelector('[data-s]').textContent = pad(left % 60);
		}
	}
	tick();
	setInterval(tick, 1000);
})();
