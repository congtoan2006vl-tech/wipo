/* Wipo – Yêu thích (tim). Lưu danh sách mã sản phẩm trên trình duyệt (localStorage "wipo_wishlist"),
 * đồng bộ các nút tim + số ở đầu trang, và dựng trang "Yêu thích" bằng /?wc-ajax=es_wishlist. */
(function () {
	if (!window.esWish) return;
	var cfg = window.esWish, KEY = 'wipo_wishlist', memory = [];

	function read() {
		try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.map(String) : []; }
		catch (e) { return memory.slice(); }
	}
	function write(ids) {
		memory = ids.slice();
		try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (e) {}
	}
	function toast(msg, withLink) {
		if (window.esToast) window.esToast(msg, true, withLink && cfg.pageUrl ? { href: cfg.pageUrl, text: cfg.txt.view } : false);
	}

	function sync() {
		var ids = read(), btns = document.querySelectorAll('.es-wish');
		for (var i = 0; i < btns.length; i++) {
			var b = btns[i], on = ids.indexOf(b.getAttribute('data-product_id')) > -1, label = b.getAttribute(on ? 'data-label-remove' : 'data-label-add');
			b.classList.toggle('is-on', on);
			b.setAttribute('aria-pressed', on ? 'true' : 'false');
			b.setAttribute('aria-label', label);
			b.setAttribute('title', label);
		}
		var counts = document.querySelectorAll('.es-wish-count');
		for (var j = 0; j < counts.length; j++) {
			counts[j].textContent = ids.length;
			counts[j].hidden = ids.length === 0;
		}
		var summary = document.querySelector('.es-wishlist-summary span');
		if (summary) summary.textContent = cfg.txt.count.replace('%d', ids.length);
	}

	document.addEventListener('click', function (e) {
		var b = e.target.closest && e.target.closest('.es-wish');
		if (!b) return;
		e.preventDefault();
		e.stopPropagation();
		var id = b.getAttribute('data-product_id'), ids = read(), k = ids.indexOf(id);
		if (k > -1) { ids.splice(k, 1); } else { ids.unshift(id); }
		write(ids);
		sync();
		if (k === -1) { b.classList.remove('es-pop'); void b.offsetWidth; b.classList.add('es-pop'); }
		toast(k > -1 ? cfg.txt.removed : cfg.txt.added, k === -1);
		// Đang ở trang Yêu thích: bỏ tim thì thẻ biến mất
		var box = document.querySelector('[data-es-wishlist]');
		if (box && k > -1) {
			var li = b.closest('li.product');
			if (li && box.contains(li)) {
				li.classList.add('is-leaving');
				setTimeout(function () { li.parentNode && li.parentNode.removeChild(li); if (!read().length) empty(box); }, 250);
			}
		}
	});
	window.addEventListener('storage', function (e) { if (e.key === KEY) sync(); });

	/* ----- Trang Yêu thích ----- */
	function empty(box) {
		box.innerHTML = '';
		var d = document.createElement('div'); d.className = 'es-wishlist-empty';
		d.innerHTML = '<span class="es-wishlist-empty__icon" aria-hidden="true">♡</span>';
		var h = document.createElement('h2'); h.textContent = cfg.txt.emptyTitle;
		var p = document.createElement('p'); p.textContent = cfg.txt.emptyText;
		var a = document.createElement('a'); a.className = 'es-btn-solid'; a.href = cfg.shopUrl; a.textContent = cfg.txt.browse;
		d.appendChild(h); d.appendChild(p); d.appendChild(a); box.appendChild(d);
	}
	function load(box) {
		var ids = read();
		if (!ids.length) { empty(box); return; }
		var body = new URLSearchParams(); body.append('ids', ids.join(','));
		fetch(cfg.url, { method: 'POST', credentials: 'same-origin', body: body })
			.then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
			.then(function (d) {
				var ok = (d.ids || []).map(String);
				write(ids.filter(function (x) { return ok.indexOf(x) > -1; })); // bỏ sản phẩm đã ngừng bán
				if (!ok.length) { empty(box); sync(); return; }
				box.innerHTML = '';
				var bar = document.createElement('div'); bar.className = 'es-wishlist-summary';
				var s = document.createElement('span'); bar.appendChild(s);
				var c = document.createElement('button'); c.type = 'button'; c.className = 'es-wishlist-clear'; c.textContent = cfg.txt.clear;
				c.addEventListener('click', function () { write([]); sync(); empty(box); });
				bar.appendChild(c); box.appendChild(bar);
				var wrap = document.createElement('div'); wrap.innerHTML = d.html; box.appendChild(wrap);
				sync();
			})
			.catch(function () { box.innerHTML = '<p class="es-wishlist-msg">' + cfg.txt.error + '</p>'; });
	}
	var box = document.querySelector('[data-es-wishlist]');
	if (box) load(box);
	sync();
})();
