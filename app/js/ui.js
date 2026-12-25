/* Giao diện Evoludy. Mọi chữ đi qua textContent, không dùng innerHTML cho dữ liệu. */
(function () {
  'use strict';
  const L = window.LOI, K = window.KHO, F = window.FSRS, $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
  const main = $('#noi-dung');
  let { d: DL, loi: loiDoc } = K.doc(), epSo = 0;
  // ---------- dựng phần tử
  function h(the, o, ...con) {
    const [t, ...lop] = the.split('.'), e = document.createElement(t || 'div'); if (lop.length) e.className = lop.join(' ');
    for (const k in o || {}) { const v = o[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
    for (const c of con.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
    return e;
  }
  /* d: tên trong bộ icon (bieu-tuong.js) hoặc một nét vẽ */
  const hinh = d => { const s = document.createElementNS(NS, 'svg'), them = (x, lop) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', x); if (lop) p.setAttribute('class', lop); s.append(p); }, b = (window.BIEU_TUONG || {})[d]; s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); them(b ? b[0] : d); if (b && b[1]) them(b[1], 'loi-ic'); return s; };
  const anh = (f, lop, o) => h('img' + (lop ? '.' + lop : ''), Object.assign({ src: `anh/${f}.svg`, alt: '', draggable: 'false' }, o)), logo = () => h('div.logo-app', null, anh(document.documentElement.dataset.gd === 'sang' ? 'dau-hieu-sang' : 'dau-hieu'), h('span', null, h('img.chu-ev', { src: `anh/chu-${document.documentElement.dataset.gd === 'sang' ? 'den' : 'trang'}.svg`, alt: QD.TEN })));
  const loa = () => { const s = hinh('M4 9v6h4l5 4V5L8 9H4z'); s.classList.add('loa'); return s; }, dauXong = () => { const s = hinh('M5 12.500l4.500 4.500L19 7.500'); s.classList.add('ic'); return s; };
  const nut = (chu, f, lop, o) => h('button' + (lop ? '.' + lop : ''), Object.assign({ type: 'button', onclick: f }, o), chu);
  const link = (chu, href, lop) => h('a.nut' + (lop ? '.' + lop : ''), { href }, chu);
  const nhan = s => h('span.nhan.' + s.tt, null, L.CHU[s.tt] + (s.tt === 'HONG' ? ': ' + L.KIEU[s.kieu] : ''));
  const ngoai = (chu, href) => h('a', { href, target: '_blank', rel: 'noopener' }, chu);
  function bao(chu) { const b = $('#bao'); b.replaceChildren(h('div', null, chu)); clearTimeout(bao.t); bao.t = setTimeout(() => b.replaceChildren(), 5000); }
  function ve(...c) { main.replaceChildren(...c.flat(9).filter(Boolean)); document.body.classList.toggle('an-py', !DL.phien_am); scrollTo(0, 0); if (window.MUOT) MUOT.dau(main); if (document.body.classList.contains('tap') && !document.documentElement.dataset.di && !QD.giam()) sangCau(); }
  /* sang câu mới: đầu trang đứng yên, thanh tiến độ chạy tiếp từ chỗ cũ, chỉ phần câu hỏi lướt vào */
  let daiCu = null;
  function sangCau() { const EA = 'cubic-bezier(.32,.72,0,1)', t = main.querySelector('.dau-bai'); [...main.children].forEach((e, i) => { if (e !== t) e.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(i, 5) * 28, easing: 'cubic-bezier(.2,.9,.1,1)', fill: 'backwards' }); }); if (!t) { daiCu = null; return; }
    const v = [...t.querySelectorAll('.thanh i,.bay-phan i')], nay = v.map(e => e.style.width || e.style.getPropertyValue('--p')); if (daiCu && daiCu.length === nay.length) v.forEach((e, i) => { if (daiCu[i] !== nay[i]) e.animate(e.style.width ? { width: [daiCu[i], nay[i]] } : { '--p': [daiCu[i], nay[i]] }, { duration: 560, easing: EA }); }); daiCu = nay; }
  const tenCau = c => c.nghe ? `Nghe "${c.nghe}"` : c.hoi;
  const hanZi = /[\u4e00-\u9fff]/;
  // ---------- âm thanh
  let am;
  function doc(chu, toc, cham) {
    if (am) am.pause(); const u = (window.AUDIO || {})[chu];
    if (u) { am = new Audio(u); am.playbackRate = (EV.cd ? EV.cd('toc') : 1) * (cham || 1); am.play().catch(e => e.name !== 'AbortError' && bao('Chưa phát được âm thanh. Bấm nghe lại lần nữa.')); return; }
    if (window.MAY) return MAY.doc(chu, (toc || .9) * EV.cd('toc'));
    const S = window.speechSynthesis, g = S && S.getVoices().find(v => /^zh/i.test(v.lang)); if (!g) return bao('Câu này chưa có tệp nghe và máy không có giọng đọc tiếng Trung.');
    const x = new SpeechSynthesisUtterance(chu); x.voice = g; x.lang = g.lang; x.rate = toc || .85; S.cancel(); S.speak(x);
  }
  const nghe = chu => h('button.nghe', { type: 'button', 'aria-label': 'Nghe ' + chu, onclick: e => { e.stopPropagation(); doc(chu); } }, hinh('M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z'));
  const cau = (c, them) => h('li', null, nghe(c.zh), h('div.than', null, c.nguoi && h('span.phu', null, c.nguoi), h('div.zh', { lang: 'zh-CN' }, c.zh), h('span.py', null, c.py), h('div', null, c.vi), them));
  // ---------- dữ liệu
  const luu = () => { if (DL.ho_so.length && hs()) hs().sua = Date.now(); const l = K.ghi(DL); if (l) bao(l); if (window.MAY && document.body.classList.contains('tap') && DL.ho_so.length) MAY.daHoc(); if (window.PC && PC.daHoc && document.body.classList.contains('tap') && DL.ho_so.length) PC.daHoc(); };
  const hs = () => DL.ho_so.find(x => x.id === DL.chon) || DL.ho_so[0];
  const PHAN = () => window.HOC_LIEU.phan.concat(DL.phan_them), phan = m => PHAN().find(p => p.ma === m);
  const PRE = () => { const o = hs().pre; return Object.fromEntries(PHAN().map(p => [p.ma, (o[p.ma] || p.can_truoc).filter(phan)])); };
  /* một lần vẽ hỏi trạng thái nhiều lần: tính một lần rồi dùng lại trong cùng nhịp, có câu trả lời mới là tính lại */
  let stNho = null, stMa = ''; const ST = () => { const x = hs(), ma = [x.id, x.tra_loi.length, x.bao_sai.length, Object.keys(x.da_hoc).length, DL.phan_them.length].join('|'); if (stNho && ma === stMa) return stNho; stMa = ma; stNho = L.trangThai(PHAN(), x.tra_loi.filter(z => !z.vua), x.bao_sai, x.da_hoc); setTimeout(() => { stNho = null; }, 0); return stNho; };
  const F_ = F.fsrs({ enable_fuzz: false });
  const hoi = () => Object.entries(hs().the).filter(([, c]) => new Date(c.due) <= new Date()).map(([k]) => k);
  const viec = () => L.viec({ phan: PHAN(), pre: PRE(), st: ST(), muc: hs().muc_tieu, theDen: hoi().length, dang: hs().dang_hoc || {} });
  /* gợi ý phím, chỉ hiện ở bản máy tính */
  const goiPhim = (...c) => h('p.goi-phim', { 'aria-hidden': 'true' }, c.map(([k, t]) => [h('kbd', null, k), ' ' + t]));
  const TEN = { hoi: 'Hỏi thêm', chua: 'Chữa phần gốc', on_the: 'Ôn từ vựng', on_phan: 'Ôn lại', hoc: 'Học mới' };
  const tenViec = v => v.loai === 'kn' ? EV.tenKN(v) : (v.loai === 'hoc' && (hs().dang_hoc || {})[v.phan] ? 'Học tiếp' : TEN[v.loai]) + (v.phan ? ': ' + (phan(v.phan) || { ten: v.phan }).ten : '');
  // ---------- điều hướng
  const NAV = [['hom-nay', 'Hôm nay', 'hom-nay'], ['ban-do', 'Lộ trình', 'lo-trinh'], ['luyen', 'Luyện', 'luyen'], ['so', 'Sổ', 'so'], ['nguoi-hoc', 'Tôi', 'toi']];
  const CHA = { phan: 'ban-do', 'kiem-tra': 'ban-do', 'bang-am': 'luyen', 'nhan-tin': 'luyen', 'chat-ai': 'luyen', 'khau-hinh': 'luyen', de: 'luyen', 'lam-de': 'luyen', nguon: 'luyen', thieu: 'luyen', kho: 'so', meo: 'hom-nay', 'on-gap': 'hom-nay', 'gap-lam': 'hom-nay', tl: 'so', 'them-phan': 'so', 'ket-noi': 'so', 'tien-hoa': 'hom-nay', lop: 'hom-nay', tha: 'hom-nay', 'cai-dat': 'nguoi-hoc', khung: 'luyen', doi: 'luyen' };
  /* thanh dưới dựng một lần rồi chỉ nhích: vệt sáng chạy có đầu có đuôi, hành tinh nhảy theo cung */
  let navA = null, navI = -1, navO = [];
  function veNav(m) {
    const n = $('#nav'); if (!navA) { navO = [h('div.ten-app'), h('a.nav-bac', { href: '#tien-hoa' })]; navA = NAV.map(([k, t, d]) => h('a', { href: '#' + k }, hinh(d), h('span', null, t))); n.replaceChildren(navO[0], h('i.vet', { 'aria-hidden': 'true' }), h('i.sao', { 'aria-hidden': 'true' }, h('b')), ...navA, navO[1]); }
    const kieuLogo = document.documentElement.dataset.gd; if (navO[0].dataset.gd !== kieuLogo) { navO[0].dataset.gd = kieuLogo; navO[0].replaceChildren(logo(), ...(window.MUOT ? [MUOT.nutThanh('Ẩn thanh bên')] : [])); } navO[1].hidden = !DL.ho_so.length; if (DL.ho_so.length) navO[1].replaceChildren(anh('bac-' + (hs().bac || 0)), EVO.BAC[hs().bac || 0].ten);
    const i = NAV.findIndex(([k]) => k === m); navA.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); if (i < 0 || i === navI) return;
    const xa = Math.abs(i - navI), dau = navI < 0; n.classList.toggle('sang-phai', i > navI); n.classList.toggle('dung-yen', dau); n.style.setProperty('--i', i); n.style.setProperty('--l', i * 20 + '%'); n.style.setProperty('--r', 80 - i * 20 + '%');
    if (!dau && !QD.giam()) { const cao = -10 - xa * 5; n.querySelector('.sao b').animate([{ transform: 'none' }, { transform: `translateY(${cao}px) rotate(${i > navI ? 200 : -200}deg)`, offset: .42, easing: 'cubic-bezier(.4,0,.7,.4)' }, { transform: `translateY(0) rotate(${i > navI ? 360 : -360}deg)` }], { duration: 440, easing: 'cubic-bezier(.2,.6,.4,1)' }); navA[i].firstChild.animate([{ transform: 'scale(.84)' }, { transform: 'scale(1.07)', offset: .55 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' }); }
    navI = i;
  }
  /* đổi màn: mục ngang hàng lướt theo hướng thanh dưới, vào sâu thì tới từ phải, lùi thì tới từ trái và về đúng chỗ đang đọc.
     Đã thử chụp hai màn cho trượt chồng nhau (View Transitions): trên X5 Pro khựng 42-100 ms ở khung đầu, nên bỏ, chỉ còn dùng cho lúc đổi nền */
  const choCuon = {}; let duongCu = '';
  const bacDuong = d => { const k = d.split('/')[0] || 'hom-nay'; return NAV.some(([x]) => x === k) ? 0 : ['hoc', 'lam', 'the', 'thi', 'bat-dau', 'khung', 'gap-lam', 'lam-de'].includes(k) || (k === 'doi' && d.includes('/')) || (k === 'lop' && d.includes('/')) ? 2 : 1; };
  function sangMan() {
    const moi = location.hash.slice(1), cu = duongCu, a = bacDuong(cu), b = bacDuong(moi), chi = d => NAV.findIndex(([k]) => k === (d.split('/')[0] || 'hom-nay')); choCuon[cu] = scrollY; duongCu = moi;
    const kieu = a === 0 && b === 0 ? (chi(moi) > chi(cu) ? 'phai' : 'trai') : b > a ? 'vao' : b < a ? 'lui' : 'thay', ve2 = () => { const r = di(); if (kieu === 'lui' && choCuon[moi]) { const y = choCuon[moi]; scrollTo(0, y); } return r; };
    if (QD.giam() || document.hidden) return ve2();
    if (window.MUOT && MUOT.duoc()) return MUOT.sang(kieu, () => { if (duongCu !== moi) return; const e = document.documentElement; e.dataset.di = kieu; ve2(); delete e.dataset.di; });
    const xa = { phai: 'translateX(32px)', trai: 'translateX(-32px)', vao: 'translateX(68px)', lui: 'translateX(-68px)', thay: 'translateY(12px)' }[kieu], sau = kieu === 'vao' || kieu === 'lui';
    const go = () => { if (duongCu !== moi) return; const e = document.documentElement; e.dataset.di = kieu; ve2(); delete e.dataset.di; main.animate([{ opacity: .06, transform: xa }, { opacity: 1, offset: .34 }, { opacity: 1, transform: 'none' }], { duration: sau ? 460 : 420, easing: sau ? 'cubic-bezier(.22,.84,.14,1)' : 'cubic-bezier(.2,.9,.1,1)' }); };
    /* thanh dưới nhích ngay ở khung đầu, trang vẽ ở khung sau: ngón tay thấy phản hồi liền dù trang nặng */
    const goc = moi.split('/')[0] || 'hom-nay'; if (b < 2) veNav(CHA[goc] || goc); requestAnimationFrame(() => setTimeout(go, 0));
  }
  const MAN = {};
  // ---------- tiến hoá
  /* hình của một bậc: ảnh người dùng tự đặt, không có thì linh vật. evo = ảnh tĩnh, lv = linh vật diễn hành động */
  const anhR = b => (window.EV && EV.anhRieng && EV.anhRieng[b]) || '', bacCao = b => b == null ? (hs() ? hs().bac || 0 : 0) : b;
  const evo = b => { b = bacCao(b); const r = anhR(b); return h('img', { src: r || LV.anh(b), alt: '', class: 'rieng' }); };
  const lv = (b, dang, lop) => { b = bacCao(b); return anhR(b) ? h('img.rieng' + (lop ? '.' + lop : ''), { src: anhR(b), alt: '' }) : LV.tao(onDon() ? 'hz' : b, dang, lop); };
  /* đang ôn gấp, hoặc bài ôn dồn lại, thì Vệ khoác bộ Hazard. Riêng việc dồn bài chỉ đổi áo và mời bật Ôn gấp, không tự đổi bài hay lịch */
  const onDon = () => !!(hs() && (hs().gap || (EV.cd && EV.cd('hz') && hoi().length >= GAP.DON)));
  const CAPH = window.HOC_LIEU.cap, VID = window.HOC_LIEU.video, tenCap = i => 'HSK ' + i, xongPy = m => !!((hs().kn || { py: {} }).py || {})[m] || (m === 'P1' && !!hs().da_hoc.A1);
  const bacNay = () => { const st = ST(), g = window.HOC_LIEU.phan, B = window.PINYIN ? window.PINYIN.bai : []; return L.bacEvo(CAPH.map((_, i) => { const p = g.filter(z => z.hsk === i); return Object.assign({ nam: p.filter(z => st[z.ma].tt === 'NAM').length, tong: p.length }, i ? {} : { py: B.filter(b => xongPy(b.ma)).length, pyTong: B.length }); })); };
  const sangTD = matchMedia('(prefers-color-scheme:light)'); sangTD.addEventListener('change', () => mauBac());
  function mauBac() { const gd = DL.giao_dien || 'toi', sg = gd === 'sang' || (gd === 'tu_dong' && sangTD.matches), b = EVO.BAC[hs() ? hs().bac || 0 : 0], e = document.documentElement; const k = sg ? 'sang' : 'toi'; /* gán lại dù không đổi cũng làm vỏ máy tính bố cục thêm một lần */ if (e.dataset.gd !== k) e.dataset.gd = k; if (e.hasAttribute('data-den') !== (gd === 'den')) e.toggleAttribute('data-den', gd === 'den'); e.style.setProperty('--nhan-toi', b.toi); document.querySelector('meta[name=theme-color]').content = sg ? '#f6f0e2' : gd === 'den' ? '#000000' : '#0b0d11'; }
  function lotXac(moi) {
    const b = EVO.BAC[moi], cv = h('div.nang', { 'aria-hidden': 'true' }, anh('bac-' + (moi - 1), 'cu'), anh('bac-' + moi, 'moi')), o = h('div', { id: 'lot-xac', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Lên bậc ' + b.ten }), n = nut('Đi tiếp', () => { o.remove(); document.body.style.overflow = ''; removeEventListener('keydown', giu, true); di(); }, 'chinh.lon'), giu = e => { if (e.key === 'Escape') n.click(); else if (e.key === 'Tab') { e.preventDefault(); n.focus(); } };
    hs().bac = moi; luu(); mauBac(); o.append(h('div.lx', null, cv, h('div.loi', null, h('h1', null, b.ten), h('p', null, b.loi), n))); document.body.append(o); document.body.style.overflow = 'hidden'; addEventListener('keydown', giu, true); LV.nap(moi).catch(() => {}); new Promise(ok => setTimeout(ok, QD.giam() ? 0 : 1500)).then(() => { if (!o.isConnected) return; o.classList.add('ra'); cv.after(lv(moi, 'xuat-hien')); n.focus(); });
  }
  MAN['tien-hoa'] = () => { const b = bacNay(), cao = Math.max(b.bac, hs().bac || 0), so = i => window.HOC_LIEU.phan.filter(p => p.hsk === i).length;
    const st = ST(), nam = window.HOC_LIEU.phan.filter(p => p.hsk === cao && st[p.ma].tt === 'NAM').length, tl = so(cao) ? Math.round(nam / so(cao) * 100) : 0;
    ve(h('a.lui', { href: '#hom-nay' }, 'Hôm nay'), h('h1', null, 'Từ Trái Đất đi lên'), h('p', null, 'Mỗi bậc là một cấp HSK. Nắm hết cấp này thì lên bậc sau. Một phần được tính là nắm khi bạn trả lời đúng ở ít nhất hai ngày khác nhau.'), h('ol.bac-ds', null, EVO.BAC.map((x, i) => h('li' + (i > cao ? '.kin' : i < cao ? '.qua' : '.nay'), { 'aria-current': i === cao ? 'step' : null, style: `--mb:${x.toi}` }, h('div.hinh', null, h('img.lv', { src: `anh/bac-${i}.svg`, alt: '' }), h('img.rieng', { src: anhR(i) || LV.anh(i), alt: '', loading: 'lazy' })), h('div', null, h('h2', null, x.ten), h('p', null, `${tenCap(i)}: ${CAPH[i].mo_ta[0].toLowerCase() + CAPH[i].mo_ta.slice(1)}`),
      i === cao && so(i) ? [h('div.thanh', { role: 'img', 'aria-label': `Đã nắm ${nam} trên ${so(i)} phần` }, h('i', { style: `width:${tl}%` })), h('p.phu', null, `Bạn đang ở đây, nắm ${nam}/${so(i)} phần.` + (b.con && b.bac === cao ? ` Để lên bậc: ${b.con}.` : ''))] : h('p.phu', null, (i < cao ? 'Đã qua. ' : '') + (so(i) ? `${so(i)} phần học.` : `${CAPH[i].tu} từ mới. Chưa có bài học.`))))))); };
  function di() {
    epSo++; phim = null; if (am) am.pause(); const [m, x] = location.hash.slice(1).split('/');
    const co = DL.ho_so.length, man = co ? (MAN[m] ? m : 'hom-nay') : 'bat-dau', tap = ['hoc', 'lam', 'the', 'thi', 'bat-dau', 'khung', 'gap-lam', 'lam-de'].includes(man) || (man === 'doi' && !!x);
    document.body.classList.toggle('tap', tap); document.body.classList.toggle('man-goc', NAV.some(([k]) => k === man)); document.body.classList.toggle('rong-man', man === 'so' || man === 'tl' || man === 'hom-nay' || man === ''); mauBac(); veNav(CHA[man] || man); const kq = MAN[man](x);
    if (loiDoc) { main.prepend(h('p.canh', null, loiDoc)); loiDoc = ''; }
    if (EV.apCaiDat) EV.apCaiDat();
    const t = main.querySelector('h1'); document.title = (t ? t.textContent + ' · ' : '') + 'Evoludy'; duongCu = location.hash.slice(1); return kq;
  }
  const toi = x => { if (location.hash === '#' + x) di(); else location.hash = x; };
  let phim = null; addEventListener('keydown', e => { if (phim && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) phim(e); });
  const chonMuc = (v, f) => h('select', { id: 'muc', onchange: f && (e => f(e.target.value)) }, Object.entries(L.MUC_TIEU).map(([k, m]) => h('option', { value: k, selected: k === v }, m.ten)));
  const chonPhut = (v, f) => h('select', { id: 'phut', onchange: f && (e => f(+e.target.value)) }, [15, 30, 45, 60].map(x => h('option', { value: String(x), selected: x === v }, x + ' phút')));
  // ---------- bắt đầu
  MAN['bat-dau'] = () => {
    const ten = h('input', { type: 'text', id: 'ten', maxlength: '40', autocomplete: 'off' }), muc = chonMuc('tat_ca'), ph = chonPhut(30); let vai = 'tu_hoc';
    const v = (k, t) => h('label.gat', null, h('input', { type: 'radio', name: 'vai', checked: k === vai, onchange: () => { vai = k; } }), t);
    ve(logo(), h('div.hang', { style: 'justify-content:space-between;flex-wrap:nowrap;margin:18px 0 0' }, h('h1', null, 'Bắt đầu học tiếng Trung'), Object.assign(lv(0, 'chao'), { style: 'width:148px;height:148px;flex:none;margin:-14px -26px 0 -10px' })), h('p.phu', null, 'Từ số 0, để giao tiếp. App đo bạn vững tới đâu, chỉ ra phần cần học lại và soạn buổi sau.'),
      h('form', { onsubmit: e => { e.preventDefault(); const x = K.moi(ten.value.trim() || 'Tôi', vai); x.muc_tieu = muc.value; x.phut = +ph.value; DL.ho_so.push(x); DL.chon = x.id; luu(); toi('hom-nay'); } },
        h('div.o', null, h('label', { for: 'ten' }, 'Tên người học'), ten), h('div.o', { role: 'radiogroup', 'aria-label': 'Bạn là' }, h('span', null, 'Bạn là'), v('tu_hoc', 'Người tự học'), v('gia_su', 'Gia sư, tạo hồ sơ cho học viên')),
        h('div.o', null, h('label', { for: 'muc' }, 'Mục tiêu'), muc), h('div.o', null, h('label', { for: 'phut' }, 'Mỗi buổi học'), ph), h('button.chinh.rong', { type: 'submit' }, 'Tạo hồ sơ')),
      h('p.phu', { style: 'margin-top:16px' }, 'Dữ liệu chỉ nằm trên máy này. '), DL.ho_so.length ? null : h('div', null, nut('Tôi có tệp sao lưu', nhapTep, 'chu'), window.PC ? banTuLuu() : null, EV.mucDongBo ? h('details', null, h('summary', null, 'Lấy tiến độ từ máy khác'), EV.mucDongBo()) : null));
  };
  // ---------- hôm nay
  MAN['hom-nay'] = () => {
    const x = hs(), b = x.buoi, nay = L.ngay(Date.now()), quaThi = EV.xetGap ? EV.xetGap() : null; if (b && b.ngay !== nay) x.buoi = null;
    if (x.buoi && x.buoi.duyet) { dangHoc(x); if (quaThi) main.prepend(quaThi); return; }
    let ds = soan(x); const khung = h('div'), nutBD = h('div'); let sua = false;
    const veDs = () => {
      const tong = ds.reduce((s, v) => s + v.phut, 0);
      khung.replaceChildren(ds.length ? h('ol.ds', null, ds.map((v, i) => h('li', null, h('span.stt', null, i + 1), h('div.than', null, h('h3', null, tenViec(v)), h('p.phu', null, `Khoảng ${v.phut} phút. ${v.ly_do}`),
        sua && ds.length > 1 && h('div', { style: 'margin-left:-8px' }, i > 0 && nut('Làm trước', () => { [ds[i - 1], ds[i]] = [ds[i], ds[i - 1]]; veDs(); }, 'chu.nho'), nut('Bỏ', () => { ds = ds.filter(y => y !== v); veDs(); }, 'chu.nho', { 'aria-label': 'Bỏ ' + tenViec(v) })))))) :
        h('p', null, 'Chưa có gì cần làm trong mục tiêu này. Bạn có thể đổi mục tiêu, hoặc mở Lộ trình để tự chọn phần.'),
        ds.length ? (ds.length > 1 ? nut(sua ? 'Xong' : 'Sửa buổi học', () => { sua = !sua; veDs(); }, 'chu.nho', { 'aria-expanded': String(sua) }) : '') : link('Mở lộ trình', '#ban-do'));
      nutBD.replaceChildren(ds.length ? nut(`Bắt đầu ${tong} phút`, () => { x.buoi = { ngay: nay, duyet: true, viec: ds, xong: [], tu: Date.now() }; luu(); lam(0); }, 'chinh.lon') : '');
    };
    veDs(); const lan = x.tra_loi.length;
    const lop = EV.lopCon && EV.lopCon(), moTa = h('p.phu', null, lan ? 'Soạn từ kết quả gần nhất của bạn. Đổi được trước khi bắt đầu.' : `Chào ${x.ten}. Buổi đầu bắt đầu từ phần nền.`);
    if (x.gap && EV.theGap) ve(troi(x, null, 'gap', EV.theGap()), nhacSaoLuu(), h('details', null, h('summary', null, 'Học thường, đang tạm gác'), lop && EV.theLop ? h('div', { style: 'margin:12px 0 26px' }, EV.theLop()) : null, moTa, khung, nutBD));
    else ve(quaThi, troi(x, lop ? null : nutBD, '', lop && EV.theLop ? EV.theLop() : null), EV.moiGap ? EV.moiGap(hoi().length) : null, nhacSaoLuu(), EV.theMeo ? EV.theMeo() : null, lop ? h('details', null, h('summary', null, 'Học theo lộ trình HSK'), moTa, khung, nutBD) : [h('h2', { style: 'margin-top:20px' }, 'Buổi học hôm nay'), moTa, khung, EV.theLop ? h('p', null, h('a', { href: '#lop' }, 'Mở lớp Khu trọ số 8')) : null],
      !x.gap && EV.theGap && lan ? h('p', { style: 'margin:6px 0 14px' }, 'Sắp thi? ', h('a', { href: '#on-gap' }, 'Bật Ôn gấp')) : null,
      EV.oThaNho && matchMedia('(pointer:fine)').matches ? EV.oThaNho() : null, h('details', null, h('summary', null, 'Đổi mục tiêu hoặc thời gian'), h('div.o', null, h('label', { for: 'muc' }, 'Mục tiêu'), chonMuc(x.muc_tieu, v => { x.muc_tieu = v; luu(); di(); bao('Đã xếp lại theo mục tiêu mới. Kết quả học cũ giữ nguyên.'); })), h('div.o', null, h('label', { for: 'phut' }, 'Thời gian'), chonPhut(x.phut, v => { x.phut = v; luu(); di(); }))));
    lenBac(x);
  };
  /* phần kiến thức trước, dành vài phút cuối cho pinyin, nói, chat hoặc gõ */
  function soan(x) {
    const [n, ph] = L.phutKN(x.phut), k = EV.kn ? L.kyNang({ kn: EV.KN(), daHoc: x.da_hoc, baiPy: window.PINYIN.bai.map(b => b.ma), canh: window.CHAT.canh, n, phan: EV.renPhan && EV.renPhan() }) : [], ds = L.lapBuoi(viec(), x.phut - k.length * ph);
    if (ds.some(v => v.phan === 'A1')) k.forEach(v => { if (v.ma === 'P1') v.ma = 'P2'; }); const kv = k.map(v => ({ loai: 'kn', kieu: v.kieu, ma: v.ma, phut: ph, ly_do: EV.lyKN[v.kieu] })); return kv.filter(v => v.kieu === 'py').concat(ds, kv.filter(v => v.kieu !== 'py'));
  }
  const chuoi = x => L.chuoiNgay(x.tra_loi.map(t => t.t).concat((x.kn || { nk: [] }).nk), Date.now());
  const choi = () => LV.RIENG(onDon() ? 'hz' : LV.ma(hs().bac || 0)).concat('chao');
  /* ba quỹ đạo ở đầu màn Hôm nay là ba đường học có thật: phần học của cấp, bính âm, lớp học */
  function baDuong(cao) {
    const st = ST(), ph = window.HOC_LIEU.phan.filter(z => z.hsk === cao), B = window.PINYIN ? window.PINYIN.bai : [], lp = EV.tienLop ? EV.tienLop() : [0, 1];
    return [['Phần học', ph.filter(z => st[z.ma].tt === 'NAM').length, ph.length, '#ban-do', 'xanh'], ['Bính âm', B.filter(z => xongPy(z.ma)).length, B.length, '#luyen', 'cam'], ['Lớp học', lp[0], lp[1], '#lop', 'kem']];
  }
  function troi(x, nb, dang, noi) {
    const b = bacNay(), cao = x.bac || 0, n = chuoi(x), sp = EVO.BAC[cao + 1], d3 = baDuong(cao), c = h('div.cua'); c.innerHTML = QD.cua(d3.map(d => d[2] ? d[1] / d[2] : 0));
    let e = null; if (dang) { e = lv(cao, dang, 've'); if (e.may) { let k = 0; const CHOI = choi(); e.addEventListener('click', () => e.may.dien(CHOI[k++ % CHOI.length])); } }
    return h('section.troi', null, h('div.khung-cua', null, c, e),
      h('div.noi', null, noi || [h('h1', null, EVO.BAC[cao].ten), h('p.phu', null, tenCap(cao)), nb],
        h('ul.ba-duong', null, d3.slice().reverse().map(d => h('li', null, h('a', { href: d[3] }, h('i.ht.' + d[4], { 'aria-hidden': 'true' }), h('span', null, d[0]), h('b', null, `${d[1]}/${d[2]}`))))),
        h('a.bac-hang', { href: '#tien-hoa', 'aria-label': `Bậc ${cao + 1} trên 6: ${EVO.BAC[cao].ten}. Xem đường tiến hoá` }, EVO.BAC.map((_, i) => h('span' + (i > cao ? '.chua' : i === cao ? '.nay' : ''), { style: `--k:${i}` }, anh('bac-' + i)))),
        h('p.phu.nho', null, `${EVO.BAC[cao].ten}, ${tenCap(cao)}` + (n > 1 ? `, ${n} ngày liền. ` : '. ') + (b.bac < cao ? 'Có phần đang cần ôn lại.' : b.chuaCo ? 'Cấp này chưa có bài học, giờ giữ nhịp ôn.' : sp ? `Còn ${b.con} để thành ${sp.ten}.` : 'Bậc cao nhất.'))));
  }
  function lenBac(x) { const b = bacNay().bac; if (b > (x.bac || 0) && !$('#lot-xac')) lotXac(b); }
  function nhacSaoLuu() { const n = hs().tra_loi.length; return n >= 60 && (!DL.sao_luu || Date.now() - DL.sao_luu > 7 * 864e5) ? h('p.canh', null, 'Hơn một tuần chưa sao lưu. ', nut('Tải tệp sao lưu', () => { xuat(); di(); }, 'chu')) : null; }
  function dangHoc(x) {
    const b = x.buoi, con = b.viec.findIndex((_, i) => !b.xong.includes(i)), xong = con < 0, tl = x.tra_loi.filter(t => t.t >= b.tu);
    const lt = xong ? null : nut('Làm tiếp', () => lam(con), 'chinh.lon'), gp = x.gap && EV.theGap;
    ve(troi(x, gp ? null : lt, gp ? 'gap' : xong ? 'xong-buoi' : '', gp ? EV.theGap() : null), h('h2', { style: 'margin-top:20px' }, xong ? 'Xong buổi hôm nay' : 'Đang học dở'), h('p.phu', null, tl.length ? `Bạn đã làm ${tl.length} câu, đúng ${tl.filter(t => t.dung).length}.` : 'Chưa làm câu nào.'), gp ? lt : null,
      h('ol.ds', null, b.viec.map((v, i) => h('li' + (b.xong.includes(i) ? '.xong' : ''), null, h('span.stt', null, b.xong.includes(i) ? dauXong() : i + 1), h('div.than', null, h('h3', null, tenViec(v)), h('p.phu', null, b.xong.includes(i) ? 'Đã xong' : v.ly_do))))),
      xong ? [h('p', null, 'Buổi sau sẽ được soạn lại theo kết quả vừa rồi. Ôn vào ngày khác giúp nhớ lâu hơn học dồn.'), nut('Soạn thêm một buổi nữa', () => { x.buoi = null; luu(); di(); })] : nut('Bỏ buổi này, soạn lại', () => { x.buoi = null; luu(); di(); }, 'chu')); lenBac(x);
  }
  const lam = i => toi('lam/' + i);
  MAN.lam = i => { const x = hs(), v = x.buoi && x.buoi.viec[+i]; if (!v || (v.phan && !phan(v.phan))) return toi('hom-nay'); const het = () => { if (!x.buoi.xong.includes(+i)) x.buoi.xong.push(+i); luu(); toi('hom-nay'); };
    if (v.loai === 'kn') EV.kn[v.kieu](v.ma, het); else if (v.loai === 'on_the') onThe(het, v.phut * 5); else if (v.loai === 'hoc') hocPhan(v.phan, het, v.phut); else if (v.loai === 'chua') chua(v.phan, v.kieu, het); else lamCau(phan(v.phan), v.loai === 'hoi' ? 4 : 3, tenViec(v), het); };
  // ---------- làm câu hỏi
  const dau = (ten, i, n, thoat) => [h('div.dau-bai', null, nut(hinh('sai'), thoat || (() => toi('hom-nay')), 'dong', { 'aria-label': 'Thoát' }), h('div.thanh', { role: 'progressbar', 'aria-valuenow': String(i), 'aria-valuemax': String(n), 'aria-label': 'Tiến độ' }, h('i', { style: `width:${Math.round(i / n * 100)}%` })), h('span.phu', null, ten))];
  const lamCau = (p, n, ten, xong, thoat) => hoiCau(L.chonCau(p, hs().tra_loi, n, { baoSai: hs().bao_sai }).map(c => ({ c, m: p.ma })), { ten, thoat }, xong);
  function hoiCau(ds, o, xong) {
    const lan = epSo; let i = 0; const kq = []; if (!ds.length) return xong(kq);
    const tiep = () => { if (lan !== epSo) return; if (i >= ds.length) { phim = null; return xong(kq); }
      const { c, m } = ds[i], la = L.tron([c.dung, ...c.sai]); let pv = false, da = false; const duoi = h('div.duoi'), dap = h('div.dap');
      const chuDap = (t, k) => [h('span.so', null, k + 1), h('span', null, hanZi.test(t) ? h('span.zh', { lang: 'zh-CN' }, t) : t, c.py && c.py[t] && h('span.py', null, c.py[t]))];
      const tra = t => { if (da) return; da = true; const dung = t === c.dung ? 1 : 0, r = { id: c.id, phan: m, t: Date.now(), dung, muc: t == null ? 'K' : pv ? 'P' : 'C', chon: t == null ? '' : t }; if (o.vua) r.vua = 1; if (o.kiem) r.kiem = 1;
        hs().tra_loi.push(r); luu(); kq.push(r); i++; gat.remove(); kb.remove();
        [...dap.children].forEach((b, k) => { b.disabled = true; if (!o.kiem) { if (la[k] === c.dung) b.classList.add('dung'); else if (la[k] === t) b.classList.add('sai'); } });
        if (o.kiem) return tiep();
        const nt = nut('Tiếp', tiep, 'chinh.rong'); duoi.replaceChildren(h('div.giai.' + (dung ? 'd' : 's'), { role: 'status' }, lv(null, dung ? 'dung' : 'sai'), h('b', null, dung ? 'Đúng.' : t == null ? 'Đáp án: ' + c.dung : 'Chưa đúng. Đáp án: ' + c.dung), h('p', null, c.giai_thich || '')), nt,
          nut('Báo câu này sai', e => { hs().bao_sai.push(c.id); luu(); e.target.replaceWith(h('p.phu', null, 'Đã ghi. Câu này không tính vào kết quả và sẽ không hỏi lại.')); }, 'chu.nho')); nt.focus(); };
      dap.append(...la.map((t, k) => nut(chuDap(t, k), () => tra(t))));
      const gat = h('label.gat', null, h('input', { type: 'checkbox', onchange: e => { pv = e.target.checked; } }), 'Tôi phân vân'), kb = nut('Không biết', () => tra(null), 'rong');
      ve(dau(o.ten, i, ds.length, o.thoat), h('p.hoi', null, c.hoi), c.nghe && h('div.hang', null, nut([loa(), 'Nghe lại'], () => doc(c.nghe))), dap, gat, kb, duoi, goiPhim(['1 tới 3', 'chọn'], ['0', 'không biết'], ['Enter', 'câu tiếp'], ['Esc', 'nghỉ']));
      if (c.nghe) doc(c.nghe);
      phim = e => { if (da) return; if (/^[123]$/.test(e.key) && la[e.key - 1]) tra(la[e.key - 1]); else if (e.key === '0') tra(null); };
    }; tiep();
  }
  // ---------- học một phần
  function hocBuoc(p, cac, ten, xong, ghi) {
    let k = 0; const mot = () => { phim = null; if (k && ghi) ghi(cac[k - 1] + 1); if (k >= cac.length) return xong(); const i = cac[k], b = p.buoc[i];
      ve(dau(ten, k, cac.length), h('h1', null, b.tieu_de), h('p', null, b.noi_dung), h('ul.ds', null, b.vi_du.map(v => cau(v))), nut('Tôi hiểu rồi, hỏi thử', () => { const c = L.chonCau(p, hs().tra_loi, 1, { buoc: i, baoSai: hs().bao_sai }).map(c => ({ c, m: p.ma })); hoiCau(c, { ten, vua: 1 }, kq => { if (kq.length && !kq[0].dung) return xemLai(); k++; mot(); }); }, 'chinh.rong')); };
    const xemLai = () => { const b = p.buoc[cac[k]]; ve(dau(ten, k, cac.length), h('h1', null, 'Xem lại: ' + b.tieu_de), h('p', null, b.noi_dung), h('ul.ds', null, b.vi_du.map(v => cau(v))), nut('Hỏi lại câu khác', () => hoiCau(L.chonCau(p, hs().tra_loi, 1, { buoc: cac[k], baoSai: hs().bao_sai }).map(c => ({ c, m: p.ma })), { ten, vua: 1 }, () => { k++; mot(); }), 'chinh.rong')); };
    mot();
  }
  function trangHoc(p) {
    const T = [['Từ mới', () => h('ul.ds', null, p.tu_vung.map(w => cau(w, w.han_viet && h('span.phu', null, 'Hán Việt: ' + w.han_viet))))]];
    if ((p.hoi_thoai || []).length) T.push(['Hội thoại', () => h('ul.ds', null, p.hoi_thoai.map(c => cau(c)))]); if ((p.loi_hay_gap || []).length) T.push(['Lỗi hay gặp', () => h('ul', null, p.loi_hay_gap.map(x => h('li', { style: 'margin-bottom:12px' }, x)))]); if ((p.luyen_noi || []).length) T.push(['Luyện nói', () => h('div', null, h('p.phu', null, 'Nghe mẫu, nói theo 3 lần. Máy chỉ cho biết có nghe ra câu của bạn không, không chấm được thanh điệu, nên phần này không tính vào kết quả.'), h('ul.ds', null, p.luyen_noi.map(c => cau(c, thuNoi(c.zh)))))]); return T;
  }
  function hocPhan(m, xong, phut) {
    const p = phan(m), ten = 'Học: ' + p.ten, DH = hs().dang_hoc || (hs().dang_hoc = {}), tu = Math.min(DH[m] || 0, p.buoc.length), nay = L.buocHomNay(p, tu, phut || 999), ghi = n => { DH[m] = n; luu(); };
    hocBuoc(p, p.buoc.map((_, i) => i).slice(tu, nay.den), ten, () => { if (!nay.ket) return ve(h('h1', null, 'Hôm nay dừng ở đây'), h('p', null, `Bạn đã xong ${nay.den}/${p.buoc.length} bước của phần này. Buổi sau học tiếp từ đây.`), nut('Xong', xong, 'chinh.rong')); const T = trangHoc(p); let k = 0; const mot = () => { if (k >= T.length) return lamCau(p, 4, 'Làm thử: ' + p.ten, kq => { const x = hs(); delete DH[m]; x.da_hoc[m] = x.da_hoc[m] || Date.now(); for (const w of p.tu_vung) { const key = m + '|' + w.zh; if (!x.the[key]) x.the[key] = F.createEmptyCard(new Date()); } luu(); ketQua(p, kq, xong); }); ve(dau(ten, k, T.length), h('h1', null, T[k][0]), T[k][1](), nut(k === T.length - 1 ? 'Làm thử 4 câu' : 'Tiếp', () => { k++; mot(); }, 'chinh.rong')); }; mot(); }, ghi);
  }
  function ketQua(p, kq, xong) { const s = ST()[p.ma], d = kq.filter(x => x.dung).length; phim = null; ve(h('div.xong-man', { style: 'padding-bottom:0' }, lv(null, s.tt === 'HONG' ? 'sai' : 'xong-buoi')), h('h1', null, `Đúng ${d}/${kq.length} câu`), h('p', null, p.ten + ' ', nhan(s)), h('p.phu', null, s.tt === 'TAM_ON' ? 'Trả lời đúng thêm vào một ngày khác thì phần này được tính là đã nắm.' : s.tt === 'HONG' ? 'Phần này sẽ được đưa vào buổi sau để chữa.' : 'App sẽ dùng kết quả này để soạn buổi sau.'), nut('Xong', xong, 'chinh.rong')); }
  function chua(m, kieu, xong) {
    const p = phan(m), sai = hs().tra_loi.filter(x => x.phan === m && !x.dung && !x.vua && !hs().bao_sai.includes(x.id)).slice(-6), tim = id => p.cau_hoi.find(c => c.id === id), ten = 'Chữa: ' + p.ten, cuoi = () => lamCau(p, 5, ten, kq => ketQua(p, kq, xong));
    let b = [...new Set(sai.map(x => (tim(x.id) || {}).buoc).filter(x => x != null))].sort(); if (!b.length) b = p.buoc.map((_, i) => i);
    const lech = sai.filter(x => x.chon && tim(x.id)); const di2 = () => kieu === 'quen' ? cuoi() : hocBuoc(p, b, ten, cuoi);
    ve(dau(ten, 0, 3), h('div.dau-lv', null, h('h1', null, 'Vì sao cần chữa phần này'), lv(null, 'soi')), h('p', null, kieu === 'quen' ? 'Bạn từng làm đúng rồi quên. Không cần học lại từ đầu, chỉ cần nhớ lại vài lần.' : kieu === 'nham' ? 'Bạn trả lời khá chắc nhưng sai, tức là đang lẫn hai thứ với nhau. Nhìn chúng cạnh nhau trước.' : 'Có vài ý chưa nắm. Xem lại đúng các bước đó, không học lại cả bài.'),
      lech.length ? h('div.cuon', null, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Câu hỏi'), h('th', null, 'Bạn chọn'), h('th', null, 'Đúng là'))), h('tbody', null, lech.map(x => h('tr', null, h('td', null, tenCau(tim(x.id))), h('td', null, x.chon), h('td', null, h('b', null, tim(x.id).dung))))))) : null, h('div.hang', null, nut(kieu === 'quen' ? 'Nhớ lại' : 'Xem lại', di2, 'chinh.rong')));
  }
  MAN.hoc = m => phan(m) ? hocPhan(m, () => toi('phan/' + m)) : toi('ban-do');
  // ---------- luyện nói
  function thuNoi(chu) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null; const ra = h('span.phu');
    return h('div.hang', null, nut('Nói thử', async () => { if (!DL.cho_noi) { if (!await EV.hoiLai('Dùng nhận giọng nói?', 'Để chép lời, trình duyệt gửi giọng nói của bạn tới dịch vụ nhận giọng của hãng làm trình duyệt.', 'Đồng ý')) return; DL.cho_noi = true; luu(); }
      const r = new SR(); r.lang = 'zh-CN'; r.maxAlternatives = 3; ra.textContent = 'Đang nghe…'; const s = x => x.replace(/[^\u4e00-\u9fff]/g, ''); r.onresult = e => { const a = [...e.results[0]].map(x => x.transcript); ra.textContent = a.some(x => s(x) === s(chu)) ? 'Máy nghe đúng câu này.' : 'Máy nghe thành: ' + a[0]; }; r.onerror = e => { ra.textContent = e.error === 'not-allowed' ? 'Chưa cho phép dùng micro.' : 'Chưa nghe được, thử lại nhé.'; }; r.onend = () => { if (ra.textContent === 'Đang nghe…') ra.textContent = 'Chưa nghe được, thử lại nhé.'; }; r.start(); }, 'nho'), ra);
  }
  // ---------- ôn từ
  /* khoá thẻ ôn từ → từ */
  const tuThe = k => { const [m, z] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)]; if (m === 'rieng') return (hs().tu_rieng || []).find(w => w.zh === z); return ((phan(m) || {}).tu_vung || []).find(w => w.zh === z); };
  function onThe(xong, toiDa) {
    const lan = epSo; let ds = hoi().slice(0, toiDa || 40), i = 0; const n = ds.length; const TU = tuThe;
    ds = ds.filter(TU); const mot = () => { if (lan !== epSo) return; if (i >= ds.length) { phim = null; ve(h('h1', null, n ? 'Đã ôn xong từ tới hạn' : 'Hôm nay không có từ nào tới hạn'), h('p.phu', null, 'Từ khó sẽ quay lại sớm, từ dễ thì lâu hơn.'), nut('Xong', xong, 'chinh.rong')); return; }
      const w = TU(ds[i]), k = ds[i], mat = h('div.the', null, h('div', null, h('div.zh', { lang: 'zh-CN' }, w.zh)));
      const lat = () => { doc(w.zh); const kq = F_.repeat(hs().the[k], new Date()), R = F.Rating, cho = g => { const p = kq[g].card.due - Date.now(); return p < 36e5 ? Math.max(1, Math.round(p / 6e4)) + ' phút' : p < 864e5 ? Math.round(p / 36e5) + ' giờ' : Math.round(p / 864e5) + ' ngày'; };
        mat.firstChild.append(h('span.py', { style: 'display:block' }, w.py), h('div', null, w.vi), w.han_viet ? h('span.phu', null, 'Hán Việt: ' + w.han_viet) : '');
        const muc = [[R.Again, 'Quên'], [R.Hard, 'Khó'], [R.Good, 'Nhớ'], [R.Easy, 'Dễ']], cham = g => { hs().the[k] = kq[g].card; luu(); i++; mot(); };
        duoi.replaceChildren(h('div.muc4', null, muc.map(([g, t]) => nut([t, h('small', null, cho(g))], () => cham(g))))); phim = e => { if (/^[1-4]$/.test(e.key)) cham(muc[e.key - 1][0]); }; };
      const duoi = h('div', null, nut('Xem nghĩa', lat, 'chinh.rong')); ve(dau('Ôn từ vựng', i, ds.length), h('h1', null, 'Từ này nghĩa là gì?'), mat, duoi, goiPhim(['Cách', 'xem nghĩa'], ['1 tới 4', 'chấm mình nhớ tới đâu'], ['Esc', 'nghỉ'])); phim = e => { if (e.key === ' ' || e.key === 'Enter') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); lat(); } }; }; mot();
  }
  MAN.the = () => onThe(() => toi('hom-nay'));
  // ---------- bản đồ
  /* mỗi phần là một hành tinh nhỏ: chưa học thì tối, tạm ổn sáng một nửa, nắm thì sáng trọn, hổng thì nứt */
  function cauPhan(tt) {
    const s = document.createElementNS(NS, 'svg'), m = { NAM: '--dung', TAM_ON: '--dung', HONG: '--sai', CAN_ON: '--can' }[tt]; s.setAttribute('viewBox', '0 0 36 36'); s.setAttribute('aria-hidden', 'true'); s.classList.add('cau');
    const v = (t, o) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); s.append(e); }, mau = m ? `var(${m})` : 'var(--vien)';
    v('circle', { cx: 18, cy: 18, r: 14, fill: m ? mau : 'none', 'fill-opacity': tt === 'NAM' ? 1 : .22, stroke: mau, 'stroke-width': 2, 'stroke-dasharray': m ? 'none' : '3 4' }); if (tt === 'TAM_ON') v('path', { d: 'M18 4a14 14 0 0 0 0 28z', fill: mau }); if (tt === 'NAM') v('path', { d: 'M11.500 18.500l4.500 4.500 8.500-9.500', stroke: 'var(--nen)', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    if (tt === 'HONG') v('path', { d: 'M20 4l-4.500 8 5.500 4-6.500 6 4 4-2.500 6', stroke: mau, 'stroke-width': 2.4, fill: 'none', 'stroke-linejoin': 'round' }); if (tt === 'CAN_ON') v('path', { d: 'M18 10.500V18l5 3', stroke: mau, 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' }); return s;
  }
  const xemVideo = (n, chu) => VID[n].map((v, i) => ngoai((chu || 'Video bài ' + n) + (VID[n].length > 1 ? `, phần ${i + 1}` : ''), 'https://www.youtube.com/watch?v=' + v));
  /* mảnh dùng chung: một dòng bấm được cả dòng, và một mục xoè tại chỗ */
  const hangBai = o => h('a.hang-bai' + (o.xong ? '.xong' : '') + (o.mo ? '.mo-nhat' : ''), { href: o.href }, o.dau, h('span.than', null, h('b', null, o.ten), o.phu && h('small', null, o.phu)));
  const xoe = (ic, ten, gt, ruot, mo) => { const trong = h('div.trong.rong-trong'), hop = h('div.hop-cd' + (mo ? '.mo' : ''), null, h('div', null, trong)), b = h('button.mu', { type: 'button', 'aria-expanded': mo ? 'true' : 'false', onclick: () => { const la = !hop.classList.contains('mo'); if (la && !trong.childNodes.length) trong.replaceChildren(...[ruot()].flat(9).filter(Boolean)); trong.offsetHeight; hop.classList.toggle('mo', la); hop.inert = !la; b.setAttribute('aria-expanded', la); } }, h('em', null, hinh(ic)), h('span', null, ten), h('i', null, gt || '')); if (mo) trong.replaceChildren(...[ruot()].flat(9).filter(Boolean)); else hop.inert = true; return [b, hop]; };
  const vongTron = (a, b, lop) => { const s = h('div.vong-tron' + (lop ? '.' + lop : ''), { role: 'img', 'aria-label': `${a} trên ${b}` }), t = b ? a / b : 0; s.innerHTML = QD.svg('0 0 100 100', `<circle cx="50" cy="50" r="43" fill="none" stroke="var(--vien)" stroke-width="5"/><circle class="chay" cx="50" cy="50" r="43" fill="none" stroke="var(--vang)" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="${t ? (t * 100).toFixed(1) : 0} 200" transform="rotate(-90 50 50)" ${t ? '' : 'opacity="0"'}/><g class="chay-ht" style="--g:${(t * 360).toFixed(1)}deg"><circle cx="50" cy="7" r="6.500" fill="#a84f1c"/><path d="M45.400 2.400A6.500 6.500 0 0 0 54.600 11.600 9.700 9.700 0 0 1 45.400 2.400z" fill="#ee8a45"/></g>`); s.append(h('b', null, a, h('small', null, '/' + b))); return s; };
  MAN['ban-do'] = () => {
    const pre = PRE(), st = ST(), g = L.goc(pre, st), pv = L.phamVi(pre, hs().muc_tieu), P = PHAN(), B = window.PINYIN.bai, xongB = B.filter(b => xongPy(b.ma)).length, trong = P.filter(p => pv.has(p.ma)), dem = k => trong.filter(p => k.includes(st[p.ma].tt)).length, vc = viec().find(v => v.phan), nay = vc && vc.phan;
    /* đường đi: mỗi phần là một hành tinh, đường nối lượn qua lại; đoạn đã qua thì sáng */
    const X = [40, 58, 68, 60, 40, 24, 18, 26], x = i => X[i % X.length], daQua = p => ['NAM', 'TAM_ON'].includes(st[p.ma].tt);
    const the = (p, i, ds) => { const tt = st[p.ma].tt, la = p.ma === nay, o = h('i.ht-phan', { style: `left:${x(i) - 28}px` }), n = h('a.nut-duong' + (la ? '.dang' : '') + (tt === 'CHUA_HOC' && !la ? '.chua' : ''), { href: '#phan/' + p.ma }); o.innerHTML = QD.phan(la ? 'DANG' : tt);
      if (i < ds.length - 1) { const d = h('i.doan' + (daQua(p) ? '.qua' : '')); d.innerHTML = QD.svg('0 0 92 96', `<path d="M${x(i)} 0C${x(i)} 50 ${x(i + 1)} 46 ${x(i + 1)} 96"/>`); n.append(d); }
      const phu = p.ma in g.chac ? 'Phần gốc, chữa trước' : la ? 'Đang ở đây' : tt === 'CHUA_HOC' ? (p.bai ? 'Bài video ' + p.bai : p.hsk == null ? 'Bạn tự thêm' : 'Bổ sung') : L.CHU[tt] + (st[p.ma].n ? `, đúng ${st[p.ma].d}/${st[p.ma].n}` : '');
      n.append(o, h('span.than', null, h('b', null, p.ten), h('small.' + tt, null, phu + (pv.has(p.ma) ? '' : '. Ngoài mục tiêu')))); return n; };
    const cap = i => { const ds = P.filter(p => p.hsk === i); if (!ds.length) return null; return h('section.chang', { 'aria-label': tenCap(i) }, h('header', null, anh('bac-' + i), h('div', null, h('h2', null, tenCap(i) + (i ? '' : ', nhập môn')), h('p.phu', null, `Nắm ${ds.filter(p => st[p.ma].tt === 'NAM').length}/${ds.length} phần`))),
      i ? null : h('a.the-py', { href: '#luyen' }, h('span.than', null, h('b', null, 'Bính âm'), h('small', null, xongB < B.length ? 'Học song song, mỗi hôm một bài' : 'Đã xong cả bộ')), h('span.vach', { style: `--p:${Math.round(xongB / B.length * 100)}%` }), h('i', null, `${xongB}/${B.length}`)), h('div.duong-di', null, ds.map(the))); };
    const rieng = P.filter(p => p.hsk == null), xa = CAPH.map((c, i) => [c, i]).filter(([, i]) => !P.some(p => p.hsk === i)), on = hoi().length;
    ve(h('h1', null, 'Lộ trình'), h('section.tom-duong', null, vongTron(dem(['NAM']), trong.length), h('ul', null, [['Vững', ['NAM', 'TAM_ON'], 'vang'], ['Cần chữa, cần ôn', ['HONG', 'CAN_ON'], 'cam'], ['Chưa đủ để nói', ['CHUA_DO'], 'xanh'], ['Chưa học', ['CHUA_HOC'], 'chua']].map(([t, k, m]) => h('li', null, h('i.ht.' + m), t, h('b', null, dem(k)))))),
      vc ? h('a.tiep-theo', { href: vc.loai === 'on_the' ? '#the' : '#phan/' + vc.phan }, h('span', null, h('small', null, 'Tiếp theo'), h('b', null, tenViec(vc)), h('small.ly', null, vc.ly_do)), h('i.mui')) : null,
      h('div.hai-o', null, h('a', { href: '#the' }, h('b', null, on), h('small', null, on ? 'từ tới ngày ôn' : 'từ cần ôn hôm nay')), h('a', { href: '#kiem-tra' }, hinh('tim'), h('small', null, 'Kiểm tra app đoán đúng không'))),
      CAPH.map((_, i) => cap(i)), rieng.length ? h('section.chang', null, h('header', null, h('div', null, h('h2', null, 'Phần bạn tự thêm'))), h('div.duong-di', null, rieng.map(the))) : null,
      xa.length ? h('section.phia-truoc', null, h('h2', null, 'Phía trước'), h('p.phu', null, 'Bài học của các cấp này chưa có trong app.'), h('ol', null, xa.map(([c, i]) => h('li', null, anh('bac-' + i), h('b', null, tenCap(i)), h('small', null, `${c.tu} từ`))))) : null);
  };
  MAN.phan = m => {
    const p = phan(m); if (!p) return toi('ban-do'); const x = hs(), pre = PRE(), st = ST(), s = st[m], g = L.goc(pre, st), tl = x.tra_loi.filter(t => t.phan === m && !t.vua).slice(-10).reverse(), tim = id => p.cau_hoi.find(c => c.id === id), truocHong = [...L.truoc(pre, m)].filter(q => st[q] && st[q].tt === 'HONG');
    const T = trangHoc(p), xem = h('div'); const TT = { K: 'không biết', P: 'phân vân', C: 'chắc' };
    const ly = s.tt === 'CHUA_HOC' ? 'Chưa có câu trả lời nào.' : `Đúng ${s.d}/${s.n} câu gần nhất.` + (m in g.chac ? ` Đây là phần gốc, đang chặn ${L.sau(pre, m).size} phần học sau. Đây là phỏng đoán: chữa xong mà các phần sau khá lên thì mới đúng.` : truocHong.length && s.tt === 'HONG' ? ' Nên chữa trước: ' + truocHong.map(q => phan(q).ten).join('; ') + '.' : m in g.nghi ? ' Chưa kết luận được gốc vì còn phần đứng trước chưa đo: ' + g.nghi[m].map(q => phan(q).ten).join('; ') + '.' : '');
    const sua = h('details', { style: 'margin:24px 0' }, h('summary', null, 'Sửa phần cần học trước'), h('p.phu', null, 'Bản đồ sai thì tìm gốc cũng sai. Bỏ chọn nếu bạn thấy không cần học trước.'), PHAN().filter(q => q.ma !== m).map(q => h('div', null, h('label.gat', null, h('input', { type: 'checkbox', checked: pre[m].includes(q.ma), onchange: e => { const moi = e.target.checked ? pre[m].concat(q.ma) : pre[m].filter(z => z !== q.ma); if (L.coVong(Object.assign({}, pre, { [m]: moi }))) { e.target.checked = !e.target.checked; return bao('Không được: hai phần sẽ đòi học trước lẫn nhau.'); } x.pre[m] = moi; pre[m] = moi; luu(); bao('Đã sửa bản đồ cho hồ sơ này.'); } }), q.ten))));
    const ht = h('i.ht-to', { 'aria-hidden': 'true' }); ht.innerHTML = QD.phan(s.tt); let moT = -1;
    const tabs = h('div.hang.cuon-ngang', { role: 'tablist' }, T.map(([t, f], k) => nut(t, () => { if (k === moT) return; const cu = moT; moT = k; [...tabs.children].forEach((b, z) => b.setAttribute('aria-pressed', z === k)); xem.replaceChildren(f()); if (cu >= 0 && !QD.giam()) xem.animate([{ opacity: 0, transform: `translateX(${k > cu ? 28 : -28}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.1,1)' }); }, 'nho', { 'aria-pressed': 'false' }))); if (T.length) tabs.firstChild.click();
    ve(h('a.lui', { href: '#ban-do' }, 'Lộ trình'), h('header.dau-phan', null, ht, h('div', null, h('h1', null, p.ten), h('p.phu', null, L.CHU[s.tt] + (s.tt === 'HONG' && s.kieu !== 'chua_ro' ? ', kiểu ' + L.KIEU[s.kieu] : '') + '. ' + ly))),
      h('div.hai-nut', null, link(x.da_hoc[m] ? 'Học lại' : (x.dang_hoc || {})[m] ? 'Học tiếp' : 'Học phần này', '#hoc/' + m, s.tt === 'CHUA_HOC' || (x.dang_hoc || {})[m] ? 'chinh' : ''), nut(s.tt === 'CHUA_HOC' ? 'Tôi biết rồi, kiểm nhanh' : 'Làm 5 câu', () => { document.body.classList.add('tap'); lamCau(p, 5, p.ten, kq => { x.da_hoc[m] = x.da_hoc[m] || Date.now(); luu(); ketQua(p, kq, () => di()); }, () => di()); }, s.tt === 'CHUA_HOC' || (x.dang_hoc || {})[m] ? '' : 'chinh')),
      (p.lam_duoc || []).length ? h('section.lam-duoc', null, h('h2', null, 'Học xong bạn làm được'), h('ul', null, p.lam_duoc.map(t => h('li', null, dauXong(), h('span', null, t))))) : null,
      T.length ? h('section', null, h('h2', null, 'Trong phần này'), tabs, xem) : null,
      tl.length ? h('details.bang-chung', null, h('summary', null, `Bằng chứng: ${tl.length} câu gần nhất`), h('ul', null, tl.map(t => h('li', null, h('i.ht.' + (t.dung ? 'vang' : 'cam')), h('div', null, tim(t.id) ? tenCau(tim(t.id)) : t.id, h('small', null, `${t.dung ? 'Đúng' : 'Sai'}, ${TT[t.muc]}, ${new Date(t.t).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' })}` + (x.bao_sai.includes(t.id) ? '. Đã báo sai, không tính' : ''))))))) : null,
      p.bai ? h('p', null, 'Xem trước: ', xemVideo(p.bai).flatMap((a, i) => i ? [', ', a] : [a]), (p.bai_video || []).filter(n => n !== p.bai && VID[n]).length ? ['. Phần này còn có trong: ', p.bai_video.filter(n => n !== p.bai && VID[n]).flatMap((n, i) => [i ? ', ' : '', xemVideo(n, 'bài ' + n)[0]])] : '', '.') : null, EV.taiLieuCua ? EV.taiLieuCua(m) : null, sua);
  };
  // ---------- kiểm tra
  MAN['kiem-tra'] = () => {
    const x = hs(), st = ST(), pre = PRE(), moi = m => L.cauKiemMoi(phan(m), x.tra_loi, x.bao_sai), daHoc = PHAN().filter(p => st[p.ma].n >= 3), du = daHoc.filter(p => moi(p.ma).length >= 3), het = daHoc.filter(p => !du.includes(p)), chon = new Set(L.chonPhanKiem(du.map(p => ({ ma: p.ma, hong: L.duDoan(pre, st, p.ma).hong, lan: dem(p.ma) })), 5)); function dem(m) { return x.kiem.filter(k => k.kq.some(r => r.phan === m)).length; }
    const tat = x.kiem.flatMap(k => k.kq), d = L.doDung(tat), pt = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
    const gan = PHAN().filter(p => x.da_hoc[p.ma] && st[p.ma].n < 3).slice(0, 4), ba = () => { const o = h('div.ba-ht', { 'aria-hidden': 'true' }); ['NAM', 'TAM_ON', 'HONG'].forEach(k => { const i = h('i'); i.innerHTML = QD.phan(k); o.append(i); }); return o; };
    ve(h('a.lui', { href: '#ban-do' }, 'Lộ trình'), h('h1', null, 'Kiểm tra'), h('p', null, 'App đoán trước phần nào bạn hổng rồi khoá lại. Bạn làm bài xong mới mở ra so, nhờ vậy biết app đoán đúng tới đâu.'),
      du.length ? [h('p.phu', null, 'Mỗi phần 3 câu bạn chưa gặp bao giờ. Đừng ôn ngay trước khi làm.'), h('ul.ds', null, du.map(p => h('li', null, h('label.gat', null, h('input', { type: 'checkbox', checked: chon.has(p.ma), onchange: e => { if (e.target.checked) chon.add(p.ma); else chon.delete(p.ma); } }), p.ten)))), nut('Khoá dự đoán và bắt đầu', () => { if (!chon.size) return bao('Chọn ít nhất một phần.'); thi([...chon]); }, 'chinh.rong')]
        : h('div.trong-khong', null, ba(), h('h2', null, het.length ? 'Hết câu để kiểm rồi' : 'Chưa đủ để đoán'), h('p', null, het.length ? 'Các phần đã học đều dùng hết câu kiểm. Hỏi lại câu cũ thì kết quả không còn đáng tin. Học thêm phần mới rồi quay lại.' : 'App cần thấy bạn làm ít nhất 3 câu ở một phần thì mới dám đoán.'), gan.length ? h('div.ds-gan', null, gan.map(p => h('a.hang-bai', { href: '#phan/' + p.ma }, h('span.than', null, h('b', null, p.ten), h('small', null, `Còn ${3 - st[p.ma].n} câu nữa là kiểm được`))))) : link(het.length ? 'Chọn phần mới' : 'Chọn phần để học', '#ban-do', 'chinh')),
      du.length && het.length ? h('p.phu', { style: 'margin-top:12px' }, 'Đã hết câu kiểm: ' + het.map(p => p.ten).join('; ') + '.') : null,
      tat.length ? [h('h2', null, `App đoán đúng ${d.khop}/${d.n} lượt`), h('div.thanh', { role: 'img', 'aria-label': pt(d.khop, d.n) }, h('i', { style: `width:${Math.round(d.khop / d.n * 100)}%` })), h('p', null, L.ketLuan(d)), h('details', null, h('summary', null, 'Số liệu chi tiết'), h('div.so-lieu', null, [[pt(d.khop, d.n), 'Khớp thực tế (cần 70%)'], [pt(d.khop_ct, d.n), 'Công thức đơn giản khớp'], [pt(d.bao_dung, d.bao), 'Báo hổng mà đúng (cần 67%)'], [pt(d.tim_ra, d.hong_that), 'Chỗ hổng thật tìm ra (cần 50%)']].map(([a, b]) => h('div', null, h('b', null, a), b)))), h('h2', null, 'Các lần kiểm tra'), x.kiem.slice().reverse().map((k, i) => h('details', { open: !i }, h('summary', null, `${new Date(k.t).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' })}, khớp ${k.kq.filter(r => r.hong === r.that).length}/${k.kq.length}`), bangKQ(k.kq)))] : null);
    function thi(cac) { document.body.classList.add('tap'); const khoa = cac.map(m => Object.assign({ phan: m }, L.duDoan(pre, st, m))), ds = L.tron(cac.flatMap(m => L.tron(moi(m)).slice(0, 3).map(c => ({ c, m }))));
      hoiCau(ds, { ten: 'Kiểm tra', kiem: 1, thoat: async () => { if (await EV.hoiLai('Thoát bài kiểm tra?', 'Lần kiểm tra này sẽ không được tính.', 'Thoát', 1)) di(); } }, kq => { const r = khoa.map(q => { const a = kq.filter(z => z.phan === q.phan), dung = a.reduce((s, z) => s + z.dung, 0); return Object.assign({ dung, tren: a.length, that: dung * 3 <= a.length }, q); }); x.kiem.push({ t: Date.now(), kq: r }); luu(); ve(h('h1', null, `App đoán khớp ${r.filter(z => z.hong === z.that).length}/${r.length} phần`), h('p.phu', null, 'Một phần bị coi là hổng thật khi đúng 0 hoặc 1 trên 3 câu.'), bangKQ(r), h('h2', null, 'Câu làm sai'), kq.some(z => !z.dung) ? h('ul.ds', null, kq.filter(z => !z.dung).map(z => { const c = phan(z.phan).cau_hoi.find(q => q.id === z.id); return h('li', null, c.nghe && nghe(c.nghe), h('div.than', null, h('b', null, c.hoi), h('p', null, 'Đáp án: ' + c.dung + (/[.!?。！？]$/.test(c.dung) ? ' ' : '. ') + (c.giai_thich || '')))); })) : h('p', null, 'Không sai câu nào.'), nut('Xong', () => di(), 'chinh.rong')); }); }
  };
  const bangKQ = kq => h('ul.ds-doan', null, kq.map(r => { const k = r.hong === r.that, i = h('i', { 'aria-hidden': 'true' }); i.innerHTML = QD.phan(r.that ? 'HONG' : 'NAM'); return h('li', null, i, h('div.than', null, h('b', null, (phan(r.phan) || { ten: r.phan }).ten), h('small', null, `App đoán ${r.hong ? 'hổng' : 'ổn'}${r.ly_do ? ', vì ' + r.ly_do[0].toLowerCase() + r.ly_do.slice(1) : ''}.`), h('small', null, `Làm thật đúng ${r.dung}/${r.tren}, ${r.that ? 'hổng' : 'ổn'}.`)), h('em' + (k ? '.dung' : '.sai'), null, k ? 'Khớp' : 'Lệch')); }));
  // ---------- tài liệu
  const maYT = u => { try { const x = new URL(u); if (!/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(x.hostname)) return null; const v = x.hostname.endsWith('youtu.be') ? x.pathname.slice(1) : x.searchParams.get('v') || (x.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/) || [])[1]; return /^[\w-]{11}$/.test(v || '') ? v : ''; } catch (e) { return null; } };
  MAN['them-phan'] = () => {
    const gc = h('textarea', { id: 'tl-gc', maxlength: '20000' }), js = h('textarea', { id: 'tl-json', spellcheck: 'false' }), xem = h('div');
    const LENH = () => `Bạn là người soạn học liệu tiếng Trung cho người Việt. Từ ghi chú bên dưới, hãy soạn MỘT phần học và chỉ trả về JSON, không thêm chữ nào khác.\nYêu cầu: mã "ma" là chữ in hoa và số, chưa trùng với: ${PHAN().map(p => p.ma).join(', ')}. "can_truoc" chỉ chọn trong: ${PHAN().map(p => p.ma + ' = ' + p.ten).join('; ')}. Có 3-4 bước, 8-12 từ, ít nhất 12 câu hỏi loai "luyen" và 6 câu loai "kiem", hai loại không trùng nhau. Mỗi câu đúng 1 đáp án đúng, 2 đáp án sai thật sự sai. Chỉ dùng nội dung có trong ghi chú, không bịa.\nCấu trúc: {"ma":"X1","ten":"","can_truoc":["B1"],"phut":20,"lam_duoc":[""],"buoc":[{"tieu_de":"","noi_dung":"","vi_du":[{"zh":"","py":"","vi":""}]}],"tu_vung":[{"zh":"","py":"","vi":"","han_viet":""}],"hoi_thoai":[{"nguoi":"A","zh":"","py":"","vi":""}],"loi_hay_gap":[""],"luyen_noi":[{"zh":"","py":"","vi":""}],"cau_hoi":[{"loai":"luyen","buoc":0,"dang":"Hiểu nghĩa","hoi":"","nghe":null,"dung":"","sai":["",""],"giai_thich":""}]}\n\nGhi chú:\n${gc.value.trim() || '(dán ghi chú vào đây)'}`;
    gc.value = EV.noiDungPhan || ''; EV.noiDungPhan = '';
    ve(h('a.lui', { href: '#so' }, 'Sổ'), h('h1', null, 'Biến ghi chú thành phần học'), h('p', null, 'Dán nội dung bài, chép câu lệnh rồi gửi cho Claude hoặc ChatGPT, sau đó dán kết quả vào ô dưới. App kiểm rồi mới thêm vào bản đồ. Nội dung có tên hay thông tin riêng của học viên thì bỏ ra trước.'), h('div.o', null, h('label', { for: 'tl-gc' }, 'Nội dung bài'), gc), nut('Chép câu lệnh', () => chep(LENH())), h('div.o', null, h('label', { for: 'tl-json' }, 'Kết quả AI trả về'), js),
      nut('Kiểm và xem trước', () => { let p; try { p = JSON.parse(js.value.replace(/^\s*```(?:json)?|```\s*$/g, '')); } catch (e) { return xem.replaceChildren(h('p.canh', null, 'Không đọc được. Hãy chép đủ từ dấu { đầu tiên tới dấu } cuối cùng.')); } const l = L.kiemPhan(p, PHAN().map(q => q.ma)); if (l.length) return xem.replaceChildren(h('div.canh', null, h('b', null, 'Chưa thêm được:'), h('ul', null, l.slice(0, 6).map(t => h('li', null, t)))));
        const sach = { ma: p.ma, ten: p.ten, hsk: null, can_truoc: p.can_truoc, bai_video: [], phut: +p.phut || 20, lam_duoc: (p.lam_duoc || []).map(String), them: 1, loi_hay_gap: (p.loi_hay_gap || []).map(String), buoc: p.buoc.map(b => ({ tieu_de: b.tieu_de, noi_dung: b.noi_dung, vi_du: b.vi_du.filter(w => w && w.zh) })), tu_vung: p.tu_vung.filter(w => w && w.zh && w.vi), hoi_thoai: (p.hoi_thoai || []).filter(w => w && w.zh), luyen_noi: (p.luyen_noi || []).filter(w => w && w.zh), cau_hoi: p.cau_hoi.map((c, i) => ({ id: p.ma + '-' + i, loai: c.loai === 'kiem' ? 'kiem' : 'luyen', buoc: Number.isInteger(c.buoc) && p.buoc[c.buoc] ? c.buoc : null, dang: String(c.dang || ''), hoi: c.hoi, nghe: typeof c.nghe === 'string' && c.nghe ? c.nghe : null, dung: c.dung, sai: c.sai, giai_thich: String(c.giai_thich || '') })) };
        xem.replaceChildren(h('h3', { style: 'margin-top:16px' }, sach.ten), h('p.phu', null, `${sach.buoc.length} bước, ${sach.tu_vung.length} từ, ${sach.cau_hoi.length} câu hỏi. AI có thể sai, nên đọc qua đáp án trước khi thêm.`), h('div.cuon', null, h('table', null, h('tbody', null, sach.cau_hoi.map(c => h('tr', null, h('td', null, c.hoi), h('td', null, c.dung)))))), h('div.hang', null, nut('Thêm vào bản đồ', () => { DL.phan_them.push(sach); luu(); toi('phan/' + sach.ma); }, 'chinh'))); }), xem,
      DL.phan_them.length ? [h('h2', null, 'Phần bạn đã thêm'), h('ul.ds', null, DL.phan_them.map(p => h('li', null, h('div.than', null, p.ten), nut('Xoá', async () => { if (PHAN().some(q => q.can_truoc.includes(p.ma)) || DL.ho_so.some(z => Object.values(z.pre).some(a => a.includes(p.ma)))) return bao('Có phần khác đang cần phần này học trước, chưa xoá được.'); if (!await EV.hoiLai(`Xoá phần “${p.ten}”?`, 'Lịch sử làm bài của phần này sẽ không hiện nữa.', 'Xoá', 1)) return; DL.phan_them = DL.phan_them.filter(q => q !== p); DL.ho_so.forEach(z => { delete z.pre[p.ma]; if (z.buoi) z.buoi = null; }); luu(); di(); }, 'chu.xoa'))))] : null);
  };
  // ---------- người học
  const chep = t => navigator.clipboard ? navigator.clipboard.writeText(t).then(() => bao('Đã chép.'), () => hienChep(t)) : hienChep(t); const hienChep = t => prompt('Chép đoạn này:', t);
  function xuat() { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(DL)], { type: 'application/json' })), download: 'evoludy-sao-luu-' + new Date().toISOString().slice(0, 10) + '.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); DL.sao_luu = Date.now(); luu(); }
  /* các bản app tự lưu trên máy tính: chọn một ngày để lấy lại */
  function banTuLuu() {
    const o = h('div'); PC.luu.ds().then(ds => { ds = (ds || []).filter(x => x.ten.startsWith('hoc-')).slice(0, 14); if (!ds.length) return o.replaceChildren(h('p.phu', null, 'Chưa có bản tự lưu nào. Học xong một lúc là có.'));
      const c = h('select', { 'aria-label': 'Bản tự lưu' }, ds.map(x => h('option', { value: x.ten }, `${new Date(x.t).toLocaleString('vi-VN', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}, ${Math.max(1, Math.round(x.nang / 1024))} KB`)));
      o.replaceChildren(h('div.hang', { style: 'flex-wrap:nowrap' }, c, nut('Lấy lại bản này', async () => { const r = K.nhap(await PC.luu.doc(c.value) || ''); if (r.loi) return bao(r.loi); if (DL.ho_so.length && !await EV.hoiLai('Lấy lại bản tự lưu?', 'Tiến độ đang có trong app sẽ được thay bằng bản này. Tài liệu trong Sổ không đổi.', 'Lấy lại', 1)) return; DL = r.d; luu(); toi('hom-nay'); di(); bao('Đã lấy lại.'); }, 'nho'))); }); return o;
  }
  function nhapTep() { const i = h('input', { type: 'file', accept: '.json,application/json', onchange: async () => { const r = K.nhap(await i.files[0].text()); if (r.loi) return bao(r.loi); if (DL.ho_so.length && !await EV.hoiLai('Thay toàn bộ dữ liệu?', `Đang có ${DL.ho_so.length} hồ sơ, tệp này có ${r.d.ho_so.length} hồ sơ. Việc này không hoàn tác được.`, 'Thay', 1)) return; DL = r.d; luu(); toi('hom-nay'); di(); bao('Đã nhập dữ liệu.'); } }); i.click(); }
  function tomTat(x) { const st = ST(), pre = PRE(), g = L.goc(pre, st), t7 = x.tra_loi.filter(t => t.t > Date.now() - 7 * 864e5 && !t.vua), ten = k => PHAN().filter(p => k.includes(st[p.ma].tt)).map(p => p.ten), ds = (t, a) => a.length ? `${t}:\n${a.map(z => '- ' + z).join('\n')}\n` : ''; return `Tình hình học của ${x.ten}, ${new Date().toLocaleDateString('vi-VN')}\n7 ngày qua: ${t7.length} câu, đúng ${t7.filter(t => t.dung).length}.\n\n` + ds('Đã vững', ten(['NAM', 'TAM_ON'])) + ds('Cần chữa trước', Object.keys(g.chac).map(m => `${phan(m).ten} (sai ${st[m].n - st[m].d}/${st[m].n} câu, ${L.KIEU[st[m].kieu]})`)) + ds('Cần ôn', ten(['CAN_ON'])) + ds('Buổi sau đề xuất', L.lapBuoi(viec(), x.phut).map(tenViec)) + (x.ghi_chu.length ? 'Ghi chú gần nhất: ' + x.ghi_chu[x.ghi_chu.length - 1].chu + '\n' : ''); }
  MAN['nguoi-hoc'] = () => {
    const x = hs(), gc = h('textarea', { id: 'gc', maxlength: '5000', placeholder: 'Hôm nay ra sao? Chỗ nào còn vướng?' }), D = 864e5, moc = x.tra_loi.map(t => t.t).concat((x.kn || { nk: [] }).nk, Object.values((x.lop || {}).buoi || {}).flatMap(b => [b.t, b.xong]).filter(Boolean)), coNgay = new Set(moc.map(L.ngay)), nay = Date.now(), n = L.chuoiNgay(moc, nay), t7 = x.tra_loi.filter(t => t.t > nay - 7 * D && !t.vua);
    const dau2 = (nay - (new Date(nay).getDay() + 6) % 7 * D), tuan = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((t, i) => { const d = dau2 + i * D, la = L.ngay(d) === L.ngay(nay); return h('li' + (coNgay.has(L.ngay(d)) ? '.co' : '') + (la ? '.nay' : d > nay ? '.sau' : ''), null, h('i'), t); });
    const xoaHS = async () => { if (!await EV.hoiLai(`Xoá hồ sơ “${x.ten}”?`, `Mất ${x.tra_loi.length} câu trả lời và mọi tài liệu trong Sổ. Chưa sao lưu thì không lấy lại được.`, 'Xoá hẳn', 1)) return; if (EV.xoaSo) EV.xoaSo(x.id).catch(() => {}); (DL.da_xoa = DL.da_xoa || {})[x.id] = Date.now(); DL.ho_so = DL.ho_so.filter(z => z !== x); DL.chon = DL.ho_so[0] ? DL.ho_so[0].id : null; luu(); toi('hom-nay'); di(); };
    const nguoi = () => [h('div.ds-nguoi', null, DL.ho_so.map(z => h('button.dong-cd' + (z === x ? '.dang' : ''), { type: 'button', 'aria-label': 'Mở hồ sơ ' + z.ten, onclick: () => { if (z === x) return; DL.chon = z.id; luu(); toi('hom-nay'); } }, anh('bac-' + (z.bac || 0)), h('span', null, z.ten, h('small', null, `Đã làm ${z.tra_loi.length} câu`)), h('i', null, z === x ? 'Đang mở' : '')))), nut('Thêm người học', () => { document.body.classList.add('tap'); epSo++; MAN['bat-dau'](); main.prepend(nut('Quay lại', di, 'chu')); }, 'rong'), nut(`Xoá hồ sơ ${x.ten}`, xoaHS, 'chu.xoa')];
    ve(h('section.ho-so', null, h('a.bac-to', { href: '#tien-hoa', 'aria-label': 'Đường tiến hoá' }, anh('bac-' + (x.bac || 0))), h('h1', null, x.ten), h('p.phu', null, `${EVO.BAC[x.bac || 0].ten}, ${tenCap(x.bac || 0)}`), h('ol.tuan', { 'aria-label': 'Những ngày đã học trong tuần' }, tuan), h('div.ba-so', null, [[n, 'ngày liền'], [t7.length, 'câu, 7 ngày'], [t7.length ? Math.round(t7.filter(t => t.dung).length / t7.length * 100) + '%' : '–', 'trả lời đúng']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b))))),
      h('a.vao-cd', { href: '#cai-dat' }, hinh('cai-dat'), h('span', null, 'Cài đặt', h('small', null, 'Giao diện, cách học, nhắc học, sao lưu'))),
      h('section.nhom-cd', null, xoe('viet', 'Ghi chú sau buổi học', x.ghi_chu.length || '', () => [gc, nut('Lưu ghi chú', () => { if (!gc.value.trim()) return; x.ghi_chu.push({ t: Date.now(), chu: gc.value.trim() }); luu(); gc.value = ''; di(); bao('Đã lưu ghi chú.'); }, 'chinh.rong'), x.ghi_chu.length ? h('ul.ds', null, x.ghi_chu.slice().reverse().slice(0, 20).map(z => h('li', null, h('div.than', null, h('span.phu', null, new Date(z.t).toLocaleDateString('vi-VN')), h('p', { style: 'white-space:pre-wrap' }, z.chu))))) : null]),
        xoe('chia-se', 'Báo cáo ngắn', '', () => [h('p.phu', null, 'Gửi cho phụ huynh, học viên, hoặc để tự xem lại.'), h('pre', null, tomTat(x)), h('div.hang', null, nut('Chép báo cáo', () => chep(tomTat(x)), 'chinh'), EV.guiDi ? EV.guiDi('Báo cáo ' + x.ten, () => tomTat(x)) : null)]),
        xoe('toi', 'Người học', DL.ho_so.length > 1 ? DL.ho_so.length : '', nguoi)));
  };
  window.EV = { h, goiPhim, xongPy, hinh, anh, nut, link, ngoai, ve, dau, nghe, doc, cau, bao, toi, di, hs, luu, phan, PHAN, MAN, evo, lv, loa, dauXong, chep, maYT, tomTat, F, tuThe, mauBac, xuat, nhapTep, banTuLuu, hangBai, xoe, vongTron, soTu: () => hoi().length, thayDL: d => { DL = d; const l = K.ghi(DL); if (l) bao(l); di(); }, DL: () => DL, lan: () => epSo, phim: f => { phim = f; }, tap: b => document.body.classList.toggle('tap', !!b), lanMoi: () => { epSo++; } };
  addEventListener('hashchange', sangMan); addEventListener('storage', e => { if (e.key === K.KHOA) { DL = K.doc().d; di(); } });
})();
