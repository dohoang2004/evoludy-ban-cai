/* Mục Luyện: pinyin, nói, gõ chữ, chat. Kết quả ở đây để riêng, không trộn vào chẩn đoán phần hổng. */
(function () {
  'use strict';
  const { h, nut, link, ve, dau, nghe, doc, cau, bao, toi, hs, luu, phan, PHAN, MAN, tap } = window.EV, L = window.LOI, A = window.AMTHANH, PY = window.PINYIN, CH = window.CHAT, NS = 'http://www.w3.org/2000/svg';
  const KN = () => { const x = hs(), k = x.kn || (x.kn = { nk: [] }); for (const m of ['py', 'noi', 'go', 'chat', 'nghe', 'doc', 'viet', 'tu', 'np']) if (!k[m]) k[m] = {}; return k; };
  const ghi = (k, m, them) => { const o = KN(), c = o[k][m] || { lan: 0 }; o[k][m] = Object.assign(c, { t: Date.now(), lan: c.lan + 1 }, them); o.nk.push(Date.now()); if (o.nk.length > 2000) o.nk.splice(0, 500); luu(); };
  const nghin = x => L.gonZh(x);
  // ---------- pinyin có dấu
  const DAU = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', v: 'ǖǘǚǜ' };
  function coDau(am, t) { am = am.replace(/ü/g, 'v'); if (!t) return am.replace('v', 'ü'); let k = [...'aoe'].find(c => am.includes(c)); if (!k) k = [...am].filter(c => 'iuv'.includes(c)).pop(); if (!k) return am; const i = am.indexOf(k); return (am.slice(0, i) + DAU[k][t - 1] + am.slice(i + 1)).replace('v', 'ü'); }
  // ---------- hỏi nhanh: sai thì hỏi lại cuối lượt, không trừ điểm
  function hoiNhanh(ds, ten, xong, thoat) {
    const lan = EV.lan(), tong = ds.length, hang = ds.map(x => ({ x, lai: 0 })); let dung = 0, i = 0;
    const tiep = () => {
      if (lan !== EV.lan()) return; EV.phim(null); if (!hang.length) return xong({ dung, tong }); const { x, lai } = hang.shift(); let da = false; const duoi = h('div.duoi'), dap = h('div.dap');
      const kq = (d, chon) => { da = true; EV.phim(null); if (d && !lai) dung++; if (!d && lai < 2) hang.push({ x, lai: lai + 1 }); else i++;
        const nt = nut('Tiếp', tiep, 'chinh.rong'); duoi.replaceChildren(h('div.giai.' + (d ? 'd' : 's'), { role: 'status' }, EV.lv(null, d ? 'dung' : 'sai'), h('b', null, d ? 'Đúng.' : x.ghep ? 'Chưa đúng. Câu mẫu:' : 'Đáp án: ' + x.dung + (/[.!?。！？]$/.test(x.dung) ? '' : '.')), x.gt ? h('p', null, x.gt) : null, x.cau ? h('ul.ds', null, cau(x.cau)) : null, !d && lai < 2 ? h('p', null, 'Lát nữa hỏi lại câu này.') : null, !d && x.ngheSai && x.ngheSai[chon] ? h('div.hang', null, nut('Nghe đáp án', () => doc(x.nghe), 'nho'), nut('Nghe ' + chon, () => doc(x.ngheSai[chon]), 'nho')) : null), nt); nt.focus(); };
      if (x.ghep) {
        /* chạm mảnh để đưa lên hàng trả lời, chạm lần nữa để trả về */
        const tat = L.tron(x.ghep.concat(x.thua || [])).map((t, k) => ({ t, k })), chon = [], tren = h('div.hang-ghep', { 'aria-label': 'Câu bạn xếp' }), kho = h('div.kho-ghep'), kiem = nut('Kiểm', () => { if (da || !chon.length) return; const v = chon.map(m => m.t).join(''); [...tren.children, ...kho.children, kiem].forEach(b => { b.disabled = true; }); tren.classList.add(v === x.dung ? 'dung' : 'sai'); kq(v === x.dung, v); }, 'rong');
        const hien = () => { tren.replaceChildren(...chon.map((m, i) => nut(m.t, () => { chon.splice(i, 1); hien(); }, 'zh.manh-chu'))); kho.replaceChildren(...tat.map(m => nut(m.t, () => { chon.push(m); hien(); }, 'zh.manh-chu', { disabled: chon.includes(m) }))); kiem.disabled = !chon.length; };
        dap.append(h('div.ghep-cau', null, tren, kho, kiem)); hien(); EV.phim(e => { if (e.key === 'Backspace' && chon.length) { chon.pop(); hien(); } else if (/^[1-9]$/.test(e.key) && tat[e.key - 1] && !chon.includes(tat[e.key - 1])) { chon.push(tat[e.key - 1]); hien(); } });
      } else if (x.go) {
        let t = 0; const o = h('input', { type: 'text', id: 'go-py', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Gõ pinyin' }), xem = h('span.zh'), ds4 = [1, 2, 3, 4].map(k => nut(coDau('a', k), () => { t = k; vm(); o.focus(); }, null, { 'aria-label': 'Thanh ' + k }));
        const vm = () => { ds4.forEach((b, k) => b.setAttribute('aria-pressed', k + 1 === t)); const v = o.value.toLowerCase().replace(/[^a-zü]/g, ''); xem.textContent = v ? coDau(v, t) : ''; };
        o.addEventListener('input', () => { const m = o.value.match(/[1-4]/); if (m) { t = +m[0]; o.value = o.value.replace(/[1-4]/g, ''); } vm(); });
        const gui = e => { e && e.preventDefault(); if (da) return; const v = o.value.toLowerCase().replace(/[^a-zü]/g, '').replace('ü', 'v'); if (!v || !t) return bao(v ? 'Chọn thêm thanh.' : 'Gõ âm bạn nghe được.'); o.disabled = true; kq(v + t === x.go, coDau(v, t)); };
        dap.append(h('form', { onsubmit: gui }, h('div.o', null, h('label', { for: 'go-py' }, 'Âm bạn nghe được'), o), h('div.muc4', null, ds4), h('div.hang', { style: 'min-height:48px' }, xem), h('button.rong', { type: 'submit' }, 'Kiểm')));
      } else {
        const la = L.tron(x.la); const tra = t => { if (da) return; [...dap.children].forEach((b, k) => { b.disabled = true; if (la[k] === x.dung) b.classList.add('dung'); else if (la[k] === t) b.classList.add('sai'); }); kq(t === x.dung, t); };
        dap.append(...la.map((t, k) => nut([h('span.so', null, k + 1), h('span', { class: x.to ? 'zh' : null }, t)], () => tra(t)))); if (la.length === 4) dap.classList.add('doi');
        EV.phim(e => { if (/^[1-9]$/.test(e.key) && la[e.key - 1]) tra(la[e.key - 1]); });
      }
      ve(dau(ten, i, tong, thoat), h('p.hoi', null, x.hoi), x.tren ? x.tren() : null, x.de ? h('div.de-bai.zh', { lang: 'zh-CN' }, x.de) : null, x.nghe && h('div.hang', null, nut([EV.loa(), 'Nghe lại'], () => doc(x.nghe)), x.cau ? nut('Chậm', () => doc(x.nghe, null, .65), 'nho') : null), dap, duoi); if (x.nghe) doc(x.nghe); if (x.go) { const o = document.getElementById('go-py'); if (matchMedia('(pointer:fine)').matches) o.focus(); }
    }; tiep();
  }
  const ketThuc = (tieu, con, xong) => { EV.phim(null); ve(h('div.xong-man', null, EV.lv(null, 'xong-buoi'), h('h1', null, tieu), con), nut('Xong', xong, 'chinh.rong')); };
  // ---------- học pinyin
  const am = k => PY.am[k];
  function cauPy(b) {
    const ds = [], thanh = b.ma === 'P1' || b.ma === 'P10';
    for (const cap of L.tron(b.cap)) { const k = L.tron(cap)[0], la = L.tron(cap.filter(x => x !== k)).slice(0, 3).concat(k), ns = {}; la.forEach(x => { ns[am(x).p] = am(x).c; }); ds.push({ hoi: thanh ? 'Bạn nghe thanh nào?' : 'Bạn nghe âm nào?', nghe: am(k).c, la: la.map(x => am(x).p), dung: am(k).p, to: 1, ngheSai: ns }); }
    for (const c of L.tron(b.am).slice(0, 3)) ds.push({ hoi: 'Nghe rồi gõ lại, kèm thanh', nghe: am(c.a).c, go: c.a, dung: am(c.a).p });
    return ds.slice(0, 10);
  }
  /* khẩu hình trong bài: chọn âm nào thì hiện miệng và lưỡi của âm đó */
  function khauBai(b) { const ds = b.am.map(c => c.a).filter(a => EV.coKhau && EV.coKhau(a)); if (!ds.length || ['P1', 'P10'].includes(b.ma)) return null; const k = EV.khauHinh(ds[0]), sang = a => nn.forEach((n, i) => n.setAttribute('aria-pressed', ds[i] === a)), nn = ds.map(a => nut(am(a).p, () => { sang(a); k.doi(a); }, 'nho')); sang(ds[0]); return h('section.khau-bai', null, h('h2', null, 'Miệng và lưỡi đặt thế nào'), h('div.hang', null, nn), k); }
  function hocPy(ma, xong) {
    const b = PY.bai.find(x => x.ma === ma); if (!b) return toi('luyen'); const ten = 'Bính âm: ' + b.ten, dong = c => h('li', null, nghe(am(c.a).c), h('div.than', null, h('div.zh', null, am(c.a).p), h('span.phu', null, c.g)));
    ve(dau(ten, 0, 3, xong), h('h1', null, b.ten), b.y.map(t => h('p', null, t)), khauBai(b), h('ul.ds', null, b.am.map(dong), b.tu.map(t => h('li', null, nghe(t.zh), h('div.than', null, h('div.zh', { lang: 'zh-CN' }, t.zh), h('span.py', { style: 'display:block' }, 'Viết ' + t.py + ', đọc ' + t.doc), h('div', null, t.vi))))), nut('Bắt đầu luyện nghe', () => hoiNhanh(cauPy(b), ten, kq => {
      const ds = L.tron(b.am).slice(0, 3).map(c => ({ zh: am(c.a).c, py: am(c.a).p, vi: c.g, am: 1 })); let i = 0; const mot = () => i < ds.length ? manNoi(ds[i], `Đọc theo ${i + 1}/${ds.length}`, () => { i++; mot(); }, xong) : (ghi('py', ma, { d: kq.dung, n: kq.tong }), ketThuc(`Xong bài ${b.ten}`, h('p', null, `Nghe đúng ngay lần đầu ${kq.dung}/${kq.tong} câu.` + (kq.dung < kq.tong * .7 ? ' Âm này khó với người Việt, mai làm lại một lượt nữa.' : '')), xong)); mot();
    }, xong), 'chinh.rong'));
  }
  MAN.pinyin = ma => { tap(1); hocPy(ma, () => toi('luyen')); };
  // ---------- bảng âm
  const PAD = ['', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's'];
  MAN['bang-am'] = () => {
    const co = {}; for (const k in PY.am) (co[k.slice(0, -1)] = co[k.slice(0, -1)] || {})[k.slice(-1)] = PY.am[k]; let pd = 'b', moKhau = false; const luoi = h('div.luoi-am'), chon = h('div.chon-am', { 'aria-live': 'polite' });
    const dauAm = a => { const m = a.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/); return m ? m[1] : ''; };
    const mo = a => { chon.replaceChildren(h('div.zh', null, a.replace('v', 'ü')), h('div.muc4', null, [1, 2, 3, 4].map(t => { const x = co[a][t]; return nut([h('span.zh', { style: 'font-size:22px' }, coDau(a, t)), h('small', null, x ? x.c : 'ít gặp')], () => doc(x.c), null, { disabled: !x, 'aria-label': `${a} thanh ${t}` }); })), nut('Luyện đọc âm này', () => { const t = Object.keys(co[a])[0]; tap(1); manNoi({ zh: co[a][t].c, py: co[a][t].p, vi: '', am: 1 }, 'Bảng âm', () => toi('bang-am'), () => toi('bang-am')); }, 'nho'), EV.xemKhau ? EV.xemKhau(a + Object.keys(co[a])[0], moKhau) : ''); const kx = chon.querySelector('.khau-xoe'); if (kx) kx.addEventListener('toggle', () => { moKhau = kx.open; }); const t = Object.keys(co[a])[0]; doc(co[a][t].c); };
    const hien = () => { luoi.replaceChildren(...Object.keys(co).filter(a => dauAm(a) === pd).sort().map(a => nut(a.replace('v', 'ü'), () => mo(a), 'o-am'))); dsPd.forEach((b, i) => b.setAttribute('aria-pressed', PAD[i] === pd)); };
    const dsPd = PAD.map(p => nut(p || 'không có', () => { pd = p; hien(); }, 'nho', { 'aria-label': 'Phụ âm đầu ' + (p || 'không có') }));
    ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, 'Bảng âm pinyin'), h('p.phu', null, `${Object.keys(co).length} âm tiết. Chọn phụ âm đầu, rồi bấm vào âm để nghe.`), h('div.hang.phu-am', null, dsPd), chon, luoi); hien();
  };
  // ---------- nói: nghe mẫu, ghi âm, so đường giọng
  function veDuong(mau, toi) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 320 120'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Đường lên xuống của giọng mẫu và giọng bạn'); s.classList.add('duong');
    const net = (d, lop) => { if (!d) return; let p = '', m = true; for (const x of d) { if (!x) { m = true; continue; } p += (m ? 'M' : 'L') + (8 + x[0] * 304).toFixed(1) + ' ' + (60 - Math.max(-9, Math.min(9, x[1])) * 5.6).toFixed(1); m = false; } const e = document.createElementNS(NS, 'path'); e.setAttribute('d', p); e.setAttribute('class', lop); s.append(e); };
    net(mau, 'mau'); net(toi, 'toi'); return s;
  }
  function manNoi(c, ten, xong, thoat, o) {
    o = o || {}; const lan = EV.lan(), kq = h('div'), nhanh = window.SpeechRecognition || window.webkitSpeechRecognition; let may = null, mau = null, xem = o.giau ? false : true;
    A.tai(c.zh).then(b => { mau = b && A.duong(A.ve16(b)); if (mau && !kq.childNodes.length) kq.replaceChildren(veDuong(mau), h('p.phu', null, 'Đường này là giọng mẫu lên xuống ra sao.')); }).catch(() => {});
    const nGhi = nut('Ghi âm', async () => {
      if (may) { nGhi.disabled = true; may.dung(); return; }
      try { may = await A.ghi(); } catch (e) { may = null; return bao(e.message === 'khong-co' ? 'Trình duyệt này không ghi âm được ở đây. Mở app bằng tệp Mo Evoludy.cmd rồi thử lại.' : 'Chưa dùng được micro. Hãy cho phép micro trong trình duyệt.'); }
      if (lan !== EV.lan()) { may.dung(); return; } nGhi.textContent = 'Dừng'; nGhi.classList.add('dang-ghi'); kq.replaceChildren(h('div.dang-nghe', null, EV.lv(null, 'nghe'))); const r = await may.xong; may = null; nGhi.disabled = false; nGhi.classList.remove('dang-ghi'); nGhi.textContent = 'Ghi lại'; if (lan !== EV.lan()) return; if (!r) { kq.replaceChildren(); return bao('Ghi âm chưa được, thử lại nhé.'); }
      const d = A.duong(r.y); kq.replaceChildren(veDuong(mau, d), h('p.phu', null, d ? [h('span.chu-mau', null, 'Giọng mẫu'), ' và ', h('span.chu-toi', null, 'giọng bạn'), '. So chỗ lên, chỗ xuống; cao thấp hơn mẫu cả câu thì không sao.'] : 'Giọng nhỏ quá nên chưa vẽ được. Nói gần micro hơn.'), h('div.hang', null, nut('Nghe tôi', () => new Audio(r.url).play(), 'nho'), nut('Nghe mẫu', () => doc(c.zh), 'nho')));
    }, 'chinh');
    const ra = h('p.phu', { role: 'status' }), nMay = nhanh && !c.am ? nut('Máy nghe thử', async () => {
      const D = EV.DL(); if (!D.cho_noi) { if (!await EV.hoiLai('Dùng nhận giọng nói?', 'Để chép lời, trình duyệt gửi giọng nói của bạn tới dịch vụ nhận giọng của hãng làm trình duyệt.', 'Đồng ý')) return; D.cho_noi = true; luu(); }
      const r = new nhanh(); r.lang = 'zh-CN'; r.maxAlternatives = 3; ra.textContent = 'Đang nghe…'; r.onresult = e => { const a = [...e.results[0]].map(x => x.transcript); ra.textContent = a.some(x => nghin(x) === nghin(c.zh)) ? 'Máy nghe đúng câu này.' : 'Máy nghe thành: ' + a[0]; }; r.onerror = e => { ra.textContent = e.error === 'not-allowed' ? 'Chưa cho phép dùng micro.' : 'Chưa nghe được, thử lại nhé.'; }; r.onend = () => { if (ra.textContent === 'Đang nghe…') ra.textContent = 'Chưa nghe được, thử lại nhé.'; }; r.start();
    }) : null;
    const chu = h('div.noi-chu'), hien = () => chu.replaceChildren(...(xem ? [h('div.zh', { lang: c.am ? null : 'zh-CN' }, c.am ? c.py : c.zh), c.am ? null : h('span.py', null, c.py), h('div', null, c.vi)] : [h('p.hoi', null, c.vi), nut('Hiện chữ', () => { xem = true; hien(); doc(c.zh); }, 'nho')]).filter(Boolean)); hien();
    ve(dau(ten, o.i || 0, o.n || 1, thoat), o.dau || null, chu, c.am && EV.xemKhau ? EV.xemKhau(Object.keys(PY.am).find(k => PY.am[k].c === c.zh && PY.am[k].p === c.py) || '') : null, h('div.hang', null, nut([EV.loa(), 'Nghe mẫu'], () => { xem = true; hien(); doc(c.zh); }), nGhi, nMay), ra, kq, nut(o.tiep || 'Nói xong, tiếp', xong, 'rong')); if (!o.giau) doc(c.zh);
  }
  function noiPhan(ma, xong) {
    const p = phan(ma), ht = p.hoi_thoai || [], cs = (p.luyen_noi || []).slice(0, 3); let i = 0; const thoat = xong;
    const nt = () => i < cs.length ? manNoi(cs[i], 'Nói theo: ' + p.ten, () => { i++; nt(); }, thoat, { i, n: cs.length }) : ht.length >= 2 ? vai() : het();
    const het = () => { ghi('noi', ma); ketThuc('Xong lượt nói', h('p', null, 'Phần nói không bị chấm điểm. Mỗi lượt chỉ cần dám nói thành tiếng.'), xong); };
    const vai = () => ve(dau('Đóng vai: ' + p.ten, 0, ht.length, thoat), h('h1', null, 'Đóng vai'), h('p', null, 'App đọc vai kia, bạn nói vai của mình. Trước mỗi câu bạn chỉ thấy nghĩa, bí thì bấm Hiện chữ.'), h('ul.ds', null, ht.map(c => cau(c))), h('div.hang', null, nut('Tôi là A', () => dien('A', 0), 'chinh'), nut('Tôi là B', () => dien('B', 0), 'chinh')), nut('Bỏ qua đóng vai', het, 'chu.rong'));
    const dien = (v, k) => { if (k >= ht.length) return het(); const c = ht[k]; if (c.nguoi !== v) { const lan = EV.lan(); ve(dau('Đóng vai: ' + p.ten, k, ht.length, thoat), h('div.bong.ho', null, h('div.zh', { lang: 'zh-CN' }, c.zh), h('span.py', null, c.py), h('div.phu', null, c.vi)), h('div.hang', null, nut([EV.loa(), 'Nghe lại'], () => doc(c.zh))), nut('Tới lượt tôi', () => dien(v, k + 1), 'chinh.rong')); if (lan === EV.lan()) doc(c.zh); } else manNoi(c, 'Đóng vai: ' + p.ten, () => dien(v, k + 1), thoat, { i: k, n: ht.length, giau: 1, tiep: 'Tôi nói rồi, tiếp' }); };
    nt();
  }
  MAN.noi = ma => { if (!phan(ma)) return toi('luyen'); tap(1); noiPhan(ma, () => toi('luyen')); };
  // ---------- bộ gõ pinyin
  let TD = null;
  function tuDien() {
    if (TD) return TD; const am = new Map(), tat = new Map(), them = (m, k, x) => { const a = m.get(k); if (a) a.push(x); else m.set(k, [x]); };
    for (const d of window.GO) { const [z, y, q] = d.split('|'), k = y.replace(/ /g, ''), x = { z, k, q: +q }; them(am, k, x); if (z.length > 1) them(tat, y.split(' ').map(s => s[0]).join(''), x); }
    for (const p of window.HOC_LIEU.phan) for (const w of p.tu_vung) { const y = w.py.normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').trim(), z = w.zh.replace(/[^\u4e00-\u9fff]/g, ''); if (!z) continue; const x = { z, k: y.replace(/ /g, ''), q: 1 }; them(am, x.k, x); if (y.includes(' ') && z.length > 1) them(tat, y.split(/ +/).map(s => s[0]).join(''), x); }
    for (const [z, k] of [['你好', 'nihao'], ['明天见', 'mingtianjian'], ['这是', 'zheshi'], ['你累吗', 'nileima'], ['几点', 'jidian'], ['哪国人', 'naguoren'], ['拜拜', 'baibai'], ['哈哈', 'haha']]) them(am, k, { z, k, q: 2 }); them(tat, 'nh', { z: '你好', k: 'nihao', q: 0 });
    for (const m of [am, tat]) for (const a of m.values()) a.sort((x, y) => x.q - y.q); return TD = { am, tat, dai: Math.max(...[...am.keys()].map(k => k.length)) };
  }
  /* gợi ý chữ cho chuỗi pinyin không dấu: cả câu, rồi từ dài tới ngắn, rồi viết tắt chữ đầu */
  function goiY(s) {
    const { am, tat, dai } = tuDien(), ra = [], thay = new Set(), them = (z, n) => { if (!thay.has(z) && ra.length < 9) { thay.add(z); ra.push({ z, n }); } };
    const f = Array(s.length + 1).fill(null); f[0] = { g: 0, z: '' }; for (let i = 0; i < s.length; i++) if (f[i]) for (let l = 1; l <= dai && i + l <= s.length; l++) { const a = am.get(s.slice(i, i + l)); if (!a) continue; const g = f[i].g + 9 + Math.log(1 + a[0].q) - (a[0].z.length - 1) * 1.5; if (!f[i + l] || g < f[i + l].g) f[i + l] = { g, z: f[i].z + a[0].z }; }
    if (f[s.length]) them(f[s.length].z, s.length); (tat.get(s) || []).slice(0, 3).forEach(x => them(x.z, s.length));
    for (let l = Math.min(dai, s.length); l > 0; l--) (am.get(s.slice(0, l)) || []).slice(0, 6).forEach(x => them(x.z, l));
    if (!ra.length || !f[s.length]) { let n = 0; for (const [k, a] of am) if (k.startsWith(s) && n < 4) { them(a[0].z, s.length); n++; } } return ra;
  }
  function oGo(o) {
    const vao = h('input', { type: 'text', id: 'o-go', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: 'nihao', 'aria-label': 'Gõ pinyin rồi chọn chữ Hán' }), thanh = h('div.goi-y', { 'aria-label': 'Chữ gợi ý' }); let ds = [];
    const duoi = () => (vao.value.match(/[a-zü']+$/i) || [''])[0], lay = () => duoi().toLowerCase().replace(/ü/g, 'v').replace(/'/g, '');
    const chon = x => { const d = duoi(), giu = vao.value.slice(0, vao.value.length - d.length); vao.value = giu + x.z + d.replace(/'/g, '').slice(x.n); hien(); vao.focus(); };
    const hien = () => { const s = lay(); ds = s ? goiY(s) : []; thanh.replaceChildren(...ds.map((x, i) => nut([h('small', null, i + 1), x.z], () => chon(x), 'zh'))); if (/[à-ỹđ]/i.test(vao.value.normalize('NFC').replace(/ü/g, ''))) thanh.replaceChildren(h('span.phu', null, 'Bàn phím đang bật gõ tiếng Việt. Chuyển sang tiếng Anh rồi gõ lại.')); };
    const gui = () => { if (ds.length && lay()) { chon(ds[0]); if (lay()) return; } const v = vao.value.trim(); if (v) o.gui(v); };
    vao.addEventListener('input', e => { if (!e.isComposing) hien(); }); vao.addEventListener('compositionend', hien);
    vao.addEventListener('keydown', e => { if (e.isComposing) return; if (lay() && ds.length) { if (/^[1-9]$/.test(e.key) && ds[e.key - 1]) { e.preventDefault(); return chon(ds[e.key - 1]); } if (e.key === ' ') { e.preventDefault(); return chon(ds[0]); } } if (e.key === 'Enter') { e.preventDefault(); gui(); } });
    return { el: h('div.o-go', null, thanh, h('div.hang', { style: 'flex-wrap:nowrap' }, vao, nut(o.nhan || 'Gửi', gui, 'chinh'))), vao, dat: v => { vao.value = v; hien(); }, xoa: () => { vao.value = ''; hien(); }, chen: z => { const d = duoi(); vao.value = vao.value.slice(0, vao.value.length - d.length) + z; hien(); } };
  }
  function goPhan(ma, xong) {
    const p = phan(ma), ds = L.tron(p.tu_vung).slice(0, 5).concat((p.luyen_noi || []).slice(0, 2)), lan = EV.lan(); let i = 0, tot = 0;
    const mot = () => {
      if (lan !== EV.lan()) return; if (i >= ds.length) { ghi('go', ma, { d: tot, n: ds.length }); return ketThuc('Xong lượt gõ', h('p', null, `Gõ đúng ngay lần đầu ${tot}/${ds.length}.`), xong); }
      const c = ds[i], kq = h('div', { role: 'status' }); let sai = 0, da = false;
      const g = oGo({ nhan: 'Kiểm', gui: v => { if (da) return; if (nghin(v) === nghin(c.zh)) { da = true; if (!sai) tot++; doc(c.zh); const t = nut('Tiếp', () => { i++; mot(); }, 'chinh.rong'); kq.replaceChildren(h('div.giai.d', null, h('b', null, 'Đúng. '), h('span.zh', { lang: 'zh-CN' }, c.zh)), t); t.focus(); } else { sai++; kq.replaceChildren(h('div.giai.s', null, h('b', null, 'Chưa khớp.'), h('p', null, sai > 1 ? ['Cần: ', h('span.zh', { lang: 'zh-CN' }, c.zh)] : 'Xem lại pinyin, rồi chọn đúng chữ trong hàng gợi ý.'))); } } });
      ve(dau('Gõ chữ: ' + p.ten, i, ds.length, xong), h('p.hoi', null, c.vi), h('p', null, 'Bính âm: ', h('b', null, c.py)), i === 0 && !Object.keys(KN().go).length ? h('p.phu', null, 'Gõ pinyin không cần dấu, ví dụ nihao. Bấm chữ trong hàng gợi ý, hoặc phím cách để lấy chữ đầu. ü thì gõ v.') : null, g.el, kq); if (matchMedia('(pointer:fine)').matches) g.vao.focus();
    }; mot();
  }
  MAN.go = ma => { if (!phan(ma)) return toi('luyen'); tap(1); goPhan(ma, () => toi('luyen')); };
  // ---------- chat theo cảnh
  function chatCanh(ma, xong) {
    const c = CH.canh.find(x => x.ma === ma); if (!c) return toi('luyen'); const khung = h('div.chat', { role: 'log', 'aria-label': 'Cuộc trò chuyện' }), goi = h('div'), da = []; let k = 0, sai = 0, ten = ''; const lan = EV.lan(), moi = !(KN().chat[ma]);
    const g = oGo({ gui });
    const bong = (lop, zh, py, vi, them) => { const e = h('div.bong.' + lop, null, h('div.zh', { lang: 'zh-CN' }, zh), py ? h('span.py', null, py) : null, vi ? h('details', null, h('summary', null, 'Nghĩa'), vi) : null, them); khung.append(e); e.scrollIntoView({ block: 'end', behavior: 'smooth' }); return e; };
    const lay = s => s.replace('{ten}', ten || '朋友');
    const ho = () => { if (lan !== EV.lan()) return; const l = c.luot[k], zh = lay(l.zh), am = l.zh.replace(/^\{ten\}，/, ''); const b = bong('ho', zh, l.py, lay(l.vi)); b.append(nghe(am)); doc(am); viec(); };
    const viec = () => { const l = c.luot[k], tu = L.tron([...new Set(l.mau[0].tu)]); goi.replaceChildren(h('p.viec', null, h('b', null, 'Bạn cần: '), l.viec), moi || sai ? h('div.hang.tu-goi', null, tu.map(z => nut(z, () => g.chen(z), 'nho.zh'))) : null, h('div.hang', null, nut('Xem câu mẫu', () => { goi.append(h('ul.ds', null, l.mau.map(m => cau(m, nut('Dùng câu này', () => g.dat(m.zh), 'chu.nho'))))); }, 'chu.nho'))); };
    function gui(v) {
      const l = c.luot[k]; if (!l) return; if (!/[\u4e00-\u9fff0-9]/.test(v)) return bao('Gõ pinyin rồi chọn chữ Hán trong hàng gợi ý.');
      if (!L.hopCanh(v, l.khoa)) { sai++; bao('Chưa đúng ý cần nói: ' + l.viec + (sai > 1 ? '. Bấm Xem câu mẫu nhé.' : '.')); if (sai === 1) viec(); return; }
      const m = v.match(/我(?:叫|姓|是)([\u4e00-\u9fffA-Za-z]{1,6})/); if (ma === 'K7' && k === 0 && m) ten = m[1].replace(/^叫/, ''); g.xoa(); const mau = l.mau[0], khac = !l.mau.some(x => nghin(x.zh) === nghin(v));
      bong('toi', v, '', '', khac ? h('div.phu', null, 'Mẫu: ' + mau.zh) : null); da.push({ v, mau, sai }); k++; sai = 0; goi.replaceChildren(h('p.phu', null, c.ho + ' đang nhập…'));
      setTimeout(() => { if (lan !== EV.lan()) return; if (k < c.luot.length) return ho(); ghi('chat', ma, { d: da.filter(x => !x.sai).length, n: da.length }); g.el.remove(); goi.replaceChildren(h('p', null, h('b', null, `Xong cuộc trò chuyện. `), `${da.filter(x => !x.sai).length}/${da.length} tin gửi được ngay lần đầu.`), nut('Xong', xong, 'chinh.rong')); goi.scrollIntoView({ block: 'end' }); }, 700);
    }
    ve(dau('Chat với ' + c.ho, 0, 1, xong), h('h1', null, c.ten), h('p.phu', null, c.bat), khung, goi, g.el); const td = document.querySelector('.thanh'); if (td) td.remove(); ho();
  }
  MAN.chat = ma => { tap(1); chatCanh(ma, () => toi('luyen')); };
  // ---------- cách nhắn tin
  MAN['nhan-tin'] = () => {
    const ks = CH.kieu; ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, 'Nhắn tin kiểu người Trung'), h('p.phu', null, `${ks.length} câu hay gặp trong tin nhắn, kèm lúc nên dùng.`), nut('Thử 6 câu', () => { tap(1); hoiNhanh(L.tron(ks).slice(0, 6).map(x => ({ hoi: `Khi nào nhắn "${x.zh}"?`, nghe: x.zh, dung: x.khi, la: [x.khi, ...L.tron(ks.filter(y => y !== x)).slice(0, 2).map(y => y.khi)], gt: x.zh + ': ' + x.vi + '.' })), 'Nhắn tin', kq => ketThuc(`Đúng ${kq.dung}/${kq.tong}`, null, () => toi('nhan-tin')), () => EV.di()); }, 'chinh'), h('ul.ds', null, ks.map(x => cau(x, h('span.phu', null, x.khi)))));
  };
  MAN['chat-ai'] = () => {
    const daHoc = PHAN().filter(p => hs().da_hoc[p.ma]), tu = daHoc.flatMap(p => p.tu_vung.map(w => w.zh)); const lenh = `Bạn đóng vai một người bạn Trung Quốc nhắn tin với tôi. Tôi là người Việt mới học tiếng Trung.\nCách chơi: bạn nhắn trước, mỗi lần một câu ngắn bằng chữ Hán, kèm pinyin ở dòng dưới. Chờ tôi trả lời rồi mới nhắn tiếp. Tôi sai thì sửa ngắn bằng tiếng Việt trong ngoặc, rồi nói tiếp, đừng giảng dài.\nChỉ dùng những từ tôi đã học, thêm nhiều nhất 1 từ mới mỗi tin và ghi nghĩa: ${tu.length ? [...new Set(tu)].join('、') : '你好、谢谢、再见、我、你、好、吗'}.\nSau 10 tin, liệt kê các lỗi tôi hay mắc và 5 từ nên ôn. Bắt đầu đi.`;
    ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, 'Chat tự do với AI'), h('p', null, `App chưa có AI bên trong nên không tốn tiền. Chép câu lệnh này, dán vào Claude hoặc ChatGPT. Lệnh đã giới hạn trong ${new Set(tu).size || 7} từ bạn học rồi.`), h('pre.lenh', null, lenh), nut('Chép câu lệnh', () => EV.chep(lenh), 'chinh'));
  };
  // ---------- trang chính
  let mucL = null; const LOAI_SAN = ['nghe', 'doc', 'viet'], CHINH = ['nghe', 'noi', 'doc', 'viet'], PHU = ['py', 'tu', 'np', 'go', 'chat'];
  MAN.luyen = x => {
    const k = KN(), daHoc = PHAN().filter(p => hs().da_hoc[p.ma]), ngayT = t => t ? new Date(t).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }) : '', duoc = c => c.can.every(m => hs().da_hoc[m]), nPy = PY.bai.filter(b => EV.xongPy(b.ma)).length, pyKe = PY.bai.find(b => !EV.xongPy(b.ma));
    const so = (t, x) => h('span.stt', null, x ? EV.dauXong() : t), trong = t => h('div.trong-khong', null, h('p', null, t), link('Mở lộ trình', '#ban-do')), ke = loai => { const ds = daHoc.filter(p => !EV.renTen[loai] || EV.renCo(loai, p)), p = ds.slice().sort((a, b) => ((k[loai][a.ma] || { t: 0 }).t - (k[loai][b.ma] || { t: 0 }).t))[0]; return p && h('div.dau-muc', null, EV.vongTron(ds.filter(p => k[loai][p.ma]).length, ds.length, 'nho'), h('div', null, h('b', null, p.ten), h('p.phu', null, k[loai][p.ma] ? 'Lâu chưa luyện nhất' : 'Chưa luyện lần nào')), link('Luyện', `#${EV.renTen[loai] ? 'luyen-' + loai : loai}/${p.ma}`, 'chinh')); }, theoPhan = loai => daHoc.length ? [ke(loai), ...EV.baiSan(loai), LOAI_SAN.includes(loai) ? h('h3.tua-ds', null, 'Theo phần bạn đã học') : null].concat(daHoc.filter(p => !EV.renTen[loai] || EV.renCo(loai, p)).map((p, i) => { const z = k[loai][p.ma]; return EV.hangBai({ href: `#${EV.renTen[loai] ? 'luyen-' + loai : loai}/${p.ma}`, xong: !!z, dau: so(i + 1, z), ten: p.ten, phu: z ? `${z.n ? `Đúng ${z.d}/${z.n}, ` : ''}${z.lan} lượt, gần nhất ${ngayT(z.t)}` : 'Chưa luyện' }); })) : LOAI_SAN.includes(loai) ? [...EV.baiSan(loai), h('p.phu.het-hang', null, 'Học xong một phần trong Lộ trình thì có thêm bài theo phần đó.')] : trong('Học xong một phần thì câu của phần đó mở ra ở đây.');
    const MUC = { py: ['Bính âm', 'Nghe ra và đọc đúng âm, thanh', () => [h('div.dau-muc', null, EV.vongTron(nPy, PY.bai.length, 'nho'), h('div', null, h('b', null, pyKe ? pyKe.ten : 'Đã xong cả bộ'), h('p.phu', null, pyKe ? 'Bài kế tiếp' : 'Làm lại bài nào cũng được')), pyKe ? link('Học', '#pinyin/' + pyKe.ma, 'chinh') : null), PY.bai.map((b, i) => { const z = k.py[b.ma]; return EV.hangBai({ href: '#pinyin/' + b.ma, xong: !!z, dau: so(i + 1, z), ten: b.ten, phu: z && z.n ? `Nghe đúng ${z.d}/${z.n}` : z ? 'Đã học' : '' }); }), h('a.vao-cd', { href: '#bang-am' }, EV.hinh('nghe'), h('span', null, 'Bảng âm', h('small', null, 'Chạm vào âm nào nghe âm đó'))), h('a.vao-cd', { href: '#khau-hinh' }, EV.hinh('luyen'), h('span', null, 'Khẩu hình', h('small', null, 'Xem miệng và lưỡi đặt thế nào, so hai âm hay lẫn')))]],
      nghe: ['Nghe', 'Nghe câu, nghe cả đoạn hội thoại, rồi chép lại đúng câu vừa nghe', () => theoPhan('nghe')], doc: ['Đọc', 'Đọc câu và đoạn chữ Hán không có phiên âm, bí từ nào chạm từ đó', () => theoPhan('doc')], viet: ['Viết', 'Viết tay chữ Hán, xếp câu, rồi tự viết cả câu', () => theoPhan('viet')],
      tu: ['Từ vựng', 'Nhìn chữ, nghe tiếng, nhớ nghĩa', () => [EV.soTu ? h('a.vao-cd', { href: '#the' }, EV.hinh('chuoi-ngay'), h('span', null, 'Ôn từ tới hạn', h('small', null, EV.soTu() ? `${EV.soTu()} từ đang chờ, app tự tính ngày ôn lại` : 'Hôm nay không có từ nào tới hạn'))) : null].concat(theoPhan('tu'))], np: ['Ngữ pháp', 'Nhắc lại cách đặt câu, xếp câu, điền chữ còn thiếu', () => theoPhan('np')],
      noi: ['Nói', 'Nói theo mẫu, xem đường giọng, đóng vai', () => theoPhan('noi')], go: ['Gõ', 'Gõ pinyin rồi chọn chữ, như bàn phím tiếng Trung thật', () => theoPhan('go')],
      chat: ['Chat', 'Người kia nhắn trước, bạn trả lời bằng chữ Hán', () => [CH.canh.map((c, i) => EV.hangBai({ href: '#chat/' + c.ma, xong: !!k.chat[c.ma], mo: !duoc(c), dau: so(i + 1, k.chat[c.ma]), ten: c.ten, phu: duoc(c) ? c.bat : 'Nên học trước: ' + c.can.filter(m => !hs().da_hoc[m]).map(m => phan(m).ten).join('; ') })), h('div.hai-o', null, h('a', { href: '#nhan-tin' }, EV.hinh('noi'), h('small', null, 'Nhắn tin kiểu người Trung')), h('a', { href: '#chat-ai' }, EV.hinh('goi-y'), h('small', null, 'Chat tự do với AI')))]] };
    if (MUC[x]) mucL = x; if (!mucL) mucL = daHoc.length ? 'nghe' : 'py';
    /* hàng trên bốn kỹ năng chính, hàng dưới phần nền và phần phụ; hai hàng dùng chung một chỗ hiện bài */
    const TT = CHINH.concat(PHU), moTa = h('p.phu'), ruot = h('div.ruot-luyen'), o = h('div.chon-o.to', { role: 'tablist', 'aria-label': 'Bốn kỹ năng' }), o2 = h('div.chon-phu', { role: 'tablist', 'aria-label': 'Phần nền và luyện thêm' });
    const hien = huong => { const i = CHINH.indexOf(mucL); if (i >= 0) o.style.setProperty('--i', i); o.classList.toggle('khong', i < 0); for (const b of [...o.children, ...o2.children]) b.setAttribute('aria-checked', b.dataset.m === mucL); moTa.textContent = MUC[mucL][1]; ruot.replaceChildren(...[MUC[mucL][2]()].flat(9).filter(Boolean)); if (huong && !QD.giam()) ruot.animate([{ opacity: 0, transform: `translateX(${huong * 28}px)` }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,.9,.1,1)' }); };
    const the = m => h('button', { type: 'button', role: 'tab', 'data-m': m, onclick: () => { if (m === mucL) return; const cu = TT.indexOf(mucL); mucL = m; hien(TT.indexOf(m) > cu ? 1 : -1); } }, MUC[m][0]); o.style.setProperty('--n', 4); o.append(...CHINH.map(the)); o2.append(...PHU.map(the)); hien(0);
    ve(h('div.hang.dau-luyen', null, h('h1', null, 'Luyện'), link('Bạn đang thiếu gì?', '#thieu', 'nho')), o, o2, moTa, ruot, h('h2', null, 'Thi thử và học thêm'), h('div.hai-o', null, h('a', { href: '#de' }, EV.hinh('viet'), h('small', null, h('b.nho-o', null, 'Đề luyện HSK'), 'HSK 1 và 2, mỗi lần một đề mới')), h('a', { href: '#nguon' }, EV.hinh('chia-se'), h('small', null, h('b.nho-o', null, 'Nguồn bên ngoài'), 'Đề mẫu chính thức, giáo trình mở'))), h('h2', null, 'Khi máy nằm ngang'), h('div.hai-o', null, h('a', { href: '#khung' }, EV.hinh('hom-nay'), h('small', null, h('b.nho-o', null, 'Khung từ'), 'Đặt trên bàn, từ cần ôn tự chạy')), h('a', { href: '#doi' }, EV.hinh('noi'), h('small', null, h('b.nho-o', null, 'Hai người'), 'Máy ở giữa, mỗi người một vai'))));
  };
  EV.hoiNhanh = hoiNhanh; EV.ketThuc = ketThuc; EV.ghiKN = ghi; EV.kn = { py: hocPy, noi: noiPhan, go: goPhan, chat: chatCanh }; EV.KN = KN; EV.goiY = goiY; EV.coDau = coDau; EV.oGo = oGo; EV.veDuong = veDuong;
  EV.tenKN = v => EV.renTen && EV.renTen[v.kieu] ? `${EV.renTen[v.kieu]}: ${(phan(v.ma) || {}).ten || ''}` : ({ py: 'Bính âm: ' + ((PY.bai.find(b => b.ma === v.ma) || {}).ten || ''), noi: 'Luyện nói: ' + ((phan(v.ma) || {}).ten || ''), go: 'Gõ chữ: ' + ((phan(v.ma) || {}).ten || ''), chat: 'Chat: ' + ((CH.canh.find(c => c.ma === v.ma) || {}).ten || '') })[v.kieu];
  EV.lyKN = { py: 'Nắm âm trước thì nghe và gõ đều dễ hơn.', noi: 'Nói thành tiếng, không chấm điểm.', go: 'Gõ được thì mới nhắn tin được.', chat: 'Dùng những gì vừa học vào một cuộc trò chuyện.', nghe: 'Nghe người khác nói mà không nhìn chữ.', doc: 'Đọc chữ Hán không có phiên âm.', viet: 'Viết được thì nhớ chữ lâu hơn.', np: 'Xếp câu cho đúng thứ tự tiếng Trung.' };
})();
