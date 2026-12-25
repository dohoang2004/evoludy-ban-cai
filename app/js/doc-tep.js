/* Đọc chữ từ các loại tệp mà app tự mở được, không cần thư viện: Excel, PowerPoint, epub (đều là tệp nén chứa XML), phụ đề phim, trang web, txt đủ kiểu mã chữ Trung.
   Mỗi hàm nhận Blob, trả về chữ. Bảng thì mỗi hàng một dòng, các ô cách nhau bằng " | " để xep.js cắt ra chữ Hán, phiên âm, nghĩa. */
(function (g) {
  'use strict';
  const HAN = /[\u4e00-\u9fff]/, gonDong = s => s.replace(/[ \t\u00a0\u3000]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  /* txt từ Trung Quốc hay ghi bằng GBK hoặc UTF-16; đọc nhầm mã là ra chữ rác */
  function giaiMa(b) {
    if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('gb18030').decode(b); }
  }
  const chuTep = async f => giaiMa(new Uint8Array(await f.arrayBuffer())).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  // ---------- mở tệp nén (zip)
  async function moNen(f) {
    const b = new Uint8Array(await f.arrayBuffer()), v = new DataView(b.buffer), U = { decode: b => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('gb18030').decode(b); } } }, m = new Map(); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('nen');
    let n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true);
    while (n-- && v.getUint32(p, true) === 0x02014b50) { const dai = v.getUint16(p + 28, true); m.set(U.decode(b.subarray(p + 46, p + 46 + dai)), { k: v.getUint16(p + 10, true), c: v.getUint32(p + 20, true), to: v.getUint32(p + 24, true), o: v.getUint32(p + 42, true) }); p += 46 + dai + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
    const ruot = k => { const x = m.get(k), s = x.o + 30 + v.getUint16(x.o + 26, true) + v.getUint16(x.o + 28, true); return [x, b.subarray(s, s + x.c)]; };
    return { ten: [...m.keys()], to: k => m.get(k).to, bytes: async k => { const [x, d] = ruot(k); return x.k ? new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : d.slice(); }, doc: async k => { const x = m.get(k); if (!x || x.to > 4e7) return ''; const s = x.o + 30 + v.getUint16(x.o + 26, true) + v.getUint16(x.o + 28, true), d = b.subarray(s, s + x.c); return x.k ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : U.decode(d); } };
  }
  const xml = s => new DOMParser().parseFromString(s, 'application/xml'), the = (n, t) => [...n.getElementsByTagNameNS('*', t)], soTep = s => +(s.match(/(\d+)\.\w+$/) || [0, 0])[1];
  // ---------- Excel: mỗi hàng một dòng. Bỏ phần phiên âm kiểu Nhật (rPh) để chữ không bị lặp
  async function xlsx(f) {
    const z = await moNen(f), chung = the(xml(await z.doc('xl/sharedStrings.xml') || '<a/>'), 'si').map(s => the(s, 't').filter(t => !t.parentNode.localName.startsWith('rPh')).map(t => t.textContent).join('')), ra = [];
    for (const k of z.ten.filter(x => /^xl\/worksheets\/[^/]+\.xml$/.test(x)).sort((a, b) => soTep(a) - soTep(b))) for (const r of the(xml(await z.doc(k)), 'row')) { const o = the(r, 'c').map(c => { const t = c.getAttribute('t'), v = the(c, 'v')[0]; return (t === 's' ? chung[+(v && v.textContent)] || '' : t === 'inlineStr' ? the(c, 't').map(x => x.textContent).join('') : v ? v.textContent : '').replace(/\s+/g, ' ').trim(); }).filter(Boolean); if (o.length) ra.push(o.join(' | ')); }
    return ra.join('\n');
  }
  // ---------- PowerPoint: mỗi đoạn một dòng, bảng trong trang chiếu thì mỗi hàng một dòng
  async function pptx(f) {
    const z = await moNen(f), ra = [], doan = n => the(n, 'p').map(p => the(p, 't').map(t => t.textContent).join('').trim()).filter(Boolean);
    for (const k of z.ten.filter(x => /^ppt\/slides\/slide\d+\.xml$/.test(x)).sort((a, b) => soTep(a) - soTep(b))) { const d = xml(await z.doc(k)); the(d, 'tbl').forEach(b => { the(b, 'tr').forEach(r => ra.push(the(r, 'tc').map(c => doan(c).join(' ')).filter(Boolean).join(' | '))); b.remove(); }); ra.push(...doan(d), ''); }
    return gonDong(ra.join('\n'));
  }
  // ---------- trang web: lấy phần bài, bỏ thanh mục, quảng cáo; phiên âm đè trên chữ (ruby) bỏ đi, app tự ghép lại
  function chuHTML(s) {
    const d = new DOMParser().parseFromString(s, 'text/html'); d.querySelectorAll('script,style,noscript,template,svg,iframe,nav,header,footer,aside,form,button,select,rt,rp,[hidden],[aria-hidden=true]').forEach(x => x.remove());
    const han = x => (x.textContent.match(/[\u4e00-\u9fff]/g) || []).length, tat = han(d.body), goc = [...d.querySelectorAll('article,main,[role=main],#content,.content')].filter(x => han(x) > tat * .6).pop() || d.body;
    goc.querySelectorAll('tr').forEach(r => { r.replaceWith(d.createTextNode('\n' + [...r.children].map(c => c.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ') + '\n')); });
    const w = d.createTreeWalker(goc, 4); let n; const nut = []; while ((n = w.nextNode())) nut.push(n); nut.forEach(x => { if (!/^\n.*\n$/.test(x.data)) x.data = x.data.replace(/\s+/g, ' '); });
    goc.querySelectorAll('br').forEach(x => x.replaceWith('\n')); goc.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,section,blockquote,dt,dd,pre,table').forEach(x => { x.prepend('\n'); x.append('\n'); });
    return { ten: (d.title || '').trim().slice(0, 80), chu: gonDong(goc.textContent) };
  }
  async function epub(f) {
    const z = await moNen(f), k = z.ten.find(x => /\.opf$/i.test(x)), o = xml(await z.doc(k)), thu = k.includes('/') ? k.slice(0, k.lastIndexOf('/') + 1) : '', muc = Object.fromEntries(the(o, 'item').map(i => [i.getAttribute('id'), i.getAttribute('href')])); let ra = '';
    for (const r of the(o, 'itemref')) { const h = muc[r.getAttribute('idref')]; if (!h) continue; ra += chuHTML(await z.doc(thu + decodeURIComponent(h))).chu + '\n\n'; if (ra.length > 3e5) break; } return ra.trim();
  }
  // ---------- phụ đề phim: bỏ số thứ tự và mốc giờ; lời hai thứ tiếng trong cùng một lượt thì ghép thành một dòng
  function phuDe(s) {
    if (/^\[Script Info\]/m.test(s)) s = s.split('\n').filter(x => x.startsWith('Dialogue:')).map(x => x.split(',').slice(9).join(',').replace(/\{[^}]*\}/g, '').replace(/\\N/gi, '\n')).join('\n\n');
    return s.replace(/^WEBVTT.*$/m, '').split(/\n\s*\n/).map(k => { const d = k.split('\n').map(x => x.replace(/<[^>]+>|\{\\[^}]*\}/g, '').trim()).filter((x, i) => x && !/-->/.test(x) && !(i === 0 && /^\d+$/.test(x))); const zh = d.filter(x => HAN.test(x)), khac = d.filter(x => !HAN.test(x)); return zh.length ? [zh.join(''), khac.join(' ')].filter(Boolean).join(' | ') : khac.join(' '); }).filter(Boolean).join('\n');
  }
  // ---------- SQLite, chỉ đủ để đọc hết một bảng (bộ thẻ Anki là một tệp SQLite)
  function bangSQL(b, ten) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength), co = v.getUint16(16) === 1 ? 65536 : v.getUint16(16), dung = co - b[20], U = new TextDecoder(); if (U.decode(b.subarray(0, 15)) !== 'SQLite format 3') throw new Error('sql');
    const so = p => { let n = 0; for (let i = 0; i < 9; i++) { const c = b[p + i]; if (i === 8) return [n * 256 + c, 9]; n = n * 128 + (c & 127); if (c < 128) return [n, i + 1]; } };
    const hang = p => { let [dai, l] = so(p); p += l; p += so(p)[1]; const X = dung - 35, M = Math.floor((dung - 12) * 32 / 255) - 23; let gan = dai; if (dai > X) { gan = M + (dai - M) % (dung - 4); if (gan > X) gan = M; } const o = new Uint8Array(dai); o.set(b.subarray(p, p + gan)); let q = gan < dai ? v.getUint32(p + gan) : 0, i = gan; while (q && i < dai) { const s = (q - 1) * co, n = Math.min(dung - 4, dai - i); o.set(b.subarray(s + 4, s + 4 + n), i); i += n; q = v.getUint32(s); } return cot(o); };
    const cot = o => { const g = p => { let n = 0; for (let i = 0; i < 9; i++) { const c = o[p + i]; if (i === 8) return [n * 256 + c, 9]; n = n * 128 + (c & 127); if (c < 128) return [n, i + 1]; } }; let [dau, p] = g(0), q = dau; const ra = []; while (p < dau) { const [k, l] = g(p); p += l; const n = k >= 12 ? (k - (k % 2 ? 13 : 12)) / 2 : [0, 1, 2, 3, 4, 6, 8, 8, 0, 0, 0, 0][k]; ra.push(k >= 13 && k % 2 ? U.decode(o.subarray(q, q + n)) : k >= 1 && k <= 6 ? o.subarray(q, q + n).reduce((a, c, i) => i ? a * 256 + c : c > 127 ? c - 256 : c, 0) : k === 9 ? 1 : k === 8 ? 0 : null); q += n; } return ra; };
    const cay = (t, f, sau) => { const s = (t - 1) * co, d = s + (t === 1 ? 100 : 0), k = b[d], n = v.getUint16(d + 3); if (sau > 20) return; if (k === 13) for (let i = 0; i < n; i++) f(hang(s + v.getUint16(d + 8 + i * 2))); else if (k === 5) { for (let i = 0; i < n; i++) cay(v.getUint32(s + v.getUint16(d + 12 + i * 2)), f, sau + 1); cay(v.getUint32(d + 8), f, sau + 1); } };
    let goc = 0; cay(1, r => { if (r[0] === 'table' && r[1] === ten) goc = r[3]; }, 0); if (!goc) throw new Error('sql'); const ra = []; cay(goc, r => ra.push(r), 0); return ra;
  }
  /* bộ thẻ Anki: mỗi thẻ một dòng, các ô cách nhau bằng " | ". Tiếng và hình trong thẻ thì bỏ, app tự đọc bằng giọng của nó */
  async function apkg(f) {
    const z = await moNen(f), k = ['collection.anki21b', 'collection.anki21', 'collection.anki2'].find(x => z.ten.includes(x)); if (!k) throw new Error('nen'); let b = await z.bytes(k);
    if (k.endsWith('b')) { if (!g.fzstd) await new Promise((ok, loi) => { const e = document.createElement('script'); e.src = 'vendor/fzstd.umd.js'; e.onload = ok; e.onerror = loi; document.head.append(e); }); b = g.fzstd.decompress(b); }
    const sach = s => { const d = new DOMParser().parseFromString(s.replace(/\[(?:sound|anki):[^\]]*\]/g, ' ').replace(/<(?:br|\/div|\/p|\/li)[^>]*>/gi, ' ').replace(/\{\{c\d+::(.*?)(?:::.*?)?\}\}/g, '$1'), 'text/html'); d.querySelectorAll('style,script').forEach(x => x.remove()); return d.body.textContent.replace(/\|/g, '/').replace(/\s+/g, ' ').trim(); };
    return bangSQL(b, 'notes').map(r => { const co = new Set(); return String(r[6] || '').split('\x1f').map(sach).filter(x => x && !co.has(x) && co.add(x)).join(' | '); }).filter(Boolean).join('\n');
  }
  // ---------- zip: trả về từng tệp app đọc được bên trong. Tệp cùng gói thì cùng thư mục trong Sổ, để đề và tệp nghe đi với nhau
  const TIENG = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg' }, duoiCua = n => (n.match(/\.([a-z0-9]+)$/i) || ['', ''])[1].toLowerCase();
  async function moGoi(ds) {
    const ra = []; for (const f of ds) {
      if (duoiCua(f.name) !== 'zip') { ra.push(f); continue; } try {
        const z = await moNen(f), goi = f.name.replace(/\.zip$/i, '').slice(0, 40), trong = z.ten.filter(k => !/(^|\/)(__MACOSX|\.)/.test(k) && (LOAI[duoiCua(k)] || TIENG[duoiCua(k)] || /^(pdf|docx|jpe?g|png|webp|gif)$/.test(duoiCua(k)))); if (!trong.length) { ra.push(Object.assign(f, { loi: 'trong gói không có tệp nào app đọc được' })); continue; }
        for (const k of trong.slice(0, 60)) { if (z.to(k) > 2e8) continue; const d = duoiCua(k), n = new File([await z.bytes(k)], k.split('/').pop(), { type: TIENG[d] || (/^(jpe?g|png|webp|gif)$/.test(d) ? 'image/' + d.replace('jpg', 'jpeg') : '') }); n.thuMuc = trong.length > 1 ? goi : ''; ra.push(n); }
      } catch (e) { ra.push(Object.assign(f, { loi: 'gói nén hỏng hoặc có mật khẩu' })); } }
    return ra;
  }
  const LOAI = { xlsx, xlsm: xlsx, pptx, epub, apkg, srt: async f => phuDe(await chuTep(f)), html: async f => chuHTML(await chuTep(f)).chu, txt: chuTep, md: chuTep }; LOAI.vtt = LOAI.ass = LOAI.srt; LOAI.htm = LOAI.html; LOAI.markdown = LOAI.csv = LOAI.tsv = LOAI.txt;
  /* PDF cắt dòng theo bề ngang trang nên một câu hay bị chẻ đôi. Dòng gần đầy trang, chưa hết câu, dòng sau viết tiếp cùng loại chữ thì nối lại */
  function noiDong(s) {
    const ds = s.split('\n').map(x => x.trimEnd()), rong = x => [...x.trim()].reduce((a, c) => a + (/[\u2e80-\uffef]/.test(c) ? 2 : 1), 0), day = Math.max(0, ...ds.map(rong)), o = [];
    for (const x of ds) { const t = o[o.length - 1], n = x.trim(); if (t && n && rong(t.cuoi) >= day * .78 && day > 30 && !/[。！？；.!?;:：…”"）)\]|]$/.test(t.cuoi)) { const hanCuoi = /[\u4e00-\u9fff，、]$/.test(t.cuoi), hanDau = /^[\u4e00-\u9fff，、。！？]/.test(n); if (hanCuoi && hanDau || !hanCuoi && /^[a-zà-ỹđ]/.test(n)) { t.chu += (hanCuoi ? '' : ' ') + n; t.cuoi = n; continue; } } o.push({ chu: x, cuoi: x.trim() }); }
    return o.map(x => x.chu).join('\n');
  }
  g.DOCTEP = { noiDong, LOAI, TIENG, moGoi, bangSQL, chuTep, giaiMa, chuHTML, phuDe, nhan: '.' + ['pdf', 'docx', 'zip'].concat(Object.keys(TIENG), Object.keys(LOAI)).join(',.') };
})(window);
