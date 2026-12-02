/* Wipo – đồng hồ Flash Sale (bản tĩnh GitHub Pages): khung giờ 2 tiếng theo giờ Việt Nam
 * (0:00, 2:00, 4:00 … 22:00). Hết khung tự quay lại 02:00:00, tính trên trình duyệt, không tải lại trang. */
(function () {
	var boxes = document.querySelectorAll('[data-es-countdown]');
	if (!boxes.length) return;
	function pad(n) { return (n < 10 ? '0' : '') + n; }
	var SLOT = 2 * 3600000; // mỗi khung Flash Sale dài 2 tiếng
	function slotEndVN() {
		var vn = Date.now() + 7 * 3600000;
		return Math.floor(vn / SLOT) * SLOT + SLOT - 7 * 3600000;
	}
	function tick() {
		var left = Math.max(0, Math.floor((slotEndVN() - Date.now()) / 1000));
		for (var i = 0; i < boxes.length; i++) {
			boxes[i].querySelector('[data-h]').textContent = pad(Math.floor(left / 3600));
			boxes[i].querySelector('[data-m]').textContent = pad(Math.floor(left % 3600 / 60));
			boxes[i].querySelector('[data-s]').textContent = pad(left % 60);
		}
	}
	tick();
	setInterval(tick, 1000);
})();
