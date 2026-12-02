/* Wipo – nút "Danh mục" + menu xổ xuống (kiểu CellphoneS).
 * Bấm nút để mở / đóng; bấm ra ngoài, bấm lớp mờ hoặc phím Esc để đóng.
 * Máy tính (≥1200px): rê chuột / tab vào một mục để hiện bảng con bên phải.
 * Máy tính bảng, điện thoại: bấm mục có mũi tên để xổ bảng con ngay bên dưới. */
(function () {
	var root = document.querySelector('[data-es-catmenu]');
	var row = document.querySelector('#masthead .header-bg');
	if (!root || !row) return;
	var overlay = root.nextElementSibling && root.nextElementSibling.classList.contains('es-catmenu-overlay') ? root.nextElementSibling : null;
	row.appendChild(root);
	// Lớp mờ đặt ngay trước header (cùng lớp xếp chồng với header) để menu luôn nằm trên lớp mờ
	var head = document.getElementById('masthead');
	if (overlay && head && head.parentNode) head.parentNode.insertBefore(overlay, head);
	root.hidden = false;

	var btn = root.querySelector('.es-catmenu__btn');
	var panel = root.querySelector('.es-catmenu__panel');
	var items = root.querySelectorAll('.es-catmenu__item.has-sub');
	var wide = window.matchMedia('(min-width: 1200px)');

	function setActive(li) {
		for (var i = 0; i < items.length; i++) {
			var on = items[i] === li;
			items[i].classList.toggle('is-active', on);
			items[i].querySelector('.es-catmenu__link').setAttribute('aria-expanded', on ? 'true' : 'false');
		}
	}
	function open() {
		panel.hidden = false;
		if (overlay) overlay.hidden = false;
		btn.setAttribute('aria-expanded', 'true');
		root.classList.add('is-open');
		document.body.classList.add('es-cat-open');
		if (wide.matches && items[0]) setActive(items[0]); // máy tính: mở sẵn bảng "Dòng tai nghe"
	}
	function close(focusBtn) {
		panel.hidden = true;
		if (overlay) overlay.hidden = true;
		btn.setAttribute('aria-expanded', 'false');
		root.classList.remove('is-open');
		document.body.classList.remove('es-cat-open');
		setActive(null);
		if (focusBtn) btn.focus();
	}
	btn.addEventListener('click', function (e) {
		e.stopPropagation();
		if (panel.hidden) open(); else close(false);
	});
	if (overlay) overlay.addEventListener('click', function () { close(false); });
	document.addEventListener('click', function (e) { if (!panel.hidden && !root.contains(e.target)) close(false); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(true); });

	for (var i = 0; i < items.length; i++) {
		(function (li) {
			var link = li.querySelector('.es-catmenu__link');
			li.addEventListener('mouseenter', function () { if (wide.matches) setActive(li); });
			link.addEventListener('focus', function () { if (wide.matches) setActive(li); });
			link.addEventListener('click', function (e) {
				if (wide.matches) return; // máy tính: bấm mục cha thì đi tới trang của mục
				e.preventDefault();       // màn hình nhỏ: bấm để xổ / thu bảng con
				setActive(li.classList.contains('is-active') ? null : li);
			});
		})(items[i]);
	}
	// Mục không có bảng con (Tin tức): rê vào thì ẩn bảng con đang mở
	var plain = root.querySelectorAll('.es-catmenu__item:not(.has-sub)');
	for (var j = 0; j < plain.length; j++) {
		plain[j].addEventListener('mouseenter', function () { if (wide.matches) setActive(null); });
	}
	// Đổi cỡ màn hình khi đang mở: đóng cho gọn
	var rt, lastW = window.innerWidth; // chỉ tính đổi chiều ngang (điện thoại cuộn làm đổi chiều cao)
	window.addEventListener('resize', function () {
		clearTimeout(rt);
		rt = setTimeout(function () {
			if (window.innerWidth !== lastW) { lastW = window.innerWidth; if (!panel.hidden) close(false); }
		}, 200);
	});
})();
