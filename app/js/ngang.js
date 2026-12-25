/* Hai kiểu dùng dành cho điện thoại nằm ngang.
   Khung từ: đặt máy trên bàn, từ cần ôn tự chạy. Hai người: máy ở giữa, mỗi người một nửa màn quay về phía mình. Không chấm điểm, không ghi vào chẩn đoán. */
(function () {
  'use strict';
  const { h, nut, link, ve, bao, toi, hs, PHAN, MAN } = window.EV, L = window.LOI, X = () => nut(EV.hinh('sai'), () => toi('luyen'), 'dong', { 'aria-label': 'Thoát' });
  const ngang = b => { if (window.MAY) MAY.huong(b ? 'ngang' : ''); }; addEventListener('hashchange', () => { if (!/^#(khung|doi)/.test(location.hash)) ngang(0); });
  /* từ tới hạn trước, rồi từ của các phần đã học, chưa học gì thì lấy phần đầu */
  function tuCanOn() {
    const x = hs(), nay = new Date(), hoc = PHAN().filter(p => x.da_hoc[p.ma]), ds = (hoc.length ? hoc : PHAN().slice(0, 1)).flatMap(p => (p.tu_vung || []).map(w => Object.assign({ k: p.ma + '|' + w.zh }, w))), han = w => { const c = x.the[w.k]; return c && new Date(c.due) <= nay ? 0 : 1; }, co = new Set();
    return L.tron(ds.filter(w => w.zh && w.vi && !co.has(w.zh) && co.add(w.zh))).sort((a, b) => han(a) - han(b)).slice(0, 60);
  }
  let loa = true, nhip = 9;
  MAN.khung = () => {
    const ds = tuCanOn(), lan = EV.lan(); let i = -1, hen = 0, hen2 = 0, dung = false; ngang(1); if (window.MAY) MAY.sangMan(true);
    const zh = h('div.kt-zh', { lang: 'zh-CN' }), py = h('div.kt-py'), vi = h('div.kt-vi'), gio = h('time'), tien = h('div.kt-tien', { 'aria-hidden': 'true' }, h('i')), o = h('section.khung-tu', { 'aria-label': 'Khung từ' }), nLoa = nut(EV.hinh('nghe'), () => { loa = !loa; nLoa.setAttribute('aria-pressed', loa); }, 'dong', { 'aria-label': 'Đọc thành tiếng', 'aria-pressed': 'true' });
    const nNhip = nut(nhip + ' giây', () => { nhip = { 6: 9, 9: 14, 14: 6 }[nhip]; nNhip.textContent = nhip + ' giây'; }, 'nho', { 'aria-label': 'Đổi nhịp chạy' });
    const con = () => lan === EV.lan() && o.isConnected, EA = 'cubic-bezier(.2,.9,.1,1)';
    function mot(huong) {
      clearTimeout(hen); clearTimeout(hen2); if (!con()) return; i = (i + (huong || 1) + ds.length) % ds.length; const w = ds[i]; zh.textContent = w.zh; py.textContent = w.py; vi.textContent = w.vi; zh.style.setProperty('--n', Math.max(2, [...w.zh].length)); o.classList.remove('lo'); gio.textContent = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      if (!QD.giam()) zh.animate([{ opacity: 0, transform: `translateX(${huong < 0 ? -40 : 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 620, easing: EA });
      tien.firstChild.getAnimations().forEach(a => a.cancel()); tien.firstChild.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: nhip * 1000, easing: 'linear', fill: 'forwards' });
      if (loa) EV.doc(w.zh); /* nghĩa hiện sau một lúc để mình kịp tự nhớ */
      hen2 = setTimeout(() => { if (con()) o.classList.add('lo'); }, nhip * 380); hen = setTimeout(() => mot(1), nhip * 1000);
    }
    o.append(h('header', null, X(), gio, h('span.gian'), nNhip, nLoa), h('div.kt-than', null, zh, h('div.kt-nghia', null, py, vi)), tien);
    let x0 = null; o.addEventListener('pointerdown', e => { x0 = e.target.closest('button') ? null : e.clientX; }); o.addEventListener('pointerup', e => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) return mot(d > 0 ? -1 : 1); if (!o.classList.contains('lo')) o.classList.add('lo'); else mot(1); });
    ve(o); mot(1);
  };
  // ---------- hai người
  const coHoi = () => PHAN().filter(p => (p.hoi_thoai || []).length > 3);
  MAN.doi = ma => {
    const p = coHoi().find(q => q.ma === ma);
    if (!p) { const x = hs(); return ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, 'Hai người'), h('p.phu', null, 'Đặt máy nằm ngang giữa hai người. Mỗi người đọc nửa màn quay về phía mình. Tới lượt ai, nửa đó sáng lên; nói xong thì chạm.'), coHoi().map((q, i) => EV.hangBai({ href: '#doi/' + q.ma, mo: !x.da_hoc[q.ma], dau: h('span.stt', null, i + 1), ten: q.ten, phu: `${q.hoi_thoai.length} lượt nói` + (x.da_hoc[q.ma] ? '' : ', chưa học phần này') }))); }
    ngang(1); if (window.MAY) MAY.sangMan(true); const ds = p.hoi_thoai, ai = [...new Set(ds.map(c => c.nguoi))]; let i = 0, goi = false;
    const nua = k => { const zh = h('div.zh', { lang: 'zh-CN' }), py = h('div.py'), vi = h('div.vi'), nhac = h('p'), e = h('section.nua', { onclick: () => { if (i >= ds.length) return lai(); if (ds[i].nguoi !== ai[k]) return; i++; hien(); } }, h('b.vai', null, 'Vai ' + ai[k]), h('div.noi-dung', null, zh, py, vi), nhac); return { e, hien() { const het = i >= ds.length, c = het ? null : ds[i], minh = c && c.nguoi === ai[k]; e.classList.toggle('luot', !!minh || het); if (het) { zh.textContent = ''; py.textContent = ''; vi.textContent = 'Hết đoạn này'; nhac.textContent = 'Chạm để đổi vai và nói lại'; return; } const s = minh ? c : ds.slice(i + 1).find(z => z.nguoi === ai[k]); zh.textContent = minh ? c.zh : ''; py.textContent = minh ? c.py : ''; vi.textContent = minh ? c.vi : s ? 'Lắng nghe' : 'Lắng nghe câu cuối'; nhac.textContent = minh ? 'Nói xong thì chạm' : ''; if (minh && !QD.giam()) e.querySelector('.noi-dung').animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.9,.1,1)' }); } }; };
    const A = nua(1 % ai.length), B = nua(0), hien = () => { A.hien(); B.hien(); vach.style.setProperty('--p', Math.round(i / ds.length * 100) + '%'); }, lai = () => { ai.reverse(); i = 0; A.e.querySelector('.vai').textContent = 'Vai ' + ai[1 % ai.length]; B.e.querySelector('.vai').textContent = 'Vai ' + ai[0]; hien(); };
    const vach = h('div.giua', null, X(), h('span.vach'), nut(EV.hinh('nghe'), () => { if (ds[i]) EV.doc(ds[i].zh); }, 'dong', { 'aria-label': 'Nghe mẫu câu đang tới lượt' })); A.e.classList.add('nguoc'); ve(h('div.hai-nguoi', null, A.e, vach, B.e)); hien();
  };
})();
