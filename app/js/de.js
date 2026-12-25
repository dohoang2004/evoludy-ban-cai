/* Đề luyện: ghép đề mới mỗi lần từ câu của các phần học, dạng bài phỏng theo đề HSK (nghe rồi đọc). Phần đầu là luật thuần, có bài kiểm.
   Không dùng câu loại 'kiem' (để dành cho màn Kiểm tra) và không ghi vào chẩn đoán phần học: hs().de = [{t, cap, ng, dc, tong, giay}].
   Trang nguồn (#nguon): các trang dạy và đề chính thức, chỉ dẫn link, không chép nội dung của họ. */
(function (g) {
  'use strict';
  const PHUT = { 1: 25, 2: 35 }, SO = { ds: 5, nghia: 7, dap: 8, dien: 7, xep: 6, doc: 7 }, DAT = .6, han = /[\u4e00-\u9fff]/, gon = z => z.replace(/[\s，。！？、：；“”.,!?]/g, '');
  const THOI = /天|年|月|星期|现在|时候|点|分钟|早上|上午|中午|下午|晚上|有时|经常|小时|干吗|为什么|怎么/, /* từ chỉ giờ đứng được nhiều chỗ nên không dùng để hỏi trật tự */
    CU_THE = ['dau', 'ai', 'khi', 'so'];
  const loaiHoi = z => { const q = z.trim(); if (!/[？?]$/.test(q) || /呢[？?]$/.test(q)) return null; const c = q.split(/[。！？?!]/).filter(Boolean).pop(); return /哪儿|哪里|怎么走/.test(c) ? 'dau' : /谁/.test(c) ? 'ai' : /什么时候|几点|几月|几号|星期几|多长时间/.test(c) ? 'khi' : /多少|几|多大/.test(c) ? 'so' : /为什么/.test(c) ? 'sao' : /吗$|不好|是不是|还是|吧$/.test(c) ? 'khong' : 'gi'; };
  /* phan: các phần của cấp; coTieng: câu nào có tệp nghe; r: ngẫu nhiên; tron: xáo mảng */
  function lapDe(phan, coTieng, r, tron) {
    const C = new Map(); for (const p of phan) for (const c of p.buoc.flatMap(b => b.vi_du).concat(p.hoi_thoai, p.luyen_noi)) if (han.test(c.zh) && gon(c.zh).length >= 3 && gon(c.zh).length <= 16) C.set(gon(c.zh), c);
    const cau = tron([...C.values()]), da = new Set(), lay = (n, dk) => { const o = []; for (const c of cau) { if (o.length >= n) break; if (!da.has(c.zh) && dk(c)) { da.add(c.zh); o.push(c); } } return o; };
    /* câu nhiễu gần độ dài, khác nghĩa */
    const nhieu = (c, v, n) => { const co = new Set([c[v]]), o = []; for (const x of cau.filter(x => x !== c && x.vi !== c.vi).map(x => [Math.abs(x.zh.length - c.zh.length) + r() * 3, x]).sort((a, b) => a[0] - b[0])) { if (co.has(x[1][v])) continue; co.add(x[1][v]); o.push(x[1][v]); if (o.length === n) break; } return o; };
    const de = [], nghe = c => coTieng(c.zh);
    lay(SO.ds, nghe).forEach(c => { const dung = r() < .5, vi = dung ? c.vi : nhieu(c, 'vi', 1)[0]; de.push({ d: 'ds', nhom: 'nghe', nghe: c.zh, de: vi, hoi: 'Nghe rồi cho biết câu này đúng hay sai với điều vừa nghe.', la: ['Đúng', 'Sai'], dung: dung ? 'Đúng' : 'Sai', giai: c, giu: 1 }); });
    lay(SO.nghia, nghe).forEach(c => de.push({ d: 'nghia', nhom: 'nghe', nghe: c.zh, hoi: 'Nghe rồi chọn nghĩa.', la: [c.vi].concat(nhieu(c, 'vi', 2)), dung: c.vi, giai: c }));
    /* câu hỏi và câu đáp liền nhau trong hội thoại. Câu nhiễu chỉ lấy lời đáp của loại câu hỏi khác hẳn, để không có hai đáp án cùng hợp */
    const cap = tron(phan.flatMap(p => p.hoi_thoai.slice(0, -1).map((c, i) => [c, p.hoi_thoai[i + 1], loaiHoi(c.zh)]).filter(([a, b, l]) => l && a.nguoi !== b.nguoi && !/[？?]$/.test(b.zh.trim()))));
    cap.filter(([a]) => coTieng(a.zh)).forEach(([a, b, l]) => { if (de.filter(x => x.d === 'dap').length >= SO.dap) return; const mo = /^(对(?!不起)|是|不|可以|好|有|没|很|会|能)/, sai = [...new Set(tron(cap.filter(([m, n, k]) => n.zh !== b.zh && k !== l && !/不知道/.test(n.zh) && (CU_THE.includes(k) ? !(l === 'khong' && mo.test(n.zh)) : l !== 'khong' && k === 'khong' && mo.test(n.zh)))).map(x => x[1].zh))].slice(0, 2); if (sai.length < 2) return; de.push({ d: 'dap', nhom: 'nghe', nghe: a.zh, hoi: 'Nghe câu hỏi rồi chọn câu đáp hợp nhất.', la: [b.zh].concat(sai), dung: b.zh, giai: { zh: a.zh + ' ' + b.zh, py: a.py + ' ' + b.py, vi: a.vi + ' ' + b.vi } }); });
    const tu = [...new Map(phan.flatMap(p => p.tu_vung).map(w => [w.zh, w])).values()].filter(w => gon(w.zh).length >= 2);
    lay(SO.dien, c => tu.some(w => c.zh.includes(w.zh) && tu.filter(x => x.vi !== w.vi).length > 3)).forEach(c => { const w = tu.filter(w => c.zh.includes(w.zh)).sort((a, b) => b.zh.length - a.zh.length)[0], sai = tron(tu.filter(x => !c.zh.includes(x.zh) && x.vi !== w.vi)).sort((a, b) => Math.abs(a.zh.length - w.zh.length) - Math.abs(b.zh.length - w.zh.length)).slice(0, 3); de.push({ d: 'dien', nhom: 'doc', de: c.zh.replace(w.zh, '＿＿'), hoi: `Chọn từ điền vào chỗ trống. Ý cả câu: ${c.vi}`, la: [w.zh].concat(sai.map(x => x.zh)), dung: w.zh, giai: c }); });
    lay(SO.xep, c => c.tu && c.tu.length >= 4 && c.tu.length <= 7 && new Set(c.tu.slice(1)).size >= 3 && !/[，、,]|[。！？].*[。！？]/.test(c.zh) && !THOI.test(c.zh)).forEach(c => { const m = c.tu.filter(x => han.test(x)), noi = a => a.join(' '), ds = new Set([noi(m)]); let n = 0; while (ds.size < 3 && n++ < 60) ds.add(noi([m[0]].concat(tron(m.slice(1))))); de.push({ d: 'xep', nhom: 'doc', hoi: `Thứ tự nào đúng? "${c.vi}"`, la: [...ds], dung: noi(m), giai: c }); });
    lay(SO.doc, () => true).forEach(c => de.push({ d: 'doc', nhom: 'doc', de: c.zh, hoi: 'Đọc rồi chọn nghĩa.', la: [c.vi].concat(nhieu(c, 'vi', 2)), dung: c.vi, giai: c }));
    return de.filter(x => x.la.length === (x.d === 'ds' ? 2 : x.d === 'dien' ? 4 : 3) && new Set(x.la).size === x.la.length);
  }
  const cham = (de, tl) => { const o = { nghe: [0, 0], doc: [0, 0] }; de.forEach((c, i) => { o[c.nhom][1]++; if (tl[i] === c.dung) o[c.nhom][0]++; }); const ti = k => o[k][1] ? o[k][0] / o[k][1] : 0; return { ng: o.nghe, dc: o.doc, diem: Math.round(ti('nghe') * 100) + Math.round(ti('doc') * 100), dat: (ti('nghe') + ti('doc')) / 2 >= DAT }; };
  g.DE = { THOI, PHUT, SO, DAT, lapDe, cham, loaiHoi };
})(window);

(function () {
  'use strict';
  if (!window.EV || !EV.h) return;
  const { h, nut, link, ngoai, ve, doc, hs, luu, toi, MAN, hinh } = EV, L = window.LOI, D = window.DE, P = c => window.HOC_LIEU.phan.filter(p => p.hsk === c || (c === 1 && p.hsk === 0)), co = z => !!(window.AUDIO || {})[z];
  const gio = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let dang = null; /* đề đang làm nằm trong bộ nhớ, thoát là bỏ */
  MAN.de = () => {
    const ds = hs().de || (hs().de = []); dang = null;
    const the = c => { const cu = ds.filter(x => x.cap === c), cao = cu.length ? Math.max(...cu.map(x => x.diem)) : null, daHoc = P(c).filter(p => hs().da_hoc[p.ma]).length; return h('article.the-de', null, h('b', null, 'HSK ' + c), h('p', null, `40 câu, ${D.PHUT[c]} phút. Nghe 20 câu, đọc 20 câu.`), h('p.phu', null, cao == null ? `Bạn đã học ${daHoc}/${P(c).length} phần của cấp này.` : `Đã làm ${cu.length} đề, cao nhất ${cao}/200.`), nut('Làm đề mới', () => { dang = { cap: c }; toi('lam-de'); }, 'chinh')); };
    ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, 'Đề luyện'), h('p', null, 'Mỗi lần bấm là một đề khác. Làm liền một mạch, nộp xong mới biết đúng sai. Từ 120/200 điểm là đạt.'), h('div.hai-de', null, the(1), the(2)),
      ds.length ? [h('h2', null, 'Các lần đã làm'), h('ul.ds', null, ds.slice().reverse().slice(0, 12).map(x => h('li', null, h('div.than', null, h('b', null, `HSK ${x.cap}: ${x.diem}/200`), h('p.phu', null, `${new Date(x.t).toLocaleDateString('vi-VN')}. Nghe ${x.ng[0]}/${x.ng[1]}, đọc ${x.dc[0]}/${x.dc[1]}, hết ${gio(x.giay)}.`)), h('span.nhan.' + (x.dat ? 'NAM' : 'HONG'), null, x.dat ? 'Đạt' : 'Chưa đạt'))))] : null,
      h('p.phu', { style: 'margin-top:22px' }, 'Dạng bài phỏng theo đề HSK, câu do app soạn. Muốn làm đề mẫu thật của đơn vị ra đề thì ', h('a', { href: '#nguon' }, 'xem trang nguồn'), '.'));
  };
  MAN['lam-de'] = () => {
    if (!dang || !dang.cap) return toi('de'); const cap = dang.cap, lan = EV.lan(), de = D.lapDe(P(cap), co, Math.random, L.tron).map(c => Object.assign(c, { xao: c.d === 'ds' ? c.la : L.tron(c.la) })), tl = [], t0 = Date.now(), het = D.PHUT[cap] * 60, dh = h('span.phu.gio-gap', { role: 'timer' }, gio(het)); let i = 0, xong = false, lanNghe = 0;
    const id = setInterval(() => { if (lan !== EV.lan() || xong) return clearInterval(id); const c = het - (Date.now() - t0) / 1000; dh.textContent = gio(Math.max(0, c)); if (c <= 0) nop(); }, 500);
    const thoat = async () => { if (!await EV.hoiLai('Bỏ đề này?', 'Bài làm dở sẽ không được tính.', 'Bỏ đề', 1)) return; xong = true; toi('de'); };
    function nop() {
      if (xong) return; xong = true; clearInterval(id); EV.phim(null); const k = D.cham(de, tl), ds = hs().de || (hs().de = []), r = { t: Date.now(), cap, diem: k.diem, ng: k.ng, dc: k.dc, dat: k.dat, giay: Math.min(het, Math.round((Date.now() - t0) / 1000)) }; ds.push(r); if (ds.length > 100) ds.shift(); EV.KN().nk.push(Date.now()); luu();
      const sai = de.map((c, n) => [c, tl[n], n]).filter(([c, a]) => a !== c.dung);
      ve(h('div.xong-man', { style: 'padding-bottom:0' }, EV.lv(null, k.dat ? 'xong-buoi' : 'sai')), h('h1', null, `${k.diem}/200, ${k.dat ? 'đạt' : 'chưa đạt'}`), h('div.ba-so', { style: 'margin:18px 0' }, [[`${k.ng[0]}/${k.ng[1]}`, 'nghe'], [`${k.dc[0]}/${k.dc[1]}`, 'đọc'], [gio(r.giay), 'thời gian']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b)))),
        h('p', null, k.dat ? 'Giữ nhịp này, vài hôm nữa làm đề khác xem còn vững không.' : k.ng[0] < k.dc[0] ? 'Phần nghe đang yếu hơn. Nghe lại các câu sai bên dưới, mỗi câu ba lần.' : 'Phần đọc đang yếu hơn. Ôn từ của cấp này trước khi làm đề mới.'),
        sai.length ? [h('h2', null, `Câu sai (${sai.length})`), h('ul.ds', null, sai.map(([c, a, n]) => h('li', null, EV.nghe(c.nghe || c.giai.zh), h('div.than', null, h('div.zh', { lang: 'zh-CN' }, c.giai.zh), h('span.py', null, c.giai.py), h('div', null, c.giai.vi), h('span.phu', null, `Câu ${n + 1}. ` + (a == null ? 'Bỏ trống.' : `Bạn chọn: ${a}.`) + (c.d === 'ds' ? ` Câu đưa ra: "${c.de}", đáp án ${c.dung}.` : ''))))))] : h('p', null, 'Không sai câu nào.'), nut('Xong', () => toi('de'), 'chinh.rong'));
    }
    const hien = () => {
      if (lan !== EV.lan() || xong) return; if (i >= de.length) { const bo = de.filter((_, n) => tl[n] == null).length; EV.phim(null); return ve(dau(), h('h1', null, 'Hết đề'), h('p', null, bo ? `Còn ${bo} câu bỏ trống.` : 'Đã trả lời đủ.'), nut('Nộp bài', nop, 'chinh.rong'), nut('Xem lại từ đầu', () => { i = 0; hien(); }, 'rong')); }
      const c = de[i], zh = t => /[\u4e00-\u9fff]/.test(t), chon = t => { tl[i] = t; i++; hien(); }; lanNghe = c.nghe ? 1 : 0;
      const nNghe = c.nghe ? nut([EV.loa(), 'Nghe lại lần 2'], () => { if (lanNghe >= 2) return; lanNghe++; doc(c.nghe); nNghe.disabled = true; }) : null;
      ve(dau(), h('p.phu', null, `Câu ${i + 1}, phần ${c.nhom === 'nghe' ? 'nghe' : 'đọc'}`), h('p.hoi', null, c.hoi), nNghe && h('div.hang', null, nNghe), c.de ? h('div.de-bai' + (zh(c.de) ? '.zh' : ''), { lang: zh(c.de) ? 'zh-CN' : null }, c.de) : null, h('div.dap', null, c.xao.map((t, k) => nut([h('span.so', null, k + 1), h('span', { class: zh(t) ? 'zh' : null, lang: zh(t) ? 'zh-CN' : null }, t)], () => chon(t), tl[i] === t ? 'da-chon' : null))), h('div.hang', { style: 'justify-content:space-between' }, i ? nut('Câu trước', () => { i--; hien(); }, 'chu') : h('span'), nut('Bỏ qua', () => { i++; hien(); }, 'chu')), EV.goiPhim(['1 tới 4', 'chọn'], ['0', 'bỏ qua']));
      if (c.nghe && tl[i] == null) doc(c.nghe); EV.phim(e => { if (/^[1-4]$/.test(e.key) && c.xao[e.key - 1]) chon(c.xao[e.key - 1]); else if (e.key === '0') { i++; hien(); } });
    };
    const dau = () => h('div.dau-bai.dau-hz', null, nut(hinh('sai'), thoat, 'dong', { 'aria-label': 'Bỏ đề' }), h('div.hz.de-tien', { role: 'progressbar', 'aria-valuenow': String(i), 'aria-valuemax': String(de.length), 'aria-label': 'Tiến độ' }, h('i', { style: `width:${i / de.length * 100}%` })), dh);
    hien();
  };
  // ---------- trang nguồn
  const F = n => `https://www.chinesetest.cn/userfiles/file/HSK${n}.pdf`;
  const NGUON = [
    ['Đề và lịch thi chính thức', [['Đề mẫu HSK 1', F(1), 'PDF của đơn vị ra đề. Khuôn đề cũ, từ và độ khó vẫn dùng để thử sức được.'], ['Đề mẫu HSK 2', F(2), 'PDF của đơn vị ra đề, 60 câu nghe và đọc, khuôn đề cũ.'], ['Đề mẫu HSK 3', F(3), 'PDF của đơn vị ra đề, để biết cấp sau khó tới đâu.'], ['chinesetest.cn', 'https://www.chinesetest.cn/', 'Trang chính thức: lịch thi, đăng ký, đề cương HSK mới áp dụng từ 13/12/2026.']]],
    ['Có nghĩa tiếng Việt, thả vào app là học được', [['Mandarin Corner, mục Vietnamese', 'https://mandarincorner.org/free-resources/#vietnamese', 'PDF từ vựng HSK 1 tới 5, mỗi từ một câu mẫu, có phiên âm và nghĩa tiếng Việt.'], ['Hoa Văn SaigonHSK, mẫu câu giao tiếp', 'https://trungtamhoavan.com/nhung-mau-cau-giao-tiep-tieng-trung-co-ban-va-tinh-huong-hay-dung', 'Trang web, chép link dán vào app là đọc được khoảng 200 câu.'], ['Trung tâm tiếng Trung, câu chào hỏi', 'https://trungtamtiengtrung.edu.vn/tin-tuc/cac-cau-giao-tiep-tieng-trung-co-ban-cho-nguoi-moi-bat-dau-378/', 'Trang web, dán link được. Khoảng 90 câu theo tình huống.'], ['mychinese.vn, từ vựng HSK 2', 'https://mychinese.vn/150-tu-vung-hsk-2.html', 'PDF 150 từ và 53 câu mẫu.'], ['CGE, từ vựng HSK 2', 'https://cge.edu.vn/tieng-trung-hsk/tu-vung-hsk-2.html', 'Bảng Google Sheets, tải về dạng Excel. Mỗi từ có câu ví dụ.']]],
    ['Đề thi tải về', [['Trung tâm tiếng Trung, 12 đề HSK 2', 'https://trungtamtiengtrung.edu.vn/tai-lieu/de-thi-hsk/Tuyen-tap-12-de-thi-HSK-2-co-dap-an-day-du-nhat/', 'Có đáp án và tệp nghe, tải qua Google Drive.'], ['HSK Đà Nẵng, đề mẫu HSK 3.0', 'https://hskdanang.com.vn/tin-tuc/de-cuong-de-thi-mau/abcc', 'Đề mẫu theo khuôn mới, có tệp nghe.']]],
    ['Làm đề trên web', [['STUDY4', 'https://study4.com/tests/hsk-1/', 'Đề HSK chấm điểm ngay, giao diện tiếng Việt.'], ['Migii HSK', 'https://hsk.migii.net/vi/', 'Thi thử HSK các cấp, giao diện tiếng Việt.'], ['Thi-HSK', 'https://thi-hsk.com/', 'Mô phỏng phòng thi trên máy.']]],
    ['Giáo trình và bài tập mở', [['Elementary Chinese I', 'https://open.umn.edu/opentextbooks/textbooks/elementary-chinese-i', 'Giáo trình đại học miễn phí, giấy phép CC BY. Tiếng Anh.'], ['Kho tiếng Trung của COERLL', 'https://coerll.utexas.edu/coerll/materials/language/chinese/', 'Hội thoại có tiếng và lời, bài tập trật tự từ. Đại học Texas, giấy phép mở.'], ['Chinese Take-In', 'https://www.laits.utexas.edu/chinese_take_in/', 'Bài tập tương tác theo từng mẫu câu. Đại học Texas.']]],
    ['Đọc thêm và tra cứu', [['Mandarin Bean', 'https://mandarinbean.com/', 'Bài đọc ngắn chia theo cấp HSK, có tiếng.'], ['Chinese Grammar Wiki', 'https://resources.allsetlearning.com/chinese/grammar/', 'Tra ngữ pháp theo trình độ, nhiều câu ví dụ.'], ['MDBG', 'https://www.mdbg.net/chinese/dictionary', 'Từ điển Trung Anh, tra được bằng nét vẽ.'], ['Tatoeba', 'https://tatoeba.org/vi/', 'Kho câu do cộng đồng góp, có bản dịch tiếng Việt cho một số câu.'], ['Hacking Chinese', 'https://www.hackingchinese.com/', 'Bài viết về cách học, nhất là thanh điệu và nhớ chữ.']]]
  ];
  MAN.nguon = () => ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, 'Nguồn học bên ngoài'), h('p', null, 'Các trang đã mở thử ngày 25/12/2026. Gặp bài hay thì chép chữ hoặc tải tệp về rồi thả vào app, app xếp thành buổi học riêng của bạn.'), h('div.hang', null, link('Thả tài liệu', '#tha', 'chinh')), NGUON.map(([t, ds]) => [h('h2', null, t), h('ul.ds', null, ds.map(([ten, u, m]) => h('li', null, h('div.than', null, h('h3', null, ngoai(ten, u)), h('p.phu', null, m)))))]));
})();
