/* Linh vật pixel. LV.tao(bậc, hành động) trả về canvas; cv.may.dien(hành động) để đổi. Diễn xong thì về đứng thở.
   Mỗi dạng (mã hai chữ, xem MA) ba tấm hình trong app/linh-vat/: ve-<mã>.webp là người, ve-<mã>-hu.webp là hiệu ứng nổ ra theo động tác, nằm sau người,
   quanh-<mã>.webp là thú và hiệu ứng chạy vòng quanh (nửa đầu nằm sau người, nửa sau nằm trước). Lịch từng hình ở du-lieu.js.
   Người, hiệu ứng và thú chạy ba đồng hồ riêng, vẽ theo nhịp màn hình và chỉ vẽ lại khi có thứ đổi. Đứng thở, gồng, ngồi thở chỉ có một hình: kéo nhẹ từng dải theo điểm ảnh màn hình nên không giật nấc. */
(function (g) {
  'use strict';
  const D = g.LINH_VAT, O = D.o, COT = D.cot, KHO = {};
  const HANG = { 'dung-cho': 'tho', chao: 'vay', dung: 'nhay', sai: 'buon', 'xong-buoi': 'thang', 'gong-luc': 'thang', 'xuat-hien': 'rieng', rieng: 'rieng', rieng2: 'rieng2', rieng3: 'rieng3', soi: 'nghi', nghe: 'nghe', chay: 'chay', gap: 'gong', ngoi: 'ngoi', 'kich-hoat': 'kich', 'qua-tai': 'tai', 'ket-lieu': 'ket' };
  const LAP = { tho: 1, nghi: 1, nghe: 1, chay: 1, gong: 1, ngoi: 1 }, DUNG = { vay: .4, nhay: 1, buon: .6, nghi: .35, nghe: .5, thang: .7, rieng: .6, rieng2: .55, rieng3: .6, kich: 1, tai: 1, ket: 1 }; /* DUNG: hình đại diện khi tắt bớt chuyển động, tính theo phần của động tác */
  /* hàng chỉ có ở dạng Hazard; dạng khác gọi tới thì diễn hàng gần nghĩa nhất */
  const THAY = { gong: 'tho', ngoi: 'nghi', kich: 'rieng', tai: 'buon', ket: 'rieng3' }, tim = (m, k) => D.dang[m][k] ? k : THAY[k] || 'tho';
  /* mỗi bậc một dạng; Trái Đất và Lỗ đen có hai dạng cho chọn trong Cài đặt; 'hz' là Hazard, mặc khi ôn gấp hoặc bài ôn dồn lại */
  const MA = [['rt', 'sp'], ['rg'], ['rr'], ['mg'], ['ec'], ['ed', 'et']], cd = k => { const d = g.EV && EV.DL && EV.DL(); return d && d.cd ? d.cd[k] : undefined; };
  const ma = b => { if (typeof b === 'string') return b; const m = MA[b] || MA[0]; return m[cd('lv' + b) | 0] || m[0]; };
  const RIENG = m => ['rieng', 'rieng2', 'rieng3'].concat(D.dang[m].kich ? ['kich-hoat', 'qua-tai', 'ket-lieu'] : []);
  const cham = matchMedia('(prefers-reduced-motion: reduce)'), giam = () => cham.matches || !!(g.QD && QD.giam()), coHU = () => cd('hu') !== 0;
  const anh = b => `linh-vat/anh-${ma(b)}.webp`, tep = t => g.createImageBitmap && location.protocol.startsWith('http') ? fetch('linh-vat/' + t).then(r => { if (!r.ok) throw new Error(t); return r.blob(); }).then(b => createImageBitmap(b)) : tepAnh(t), /* giải nén từ blob chạy ngoài luồng chính, từ thẻ ảnh thì khựng 40 ms */ tepAnh = t => { const a = new Image(); a.src = 'linh-vat/' + t; return a.decode().then(() => g.createImageBitmap ? createImageBitmap(a) : a); };
  const nhaHinh = p => p.then(r => r.forEach(i => i.close && i.close()), () => {});
  /* giữ hình của hai dạng dùng gần nhất, dạng khác thì nhả */
  const nap = b => { const m = ma(b), cu = KHO[m]; delete KHO[m]; for (const k of Object.keys(KHO).slice(0, -1)) if (![...song].some(c => c.may && c.may.ma === k)) { nhaHinh(KHO[k]); delete KHO[k]; } return KHO[m] = cu || Promise.all([`ve-${m}`, `ve-${m}-hu`, `quanh-${m}`].map(t => tep(t + '.webp'))).catch(e => { delete KHO[m]; throw e; }); };
  const nhe = () => { for (const k in KHO) { nhaHinh(KHO[k]); delete KHO[k]; } };
  let cham1 = performance.now(); const thuc = () => { cham1 = performance.now(); }; for (const s of ['pointerdown', 'keydown']) addEventListener(s, thuc, { passive: true, capture: true }); addEventListener('scroll', thuc, { passive: true });
  /* rời màn có Vệ quá 3 giây thì nhả hình, quay lại thì nạp lại từ máy */
  const song = new Set(); let henNha = 0; const xetNha = () => { clearTimeout(henNha); henNha = setTimeout(() => { for (const c of song) if (!c.isConnected) { song.delete(c); c.width = c.height = 0; } if (song.size) return; nhe(); if (g.MAY) g.MAY.nhe(); }, 3000); };
  const tong = h => h.dai || (h.dai = h.ms.reduce((a, b) => a + b, 0));
  /* chất game: tàn ảnh kéo theo người, hạt sáng mịn cỡ điểm ảnh màn hình (không theo ô pixel), quầng sáng cộng màu, rung nhẹ lúc nổ. Màu theo từng dạng: [lõi, giữa, sẫm] */
  const MAU = { rt: ['#ffe3da', '#ff4a55', '#2f86ea'], sp: ['#ffffff', '#7cc6ff', '#ff6a7c'], rg: ['#eafffd', '#a06bff', '#2fd8d0'], rr: ['#fff3c4', '#ff4a4a', '#ffc53a'], mg: ['#fff2a8', '#ff8a1f', '#e03a0c'], ec: ['#ecffff', '#4fb4ff', '#ff7ad0'], ed: ['#ffffff', '#ff7ac0', '#a82c74'], et: ['#ffffff', '#cbd8ff', '#8ea2dc'], hz: ['#f6ecff', '#a65cff', '#ff3a5c'] };
  const TAN = { nhay: 1, chay: 1, rieng: 1, rieng2: 1, rieng3: 1, kich: 1, ket: 1, tai: .6 }, RUNG = { thang: 1, rieng: 1, rieng2: 1.2, rieng3: 1.6, kich: 2, ket: 2.2, tai: 1.4, nhay: .6 };
  let tam = null; const boTo = (im, sx, sy, mau) => { if (!tam) { tam = document.createElement('canvas'); tam.width = tam.height = O; } const k = tam.getContext('2d'); k.globalCompositeOperation = 'copy'; k.drawImage(im, sx, sy, O, O, 0, 0, O, O); k.globalCompositeOperation = 'source-in'; k.fillStyle = mau; k.fillRect(0, 0, O, O); return tam; };
  /* hình thứ mấy ở thời điểm t của một hàng */
  const khung = (h, t) => { let i = 0; while (i < h.ms.length - 1 && t >= h.ms[i]) t -= h.ms[i++]; return i; };
  function gan(cv, bac, dang) {
    song.add(cv);
    const m = ma(bac), B = D.dang[m], c = cv.getContext('2d'), sinh = performance.now(), qms = D.quanh.ms, qn = D.quanh.so;
    let vai = dang || 'dung-cho', hinh = null, thay = true, hen = 0, rf = 0, daGan = false, dau = 0, q0 = sinh, cu = '', choDien = 0, chopLuc = sinh + 1800, hat = [], noLuc = -1e9, noLan = -1, tHat = sinh, veLuc = 0;
    const H = () => B[tim(m, HANG[vai] || 'tho')];
    const o = (im, i, x, y, s) => c.drawImage(im, i % COT * O, (i / COT | 0) * O, O, O, x, y, s, s);
    /* một hình, kéo nhẹ theo chiều cao: bàn chân đứng yên, ngực và đầu nhô lên hạ xuống; tính theo điểm ảnh màn hình */
    const veNhun = (im, i, x, y, s, n, pha, bien) => {
      const sx = i % COT * O, sy = (i / COT | 0) * O, lech = r => { const k = Math.max(0, Math.min(1, (96 - r) / 46)), tre = r < 52 ? .06 : 0; return Math.round((.5 - .5 * Math.cos((pha - tre) * 6.2832)) * bien * n * k * k * (3 - 2 * k)); };
      let r0 = 0, l0 = lech(0); for (let r = 1; r <= O; r++) { const l = r < O ? lech(r) : NaN; if (l === l0) continue; const y0 = y + r0 * n + l0, y1 = r < O ? y + r * n + l : y + s; c.drawImage(im, sx, sy + r0, O, r - r0, x, y0, s, y1 - y0); r0 = r; l0 = l; }
    };
    /* hạt: x, y tính theo ô 0..104, vx vy ô mỗi giây, g trọng lực, s cỡ theo ô */
    const them = (n0, f) => { for (let k = 0; k < n0 && hat.length < 220; k++) hat.push(f(k)); }, R = (a, b) => a + Math.random() * (b - a);
    const hatNo = manh => { const M = MAU[m]; them(Math.round(46 * manh), () => { const a = R(0, 6.283), v = R(24, 105) * manh; return { x: 52 + Math.cos(a) * 9, y: 56 + Math.sin(a) * 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 14, g: R(20, 90), d: R(.35, .95), t: 0, s: R(.35, 1.15), c: M[Math.random() * 3 | 0], v: 1 }; }); };
    const capHat = (t, dt, k, nong) => {
      const M = MAU[m], mat = m === 'hz' ? 34 : m === 'mg' || m === 'ec' ? 22 : 13; if (Math.random() < dt * mat * (nong ? 1.6 : 1)) them(1, () => ({ x: R(12, 92), y: R(70, 101), vx: R(-4, 4), vy: R(-34, -12), g: -6, d: R(.9, 2), t: 0, s: R(.25, .8), c: M[Math.random() * 3 | 0], l: R(0, 6) }));
      if (TAN[k] && Math.random() < dt * 26) them(1, () => ({ x: R(30, 74), y: R(24, 96), vx: R(-12, 12), vy: R(-20, 4), g: 10, d: R(.25, .6), t: 0, s: R(.3, .9), c: M[Math.random() * 2 | 0] }));
      for (const p of hat) { p.t += dt; p.vy += p.g * dt; p.vx *= 1 - dt * 1.4; p.x += p.vx * dt + (p.l ? Math.sin(t / 260 + p.l) * dt * 5 : 0); p.y += p.vy * dt; } hat = hat.filter(p => p.t < p.d);
    };
    const veHat = (x, y, n, toi, truoc) => { c.globalCompositeOperation = toi ? 'lighter' : 'source-over'; for (let i = 0; i < hat.length; i++) { const p = hat[i]; if ((i % 3 === 0) !== truoc) continue; const u = 1 - p.t / p.d, z = Math.max(1, p.s * n * (.4 + .6 * u)), px = x + p.x * n, py = y + p.y * n; c.fillStyle = p.c; if (p.v) { const q = Math.min(4 * n, Math.hypot(p.vx, p.vy) * n * .035), a = Math.atan2(p.vy, p.vx); c.globalAlpha = u * .55; for (let j = 1; j < 5; j++) c.fillRect(px - Math.cos(a) * q * j / 2 - z / 2, py - Math.sin(a) * q * j / 2 - z / 2, z, z); } if (toi) { c.globalAlpha = u * .2; c.fillRect(px - z * 1.6, py - z * 1.6, z * 3.2, z * 3.2); } c.globalAlpha = Math.min(1, u * 1.5); c.fillRect(px - z / 2, py - z / 2, z, z); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
    const ve = (t, ep) => {
      const r = g.devicePixelRatio || 1, w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (!w || !h || !hinh) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cu = ''; }
      const n = Math.max(1, Math.floor(Math.min(w, h) / O + .02)), s = O * n, x = Math.round((w - s) / 2), y = h - s, B1 = H(), yen = giam(), hu = !yen && coHU(), tu = t - dau; /* phóng đúng số nguyên lần để ô pixel vuông đều */
      const i = B1.nhun ? 0 : yen ? khung(B1, tong(B1) * (DUNG[tim(m, HANG[vai] || 'tho')] || 0)) : khung(B1, LAP[tim(m, HANG[vai])] ? tu % tong(B1) : tu % tong(B1)), chop = B1.chop && !yen && t > chopLuc; if (chop && t > chopLuc + 120) chopLuc = t + 2200 + Math.random() * 3200;
      const q = hu ? Math.floor((t - q0) / qms) % qn : -1; let e = -1; if (hu && B1.hu) { const [a, so, ms, tre, lap] = B1.hu, k = Math.floor((tu - tre) / ms); if (k >= 0 && (lap || k < so)) e = a + k % so; }
      const k = tim(m, HANG[vai] || 'tho'), toi = document.documentElement.dataset.gd !== 'sang', dt = Math.min(.05, (t - tHat) / 1000); tHat = t;
      if (hu) { if (e >= 0 && noLan !== dau && !(B1.hu && B1.hu[4]) && RUNG[k]) { noLan = dau; noLuc = t + B1.hu[2] * B1.hu[1] * .3; } capHat(t, dt, k, e >= 0); if (noLuc > 0 && t >= noLuc) { hatNo(.6 + RUNG[k] * .3 || .8); noLuc = -t; } } else hat.length = 0;
      const sau = noLuc < 0 && noLuc > -1e8 ? t + noLuc : 1e9; /* bao lâu sau lúc nổ, ms */
      const pha = B1.nhun && !yen ? (tu % B1.nhun[1]) / B1.nhun[1] : 0, buocNhun = B1.nhun && !yen ? Math.round((.5 - .5 * Math.cos(pha * 6.2832)) * B1.nhun[0] * n * 2) : 0, moi = [w, h, B1.o + i, q, e, buocNhun, chop].join(); if (!ep && moi === cu && !hat.length) return; cu = moi;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = false;
      if (hu && sau < 260) { const a = (RUNG[k] || 1) * n * .9 * (1 - sau / 260); c.setTransform(1, 0, 0, 1, Math.round(Math.sin(t * .09) * a), Math.round(Math.cos(t * .117) * a * .7)); }
      if (hu && toi) { const p = (e >= 0 ? .3 : .1) + .04 * Math.sin(t / 420), r2 = (e >= 0 ? 58 : 46) * n, gx = x + 52 * n, gy = y + 58 * n, G = c.createRadialGradient(gx, gy, 0, gx, gy, r2); G.addColorStop(0, MAU[m][1]); G.addColorStop(1, 'transparent'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = p; c.fillStyle = G; c.fillRect(gx - r2, gy - r2, r2 * 2, r2 * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      if (q >= 0) o(hinh[2], q, x, y, s); if (e >= 0) { o(hinh[1], e, x, y, s); if (toi) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35; o(hinh[1], e, x, y, s); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } }
      if (hu && sau < 230) { const u = sau / 230, r3 = (8 + 36 * (1 - (1 - u) ** 2)) * n; c.globalCompositeOperation = toi ? 'lighter' : 'source-over'; c.globalAlpha = (1 - u) ** 2 * .8; c.strokeStyle = MAU[m][toi ? 0 : 1]; c.lineWidth = Math.max(1, n * 4.5 * (1 - u)); c.beginPath(); c.arc(x + 52 * n, y + 56 * n, r3, 0, 6.3); c.stroke(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      if (hu) veHat(x, y, n, toi, false);
      if (hu && TAN[k] && !B1.nhun) for (let j = 3; j; j--) { const t2 = tu - j * 52, i2 = t2 > 0 ? khung(B1, t2 % tong(B1)) : i; if (i2 === i) continue; const v = B1.o + i2; c.globalAlpha = [0, .34, .22, .13][j] * TAN[k]; c.drawImage(boTo(hinh[0], v % COT * O, (v / COT | 0) * O, MAU[m][j === 1 ? 1 : 2]), 0, 0, O, O, x, y, s, s); } c.globalAlpha = 1;
      if (B1.nhun && !yen) veNhun(hinh[0], B1.o + (chop ? 1 : 0), x, y, s, n, pha, B1.nhun[0]); else o(hinh[0], B1.o + i, x, y, s); if (q >= 0) o(hinh[2], q + qn, x, y, s); if (hu) veHat(x, y, n, toi, true);
    };
    const doiCo = () => { const r = g.devicePixelRatio || 1; return cv.width !== Math.round(cv.clientWidth * r) || cv.height !== Math.round(cv.clientHeight * r); }; /* ô đổi cỡ (xoay máy) thì phải vẽ lại dù Vệ đang đứng yên */
    const cham4 = f => { hen = setTimeout(f, 400); };
    const buoc = () => {
      clearTimeout(hen); cancelAnimationFrame(rf); if (!hinh) return; const t = performance.now();
      if (!hinh[0].width) { hinh = null; nap(m).then(r => { hinh = r; cu = ''; buoc(); }, () => {}); return; } /* hình đã bị nhả lúc máy thiếu bộ nhớ: nạp lại */
      if (!cv.isConnected) { if (!daGan && t - sinh < 3000) { hen = setTimeout(buoc, 60); return; } song.delete(cv); cv.width = cv.height = 0; hinh = null; return xetNha(); }
      if (!daGan) { daGan = true; dau = q0 = t; } if (giam()) { ve(t, doiCo()); return void (hen = setTimeout(buoc, 1000)); }
      const k = tim(m, HANG[vai] || 'tho'), lap = LAP[k];
      if (document.hidden || !thay || (lap && t - cham1 > 20000)) { if (doiCo()) ve(t, true); choDien = choDien || t; return void cham4(buoc); } /* 20 giây không ai chạm thì đứng yên cho đỡ pin */
      if (choDien) { const nghi = t - choDien; dau += nghi; q0 += nghi; choDien = 0; } /* tỉnh dậy thì đi tiếp từ chỗ cũ, không nhảy hình */
      if (!lap && t - dau >= tong(B[k]) * (k === 'vay' ? 2 : 1)) { if (vai === 'qua-tai' && B.ngoi) vai = 'ngoi'; else vai = 'dung-cho'; dau = t; }
      if (t - veLuc > 12) { veLuc = t; ve(t); } rf = requestAnimationFrame(buoc); /* màn 120, 144 Hz: vẽ tối đa chừng 80 lần mỗi giây là đủ mượt */
    };
    if (g.IntersectionObserver) new IntersectionObserver(e => { const cu2 = thay; thay = e[e.length - 1].isIntersecting; if (thay && !cu2) buoc(); }).observe(cv);
    const san = nap(m).then(r => { hinh = r; buoc(); }, () => { const a = new Image(); a.alt = ''; a.className = cv.className; a.src = anh(bac); song.delete(cv); cv.replaceWith(a); });
    return { san, ma: m, dien(v) { vai = v; dau = performance.now(); noLuc = -1e9; choDien = 0; thuc(); buoc(); }, get dang() { return vai; } };
  }
  function tao(bac, dang, lop) { const cv = document.createElement('canvas'); cv.className = 'linh-vat' + (lop ? ' ' + lop : ''); cv.setAttribute('aria-hidden', 'true'); cv.may = gan(cv, bac, dang); if (lop !== 've') { let n = 0; const ds = RIENG(ma(bac)); cv.addEventListener('click', () => cv.may.dien(ds[n++ % ds.length])); } return cv; } /* chạm vào Vệ là diễn lần lượt các dáng riêng của bậc, Hazard có thêm ba dáng; màn Hôm nay ('ve') tự lo phần chạm */
  g.LV = { nhe, gan, tao, anh, nap, HANG, MA, ma, RIENG, tim, khung };
})(window);
