/* Kho tổng hợp: đọc mọi tài liệu trong Sổ, gộp thành một kho, mỗi từ mỗi câu chỉ còn một lần.
   Phần đầu là luật thuần, có bài kiểm. Kho luôn tính lại được từ Sổ nên không lưu vào hồ sơ học; chỉ cất tạm kết quả đọc từng tài liệu (kho IndexedDB 'kho'). */
(function (g) {
  'use strict';
  const HAN = /[\u4e00-\u9fff]/, gon = z => z.replace(/[^\u4e00-\u9fff\d]/g, '');
  /* cùng một câu dù khác dấu câu, 她/他, 您/你, 儿 ở cuối tiếng, hay từ cảm thán cuối câu. Từ lẻ thì không gộp 她 với 他: nghĩa khác nhau */
  const khoa = z => { const k = gon(z).replace(/([点会玩哪这那事孩块画空门])儿/g, '$1'); return k.length > 3 ? k.replace(/她/g, '他').replace(/您/g, '你').replace(/[啊呀哦哈嘛]$/, '') : k; };
  /* lời dẫn của đề thi và trang bìa, đề nào cũng có */
  const RAC = /汉办|孔子学院|听力考试|阅读考试|听力材料|考试现在|每题听|请选出|答题卡|注意事项|共\d*题|\d+个题|欢迎参加|第[一二三四五六]部分|现在开始第|音乐.{0,3}\d*秒|渐弱|版权|试卷|样卷|水平考试|全部考试|考生|^注意[一二三]|^分[两三四]部分|^\d+题|考试分|根据.{0,8}(短文|对话|句子|图片)|^[一二三四五]听力$|^[一二三四五]阅读$|^[一二三四五]书写$/;
  const rac = z => { const k = gon(z); return !HAN.test(k) || RAC.test(k) || (k.length > 3 && new Set(k).size === 1) || k.length > 60; };
  const chuVi = v => v.toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
  /* nghĩa: bài học của app đứng đầu, rồi tới nghĩa nhiều tài liệu cùng ghi, rồi tới nghĩa gọn */
  function chonVi(ds, chuan) { if (chuan) return chuan; const n = new Map(); for (const v of ds) { const k = chuVi(v); if (!k) continue; const x = n.get(k) || { v, n: 0 }; x.n++; n.set(k, x); } const viet = x => /[ăâđêôơưàáảãạèẻẽẹéìỉĩịíòỏõọóùủũụúỳỷỹỵýầấẩẫậằắẳẵặềếểễệồốổỗộờớởỡợừứửữự]/i.test(x.v); return ([...n.values()].sort((a, b) => b.n - a.n || viet(b) - viet(a) || a.v.length - b.v.length)[0] || { v: '' }).v; }
  const PHU_DINH = /[不没别]/, HOI = /[吗呢]$|什么|哪|谁|怎么|几|多少/;
  /* docs: [{ id, ten, muc: [{ zh, py, vi }] }]; tra: { vi(k), py(zh, py), cap(zh) } */
  function gop(docs, tra) {
    const M = new Map(), dem = { doc: docs.length, manh: 0, lap: 0, gan: 0, rac: 0 };
    docs.forEach(d => d.muc.forEach(m => {
      dem.manh++; if (rac(m.zh)) { dem.rac++; return; } const k = khoa(m.zh); let e = M.get(k);
      if (e) dem.lap++; else M.set(k, e = { k, zh: m.zh, py: '', vs: [], nguon: [], ids: [], tt: M.size }); if (!e.ids.includes(d.id)) { e.ids.push(d.id); e.nguon.push(d.ten); }
      if (m.vi) e.vs.push(m.vi); if (m.py && !e.py) e.py = m.py; if (/[。！？!?]$/.test(m.zh) !== /[。！？!?]$/.test(e.zh) && /[。！？!?]$/.test(m.zh) === k.length > 3) e.zh = m.zh; /* câu thì giữ bản có dấu, từ thì giữ bản trơn */
    }));
    const ds = [...M.values()]; for (const e of ds) { e.vi = chonVi(e.vs, tra.vi(e.k)); e.py = tra.py(e.zh, e.py); e.cap = tra.cap(e.zh); delete e.vs; }
    /* câu gần giống (thêm bớt một hai chữ): giữ một câu để học, câu kia ghi kèm. Khác phủ định, câu hỏi hay con số thì là câu khác */
    const I = new Map(), doi = k => { const s = new Set(); for (let i = 1; i < k.length; i++) s.add(k.substr(i - 1, 2)); return s; }, so = k => (k.match(/[\d一二两三四五六七八九十百千]/g) || []).join('');
    for (const e of ds.filter(e => e.k.length >= 6).sort((a, b) => !!b.vi - !!a.vi || b.ids.length - a.ids.length || a.k.length - b.k.length || a.tt - b.tt)) {
      const A = doi(e.k), n = new Map(); for (const x of A) for (const y of I.get(x) || []) n.set(y, (n.get(y) || 0) + 1); let hop = null;
      for (const [y, c] of n) if (c / (A.size + y.sl - c) >= .7 && PHU_DINH.test(e.k) === PHU_DINH.test(y.e.k) && HOI.test(e.k) === HOI.test(y.e.k) && so(e.k) === so(y.e.k)) { hop = y.e; break; }
      if (hop) { (hop.gan = hop.gan || []).push(e.zh); e.theo = hop.k; dem.gan++; e.ids.forEach((id, i) => { if (!hop.ids.includes(id)) { hop.ids.push(id); hop.nguon.push(e.nguon[i]); } }); continue; }
      const o = { e, sl: A.size }; for (const x of A) { const l = I.get(x); l ? l.push(o) : I.set(x, [o]); }
    }
    const muc = ds.filter(e => !e.theo); return { muc, dem: Object.assign(dem, { con: muc.length, thieu: muc.filter(e => !e.vi || !e.py).length }) };
  }
  /* thứ tự dạy: dễ trước; gặp ở từ ba tài liệu trở lên thì kéo lên một bậc; còn lại theo thứ tự trong tài liệu, để từ và câu ví dụ đi liền nhau */
  const bac = e => e.cap + (e.k.length > 10 ? 1 : 0) - (e.ids.length >= 3 ? 1 : 0), xepHoc = ds => ds.slice().sort((a, b) => bac(a) - bac(b) || a.tt - b.tt);
  g.GOP = { khoa, rac, chonVi, gop, xepHoc };
})(window);

(function () {
  'use strict';
  if (!window.EV || !EV.so || !window.XEP) return;
  const { h, nut, link, ve, bao, hs, luu, MAN } = EV, G = window.GOP, X = window.XEP, HAN = /[\u4e00-\u9fff]/, PV = 1;
  const nho = (t, r) => EV.so.dat('kho', 'm:' + t.id, { v: PV, chu: t.chu.length, sua: t.sua, muc: r.muc.map(m => [m.zh, m.py, m.vi]) }).catch(() => {});
  let cu = { ky: '', kho: null }, dang = null;
  const tra = () => { const d = EV.so.tuDien(); return { vi: k => { const w = d.get(k); return w && w.vi || ''; }, py: (zh, py) => X.soPy(zh, py) || py || X.chuan(zh), cap: zh => { let c = 0; for (const w of X.cat(zh)) c = Math.max(c, +((d.get(w) || {}).cap) || (d.get(w) && d.get(w).phan ? 1 : 6)); return c; } }; };
  /* đọc cả Sổ, tài liệu nào đọc rồi thì lấy kết quả cũ; nghỉ giữa các tài liệu để màn hình không đứng */
  async function lay() {
    if (dang) await dang.catch(() => {}); return dang = (async () => {
      const ds = (await EV.so.cua()).filter(t => t.loai !== 'am' && HAN.test(t.chu || '')).sort((a, b) => a.t - b.t), ky = hs().id + ds.map(t => t.id + t.chu.length).join(); if (cu.ky === ky) return cu.kho; const docs = [];
      for (const t of ds) { let c = await EV.so.lay('kho', 'm:' + t.id); if (!c || c.v !== PV || c.chu !== t.chu.length) { const r = X.docChu(t.ten, t.chu); await nho(t, r); c = { muc: r.muc.map(m => [m.zh, m.py, m.vi]) }; await new Promise(ok => setTimeout(ok)); } docs.push({ id: t.id, ten: t.ten, muc: c.muc.map(([zh, py, vi]) => ({ zh, py, vi })) }); }
      const kho = G.gop(docs, tra()); kho.map = new Map(kho.muc.map(e => [e.k, e])); cu = { ky, kho }; return kho;
    })();
  }
  EV.kho = { lay, nho };
  // ---------- màn xem kho
  const so = n => n.toLocaleString('vi-VN'); let tim = '', loc = '';
  MAN.kho = async () => {
    const lan = EV.lan(), o = h('div'); ve(h('a.lui', { href: '#so' }, 'Sổ'), h('h1', null, 'Kho tổng hợp'), o); o.append(h('p.phu', { role: 'status' }, 'Đang đọc các tài liệu trong Sổ…')); let K; try { K = await lay(); } catch (e) { return o.replaceChildren(h('p.canh', null, 'Chưa đọc được Sổ. Đóng app mở lại rồi thử tiếp.')); } if (lan !== EV.lan()) return;
    if (!K.muc.length) return o.replaceChildren(h('p', null, 'Chưa có tài liệu nào có tiếng Trung. Thả tài liệu vào, app đọc rồi gộp lại ở đây.'), link('Thả tài liệu', '#tha', 'chinh'));
    const d = K.dem, dsO = h('div'), S = hs().lop || {}, hoc = new Set(EV.lopTat().flatMap(b => Object.values(b.manh)).map(m => G.khoa(m.zh))), cho = new Set((S.cho || []).map(m => G.khoa(m.zh))); let hien = 60;
    const LOC = [['', 'Tất cả', () => 1], ['tu', 'Từ', e => e.k.length <= 4 && !/[。！？!?]$/.test(e.zh)], ['cau', 'Câu', e => e.k.length > 4 || /[。！？!?]$/.test(e.zh)], ['nhieu', 'Gặp nhiều lần', e => e.ids.length > 1], ['thieu', 'Chưa có nghĩa', e => !e.vi || !e.py]];
    const veDs = () => { const f = LOC.find(x => x[0] === loc)[2], q = tim.trim().toLowerCase(), r = G.xepHoc(K.muc.filter(e => f(e) && (!q || e.zh.includes(q) || e.vi.toLowerCase().includes(q)))); if (loc === 'nhieu') r.sort((a, b) => b.ids.length - a.ids.length);
      dsO.replaceChildren(h('p.phu', null, `${so(r.length)} mục`), loc === 'thieu' && r.length ? EV.nhoNghia(r) : '', h('ul.ds', null, r.slice(0, hien).map(e => h('li', null, EV.nghe(e.zh), h('div.than', null, h('div.zh', { lang: 'zh-CN' }, e.zh), h('span.py', null, e.py), h('div', null, e.vi || 'Chưa có nghĩa'), h('span.phu', null, [e.ids.length > 1 ? `Gặp ở ${e.ids.length} tài liệu` : e.nguon[0], hoc.has(e.k) ? 'đã vào buổi học' : cho.has(e.k) ? 'đang chờ học' : ''].filter(Boolean).join(', ')), e.gan ? h('span.phu', { style: 'display:block' }, 'Gần giống: ', h('span', { lang: 'zh-CN' }, e.gan.slice(0, 3).join(' / '))) : '')))), r.length > hien ? nut('Xem thêm', () => { hien += 100; veDs(); }) : ''); };
    const hang = h('div.hang.cuon-ngang'), veLoc = () => hang.replaceChildren(...LOC.map(([k, t]) => nut(t, () => { loc = k; hien = 60; veLoc(); veDs(); }, 'nho', { 'aria-pressed': String(loc === k) }))); veLoc(); veDs();
    o.replaceChildren(h('div.ba-so', { style: 'margin:18px 0' }, [[so(d.doc), 'tài liệu'], [so(d.con), 'từ và câu'], [so(d.lap + d.gan), 'chỗ lặp đã gộp']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b)))),
      h('p', null, `App đọc được ${so(d.manh)} mảnh, còn lại ${so(d.con)} sau khi gộp chỗ trùng${d.rac ? ` và bỏ ${so(d.rac)} dòng lời dẫn, trang bìa` : ''}. Tệp gốc vẫn nằm nguyên trong Sổ.`), h('input', { type: 'search', placeholder: 'Tìm chữ Hán hoặc nghĩa', 'aria-label': 'Tìm trong kho', value: tim, oninput: e => { tim = e.target.value; hien = 60; veDs(); } }), hang, dsO);
  };
  EV.theKho = () => { const o = h('div'); lay().then(K => { if (K.muc.length) o.append(h('a.vao-cd', { href: '#kho' }, EV.hinh('hanh-tinh'), h('span', null, 'Kho tổng hợp', h('small', null, `${so(K.dem.con)} từ và câu từ ${so(K.dem.doc)} tài liệu, đã gộp ${so(K.dem.lap + K.dem.gan)} chỗ lặp`)))); }).catch(() => {}); return o; };
})();
