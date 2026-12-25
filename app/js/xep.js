/* Thả tài liệu: đọc chữ, cắt thành mảnh (câu, phiên âm, nghĩa), so với chuẩn, xếp thành buổi học. Không dùng AI.
   Logic: docs/LOGIC_TU_HOC.md mục 5. Kết quả nằm ở hs().lop.rieng (buổi đã xếp) và hs().lop.cho (mảnh chờ). */
(function () {
  'use strict';
  const { h, nut, link, ve, bao, toi, hs, luu, MAN } = window.EV, L = window.LOI, HAN = /[\u4e00-\u9fff]/;
  const bo = s => s.normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '').toLowerCase(), chi = s => bo(s).replace(/[^a-z]/g, ''), gon = z => z.replace(/[^\u4e00-\u9fff]/g, '');
  let AM; const am = () => AM || (AM = new Set(Object.keys(window.PINYIN.am).map(k => k.replace(/\d/g, '').replace(/ü|u:/g, 'v')).concat('r')));
  /* số tiếng của một cụm phiên âm khớp đúng n chữ Hán không */
  function dem(s, n) { let o = new Map([[0, new Set([0])]]); for (let i = 0; i < s.length; i++) { const a = o.get(i); if (!a) continue; for (let l = 1; l <= 6 && i + l <= s.length; l++) if (am().has(s.substr(i, l))) { const x = o.get(i + l) || new Set(); a.forEach(k => x.add(k + 1)); o.set(i + l, x); } } return !!(o.get(s.length) && o.get(s.length).has(n)); }
  // ---------- phiên âm chuẩn từ từ điển trong app
  const cat = z => { const d = EV.so.tuDien(), ra = []; for (const doan of z.match(/[\u4e00-\u9fff]+/g) || []) for (let i = 0; i < doan.length;) { let l = Math.min(6, doan.length - i); while (l > 1 && !d.has(doan.substr(i, l))) l--; ra.push(doan.substr(i, l)); i += l; } return ra; };
  /* thiếu một từ là bỏ cả câu, thà không có còn hơn dạy thiếu; 不 đứng trước thanh 4 đọc là bú */
  const LUONG = /^[个张杯本件条块位次天年只瓶碗把家点些下样斤份盒包双间辆台句封首顿趟遍场种]/;
  const chuan = z => { const tu = cat(z), p = tu.map((w, i) => { let y = (EV.so.tuDien().get(w) || {}).py || ''; if (w.length === 1) y = y.toLowerCase(); /* 张 đứng một mình là lượng từ, không phải họ Trương */
    if (w === '一' && LUONG.test(tu[i + 1] || '') && !/[第十百零〇一二三四五六七八九]$/.test(tu[i - 1] || '')) y = /^[^\sāēīōūǖáéíóúǘǎěǐǒǔǚ]*[àèìòùǜ]/i.test((EV.so.tuDien().get(tu[i + 1]) || {}).py || '') ? 'yí' : 'yì'; return y; }); return p.every(Boolean) ? p.join(' ').replace(/ r(?=\s|$)/g, 'r').replace(/\bbù(\s?)(?=[a-z]*[àèìòùǜ])/g, 'bú$1') : ''; };
  const THANH = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
  const chuThanh = s => { const ra = []; for (const c of s.normalize('NFD').toLowerCase()) if (THANH[c]) ra.length && (ra[ra.length - 1][1] = THANH[c]); else if (/[a-z]/.test(c)) ra.push([c, 0]); return ra; };
  const NHIEU = /[了得地长行还都重觉乐没着过好为和种发便大给足背场会倒当假空难数教相兴应中间只切少几分朝调弹转传藏差处担冲挑更华解卷落省散系要结]/;
  /* chữ nhiều âm: tài liệu ghi đúng một trong các âm hợp lệ thì tin tài liệu */
  function hopLe(zh, py) { let o = ['']; const p = chuThanh(py).map(x => x.join('')).join(''); for (const w of cat(zh)) { const a = new Set([(EV.so.tuDien().get(w) || {}).py || ''].concat(((window.NHIEU_AM || {})[w] || '').split('/')).filter(Boolean).map(y => chuThanh(y).map(x => x.join('')).join(''))), n = []; for (const x of o) for (const y of a) if (p.startsWith(x + y)) n.push(x + y); o = n.slice(0, 60); if (!o.length) return false; } return o.includes(p); }
  /* tài liệu ghi phiên âm khác chuẩn: trả về bản chuẩn, không chắc thì bỏ qua */
  function soPy(zh, py) {
    const c = chuan(zh), tu = EV.so.tuDien().has(gon(zh)); if (!c || !py || cat(zh).some(w => !(EV.so.tuDien().get(w) || {}).py) || (NHIEU.test(zh) && (!tu || gon(zh).length === 1)) || /\d/.test(c) || hopLe(zh, py)) return '';
    if (chi(c) !== chi(py)) return c; const a = chuThanh(c), b = chuThanh(py); if (!b.some(x => x[1])) return '';
    return a.some((x, i) => x[1] && b[i] && b[i][1] && x[1] !== b[i][1] && !(/[不一]/.test(zh) && ((x[0] === 'u' && i && a[i - 1][0] === 'b') || (x[0] === 'i' && i && a[i - 1][0] === 'y')))) ? c : '';
  }
  // ---------- cắt một dòng
  function motDong(s) {
    s = s.replace(/^\s*(?:[-*•+>]|\d+\s*[.)])\s*/, '').trim(); const nguoi = (s.match(/^([A-ZĐ]|[\p{L}]{2,10})\s*[:：]\s*(?=[\u4e00-\u9fff])/u) || [])[0]; let vai = ''; if (nguoi && nguoi.length <= 3) { vai = nguoi[0]; s = s.slice(nguoi.length); }
    const han = s.match(/[\u4e00-\u9fff](?:[\u4e00-\u9fff，。！？、,!?]*[\u4e00-\u9fff])?[。！？!?]?/g); if (!han) return [];
    if (han.length > 1) { const m = s.split(/\s*[\/;；|]\s*/).filter(Boolean); if (m.length === han.length && m.every(x => HAN.test(x))) return m.flatMap(motDong); if (!/[a-zA-ZÀ-ỹ]/.test(s)) return han.map(z => ({ zh: z, py: '', vi: '', vai })); }
    const zh = han[0], n = gon(zh).length, con = s.replace(zh, ' \t '), khuc = con.split(/[\t|;:：()（）=\[\]]|\s[-–—]\s?|\s?[-–—]\s|^[-–—]|[-–—]$|\s\/\s|,(?=\S)/).map(x => x.trim()).filter(x => /[a-zA-ZÀ-ỹ]/.test(x)), ct = chi(chuan(zh)); let py = '', vi = [];
    for (const k of khuc) {
      if (HAN.test(k)) continue; if (!py && (chi(k) === ct || (dem(chi(k), n) && !/[đơưăạảãẹẻẽịỉĩọỏõụủũỵỷỹấầậẩẫếềệểễốồộổỗớờợởỡứừựửữắằặẳẵ]/i.test(k) && khuc.length > 1))) { py = k; continue; }
      if (!py) { const t = k.split(/\s+/); let ra = 0; for (let i = t.length - 1; i > 0 && !ra; i--) { const d = t.slice(0, i).join(' '); if (chi(d) === ct || (/[āēīōūǖǎěǐǒǔǚ]/i.test(d) && dem(chi(d), n) && !/[đơưăạảã]/i.test(d))) { py = d; k !== d && vi.push(t.slice(i).join(' ')); ra = 1; } } if (ra) continue; }
      vi.push(k);
    }
    return [{ zh, py: py.replace(/[,.!?，。]+$/, ''), vi: vi.join(', ').replace(/^[,\s]+|[,.\s]+$/g, '').replace(DAU_LOAI, ''), vai }];
  }
  // ---------- ghép dòng: nhiều vở và bảng trong Word ghi chữ Hán, phiên âm, nghĩa trên ba dòng liền nhau
  function ghepDong(ds) {
    const d = ds.map(x => x.trim()).filter(x => x && !/^\d+\s*[.)]?$/.test(x)), thuan = x => HAN.test(x) && !/[a-zA-ZÀ-ỹ]/.test(x.replace(/^[A-ZĐ]\s*[:：]/, '')), khac = x => x != null && !HAN.test(x) && x.length <= 160;
    const doi = d.filter((x, i) => thuan(x) && khac(d[i + 1]) && !khac(d[i + 2])).length, deu = (doi === 1 && d.length === 2) || (doi >= 2 && doi >= d.filter(thuan).length * .6), ra = [];
    for (let i = 0; i < d.length; i++) {
      const z = d[i], a = d[i + 1], b = d[i + 2]; if (!thuan(z) || !khac(a)) { ra.push(z); continue; }
      const c = chi(chuan(z)), py = chi(a) && (chi(a) === c || (khac(b) && dem(chi(a), gon(z).length) && !/[đơưăạảãẹẻẽịỉĩọỏõụủũ]/i.test(a)));
      if (py) { const co = khac(b) && !khac(d[i + 3]); ra.push([z, a].concat(co ? b : []).join(' | ')); i += co ? 2 : 1; } else if (deu) { ra.push(z + ' | ' + a); i++; } else ra.push(z);
    }
    return ra;
  }
  // ---------- dọn các kiểu trình bày hay gặp trước khi cắt dòng
  const TU_LOAI = '(?:(?:danh|động|tính|phó|đại|lượng|số|giới|liên|trợ|thán|trạng|số lượng|năng nguyện động|động lực|tượng thanh) từ|cụm từ|thành ngữ)', LA_LOAI = new RegExp('^' + TU_LOAI + '(?:[\\s,/;]+' + TU_LOAI + ')*$', 'i'), DAU_LOAI = new RegExp('^' + TU_LOAI + '(?:[\\s,/;]+' + TU_LOAI + ')*[\\s:,]+', 'i');
  const CO_THANH = /[āēīōūǖáéíóúǘǎěǐǒǔǚàèìòùǜ]/i, VIET = /[ăđơưạảầấậẩẫằắặẳẵẹẻẽềếệểễịỉĩọỏồốộổỗờớợởỡụủũừứựửữỳỵỷỹ]/i;
  /* bảng nhiều cột: bỏ cột số thứ tự, cột từ loại, cột lặp y hệt ở nhiều hàng (kiểu "DUYỆT"); một hàng có từ và câu ví dụ thì tách làm hai */
  function donBang(ds) {
    const o = ds.map(x => x.includes(' | ') ? x.split(' | ').map(c => c.trim()) : null), bang = o.filter(x => x && x.length >= 4 && x.some(c => HAN.test(c))); if (bang.length < 3) return ds;
    const n = new Map(); bang.forEach(x => new Set(x).forEach(c => n.set(c, (n.get(c) || 0) + 1)));
    return ds.flatMap((x, i) => { if (!bang.includes(o[i])) return [x]; const ra = []; for (const c of o[i]) { if (/^[\d.,\s]*$/.test(c) || LA_LOAI.test(c) || (!HAN.test(c) && bang.length >= 6 && n.get(c) > bang.length * .4)) continue; const y = c.replace(/^\/\s*|\s*\/$/g, '').replace(/^\[\s*|\s*\]$/g, ''); if (HAN.test(y) && (!ra.length || ra[ra.length - 1].some(z => HAN.test(z)) && ra[ra.length - 1].some(z => !HAN.test(z)))) ra.push([]); if (!ra.length) ra.push([]); ra[ra.length - 1].push(y); } return ra.map(a => a.join(' | ')); });
  }
  /* một dòng ghi liền: từ, phiên âm, nghĩa, câu ví dụ, phiên âm, nghĩa. Chỉ tách khi sau mỗi cụm chữ Hán đúng là phiên âm của nó */
  function tachDong(s) {
    if (s.includes('|') || !/[a-zA-ZÀ-ỹ]/.test(s)) return [s]; const k = s.split(/(?<=[a-zA-ZÀ-ỹ.,!?)\s])(?=[\u4e00-\u9fff])/).map(x => x.trim()).filter(Boolean), dau = HAN.test(k[0]) ? '' : k.shift() || ''; if (k.length < 2 || /[a-zA-ZÀ-ỹ]/.test(dau)) return [s];
    const khop = x => { const la = x.replace(/^[^a-zA-ZÀ-ỹ]+/, '').split(/\s+/), n = gon(x).length; for (let i = 1; i <= Math.min(la.length, n); i++) { const p = la.slice(0, i).join(' '); if (CO_THANH.test(p) && dem(chi(p), n)) return true; } return false; };
    return k.every(khop) ? k : [s];
  }
  /* đề thi và sách giáo khoa in phiên âm trên đầu chữ: chữ lấy ra thành từng cặp phiên âm, chữ Hán. Bỏ phiên âm, nối chữ lại thành câu */
  function boRuby(chu) {
    const tat = chu.split('\n').map(x => x.trim()).filter(Boolean), d = tat.filter(x => !VIET.test(x)); if (tat.length - d.length > tat.length * .12) return null; /* trung tâm in lại đề hay chèn vài dòng tiếng Việt ở đầu trang */ let cap = 0; for (let i = 1; i < d.length; i++) if (!HAN.test(d[i - 1]) && CO_THANH.test(d[i - 1]) && HAN.test(d[i]) && dem(chi(d[i - 1].replace(/^.*[．.]\s+/, '')), gon(d[i]).length)) cap++;
    if (cap < 25 || cap < d.filter(x => HAN.test(x)).length * .35) return null;
    return d.map(x => { if (/^H\d{5}/.test(x) || /第.*(?:题|部\s*分)|例\s*如/.test(x)) return '\n'; if (!HAN.test(x)) return /^[A-F](?:\s|$)|[★√×（）()]|\d\s*[．.]/.test(x) ? '\n' : '';
      return x.replace(/([A-Za-zÀ-ỹǎěǐǒǔǚǖǘǜāēīōū'’]+)\s*[，．。？！、：,.?!:]*/g, (m, w) => /^[A-F]$/.test(w) ? '\n' : '').replace(/\d+\s*[．.]/g, '\n').replace(/[★√×（）()]/g, '\n').replace(/[男女问]\s*[:：]/g, '\n').replace(/[ \t]+/g, ''); }).join('').split('\n').map(x => x.replace(/^[^\u4e00-\u9fff\d]+/, '')).filter(x => gon(x).length > 2).join('\n');
  }
  // ---------- đọc một tài liệu
  const PHON = window.PHON_GIAN || {};
  function docChu(ten, chu) {
    const link_ = chu.match(/https?:\/\/[^\s)]+/g) || []; let phon = 0; const gian0 = chu.replace(/https?:\/\/[^\s)]+/g, ' ').replace(/[\u4e00-\u9fff]/g, c => PHON[c] ? (phon++, PHON[c]) : c), ruby = boRuby(gian0), gian = ruby == null ? gian0 : ruby;
    /* bài đọc chỉ có tiếng Trung: giữ nguyên từng câu để xin nghĩa, không nhặt từ rời ra dạy */
    const soHan = (gian.match(/[\u4e00-\u9fff]/g) || []).length, don = ruby != null || soHan > 120 && !/[ăđơưạảầấậẩẫằắặẳẵẹẻẽềếệểễịỉĩọỏồốộổỗờớợởỡụủũừứựửữỳỵỷỹ]/i.test(gian) && ((gian.match(/[a-z]/gi) || []).length < soHan * .5 || soHan > 1500), cauDon = s => (s.match(/[^。！？!?；;]+[。！？!?；;”」]*/g) || []).map(x => x.trim()).filter(x => gon(x).length > 1 && gon(x).length <= 60).map(zh => ({ zh, py: '', vi: '', vai: '' }));
    const muc = (don ? gian.split('\n').flatMap(s => ruby == null && gon(s).length <= 6 && !/[。！？，]/.test(s) ? motDong(s) : cauDon(s)) : ghepDong(donBang(gian.split('\n')).flatMap(tachDong)).flatMap(motDong)).filter(x => gon(x.zh)), vi = muc.map(x => x.vi).join(' '), anh = vi.trim().length > 40 && !/[ăâđôơưảãạằắặầấậềếệịọồốộờớợụừứựỳý]/i.test(vi); /* không tính à, á, è… vì bộ thẻ tiếng Anh hay kèm phiên âm */
    if (anh) muc.forEach(x => { x.anh = x.vi; x.vi = ''; });
    return { ten, muc, link: link_, phon, anh, don, loai: muc.length ? 'hoc' : link_.length ? 'video' : 'khac' };
  }
  const daCo = () => { const m = new Map(); for (const c of EV.lopTat().flatMap(b => Object.entries(b.manh))) m.set(gon(c[1].zh), Object.assign({ khoa: c[0] }, c[1])); return m; };
  /* xếp loại từng mảnh rồi gộp các tài liệu lại */
  function xet(ds, S) {
    const co = daCo(), choCu = new Set((S.cho || []).map(x => gon(x.zh))), thay = new Map(), kq = { ds, moi: [], trung: [], thieu: [], kho: [], khac: [], lap: 0 }, d = EV.so.tuDien();
    for (const t of ds) for (const m of t.muc) {
      const k = gon(m.zh), cu = thay.get(k); if (cu) { kq.lap++; cu.nguon.includes(t.ten) || cu.nguon.push(t.ten); if (!cu.vi && m.vi) cu.vi = m.vi; if (!cu.py && m.py) cu.py = m.py; continue; }
      thay.set(k, Object.assign({ nguon: [t.ten] }, m));
    }
    const donTen = new Set(ds.filter(t => t.don).map(t => t.ten)), t0 = m => m.nguon.every(n => donTen.has(n)); /* bài toàn tiếng Trung thì không tự điền nghĩa cho từ lẻ */
    for (const [k, m] of thay) {
      const tu = cat(m.zh); if (co.has(k)) { kq.trung.push(m); continue; } if (choCu.has(k)) { kq.lap++; continue; }
      if (!m.vi && !t0(m)) { const w = d.get(k); if (w && w.vi) { m.vi = w.vi; m.them = 'nghĩa'; } } const c = soPy(m.zh, m.py); if (c) { kq.khac.push({ zh: m.zh, ghi: m.py, chuan: c }); m.py = c; } if (!m.py) { m.py = chuan(m.zh); m.them = (m.them ? m.them + ', ' : '') + 'phiên âm'; }
      if (!m.vi || !m.py) kq.thieu.push(m); else if (k.length > 10 || tu.filter(w => ((d.get(w) || {}).cap | 0) >= 5).length * 2 > tu.length) kq.kho.push(m); else kq.moi.push(m);
    }
    /* tài liệu có nhiều mảnh dùng được nhất làm đường đi chính, còn lại bổ sung */
    const dem_ = t => kq.moi.filter(m => m.nguon[0] === t.ten).length, thu = ds.slice().sort((a, b) => dem_(b) - dem_(a)).map(t => t.ten); kq.chinh = kq.moi.length ? thu[0] : ''; kq.moi.sort((a, b) => thu.indexOf(a.nguon[0]) - thu.indexOf(b.nguon[0])); return kq;
  }
  // ---------- dựng buổi từ các mảnh: cùng một bộ mảnh luôn ra cùng một buổi
  const noiVi = ds => ds.map(m => m.vi.replace(/[.!]+$/, '')).join(', ');
  const SO = 6, VAI = ['lan', 'ban', 'ba', 'thay', 'khach', 'nam2'];
  function dung(b) {
    const c = b.muc, C = c.map(x => ({ zh: x.zh, py: x.py, vi: x.vi })), K = c.map(x => gon(x.zh)), sai = i => [...new Set(C.map((_, n) => C[(i + n) % C.length].vi).concat('Hẹn mai gặp', 'Mình đang bận'))].filter(v => v !== C[i].vi).slice(0, 2), dai = C.map((x, i) => i).sort((x, y) => K[y].length - K[x].length), M = (i, o) => Object.assign({ manh: K[i] }, o), V = i => VAI[(i + b.so.length + (parseInt(b.so.slice(1), 10) || 0)) % VAI.length];
    const mieng = (i, tinh) => M(i, { d: 'mieng', nguoi: V(i), tinh, mau: C[i], khac: [], goi: 'Tiếng đầu là ' + C[i].py.split(' ')[0] + '.', ki: 'noi', m: 3 }), nhanh = i => M(i, { d: 'nhanh', nguoi: V(i), tinh: 'Có người gọi với theo bạn, nói rất nhanh.', nghe: C[i].zh, hoi: 'Người đó nói gì?', dung: C[i].vi, sai: sai(i), giai: C[i].zh + ' ' + C[i].py, ki: 'nghe', m: 3 });
    const doi = []; for (let i = 0; i < C.length; i += 2) doi.push([i, i + 1].filter(j => j < C.length));
    const phan = [
      { ten: 'Vào lớp', phut: 2, viec: [{ d: 'canh', tieu: 'Lấy từ tài liệu của bạn', noi: ['Hai câu này nằm trong thứ bạn vừa thả vào. Nghe thử, chưa cần hiểu.'], loi: dai.slice(0, 2).map(i => ({ ai: V(i), zh: C[i].zh, vi: '' })), tiep: 'Mình muốn hiểu' }] },
      { ten: 'Ôn bài cũ', phut: 2, viec: [{ d: 'on_cu' }] },
      { ten: 'Vệ giảng bài', phut: 5, viec: doi.flatMap((p, n) => [{ d: 'loi', lv: 'dung-cho', tieu: `Câu ${p.map(j => j + 1).join(' và ')}`, noi: ['Nghe rồi đọc theo. ' + (p.some(j => c[j].them) ? 'Phần tài liệu thiếu, app đã thêm vào.' : 'Nghĩa lấy đúng như bạn ghi.')], cau: p.map(j => C[j]), tiep: 'Tiếp' }].concat(n < 2 ? [M(p[0], { d: 'chon', hoi: 'Câu vừa nghe nghĩa là gì?', nghe: C[p[0]].zh, dung: C[p[0]].vi, sai: sai(p[0]), giai: C[p[0]].zh + ' ' + C[p[0]].py, ki: 'nghe', m: 1 })] : [])) },
      { ten: 'Làm cùng Vệ', phut: 5, viec: C.map((x, i) => i % 2 ? M(i, { d: 'chep', nghe: x.zh, dung: [chi(x.py), chi(x.py).replace(/v/g, 'u')], mau: x, ki: 'nghe', m: 2 }) : M(i, { d: 'theo', mau: x, meo: 'Bắt chước nhịp lên xuống trước, tốc độ sau.', ki: 'noi', m: 1 })) },
      { ten: 'Tự làm', phut: 4, viec: [M(dai[0], { d: 'doc_that', khung: 'giay', dong: [{ zh: C[dai[0]].zh }], hoi: 'Có người để lại tờ giấy này. Họ viết gì?', dung: C[dai[0]].vi, sai: sai(dai[0]), giai: C[dai[0]].py, ki: 'doc', m: 2 })].concat(dai.slice(-2).map(i => M(i, { d: 'viet', nguoi: V(i), ten: '', tinh: `Nhắn cho người này ý: “${C[i].vi}”.`, truoc: '', khoa: [[K[i]]], mau: [C[i]], goi: 'Gõ ' + chi(C[i].py) + '.', ki: 'viet', m: 3 }))) },
      { ten: 'Dùng thật', phut: 6, viec: [nhanh(dai[0]), mieng(dai[dai.length - 1], `Bạn cần nói: “${C[dai[dai.length - 1]].vi}”. Không có đáp án để chọn.`), nhanh(dai[1]), ...dai.slice(1, 4).map(i => mieng(i, `Người này đang chờ bạn. Nói: “${C[i].vi}”.`))] },
      { ten: 'Dặn dò', phut: 2, viec: [{ d: 'ket', tieu: 'Hết buổi', noi: 'Những câu này từ tài liệu của bạn, giờ bạn nói được rồi.', bai_ve: [`Dùng “${C[0].vi}” bằng tiếng Trung một lần trong ngày hôm nay.`, 'Mở lại tài liệu gốc, che phần nghĩa, đọc thử các câu vừa học.'], hoi: 'Câu nào thấy vô ích, hoặc nghĩa ghi chưa đúng?' }] }];
    return { so: b.so, rieng: 1, ten: b.ten, tap: b.ten, treo: `${C.length} câu từ tài liệu của bạn: ${noiVi(c.slice(0, 2))}…`, dich: noiVi(c), phut: 26, manh: Object.fromEntries(K.map((k, i) => [k, C[i]])), phan };
  }
  const xong = (S, so) => !!(S.buoi[so] && (S.buoi[so].xong || (S.buoi[so].cu || []).length));
  /* chỉ dựng tối đa ba buổi chưa học, phần còn lại nằm chờ */
  function tiep(S) {
    S.rieng = S.rieng || []; S.cho = S.cho || []; let n = 0;
    while (S.cho.length >= 3 && S.rieng.filter(b => !xong(S, b.so)).length < 3) { const lay = S.cho.length < SO + 3 ? Math.min(S.cho.length, 8) : SO, muc = S.cho.splice(0, lay), dem = new Map(); muc.forEach(m => m.nguon.forEach(x => dem.set(x, (dem.get(x) || 0) + 1))); const nhat = [...dem].sort((a, b) => b[1] - a[1])[0], ten = nhat[1] * 2 >= muc.length ? nhat[0] : 'Tổng hợp nhiều tài liệu', tr = S.rieng.filter(b => b.goc === ten).length; S.so_rieng = (S.so_rieng || 0) + 1; S.rieng.push({ so: 'r' + S.so_rieng, goc: ten, ten: ten + (tr ? ', phần ' + (tr + 1) : ''), muc }); n++; } return n;
  }
  const nap = (S, kq) => { S.cho = (S.cho || []).concat(kq.moi, kq.kho).map(m => ({ zh: m.zh, py: m.py, vi: m.vi, nguon: m.nguon, them: m.them || '' })); return tiep(S); };
  /* hồ sơ học lưu chung một chỗ có trần 5 MB: chỉ giữ sẵn TRAN câu chờ. Phần dư nằm trong kho tổng hợp (gop.js), học vơi thì lấy tiếp.
     S.xep: mã tài liệu người dùng đã nhờ xếp buổi (chỉ cất vào Sổ thì không tự dạy). S.du: số câu còn trong kho. */
  const TRAN = 400, VOI = 60;
  function layKho(S, kho, moi) {
    const G = window.GOP, co = new Set([...daCo().keys()].map(G.khoa)), cho = new Set((S.cho || []).map(m => G.khoa(m.zh))), xep = new Set(S.xep || []), uu = new Set(moi || []);
    const ds = G.xepHoc(kho.muc.filter(e => e.vi && e.py && e.ids.some(i => xep.has(i)) && !co.has(e.k) && !cho.has(e.k))), ra = e => ({ zh: e.zh, py: e.py, vi: e.vi, nguon: e.nguon.slice(0, 6), them: '' }), truoc = e => e.ids.some(i => uu.has(i));
    S.cho = ds.filter(truoc).map(ra).concat(S.cho || [], ds.filter(e => !truoc(e)).map(ra)); S.du = Math.max(0, S.cho.length - TRAN); S.cho.length = Math.min(S.cho.length, TRAN); delete S.con;
  }
  const nhoXep = async S => { if (S.xep) return; const ten = new Set((S.rieng || []).flatMap(b => b.muc).concat(S.cho || []).flatMap(m => m.nguon)); S.xep = [...new Set((S.con || []).concat((await EV.so.cua()).filter(t => ten.has(t.ten)).map(t => t.id)))]; };
  /* tài liệu bị xoá: rút câu chỉ có ở đó khỏi hàng chờ và các buổi chưa đụng tới. Buổi đã học thì giữ */
  function goKhoi(S, t, conTen) {
    S.xep = (S.xep || []).filter(i => i !== t.id); if (conTen) return; const bo = ds => ds.map(m => Object.assign({}, m, { nguon: m.nguon.filter(x => x !== t.ten) })).filter(m => m.nguon.length);
    S.cho = bo(S.cho || []); const ve_ = []; S.rieng = (S.rieng || []).filter(b => { if (S.buoi[b.so]) return true; const m = bo(b.muc); /* buổi mang tên tài liệu này thì dựng lại, để không còn tên cũ */ if (m.length >= 3 && b.goc !== t.ten) { b.muc = m; return true; } ve_.push(...m); return false; }); S.cho = ve_.concat(S.cho); tiep(S);
  }
  EV.goTL = (t, conTen) => { const S = hs().lop; if (!S) return; goKhoi(S, t, conTen); if (cuoi) { cuoi.kq.ds = cuoi.kq.ds.filter(d => d.id !== t.id); cuoi.buoi = cuoi.buoi.filter(so => S.rieng.some(b => b.so === so)); } luu(); };
  let dangNap = false;
  async function napTiep() {
    if (dangNap || !hs()) return; const S = hs().lop; if (!S || !(S.du || (S.con || []).length) || (S.cho || []).length >= VOI) return; dangNap = true;
    try { await nhoXep(S); layKho(S, await EV.kho.lay()); tiep(S); luu(); } catch (e) { /* kho đang bận: lần sau thử lại */ } finally { dangNap = false; }
  }
  addEventListener('hashchange', () => setTimeout(napTiep, 900));
  window.XEP = { goKhoi, TRAN, layKho, napTiep, chuan, cat, motDong, ghepDong, docChu, xet, dung, tiep, nap, soPy, gon };

  // ---------- màn thả tài liệu: một ô nhận mọi thứ
  let cuoi = null, dangDoc = null;
  const LOP = () => hs().lop || (hs().lop = { nam: {}, buoi: {}, do_truoc: null }), laAnh = t => t.loai === 'anh' || (t.loai === 'pdf' && !(t.chu || '').trim());
  async function chayXep(ds, hong, mau) {
    const S = LOP(); let kho = null; if (!mau) try { await nhoXep(S); } catch (e) { /* kho đóng: xếp theo cách cũ bên dưới */ }
    const truoc = JSON.stringify([S.rieng || [], S.cho || [], S.so_rieng || 0, S.du || 0, S.xep || null]), doc_ = ds.map(t => { const r = docChu(t.ten, t.chu || ''); if (!mau && t.id && r.muc.length) EV.kho.nho(t, r); return Object.assign(r, { id: t.id, anhChup: laAnh(t), am: t.loai === 'am' && t.id }); });
    /* câu ở tệp này thiếu nghĩa mà tệp khác có thì lấy từ kho chung */
    if (!mau) try { kho = await EV.kho.lay(); for (const t of doc_) for (const m of t.muc) if (!m.vi || !m.py) { const e = kho.map.get(window.GOP.khoa(m.zh)); if (e) { m.vi = m.vi || e.vi; m.py = m.py || e.py; } } } catch (e) { kho = null; }
    const kq = xet(doc_.map(t => Object.assign({}, t, { muc: t.muc.filter(m => !window.GOP.rac(m.zh)) })), S); let n; if (kho) { const id = ds.map(t => t.id).filter(Boolean); S.xep = [...new Set((S.xep || []).concat(id))]; layKho(S, kho, id); n = tiep(S); } else n = nap(S, kq); luu(); dangDoc = null; cuoi = { kq, kho: kho && kho.dem, n, con: S.cho.length, truoc, hong: hong || [], mau, buoi: S.rieng.slice(S.rieng.length - n).map(b => b.so) }; location.hash === '#tha' ? (EV.di(), scrollTo(0, 0)) : toi('tha');
  }
  /* mỗi tệp một dòng, có trạng thái riêng: biết tệp nào được, tệp nào hỏng vì sao */
  const dongDoc = d => h('li.' + d.tt, null, h('i.tt', { 'aria-hidden': 'true' }), h('div.than', null, h('b', null, d.ten), h('small', null, { cho: 'Đang chờ', doc: 'Đang đọc…', xong: d.ghi || 'Đọc xong', hong: d.ghi && d.ghi[0].toUpperCase() + d.ghi.slice(1), rieng: d.ghi }[d.tt])), d.xoa ? nut('Xoá', d.xoa, 'nho', { 'aria-label': 'Xoá ' + d.ten }) : null);
  const veDoc = () => { const o = document.getElementById('ds-doc'); if (o) o.replaceChildren(...(dangDoc || []).map(dongDoc)); };
  async function docLan(ds) { /* ds: [{ ten, lam: async () => tài liệu trong Sổ, hoặc ném lỗi có lời giải thích }] */
    if (dangDoc) return bao('Đợi đọc xong đợt này rồi thả tiếp nhé.'); dangDoc = ds.map(d => ({ ten: d.ten, tt: 'cho' })); if (location.hash === '#tha') EV.di(); else toi('tha'); const ra = [], hong = [];
    for (let i = 0; i < ds.length; i++) { const d = dangDoc[i]; d.tt = 'doc'; veDoc(); try { const t = await ds[i].lam(); ra.push(t); d.tt = 'xong'; d.ghi = laAnh(t) ? 'Là ảnh chụp, đã cất vào Sổ' : t.loai === 'am' ? 'Tệp nghe, đã cất vào Sổ' : ''; } catch (e) { d.tt = 'hong'; d.ghi = e.message || 'Chưa đọc được'; hong.push(d.ten + ': ' + d.ghi); } veDoc(); }
    dangDoc = null; if (!hs()) return; chayXep(ra, hong);
  }
  const thaTep = async fs => docLan((await window.DOCTEP.moGoi([...fs])).slice(0, 60).map(f => ({ ten: f.name, lam: async () => { if (f.loi) throw new Error(f.loi); const r = await EV.so.nhapTep([f], ''); if (r.ds[0]) return r.ds[0]; throw new Error((r.hong[0] || '').replace(f.name, '').replace(/^ \(|\)$/g, '') || 'chưa đọc được'); } })));
  const homNay = () => new Date().toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }), tenChu = c => (c.match(/[\u4e00-\u9fff]{1,8}/) || ['Ghi chú'])[0] + ', ' + homNay();
  async function docTrang(u) {
    const r = await Promise.race([window.LAYTRANG(u), new Promise(ok => setTimeout(() => ok({ loi: 'trang trả lời quá lâu, thử lại sau hoặc chép chữ rồi dán vào' }), 40000))]); if (r.loi) throw new Error(r.loi); const b = Uint8Array.from(atob(r.b), c => c.charCodeAt(0)), dau = new TextDecoder('latin1').decode(b.subarray(0, 3000)), ma = ((r.kieu || '').match(/charset=["']?([\w-]+)/i) || dau.match(/charset=["']?([\w-]+)/i) || [])[1]; let s; try { s = ma ? new TextDecoder(ma).decode(b) : window.DOCTEP.giaiMa(b); } catch (e) { s = window.DOCTEP.giaiMa(b); }
    const t = window.DOCTEP.chuHTML(s); if (!HAN.test(t.chu)) throw new Error('trang này không có chữ Trung, hoặc phải đăng nhập mới xem được'); return EV.so.them({ ten: t.ten || new URL(u).hostname, chu: t.chu.slice(0, 3e5), link: u });
  }
  const docLink = u => ({ ten: u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60), lam: async () => {
    if (/docs\.google\.com\/document/.test(u) && EV.docGoogle) { const r = await EV.docGoogle(u); if (r.loi) throw new Error(r.loi); return EV.so.them({ ten: r.ten, chu: r.chu, link: u, thu_muc: 'Google Docs' }); }
    if (EV.maYT(u)) { await EV.so.them({ ten: 'Video YouTube', loai: 'link', link: u }); throw new Error('App không xem được video. Link đã cất vào Sổ.'); }
    if (window.LAYTRANG) return docTrang(u); await EV.so.them({ ten: u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60), loai: 'link', link: u }); throw new Error('Trình duyệt không cho app đọc trang khác. Link đã cất vào Sổ, bạn chép phần chữ rồi dán vào đây.');
  } });
  function nhanChu(chu) { chu = (chu || '').trim(); if (!chu) return; const lk = chu.split(/\s+/); if (lk.every(x => /^https?:\/\/[^\s]+$/i.test(x))) return docLan(lk.slice(0, 20).map(docLink)); if (!HAN.test(chu)) return bao('Chưa thấy chữ Hán nào trong phần vừa dán.'); return docLan([{ ten: tenChu(chu), lam: () => EV.so.them({ ten: tenChu(chu), chu }) }]); }
  EV.nhoNghia = ds => nhoAI({ ds: [], thieu: ds }); EV.xepTL = ds => chayXep(ds); EV.nhanChu = nhanChu; EV.nhanTep = thaTep;
  /* Tài liệu tới từ ngoài app (chia sẻ trên điện thoại; thư mục tự nhận, phím tắt, Gửi tới trên máy tính): [{ chu }] hoặc [{ ten, url }]. Đang làm bài thì cất lại, xong bài mới đọc. */
  const hangCho = []; let dangXa = false, henXa = 0; const ranh = () => hs() && !dangDoc && !document.body.classList.contains('tap') && !document.getElementById('lot-xac');
  async function xaHang() { if (dangXa || !hangCho.length || !ranh()) return; dangXa = true; try { const ds = hangCho.splice(0), tep = [], chu = ds.filter(x => x.chu).map(x => x.chu).join('\n'); for (const x of ds) if (x.url) try { const r = await fetch(x.url); if (r.ok) tep.push(new File([await r.blob()], x.ten)); } catch (e) { bao('Chưa lấy được ' + x.ten + '.'); } if (tep.length) await thaTep(tep); if (chu) { if (tep.length) hangCho.push({ chu }); else await nhanChu(chu); } } finally { dangXa = false; } }
  window.EVO_NHAN = ds => { hangCho.push(...ds); if (hs() && document.body.classList.contains('tap')) bao('Đã nhận tài liệu. Xong bài này app sẽ đọc.'); clearTimeout(henXa); henXa = setTimeout(xaHang, 350); /* gom các tệp tới sát nhau thành một đợt */ }; addEventListener('hashchange', () => setTimeout(xaHang, 700)); setInterval(() => { if (hangCho.length) xaHang(); }, 4000);
  /* kéo tệp vào đâu trong cửa sổ cũng nhận; màn Sổ tự lo vì ở đó chỉ cất, không xếp buổi */
  const phu = () => document.getElementById('phu-tha'), nhanKeo = e => e.dataTransfer && [...e.dataTransfer.types].some(t => t === 'Files' || t === 'text/uri-list' || t === 'text/plain') && !location.hash.startsWith('#so') && hs() && !(e.target.closest && e.target.closest('input,textarea') && ![...e.dataTransfer.types].includes('Files'));
  if (window.document && document.body && document.addEventListener) {
    let sau = 0; const tat = () => { sau = 0; const p = phu(); if (p) p.remove(); };
    addEventListener('dragenter', e => { if (!nhanKeo(e)) return; sau++; if (!phu()) document.body.append(h('div', { id: 'phu-tha' }, h('p', null, h('span', null, document.body.classList.contains('tap') ? 'Thả ra, xong bài app sẽ đọc' : 'Thả ra, app tự đọc và xếp thành buổi học', h('small', null, 'PDF, Word, Excel, PowerPoint, Anki, epub, txt, phụ đề, zip, mp3'))))); }); addEventListener('dragleave', () => { if (sau && --sau <= 0) tat(); });
    addEventListener('dragover', e => { if (nhanKeo(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
    addEventListener('drop', e => { const co = nhanKeo(e); tat(); if (!co) return; e.preventDefault(); const fs = [...e.dataTransfer.files], chu = e.dataTransfer.getData('text/uri-list').split('\n').filter(x => x && x[0] !== '#').join('\n') || e.dataTransfer.getData('text/plain'); if (document.body.classList.contains('tap')) { hangCho.push(...fs.map(f => ({ ten: f.name, url: URL.createObjectURL(f) })), ...(fs.length ? [] : [{ chu }])); return bao('Đã nhận. Xong bài này app sẽ đọc.'); } if (fs.length) thaTep(fs); else nhanChu(chu); });
    addEventListener('paste', e => { if (!hs() || document.body.classList.contains('tap') || /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '') || e.target.isContentEditable) return; const fs = [...e.clipboardData.files], chu = e.clipboardData.getData('text/plain'); if (fs.length) { e.preventDefault(); thaTep(fs); } else if (HAN.test(chu) || /^https?:\/\/\S+$/i.test(chu.trim())) { e.preventDefault(); nhanChu(chu); } });
  }
  const cauBao = c => { const k = c.kq, p = []; if (c.n) p.push(`Đã xếp ${k.moi.length + k.kho.length} câu mới, có ${c.n} buổi học sẵn.`); else p.push(k.moi.length + k.kho.length && c.con < 3 ? `Mới gom được ${c.con} câu, cần ít nhất 3 câu mới dựng thành buổi. Thả thêm nhé.` : k.moi.length + k.kho.length ? 'Các câu mới đang xếp hàng, học bớt buổi đang có thì buổi mới mở ra.' : 'Chưa có câu mới nào để dạy.'); if (k.trung.length) p.push(`${k.trung.length} câu bạn đã có trong lớp nên không dạy lại.`); if (c.kho && c.kho.doc > 1) p.push(`Gộp với tài liệu cũ, kho của bạn có ${c.kho.con.toLocaleString('vi-VN')} từ và câu, đã bỏ ${(c.kho.lap + c.kho.gan).toLocaleString('vi-VN')} chỗ lặp.`); return p.join(' '); };
  const LOAI = t => t.am ? 'Tệp nghe. Đã cất vào Sổ, mở ra là nghe được.' : t.anhChup ? 'Là ảnh chụp nên app chưa đọc được chữ. Đã cất vào Sổ.' : t.loai === 'hoc' ? `Đọc được ${t.muc.length} câu hoặc từ.${t.phon ? ' Có chữ phồn thể, app đã đổi sang giản thể.' : ''}${t.anh ? ' Nghĩa ghi bằng tiếng Anh nên app chưa dùng.' : ''}` : t.loai === 'video' ? `${t.link.length} link. App không xem được video nên để riêng.` : 'Không thấy tiếng Trung. Để riêng, không dạy.';
  const gap = (ten, ds, f) => ds.length ? h('details', null, h('summary', null, `${ten} (${ds.length})`), h('ul.ds', null, ds.slice(0, 80).map(x => h('li', null, h('div.than', null, f(x)))))) : null, dongM = m => [h('span.zh', { lang: 'zh-CN', style: 'font-size:22px' }, m.zh), h('p.phu', null, [m.py, m.vi || m.anh].filter(Boolean).join(', '), m.them ? ` (app thêm ${m.them})` : '')];
  /* câu chưa có nghĩa, hoặc ảnh chụp: chép sẵn câu lệnh để hỏi AI người dùng đang có, trả lời dán ngược vào ô trên */
  const DANG = 'Trả về mỗi câu một dòng, đúng dạng: chữ Hán | phiên âm có dấu thanh | nghĩa tiếng Việt. Không thêm lời dẫn, không đánh số.';
  function nhoAI(k) {
    const a = k.ds.some(t => t.anhChup), n = k.thieu.length; if (!a && !n) return null;
    return h('div.nho-ai', null, h('h3', null, n ? `${n} câu chưa có nghĩa nên chưa dạy được` : 'Ảnh chụp thì nhờ AI đọc hộ'), h('p', null, n ? 'Chép câu lệnh, gửi cho ChatGPT, Gemini hay Claude, rồi dán câu trả lời vào ô Thả thêm bên dưới.' : 'Chép câu lệnh, gửi kèm ảnh cho ChatGPT, Gemini hay Claude, rồi dán câu trả lời vào ô Thả thêm bên dưới.'),
      h('div.hang', null, n ? nut(n > 40 ? 'Chép câu lệnh, 40 câu đầu' : 'Chép câu lệnh xin nghĩa', () => EV.chep('Ghi phiên âm và nghĩa tiếng Việt tự nhiên cho các câu tiếng Trung dưới đây. ' + DANG + '\n\n' + k.thieu.slice(0, 40).map(m => m.zh).join('\n'))) : null, a ? nut('Chép câu lệnh đọc ảnh', () => EV.chep('Đọc hết chữ tiếng Trung trong ảnh mình gửi kèm, giữ đúng thứ tự, không bịa chỗ không đọc được. ' + DANG)) : null));
  }
  function ketQua() {
    const c = cuoi, k = c.kq, S = LOP(), moi = (S.rieng || []).filter(b => c.buoi.includes(b.so)), hoc = moi.some(b => S.buoi[b.so]);
    return h('section', { id: 'kq-tha' }, h('h2', null, 'App đã làm gì'), h('p', { role: 'status' }, cauBao(c)), h('div.hang', null, moi.length ? link('Học buổi đầu', '#lop/' + moi[0].so, 'chinh') : null, c.kho ? link('Xem kho tổng hợp', '#kho') : null, hoc || !(k.moi.length + k.kho.length) ? null : nut('Hoàn tác', () => { const [a, b, s, du, xep] = JSON.parse(c.truoc); S.rieng = a; S.cho = b; S.du = du; S.xep = xep || []; S.so_rieng = s; luu(); cuoi = null; EV.di(); bao('Đã bỏ các buổi vừa xếp.' + (c.mau ? '' : ' Tài liệu vẫn còn trong Sổ.')); })),
      moi.length ? h('ol.ds', null, moi.map((b, i) => h('li', null, h('span.stt', null, i + 1), h('div.than', null, h('h3', null, b.ten), h('p.phu', null, noiVi(b.muc)))))) : null, nhoAI(k),
      k.khac.length ? [h('h3', null, 'Chỗ tài liệu ghi khác từ điển'), h('ul.ds', null, k.khac.map(x => h('li', null, h('div.than', null, h('span.zh', { lang: 'zh-CN', style: 'font-size:22px' }, x.zh), h('p', null, `Tài liệu ghi ${x.ghi}, từ điển ghi ${x.chuan}. App dạy theo từ điển.`)))))] : null,
      h('h3', null, 'Từng tài liệu'), h('ul.ds-doc', null, k.ds.map(t => dongDoc({ ten: t.ten, tt: t.loai === 'hoc' ? 'xong' : 'rieng', ghi: LOAI(t) + (t.ten === k.chinh && k.ds.length > 1 ? ' Dùng làm đường đi chính.' : ''), xoa: t.id && (async () => { const tl = await EV.so.lay('tl', t.id); if (tl && await EV.so.xoaHoi(tl)) EV.di(); }) })), c.hong.map(t => dongDoc({ ten: t.split(': ')[0], tt: 'hong', ghi: t.split(': ').slice(1).join(': ') }))),
      gap('Thiếu nghĩa, chưa dạy', k.thieu, dongM), gap('Khó hơn, xếp sau', k.kho, dongM), gap('Đã có trong lớp', k.trung, dongM));
  }
  const hangNoi = (ten, chu, f) => h('a.hang-bai', { href: '#ket-noi' }, h('span.than', null, h('b', null, ten), h('small', null, chu)));
  /* ô thả thấy rõ, ghi sẵn loại tệp nhận được. Thả lệch ra ngoài ô vẫn nhận */
  const NHAN = [['Thành bài học', ['PDF', 'Word .docx', 'Excel .xlsx', 'PowerPoint .pptx', 'Anki .apkg', 'epub', 'txt, csv, md', 'phụ đề .srt']], ['Để nghe', ['mp3', 'm4a', 'wav']], ['Gói nhiều tệp', ['zip']], ['Chỉ cất, chưa đọc chữ', ['ảnh', 'PDF chụp']]];
  const chonDi = () => EV.so.chonTep({ accept: window.DOCTEP.nhan + ',image/*' }, thaTep);
  const oTha = () => h('section.o-tha', { 'aria-label': 'Thả tệp' }, h('button.o-tha-nut', { type: 'button', onclick: chonDi }, EV.hinh('them'), h('b', null, matchMedia('(pointer:coarse)').matches ? 'Bấm để chọn tệp' : 'Kéo tệp vào đây'), h('span.phu', null, matchMedia('(pointer:coarse)').matches ? 'Chọn nhiều tệp một lúc cũng được' : 'hoặc bấm để chọn. Nhiều tệp một lúc cũng được')), h('dl.loai-tep', null, NHAN.map(([t, ds]) => h('div', null, h('dt', null, t), h('dd', null, ds.map(x => h('span', null, x)))))));
  EV.oThaNho = () => h('a.o-tha-nho', { href: '#tha' }, EV.hinh('them'), h('span', null, h('b', null, 'Thả tài liệu vào đây'), h('small', null, 'PDF, Word, Excel, Anki, zip, mp3… app xếp thành buổi học')));
  MAN.tha = () => {
    const o = h('textarea', { id: 'dan-chu', rows: '4', placeholder: '我要一杯奶茶。 Cho mình một ly trà sữa.' });
    ve(h('a.lui', { href: '#lop' }, 'Lớp học'), h('div.dau-lv', null, h('h1', null, 'Thả tài liệu'), EV.lv(null, 'dung-cho')), dangDoc ? h('ul.ds-doc', { id: 'ds-doc', role: 'status' }, dangDoc.map(dongDoc)) : cuoi ? [ketQua(), h('h2', null, 'Thả thêm')] : h('p', null, 'Vở ghi, bài khoá, danh sách từ, lộn xộn cũng được. App tự lọc, tự xếp thành buổi học.'),
      dangDoc ? null : oTha(), h('div.hop-nhan', null, h('label', { for: 'dan-chu' }, 'Dán chữ hoặc link'), o, h('div.hang', null, nut('Xếp giúp mình', () => { if (!o.value.trim()) { o.focus(); return bao('Dán gì đó vào ô trước đã, hoặc thả tệp ở ô bên trên.'); } nhanChu(o.value); }))),
      window.PC ? window.PC.muc() : null, cuoi || dangDoc ? null : [h('h2', null, 'Lấy từ chỗ khác'), window.MAY ? h('p', null, 'Đang ở Zalo, Chrome hay app Tệp: bấm Chia sẻ rồi chọn Evoludy. Hoặc bôi đen đoạn chữ rồi chọn Evoludy.') : null, hangNoi('Google Docs', 'Dán link vào ô trên là được'), hangNoi('Notion', 'Nối một lần, chọn trang muốn học'), hangNoi('Obsidian', 'Lấy cả thư mục ghi chú')],
      cuoi || dangDoc || !window.TAI_LIEU_MAU ? null : h('div', { style: 'margin-top:20px' }, h('h2', null, 'Chưa có gì để thả?'), h('p', null, 'Thử bằng năm tài liệu giả lộn xộn về đi mua trà sữa, có cả chỗ ghi sai để xem app có bắt được không.'), nut('Thử với tài liệu mẫu', () => chayXep(window.TAI_LIEU_MAU, [], 1))),
      h('p.phu', { style: 'margin-top:24px' }, 'App xếp theo luật và từ điển có sẵn, không gửi tài liệu của bạn đi đâu. Nghĩa thì app tin theo tài liệu, chưa tự kiểm được.'));
  };
  addEventListener('hashchange', () => { if (location.hash !== '#tha' && !location.hash.startsWith('#lop/r')) cuoi = null; });
})();
