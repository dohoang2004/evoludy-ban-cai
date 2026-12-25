/* Lưu dữ liệu trên máy. Mỗi hồ sơ người học tách riêng. */
(function (g) {
  'use strict';
  const KHOA = 'evolt-study', PB = 1;
  const moi = (ten, vai) => ({ id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ten, vai: vai || 'tu_hoc', muc_tieu: 'tat_ca', phut: 30, tra_loi: [], da_hoc: {}, dang_hoc: {}, kn: { py: {}, noi: {}, go: {}, chat: {}, nk: [] }, bac: 0, the: {}, bao_sai: [], kiem: [], pre: {}, tai_lieu: [], ghi_chu: [], buoi: null, tao: Date.now() });
  const trong = () => ({ pb: PB, ho_so: [], chon: null, phan_them: [], phien_am: true, sao_luu: null });
  const laMang = Array.isArray, laDT = x => x && typeof x === 'object' && !laMang(x);
  function hopLe(d) {
    if (!laDT(d) || d.pb !== PB) return 'Tệp không phải bản sao lưu của Evoludy, hoặc khác phiên bản.';
    if (!laMang(d.ho_so) || !laMang(d.phan_them)) return 'Tệp thiếu dữ liệu người học.';
    if (d.da_xoa && (!laDT(d.da_xoa) || Object.values(d.da_xoa).some(t => typeof t !== 'number'))) return 'Tệp sao lưu bị hỏng.';
    for (const h of d.ho_so) {
      if (!laDT(h) || typeof h.id !== 'string' || typeof h.ten !== 'string' || !laMang(h.tra_loi) || !laDT(h.da_hoc) || (h.dang_hoc && !laDT(h.dang_hoc)) || (h.kn && (!laDT(h.kn) || !['py', 'noi', 'go', 'chat'].every(k => laDT(h.kn[k])) || ['nghe', 'doc', 'viet', 'tu', 'np'].some(k => h.kn[k] != null && !laDT(h.kn[k])) || !laMang(h.kn.nk))) || !laDT(h.the) || !laMang(h.bao_sai) || !laMang(h.kiem) || !laDT(h.pre) || !laMang(h.tai_lieu) || !laMang(h.ghi_chu)) return 'Hồ sơ người học trong tệp bị hỏng.';
      if (h.lop && (!laDT(h.lop) || !laDT(h.lop.nam) || !laDT(h.lop.buoi) || [h.lop.rieng, h.lop.cho, h.lop.con, h.lop.xep].some(x => x !== undefined && !laMang(x)) || (h.lop.rieng || []).some(b => !laDT(b) || typeof b.so !== 'string' || !laMang(b.muc) || b.muc.length < 3 || b.muc.some(m => !laDT(m) || ![m.zh, m.py, m.vi].every(s => typeof s === 'string') || !laMang(m.nguon))) || Object.values(h.lop.buoi).some(b => !laDT(b) || !laMang(b.giay) || !laMang(b.kq)))) return 'Kết quả lớp học trong tệp bị hỏng.';
      if (h.gap && (!laDT(h.gap) || !laDT(h.gap.ok) || Object.values(h.gap.ok).some(o => !laDT(o) || typeof o.d !== 'number') || !laMang(h.gap.phien) || !['tu', 'hz', 'hz_t', 'nghi'].every(k => typeof h.gap[k] === 'number') || (h.gap.ngay !== null && !/^\d{4}-\d{2}-\d{2}$/.test(h.gap.ngay)))) return 'Đợt ôn gấp trong tệp bị hỏng.';
      if (h.de && (!laMang(h.de) || h.de.some(x => !laDT(x) || typeof x.diem !== 'number' || !laMang(x.ng) || !laMang(x.dc)))) return 'Kết quả đề luyện trong tệp bị hỏng.';
      if (h.tra_loi.some(x => !laDT(x) || typeof x.id !== 'string' || typeof x.phan !== 'string' || typeof x.t !== 'number' || ![0, 1].includes(x.dung) || !['C', 'P', 'K'].includes(x.muc))) return 'Lịch sử trả lời trong tệp bị hỏng.';
    }
    const L = g.LOI, ma = (g.HOC_LIEU ? g.HOC_LIEU.phan : []).map(p => p.ma);
    for (const p of d.phan_them) { if (L.kiemPhan(p, ma).length) return 'Phần học tự thêm trong tệp bị hỏng.'; ma.push(p.ma); }
    return '';
  }
  function doc(kho) {
    kho = kho || g.localStorage;
    let s; try { s = kho.getItem(KHOA); } catch (e) { return { d: trong(), loi: 'Trình duyệt đang chặn bộ nhớ, tiến độ sẽ không được lưu.' }; }
    if (!s) return { d: trong(), loi: '' };
    try { const d = JSON.parse(s), l = hopLe(d); if (!l) return { d, loi: '' }; } catch (e) { /* hỏng: giữ lại bản gốc bên dưới */ }
    try { kho.setItem(KHOA + '-hong-' + Date.now(), s); } catch (e) { /* hết chỗ */ }
    return { d: trong(), loi: 'Dữ liệu cũ bị hỏng nên app mở bản trống. Bản hỏng vẫn được giữ lại. Nếu có tệp sao lưu, hãy nhập lại.' };
  }
  function ghi(d, kho) { try { (kho || g.localStorage).setItem(KHOA, JSON.stringify(d)); return ''; } catch (e) { return 'Không lưu được, có thể bộ nhớ trình duyệt đã đầy. Hãy xuất tệp sao lưu ngay.'; } }
  function nhap(chu) { let d; try { d = JSON.parse(chu); } catch (e) { return { loi: 'Tệp không đọc được, có thể bị cắt dở.' }; } const l = hopLe(d); return l ? { loi: l } : { d }; }
  g.KHO = { KHOA, PB, moi, trong, hopLe, doc, ghi, nhap };
})(window);
