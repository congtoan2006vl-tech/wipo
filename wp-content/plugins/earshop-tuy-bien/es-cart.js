/* Wipo – nút "Thêm vào giỏ": thêm ngầm bằng AJAX, cập nhật số trên biểu tượng giỏ hàng và hiện thông báo.
 * Chặn bấm liên tục (khóa nút khi đang gửi), báo lỗi khi hết hàng / mất kết nối. */
(function () {
	if (!window.esCart || !window.fetch) return;
	var cfg = window.esCart, toastBox = null, hideTimer = null;

	/* link: {href, text}; bỏ trống = "Xem giỏ hàng" khi thành công; false = không có link. Dùng chung cho nút Yêu thích (window.esToast). */
	function toast(msg, ok, link) {
		if (!toastBox) {
			toastBox = document.createElement('div');
			toastBox.className = 'es-cart-toast';
			toastBox.setAttribute('role', 'status');
			toastBox.setAttribute('aria-live', 'polite');
			document.body.appendChild(toastBox);
		}
		toastBox.className = 'es-cart-toast is-show ' + (ok ? 'is-ok' : 'is-error');
		toastBox.innerHTML = '';
		var p = document.createElement('p');
		p.textContent = msg;
		toastBox.appendChild(p);
		if (link === undefined && ok) link = { href: cfg.cartUrl, text: cfg.txt.view };
		if (link) {
			var a = document.createElement('a');
			a.href = link.href;
			a.textContent = link.text;
			toastBox.appendChild(a);
		}
		var x = document.createElement('button');
		x.type = 'button';
		x.className = 'es-cart-toast__close';
		x.setAttribute('aria-label', cfg.txt.close);
		x.textContent = '×';
		x.addEventListener('click', function () { toastBox.classList.remove('is-show'); });
		toastBox.appendChild(x);
		clearTimeout(hideTimer);
		hideTimer = setTimeout(function () { toastBox.classList.remove('is-show'); }, 4000);
	}

	window.esToast = toast;

	function setCount(n) {
		var wraps = document.querySelectorAll('#masthead .product-cart');
		for (var i = 0; i < wraps.length; i++) {
			var c = wraps[i].querySelector('.cart-count');
			if (n > 0) {
				if (!c) { c = document.createElement('span'); c.className = 'cart-count'; wraps[i].appendChild(c); }
				c.textContent = n;
				c.classList.remove('es-bump'); void c.offsetWidth; c.classList.add('es-bump');
			} else if (c) {
				c.parentNode.removeChild(c);
			}
		}
	}

	function quantityFor(btn) {
		var form = btn.closest('form.cart');
		var input = form && form.querySelector('input.qty');
		if (!input) return 1;
		var q = parseInt(input.value, 10);
		return q > 0 ? q : 0;
	}

	document.addEventListener('click', function (e) {
		var btn = e.target.closest && e.target.closest('.es-add-cart');
		if (!btn) return;
		e.preventDefault();
		if (btn.disabled || btn.classList.contains('is-loading')) return; // chặn bấm liên tục
		var form = btn.closest('form.cart');
		var input = form && form.querySelector('input.qty');
		if (input && !input.checkValidity()) { input.reportValidity(); return; }

		btn.classList.add('is-loading');
		btn.setAttribute('aria-busy', 'true');
		var body = new URLSearchParams();
		body.append('product_id', btn.getAttribute('data-product_id'));
		body.append('quantity', quantityFor(btn));

		fetch(cfg.url, { method: 'POST', credentials: 'same-origin', body: body, headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' } })
			.then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
			.then(function (d) {
				if (typeof d.count !== 'undefined') setCount(d.count);
				toast(d.message || (d.ok ? '' : cfg.txt.error), !!d.ok);
				if (d.ok) {
					btn.classList.add('is-added');
					setTimeout(function () { btn.classList.remove('is-added'); }, 1500);
					document.body.dispatchEvent(new CustomEvent('wc_fragment_refresh'));
				}
			})
			.catch(function () { toast(cfg.txt.network, false); })
			.then(function () { btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy'); });
	});
})();
