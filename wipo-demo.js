/* Wipo – chế độ demo cho bản tĩnh GitHub Pages.
 * GitHub không chạy PHP nên phần việc của máy chủ được làm ngay trên trình duyệt người xem:
 * giỏ hàng, thanh toán khi nhận hàng, trang Yêu thích, tìm kiếm, sắp xếp, form Liên hệ.
 * Dữ liệu sản phẩm: wipo-demo-data.json. Giỏ và đơn hàng lưu trong localStorage của từng người xem. */
(function () {
	'use strict';
	var BASE = '/wipo';
	var path = location.pathname;
	var EN = path.indexOf(BASE + '/en/') === 0 || path === BASE + '/en';
	var L = EN ? 'en' : 'vi';
	var HOME = BASE + (EN ? '/en/' : '/');
	var TXT = {
		vi: {
			added: 'Đã thêm %s vào giỏ hàng.', notFound: 'Sản phẩm không tồn tại hoặc đã ngừng bán.',
			cartTitle: 'Giỏ hàng', empty: 'Chưa có sản phẩm nào trong giỏ hàng.', backShop: 'Quay trở lại cửa hàng',
			product: 'Sản phẩm', price: 'Giá', qty: 'Số lượng', subtotal: 'Tạm tính', remove: 'Xóa',
			totals: 'Cộng giỏ hàng', shipping: 'Giao hàng', free: 'Miễn phí vận chuyển', total: 'Tổng',
			toCheckout: 'Tiến hành thanh toán', checkout: 'Thanh toán', billing: 'Thông tin nhận hàng',
			fName: 'Họ và tên', fPhone: 'Số điện thoại', fEmail: 'Email', fAddr: 'Địa chỉ nhận hàng', fNote: 'Ghi chú đơn hàng',
			optional: 'không bắt buộc', yourOrder: 'Đơn hàng của bạn', cod: 'Thanh toán khi nhận hàng',
			codDesc: 'Trả tiền mặt khi nhận hàng.', placeOrder: 'Đặt hàng', required: 'Vui lòng nhập %s.',
			badPhone: 'Số điện thoại chưa đúng.', badEmail: 'Email chưa đúng.',
			thanks: 'Cảm ơn bạn. Đơn hàng của bạn đã được nhận.', orderNo: 'Mã đơn hàng', date: 'Ngày',
			payMethod: 'Phương thức thanh toán', receiver: 'Người nhận', orderDetail: 'Chi tiết đơn hàng',
			demoNote: 'Đây là bản demo trên GitHub: đơn hàng chỉ lưu trên trình duyệt của bạn, không có giao hàng thật.',
			myOrders: 'Đơn hàng đã đặt thử', status: 'Đang xử lý', noLogin: 'Bản demo trên GitHub chưa hỗ trợ đăng nhập và đăng ký.',
			searchFor: 'Kết quả tìm kiếm cho “%s”', found: 'Tìm thấy %d sản phẩm', noResult: 'Không tìm thấy sản phẩm nào phù hợp.',
			posts: 'Bài viết liên quan', cf7ok: 'Cảm ơn bạn đã gửi tin nhắn. Wipo sẽ phản hồi sớm. Bản demo trên GitHub không gửi email thật.',
			cf7bad: 'Có trường chưa hợp lệ. Vui lòng kiểm tra và thử lại.', cf7req: 'Vui lòng điền vào trường này.',
			viewCart: 'Xem giỏ hàng', continueShop: 'Tiếp tục mua sắm'
		},
		en: {
			added: '%s has been added to your cart.', notFound: 'This product does not exist or is no longer sold.',
			cartTitle: 'Cart', empty: 'Your cart is currently empty.', backShop: 'Return to shop',
			product: 'Product', price: 'Price', qty: 'Quantity', subtotal: 'Subtotal', remove: 'Remove',
			totals: 'Cart totals', shipping: 'Shipping', free: 'Free shipping', total: 'Total',
			toCheckout: 'Proceed to checkout', checkout: 'Checkout', billing: 'Delivery details',
			fName: 'Full name', fPhone: 'Phone', fEmail: 'Email', fAddr: 'Delivery address', fNote: 'Order notes',
			optional: 'optional', yourOrder: 'Your order', cod: 'Cash on delivery',
			codDesc: 'Pay with cash upon delivery.', placeOrder: 'Place order', required: 'Please enter %s.',
			badPhone: 'The phone number is not valid.', badEmail: 'The email is not valid.',
			thanks: 'Thank you. Your order has been received.', orderNo: 'Order number', date: 'Date',
			payMethod: 'Payment method', receiver: 'Recipient', orderDetail: 'Order details',
			demoNote: 'This is the GitHub demo: orders are stored only in your browser and nothing is shipped.',
			myOrders: 'Demo orders', status: 'Processing', noLogin: 'Log in and sign up are not available in the GitHub demo.',
			searchFor: 'Search results for “%s”', found: '%d products found', noResult: 'No products were found matching your search.',
			posts: 'Related articles', cf7ok: 'Thank you for your message. Wipo will reply soon. The GitHub demo does not send real emails.',
			cf7bad: 'One or more fields have an error. Please check and try again.', cf7req: 'Please fill out this field.',
			viewCart: 'View cart', continueShop: 'Continue shopping'
		}
	}[L];

	/* ---------- Dữ liệu ---------- */
	var nativeFetch = window.fetch ? window.fetch.bind(window) : null;
	var dataP = nativeFetch ? nativeFetch(BASE + '/wipo-demo-data.json').then(function (r) { return r.json(); }) : Promise.reject();

	function store(key, val) {
		try {
			if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
			localStorage.setItem(key, JSON.stringify(val));
		} catch (e) { return null; }
	}
	function cart() { var c = store('wipo_demo_cart'); return c && typeof c === 'object' ? c : {}; }
	function saveCart(c) { store('wipo_demo_cart', c); }
	function count() { var c = cart(), n = 0; for (var k in c) n += c[k]; return n; }
	function orders() { var o = store('wipo_demo_orders'); return Array.isArray(o) ? o : []; }
	function money(n) { return Math.round(n).toLocaleString('vi-VN') + ' ₫'; }
	function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function fmt(s, v) { return s.replace(/%s|%d/, v); }
	function json(o) { return new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
	function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase(); }

	function setCount() {
		var n = count(), wraps = document.querySelectorAll('#masthead .product-cart');
		for (var i = 0; i < wraps.length; i++) {
			var c = wraps[i].querySelector('.cart-count');
			if (n > 0) {
				if (!c) { c = document.createElement('span'); c.className = 'cart-count'; wraps[i].appendChild(c); }
				c.textContent = n;
			} else if (c) { c.parentNode.removeChild(c); }
		}
	}
	function addToCart(id, qty) {
		var c = cart();
		c[id] = (c[id] || 0) + Math.max(1, qty || 1);
		saveCart(c);
		setCount();
	}
	function toast(msg, ok, link) {
		if (window.esToast) { window.esToast(msg, ok, link); return; }
		var t = document.createElement('div');
		t.className = 'wipo-demo-toast';
		t.textContent = msg;
		document.body.appendChild(t);
		setTimeout(function () { t.remove(); }, 3500);
	}

	/* ---------- Thay phần việc của máy chủ ---------- */
	if (nativeFetch) {
		window.fetch = function (input, init) {
			var url = typeof input === 'string' ? input : (input && input.url) || '';
			if (/wc-ajax=es_add_to_cart/.test(url)) {
				return dataP.then(function (d) {
					var b = new URLSearchParams((init && init.body) || ''), id = b.get('product_id'), q = parseInt(b.get('quantity'), 10) || 1;
					var p = d.products[id];
					if (!p) return json({ ok: false, message: TXT.notFound, count: count() });
					addToCart(id, q);
					return json({ ok: true, message: fmt(TXT.added, p.name[L]), count: count() });
				});
			}
			if (/wc-ajax=es_wishlist/.test(url)) {
				return dataP.then(function (d) {
					var b = new URLSearchParams((init && init.body) || ''), ids = (b.get('ids') || '').split(','), ok = [], html = '';
					ids.forEach(function (id) { if (d.products[id]) { ok.push(Number(id)); html += d.products[id].card[L]; } });
					return json({ ids: ok, html: '<div class="woocommerce"><ul class="products columns-4">' + html + '</ul></div>' });
				});
			}
			if (/contact-form-7\/v1\/contact-forms\/\d+\/feedback\/schema/.test(url)) {
				return dataP.then(function (d) { return json(d.cf7schema || {}); });
			}
			if (/contact-form-7\/v1\/contact-forms\/\d+\/refill/.test(url)) {
				return Promise.resolve(json({}));
			}
			if (/contact-form-7\/v1\/contact-forms\/\d+\/feedback/.test(url)) {
				return Promise.resolve(cf7Reply(init && init.body));
			}
			return nativeFetch(input, init);
		};
	}
	// Giỏ hàng WooCommerce hỏi máy chủ mỗi lần tải trang: trả về tệp rỗng thay vì lỗi 405
	var xOpen = XMLHttpRequest.prototype.open;
	XMLHttpRequest.prototype.open = function (method, url) {
		if (/wc-ajax=/.test(String(url))) { arguments[0] = 'GET'; arguments[1] = BASE + '/wipo-demo-fragments.json'; }
		return xOpen.apply(this, arguments);
	};

	function cf7Reply(body) {
		var unit = body && body.get ? body.get('_wpcf7_unit_tag') : '';
		var form = document.querySelector('#' + unit + ' form') || document.querySelector('.wpcf7-form');
		var bad = [];
		if (form) {
			var req = form.querySelectorAll('[aria-required="true"], .wpcf7-validates-as-required');
			for (var i = 0; i < req.length; i++) {
				var f = req[i];
				if (!String(f.value || '').trim()) bad.push({ field: f.name, message: TXT.cf7req, idref: f.id || null, error_id: unit + '-ve-' + f.name });
				else if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value)) bad.push({ field: f.name, message: TXT.badEmail, idref: f.id || null, error_id: unit + '-ve-' + f.name });
			}
		}
		if (bad.length) return json({ status: 'validation_failed', message: TXT.cf7bad, invalid_fields: bad, into: '#' + unit, posted_data_hash: '' });
		return json({ status: 'mail_sent', message: TXT.cf7ok, invalid_fields: [], into: '#' + unit, posted_data_hash: String(Date.now()) });
	}

	/* ---------- Các trang ---------- */
	function main() { return document.querySelector('.entry-content') || document.querySelector('#main'); }
	function lines(d) {
		var c = cart(), list = [], sum = 0;
		for (var id in c) {
			var p = d.products[id];
			if (!p) continue;
			list.push({ id: id, p: p, qty: c[id], line: p.price * c[id] });
			sum += p.price * c[id];
		}
		return { list: list, sum: sum };
	}
	function emptyHtml() {
		return '<div class="woocommerce"><p class="cart-empty woocommerce-info">' + TXT.empty + '</p><p class="return-to-shop"><a class="button wc-backward" href="' + HOME + (EN ? '' : '') + 'san-pham/">' + TXT.backShop + '</a></p></div>';
	}

	function renderCart(d) {
		var box = main(), r = lines(d);
		if (!box) return;
		if (!r.list.length) { box.innerHTML = emptyHtml(); return; }
		var rows = r.list.map(function (x) {
			return '<tr data-id="' + x.id + '">' +
				'<td class="wd-img"><a href="' + x.p.url[L] + '"><img src="' + x.p.img + '" alt=""></a></td>' +
				'<td class="wd-name"><a href="' + x.p.url[L] + '">' + esc(x.p.name[L]) + '</a><div class="wd-unit">' + money(x.p.price) + '</div></td>' +
				'<td class="wd-qty"><div class="wd-step"><button type="button" data-step="-1" aria-label="-">−</button>' +
				'<input type="number" min="1" value="' + x.qty + '" aria-label="' + TXT.qty + '"><button type="button" data-step="1" aria-label="+">+</button></div></td>' +
				'<td class="wd-line">' + money(x.line) + '</td>' +
				'<td class="wd-rm"><button type="button" class="wd-remove" aria-label="' + TXT.remove + '">×</button></td></tr>';
		}).join('');
		box.innerHTML = '<div class="woocommerce wipo-demo">' +
			'<div class="wd-grid"><div class="wd-card"><table class="wd-table"><thead><tr><th colspan="2">' + TXT.product + '</th><th>' + TXT.qty + '</th><th>' + TXT.subtotal + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
			'<div class="wd-card wd-totals"><h2>' + TXT.totals + '</h2>' +
			'<p><span>' + TXT.subtotal + '</span><b>' + money(r.sum) + '</b></p>' +
			'<p><span>' + TXT.shipping + '</span><b class="wd-free">' + TXT.free + '</b></p>' +
			'<p class="wd-total"><span>' + TXT.total + '</span><b>' + money(r.sum) + '</b></p>' +
			'<a class="wd-btn" href="' + HOME + 'thanh-toan/">' + TXT.toCheckout + '</a>' +
			'<a class="wd-link" href="' + HOME + 'san-pham/">' + TXT.continueShop + '</a></div></div></div>';
		box.querySelectorAll('tr[data-id]').forEach(function (tr) {
			var id = tr.getAttribute('data-id'), input = tr.querySelector('input');
			function set(q) { var c = cart(); if (q < 1) delete c[id]; else c[id] = q; saveCart(c); setCount(); renderCart(d); }
			tr.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { set((parseInt(input.value, 10) || 1) + Number(b.getAttribute('data-step'))); }); });
			input.addEventListener('change', function () { set(parseInt(input.value, 10) || 1); });
			tr.querySelector('.wd-remove').addEventListener('click', function () { set(0); });
		});
	}

	function orderSummary(list, sum) {
		return '<table class="wd-table wd-review"><tbody>' + list.map(function (x) {
			return '<tr><td>' + esc(x.name || x.p.name[L]) + ' <strong>× ' + x.qty + '</strong></td><td class="wd-line">' + money(x.line) + '</td></tr>';
		}).join('') + '</tbody><tfoot><tr><th>' + TXT.subtotal + '</th><td>' + money(sum) + '</td></tr>' +
			'<tr><th>' + TXT.shipping + '</th><td class="wd-free">' + TXT.free + '</td></tr>' +
			'<tr class="wd-total"><th>' + TXT.total + '</th><td>' + money(sum) + '</td></tr></tfoot></table>';
	}

	function renderCheckout(d) {
		var box = main(), r = lines(d);
		if (!box) return;
		// Bản tĩnh của trang Thanh toán mang tiêu đề "Giỏ hàng" (WooCommerce chuyển hướng khi giỏ trống lúc xuất)
		var h1 = document.querySelector('h1');
		if (h1) h1.textContent = TXT.checkout;
		document.title = TXT.checkout + ' - Wipo';
		var no = new URLSearchParams(location.search).get('order');
		if (no) { renderThanks(no); return; }
		if (!r.list.length) { box.innerHTML = emptyHtml(); return; }
		function field(name, label, type, req) {
			var tag = type === 'textarea' ? '<textarea name="' + name + '" rows="3"></textarea>' : '<input type="' + type + '" name="' + name + '"' + (req ? ' required' : '') + '>';
			return '<p class="wd-field"><label>' + label + (req ? ' <abbr>*</abbr>' : ' <small>(' + TXT.optional + ')</small>') + '</label>' + tag + '<span class="wd-err"></span></p>';
		}
		box.innerHTML = '<div class="woocommerce wipo-demo"><form class="wd-grid wd-checkout" novalidate>' +
			'<div class="wd-card"><h2>' + TXT.billing + '</h2>' + field('name', TXT.fName, 'text', true) + field('phone', TXT.fPhone, 'tel', true) +
			field('email', TXT.fEmail, 'email', false) + field('address', TXT.fAddr, 'text', true) + field('note', TXT.fNote, 'textarea', false) + '</div>' +
			'<div class="wd-card wd-totals"><h2>' + TXT.yourOrder + '</h2>' + orderSummary(r.list, r.sum) +
			'<label class="wd-pay"><input type="radio" checked> <b>' + TXT.cod + '</b><span>' + TXT.codDesc + '</span></label>' +
			'<button type="submit" class="wd-btn">' + TXT.placeOrder + '</button><p class="wd-note">' + TXT.demoNote + '</p></div></form></div>';
		var form = box.querySelector('form');
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var ok = true, v = {};
			['name', 'phone', 'email', 'address', 'note'].forEach(function (n) {
				var el = form.elements[n], err = el.parentNode.querySelector('.wd-err'), val = el.value.trim(), msg = '';
				v[n] = val;
				if (el.required && !val) msg = fmt(TXT.required, el.parentNode.querySelector('label').firstChild.textContent.trim().toLowerCase());
				else if (n === 'phone' && !/^(\+?84|0)\d{9,10}$/.test(val.replace(/[\s.]/g, ''))) msg = TXT.badPhone;
				else if (n === 'email' && val && !/^\S+@\S+\.\S+$/.test(val)) msg = TXT.badEmail;
				err.textContent = msg;
				el.classList.toggle('is-bad', !!msg);
				if (msg && ok) { ok = false; el.focus(); }
			});
			if (!ok) return;
			var order = {
				no: 'WP' + String(Date.now()).slice(-6), date: new Date().toISOString(), customer: v, total: r.sum,
				items: r.list.map(function (x) { return { id: x.id, name: x.p.name[L], qty: x.qty, line: x.line }; })
			};
			var all = orders(); all.unshift(order); store('wipo_demo_orders', all.slice(0, 20));
			saveCart({}); setCount();
			history.replaceState(null, '', location.pathname + '?order=' + order.no);
			renderThanks(order.no);
			window.scrollTo(0, 0);
		});
	}

	function renderThanks(no) {
		var box = main(), o = orders().filter(function (x) { return x.no === no; })[0];
		if (!box) return;
		if (!o) { box.innerHTML = emptyHtml(); return; }
		var dt = new Date(o.date).toLocaleDateString(EN ? 'en-GB' : 'vi-VN');
		box.innerHTML = '<div class="woocommerce wipo-demo"><div class="wd-card wd-thanks"><div class="wd-check">✓</div><h2>' + TXT.thanks + '</h2>' +
			'<ul class="wd-meta"><li>' + TXT.orderNo + '<b>#' + o.no + '</b></li><li>' + TXT.date + '<b>' + dt + '</b></li>' +
			'<li>' + TXT.total + '<b>' + money(o.total) + '</b></li><li>' + TXT.payMethod + '<b>' + TXT.cod + '</b></li></ul>' +
			'<h3>' + TXT.orderDetail + '</h3>' + orderSummary(o.items, o.total) +
			'<p class="wd-recv"><b>' + TXT.receiver + ':</b> ' + esc(o.customer.name) + ' · ' + esc(o.customer.phone) + '<br>' + esc(o.customer.address) + '</p>' +
			'<p class="wd-note">' + TXT.demoNote + '</p><a class="wd-btn" href="' + HOME + 'san-pham/">' + TXT.continueShop + '</a></div></div>';
	}

	function renderAccountOrders() {
		var list = orders(), box = document.querySelector('.entry-content .woocommerce');
		if (!box || !list.length) return;
		var el = document.createElement('div');
		el.className = 'wipo-demo wd-card wd-orders';
		el.innerHTML = '<h2>' + TXT.myOrders + '</h2><table class="wd-table"><thead><tr><th>' + TXT.orderNo + '</th><th>' + TXT.date + '</th><th>' + TXT.total + '</th><th></th></tr></thead><tbody>' +
			list.map(function (o) {
				return '<tr><td><a href="' + HOME + 'thanh-toan/?order=' + o.no + '">#' + o.no + '</a></td><td>' + new Date(o.date).toLocaleDateString(EN ? 'en-GB' : 'vi-VN') + '</td><td>' + money(o.total) + '</td><td>' + TXT.status + '</td></tr>';
			}).join('') + '</tbody></table>';
		box.parentNode.insertBefore(el, box);
	}

	function renderSearch(d, q) {
		var box = document.querySelector('#main');
		if (!box) return;
		var words = norm(q).split(/\s+/).filter(Boolean);
		var hit = function (s) { s = norm(s); return words.every(function (w) { return s.indexOf(w) > -1; }); };
		var all = Object.keys(d.products).map(function (id) { return d.products[id]; });
		var text = function (p) { return p.name.vi + ' ' + p.name.en + ' ' + p.cats.join(' '); };
		var prods = all.filter(function (p) { return hit(text(p)); });
		if (!prods.length) {   // không khớp đủ mọi từ: lấy sản phẩm khớp nhiều từ nhất (bỏ từ quá ngắn)
			var key = words.filter(function (w) { return w.length > 2; });
			var score = function (p) { var s = norm(text(p)); return key.filter(function (w) { return s.indexOf(w) > -1; }).length; };
			var best = Math.max.apply(null, all.map(score).concat(0));
			if (best > 0) prods = all.filter(function (p) { return score(p) === best; });
		}
		prods.sort(function (a, b) { return b.sales - a.sales; });
		var posts = (d.posts || []).filter(function (p) { return hit(p.title); }).slice(0, 6);
		box.className = 'site-main wipo-demo wd-search';
		box.innerHTML = '<div class="wd-search-head"><h1>' + fmt(TXT.searchFor, esc(q)) + '</h1><p>' + fmt(TXT.found, prods.length) + '</p></div>' +
			(prods.length ? '<div class="woocommerce"><ul class="products columns-4">' + prods.map(function (p) { return p.card[L]; }).join('') + '</ul></div>'
				: '<p class="woocommerce-info">' + TXT.noResult + '</p>') +
			(posts.length ? '<div class="wd-card wd-posts"><h2>' + TXT.posts + '</h2><ul>' + posts.map(function (p) { return '<li><a href="' + p.url[L] + '">' + esc(p.title) + '</a></li>'; }).join('') + '</ul></div>' : '');
		document.title = q + ' – Wipo';
	}

	function applySort(d, by) {
		var list = document.querySelector('.earshop-sort + ul.products') || document.querySelector('#main ul.products:last-of-type');
		if (!list) return;
		var m = path.match(/\/danh-muc\/(?:[^/]+\/)*?([^/]+)\/(?:page\/\d+\/)?$/), slug = m ? m[1] : null;
		var prods = Object.keys(d.products).map(function (id) { return d.products[id]; })
			.filter(function (p) { return !slug || p.cats.indexOf(slug) > -1; });
		var off = function (p) { return p.regular > p.price ? (p.regular - p.price) / p.regular : 0; };
		var cmp = {
			popularity: function (a, b) { return b.sales - a.sales; },
			khuyenmai: function (a, b) { return off(b) - off(a); },
			price: function (a, b) { return a.price - b.price; },
			'price-desc': function (a, b) { return b.price - a.price; }
		}[by];
		if (!cmp || !prods.length) return;
		list.innerHTML = prods.sort(cmp).map(function (p) { return p.card[L]; }).join('');
		var pg = document.querySelector('.woocommerce-pagination');
		if (pg) pg.style.display = 'none';
		document.querySelectorAll('.earshop-sort-list a').forEach(function (a) {
			a.classList.toggle('is-active', a.getAttribute('href').indexOf('orderby=' + by) > -1 && a.getAttribute('href').indexOf('orderby=' + by + '-') === -1);
		});
	}

	/* ---------- Form trên trang ---------- */
	document.addEventListener('submit', function (e) {
		var f = e.target;
		if (f.matches('form.cart')) {           // nút "Mua ngay": thêm vào giỏ rồi sang thanh toán
			e.preventDefault();
			var btn = f.querySelector('[name="add-to-cart"]') || f.querySelector('.es-add-cart');
			var id = btn && (btn.value || btn.getAttribute('data-product_id'));
			var q = f.querySelector('input.qty');
			if (id) { addToCart(id, q ? parseInt(q.value, 10) || 1 : 1); location.href = HOME + 'thanh-toan/'; }
			return;
		}
		if (f.matches('.woocommerce-form-login, .woocommerce-form-register, .woocommerce-ResetPassword')) {
			e.preventDefault();
			toast(TXT.noLogin, false, false);
			return;
		}
		var s = f.querySelector('input[name="s"]');
		if (s && (f.method || '').toLowerCase() === 'get') {   // tìm kiếm: ở lại đúng ngôn ngữ
			e.preventDefault();
			var v = s.value.trim();
			if (v) location.href = HOME + '?s=' + encodeURIComponent(v);
		}
	}, true);

	/* ---------- Khởi động ---------- */
	function boot() {
		setCount();
		var style = document.createElement('style');
		style.textContent = CSS;
		document.head.appendChild(style);
		var params = new URLSearchParams(location.search);
		dataP.then(function (d) {
			var p = path.replace(/^\/wipo(\/en)?/, '');
			if (p === '/gio-hang/') renderCart(d);
			else if (p === '/thanh-toan/') renderCheckout(d);
			else if (p === '/tai-khoan/') renderAccountOrders();
			if (params.get('s')) renderSearch(d, params.get('s'));
			else if (params.get('orderby')) applySort(d, params.get('orderby'));
		}).catch(function () {});
	}
	var CSS = [
		'.woocommerce.wipo-demo{display:block!important;width:100%;grid-template-columns:none!important}',
		'.wd-img img{min-width:72px}',
		'.wipo-demo{--wd-o:#C55523;--wd-od:#A8441A;--wd-line:#E6E6E6;--wd-muted:#707070;color:#1B1B1B}',
		'.wd-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:24px;align-items:start;margin:8px 0 40px}',
		'@media(max-width:900px){.wd-grid{grid-template-columns:1fr}}',
		'.wd-card{background:#fff;border:1px solid var(--wd-line);border-radius:16px;padding:20px 22px}',
		'.wd-card h2{font-size:20px;margin:0 0 14px}',
		'.wd-table{width:100%;border-collapse:collapse;margin:0;border:0}',
		'.wd-table th,.wd-table td{padding:12px 8px;border:0;border-bottom:1px solid var(--wd-line);text-align:left;vertical-align:middle;background:none}',
		'.wd-table thead th{font-size:13px;color:var(--wd-muted);text-transform:uppercase;letter-spacing:.03em}',
		'.wd-img{width:84px}.wd-img img{width:72px;height:72px;object-fit:contain;border-radius:10px;border:1px solid var(--wd-line);background:#fff}',
		'.wd-name a{color:inherit;font-weight:600;text-decoration:none}.wd-unit{color:var(--wd-muted);font-size:14px;margin-top:4px}',
		'.wd-line{font-weight:700;color:var(--wd-o);white-space:nowrap;text-align:right}',
		'.wd-step{display:inline-flex;border:1px solid var(--wd-line);border-radius:999px;overflow:hidden}',
		'.wd-step button{width:34px;height:34px;border:0;background:#f6f6f6;font-size:18px;cursor:pointer;padding:0;color:#1B1B1B}',
		'.wd-step input{width:44px;height:34px;border:0;text-align:center;font-weight:600;-moz-appearance:textfield;padding:0}',
		'.wd-step input::-webkit-inner-spin-button{-webkit-appearance:none}',
		'.wd-remove{border:0;background:none;font-size:22px;color:var(--wd-muted);cursor:pointer;padding:4px 8px}.wd-remove:hover{color:#c0392b}',
		'.wd-totals p{display:flex;justify-content:space-between;margin:0;padding:10px 0;border-bottom:1px solid var(--wd-line)}',
		'.wd-free{color:#1a8a4a;font-weight:600}.wd-total b,.wd-total td{font-size:20px;color:var(--wd-o);font-weight:800}',
		'.wd-btn{display:block;width:100%;margin-top:18px;padding:14px;border:0;border-radius:999px;background:var(--wd-o);color:#fff!important;text-align:center;font-weight:700;font-size:16px;cursor:pointer;text-decoration:none}',
		'.wd-btn:hover{background:var(--wd-od)}.wd-link{display:block;text-align:center;margin-top:12px;color:var(--wd-muted)}',
		'.wd-field{margin:0 0 14px}.wd-field label{display:block;font-weight:600;margin-bottom:6px}.wd-field abbr{color:#c0392b;text-decoration:none}',
		'.wd-field small{color:var(--wd-muted);font-weight:400}',
		'.wd-field input,.wd-field textarea{width:100%;padding:11px 14px;border:1px solid var(--wd-line);border-radius:10px;font:inherit;background:#fff}',
		'.wd-field input:focus,.wd-field textarea:focus{outline:2px solid var(--wd-o);outline-offset:0;border-color:transparent}',
		'.wd-field .is-bad{border-color:#c0392b}.wd-err{display:block;color:#c0392b;font-size:13px;margin-top:4px}',
		'.wd-review td,.wd-review th{padding:10px 0}.wd-review tfoot th{font-weight:600}.wd-review tfoot td{text-align:right}',
		'.wd-pay{display:block;margin-top:16px;padding:14px;border:1px solid var(--wd-o);border-radius:12px;background:#fff7f2}',
		'.wd-pay span{display:block;color:var(--wd-muted);font-size:14px;margin:4px 0 0 22px}',
		'.wd-note{color:var(--wd-muted);font-size:13px;margin:12px 0 0}',
		'.wd-thanks{max-width:720px;margin:8px auto 40px;text-align:center}.wd-thanks .wd-table{text-align:left}',
		'.wd-check{width:56px;height:56px;margin:0 auto 12px;border-radius:50%;background:#1a8a4a;color:#fff;font-size:30px;line-height:56px}',
		'.wd-meta{list-style:none;margin:16px 0 20px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}',
		'.wd-meta li{background:#fafafa;border:1px dashed var(--wd-line);border-radius:10px;padding:10px;font-size:13px;color:var(--wd-muted)}',
		'.wd-meta b{display:block;color:#1B1B1B;font-size:15px;margin-top:4px}.wd-thanks h3{text-align:left;font-size:17px;margin:8px 0}',
		'.wd-recv{text-align:left;margin-top:14px}',
		'.wd-orders{margin:0 0 24px}',
		'.wd-search{padding:24px 16px 40px;max-width:1240px;margin:0 auto}.wd-search-head h1{font-size:26px;margin:0 0 4px}.wd-search-head p{color:#707070;margin:0 0 20px}',
		'.wd-posts{margin-top:28px}.wd-posts ul{margin:0;padding-left:18px}.wd-posts li{margin:6px 0}',
		'.wd-card{min-width:0}',
		'@media(max-width:600px){.wd-card{padding:16px}.wd-table thead{display:none}' +
		'.wd-table tr[data-id]{display:grid;grid-template-columns:72px 1fr auto;grid-template-areas:"img name rm" "img qty line";gap:8px 12px;padding:14px 0;border-bottom:1px solid var(--wd-line)}' +
		'.wd-table tr[data-id] td{border:0;padding:0}.wd-img{grid-area:img;width:auto}.wd-name{grid-area:name}.wd-qty{grid-area:qty}.wd-line{grid-area:line;align-self:center}.wd-rm{grid-area:rm}' +
		'.wd-name a{font-size:15px}.wd-meta{grid-template-columns:1fr 1fr}}',
		'.wipo-demo-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1B1B1B;color:#fff;padding:12px 18px;border-radius:12px;z-index:99999;max-width:90vw}'
	].join('\n');
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
