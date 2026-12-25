/* Luyện riêng từng kỹ năng: nghe, đọc, viết, từ vựng, ngữ pháp. Câu ghép từ các phần đã học, mỗi lượt một bộ khác.
   Phần đầu là luật thuần, có bài kiểm. Kết quả vào hs.kn, không trộn vào chẩn đoán phần học, không dùng câu 'kiem'. */
(function (g) {
  'use strict';
  const L = g.LOI, han = /[\u4e00-\u9fff]/, gon = L.gonZh, chu = s => (s || '').toLowerCase().replace(/[.,!?…"“”()]/g, ' ').replace(/\s+/g, ' ').trim();
  const cauCua = p => [...new Map((p.buoc || []).flatMap(b => b.vi_du || []).concat(p.hoi_thoai || [], p.luyen_noi || []).filter(c => c.vi && han.test(c.zh) && gon(c.zh).length >= 2).map(c => [gon(c.zh), c])).values()];
  /* hai nghĩa có chung một ý (tách theo dấu phẩy, gạch chéo, ngoặc) thì không được đặt cạnh nhau làm đáp án */
  const y = v => (v || '').toLowerCase().split(/[,;/()]/).map(s => s.trim()).filter(Boolean), chung = (a, b) => { const A = y(a); return y(b).some(x => A.some(z => z === x || (z.length > 3 && x.length > 3 && (z.includes(x) || x.includes(z))))); };
  /* đáp án nhiễu: gần độ dài, khác nghĩa. k: trường lấy ra */
  function nhieu(c, kho, n, k, tron) {
    const co = new Set([chu(c[k])]), nghia = [c.vi], o = [], cauNoi = v => /[.!?…]$/.test(v.trim()), xa = x => Math.abs(gon(x.zh).length - gon(c.zh).length) + (cauNoi(x.vi) === cauNoi(c.vi) ? 0 : 6); /* câu đứng cạnh câu, từ đứng cạnh từ */ for (const x of tron(kho.filter(x => gon(x.zh) !== gon(c.zh))).sort((a, b) => xa(a) - xa(b))) { if (o.length === n) break; if (co.has(chu(x[k])) || nghia.some(v => chung(v, x.vi))) continue; co.add(chu(x[k])); nghia.push(x.vi); o.push(x[k]); } return o;
  }
  const chonNghia = (ds, kho, o, tron) => ds.map(c => { const s = nhieu(c, kho, 2, 'vi', tron); return s.length === 2 && Object.assign({ la: [c.vi].concat(s), dung: c.vi, cau: c }, o(c)); }).filter(Boolean);
  /* hỏi về đúng đoạn hội thoại vừa nghe hay đọc: câu đáp thật so với câu khác trong cùng đoạn */
  function hoiDoan(p, tron) {
    const ht = p.hoi_thoai || [], o = []; ht.slice(0, -1).forEach((a, i) => { const b = ht[i + 1]; if (!/[？?]$/.test(a.zh.trim()) || a.nguoi === b.nguoi || ht.filter(x => chu(x.vi) === chu(a.vi)).length > 1) return;
      const sai = []; for (const x of tron(ht.filter(x => x !== a && x !== b && !/[？?]$/.test(x.zh.trim()))).concat(tron(ht.filter(x => x !== a && x !== b && /[？?]$/.test(x.zh.trim()))))) if (sai.length < 2 && !chung(x.vi, b.vi) && !sai.some(v => chung(v, x.vi))) sai.push(x.vi); if (sai.length === 2) o.push({ hoi: `${a.nguoi} hỏi: “${a.vi}” ${b.nguoi} đáp thế nào?`, la: [b.vi].concat(sai), dung: b.vi, cau: b }); }); return o;
  }
  const manh = c => (c.tu || []).filter(x => han.test(x)), khop = c => manh(c).join('') === gon(c.zh);
  /* ghép câu từ mảnh. them: số mảnh thừa */
  function ghep(ds, kho, them, tron) { return ds.filter(c => khop(c) && manh(c).length >= 3 && manh(c).length <= 8).map(c => { const m = manh(c), du = [...new Set(tron(kho).flatMap(manh))].filter(x => !m.includes(x) && !gon(c.zh).includes(x)).slice(0, them); return { ghep: m, thua: du, dung: gon(c.zh), cau: c }; }); }
  /* câu chỉ có một cách xếp: một mệnh đề, không có từ chỉ giờ (đứng được nhiều chỗ) */
  const motCach = c => !/[，、,；]|[。！？!?].*[。！？!?]/.test(c.zh) && !g.DE.THOI.test(c.zh) && !/最近|以前|以后|周末|刚才/.test(c.zh);
  const tuCua = P => [...new Map(P.flatMap(p => p.tu_vung || []).filter(w => han.test(w.zh)).map(w => [w.zh, w])).values()];
  function dien(ds, tu, tron) {
    return ds.map(c => { const w = tron(tu.filter(w => manh(c).filter(x => x === w.zh).length === 1 && gon(c.zh).length > w.zh.length + 1))[0]; if (!w) return null; const kho = tu.filter(x => !c.zh.includes(x.zh) && !w.zh.includes(x.zh) && !x.zh.includes(w.zh)), s = nhieu(w, kho, 3, 'zh', tron); return s.length === 3 && { hoi: `Điền từ còn thiếu. Ý cả câu: ${c.vi}`, de: c.zh.replace(w.zh, '＿＿'), la: [w.zh].concat(s), dung: w.zh, to: 1, cau: c }; }).filter(Boolean);
  }
  /* hư từ: đáp án nhiễu lấy ngoài nhóm gần nghĩa để không có hai câu cùng đúng */
  const HU = [['吗', '吧', '呢'], ['不', '没', '别'], ['的', '得'], ['了', '过'], ['也', '都', '还', '就', '再'], ['和', '跟', '给'], ['在', '从', '到', '离', '往'], ['很', '太', '真', '最'], ['比'], ['个', '杯', '本', '件', '只', '张', '口', '碗', '瓶', '块', '条'], ['因为', '所以', '但是', '虽然'], ['想', '要', '会', '能', '可以'], ['谁', '哪儿', '什么', '怎么', '几', '多少']], NHOM = new Map(HU.flatMap((n, i) => n.map(x => [x, i])));
  function dienHu(ds, tron) { return ds.map(c => { const w = tron([...new Set(manh(c))].filter(x => NHOM.has(x) && manh(c).filter(z => z === x).length === 1 && c.zh.split(x).length === 2))[0]; if (!w) return null; const da = new Set([NHOM.get(w)]), s = []; for (const x of tron([...NHOM.keys()])) if (s.length < 3 && !da.has(NHOM.get(x)) && !c.zh.includes(x)) { da.add(NHOM.get(x)); s.push(x); } return { hoi: `Chỗ trống cần chữ nào? ${c.vi}`, de: c.zh.replace(w, '＿＿'), la: [w].concat(s), dung: w, to: 1, cau: c }; }).filter(Boolean); }
  const LUOT = {
    nghe: (p, P, tron, co) => { const kho = P.flatMap(cauCua), ds = tron(cauCua(p).filter(c => co(c.zh))); return { nghia: chonNghia(ds.slice(0, 4), kho, c => ({ nghe: c.zh, hoi: 'Câu vừa nghe nghĩa là gì?' }), tron), doan: hoiDoan(p, tron).slice(0, 3), chep: ghep(ds.slice(4), kho, 2, tron).slice(0, 3).map(x => Object.assign(x, { nghe: x.cau.zh, hoi: 'Nghe rồi ghép lại đúng câu vừa nghe' })) }; },
    doc: (p, P, tron) => { const kho = P.flatMap(cauCua), ds = tron(cauCua(p)); return { nghia: chonNghia(ds.slice(0, 4), kho, c => ({ de: c.zh, hoi: 'Câu này nghĩa là gì?' }), tron), doan: hoiDoan(p, tron).slice(0, 3), dien: dien(ds.slice(4), tuCua(P), tron).slice(0, 3) }; },
    viet: (p, P, tron) => { const kho = P.flatMap(cauCua), ds = tron(cauCua(p)), chuDon = [...new Map(tuCua([p]).flatMap(w => [...w.zh].filter(z => han.test(z)).map(z => [z, w]))).entries()]; return { chu: tron(chuDon).slice(0, 3).map(([z, w]) => ({ z, w })), ghep: ghep(ds.filter(motCach), kho, 0, tron).slice(0, 3).map(x => Object.assign(x, { hoi: `Viết câu này bằng tiếng Trung: ${x.cau.vi}` })), go: tron((p.luyen_noi || []).concat(p.hoi_thoai || []).filter(c => han.test(c.zh) && gon(c.zh).length >= 3 && gon(c.zh).length <= 10)).slice(0, 2) }; },
    tu: (p, P, tron, co) => { const kho = tuCua(P), ds = tron(tuCua([p])).slice(0, 9); return { hoi: ds.map((w, i) => { const k = i % 3, s = nhieu(w, kho, 3, k ? 'zh' : 'vi', tron); return s.length === 3 && (k === 0 ? { hoi: 'Từ này nghĩa là gì?', de: w.zh, la: [w.vi].concat(s), dung: w.vi, cau: w } : k === 1 || !co(w.zh) ? { hoi: `“${w.vi}” viết thế nào?`, la: [w.zh].concat(s), dung: w.zh, to: 1, cau: w } : { hoi: 'Bạn nghe từ nào?', nghe: w.zh, la: [w.zh].concat(s), dung: w.zh, to: 1, cau: w }); }).filter(Boolean) }; },
    np: (p, P, tron) => { const kho = P.flatMap(cauCua), ds = tron(cauCua(p)); const a = ghep(ds.filter(motCach), kho, 1, tron).slice(0, 4), da = new Set(a.map(x => x.cau)); return { ghep: a.map(x => Object.assign(x, { hoi: `Xếp thành câu đúng: ${x.cau.vi}` })), hu: dienHu(ds.filter(c => !da.has(c)), tron).slice(0, 4) }; }
  };
  const dem = o => Object.values(o).reduce((a, x) => a + x.length, 0);
  /* Bạn đang thiếu gì. go: từ điển của app 'chữ|...|...|...|cấp'; san: từ app có bài dạy; biet: từ đã học; kn: kết quả luyện */
  function thieu({ go, san, biet, kn }) {
    const cap = [1, 2, 3].map(c => { const ds = [...new Set(go.map(x => x.split('|')).filter(x => x[4] === String(c)).map(x => x[0]))], co = ds.filter(z => san.has(z)); return { c, tong: ds.length, biet: ds.filter(z => biet.has(z)).length, coBai: co.length, thieu: ds.filter(z => !san.has(z) && !biet.has(z)) }; });
    const ky = ['nghe', 'noi', 'doc', 'viet'].map(k => { const v = Object.values(kn[k] || {}), lan = v.reduce((a, x) => a + (x.lan || 1), 0), n = v.reduce((a, x) => a + (x.n || 0), 0), ti = n ? v.reduce((a, x) => a + (x.d || 0), 0) / n : null; return { k, lan, ti, tt: !lan ? 'chua' : ti != null && ti < .6 ? 'yeu' : lan < 3 ? 'moi' : 'on' }; });
    return { cap, ky, dang: (cap.find(x => x.biet < x.tong * .8) || cap[2]).c };
  }
  g.REN = { thieu, LUOT, cauCua, nhieu, chung, hoiDoan, ghep, dien, dienHu, dem, motCach, NHOM };
})(window);

(function () {
  'use strict';
  if (!window.EV || !EV.h) return;
  const { h, nut, ve, dau, doc, cau, bao, toi, hs, phan, PHAN, MAN, tap } = EV, L = window.LOI, R = window.REN, co = z => !!(window.AUDIO || {})[z];
  const TEN = { nghe: 'Nghe', doc: 'Đọc', viet: 'Viết', tu: 'Từ vựng', np: 'Ngữ pháp' }, daHoc = () => PHAN().filter(p => hs().da_hoc[p.ma]);
  /* nhiễu lấy từ các phần đã học; mới học ít thì thêm các phần đứng đầu lộ trình cho đủ */
  const nguon = p => { const P = daHoc(); return [...new Set([p].concat(P, P.length < 4 ? PHAN().slice(0, 6) : []))]; }, luot = (k, p) => R.LUOT[k](p, nguon(p), L.tron, co);
  const du = (k, p) => R.dem(luot(k, p)) >= 3;
  /* chạy lần lượt từng chặng rồi cộng điểm */
  function chuoi(chang, xong) { let i = 0; const T = { d: 0, n: 0 }; (function tiep(kq) { if (kq && kq.tong) { T.d += kq.dung; T.n += kq.tong; } if (i >= chang.length) return xong(T); chang[i++](tiep); })(); }
  const hoi = (ds, ten, thoat) => tiep => ds.length ? EV.hoiNhanh(ds, ten, tiep, thoat) : tiep();
  const ket = (k, p, T, loi, xong) => { EV.ghiKN(k, p.ma, { d: T.d, n: T.n }); EV.ketThuc(`Xong lượt ${TEN[k].toLowerCase()}`, h('div', null, T.n ? h('p', null, `Đúng ngay lần đầu ${T.d}/${T.n}.`) : null, loi ? h('p.phu', null, loi(T.n ? T.d / T.n : 1)) : null), xong); };

  // ---------- nghe
  /* phát cả đoạn: chờ câu này xong mới sang câu sau */
  function phatDoan(ht, toc, khi) { let dung = false, a = null; const lan = EV.lan(); (async () => { for (let i = 0; i < ht.length && !dung && lan === EV.lan(); i++) { khi(i); if (!co(ht[i].zh)) continue; await new Promise(r => { a = new Audio(AUDIO[ht[i].zh]); a.playbackRate = toc * EV.cd('toc'); a.onended = a.onerror = a.onpause = r; a.play().catch(r); }); await new Promise(r => setTimeout(r, 350)); } if (!dung && lan === EV.lan()) khi(-1); if (a && lan !== EV.lan()) a.pause(); })(); return () => { dung = true; if (a) a.pause(); }; }
  function manDoan(p, ten, thoat, mo, tiep) {
    const ht = p.hoi_thoai; let ngung = null; const o = h('div.doan-nghe', null, ht.map(c => h('div.bong.' + (c.nguoi === ht[0].nguoi ? 'ho' : 'toi'), null, mo ? [h('div.zh', { lang: 'zh-CN' }, c.zh), h('span.py', null, c.py), h('div.phu', null, c.vi)] : h('span.song', null, h('i'), h('i'), h('i'), h('i'), h('i')))));
    const phat = toc => { if (ngung) ngung(); ngung = phatDoan(ht, toc, i => [...o.children].forEach((e, k) => e.classList.toggle('dang', k === i))); };
    ve(dau(ten, 1, 3, () => { if (ngung) ngung(); thoat(); }), h('h1', null, mo ? 'Xem lại lời' : 'Nghe cả đoạn'), h('p.phu', null, mo ? 'Nghe lại một lần, mắt nhìn chữ.' : `${ht.length} câu, ${new Set(ht.map(c => c.nguoi)).size > 1 ? 'hai người nói' : 'một người kể'}. Chưa hiện chữ, nghe để nắm ý trước.`), h('div.hang', null, nut([EV.loa(), 'Nghe cả đoạn'], () => phat(1)), nut('Nghe chậm', () => phat(.7), 'nho')), o, nut(mo ? 'Tiếp' : 'Trả lời câu hỏi', () => { if (ngung) ngung(); tiep(); }, 'chinh.rong')); if (!mo) phat(1);
  }
  function nghePhan(ma, xong) {
    const p = phan(ma); if (!p) return xong(); const b = luot('nghe', p), ten = 'Nghe: ' + p.ten, doan = b.doan.length && p.hoi_thoai.every(c => co(c.zh)), c = [hoi(b.nghia, ten, xong)];
    if (doan) c.push(t => manDoan(p, ten, xong, 0, t), hoi(b.doan.map(x => Object.assign(x, { tren: () => h('div.hang', null, nut([EV.loa(), 'Nghe lại đoạn'], () => phatDoan(p.hoi_thoai, 1, () => {}), 'nho')) })), ten, xong), t => manDoan(p, ten, xong, 1, t)); c.push(hoi(b.chep, ten, xong));
    chuoi(c, T => ket('nghe', p, T, t => t < .6 ? 'Nghe lại đoạn hội thoại của phần này vài lần, vừa nghe vừa nhẩm theo.' : 'Lần sau thử nghe đúng một lần rồi trả lời.', xong));
  }
  // ---------- đọc
  /* chạm vào từ nào hiện âm và nghĩa từ đó, để đoán trước rồi mới tra */
  function chuCham(c, ra) {
    const d = EV.so.tuDien(); let con = c.zh; const o = []; for (const w of (c.tu || []).filter(w => /[\u4e00-\u9fff]/.test(w))) { const i = con.indexOf(w); if (i < 0) break; if (i) o.push(con.slice(0, i)); o.push(h('button.tu-cham', { type: 'button', onclick: e => { document.querySelectorAll('.tu-cham.mo').forEach(x => x.classList.remove('mo')); e.currentTarget.classList.add('mo'); const t = d.get(w), le = t ? [[w, t]] : [...w].map(z => [z, d.get(z)]).filter(x => x[1]); ra.replaceChildren(...le.map(([z, x]) => h('div', null, h('span.zh', { lang: 'zh-CN' }, z), h('span.py', null, x.py), h('span', null, x.vi || '')))); doc(w); } }, w)); con = con.slice(i + w.length); } o.push(con); return h('span.zh', { lang: 'zh-CN' }, o);
  }
  const doanChu = (p, ra) => h('div.doan-chu', null, p.hoi_thoai.map(c => h('p', null, h('b', null, c.nguoi), chuCham(c, ra))));
  function docPhan(ma, xong) {
    const p = phan(ma); if (!p) return xong(); const b = luot('doc', p), ten = 'Đọc: ' + p.ten, c = [hoi(b.nghia, ten, xong)];
    if (b.doan.length) c.push(t => { const ra = h('div.nghia-cham', { 'aria-live': 'polite' }, h('p.phu', null, 'Chạm vào từ chưa biết để xem âm và nghĩa.')); ve(dau(ten, 1, 3, xong), h('h1', null, 'Đọc cả đoạn'), doanChu(p, ra), ra, nut('Đọc xong, trả lời', t, 'chinh.rong')); }, hoi(b.doan.map(x => Object.assign(x, { tren: () => { const ra = h('div.nghia-cham'); return h('div', null, doanChu(p, ra), ra); } })), ten, xong));
    c.push(hoi(b.dien, ten, xong)); chuoi(c, T => ket('doc', p, T, t => t < .6 ? 'Đọc chậm lại, gặp từ lạ thì chạm vào xem rồi đọc lại cả câu.' : 'Lần sau thử đọc hết đoạn mà không chạm vào từ nào.', xong));
  }
  // ---------- viết
  /* ô chữ mễ: tô theo mẫu mờ, rồi giấu mẫu tự viết, rồi hiện mẫu lên so. App không chấm nét, người học tự so */
  function oViet(z) {
    const cv = h('canvas', { width: 640, height: 640, 'aria-label': 'Ô viết chữ ' + z }), mau = h('span.mau-chu', { lang: 'zh-CN', 'aria-hidden': 'true' }, z), o = h('div.o-viet', null, mau, cv), x = cv.getContext('2d'), net = []; let nay = null; const M = () => getComputedStyle(o).color;
    const ve1 = n => { x.strokeStyle = M(); x.lineCap = x.lineJoin = 'round'; for (let i = 1; i < n.length; i++) { x.lineWidth = 26 * (n[i][2] || .5) * 1.5; x.beginPath(); x.moveTo(n[i - 1][0], n[i - 1][1]); x.lineTo(n[i][0], n[i][1]); x.stroke(); } if (n.length === 1) { x.fillStyle = M(); x.beginPath(); x.arc(n[0][0], n[0][1], 10, 0, 7); x.fill(); } }, lai = () => { x.clearRect(0, 0, 640, 640); net.forEach(ve1); };
    const diem = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 640, (e.clientY - r.top) / r.height * 640, e.pointerType === 'pen' ? Math.max(.25, e.pressure) : .55]; };
    cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); net.push(nay = [diem(e)]); ve1(nay); }); cv.addEventListener('pointermove', e => { if (!nay) return; const z = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const k of z.length ? z : [e]) nay.push(diem(k)); lai(); }); ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { nay = null; }));
    return { el: o, xoa: () => { net.length = 0; lai(); }, lui: () => { net.pop(); lai(); }, mau: k => { o.dataset.mau = k; }, trong: () => !net.length };
  }
  function manChu(ds, ten, thoat) { return tiep => { let i = 0, dung = 0; const mot = () => {
    if (i >= ds.length) return tiep({ dung, tong: ds.length }); let lan1 = true; const { z, w } = ds[i], o = oViet(z), viec = h('p.phu'), nuts = h('div.hang'), chinh = h('div'); let buoc = 0;
    const hien = () => { o.mau(['to', 'an', 'so'][buoc]); viec.textContent = ['Tô theo chữ mờ một lần cho quen tay.', 'Mẫu đã giấu. Tự viết lại từ trí nhớ.', 'Mẫu hiện chồng lên chữ bạn. Thiếu nét, lệch bên nào thì thấy ngay.'][buoc]; nuts.replaceChildren(...(buoc < 2 ? [nut('Bỏ nét cuối', o.lui, 'nho'), nut('Xoá hết', o.xoa, 'nho')] : [])); chinh.replaceChildren(...(buoc === 0 ? [nut('Giấu mẫu, tự viết', () => { o.xoa(); buoc = 1; hien(); }, 'chinh.rong')] : buoc === 1 ? [nut('So với mẫu', () => { if (o.trong()) return bao('Viết chữ vào ô trước đã.'); buoc = 2; hien(); }, 'chinh.rong')] : [h('div.hang', null, nut('Viết đúng', () => { if (lan1) dung++; i++; mot(); }, 'chinh'), nut('Chưa, viết lại', () => { lan1 = false; o.xoa(); buoc = 0; hien(); }), nut('Bỏ qua', () => { i++; mot(); }, 'chu.nho'))])); };
    ve(dau(ten, i, ds.length + 1, thoat), h('p.hoi', null, `Viết chữ trong từ “${w.vi}”`), h('div.hang', null, EV.nghe(w.zh), h('span.py', null, w.py), h('span.zh.tu-giau', { lang: 'zh-CN' }, [...w.zh].map(c => c === z ? '＿' : c).join(''))), o.el, viec, nuts, chinh); hien(); doc(w.zh);
  }; mot(); }; }
  function manGo(ds, ten, thoat) { return tiep => { let i = 0, dung = 0; const mot = () => {
    if (i >= ds.length) return tiep({ dung, tong: ds.length }); const c = ds[i], kq = h('div', { role: 'status' }); let da = false; const qua = d => { if (d) dung++; i++; mot(); };
    const g = EV.oGo({ nhan: 'Xong', gui: v => { if (da) return; da = true; doc(c.zh); const ok = L.gonZh(v) === L.gonZh(c.zh); kq.replaceChildren(h('div.giai.' + (ok ? 'd' : 's'), null, h('b', null, ok ? 'Đúng như mẫu.' : 'Khác câu mẫu.'), h('ul.ds', null, cau(c)), ok ? null : h('p', null, 'Câu của bạn vẫn có thể đúng nếu chỉ khác cách nói. So từng chữ rồi tự chấm.')), ok ? nut('Tiếp', () => qua(1), 'chinh.rong') : h('div.hang', null, nut('Của tôi cũng đúng ý', () => qua(1)), nut('Tôi viết sai', () => qua(0)))); } });
    ve(dau(ten, i, ds.length, thoat), h('p.hoi', null, 'Tự viết câu này bằng tiếng Trung'), h('div.de-bai', null, c.vi), h('p.phu', null, 'Gõ pinyin không dấu rồi chọn chữ. Bấm Xong để so với câu mẫu.'), g.el, kq); if (matchMedia('(pointer:fine)').matches) g.vao.focus();
  }; mot(); }; }
  function vietPhan(ma, xong) { const p = phan(ma); if (!p) return xong(); const b = luot('viet', p), ten = 'Viết: ' + p.ten; chuoi([b.chu.length ? manChu(b.chu, ten, xong) : t => t(), hoi(b.ghep, ten, xong), b.go.length ? manGo(b.go, ten, xong) : t => t()], T => ket('viet', p, T, () => 'Chữ viết tay do bạn tự so với mẫu, app không chấm nét.', xong)); }
  // ---------- bài có sẵn (data/bai-san.js): nghe, đọc, viết được ngay, chưa học phần nào cũng làm được
  const BS = window.BAI_SAN || [], bai = ma => BS.find(b => b.ma === ma), nhuPhan = b => ({ ma: b.ma, ten: b.ten, hoi_thoai: b.cau }), hoiBai = (b, tren) => L.tron(b.hoi).map(q => ({ hoi: q.hoi, la: [q.dung].concat(q.sai), dung: q.dung, tren }));
  function ngheBai(ma, xong) { const b = bai(ma); if (!b) return xong(); const p = nhuPhan(b), ten = 'Nghe: ' + b.ten; chuoi([t => manDoan(p, ten, xong, 0, t), hoi(hoiBai(b, () => h('div.hang', null, nut([EV.loa(), 'Nghe lại'], () => phatDoan(b.cau, 1, () => {}), 'nho'), nut('Chậm', () => phatDoan(b.cau, .7, () => {}), 'nho'))), ten, xong), t => manDoan(p, ten, xong, 1, t)], T => ket('nghe', p, T, t => t < .6 ? 'Mai nghe lại bài này một lần, không nhìn chữ.' : 'Nghe thêm lần nữa rồi nói theo từng câu thì nhớ lâu hơn.', xong)); }
  function docBai(ma, xong) {
    const b = bai(ma); if (!b) return xong(); const p = nhuPhan(b), ten = 'Đọc: ' + b.ten, ra = () => h('div.nghia-cham', { 'aria-live': 'polite' }, h('p.phu', null, 'Chạm vào từ chưa biết để xem âm và nghĩa.'));
    chuoi([t => { const r = ra(); ve(dau(ten, 0, 3, xong), h('h1', null, b.ten), doanChu(p, r), r, b.la.length ? h('p.phu', null, 'Từ ngoài bài học: ', b.la.map((w, i) => [i ? '; ' : '', h('span.zh.nho-zh', { lang: 'zh-CN' }, w.zh), ` ${w.py}, ${w.vi}`])) : null, nut('Đọc xong, trả lời', t, 'chinh.rong')); }, hoi(hoiBai(b, () => { const r = ra(); return h('div', null, doanChu(p, r), r); }), ten, xong), t => manDoan(p, ten, xong, 1, t)], T => ket('doc', p, T, t => t < .6 ? 'Đọc lại một lượt, chạm vào từng từ chưa chắc.' : 'Lần sau thử đọc thành tiếng cả bài.', xong));
  }
  function vietBai(ma, xong) {
    const b = bai(ma); if (!b) return xong(); const ten = 'Viết: ' + b.ten, cu = (EV.KN().viet[ma] || {}).bai || [], ds = [], o = h('ol.bai-viet'), veDs = () => { o.replaceChildren(...ds.map((c, i) => h('li', null, h('span.zh', { lang: 'zh-CN' }, c), nut('Bỏ', () => { ds.splice(i, 1); veDs(); }, 'chu.nho', { 'aria-label': 'Bỏ câu ' + (i + 1) })))); soSanh.disabled = !ds.length; };
    const g = EV.oGo({ nhan: 'Thêm câu', gui: v => { ds.push(v.trim()); g.xoa(); veDs(); } }), soSanh = nut('Viết xong, so với bài mẫu', () => {
      const XET = ['Đủ ý đề bài hỏi', 'Mỗi câu đủ người và việc', 'Từ chỉ giờ đứng trước việc làm'], dat = new Set(); ve(dau(ten, 1, 2, xong), h('h1', null, 'So với bài mẫu'), h('h2', null, 'Bài của bạn'), h('ol.bai-viet', null, ds.map(c => h('li', null, h('span.zh', { lang: 'zh-CN' }, c)))), h('h2', null, 'Một cách viết'), h('ul.ds', null, b.viet.mau.map(c => cau(c))), h('p.phu', null, 'Khác bài mẫu vẫn có thể đúng. Tự đánh dấu những điều bài bạn làm được:'), XET.map((x, i) => h('div', null, h('label.gat', null, h('input', { type: 'checkbox', onchange: e => { if (e.target.checked) dat.add(i); else dat.delete(i); } }), x))), nut('Xong', () => { EV.ghiKN('viet', ma, { d: dat.size, n: XET.length, bai: ds.slice(0, 12) }); EV.ketThuc('Xong bài viết', h('p.phu', null, 'Bài của bạn được giữ lại, lần sau mở ra để viết hay hơn. Muốn có người sửa thì chép bài sang Claude hoặc ChatGPT.'), xong); }, 'chinh.rong'), nut('Chép bài để nhờ sửa', () => EV.chep(`Đề: ${b.viet.de}\nBài viết tiếng Trung của tôi (trình độ HSK ${Math.max(1, b.cap)}):\n${ds.join('\n')}\nHãy sửa lỗi, giải thích ngắn bằng tiếng Việt từng lỗi, rồi viết lại bản đúng.`), 'nho')); }, 'chinh.rong');
    ve(dau(ten, 0, 2, xong), h('h1', null, b.ten), h('div.de-bai', null, b.viet.de), h('p.phu', null, 'Gõ pinyin không dấu rồi chọn chữ, mỗi lần một câu. ', h('a', { href: '#bai-doc/' + ma }, 'Đọc bài cùng chủ đề'), ' trước nếu chưa biết viết gì.'), cu.length ? h('details', null, h('summary', null, 'Bài lần trước của bạn'), h('ol.bai-viet', null, cu.map(c => h('li', null, h('span.zh', { lang: 'zh-CN' }, c))))) : null, o, g.el, soSanh); veDs(); if (matchMedia('(pointer:fine)').matches) g.vao.focus();
  }
  const LAMB = { nghe: ngheBai, doc: docBai, viet: vietBai }; for (const k in LAMB) MAN['bai-' + k] = ma => { if (!bai(ma)) return toi('luyen/' + k); tap(1); LAMB[k](ma, () => toi('luyen/' + k)); };
  /* danh sách bài có sẵn cho màn Luyện */
  EV.baiSan = k => { if (!LAMB[k]) return []; const x = EV.KN()[k]; return [h('h3.tua-ds', null, 'Bài có sẵn', h('small', null, `${BS.filter(b => x[b.ma]).length}/${BS.length} bài đã làm`)), ...BS.map((b, i) => { const z = x[b.ma]; return EV.hangBai({ href: `#bai-${k}/${b.ma}`, xong: !!z, dau: h('span.stt', null, z ? EV.dauXong() : i + 1), ten: b.ten, phu: (b.cap ? 'HSK ' + b.cap : 'Nhập môn') + (z ? `, đúng ${z.d}/${z.n}` : k === 'viet' ? '' : `, ${b.cau.length} câu`) }); })]; };
  // ---------- bạn đang thiếu gì
  MAN.thieu = () => {
    const x = hs(), chuHan = s => (s || '').match(/[\u4e00-\u9fff]+/g) || [], hoc = daHoc(), san = new Set(window.HOC_LIEU.phan.flatMap(p => p.tu_vung.map(w => w.zh))), biet = new Set(hoc.flatMap(p => p.tu_vung.map(w => w.zh)).concat((x.tu_rieng || []).map(w => w.zh), ((x.lop || {}).rieng || []).flatMap(b => b.muc.flatMap(m => m.tu || chuHan(m.zh)))));
    const T = R.thieu({ go: window.GO, san, biet, kn: EV.KN() }), c0 = T.dang, TT = { chua: 'Chưa thử', yeu: 'Còn yếu', moi: 'Mới bắt đầu', on: 'Ổn' };
    const KIEM = { nghe: `Tệp mp3 có kèm lời, phim có phụ đề .srt, bài nghe HSK ${c0}`, noi: 'Đoạn hội thoại ngắn để nói theo', doc: `Bài đọc ngắn HSK ${c0} dạng PDF, Word hoặc txt`, viet: `Đề viết đoạn HSK ${c0} có bài mẫu` }, KY = { nghe: 'Nghe', noi: 'Nói', doc: 'Đọc', viet: 'Viết' };
    const yeu = T.ky.filter(k => k.tt === 'chua' || k.tt === 'yeu'), nay = T.cap[c0 - 1];
    ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, 'Bạn đang thiếu gì'), h('p', null, `Bạn đang ở HSK ${c0}. ` + (nay.coBai > nay.biet ? `App còn bài cho khoảng ${nay.coBai - nay.biet} từ bạn chưa học, học hết chỗ đó trước rồi hãy kiếm thêm.` : nay.thieu.length ? `Bài trong app đã học hết, còn ${nay.thieu.length} từ của cấp này phải kiếm thêm tài liệu.` : 'Từ của cấp này bạn đã đủ.') + (yeu.length ? ` Kỹ năng cần để ý: ${yeu.map(k => KY[k.k].toLowerCase()).join(', ')}.` : '')),
      h('h2', null, 'Bốn kỹ năng'), h('ul.ds.ds-thieu', null, T.ky.map(k => h('li', null, h('div.than', null, h('b', null, KY[k.k]), h('span.nhan.' + { chua: 'x', yeu: 'HONG', moi: 'CAN_ON', on: 'NAM' }[k.tt], null, TT[k.tt]), h('p.phu', null, (k.lan ? `${k.lan} lượt${k.ti == null ? '' : `, đúng ${Math.round(k.ti * 100)}%`}. ` : '') + 'Kiếm thêm: ' + KIEM[k.k] + '.')), h('a.nut.nho', { href: '#luyen/' + k.k }, 'Luyện')))),
      h('h2', null, 'Từ vựng theo cấp'), T.cap.map(c => h('section.the-cap', null, h('div.hang', null, h('b', null, 'HSK ' + c.c), h('span.phu', null, `biết ${c.biet}/${c.tong} từ`)), h('div.thanh', { role: 'img', 'aria-label': `${c.biet} trên ${c.tong}` }, h('i', { style: `width:${Math.round(c.biet / Math.max(1, c.tong) * 100)}%` })), h('p.phu', null, c.coBai ? `App có bài cho ${c.coBai} từ.` + (c.thieu.length ? ` Còn ${c.thieu.length} từ app chưa dạy.` : ' Đủ cả cấp.') : 'App chưa có bài cho cấp này. Cần danh sách từ và giáo trình HSK ' + c.c + '.'),
        c.thieu.length ? h('details', null, h('summary', null, `Xem ${Math.min(120, c.thieu.length)} từ còn thiếu`), h('div.tu-thieu', null, c.thieu.slice(0, 120).map(z => nut(z, () => doc(z), 'nho.zh', { title: (EV.so.tuDien().get(z) || {}).py || '' }))), nut('Chép danh sách', () => EV.chep(c.thieu.join('\n')), 'nho')) : null)),
      h('h2', null, 'Kiếm được rồi thì'), h('div.hai-o', null, h('a', { href: '#nguon' }, EV.hinh('chia-se'), h('small', null, h('b.nho-o', null, 'Kiếm ở đâu'), 'Đề mẫu, giáo trình, trang có nghĩa tiếng Việt')), h('a', { href: '#tha' }, EV.hinh('tha'), h('small', null, h('b.nho-o', null, 'Thả vào app'), 'App tự đọc, lọc chỗ lặp, bù vào phần thiếu'))));
  };
  // ---------- từ vựng, ngữ pháp
  function tuPhan(ma, xong) { const p = phan(ma); if (!p) return xong(); chuoi([hoi(luot('tu', p).hoi, 'Từ vựng: ' + p.ten, xong)], T => ket('tu', p, T, t => t < .6 ? 'Từ nào quên sẽ còn quay lại ở phần Ôn từ tới hạn.' : '', xong)); }
  function npPhan(ma, xong) {
    const p = phan(ma); if (!p) return xong(); const b = luot('np', p), ten = 'Ngữ pháp: ' + p.ten;
    chuoi([t => ve(dau(ten, 0, 2, xong), h('h1', null, 'Nhắc lại cách đặt câu'), h('ul.ds.nhac-np', null, p.buoc.map(s => h('li', null, h('div.than', null, h('b', null, s.tieu_de), h('p', null, s.noi_dung), s.vi_du && s.vi_du[0] ? h('div', null, h('span.zh', { lang: 'zh-CN' }, s.vi_du[0].zh), h('div.phu', null, s.vi_du[0].vi)) : null)))), (p.loi_hay_gap || []).length ? h('details', null, h('summary', null, 'Lỗi người Việt hay mắc'), h('ul', null, p.loi_hay_gap.map(x => h('li', null, x)))) : null, nut('Làm bài', t, 'chinh.rong')), hoi(b.ghep.concat(b.hu), ten, xong)], T => ket('np', p, T, t => t < .6 ? 'Mở lại phần học này trong Lộ trình, xem kỹ các bước rồi làm lại.' : '', xong));
  }
  const LAM = { nghe: nghePhan, doc: docPhan, viet: vietPhan, tu: tuPhan, np: npPhan };
  for (const k in LAM) { EV.kn[k] = LAM[k]; MAN['luyen-' + k] = ma => { if (!phan(ma)) return toi('luyen'); tap(1); LAM[k](ma, () => toi('luyen')); }; }
  /* phần nào luyện được kỹ năng nào: để màn Luyện và buổi hôm nay chọn. Nhớ lại vì phải ghép thử */
  const nho = {}; EV.renCo = (k, p) => { const c = k + p.ma; if (nho[c] == null) nho[c] = du(k, p); return nho[c]; };
  EV.renPhan = () => { const P = daHoc(); return Object.fromEntries(['nghe', 'doc', 'viet', 'np'].map(k => [k, P.filter(p => EV.renCo(k, p)).map(p => p.ma)])); }; EV.renTen = TEN;
})();
