/* Lõi Evoludy: luật thuần, không đụng giao diện hay bộ nhớ. Thiết kế: docs/LOI_APP.md
   Câu trả lời: {id, phan, t (ms), dung 0|1, muc 'C' chắc | 'P' phân vân | 'K' không biết} */
(function (g) {
  'use strict';
  const NGUONG = { du: 3, vung: 2 / 3, hoiThem: 6, ngay: 864e5 };
  const CHU = { CHUA_DO: 'Chưa đủ để nói', CHUA_HOC: 'Chưa học', NAM: 'Đã nắm', TAM_ON: 'Tạm ổn', CAN_ON: 'Cần ôn', HONG: 'Hổng' };
  const KIEU = { quen: 'quên', chua_biet: 'chưa biết', nham: 'nhầm', chua_ro: 'chưa rõ' };
  const MUC_TIEU = {
    tat_ca: { ten: 'Lộ trình HSK theo bài video', dich: null },
    mua_do: { ten: 'Đi mua đồ', dich: ['C6'] },
    an_uong: { ten: 'Ăn uống, gọi món', dich: ['C5', 'C1'] },
    lam_quen: { ten: 'Làm quen, giới thiệu', dich: ['C3', 'C1'] }
  };
  const ngay = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  function xet(ds) {
    const a = ds.slice().sort((x, y) => x.t - y.t), n = a.length, d = a.reduce((s, x) => s + x.dung, 0);
    const kq = { tt: 'CHUA_DO', kieu: '', n, d, phan_van: a.filter(x => x.dung && x.muc === 'P').length };
    if (n < NGUONG.du) return kq;
    if (d * 3 >= n * 2) {
      if (!a[n - 1].dung) { kq.tt = 'CAN_ON'; return kq; }
      kq.tt = new Set(a.filter(x => x.dung).map(x => ngay(x.t))).size >= 2 ? 'NAM' : 'TAM_ON';
      return kq;
    }
    kq.tt = 'HONG';
    const sai = a.filter(x => !x.dung), n0 = ngay(a[0].t);
    const dau = a.filter(x => ngay(x.t) === n0), sau = a.filter(x => ngay(x.t) !== n0);
    if (dau.length >= 2 && dau.every(x => x.dung) && sau.length && sau.reduce((s, x) => s + x.dung, 0) * 2 <= sau.length) kq.kieu = 'quen';
    else if (sai.filter(x => x.muc === 'K').length * 2 >= sai.length) kq.kieu = 'chua_biet';
    else if (sai.filter(x => x.muc === 'C').length >= 2) kq.kieu = 'nham';
    else kq.kieu = 'chua_ro';
    return kq;
  }
  /* chỉ xét 10 câu gần nhất để kết quả theo kịp tiến bộ */
  function trangThai(phan, traLoi, baoSai, daHoc) {
    const st = {}, bo = new Set(baoSai || []);
    for (const p of phan) {
      const a = traLoi.filter(x => x.phan === p.ma && !bo.has(x.id)).sort((x, y) => x.t - y.t).slice(-10);
      st[p.ma] = xet(a);
      if (st[p.ma].tt === 'CHUA_DO' && !a.length && !(daHoc && daHoc[p.ma])) st[p.ma].tt = 'CHUA_HOC';
    }
    return st;
  }
  function truoc(pre, m, s) { s = s || new Set(); for (const q of pre[m] || []) if (!s.has(q)) { s.add(q); truoc(pre, q, s); } return s; }
  function sau(pre, m) { return new Set(Object.keys(pre).filter(q => truoc(pre, q).has(m))); }
  function coVong(pre) { return Object.keys(pre).some(m => truoc(pre, m).has(m)); }
  function phamVi(pre, muc) {
    const dich = (MUC_TIEU[muc] || MUC_TIEU.tat_ca).dich; if (!dich) return new Set(Object.keys(pre));
    const s = new Set(); for (const m of dich) if (pre[m]) { s.add(m); truoc(pre, m).forEach(x => s.add(x)); }
    return s;
  }
  const chuaDo = x => !x || x.tt === 'CHUA_DO' || x.tt === 'CHUA_HOC';
  function goc(pre, st) {
    const chac = {}, nghi = {};
    for (const m in st) {
      if (st[m].tt !== 'HONG') continue;
      const A = [...truoc(pre, m)];
      if (A.some(q => st[q] && st[q].tt === 'HONG')) continue;
      const cd = A.filter(q => chuaDo(st[q])).sort();
      if (cd.length) nghi[m] = cd; else chac[m] = [];
    }
    return { chac, nghi };
  }
  const vung = x => x && (x.tt === 'NAM' || x.tt === 'TAM_ON');
  const PHUT = { hoi: 4, chua: 12, on_phan: 5, on_the: 6 };
  /* Danh sách việc theo thứ tự ưu tiên, mỗi việc có lý do bằng số thật */
  function viec(o) {
    const { phan, pre, st, muc, theDen = 0, dang = {} } = o, pv = phamVi(pre, muc), g = goc(pre, st), v = [];
    const P = Object.fromEntries(phan.map(p => [p.ma, p])), thu = m => phan.findIndex(p => p.ma === m);
    const chan = m => [...sau(pre, m)].filter(q => pv.has(q)).length;
    const hoi = new Map();
    for (const m of Object.keys(g.nghi).sort()) if (pv.has(m)) for (const q of g.nghi[m]) if (!hoi.has(q)) hoi.set(q, m);
    for (const [q, m] of hoi) v.push({ loai: 'hoi', phan: q, phut: PHUT.hoi, ly_do: `${P[m].ten} đang hổng, nhưng phần này đứng trước mà chưa đo đủ. Hỏi thêm để biết đâu là gốc.` });
    for (const m of Object.keys(g.chac).filter(m => pv.has(m)).sort((a, b) => chan(b) - chan(a) || thu(a) - thu(b))) {
      const s = st[m], c = chan(m);
      v.push({ loai: 'chua', phan: m, kieu: s.kieu, phut: PHUT.chua, goc: true, ly_do: `Sai ${s.n - s.d}/${s.n} câu, kiểu ${KIEU[s.kieu]}.` + (c ? ` Đang chặn ${c} phần học sau.` : '') });
    }
    if (theDen) v.push({ loai: 'on_the', phut: Math.min(12, Math.max(3, Math.ceil(theDen / 5))), ly_do: `${theDen} từ đã tới ngày ôn lại.` });
    for (const p of phan) if (pv.has(p.ma) && st[p.ma].tt === 'CAN_ON') v.push({ loai: 'on_phan', phan: p.ma, phut: PHUT.on_phan, ly_do: `Đúng ${st[p.ma].d}/${st[p.ma].n} câu nhưng lần gần nhất sai.` });
    for (const p of phan) if (pv.has(p.ma) && st[p.ma].tt === 'CHUA_DO' && !hoi.has(p.ma)) v.push({ loai: 'hoi', phan: p.ma, phut: PHUT.hoi, ly_do: st[p.ma].n ? `Mới có ${st[p.ma].n} câu trả lời, cần ít nhất ${NGUONG.du} câu.` : 'Đã học nhưng chưa làm câu nào.' });
    /* phần trong lộ trình HSK mở lần lượt từng phần, theo thứ tự bài; phần người dùng tự thêm thì không phải chờ */
    let mo = 0; for (const p of phan) if (pv.has(p.ma) && st[p.ma].tt === 'CHUA_HOC' && !hoi.has(p.ma) && pre[p.ma].every(q => vung(st[q])) && (p.hsk == null || !mo++))
      v.push({ loai: 'hoc', phan: p.ma, phut: phutHoc(p, dang[p.ma] || 0), ly_do: (p.hsk == null ? '' : `${p.hsk ? 'HSK ' + p.hsk : 'HSK 0, nhập môn'}${p.bai ? ', bài video ' + p.bai : ''}. `) + (dang[p.ma] ? `Học tiếp phần đang dở, đã xong ${dang[p.ma]}/${p.buoc.length} bước.` : pre[p.ma].length ? `Đã vững phần cần học trước: ${pre[p.ma].map(q => P[q].ten).join('; ')}.` : 'Phần nền, không cần học gì trước.') });
    for (const p of phan) if (pv.has(p.ma) && st[p.ma].tt === 'TAM_ON') v.push({ loai: 'on_phan', phan: p.ma, phut: PHUT.on_phan, phu: true, ly_do: 'Tạm ổn. Trả lời đúng thêm vào một ngày khác thì tính là đã nắm.' });
    return v;
  }
  /* bài học = các bước + 2 phần cuối (từ mới và hội thoại; làm thử). k = số bước đã xong */
  function phutHoc(p, k) { const u = p.buoc.length + 2; return Math.max(5, Math.ceil((p.phut || 20) * (u - k) / u)); }
  function buocHomNay(p, k, phut) {
    const n = p.buoc.length; if (k >= n || phut >= phutHoc(p, k)) return { den: n, ket: true };
    return { den: Math.min(n, k + Math.max(1, Math.floor((n + 2) * phut / (p.phut || 20) + .01))), ket: false };
  }
  /* xếp vào số phút; luôn có ít nhất một việc. Bài mới dài quá thì học một phần, mai học tiếp.
     Ôn từ chiếm tối đa 40% buổi, nếu không thì từ cũ dồn lại sẽ chặn hết bài mới */
  function lapBuoi(ds, phut) {
    const ra = []; let con = phut;
    for (let v of ds) {
      if (v.loai === 'on_the' && ds.length > 1) v = Object.assign({}, v, { phut: Math.min(v.phut, Math.max(3, Math.round(phut * .4))) });
      if (v.loai === 'hoc' && v.phut > con && con >= 5) v = Object.assign({}, v, { phut: con, mot_phan: true });
      if (!ra.length || v.phut <= con) { ra.push(v); con -= v.phut; if (con < 3) break; }
    }
    return ra;
  }
  /* bậc tiến hoá = cấp HSK đang học. cap[i] = {nam, tong: số phần đã nắm và tổng số phần; py, pyTong: bài bính âm}.
     Lên bậc khi nắm hết cấp đó (đúng ở ít nhất hai ngày). Cấp chưa có bài thì dừng ở đó, không tính là xong. */
  function bacEvo(cap) {
    const x = i => Object.assign({ nam: 0, tong: 0, py: 0, pyTong: 0 }, cap[i]), du = c => c.tong && c.nam >= c.tong && c.py >= c.pyTong; let b = 0; while (b < 5 && du(x(b))) b++;
    const c = x(b), t = c.tong + c.pyTong, con = []; if (c.nam < c.tong) con.push(`nắm thêm ${c.tong - c.nam} phần`); if (c.py < c.pyTong) con.push(`học thêm ${c.pyTong - c.py} bài bính âm`);
    return { bac: b, con: con.join(', '), ti: t ? (c.nam + c.py) / t : 0, chuaCo: !c.tong };
  }
  /* kỹ năng trong ngày: luân phiên thứ lâu chưa làm nhất. kn = {py, noi, go, chat, nghe, doc, viet, np}: mã -> {t, lan}; phan: phần nào đủ câu cho từng kỹ năng mới */
  function kyNang(o) {
    const { kn, daHoc, baiPy, canh, n = 1 } = o, luc = k => Math.max(0, ...Object.values(kn[k] || {}).map(x => x.t)), hoc = Object.keys(daHoc), it = (ds, k) => { const z = kn[k] || {}; return ds.slice().sort((a, b) => ((z[a] || { t: 0 }).t - (z[b] || { t: 0 }).t))[0]; };
    const c = []; const py = baiPy.find(m => !(kn.py || {})[m] && !(m === 'P1' && daHoc.A1)); if (py) c.push({ kieu: 'py', ma: py });
    if (py && n === 1) return c; /* chưa xong bính âm thì bính âm đi trước */
    const R = o.phan || {}, them = k => { if ((R[k] || []).length) c.push({ kieu: k, ma: it(R[k], k) }); }; them('nghe'); if (hoc.length) { c.push({ kieu: 'noi', ma: it(hoc, 'noi') }); c.push({ kieu: 'go', ma: it(hoc, 'go') }); }
    ['doc', 'viet', 'np'].forEach(them); const cc = canh.filter(x => x.can.every(m => daHoc[m])).map(x => x.ma); if (cc.length) c.push({ kieu: 'chat', ma: it(cc, 'chat') });
    return c.map((x, i) => [x, luc(x.kieu), i]).sort((a, b) => (b[0].kieu === 'py') - (a[0].kieu === 'py') || a[1] - b[1] || a[2] - b[2]).slice(0, n).map(x => x[0]);
  }
  /* số phút dành cho kỹ năng, phần còn lại cho kiến thức */
  const phutKN = phut => phut >= 45 ? [2, 8] : phut >= 30 ? [1, 8] : [1, 5];
  /* chuỗi ngày học tính tới hôm nay (hôm nay chưa học thì tính tới hôm qua) */
  function chuoiNgay(ts, nay) { const s = new Set(ts.map(ngay)), D = 864e5; let t = nay, n = 0; if (!s.has(ngay(t))) t -= D; while (s.has(ngay(t))) { n++; t -= D; } return n; }
  /* so tin nhắn với việc cần nói */
  const gonZh = x => x.replace(/[\s.,!?;:，。！？、；：~…"“”'’]/g, '');
  function hopCanh(chu, khoa) { const z = gonZh(chu); return khoa.every(nh => nh.some(k => z.includes(gonZh(k)))); }
  /* dự đoán khoá trước bài kiểm */
  function duDoan(pre, st, m) {
    const s = st[m], g = goc(pre, st);
    const hong = s.tt === 'HONG' || s.tt === 'CAN_ON' || (s.tt === 'TAM_ON' && s.phan_van * 2 >= s.n);
    const ly = s.tt === 'HONG' ? `Sai ${s.n - s.d}/${s.n}, kiểu ${KIEU[s.kieu]}` + (m in g.chac ? ', là phần gốc' : '')
      : s.tt === 'CAN_ON' ? `Đúng ${s.d}/${s.n} nhưng lần gần nhất sai`
      : hong ? `Đúng ${s.d}/${s.n} nhưng phân vân ${s.phan_van} câu` : `Đúng ${s.d}/${s.n}`;
    return { hong, cong_thuc: s.d * 3 < s.n * 2, ly_do: ly };
  }
  function doDung(ds) {
    const n = ds.length, th = ds.filter(x => x.that), bao = ds.filter(x => x.hong);
    return { n, khop: ds.filter(x => x.hong === x.that).length, khop_ct: ds.filter(x => x.cong_thuc === x.that).length,
      hong_that: th.length, tim_ra: th.filter(x => x.hong).length, bao: bao.length, bao_dung: bao.filter(x => x.that).length };
  }
  function ketLuan(k) {
    if (k.n < 15) return `Chưa kết luận được: mới đối chiếu ${k.n}/15 lượt.`;
    if (k.hong_that < 3) return 'Chưa kết luận được: có dưới 3 phần hổng thật, quá ít để thử tài.';
    const ok = k.khop / k.n >= .7 && k.bao && k.bao_dung / k.bao >= 2 / 3 && k.tim_ra / k.hong_that >= .5;
    return ok ? (k.khop > k.khop_ct ? 'Đạt, và hơn công thức đơn giản.' : 'Đạt, nhưng chưa hơn công thức đơn giản.') : 'Chưa đạt: app còn đoán sai nhiều.';
  }
  function tron(a, r) { a = a.slice(); r = r || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /* chọn câu: không bao giờ lấy câu kiểm khi luyện; ưu tiên câu chưa gặp, rồi câu từng sai, rồi câu lâu chưa gặp */
  function chonCau(p, traLoi, n, o) {
    o = o || {}; const bo = new Set(o.baoSai || []), loai = o.kiem ? ['kiem'] : ['luyen', 'tu'];
    const cuoi = {}; for (const x of traLoi) if (!cuoi[x.id] || cuoi[x.id].t < x.t) cuoi[x.id] = x;
    const diem = c => { const x = cuoi[c.id]; return x ? (x.dung ? 2e15 : 1e15) + x.t : 0; };
    const ds = tron(p.cau_hoi.filter(c => loai.includes(c.loai) && !bo.has(c.id) && (o.buoc == null || c.buoc === o.buoc)), o.r).sort((a, b) => diem(a) - diem(b));
    /* câu nhận mặt từ tối đa 1/3, nếu không thì phần ngữ pháp được chấm "đã nắm" chỉ nhờ thuộc từ */
    const tu = ds.filter(c => c.loai === 'tu'), chinh = ds.filter(c => c.loai !== 'tu'), nTu = Math.min(tu.length, Math.max(Math.floor(n / 3), n - chinh.length));
    return tron(chinh.slice(0, n - nTu).concat(tu.slice(0, nTu)), o.r);
  }
  /* câu kiểm chưa từng gặp: hỏi lại câu cũ thì không còn đo được gì */
  function cauKiemMoi(p, traLoi, baoSai) { const gap = new Set(traLoi.map(x => x.id).concat(baoSai || [])); return p.cau_hoi.filter(c => c.loai === 'kiem' && !gap.has(c.id)); }
  /* chọn phần để kiểm: xen kẽ phần đoán hổng và phần đoán ổn, ưu tiên phần ít được kiểm */
  function chonPhanKiem(ds, n) {
    const xep = a => a.slice().sort((x, y) => x.lan - y.lan), h = xep(ds.filter(x => x.hong)), o = xep(ds.filter(x => !x.hong)), ra = [];
    while (ra.length < n && (h.length || o.length)) { if (h.length) ra.push(h.shift().ma); if (o.length && ra.length < n) ra.push(o.shift().ma); }
    return ra;
  }
  /* kiểm một phần do người dùng thêm */
  function kiemPhan(p, coSan) {
    const l = [], chu = x => typeof x === 'string' && x.trim() && x.length < 2000;
    if (!p || typeof p !== 'object' || Array.isArray(p)) return ['Nội dung không phải một phần học.'];
    if (!/^[A-Z][A-Z0-9]{0,5}$/.test(p.ma || '')) l.push('Mã phần phải là chữ in hoa và số, ví dụ X1.');
    if (coSan.includes(p.ma)) l.push(`Mã ${p.ma} đã có.`);
    if (!chu(p.ten)) l.push('Thiếu tên phần.');
    if (!Array.isArray(p.can_truoc) || p.can_truoc.some(q => !coSan.includes(q))) l.push('Mục "can_truoc" có phần không tồn tại.');
    if (!Array.isArray(p.buoc) || !p.buoc.length || p.buoc.some(b => !b || !chu(b.tieu_de) || !chu(b.noi_dung) || !Array.isArray(b.vi_du))) l.push('Cần ít nhất một bước có tiêu đề, nội dung và ví dụ.');
    if (!Array.isArray(p.tu_vung)) l.push('Thiếu danh sách từ vựng.');
    const c = Array.isArray(p.cau_hoi) ? p.cau_hoi : []; if (c.length < 6) l.push('Cần ít nhất 6 câu hỏi.');
    c.forEach((q, i) => { if (!q || !chu(q.hoi) || !chu(q.dung) || !Array.isArray(q.sai) || q.sai.length !== 2 || !q.sai.every(chu) || new Set([q.dung, ...q.sai]).size !== 3) l.push(`Câu ${i + 1}: cần một đáp án đúng và hai đáp án sai khác nhau.`); });
    return l;
  }
  /* mức nắm của từng mảnh theo từng kỹ năng: 0 chưa gặp, 1 nhận ra, 2 tự nhớ, 3 dùng được, 4 giữ được từ 7 ngày.
     x = {manh, ki, m: mức bài này nhắm tới, dung, goi: có xem gợi ý, tu: người học tự chấm, t} */
  function capNhatNam(nam, x) {
    const o = nam[x.manh] || (nam[x.manh] = {}), c = o[x.ki] || (o[x.ki] = { m: 0, t: 0, vung: 0 }), m = x.goi ? Math.min(x.m, 1) : x.m;
    if (x.dung) { if (m >= 2 && c.vung && x.t - c.vung >= 7 * NGUONG.ngay) c.m = 4; else c.m = Math.max(c.m, m); if (c.m >= 2 && !c.vung) c.vung = x.t; }
    else { c.m = Math.min(c.m, Math.max(0, x.m - 1)); if (c.m < 2) c.vung = 0; }
    c.t = x.t; if (x.tu) c.tu = 1; else delete c.tu; return nam;
  }
  g.LOI = { capNhatNam, NGUONG, CHU, KIEU, MUC_TIEU, ngay, xet, trangThai, truoc, sau, coVong, phamVi, goc, viec, phutHoc, buocHomNay, lapBuoi, duDoan, doDung, ketLuan, tron, chonCau, cauKiemMoi, chonPhanKiem, kiemPhan, vung, bacEvo, kyNang, phutKN, chuoiNgay, gonZh, hopCanh };
})(window);
