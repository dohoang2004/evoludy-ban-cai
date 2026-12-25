/* Cảm giác tay của bản máy tính: đổi màn có màn cũ nhường chỗ (View Transitions), tên màn trôi lên thanh đầu khi cuộn, ẩn hiện thanh bên, phím tắt, hộp hỏi lại.
   Đổi màn chỉ dùng View Transitions khi có chuột và cửa sổ rộng: trên X5 Pro cách này khựng 42-100 ms (đo 24/12/2026), điện thoại vẫn lướt bằng ui.js. */
(function () {
  'use strict';
  const { h, nut } = EV, goc = document.documentElement, rong = matchMedia('(min-width:900px) and (pointer:fine)');
  // ---------- đổi màn
  let vt = null;
  /* lam: vẽ màn mới. Bấm dồn thì lượt trước tự bỏ, màn mới hiện ngay */
  const sang = (kieu, lam) => { goc.dataset.vt = kieu; const t = vt = document.startViewTransition(lam); t.ready.catch(() => {}); t.updateCallbackDone.catch(e => { if (e) console.error(e); }); t.finished.catch(() => {}).finally(() => { if (vt === t) { vt = null; delete goc.dataset.vt; } }); };
  const duoc = () => rong.matches && !!document.startViewTransition && !QD.giam() && !document.hidden && !document.querySelector('dialog[open],#lot-xac,#mo-app:not(.tan)');
  // ---------- thanh đầu: tên màn và nút lùi, hiện khi tên lớn đã cuộn khuất
  const ten = h('b', { 'aria-hidden': 'true' }), lui = h('a', { href: '#', hidden: true, tabindex: '-1' }), HINH = 'M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v11a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 17.500zM9.500 4v16', nutThanh = chu => nut(EV.hinh(HINH), () => anThanh(), 'nut-thanh', { 'aria-label': chu, title: chu + ' (Ctrl B)' }), thanh = h('div', { id: 'dau-man' }, nutThanh('Hiện thanh bên'), lui, ten); document.getElementById('nav').after(thanh);
  const xem = new IntersectionObserver(ds => { const d = ds[ds.length - 1]; thanh.classList.toggle('ten', !d.isIntersecting && d.boundingClientRect.top < 60); }, { rootMargin: '-46px 0px 0px 0px' });
  let cuon = false; addEventListener('scroll', () => { const c = scrollY > 6; if (c !== cuon) thanh.classList.toggle('cuon', cuon = c); }, { passive: true });
  const dau = main => { xem.disconnect(); const t = main.querySelector('h1'), l = main.querySelector('a.lui'); thanh.classList.remove('ten'); lui.hidden = !l; if (l) { lui.href = l.getAttribute('href'); lui.setAttribute('aria-label', 'Về ' + (l.textContent || 'trang trước')); } ten.textContent = t ? t.textContent : ''; if (t) xem.observe(t); };
  // ---------- thanh bên
  const gon = () => goc.toggleAttribute('data-gon', !!(EV.DL().cd || {}).gon), anThanh = () => { const d = EV.DL(); if (!d.cd) d.cd = {}; const lam = () => { d.cd.gon = d.cd.gon ? 0 : 1; gon(); }; if (duoc()) sang('thay', lam); else lam(); EV.luu(); }; gon();
  // ---------- phím tắt: Ctrl 1 tới 5 đổi mục, Ctrl phẩy mở Cài đặt, Ctrl B ẩn thanh bên
  addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || document.body.classList.contains('tap') || document.querySelector('dialog[open]')) return; const m = ['hom-nay', 'ban-do', 'luyen', 'so', 'nguoi-hoc'][e.key - 1]; if (m) { e.preventDefault(); EV.toi(m); } else if (e.key === ',') { e.preventDefault(); EV.toi('cai-dat'); } else if (e.key.toLowerCase() === 'b' && rong.matches) { e.preventDefault(); anThanh(); } });
  // ---------- hộp hỏi lại: tên việc trên nút, nút huỷ luôn có, Esc là huỷ. nguy: việc không lấy lại được
  EV.hoiLai = (tieu, noi, dongY, nguy) => new Promise(ok => {
    const truoc = document.activeElement; let kq = false; const huy = nut('Huỷ', () => d.close()), lam = nut(dongY, () => { kq = true; d.close(); }, nguy ? 'nguy' : 'chinh'), d = h('dialog.hoi-lai', { 'aria-labelledby': 'hl-t', onclick: e => { if (e.target === d) d.close(); }, onclose: () => { setTimeout(() => d.remove(), 350); if (truoc && truoc.isConnected) truoc.focus({ preventScroll: true }); ok(kq); } }, h('h2', { id: 'hl-t' }, tieu), noi ? h(noi.nodeType ? 'div.noi-hl' : 'p', null, noi) : null, h('div.hai-lua', null, huy, lam));
    d.addEventListener('keydown', e => e.stopPropagation()); document.body.append(d); d.showModal(); (nguy ? huy : lam).focus();
  });
  // ---------- vẽ nháp trong lúc màn chào còn che: máy phải dịch bộ vẽ cho kính mờ, mặt nạ, bóng ở lần đầu gặp, để tới lúc bấm mới dịch thì khựng 200 ms
  if (rong.matches) { const n = h('div', { 'aria-hidden': 'true', style: 'position:fixed;inset:0;z-index:-1;opacity:.012;pointer-events:none;overflow:hidden;contain:strict' }), a = h('div.dau-trang', null, h('div.dau-cd')), b = h('div.cua', { style: 'position:absolute;left:0;top:210px;width:420px;height:300px;border-radius:32px' }); a.firstChild.innerHTML = QD.cua([.62, .5, .3]); b.innerHTML = QD.cua([.4, .5, .3]); n.append(a, b, h('div', { style: 'position:absolute;left:430px;top:220px;width:300px;height:120px;border-radius:28px;background:var(--kinh);backdrop-filter:blur(24px) saturate(1.7);box-shadow:var(--bong-noi)' }), h('div', { style: 'position:absolute;left:430px;top:360px;width:300px;height:80px;backdrop-filter:blur(16px) saturate(1.5);-webkit-mask:linear-gradient(#000 52%,transparent);mask:linear-gradient(#000 52%,transparent);background:linear-gradient(var(--nen),transparent)' })); document.body.append(n); setTimeout(() => n.remove(), 1600); }
  window.MUOT = { sang, duoc, dau, nutThanh };
})();
