/* Đồng bộ tiến độ giữa các máy qua một thư mục chung (Google Drive, OneDrive). Không máy chủ, không tài khoản riêng.
   Mỗi máy chỉ ghi tệp của mình (evoludy-<mã máy>.json) và đọc tệp máy khác rồi gộp, nên không máy nào đè mất bài của máy kia.
   Phần đầu là luật gộp thuần, có bài kiểm: gộp xuôi hay ngược ra như nhau, gộp lại lần nữa không đổi gì. Tài liệu trong Sổ chưa đồng bộ. */
(function (g) {
  'use strict';
  const chep = x => JSON.parse(JSON.stringify(x)), hon = (a, b) => a > b ? a : b, on = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(z => [z, v[z]])) : v);
  /* nhập hai danh sách, cùng khoá chỉ giữ một, xếp theo giờ */
  const nhap = (a, b, khoa, t) => { const m = new Map(); for (const x of (a || []).concat(b || [])) { const k = khoa(x), c = m.get(k); if (!c || on(x) > on(c)) m.set(k, x); } return [...m.values()].sort((x, y) => (t(x) - t(y)) || (khoa(x) < khoa(y) ? -1 : 1)); };
  /* hai bảng khoá → giá trị: chỗ trùng thì chon(x, y) */
  const bang = (a, b, chon) => { const o = {}; for (const k of [...new Set(Object.keys(a || {}).concat(Object.keys(b || {})))].sort()) o[k] = a && k in a ? b && k in b ? chon(a[k], b[k]) : a[k] : b[k]; return o; };
  const theoGio = f => (x, y) => { const p = +f(x) || 0, q = +f(y) || 0; return p === q ? on(x) > on(y) ? x : y : p > q ? x : y; };
  const noiDung = b => (b.muc || []).map(m => m.zh).join('|');
  function gopLop(A, B, C) { /* A: của máy dùng sau cùng, C: của máy này (giữ số thứ tự buổi riêng) */
    if (!A || !B) return A || B; const o = Object.assign({}, B, A), hoc = s => (s.rieng || []).filter(b => (s.buoi || {})[b.so]), so = new Map(); o.nam = bang(A.nam, B.nam, (x, y) => bang(x, y, theoGio(c => c.t)));
    /* buổi dựng từ tài liệu: đã học thì giữ của cả hai máy, chưa học thì theo máy dùng sau cùng */
    o.rieng = (A.rieng || []).slice(); const co = new Map(o.rieng.map(b => [noiDung(b), b.so])), dung = new Set(o.rieng.map(b => b.so)); for (const b of hoc(B)) { const k = noiDung(b); if (co.has(k)) { so.set(b.so, co.get(k)); continue; } let s = b.so; if (dung.has(s)) { let n = 1; while (dung.has('r' + n)) n++; s = 'r' + n; so.set(b.so, s); } dung.add(s); co.set(k, s); o.rieng.push(Object.assign({}, b, { so: s })); }
    const bb = {}; for (const k in B.buoi || {}) bb[so.get(k) || k] = B.buoi[k]; o.buoi = bang(A.buoi, bb, (x, y) => !!x.xong !== !!y.xong ? x.xong ? x : y : theoGio(z => z.xong || z.t)(x, y)); o.do_truoc = [A.do_truoc, B.do_truoc].filter(Boolean).sort((x, y) => (x.t || 0) - (y.t || 0))[0]; o.do_sau = [A.do_sau, B.do_sau].filter(Boolean).sort((x, y) => (y.t || 0) - (x.t || 0))[0]; for (const k of ['do_truoc', 'do_sau']) if (!o[k]) delete o[k];
    if (C && C.so_rieng != null) o.so_rieng = C.so_rieng; return o;
  }
  function gopHS(a, b) { /* a: máy này, b: máy kia */
    const moi = (b.sua || 0) > (a.sua || 0) || (b.sua || 0) === (a.sua || 0) && on(b) > on(a) ? b : a, cu = moi === a ? b : a, o = Object.assign({}, cu, moi); o.sua = hon(a.sua || 0, b.sua || 0);
    o.tra_loi = nhap(a.tra_loi, b.tra_loi, x => x.t + '|' + x.id, x => x.t); o.da_hoc = bang(a.da_hoc, b.da_hoc, (x, y) => Math.min(x, y)); o.dang_hoc = bang(a.dang_hoc, b.dang_hoc, hon); for (const k in o.dang_hoc) if (o.da_hoc[k]) delete o.dang_hoc[k];
    o.bao_sai = [...new Set((a.bao_sai || []).concat(b.bao_sai || []))].sort(); o.kiem = nhap(a.kiem, b.kiem, x => String(x.t), x => x.t); o.de = nhap(a.de, b.de, x => String(x.t), x => x.t); if (!a.de && !b.de) delete o.de; o.ghi_chu = nhap(a.ghi_chu, b.ghi_chu, x => x.t + '|' + x.chu, x => x.t);
    o.the = bang(a.the, b.the, theoGio(c => c.last_review ? new Date(c.last_review).getTime() : 0)); if (a.tu_rieng || b.tu_rieng) o.tu_rieng = nhap(a.tu_rieng, b.tu_rieng, w => w.zh, w => w.t || 0);
    const ka = a.kn || {}, kb = b.kn || {}; o.kn = {}; for (const k of [...new Set(Object.keys(ka).concat(Object.keys(kb)))].sort()) o.kn[k] = k === 'nk' ? [...new Set((ka.nk || []).concat(kb.nk || []))].sort((x, y) => x - y).slice(-2000) : bang(ka[k], kb[k], (x, y) => Object.assign({}, theoGio(z => z.t)(x, y), { lan: hon(x.lan || 1, y.lan || 1) })); if (!o.kn.nk) o.kn.nk = [];
    o.bac = hon(a.bac || 0, b.bac || 0); if (a.lop || b.lop) o.lop = gopLop(moi.lop, cu.lop, a.lop); return o;
  }
  /* a: dữ liệu máy này, b: máy kia. Cài đặt, hồ sơ đang mở là chuyện riêng từng máy nên giữ của a */
  function gop(a, b) {
    a = chep(a); b = chep(b); const xoa = bang(a.da_xoa, b.da_xoa, hon), con = x => !(xoa[x.id] >= (x.sua || x.tao || 0)), M = new Map(a.ho_so.map(x => [x.id, x])); for (const x of b.ho_so) M.set(x.id, M.has(x.id) ? gopHS(M.get(x.id), x) : x);
    const o = Object.assign({}, a, { ho_so: [...M.values()].filter(con).sort((x, y) => (x.tao || 0) - (y.tao || 0) || (x.id < y.id ? -1 : 1)) }); if (Object.keys(xoa).length) o.da_xoa = xoa; const P = new Map(a.phan_them.map(p => [p.ma, p])); for (const p of b.phan_them) if (!P.has(p.ma)) P.set(p.ma, p); o.phan_them = [...P.values()];
    if (!o.ho_so.some(x => x.id === o.chon)) o.chon = o.ho_so[0] ? o.ho_so[0].id : null; return o;
  }
  /* phần cần giống nhau giữa các máy: đổi thì mới ghi ra thư mục chung */
  const dau = d => on({ h: d.ho_so.map(x => Object.assign({}, x, { lop: x.lop ? Object.assign({}, x.lop, { so_rieng: 0 }) : null })), p: d.phan_them, x: d.da_xoa || {} });
  g.DONGBO = { gop, dau };
})(window);

(function () {
  'use strict';
  if (!window.EV || !EV.h || !window.PC || !PC.db) return;
  const { h, nut, bao, ngoai } = EV, G = window.DONGBO; let tt = null, daGhi = '', gioDoc = {}, may = [], dang = false, luc = 0, loi = '';
  const ranh = () => !document.body.classList.contains('tap') && !document.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  /* một lượt: đọc tệp máy khác, gộp, rồi ghi tệp của máy này nếu có đổi. ep: người dùng bấm */
  async function chay(ep) {
    if (dang || !tt || !tt.thuMuc || (!ep && !ranh())) return; dang = true; loi = '';
    try {
      const r = await PC.db.doc(ep ? {} : gioDoc); if (!r || r.loi) { loi = (r && r.loi) || 'Chưa đọc được thư mục chung.'; return; } let d = EV.DL(), doi = false;
      for (const x of r.tep) { let o; try { o = JSON.parse(x.d); } catch (e) { continue; } /* Drive đang tải dở, lượt sau đọc lại */ if (!o || !o.d) continue; gioDoc[x.ten] = x.t; const n = KHO.nhap(JSON.stringify(o.d)); if (n.loi) { loi = `Tệp của máy ${o.may || x.ten} không đọc được, có thể máy đó đang dùng bản app khác.`; continue; } may = may.filter(m => m.ten !== x.ten).concat({ ten: x.ten, may: o.may, t: o.t }); const g = G.gop(d, n.d); if (G.dau(g) !== G.dau(d)) { d = g; doi = true; } }
      if (doi) { if (!ep && !ranh()) { gioDoc = {}; return; } EV.thayDL(d); if (ep) bao('Đã gộp tiến độ từ máy khác.'); }
      const s = G.dau(EV.DL()); if (EV.DL().ho_so.length && s !== daGhi) { const k = await PC.db.ghi(JSON.stringify({ may: tt.may, t: Date.now(), d: EV.DL() })); if (k) daGhi = s; else loi = 'Chưa ghi được vào thư mục chung.'; } luc = Date.now();
    } catch (e) { loi = 'Đồng bộ gặp lỗi, lát nữa app thử lại.'; } finally { dang = false; hien(); }
  }
  /* mỗi máy một dải số buổi riêng, để hai máy không đặt trùng số cho hai buổi khác nhau */
  const dai = () => { let n = 0; for (const c of tt.ma) n = (n * 31 + c.charCodeAt(0)) % 900; for (const x of EV.DL().ho_so) if (x.lop) x.lop.so_rieng = Math.max(x.lop.so_rieng || 0, 10000 * (n + 1)); };
  let o = null; const gio = t => new Date(t).toLocaleString('vi-VN', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  async function chon(thuMuc) { const r = await PC.db.chon(thuMuc || ''); if (!r) return; if (r.loi) return bao(r.loi); tt = r; if (tt.thuMuc) { dai(); gioDoc = {}; daGhi = ''; await chay(true); if (EV.DL().ho_so.length && document.body.classList.contains('tap')) EV.toi('hom-nay'); } hien(); }
  function hien() {
    if (!o || !o.isConnected && o.childNodes.length) return; if (!tt) return o.replaceChildren(h('p.phu', null, 'Đang xem…'));
    o.replaceChildren(...(tt.thuMuc ? [h('p', null, loi || (luc ? `Đang bật. Lần gần nhất ${gio(luc)}.` : 'Đang bật.')), h('p.phu', { style: 'overflow-wrap:anywhere' }, tt.thuMuc), may.length ? h('ul.ds', null, may.map(m => h('li', null, h('div.than', null, h('b', null, m.may || m.ten), h('p.phu', null, 'Gửi lần cuối ' + gio(m.t)))))) : h('p.phu', null, 'Chưa thấy máy nào khác. Cài Evoludy ở máy kia rồi chọn đúng thư mục này.'), h('div.hang', null, nut('Đồng bộ ngay', () => chay(true), 'nho'), nut('Tắt trên máy này', async () => { tt = await PC.db.tat(); may = []; hien(); }, 'chu.nho'))]
      : [h('p.phu', null, 'Học ở máy nào thì máy kia cũng có. Tiến độ, từ đã thuộc, buổi học được gộp lại, không máy nào đè máy nào. Tài liệu trong Sổ chưa đồng bộ.'), tt.tim ? nut('Dùng Google Drive trên máy này', () => chon(tt.tim), 'chinh') : h('p', null, 'Máy này chưa có Google Drive cho máy tính. ', ngoai('Tải ở trang của Google', 'https://www.google.com/drive/download/'), ', đăng nhập xong thì quay lại đây.'), h('div.hang', null, nut('Chọn thư mục khác', () => chon(), 'nho'))]));
  }
  EV.mucDongBo = () => { o = h('div'); hien(); PC.db.trang().then(r => { tt = r; hien(); }); return o; };
  addEventListener('load', () => setTimeout(async () => { tt = await PC.db.trang(); if (tt && tt.thuMuc) chay(); }, 1500)); addEventListener('focus', () => setTimeout(chay, 300)); addEventListener('blur', () => setTimeout(chay, 700)); setInterval(chay, 60000);
})();
