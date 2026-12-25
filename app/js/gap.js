/* Ôn gấp (bộ Hazard). Phần đầu là luật thuần, có bài kiểm; phần sau là màn hình.
   hs().gap = {tu: ms bắt đầu, ngay: 'YYYY-MM-DD' ngày thi hoặc null, ok: {khoá: {d: số phiên liền đúng ngay lần đầu, t, sai}}, hz: 0..100, hz_t: ms, nghi: ms được học lại, phien: [{t, giay, n, dung}]}
   Khoá: 't:' + khoá thẻ từ, 'c:' + phần + '|' + mã câu, 'm:' + mảnh trong Lớp học.
   Luật giữ lịch thường: chỉ lần hỏi đầu trong phiên được ghi. Từ đã tới hạn thì chấm như ôn thường; chưa tới hạn mà đúng thì không đụng lịch; sai thì từ quay lại sớm. */
(function (g) {
  'use strict';
  const PHUT = 6e4, PHIEN = 10 * PHUT, NGHI = 5 * PHUT, CHAC = 2, DON = 40, MOI_PHIEN = 30, NGAY = 864e5;
  const ngayChu = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const moi = (ngay, t) => ({ tu: t, ngay: ngay || null, ok: {}, hz: 0, hz_t: t, nghi: 0, phien: [] });
  /* cuối ngày thi; chưa có ngày thi thì tính ba ngày tới */
  const han = (G, t) => { if (!G.ngay) return t + 3 * NGAY; const [y, m, d] = G.ngay.split('-').map(Number); return new Date(y, m - 1, d, 23, 59, 59).getTime(); };
  const conNgay = (G, t) => { if (!G.ngay) return null; const a = new Date(t); a.setHours(12, 0, 0, 0); const [y, m, d] = G.ngay.split('-').map(Number); return Math.round((new Date(y, m - 1, d, 12) - a) / NGAY); };
  const quaNgay = (G, t) => !!G.ngay && conNgay(G, t) < 0;
  /* Kho câu yếu. o = {the, tu: khoá → từ, phan, traLoi, baoSai, manh: [{khoa, zh, py, vi, m}], nho: thẻ → xác suất còn nhớ, ok, han, t} */
  function kho(o) {
    const ra = [], bo = new Set(o.baoSai || []), ok = o.ok || {}, co = new Set(), them = (k, x) => { if (!co.has(k)) { co.add(k); ra.push(Object.assign({ k }, x)); } }, coZh = new Set(), du = [];
    for (const [k, c] of Object.entries(o.the)) {
      const w = o.tu(k); if (!w) continue; const due = +new Date(c.due), quen = c.lapses || 0, nho = c.reps ? o.nho(c) : .3, x = { loai: 'tu', w, diem: (1 - nho) * 2 + Math.min(quen, 4) * .6 + (due <= o.t ? .5 : 0), vi: quen > 1 ? `đã quên ${quen} lần` : due <= o.t ? 'tới hạn ôn' : 'sắp quên' };
      if (due <= o.han || quen > 1 || (ok['t:' + k] && ok['t:' + k].d < CHAC)) { them('t:' + k, x); coZh.add(w.zh); } else du.push(['t:' + k, x]);
    }
    const cuoi = new Map(); for (const x of o.traLoi) { const k = x.phan + '|' + x.id, c = cuoi.get(k) || { sai: 0 }; if (!x.dung) c.sai++; if (!c.x || c.x.t <= x.t) c.x = x; cuoi.set(k, c); }
    for (const p of o.phan) for (const c of p.cau_hoi) {
      if (c.loai === 'kiem' || bo.has(c.id)) continue; const z = cuoi.get(p.ma + '|' + c.id), k = 'c:' + p.ma + '|' + c.id; if (!z) continue; const s = !z.x.dung, pv = z.x.muc === 'P', d = ok[k];
      if (s || pv || (d && d.d < CHAC)) them(k, { loai: 'cau', c, phan: p.ma, ten: p.ten, diem: (s ? 2 : 1) + Math.min(z.sai, 4) * .5, vi: s ? (z.sai > 1 ? `sai ${z.sai} lần` : 'lần gần nhất sai') : 'còn phân vân' });
    }
    for (const x of o.manh || []) if ((x.m < 2 || (ok['m:' + x.khoa] && ok['m:' + x.khoa].d < CHAC)) && !coZh.has(x.zh)) them('m:' + x.khoa, { loai: 'manh', w: x, diem: x.m ? 1 : 1.8, vi: 'chưa vững ở Lớp học' });
    /* ít câu yếu quá thì thêm từ dễ quên nhất cho đủ một phiên ngắn */
    if (ra.length < 8) du.sort((a, b) => b[1].diem - a[1].diem).slice(0, 20 - ra.length).forEach(([k, x]) => them(k, x));
    return ra;
  }
  /* thứ tự hỏi: chưa chắc trước, yếu hơn trước; trộn trong từng nhóm sáu câu cho khỏi đoán được */
  function xep(ds, ok, tron) {
    const d = x => (ok[x.k] || { d: 0 }).d, a = ds.slice().sort((x, y) => (d(x) >= CHAC) - (d(y) >= CHAC) || d(x) - d(y) || y.diem - x.diem || (x.k < y.k ? -1 : 1)), ra = []; for (let i = 0; i < a.length; i += 6) ra.push(...tron(a.slice(i, i + 6))); return ra;
  }
  const chac = (ds, ok) => ds.filter(x => (ok[x.k] || { d: 0 }).d >= CHAC).length;
  /* mọi câu từng nằm trong đợt này: câu yếu bây giờ cộng câu đã chắc */
  const dem = (ds, ok) => { const s = new Set(ds.map(x => x.k)), c = Object.keys(ok).filter(k => ok[k].d >= CHAC); c.forEach(k => s.add(k)); return { chac: c.length, tong: s.size }; };
  function ghi(G, k, dung, t) { const o = G.ok[k] || (G.ok[k] = { d: 0, t: 0, sai: 0 }); if (dung) o.d++; else { o.d = 0; o.sai++; } o.t = t; return o; }
  /* số phiên nên làm thêm hôm nay: mỗi câu cần đúng ở hai phiên khác nhau, chia đều cho số ngày còn lại */
  function nenLam(ds, G, t) { const con = ds.reduce((s, x) => s + Math.max(0, CHAC - (G.ok[x.k] || { d: 0 }).d), 0), n = conNgay(G, t); return con ? Math.min(4, Math.max(1, Math.ceil(con / MOI_PHIEN / ((n == null ? 2 : Math.max(0, n)) + 1)))) : 0; }
  /* thanh Hazard: học liền chừng 18 phút là đầy, sai nhiều thì đầy sớm hơn nhưng vẫn đủ một phiên trừ khi sai gần hết; nghỉ tay một phút trở lên thì hạ dần */
  const muc = (G, t) => conNghi(G, t) ? 100 : G.nghi ? 0 : Math.max(0, G.hz - Math.max(0, t - G.hz_t - PHUT) / PHUT * 20);
  const conNghi = (G, t) => Math.max(0, (G.nghi || 0) - t);
  function nong(G, giay, sai, lien, t) { const m = muc(G, t); G.nghi = 0; G.hz = Math.min(100, m + Math.min(giay, 45) / 1080 * 100 + (sai ? .8 : 0) + (sai && lien >= 3 ? 1.2 : 0)); G.hz_t = t; if (G.hz >= 100) G.nghi = t + NGHI; return G.hz; }
  /* chấm vào lịch ôn từ: null là không đụng */
  const chamThe = (dung, pv, due, t) => !dung ? 'Again' : due > t ? null : pv ? 'Hard' : 'Good';
  /* ra câu hỏi cho một từ: xem chữ chọn nghĩa, xem nghĩa chọn chữ, nghe chọn nghĩa */
  function deTu(w, tat, coTieng, r) {
    const kieu = ['nghia', 'chu', 'nghe'].filter(k => k !== 'nghe' || coTieng)[Math.floor(r() * (coTieng ? 3 : 2))], v = kieu === 'chu' ? 'zh' : 'vi', gan = x => (x[v].length - w[v].length) ** 2 + r() * 12, da = new Set([w.vi, w.zh]), sai = [];
    for (const x of tat.filter(x => x.zh !== w.zh && x.vi !== w.vi).map(x => [gan(x), x]).sort((a, b) => a[0] - b[0])) { if (da.has(x[1][v])) continue; da.add(x[1][v]); sai.push(x[1]); if (sai.length === 3) break; }
    return { kieu, hoi: kieu === 'chu' ? `"${w.vi}" là chữ nào?` : kieu === 'nghe' ? 'Nghe rồi chọn nghĩa' : 'Từ này nghĩa là gì?', chu: kieu === 'nghia' ? w.zh : '', nghe: kieu === 'nghe' ? w.zh : null, dung: w[v], sai: sai.map(x => x[v]), py: v === 'zh' ? Object.fromEntries([w, ...sai].map(x => [x.zh, x.py])) : {}, giai: `${w.zh} ${w.py}: ${w.vi}` };
  }
  g.GAP = { PHIEN, NGHI, CHAC, DON, ngayChu, moi, han, conNgay, quaNgay, kho, xep, chac, dem, ghi, nenLam, muc, conNghi, nong, chamThe, deTu };
})(window);

(function () {
  'use strict';
  if (!window.EV || !EV.h) return;
  const { h, nut, link, ve, doc, bao, toi, hs, luu, phan, PHAN, MAN, hinh, F } = EV, L = window.LOI, P = window.GAP, F_ = F.fsrs({ enable_fuzz: false });
  const G = () => hs() && hs().gap, nay = () => Date.now(), lop = () => hs().lop || { nam: {}, buoi: {} };
  const tatManh = () => { const N = lop().nam, m = new Map(); for (const b of EV.lopTat ? EV.lopTat() : []) for (const [k, c] of Object.entries(b.manh)) if (N[k] && !m.has(k)) { const v = ['nghe', 'doc'].map(z => N[k][z]).filter(Boolean); m.set(k, { khoa: k, zh: c.zh, py: c.py, vi: c.vi, m: v.length ? Math.min(...v.map(z => z.m)) : 1 }); } return [...m.values()]; };
  const layKho = (o, t = nay()) => { const x = hs(); return P.kho({ the: x.the, tu: EV.tuThe, phan: PHAN(), traLoi: x.tra_loi, baoSai: x.bao_sai, manh: tatManh(), nho: c => F_.get_retrievability(c, new Date(t), false), ok: o.ok, han: P.han(o, t), t }); };
  const chuNgay = o => { const n = P.conNgay(o, nay()); return n == null ? 'Chưa đặt ngày thi' : n < 0 ? 'Đã qua ngày thi' : n === 0 ? 'Thi hôm nay' : n === 1 ? 'Mai thi' : `Còn ${n} ngày tới hôm thi`; };
  const gio = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const thanh = m => h('div.hz' + (m >= 100 ? '.day' : m >= 60 ? '.nong' : ''), { role: 'meter', 'aria-label': 'Thanh Hazard', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(m)) }, h('i', { style: `width:${m}%` }));
  const oHz = m => h('div.o-hz', null, h('span', null, 'Thanh Hazard'), h('b', null, Math.round(m) + '%'), thanh(m));
  const ketThuc = () => { hs().gap = null; luu(); };
  /* thẻ ở đầu màn Hôm nay khi đang ôn gấp */
  EV.theGap = () => { const o = G(), t = nay(), ds = layKho(o, t), d = P.dem(ds, o.ok), ng = P.conNghi(o, t), n = P.nenLam(ds, o, t); return [h('h1', null, 'Ôn gấp'), h('p.phu', null, `${chuNgay(o)}. Đã chắc ${d.chac}/${d.tong} câu.`), oHz(P.muc(o, t)), ng ? link(`Đang nghỉ, còn ${gio(ng)}`, '#on-gap', 'chinh.lon') : ds.length ? nut(n ? 'Vào phiên 10 phút' : 'Ôn thêm một phiên', () => toi('gap-lam'), 'chinh.lon') : null, h('p', { style: 'margin:10px 0 0' }, h('a', { href: '#on-gap' }, 'Xem câu yếu và đổi ngày thi'))]; };
  /* bài dồn lại mà chưa bật: mời một lần mỗi ngày */
  EV.moiGap = n => { const x = hs(), hn = P.ngayChu(nay()); if (G() || n < P.DON || x.gap_tat === hn) return null; return h('section.moi-gap', null, EV.lv(null, 'gap'), h('div', null, h('b', null, `${n} từ đang dồn lại`), h('p', null, 'Bật Ôn gấp thì app chỉ hỏi chỗ yếu, mỗi phiên 10 phút, tạm gác bài mới.'), h('div.hang', null, link('Ôn gấp', '#on-gap', 'chinh'), nut('Để mai', () => { x.gap_tat = hn; luu(); EV.di(); }, 'chu')))); };
  /* gọi khi mở Hôm nay: qua ngày thi thì tự về lịch thường */
  EV.xetGap = () => { const o = G(); if (!o || !P.quaNgay(o, nay())) return null; const d = P.dem([], o.ok), n = o.phien.length; ketThuc(); return h('p.canh', null, `Qua ngày thi rồi nên app đã tắt Ôn gấp. Bạn làm ${n} phiên, chắc thêm ${d.chac} câu. Từ hôm nay học lại theo lịch thường.`); };
  const chonNgay = (ngay, f) => {
    const t = nay(), D = 864e5, N = n => P.ngayChu(t + n * D), ds = [[N(0), 'Hôm nay'], [N(1), 'Mai'], [N(3), '3 ngày nữa'], [N(7), '1 tuần nữa'], ['', 'Chưa rõ']], i = h('input', { type: 'date', id: 'ngay-thi', min: N(0), value: ngay || '', onchange: () => { if (i.value && i.value < N(0)) { bao('Ngày thi phải từ hôm nay trở đi.'); i.value = ngay || ''; return; } dat(i.value); } });
    const o = h('div.ngay-gap', { role: 'group', 'aria-label': 'Chọn nhanh' }, ds.map(([v, c]) => nut(c, () => { i.value = v; dat(v); }, 'nho'))), to = v => [...o.children].forEach((b, k) => b.setAttribute('aria-pressed', String(ds[k][0] === v))), dat = v => { ngay = v; to(v); f(v || null); }; to(ngay || '');
    return h('div.o', null, h('label', { for: 'ngay-thi' }, 'Ngày thi hoặc kiểm tra'), o, i);
  };
  let dongHo = 0; const nhip = f => { clearInterval(dongHo); const lan = EV.lan(); dongHo = setInterval(() => { if (lan !== EV.lan()) return clearInterval(dongHo); f(); }, 500); };
  const dongYeu = x => h('li', null, EV.nghe(x.loai === 'cau' ? x.c.nghe || x.c.dung : x.w.zh), h('div.than', null, x.loai === 'cau' ? [h('div', null, x.c.hoi), h('b', null, x.c.dung), h('span.phu', { style: 'display:block' }, `${x.ten}, ${x.vi}`)] : [h('div.zh', { lang: 'zh-CN' }, x.w.zh), h('span.py', null, x.w.py), h('div', null, x.w.vi), h('span.phu', null, x.vi)]));
  const coTieng = x => x.loai !== 'cau' || x.c.nghe || /[\u4e00-\u9fff]/.test(x.c.dung);
  const dong = x => { const e = dongYeu(x); if (!coTieng(x)) e.firstChild.remove(); return e; };
  MAN['on-gap'] = () => {
    const o = G(), t = nay();
    if (!o) {
      let ngay = null; const ds = layKho(P.moi(null, t), t);
      return ve(h('a.lui', { href: '#hom-nay' }, 'Hôm nay'), h('div.dau-gap', null, h('h1', null, 'Ôn gấp'), EV.lv('hz', 'gap')), ds.length ? [h('p', null, 'Dùng khi sắp thi hoặc bài dồn quá nhiều. App chỉ hỏi câu bạn hay sai và từ sắp quên, tạm gác bài mới.'),
        h('ul.luat-gap', null, h('li', null, h('b', null, '10 phút một phiên.'), ' Sai câu nào thì vài câu sau hỏi lại câu đó.'), h('li', null, h('b', null, 'Đúng ở hai phiên khác nhau'), ' mới tính là chắc.'), h('li', null, h('b', null, 'Thanh Hazard đầy thì nghỉ 5 phút.'), ' Học liền gần 20 phút là đầy, sai nhiều thì đầy sớm hơn.'), h('li', null, h('b', null, 'Qua ngày thi, app tự về lịch thường.'), ' Kết quả đã học giữ nguyên.')),
        chonNgay(null, v => { ngay = v; }), h('p.phu', null, `Đang có ${ds.length} câu cần ôn.`), nut('Bật Ôn gấp', () => { hs().gap = P.moi(ngay, nay()); luu(); toi('gap-lam'); }, 'chinh.lon')] : [h('p', null, 'Chưa có gì để ôn gấp. Học vài phần trước, câu nào sai hoặc sắp quên sẽ được gom vào đây.'), link('Về Hôm nay', '#hom-nay', 'chinh')]);
    }
    const ds = layKho(o, t), d = P.dem(ds, o.ok), n = P.nenLam(ds, o, t), hn = o.phien.filter(p => L.ngay(p.t) === L.ngay(t)), yeu = P.xep(ds, o.ok, a => a).filter(x => (o.ok[x.k] || { d: 0 }).d < P.CHAC), dang = P.conNghi(o, t) > 0, cho = h('b.dem-nguoc', null, gio(P.conNghi(o, t))), hz = h('div', null, oHz(P.muc(o, t))), ve2 = EV.lv(null, dang ? 'ngoi' : 'gap');
    const vao = nut(n ? 'Vào phiên 10 phút' : 'Ôn thêm một phiên', () => toi('gap-lam'), 'chinh.lon');
    ve(h('a.lui', { href: '#hom-nay' }, 'Hôm nay'), h('div.dau-gap', null, h('div', null, h('h1', null, dang ? 'Nghỉ tay 5 phút' : 'Ôn gấp'), h('p.phu', null, dang ? 'Thanh Hazard đầy rồi. Học tiếp lúc này nhớ kém, đứng dậy đi lại và uống nước đã.' : chuNgay(o) + '.')), ve2), dang ? h('div.nghi-gap', { role: 'timer' }, cho, h('span', null, 'nữa là vào lại được')) : hz, dang && EV.theMeo ? EV.theMeo() : null,
      dang ? null : ds.length ? vao : h('p', null, 'Không còn câu nào yếu. Bạn có thể tắt Ôn gấp để học tiếp bài mới.'),
      h('div.ba-so', { style: 'margin:22px 0' }, [[`${d.chac}/${d.tong}`, 'câu đã chắc'], [hn.length, 'phiên hôm nay'], [n, 'phiên nên làm thêm']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b)))),
      yeu.length ? [h('h2', null, 'Yếu nhất lúc này'), h('ul.ds', null, yeu.slice(0, 8).map(dong)), yeu.length > 8 ? h('p.phu', null, `Và ${yeu.length - 8} câu nữa.`) : null] : null,
      h('details', null, h('summary', null, 'Đổi ngày thi'), chonNgay(o.ngay, v => { o.ngay = v; luu(); bao(v ? chuNgay(o) + '.' : 'Đã bỏ ngày thi. Bao giờ xong thì bạn tự tắt.'); })),
      nut('Tắt Ôn gấp, về lịch thường', async () => { if (!await EV.hoiLai('Tắt Ôn gấp?', 'Kết quả đã học giữ nguyên, app trở lại lịch thường.', 'Tắt')) return; ketThuc(); toi('hom-nay'); bao('Đã về lịch thường.'); }, 'chu'));
    if (dang) nhip(() => { const c = P.conNghi(o, nay()); cho.textContent = gio(c); if (!c) { clearInterval(dongHo); EV.di(); bao('Nghỉ xong rồi, vào lại được.'); } });
    else nhip(() => { const m = P.muc(o, nay()), b = hz.querySelector('.hz'); if (b) { b.firstChild.style.width = m + '%'; hz.querySelector('b').textContent = Math.round(m) + '%'; } });
  };
  // ---------- một phiên
  MAN['gap-lam'] = () => {
    const o = G(); if (!o || P.conNghi(o, nay())) return toi('on-gap'); const x = hs(), ds = layKho(o); if (!ds.length) return toi('on-gap');
    const lan = EV.lan(), hang = P.xep(ds, o.ok, L.tron).map(z => ({ z, lai: 0 })), TU = ds.filter(z => z.w).map(z => z.w).concat(PHAN().filter(p => x.da_hoc[p.ma]).flatMap(p => p.tu_vung), window.HOC_LIEU.phan[0].tu_vung, window.HOC_LIEU.phan[1].tu_vung);
    let con = P.PHIEN, giayLam = 0, cham = nay(), truoc = nay(), lien = 0, dem = 0, dung1 = 0, xong = false; const saiDs = new Map(), dongHoEl = h('span.phu.gio-gap', { role: 'timer' }, gio(con));
    /* chỉ tính lúc đang nhìn màn hình và có động tay trong một phút */
    const nghe2 = () => { cham = nay(); }; addEventListener('pointerdown', nghe2, { passive: true }); addEventListener('keydown', nghe2);
    const chay = () => { let t0 = nay(); nhip(() => { const t = nay(), dt = Math.min(1500, t - t0); t0 = t; if (document.hidden || t - cham > 6e4) return; con -= dt; giayLam += dt / 1000; dongHoEl.textContent = con > 0 ? gio(con) : 'Câu cuối'; }); };
    const thoat = async () => { if (dem && !await EV.hoiLai('Dừng phiên này?', 'Các câu đã trả lời vẫn được ghi.', 'Dừng')) return; ketPhien(true); };
    const dauGap = () => h('div.dau-bai.dau-hz', null, nut(hinh('sai'), thoat, 'dong', { 'aria-label': 'Dừng phiên' }), thanh(P.muc(o, nay())), dongHoEl);
    function ketPhien(som) {
      if (xong) return; xong = true; clearInterval(dongHo); removeEventListener('pointerdown', nghe2); removeEventListener('keydown', nghe2); EV.phim(null);
      if (dem) { o.phien.push({ t: nay(), giay: Math.round(giayLam), n: dem, dung: dung1 }); if (o.phien.length > 200) o.phien.shift(); EV.KN().nk.push(nay()); luu(); } if (som) return toi('on-gap');
      const ng = P.conNghi(o, nay()), ds2 = layKho(o), d = P.dem(ds2, o.ok), ti = dem ? dung1 / dem : 1, sai = [...saiDs.values()];
      ve(h('div.xong-man', { style: 'padding-bottom:0' }, EV.lv(null, ng ? 'qua-tai' : ti >= .6 ? 'ket-lieu' : 'sai')), h('h1', null, ng ? 'Thanh Hazard đầy, dừng ở đây' : hang.length ? 'Hết 10 phút' : 'Hết câu cần ôn'), h('p', null, `Đúng ngay lần đầu ${dung1}/${dem} câu. Đã chắc ${d.chac}/${d.tong}.`), oHz(P.muc(o, nay())),
        sai.length ? [h('h2', null, 'Còn vấp'), h('ul.ds', null, sai.slice(0, 10).map(z => h('li', null, h('div.than', null, z.w ? [h('div.zh', { lang: 'zh-CN' }, z.w.zh), h('span.py', null, z.w.py), h('div', null, z.w.vi)] : [h('div', null, z.c.hoi), h('b', null, z.c.dung), h('p.phu', null, z.c.giai_thich || '')]))))] : h('p.phu', null, 'Không vấp câu nào.'), nut(ng ? 'Đi nghỉ 5 phút' : 'Xong', () => toi('on-gap'), 'chinh.rong'));
    }
    function tiep() {
      if (lan !== EV.lan() || xong) return; if (con <= 0 || !hang.length || P.conNghi(o, nay())) return ketPhien();
      const { z, lai } = hang.shift(), w = z.w, q = z.c ? { hoi: z.c.hoi, nghe: z.c.nghe, chu: '', dung: z.c.dung, sai: z.c.sai, py: z.c.py || {}, giai: z.c.giai_thich || '' } : P.deTu(w, TU, !!(window.AUDIO || {})[w.zh], Math.random), la = L.tron([q.dung, ...q.sai]); let da = false, pv = false; const duoi = h('div.duoi'), dap = h('div.dap'); truoc = nay();
      const tra = t => {
        if (da) return; da = true; EV.phim(null); const T = nay(), dg = t === q.dung, lanDau = !lai; lien = dg ? 0 : lien + 1; gat.remove(); kb.remove();
        [...dap.children].forEach((b, k) => { b.disabled = true; if (la[k] === q.dung) b.classList.add('dung'); else if (la[k] === t) b.classList.add('sai'); });
        if (lanDau) { dem++; if (dg) dung1++; P.ghi(o, z.k, dg && !pv, T);
          if (z.loai === 'cau') x.tra_loi.push({ id: z.c.id, phan: z.phan, t: T, dung: dg ? 1 : 0, muc: t == null ? 'K' : pv ? 'P' : 'C', chon: t == null ? '' : t, gap: 1 });
          else if (z.loai === 'tu') { const k = z.k.slice(2), c = x.the[k], m = c && P.chamThe(dg, pv, +new Date(c.due), T); if (m) x.the[k] = F_.repeat(c, new Date(T))[F.Rating[m]].card; }
          else L.capNhatNam(lop().nam, { manh: w.khoa, ki: q.nghe ? 'nghe' : 'doc', m: 1, dung: dg ? 1 : 0, t: T }); }
        if (!dg) { saiDs.set(z.k, z); if (lai < 3) hang.splice(Math.min(hang.length, 4), 0, { z, lai: lai + 1 }); } else if (lai) saiDs.delete(z.k);
        P.nong(o, (T - truoc) / 1000, !dg, lien, T); luu(); const m = P.muc(o, T), th = document.querySelector('.dau-hz .hz'); if (th) { th.replaceWith(thanh(m)); }
        if (w && !q.nghe) doc(w.zh); const nt = nut(P.conNghi(o, T) || con <= 0 ? 'Xem kết quả' : 'Tiếp', tiep, 'chinh.rong');
        duoi.replaceChildren(h('div.giai.' + (dg ? 'd' : 's'), { role: 'status' }, EV.lv(null, P.conNghi(o, T) ? 'qua-tai' : dg ? 'dung' : 'sai'), h('b', null, dg ? 'Đúng.' : 'Đáp án: ' + q.dung), h('p', null, q.giai), !dg && lai < 3 ? h('p.phu', null, 'Vài câu nữa hỏi lại.') : null), nt, z.c ? nut('Báo câu này sai', e => { x.bao_sai.push(z.c.id); delete o.ok[z.k]; for (let i = hang.length; i--;) if (hang[i].z.k === z.k) hang.splice(i, 1); luu(); e.target.replaceWith(h('p.phu', null, 'Đã ghi, sẽ không hỏi lại câu này.')); }, 'chu.nho') : ''); nt.focus();
      };
      const zhR = /[\u4e00-\u9fff]/; dap.append(...la.map((t, k) => nut([h('span.so', null, k + 1), h('span', null, zhR.test(t) ? h('span.zh', { lang: 'zh-CN' }, t) : t, q.py[t] && h('span.py', null, q.py[t]))], () => tra(t))));
      const gat = h('label.gat', null, h('input', { type: 'checkbox', onchange: e => { pv = e.target.checked; } }), 'Tôi phân vân'), kb = nut('Không biết', () => tra(null), 'rong');
      ve(dauGap(), h('p.hoi', null, q.hoi), q.chu ? h('div.the.the-gap', null, h('div.zh', { lang: 'zh-CN' }, q.chu)) : null, q.nghe ? h('div.hang', null, nut([EV.loa(), 'Nghe lại'], () => doc(q.nghe))) : null, dap, gat, kb, duoi, EV.goiPhim(['1 tới 4', 'chọn'], ['0', 'không biết'], ['Enter', 'câu tiếp'], ['Esc', 'dừng'])); if (q.nghe) doc(q.nghe);
      EV.phim(e => { if (da) return; if (/^[1-4]$/.test(e.key) && la[e.key - 1]) tra(la[e.key - 1]); else if (e.key === '0') tra(null); });
    }
    /* mở phiên: Vệ gạt Hazard Trigger rồi vào câu đầu; chạm là qua luôn */
    const vao = () => { if (lan !== EV.lan() || giayLam || vao.r) return; vao.r = 1; cham = nay(); chay(); tiep(); };
    if (QD.giam()) return vao(); ve(h('button.mo-gap', { type: 'button', onclick: vao, 'aria-label': 'Vào phiên ôn gấp' }, EV.lv(null, 'kich-hoat'), h('b', null, 'Ôn gấp'), h('span', null, `10 phút, ${ds.length} câu yếu`))); setTimeout(vao, 1900);
  };
})();
