/* Lớp học: buổi học bảy phần như một lớp học thêm. Nội dung ở data/lop.js, kế hoạch ở docs/KE_HOACH_BETA.md.
   Kết quả nằm riêng ở hs().lop, không trộn vào chẩn đoán cũ. */
(function () {
  'use strict';
  const { h, nut, link, ve, bao, toi, hs, luu, MAN } = window.EV, L = window.LOI, A = window.AMTHANH, D = window.LOP, NS = 'http://www.w3.org/2000/svg';
  const LO = () => { const x = hs(); return x.lop || (x.lop = { nam: {}, buoi: {}, do_truoc: null }); };
  const rieng = () => (LO().rieng || []).map(window.XEP ? window.XEP.dung : x => x), tat = () => D.buoi.concat(rieng()), buoi = so => /^r\d+$/.test(so) ? rieng().find(b => b.so === so) : D.buoi.find(b => b.so === +so);
  EV.lopTat = tat;
  // ---------- tiếng: phát lần lượt nhiều câu, mỗi câu một giọng
  let am = null, luot = 0;
  function phat(ds, giong, toc) {
    const k = ++luot; if (am) am.pause(); const c = [].concat(ds).slice();
    const mot = () => { if (k !== luot || !c.length) return; const z = c.shift(), u = (giong && AUDIO[z + '#' + giong]) || AUDIO[z]; if (!u) { EV.doc(z, toc); if (c.length) setTimeout(mot, 700 + 330 * z.length); return; } am = new Audio(u); am.playbackRate = (toc || 1) * EV.cd('toc'); am.onended = () => setTimeout(mot, 450); am.play().catch(e => e.name !== 'AbortError' && bao('Chưa phát được âm thanh. Bấm nghe lại lần nữa.')); }; mot();
  }
  addEventListener('hashchange', () => { luot++; if (am) am.pause(); });
  const loaNut = (chu, f, lop) => nut([EV.loa(), chu], f, lop);
  // ---------- người trong lớp
  const NG = { ban: { ten: 'Minh', nen: '#7fb2c4', ao: '#2d5f78', da: '#f0c9a4', toc: '#2a2320', kieu: 'M24 42c0-16 9-24 24-24s24 8 24 24c-4-8-10-12-20-12-6 5-18 4-28 12z' },
    lan: { ten: 'Lan', nen: '#e0b07a', ao: '#a0483c', da: '#f3cfae', toc: '#33231c', kieu: 'M22 70c-4-34 2-54 26-54s30 20 26 54h-8c2-16 0-26-4-32-8 0-18-2-24-8-6 8-10 20-8 40z' },
    thay: { ten: 'Thầy Vương', nen: '#a9b995', ao: '#394a3a', da: '#e8bd97', toc: '#4a4643', kieu: 'M26 40c0-14 8-21 22-21s22 7 22 21c-3-6-6-9-9-10-9 2-19 2-26 0-3 1-6 4-9 10z', kinh: 1 },
    ba: { ten: 'Bà cụ', nen: '#c9a9b5', ao: '#6b4a63', da: '#eac3a2', toc: '#d8d6d2', kieu: 'M25 44c-1-15 8-22 23-22s24 7 23 22c-5-9-13-13-23-13s-18 4-23 13zM38 18a10 9 0 1 0 20 0 10 9 0 1 0-20 0z', gia: 1 } };
  NG.bs = Object.assign({}, NG.lan, { ten: 'Chị Hoà', nen: '#9cc3b4', ao: '#f4f6f4', kinh: 1 }); NG.khach = Object.assign({}, NG.ban, { ten: 'Khách mới', nen: '#d8a48f', ao: '#54407a', toc: '#6a3f22' }); NG.nam2 = Object.assign({}, NG.thay, { ten: 'Anh Hùng', nen: '#a5aecb', ao: '#22395c', toc: '#26201d', kinh: 0 });
  const GI = { ban: 'nam', thay: 'nam', lan: 'nu', bs: 'nu', nam2: 'nam', khach: 'nam' };
  const net = (t, o) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); return e; };
  EV.matNguoi = k => mat(k);
  function mat(k) {
    const n = NG[k], s = net('svg', { viewBox: '0 0 96 96', role: 'img', 'aria-label': n.ten, class: 'mat-nguoi' }), v = (d, w) => net('path', { d, fill: 'none', stroke: '#3a2c26', 'stroke-width': w || 2.4, 'stroke-linecap': 'round' });
    s.append(net('rect', { width: 96, height: 96, rx: 20, fill: n.nen }), net('path', { d: 'M12 96c0-17 14-24 36-24s36 7 36 24z', fill: n.ao }), net('path', { d: 'M40 62h16v12c0 5-16 5-16 0z', fill: n.da }));
    if (k === 'lan') s.append(net('path', { d: n.kieu, fill: n.toc })); s.append(net('ellipse', { cx: 48, cy: 48, rx: 21, ry: 23, fill: n.da })); if (k !== 'lan') s.append(net('path', { d: n.kieu, fill: n.toc })); else s.append(net('path', { d: 'M27 42c1-14 9-20 21-20s20 6 21 20c-8-1-16-5-20-10-5 6-13 9-22 10z', fill: n.toc }));
    s.append(v('M39 48v3', 4), v('M57 48v3', 4), v('M42 60c3 3.500 9 3.500 12 0')); if (n.kinh) s.append(net('path', { d: 'M31 45h14v10H31zM51 45h14v10H51zM45 48h6', fill: 'none', stroke: '#2b2b2b', 'stroke-width': 2 })); if (n.gia) s.append(v('M31 57c2 1 3 2 3 4', 1.4), v('M65 57c-2 1-3 2-3 4', 1.4)); return s;
  }
  const zh = (c, lon) => h('div', null, h('div.zh', { lang: 'zh-CN', style: lon ? 'font-size:38px' : null }, c.zh), h('span.py', null, c.py), h('div', null, c.vi));
  const bong = l => h('div.loi-noi', null, mat(l.ai), h('div.bong', null, h('div.hang', { style: 'margin:0;flex-wrap:nowrap' }, h('div.zh', { lang: 'zh-CN' }, l.zh), h('button.nghe', { type: 'button', 'aria-label': 'Nghe ' + l.zh, onclick: () => phat(l.zh, GI[l.ai]) }, EV.loa())), l.vi && h('details', null, h('summary', null, 'Xem nghĩa'), l.vi)));
  const dongCau = c => h('li', null, h('button.nghe', { type: 'button', 'aria-label': 'Nghe ' + c.zh, onclick: () => phat(c.zh) }, EV.loa()), h('div.than', null, zh(c)));
  const tiengViet = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f0-9]/g, '').replace(/[^a-z]/g, '');

  /* mỗi dạng nhận (việc, khung) và gọi khung.xong({dung, goi, tu}) khi làm xong. khung.do = đang đo, không chữa bài */
  const DANG = {
    loi(v, k) { k.ve(h('div.dau-lv', null, h('h1', null, v.tieu), EV.lv(null, v.lv || 'dung-cho')), v.noi.map(t => h('p', null, t)), v.cau && h('ul.ds', null, v.cau.map(dongCau)), k.tiep(v.tiep || 'Tiếp')); },
    nghe_thu(v, k) {
      const da = new Set(), t = k.tiep('Nghe hết rồi, tiếp'); t.disabled = true;
      k.ve(h('h1', null, v.tieu), h('p', null, v.noi), h('div.ba-nguoi', null, v.nguoi.map(n => { const b = nut([mat(n.k), h('span', null, n.ten)], () => { phat(n.nghe, n.giong); da.add(n.k); b.classList.add('da-nghe'); if (da.size === v.nguoi.length) t.disabled = false; }, 'o-nguoi'); return b; })), t);
    },
    chu(v, k) { k.ve(h('h1', null, v.tieu), h('div.ghep-chu', null, v.ghep.map((g, i) => [i ? h('span.dau-cong', null, '+') : null, h('div', null, h('span.zh', { lang: 'zh-CN' }, g), h('small', null, v.nghia[i]))]), h('span.dau-cong', null, '='), h('div.lon', null, h('span.zh', { lang: 'zh-CN' }, v.zh))), h('p', null, v.noi), k.tiep('Nhớ rồi')); },
    chon(v, k) {
      const la = L.tron([v.dung, ...v.sai]), dap = h('div.dap'), hien = t => /[\u4e00-\u9fff]/.test(t) ? h('span', null, h('span.zh', { lang: 'zh-CN' }, t), v.py && v.py[t] && h('span.py', null, v.py[t])) : h('span', null, t); let da = false;
      const tra = (t, b) => { if (da) return; da = true; [...dap.children].forEach((x, i) => { x.disabled = true; if (!k.do) { if (la[i] === v.dung) x.classList.add('dung'); else if (x === b) x.classList.add('sai'); } }); k.cham({ dung: t === v.dung ? 1 : 0 }, v.giai, t === v.dung ? 'Đúng.' : 'Chưa đúng. Đáp án: ' + v.dung); };
      dap.append(...la.map((t, i) => { const b = nut([h('span.so', null, i + 1), hien(t)], () => tra(t, b)); return b; })); if (k.do) dap.append(nut('Tôi không biết', () => tra(null), 'rong'));
      k.ve(v.tren || null, h('p.hoi', null, v.hoi), v.nghe && loaNut('Nghe lại', () => phat(v.nghe, v.giong)), dap, k.duoi); if (v.nghe) phat(v.nghe, v.giong);
      EV.phim(e => { if (/^[1-3]$/.test(e.key) && la[e.key - 1] && !da) tra(la[e.key - 1], dap.children[e.key - 1]); });
    },
    ai(v, k) {
      let da = false; const o = h('div.ba-nguoi', null, v.nguoi.map(n => { const b = nut([mat(n), h('span', null, NG[n].ten)], () => { if (da) return; da = true; [...o.children].forEach((x, i) => { x.disabled = true; if (v.nguoi[i] === v.dung) x.classList.add('dung'); else if (x === b) x.classList.add('sai'); }); k.cham({ dung: n === v.dung ? 1 : 0 }, v.giai, n === v.dung ? 'Đúng.' : 'Chưa đúng. Đang chào ' + NG[v.dung].ten.toLowerCase().replace('vương', 'Vương').replace('minh', 'Minh') + '.'); }, 'o-nguoi'); return b; }));
      k.ve(h('p.hoi', null, v.hoi), loaNut('Nghe lại', () => phat(v.nghe, v.giong)), o, k.duoi); phat(v.nghe, v.giong);
    },
    theo(v, k) { k.ve(h('p.phu', null, 'Nghe, rồi nói theo ba lần.'), h('div.noi-chu', null, zh(v.mau, 1)), h('p', null, v.meo), ghiAm(v.mau.zh, k), k.tiep('Nói xong ba lần', { dung: 1, tu: 1 })); phat(v.mau.zh); },
    mieng(v, k) {
      let goi = 0; const duoi = h('div.duoi'), g = v.goi && !k.do ? nut('Gợi ý', () => { goi = 1; g.replaceWith(h('p.canh', null, v.goi)); }) : null, may = ghiAm(v.mau.zh, k, 1);
      const xem = () => { phat(v.mau.zh); if (g) g.remove(); nhin.remove(); if (chiu) chiu.remove(); may.moMau();
        const HOI = ['Bạn nói ra được trước khi xem mẫu?', 'Bạn nói đúng ý như câu mẫu?', 'Nghe lại, bạn thấy gần giống giọng mẫu?'], tl = [null, null, null], n = nut('Tiếp', () => { const d = tl[0] && tl[1] ? 1 : 0; k.xong({ dung: d, goi, tu: 1, giong: tl[2] }); }, 'chinh.rong', { disabled: true });
        duoi.replaceChildren(h('div.mau-noi', null, h('p.phu', null, 'Câu mẫu'), zh(v.mau), v.khac.length ? h('p.phu', null, 'Nói thế này cũng được: ', v.khac.map(c => c.zh + ' (' + c.py + ')').join(', ')) : null), h('h3', null, 'Bạn tự chấm, thật lòng nhé'), ...HOI.map((t, i) => { const o = h('div.tu-cham', null, h('span', null, t), ...['Có', 'Chưa'].map((c, j) => nut(c, e => { tl[i] = !j; [...o.querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); n.disabled = tl.includes(null); }, 'nho', { 'aria-label': t + ' ' + c }))); return o; }), n); };
      const nhin = nut(k.do ? 'Tôi nói được rồi, xem mẫu' : 'Nói rồi, xem câu mẫu', xem, 'chinh.rong'), chiu = k.do ? nut('Tôi chưa biết nói', () => k.xong({ dung: 0 }), 'rong') : null;
      k.ve(h('div.tinh', null, mat(v.nguoi), h('p.hoi', null, v.tinh)), h('p.phu', null, 'Nói thành tiếng. Muốn nghe lại giọng mình thì bấm Ghi âm.'), may, g, nhin, chiu, duoi);
    },
    chep(v, k) {
      let da = false; const o = h('input', { type: 'text', id: 'chep', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false' });
      const gui = e => { e.preventDefault(); if (da) return; const s = tiengViet(o.value); if (!s) return bao('Gõ những gì bạn nghe được.'); da = true; o.disabled = true; const d = v.dung.includes(s) ? 1 : 0; k.cham({ dung: d }, [zh(v.mau)], d ? 'Đúng.' : 'Chưa đúng. Đúng ra là ' + v.dung[0] + '.'); };
      k.ve(h('p.hoi', null, 'Nghe rồi gõ lại bằng chữ cái, không cần dấu.'), loaNut('Nghe lại', () => phat(v.nghe)), h('form', { onsubmit: gui }, h('div.o', null, h('label', { for: 'chep' }, 'Bạn nghe được'), o), h('button.rong', { type: 'submit' }, 'Kiểm')), k.duoi); phat(v.nghe); if (matchMedia('(pointer:fine)').matches) o.focus();
    },
    doc_that(v, k) {
      const z = (t, l) => h('span.zh' + (l ? '.' + l : ''), { lang: 'zh-CN' }, t), T = v.khung === 'chat' ? h('div.do-that.may', null, h('div.may-dau', null, z(v.ten)), v.dong.map(d => h('div.tn.' + d.ai, null, z(d.zh)))) : v.khung === 'giay' ? h('div.do-that.giay', null, v.dong.map(d => z(d.zh, d.phai ? 'phai' : ''))) : h('div.do-that.danh-thiep', null, v.dong.map(d => z(d.zh, d.to ? 'to' : '')));
      DANG.chon(Object.assign({}, v, { tren: T, nghe: null }), k);
    },
    chua(v, k) {
      let dungCho = null; const o = h('div.cau-chua', null, v.manhCau.map((t, i) => /[\u4e00-\u9fff]/.test(t) ? nut(h('span.zh', { lang: 'zh-CN' }, t), () => { if (dungCho != null) return; dungCho = i === v.sai_o ? 1 : 0; [...o.querySelectorAll('button')].forEach(b => { b.disabled = true; }); o.children[v.sai_o].classList.add('sai'); buoc2(); }) : h('span.zh', null, t))), sau = h('div');
      const buoc2 = () => { const la = L.tron([v.dung, ...v.sai]), dap = h('div.dap'); let da = false; dap.append(...la.map((t, i) => nut([h('span.so', null, i + 1), h('span.zh', { lang: 'zh-CN' }, t)], () => { if (da) return; da = true; [...dap.children].forEach((x, j) => { x.disabled = true; if (la[j] === v.dung) x.classList.add('dung'); else if (la[j] === t) x.classList.add('sai'); }); const d = t === v.dung && dungCho ? 1 : 0; k.cham({ dung: d }, v.giai, d ? 'Bạn chữa đúng rồi.' : t === v.dung ? 'Sửa đúng, nhưng lúc đầu bấm chưa trúng chỗ sai.' : 'Chưa đúng. Đáp án: ' + v.dung); }))); sau.replaceChildren(h('p', null, dungCho ? 'Trúng rồi, sai ở chỗ này.' : 'Chỗ sai là ô đang tô đỏ.'), h('p.hoi', null, v.hoi), dap); };
      k.ve(h('p.hoi', null, v.tinh), o, sau, k.duoi);
    },
    /* ---------- hoạt động trong truyện */
    canh(v, k) {
      const o = h('div.chat'), t = k.tiep(v.tiep || 'Tiếp'); let i = 0; const them = () => { const l = v.loi[i++]; if (!l) return; o.append(bong(l)); phat(l.zh, GI[l.ai]); };
      const nn = v.loi.length > 1 ? nut('Nghe người tiếp theo', () => { them(); if (i >= v.loi.length) { nn.replaceWith(t); t.focus(); } }, 'chinh.rong') : t; k.ve(h('h1', null, v.tieu), v.noi.map(x => h('p', null, x)), o, nn); them();
    },
    hoi_bai(v, k) { const o = h('div'); const tl = c => { o.replaceChildren(h('p', null, c ? 'Tốt quá. Dùng được ngoài đời một lần còn hơn làm mười câu trong app.' : 'Không sao. Tối nay làm nhé, chưa tới một phút.'), k.tiep('Tiếp')); }; k.ve(h('div.dau-lv', null, h('h1', null, 'Chữa bài về nhà'), EV.lv(null, 'soi')), h('p.hoi', null, v.hoi), h('div.hang', null, nut('Làm rồi', () => tl(1)), nut('Chưa làm', () => tl(0))), o); },
    chep_nghia(v, k) { const kh = L.tron(Object.values(Object.assign({}, ...tat().map(x => x.manh))).filter(c => c.vi !== v.mau.vi)).slice(0, 2).map(c => c.vi); DANG.chon(Object.assign({}, v, { hoi: 'Bài cũ: câu này nghĩa là gì?', nghe: v.mau.zh, dung: v.mau.vi, sai: kh, giai: v.mau.zh + ' ' + v.mau.py }), k); },
    /* họ của chính người học, viết bằng chữ Hán */
    ho_ten(v, k) {
      const S = LO(), o = h('div'), hien = x => { S.ho = x; luu(); [...ds.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === x[0])); const z = '我姓' + x[1] + '。'; o.replaceChildren(h('div.ghep-chu', null, h('div.lon', null, h('span.zh', { lang: 'zh-CN' }, x[1]), h('small', null, x[2]))), h('p', null, `Họ ${x[0]} viết là ${x[1]}. Người Trung sẽ gọi bạn bằng chữ này.`), h('div.hang', null, loaNut('Nghe ' + z, () => phat(z))), k.tiep('Đây là họ của mình')); phat(z); };
      const ds = h('div.chon-ho', null, v.ho.map(x => nut(x[0], () => hien(x)))); k.ve(h('h1', null, v.tieu), h('p', null, v.noi), ds, o); if (S.ho) hien(S.ho);
    },
    /* nói đúng thì truyện đi tiếp, nói sai thì có hậu quả rồi chọn lại */
    re(v, k) {
      let sai = 0, goi = 0; const o = h('div.chat', { 'aria-live': 'polite' }), duoi = h('div'); k.ve(v.mo ? h('p', null, v.mo) : null, o, duoi, k.duoi);
      const cuon = () => duoi.scrollIntoView({ block: 'end', behavior: 'smooth' }), toiNoi = z => o.append(h('div.bong.toi', null, h('div.zh', { lang: 'zh-CN' }, z))), ke = t => o.append(h('p.ke', null, t));
      const vao = i => {
        const n = v.nut[i]; if (n.ke) ke(n.ke); if (n.zh) { o.append(bong({ ai: v.nguoi, zh: n.zh, vi: n.vi })); phat(n.zh, GI[v.nguoi]); } if (n.het) { duoi.replaceChildren(); k.cham({ dung: sai <= 1 ? 1 : 0, goi }, n.het, sai ? `Xong chuyện, vấp ${sai} lần.` : 'Xong chuyện, không vấp lần nào.'); return cuon(); }
        if (n.go) { let hut = 0; const g = EV.oGo({ gui: t => { const m = n.go.find(x => L.hopCanh(t, x.khoa)); toiNoi(t); g.xoa(); if (m) return vao(m.toi); sai++; hut++; ke(n.khac || 'Bên kia gửi lại một dấu hỏi.'); if (hut > 1 && !goi) { goi = 1; } if (hut > 1) ke('Gợi ý: ' + n.goi); cuon(); } }); duoi.replaceChildren(h('p.phu', null, n.viec), g.el); return cuon(); }
        const dap = h('div.dap'); L.tron(n.chon).forEach(c => { const b = nut(h('span', null, h('span.zh', { lang: 'zh-CN' }, c.zh), h('span.py', null, c.py)), () => { toiNoi(c.zh); if (c.toi) return vao(c.toi); sai++; b.disabled = true; ke(c.hau); cuon(); }); dap.append(b); });
        duoi.replaceChildren(h('p.phu', null, n.viec || 'Bạn đáp thế nào?'), dap); cuon();
      }; vao('a');
    },
    /* hỏi tên rồi trả thẻ: phải nghe ra tên và đọc được chữ trên thẻ */
    tra_the(v, k) {
      let i = -1, sai = 0; const o = h('div'), tin = h('p', { role: 'status' }), con = new Set(v.nguoi.map(n => n.the)); k.ve(h('p.hoi', null, v.tinh), o, tin, k.duoi);
      const nguoi = () => { i++; if (i >= v.nguoi.length) { o.replaceChildren(h('div.ba-nguoi', null, v.nguoi.map(n => h('div.o-xong', null, mat(n.k), h('b.zh', { lang: 'zh-CN' }, n.the))))); tin.textContent = ''; return k.cham({ dung: sai <= 1 ? 1 : 0 }, v.giai, sai ? `Trả đủ thẻ, nhầm ${sai} lần.` : 'Trả đúng cả ba thẻ.'); }
        const n = v.nguoi[i]; o.replaceChildren(h('div.tinh', null, mat(n.k), h('div', null, h('p', null, `Người thứ ${i + 1} trả lời bạn.`), loaNut('Nghe lại', () => phat(n.nghe, n.giong)))), h('p.phu', null, 'Thẻ nào là của người này?'), h('div.the-ten', null, [...con].map(t => { const b = nut(h('span.zh', { lang: 'zh-CN' }, t), () => { if (t !== n.the) { sai++; b.disabled = true; tin.textContent = 'Người đó nhìn thẻ rồi lắc đầu: 不是。'; return phat('不是。', n.giong); } con.delete(t); tin.textContent = 'Đúng thẻ rồi: 谢谢！'; phat('谢谢！', n.giong); [...o.querySelectorAll('button')].forEach(x => { x.disabled = true; }); const lan = EV.lan(); setTimeout(() => lan === EV.lan() && nguoi(), 900); }); return b; }))); phat(n.nghe, n.giong); };
      o.append(h('p.phu', null, 'Trước hết phải hỏi. Bạn hỏi câu nào?'), h('div.dap', null, L.tron(v.hoi).map(c => { const b = nut(h('span', null, h('span.zh', { lang: 'zh-CN' }, c.zh), h('span.py', null, c.py)), () => { if (c.hau) { sai++; b.disabled = true; tin.textContent = c.hau; return; } tin.textContent = ''; nguoi(); }); return b; })));
    },
    /* nghe từng gợi ý, gạch bớt người, còn một thì chốt */
    doan(v, k) {
      let i = 0, sai = 0; const gach = new Set(), tin = h('p', { role: 'status' }), nghe1 = h('div.hang'), luoi = h('div.luoi-doan'), nutG = nut('Nghe gợi ý tiếp', () => { i++; veG(); phat(v.goi[i].zh, v.giong); });
      const veG = () => { nghe1.replaceChildren(...v.goi.slice(0, i + 1).map((g, j) => loaNut('Gợi ý ' + (j + 1), () => phat(g.zh, v.giong), 'nho'))); if (i >= v.goi.length - 1) nutG.remove(); };
      const chot = nut('Chốt người này', () => { const c = v.nguoi.find(n => !gach.has(n.ten)); if (c.ten === v.dung) { [...luoi.children].forEach(b => { b.disabled = true; }); chot.remove(); nutG.remove(); return k.cham({ dung: sai ? 0 : 1 }, [v.giai, h('span', null, ' Các gợi ý: ', v.goi.map(g => g.zh + ' ' + g.vi).join(' '))], sai ? 'Ra rồi.' : 'Đoán trúng ngay.'); } sai++; gach.clear(); tin.textContent = 'Không phải người này. Nghe lại các gợi ý nhé.'; veL(); }, 'chinh.rong');
      const veL = () => { luoi.replaceChildren(...v.nguoi.map(n => nut([mat(n.k), h('b', null, n.ten), h('span.zh', { lang: 'zh-CN' }, n.zh)], () => { gach.has(n.ten) ? gach.delete(n.ten) : gach.add(n.ten); veL(); }, 'o-nguoi' + (gach.has(n.ten) ? '.gach' : ''), { 'aria-pressed': gach.has(n.ten), 'aria-label': (gach.has(n.ten) ? 'Đã gạch ' : 'Gạch ') + n.ten }))); chot.disabled = v.nguoi.length - gach.size !== 1; };
      k.ve(h('p.hoi', null, v.tinh), h('p.phu', null, 'Bấm vào ai để gạch người đó. Còn lại một người thì chốt.'), nghe1, nutG, luoi, tin, chot, k.duoi); veG(); veL(); phat(v.goi[0].zh, v.giong);
    },
    /* bàn phím mã số: nghe rồi bấm */
    ma_so(v, k) {
      let s = '', sai = 0, xong = false; const man = h('div.man-so', { role: 'status', 'aria-label': 'Số đã bấm' }), tin = h('p'), cham = h('div.hang'), hienS = () => { man.textContent = s.padEnd(v.dung.length, '·'); };
      const bam = c => { if (xong) return; if (c === '<') s = s.slice(0, -1); else if (s.length < v.dung.length) s += c; hienS(); if (s.length === v.dung.length) { if (s === v.dung) { xong = true; phim.remove(); return k.cham({ dung: sai ? 0 : 1, goi: sai > 1 ? 1 : 0 }, v.giai, sai ? `Mở được, sau ${sai} lần sai.` : 'Mở được ngay lần đầu.'); } sai++; s = ''; tin.textContent = v.hau[Math.min(sai, v.hau.length) - 1]; setTimeout(hienS, 500); if (sai === 2) cham.append(loaNut('Nghe chậm', () => phat(v.nghe, v.giong, .7))); } };
      const phim = h('div.phim-so', null, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0'].map(c => nut(c === '<' ? 'Xoá' : c, () => bam(c)))); cham.append(loaNut('Nghe lại', () => phat(v.nghe, v.giong)));
      k.ve(h('p.hoi', null, v.tinh), cham, man, tin, phim, k.duoi); hienS(); EV.phim(e => { if (/^\d$/.test(e.key)) bam(e.key); else if (e.key === 'Backspace') bam('<'); }); phat(v.nghe, v.giong);
    },
    /* người kia nói quá nhanh: phải xin đúng cách thì mới nghe rõ */
    nhanh(v, k) {
      let toc = 1.9, xin = 0; const tin = h('p', { role: 'status' }), hoi = h('div'), noi = () => phat(v.nghe, GI[v.nguoi], toc);
      const XIN = [{ zh: '请再说一次。', py: 'qǐng zài shuō yí cì', f: () => { tin.textContent = 'Người kia nói lại y như cũ, vẫn nhanh.'; noi(); } }, { zh: '请说慢一点。', py: 'qǐng shuō màn yìdiǎn', f: () => { toc = Math.max(.8, toc - .55); tin.textContent = toc > 1 ? 'Chậm hơn một chút rồi.' : 'Giờ thì chậm và rõ.'; noi(); } }, { zh: '再见！', py: 'zàijiàn', f: () => { tin.textContent = 'Người kia tưởng bạn đi thật, vẫy tay chào. Phải gọi lại.'; phat('再见！', GI[v.nguoi]); } }];
      k.ve(h('div.tinh', null, mat(v.nguoi), h('p.hoi', null, v.tinh)), h('p.phu', null, 'Nghe chưa kịp thì xin bằng tiếng Trung.'), h('div.dap', null, L.tron(XIN).map(x => nut(h('span', null, h('span.zh', { lang: 'zh-CN' }, x.zh), h('span.py', null, x.py)), () => { xin++; x.f(); if (xin === 1) mo(); }))), tin, hoi, k.duoi); noi();
      const mo = () => { const la = L.tron([v.dung, ...v.sai]), dap = h('div.dap'); let da = false; dap.append(...la.map((t, i) => nut([h('span.so', null, i + 1), h('span', null, t)], () => { if (da) return; da = true; [...dap.children].forEach((x, j) => { x.disabled = true; if (la[j] === v.dung) x.classList.add('dung'); else if (la[j] === t) x.classList.add('sai'); }); k.cham({ dung: t === v.dung ? 1 : 0 }, v.giai, t === v.dung ? 'Hiểu đúng rồi.' : 'Chưa đúng. Đáp án: ' + v.dung); }))); hoi.replaceChildren(h('p.hoi', null, v.hoi), dap); };
    },
    viet(v, k) {
      let da = false, goi = 0; const tin = h('div.chat', { 'aria-live': 'polite' }), g = EV.oGo({ gui: t => { if (da) return; if (!/[\u4e00-\u9fff]/.test(t)) return bao('Gõ phiên âm rồi bấm chọn chữ Hán.'); da = true; tin.append(h('div.bong.toi', null, h('div.zh', { lang: 'zh-CN' }, t))); g.el.remove(); nG && nG.remove(); if (chiu) chiu.remove(); const d = L.hopCanh(t, v.khoa) ? 1 : 0; k.cham({ dung: d, goi }, ['Người Trung hay nhắn: ', ...v.mau.map((c, i) => [i ? ' hoặc ' : '', h('b.zh', { lang: 'zh-CN', style: 'font-size:22px' }, c.zh)])], d ? 'Gửi được rồi.' : 'Tin này chưa đúng ý.'); } });
      const nG = v.goi && !k.do ? nut('Gợi ý', () => { goi = 1; nG.replaceWith(h('p.canh', null, v.goi)); }) : null, chiu = k.do ? nut('Tôi chưa biết viết', () => k.xong({ dung: 0 }), 'rong') : null;
      k.ve(h('div.tinh', null, mat(v.nguoi), h('p.hoi', null, v.tinh)), tin, g.el, nG, chiu, k.duoi);
    }
  };
  /* ghi âm để tự nghe lại. Tiếng chỉ ở trong máy, rời màn là mất */
  function ghiAm(mau, k, giauMau) {
    const lan = EV.lan(), kq = h('div'); let may = null, moMau = !giauMau, cuoi = null, dMau = null; A.tai(mau).then(b => { dMau = b && A.duong(A.ve16(b)); }).catch(() => {});
    const ra = () => { if (!cuoi) return; const d = A.duong(cuoi.y); kq.replaceChildren(moMau && d ? EV.veDuong(dMau, d) : '', moMau && d ? h('p.phu', null, h('span.chu-mau', null, 'Giọng mẫu'), ' và ', h('span.chu-toi', null, 'giọng bạn'), '. Chỉ cần lên xuống giống nhau.') : '', h('div.hang', null, nut('Nghe tôi', () => new Audio(cuoi.url).play(), 'nho'))); };
    const n = nut('Ghi âm', async () => { if (may) { n.disabled = true; may.dung(); return; } luot++; if (am) am.pause();
      try { may = await A.ghi(); } catch (e) { may = null; return bao(e.message === 'khong-co' ? 'Chưa ghi âm được ở đây. Mở app bằng tệp Mo Evoludy.cmd. Bạn vẫn học tiếp được.' : 'Chưa dùng được micro. Cho phép micro trong trình duyệt, hoặc cứ nói to rồi học tiếp.'); }
      if (lan !== EV.lan()) return may.dung(); n.textContent = 'Dừng'; n.classList.add('dang-ghi'); const r = await may.xong; may = null; n.disabled = false; n.classList.remove('dang-ghi'); n.textContent = 'Ghi lại'; if (!r) return bao('Ghi âm chưa được, thử lại nhé.'); cuoi = r; ra(); });
    const o = h('div', null, h('div.hang', null, giauMau ? null : loaNut('Nghe mẫu', () => phat(mau)), n), kq); o.moMau = () => { moMau = true; ra(); }; return o;
  }

  // ---------- khung chạy một dãy việc
  function chay(o) {
    /* o: {ten, viec, tu, dau(i), do, ghi(i, việc, kết quả, giây), het()} */
    let i = o.tu || 0, luc = Date.now();
    const mot = () => {
      EV.phim(null); if (i >= o.viec.length) return o.het(); EV.lanMoi(); const v = o.viec[i], lan = EV.lan(); let xongRoi = false; luc = Date.now();
      const xong = kq => { if (xongRoi || lan !== EV.lan()) return; xongRoi = true; luot++; if (am) am.pause(); o.ghi(i, v, kq || null, Math.min(180, (Date.now() - luc) / 1000)); i++; mot(); };
      const k = { do: !!o.do, duoi: h('div.duoi'), xong, tiep: (t, kq) => nut(t, () => xong(kq), 'chinh.rong'), ve: (...c) => { ve(o.dau(i), i === 0 && o.bia ? EV.anh(o.bia, 'bia-dau') : null, ...c); },
        cham: (kq, giai, loi) => { if (o.do) return xong(kq); const n = nut('Tiếp', () => xong(kq), 'chinh.rong'); k.duoi.replaceChildren(h('div.giai.' + (kq.dung ? 'd' : 's'), { role: 'status' }, EV.lv(null, kq.dung ? 'dung' : 'sai'), h('b', null, loi), h('p', null, giai)), n); n.focus({ preventScroll: true }); k.duoi.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
      (DANG[v.d] || o.rieng[v.d])(v, k);
    }; mot();
  }
  const thoat = () => nut(EV.hinh('sai'), () => toi('lop'), 'dong', { 'aria-label': 'Nghỉ, học tiếp sau' });

  // ---------- buổi học
  function hoc(b) {
    const S = LO(), g = S.buoi[b.so] && !S.buoi[b.so].xong ? S.buoi[b.so] : { t: Date.now(), dang: 0, giay: b.phan.map(() => 0), kq: [], cu: S.buoi[b.so] ? (S.buoi[b.so].cu || []).concat(Object.assign({}, S.buoi[b.so], { cu: undefined })) : [] }; S.buoi[b.so] = g; luu();
    /* mảnh yếu nhất của các tập trước, chọn một lần rồi giữ nguyên để nghỉ giữa buổi vẫn khớp */
    if (!g.on) { const cu = tat().filter(x => b.rieng ? x.so !== b.so && S.buoi[x.so] && S.buoi[x.so].kq.length : x.so < b.so).flatMap(x => Object.keys(x.manh)), diem = m => Object.values(S.nam[m] || {}).reduce((a, x) => a + x.m, 0) / Math.max(1, Object.keys(S.nam[m] || {}).length) + ((S.nam[m] || {}).noi ? 0 : -.5); g.on = [...new Set(cu)].sort((x, y) => diem(x) - diem(y)).slice(0, 3); }
    const CU = Object.assign({}, ...tat().map(x => x.manh)), on = g.on.filter(m => CU[m]).map((m, i) => i % 2 ? { d: 'chep_nghia', manh: m, mau: CU[m], ki: 'nghe', m: 2 } : { d: 'mieng', nguoi: 'lan', tinh: `Lan hỏi bài cũ: “${CU[m].vi}” nói bằng tiếng Trung thế nào?`, mau: CU[m], khac: [], manh: m, ki: 'noi', m: 2 });
    const viec = b.phan.flatMap((p, j) => p.viec.flatMap(v => v.d === 'on_cu' ? on : [v]).map(v => Object.assign({ phan: j }, v)));
    EV.lopViec = viec; chay({ viec, bia: b.rieng ? 'tap-tai-lieu' : 'tap-' + b.so, tu: Math.min(g.dang, viec.length - 1),
      dau: i => { const j = viec[i].phan, so = viec.filter(v => v.phan === j).length, trong = i - viec.findIndex(v => v.phan === j); return h('div.dau-bai', null, thoat(), h('div.bay-phan', { role: 'progressbar', 'aria-label': 'Tiến độ buổi học', 'aria-valuenow': String(i), 'aria-valuemax': String(viec.length) }, b.phan.map((_, x) => h('i', { style: `--p:${x < j ? 100 : x > j ? 0 : Math.round(trong / so * 100)}%` }))), h('span.phu', null, `${j + 1}/${b.phan.length}. ${b.phan[j].ten}`)); },
      ghi: (i, v, kq, giay) => { g.giay[v.phan] += giay; g.dang = i + 1; if (kq && v.manh) { g.kq.push({ manh: v.manh, ki: v.ki, d: v.d, dung: kq.dung, goi: kq.goi || 0 }); L.capNhatNam(S.nam, { manh: v.manh, ki: v.ki, m: v.m, dung: kq.dung, goi: kq.goi, tu: kq.tu, t: Date.now() }); } luu(); },
      rieng: { ket: (v, k) => ket(b, g, v, k) }, het: () => toi('lop') });
  }
  function ket(b, g, v, k) {
    const sai = [...new Set(g.kq.filter(x => !x.dung || x.goi).map(x => x.manh))], ok = [...new Set(g.kq.map(x => x.manh))].filter(m => !sai.includes(m)), CUM = Object.assign({}, ...tat().map(x => x.manh)), cau = ds => h('ul.ds', null, ds.map(m => dongCau(CUM[m])));
    const y = h('textarea', { id: 'y-kien', placeholder: 'Ví dụ: phần nói theo hơi dài, chữ 您 khó nhớ' });
    k.ve(h('div.dau-lv', null, h('h1', null, v.tieu), EV.lv(null, 'rieng')), v.noi ? h('p', null, v.noi) : null, ok.length ? [h('h2', null, `Hôm nay bạn dùng được ${ok.length} câu`), cau(ok)] : null, sai.length ? [h('h2', null, 'Buổi sau mình ôn lại'), cau(sai)] : null,
      h('h2', null, 'Bài về nhà, dưới 5 phút'), h('ul', null, v.bai_ve.map(t => h('li', { style: 'margin-bottom:8px' }, t))), h('div.o', null, h('label', { for: 'y-kien' }, v.hoi), y), v.treo ? h('div.tap-sau', null, h('h3', null, 'Tập sau'), h('p', null, v.treo)) : null, nut('Tan học', () => { g.y_kien = y.value.trim().slice(0, 1000); g.xong = Date.now(); k.xong(); }, 'chinh.rong'));
  }
  function doLan(khoa) {
    const S = LO(), kq = [], T = D[khoa], sau = khoa === 'do_sau'; EV.tap(true);
    chay({ viec: T.viec, do: true, dau: i => EV.dau(`${T.ten}, việc ${i + 1}/${T.viec.length}`, i, T.viec.length, () => toi('lop')), ghi: (i, v, k) => { kq.push({ ma: v.ma, dung: k.dung }); }, rieng: {},
      het: () => { S[khoa] = { t: Date.now(), kq }; luu(); const n = kq.filter(x => x.dung).length; ve(h('div.xong-man', null, EV.lv(null, 'gong-luc'), h('h1', null, `${sau ? 'Sau khi học' : 'Trước khi học'}: ${n}/${kq.length} việc`), h('p', null, sau ? `Lúc đầu bạn làm được ${S.do_truoc.kq.filter(x => x.dung).length}/${S.do_truoc.kq.length} việc cùng loại.` : [ n ? 'Bạn đã biết một chút rồi.' : 'Chưa biết gì là chuyện bình thường.', ' Học xong 7 buổi, mình đo lại bằng những việc tương tự để bạn thấy mình khác thế nào.'])), nut(sau ? 'Về lớp học' : 'Vào tập 1', () => toi(sau ? 'lop' : 'lop/1'), 'chinh.rong')); } });
  }

  // ---------- trang lớp học
  const phutThat = g => Math.max(1, Math.round(g.giay.reduce((a, x) => a + x, 0) / 60)), xongB = (S, so) => !!(S && S.buoi[so] && (S.buoi[so].xong || (S.buoi[so].cu || []).length));
  const keTiep = S => D.buoi.find(b => !xongB(S, b.so)) || rieng().find(b => !xongB(S, b.so)), tenB = b => b.rieng ? b.ten : `Tập ${b.so}: ${b.tap}`, moDuoc = (S, so) => so === 1 || xongB(S, so - 1);
  const icTha = () => { const s = EV.hinh('tha'); s.classList.add('ic'); return s; };
  function veRieng(S) {
    if (!window.XEP) return null; if (window.XEP.tiep(S)) luu(); const ds = rieng(), cho = (S.cho || []).length;
    return [h('h2', null, 'Từ tài liệu của bạn'), ds.length ? h('ol.ds', null, ds.map((x, i) => { const q = S.buoi[x.so], xg = xongB(S, x.so); return h('li' + (xg ? '.xong' : ''), null, h('span.stt', null, xg ? EV.dauXong() : i + 1), h('div.than', null, h('h3', null, x.ten), h('p.phu', null, x.dich), q && q.xong ? h('p.phu', null, `Đã học, hết ${phutThat(q)} phút.`) : null), link(xg ? 'Học lại' : q && q.dang ? 'Học tiếp' : 'Học', '#lop/' + x.so, 'nho' + (xg ? '.chu' : ''))); })) : h('p', null, 'Có vở ghi hay bài khoá riêng thì thả vào, app xếp thành buổi học.'), cho ? h('p.phu', null, cho < 3 ? `Còn ${cho} câu chờ thêm bạn, đủ 3 câu thì thành một buổi.` : `Còn ${cho} câu đang chờ, học bớt thì buổi mới mở ra.`) : null, h('a.nut', { href: '#tha' }, icTha(), 'Thả tài liệu')];
  }
  MAN.lop = so => {
    const S = LO(); if (so === 'do') return doLan('do_truoc'); if (so === 'do-sau') return xongB(S, 7) && D.do_sau ? doLan('do_sau') : toi('lop');
    if (buoi(so)) { if (!buoi(so).rieng && (!S.do_truoc || !moDuoc(S, +so))) return toi('lop'); EV.tap(true); return hoc(buoi(so)); }
    const b = keTiep(S), g = b && S.buoi[b.so], dem = k => S[k] && S[k].kq.filter(x => x.dung).length + '/' + S[k].kq.length;
    ve(h('a.lui', { href: '#hom-nay' }, 'Hôm nay'), h('div.dau-lv', null, h('h1', null, D.ten), EV.lv(null, 'chao')), h('p', null, D.mo_ta),
      !S.do_truoc ? [h('h2', null, 'Đo thử trước khi học'), h('p', null, 'Năm việc, khoảng 3 phút. Không biết thì bấm không biết. Sau này so lại mới thấy mình tiến bộ bao nhiêu.'), link('Đo thử', '#lop/do', 'chinh.lon')]
        : b ? link(b.rieng ? (g && g.dang ? 'Học tiếp: ' : 'Vào buổi: ') + b.ten : (g && g.dang ? 'Học tiếp tập ' : 'Vào tập ') + b.so, '#lop/' + b.so, 'chinh.lon')
        : D.do_sau && !S.do_sau ? [h('p', null, 'Bạn đã đi hết các tập. Giờ đo lại xem mình khác lúc đầu thế nào.'), link('Đo sau khi học', '#lop/do-sau', 'chinh.lon')] : null,
      S.do_sau ? h('div.so-lieu', null, h('div', null, h('b', null, dem('do_truoc')), 'việc làm được trước khi học'), h('div', null, h('b', null, dem('do_sau')), 'việc làm được sau khi học')) : null,
      h('h2', null, 'Các tập'), h('ol.ds-tap', null, D.buoi.map(x => { const q = S.buoi[x.so], xg = xongB(S, x.so), mo = S.do_truoc && moDuoc(S, x.so), dg = mo && !xg; return h('li' + (xg ? '.xong' : dg ? '.dang' : '.khoa'), null, h(mo ? 'a.bia-tap' : 'span.bia-tap', mo ? { href: '#lop/' + x.so, 'aria-label': 'Mở tập ' + x.so } : null, EV.anh('tap-' + x.so), xg || !mo ? h('span.huy', null, EV.hinh(xg ? 'xong' : 'khoa')) : null), h('h3', null, `${x.so}. ${x.tap}`), h('p.phu', null, x.dich), h('p.phu', null, q && q.xong ? `Đã học, hết ${phutThat(q)} phút.` : !mo ? 'Mở khi xong tập trước.' : null), xg && mo ? h('div', null, link('Học lại', '#lop/' + x.so, 'nho.chu')) : null); })),
      veRieng(S), h('p.phu', { style: 'margin-top:24px' }, 'Bản thử. Phần nói là bạn tự chấm. Giọng ghi âm chỉ ở trong máy, rời màn là mất.'));
  };
  /* còn tập chưa học thì lớp học là việc chính của màn Hôm nay */
  EV.lopCon = () => !!keTiep(hs().lop);
  EV.tienLop = () => [D.buoi.filter(b => xongB(hs().lop, b.so)).length, D.buoi.length];
  /* phần chữ ở đầu màn Hôm nay: câu tiếng Trung của tập, tên tập, một nút */
  const CAU = ['你好！', '你叫什么名字？', '我很累。', '他是谁？', '三零五八', '明天来一个学生。', '欢迎！'];
  EV.theLop = () => { const S = hs().lop, b = keTiep(S), g = b && S && S.buoi[b.so], san = S && S.do_truoc, t = b && (b.rieng ? 'buổi này' : 'tập ' + b.so);
    return [b && !b.rieng ? h('p.zh.cau-tap', { lang: 'zh' }, CAU[b.so - 1]) : null, h('h1', null, b ? b.rieng ? b.ten : b.tap : D.ten), h('p.phu', null, b ? b.treo : 'Bạn đã đi hết các tập đang có.'), h('a.nut.chinh.lon.hai', { href: b && san ? '#lop/' + b.so : '#lop' }, h('span', null, !b ? 'Xem lại các tập' : (g && g.dang ? 'Học tiếp ' : 'Vào ') + t), b ? h('small', null, 'khoảng 25 phút') : null)]; };
})();
