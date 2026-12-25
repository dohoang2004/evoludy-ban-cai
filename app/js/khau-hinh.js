/* Khẩu hình: hình cắt ngang khoang miệng và hình môi nhìn thẳng, lưỡi cử động theo từng âm.
   Phần đầu là dữ liệu và luật (có bài kiểm): KHAU.tach('zhuang') → ['zh','u','a','ng']. Phần sau là hình và màn.
   Toạ độ theo tranh nền 843 x 843 (app/anh/khau-dau.webp, tranh Gemini, dựng bằng thiet-ke/khau-hinh/dung.py), mặt quay sang trái. Vị trí lưỡi theo mô tả ngữ âm chuẩn: z c s đầu lưỡi sau răng, zh ch sh r đầu lưỡi nâng tới sau gờ lợi (không cuộn ngược), j q x đầu lưỡi tì răng dưới. */
(function (g) {
  'use strict';
  /* t đầu lưỡi, l mặt trước, d mặt giữa, b gốc lưỡi; ha: hàm mở; tr: tròn môi; de: kéo ngang; kin: môi khép; mui: hơi lên mũi; rang: răng trên chạm môi dưới; cg: chỗ chạm; hoi: kiểu hơi */
  const H = (t, l, d, b, o) => Object.assign({ t, l, d, b, ha: .2, tr: 0, de: 0, kin: 0, mui: 0, rang: 0 }, o);
  const NG = [[232, 442], [306, 402], [420, 374], [550, 396]], LOI_D = [[238, 340], [304, 352], [420, 354], [550, 388]], VM = [[252, 462], [326, 424], [452, 336], [568, 326]], J = [[222, 448], [292, 294], [390, 282], [524, 350]], ZH = [[288, 292], [338, 346], [432, 368], [550, 384]], Z = [[213, 374], [286, 352], [412, 366], [548, 390]];
  const HINH = {
    nghi: H(...NG, { kin: .8 }),
    b: H(...NG, { kin: 1, cg: [142, 400], hoi: 'nhe' }), p: H(...NG, { kin: 1, cg: [142, 400], hoi: 'manh' }), m: H(...NG, { kin: 1, mui: 1, cg: [142, 400], hoi: 'mui' }),
    f: H(...NG, { rang: 1, cg: [188, 386], hoi: 'xat' }),
    d: H(...LOI_D, { cg: [238, 332], hoi: 'nhe' }), t: H(...LOI_D, { cg: [238, 332], hoi: 'manh' }), n: H(...LOI_D, { mui: 1, cg: [238, 332], hoi: 'mui' }), l: H(...LOI_D, { ha: .34, cg: [238, 332], hoi: 'ben' }),
    g: H(...VM, { ha: .3, cg: [566, 318], hoi: 'nhe' }), k: H(...VM, { ha: .3, cg: [566, 318], hoi: 'manh' }), h: H([254, 466], [328, 430], [452, 362], [566, 352], { ha: .34, cg: [568, 330], hoi: 'xat' }),
    j: H(...J, { ha: .12, de: .8, cg: [294, 284], hoi: 'nhe' }), q: H(...J, { ha: .12, de: .8, cg: [294, 284], hoi: 'manh' }), x: H([222, 448], [292, 314], [390, 302], [524, 356], { ha: .12, de: .8, cg: [294, 292], hoi: 'xat' }),
    zh: H(...ZH, { ha: .16, tr: .35, cg: [288, 284], hoi: 'nhe' }), ch: H(...ZH, { ha: .16, tr: .35, cg: [288, 284], hoi: 'manh' }), sh: H([290, 312], [340, 356], [432, 372], [550, 386], { ha: .16, tr: .35, cg: [288, 292], hoi: 'xat' }), r: H([292, 318], [342, 360], [432, 372], [550, 386], { ha: .18, tr: .3, cg: [290, 296], hoi: 'rung' }),
    z: H(...Z, { ha: .1, de: .4, cg: [208, 370], hoi: 'nhe' }), c: H(...Z, { ha: .1, de: .4, cg: [208, 370], hoi: 'manh' }), s: H([220, 396], [290, 368], [412, 374], [548, 392], { ha: .1, de: .4, cg: [208, 384], hoi: 'xat' }),
    a: H([246, 552], [322, 520], [444, 484], [562, 470], { ha: 1 }), o: H([284, 488], [352, 444], [472, 376], [572, 368], { ha: .55, tr: .7 }), e: H([280, 480], [348, 436], [468, 362], [570, 356], { ha: .42, de: .25 }), eh: H([226, 474], [300, 404], [406, 346], [540, 398], { ha: .55, de: .5 }), en: H([236, 462], [308, 422], [426, 384], [552, 396], { ha: .42 }),
    i: H([222, 450], [292, 318], [388, 296], [522, 354], { ha: .14, de: 1 }), v: H([222, 450], [292, 318], [388, 296], [522, 354], { ha: .14, tr: 1 }), u: H([296, 478], [364, 426], [482, 346], [576, 338], { ha: .2, tr: 1 }), er: H([338, 340], [368, 390], [446, 388], [556, 394], { ha: .4 }),
    ir: H([290, 320], [342, 362], [432, 374], [550, 386], { ha: .16 }), iz: H([220, 402], [290, 374], [412, 376], [548, 392], { ha: .12, de: .3 }), ng: H(...VM, { ha: .34, mui: 1, cg: [566, 320], hoi: 'mui' })
  };
  const PAD = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/;
  const VAN = { a: 'a', o: 'u o', e: 'e', i: 'i', u: 'u', v: 'v', ai: 'a i', ei: 'eh i', ao: 'a u', ou: 'o u', an: 'a n', en: 'en n', ang: 'a ng', eng: 'en ng', ong: 'u ng', er: 'er', ia: 'i a', ie: 'i eh', iao: 'i a u', iu: 'i o u', ian: 'i eh n', in: 'i n', iang: 'i a ng', ing: 'i ng', iong: 'v ng', ua: 'u a', uo: 'u o', uai: 'u a i', ui: 'u eh i', uan: 'u a n', un: 'u en n', uang: 'u a ng', ueng: 'u en ng', ve: 'v eh', van: 'v eh n', vn: 'v n' };
  const Y = { yi: 'i', ya: 'ia', ye: 'ie', yao: 'iao', you: 'iu', yan: 'ian', yin: 'in', yang: 'iang', ying: 'ing', yong: 'iong', yu: 'v', yue: 've', yuan: 'van', yun: 'vn', wu: 'u', wa: 'ua', wo: 'uo', wai: 'uai', wei: 'ui', wan: 'uan', wen: 'un', wang: 'uang', weng: 'ueng' };
  /* âm tiết không dấu (ü viết v) → dãy âm phải đi qua */
  function tach(a) {
    a = a.replace(/ü/g, 'v').replace(/\d$/, ''); if (a === 'o') return ['o']; if (Y[a]) return VAN[Y[a]].split(' ');
    const m = a.match(PAD), p = m && a !== 'er' ? m[1] : ''; let v = a.slice(p.length); if (/^[jqx]$/.test(p) && v[0] === 'u') v = 'v' + v.slice(1);
    if (v === 'i' && /^(zh|ch|sh|r)$/.test(p)) return [p, 'ir']; if (v === 'i' && /^[zcs]$/.test(p)) return [p, 'iz']; if (!VAN[v]) return null;
    let r = VAN[v].split(' '); if (v === 'o' && !p) r = ['o']; return (p ? [p] : []).concat(r);
  }
  /* lời dạy: [ký hiệu, lưỡi, môi, hơi, gần tiếng Việt, lỗi hay gặp] */
  const LOI = {
    b: ['Lưỡi để yên.', 'Hai môi khép kín rồi mở ra.', 'Không phả hơi, cổ họng không rung.', 'Như "p" trong "pin" nhưng nhẹ.', 'Đọc thành "b" tiếng Việt là bị rung cổ họng.'], p: ['Lưỡi để yên.', 'Hai môi khép kín rồi bật ra.', 'Phả hơi mạnh, tờ giấy trước miệng phải bay.', 'Giống b ở trên, thêm hơi.', 'Quên bật hơi thì nghe thành b.'],
    m: ['Lưỡi để yên.', 'Hai môi khép kín.', 'Hơi đi lên mũi.', 'Như "m" tiếng Việt.', ''], f: ['Lưỡi để yên.', 'Răng trên chạm nhẹ môi dưới.', 'Hơi xì qua kẽ răng và môi.', 'Như "ph" tiếng Việt.', ''],
    d: ['Đầu lưỡi chạm gờ lợi sau răng trên rồi nhả.', 'Môi mở tự nhiên.', 'Không phả hơi.', 'Như "t" tiếng Việt.', 'Đọc thành "đ" là sai.'], t: ['Đầu lưỡi chạm đúng chỗ của d.', 'Môi mở tự nhiên.', 'Phả hơi mạnh.', 'Gần "th" tiếng Việt, hơi mạnh hơn.', 'Yếu hơi thì nghe thành d.'],
    n: ['Đầu lưỡi chạm gờ lợi, giữ nguyên.', 'Môi mở tự nhiên.', 'Hơi đi lên mũi.', 'Như "n" tiếng Việt.', 'Lẫn n với l: bịt mũi lại, n sẽ tắt tiếng, l thì không.'], l: ['Đầu lưỡi chạm gờ lợi, hai bên lưỡi hạ xuống.', 'Môi mở tự nhiên.', 'Hơi thoát ra hai bên lưỡi.', 'Như "l" tiếng Việt.', ''],
    g: ['Gốc lưỡi nâng lên chạm ngạc mềm rồi nhả, đầu lưỡi hạ.', 'Môi mở tự nhiên.', 'Không phả hơi.', 'Như "c" trong "cá".', 'Đọc thành "g" tiếng Việt là sai.'], k: ['Gốc lưỡi chạm đúng chỗ của g.', 'Môi mở tự nhiên.', 'Phả hơi mạnh.', '"c" rồi bật hơi.', 'Đọc thành "kh" là sai: k phải chặn hơi rồi mới bật.'], h: ['Gốc lưỡi nâng gần ngạc mềm, chừa một khe.', 'Môi mở tự nhiên.', 'Hơi cọ qua khe, không chặn.', 'Gần "kh" nhẹ.', ''],
    j: ['Đầu lưỡi tì sau răng DƯỚI, mặt lưỡi áp lên ngạc rồi nhả.', 'Khoé miệng kéo ngang như cười.', 'Không phả hơi.', 'Như "ch" trong "chị".', 'Cong lưỡi lên thì thành zh.'], q: ['Lưỡi đặt y như j.', 'Khoé miệng kéo ngang như cười.', 'Phả hơi mạnh.', '"ch" rồi bật hơi.', 'Đọc thành "s" hay "x" là quên chặn hơi trước khi bật.'], x: ['Đầu lưỡi tì răng dưới, mặt lưỡi nâng gần ngạc, chừa khe.', 'Khoé miệng kéo ngang như cười.', 'Hơi xì đều qua khe.', 'Giữa "x" và "s", nhẹ.', 'Chu môi ra thì thành sh.'],
    zh: ['Đầu lưỡi nâng lên, chạm ngay sau gờ lợi trên.', 'Môi hơi đưa ra trước.', 'Không phả hơi.', 'Như "tr" cong lưỡi.', 'Đừng cuộn lưỡi ngược ra sau, chỉ cần nâng lên.'], ch: ['Lưỡi đặt y như zh.', 'Môi hơi đưa ra trước.', 'Phả hơi mạnh.', '"tr" rồi bật hơi.', 'Đọc như "ch" tiếng Việt là lưỡi đang bẹt, thành j.'], sh: ['Đầu lưỡi nâng gần chỗ của zh, chừa một khe.', 'Môi hơi đưa ra trước.', 'Hơi xì đều qua khe.', 'Như "s" cong lưỡi.', 'Để lưỡi thẳng thì nghe thành s.'], r: ['Lưỡi đặt như sh.', 'Môi hơi đưa ra trước.', 'Hơi nhẹ, cổ họng rung.', 'Gần "r" miền Nam, không đánh lưỡi.', 'Rung đầu lưỡi như "r" cứng là sai.'],
    z: ['Đầu lưỡi thẳng, chạm sau răng trên rồi nhả.', 'Khoé miệng hơi kéo ngang.', 'Không phả hơi.', '"t" và "x" đọc dính làm một.', 'Đọc thành "d" hay "gi" là quên chạm răng.'], c: ['Lưỡi đặt y như z.', 'Khoé miệng hơi kéo ngang.', 'Phả hơi mạnh.', '"t" và "x" dính nhau, thêm hơi.', 'Đọc thành "c" tiếng Việt là sai hẳn.'], s: ['Đầu lưỡi thẳng, gần sau răng, chừa khe.', 'Khoé miệng hơi kéo ngang.', 'Hơi xì đều.', 'Như "x" tiếng Việt.', ''],
    a: ['Lưỡi hạ thấp, nằm phẳng.', 'Miệng mở rộng.', '', 'Như "a".', ''], o: ['Lưỡi lùi về sau, cao vừa.', 'Môi tròn.', '', 'Gần "ô".', ''], e: ['Lưỡi lùi về sau, cao vừa, giống o.', 'Môi KHÔNG tròn, hơi kéo ngang.', '', 'Giữa "ơ" và "ưa".', 'Đọc thành "e" tiếng Việt là sai.'], i: ['Mặt lưỡi nâng cao, đầu lưỡi tì răng dưới.', 'Khoé miệng kéo ngang.', '', 'Như "i".', ''], u: ['Gốc lưỡi nâng cao, lùi về sau.', 'Môi chu tròn, nhỏ.', '', 'Như "u".', ''], v: ['Lưỡi để y như i.', 'Môi chu tròn như u.', '', 'Đọc "i" rồi chu môi, giữ yên lưỡi.', 'Đọc thành "uy" hai nhịp là lưỡi đã chạy.'], er: ['Đầu lưỡi cong lên giữa miệng, không chạm.', 'Môi mở tự nhiên.', '', 'Gần "ơ" cong lưỡi.', ''],
    ng: ['Gốc lưỡi nâng lên chạm ngạc mềm, đầu lưỡi hạ.', 'Miệng vẫn mở.', 'Hơi đi lên mũi.', 'Như "ng" cuối "ang".', 'Đuôi n: đầu lưỡi chạm răng. Đuôi ng: đầu lưỡi không chạm gì.'], ir: ['Giữ nguyên lưỡi của zh ch sh r, chỉ nới nhẹ.', 'Môi để tự nhiên.', '', 'Gần "ư", không phải "i".', ''], iz: ['Giữ nguyên lưỡi của z c s, chỉ nới nhẹ.', 'Khoé miệng hơi kéo ngang.', '', 'Gần "ư", không phải "i".', '']
  };
  const TEN = { v: 'ü', eh: 'ê', en: 'ơ', ir: 'i (gần ư)', iz: 'i (gần ư)', nghi: '' };
  /* cặp hay lẫn của người Việt: [âm 1, âm 2, khác ở đâu] */
  const CAP = [['zhi1', 'ji1', 'Đầu lưỡi: zh nâng lên trên, j tì xuống răng dưới.'], ['chi1', 'qi1', 'Đầu lưỡi: ch nâng lên trên, q tì xuống răng dưới. Cả hai đều bật hơi.'], ['shi1', 'xi1', 'sh nâng đầu lưỡi và đưa môi ra, x để lưỡi thấp và kéo ngang khoé miệng.'], ['zhi1', 'zi1', 'zh nâng đầu lưỡi lên sau gờ lợi, z để lưỡi thẳng sau răng.'], ['shi1', 'si1', 'sh nâng đầu lưỡi, s để thẳng.'], ['ba1', 'pa1', 'Khẩu hình y nhau. b không hơi, p phả hơi mạnh.'], ['da1', 'ta1', 'Lưỡi y nhau. d không hơi, t phả hơi mạnh.'], ['gu1', 'ku1', 'Lưỡi y nhau. g không hơi, k phả hơi mạnh.'], ['ji1', 'qi1', 'Lưỡi y nhau. j không hơi, q phả hơi mạnh.'], ['li3', 'lv3', 'Lưỡi y nhau. i kéo ngang môi, ü chu môi.'], ['lu4', 'lv4', 'Môi y nhau. u lưỡi lùi sau, ü lưỡi đưa trước.'], ['fan4', 'fang4', 'n: đầu lưỡi chạm gờ lợi. ng: gốc lưỡi nâng lên, đầu lưỡi thả lỏng.'], ['xin1', 'xing1', 'Như trên: n chạm đầu lưỡi, ng nâng gốc lưỡi.'], ['ge1', 'guo1', 'e môi dẹt, uo môi tròn.']];
  /* chỗ đứng của môi trên lưới tranh: u khép (0) tới há (1), v kéo ngang (0) tới chu tròn (1) */
  const viTriMoi = D => ({ u: Math.max(0, Math.min(1, (1 - Math.min(1, D.kin)) * (.22 + .78 * D.ha - .15 * D.tr))), v: Math.max(0, Math.min(1, .5 - .5 * D.de + .5 * D.tr)) });
  /* viền lưỡi của một dáng: T mặt lưỡi, B mặt dưới, cùng số mốc và cùng chỗ trên thịt lưỡi (đầu lưỡi → gốc). Mặt dưới suy từ hướng đầu lưỡi và độ dày,
     nên lưỡi nâng lên thì thấy cả gầm lưỡi. App uốn tranh lưỡi Gemini vào giữa hai viền này. */
  const jyCua = D => (D.ha - .5) * 92 - D.kin * 14 - D.rang * 10;
  function vienLuoi(D) {
    const jy = jyCua(D), san = 552 + jy, { t, l, d, b } = D, dx = l[0] - t[0], dy = l[1] - t[1], n = Math.hypot(dx, dy) || 1, tx = dx / n, ty = dy / n, nx = -ty, ny = tx;
    let b1 = [l[0] + nx * 66, l[1] + ny * 66]; const thap = Math.min(san - 14, t[1] + 26); if (b1[1] < thap && nx > 0) b1 = [Math.min(b1[0], t[0] + 78), thap]; b1[1] = Math.min(b1[1], san - 8);
    return { T: [[t[0] - tx * 14 - nx * 3, t[1] - ty * 14 - ny * 3], [t[0] + tx * 9 - nx * 2, t[1] + ty * 9 - ny * 2], l, d, b, [604, 474]], B: [[t[0] - tx * 14 + nx * 37, t[1] - ty * 14 + ny * 37], [t[0] + tx * 14 + nx * 46, t[1] + ty * 14 + ny * 46], b1, [Math.max(b1[0] + 34, 392), 570 + jy * .85], [530, 576 + jy * .4], [596, 566]] };
  }
  const MOC = [0, .045, .24, .52, .8, 1], NC = 48; /* chỗ của từng mốc trên dải tranh */
  /* điểm trên viền ở vị trí u, nội suy trơn (Hermite, tiếp tuyến theo mốc hai bên) */
  function tai(P, u) { let i = 0; while (i < 4 && u > MOC[i + 1]) i++; const h = MOC[i + 1] - MOC[i], s = (u - MOC[i]) / h, tt = (k, z) => { const a = Math.max(0, k - 1), c = Math.min(5, k + 1); return (P[c][z] - P[a][z]) / (MOC[c] - MOC[a]); }, s2 = s * s, s3 = s2 * s; return [0, 1].map(z => (2 * s3 - 3 * s2 + 1) * P[i][z] + (s3 - 2 * s2 + s) * h * tt(i, z) + (3 * s2 - 2 * s3) * P[i + 1][z] + (s3 - s2) * h * tt(i + 1, z)); }
  const cotLuoi = D => { const { T, B } = vienLuoi(D); return Array.from({ length: NC + 1 }, (_, i) => { const u = i / NC; return [tai(T, u), tai(B, u)]; }); };
  g.KHAU = { NC, vienLuoi, cotLuoi, jyCua, viTriMoi, HINH, LOI, CAP, TEN, tach, VAN, Y };
})(window);

(function () {
  'use strict';
  if (!window.EV || !EV.h) return;
  const { h, nut, ve, doc, MAN } = EV, K = window.KHAU, PY = window.PINYIN, NS = 'http://www.w3.org/2000/svg', em = t => t * t * (3 - 2 * t), tr = (a, b, t) => a + (b - a) * t;
  const tron = (A, B, t) => { const r = {}; for (const k of ['t', 'l', 'd', 'b']) r[k] = [tr(A[k][0], B[k][0], t), tr(A[k][1], B[k][1], t)]; for (const k of ['ha', 'tr', 'de', 'kin', 'mui', 'rang']) r[k] = tr(A[k], B[k], t); return r; };
  const f1 = x => x.toFixed(1), noi = P => { let s = `M${f1(P[0][0])} ${f1(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c; s += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`; } return s; };
  /* tranh nền được kéo mềm theo mặt nạ: hàm dưới lên xuống, môi chu hay khép, ngạc mềm nâng hạ */
  const NAP = {}, napAnh = (f, o) => NAP[f] || (NAP[f] = window.createImageBitmap && location.protocol.startsWith('http') ? fetch('anh/' + f).then(r => r.blob()).then(b => createImageBitmap(b, o)) : new Promise((ok, loi) => { const a = new Image(); a.onload = () => ok(a); a.onerror = loi; a.src = 'anh/' + f; }));
  const VS = 'attribute vec2 v;varying vec2 p;void main(){p=vec2(v.x*.5+.5,.5-v.y*.5);gl_Position=vec4(v,0.,1.);}', FS = 'precision highp float;varying vec2 p;uniform sampler2D anh,man;uniform vec2 ham,tren,duoi,ga;void main(){vec2 q=p;for(int i=0;i<9;i++){vec3 m=texture2D(man,vec2(clamp(q.x,.002,.998)*.5,q.y)).rgb;float g=texture2D(man,vec2(clamp(q.x,.002,.998)*.5+.5,q.y)).r;q=mix(q,p-(m.r*ham+m.g*tren+m.b*duoi+g*ga),.8);}gl_FragColor=vec4(texture2D(anh,q).rgb,1.);}';
  const VL = 'attribute vec4 v;varying vec2 p;void main(){p=v.zw;gl_Position=vec4(v.x/421.5-1.,1.-v.y/421.5,0.,1.);}', FL = 'precision mediump float;varying vec2 p;uniform sampler2D luoi;void main(){vec4 c=texture2D(luoi,p);gl_FragColor=vec4(c.rgb*c.a,c.a);}', HANG = 6;
  /* cả app dùng một bộ vẽ WebGL, vẽ xong chép sang khung của từng hình. Đừng tạo bộ vẽ cho mỗi hình: tạo lâu, trình duyệt chỉ cho khoảng 16 cái, bấm vài chục lần là hình chớp và khựng */
  let GLR = null, GLP = null;
  const boVe = () => GLP || (GLP = Promise.all([napAnh('khau-dau.webp'), napAnh('khau-man.webp'), napAnh('khau-luoi.webp', { premultiplyAlpha: 'none' })]).then(async ([a, m, lu]) => {
    const g = document.createElement('canvas'); g.width = g.height = 640; const c = g.getContext('webgl', { alpha: false, antialias: false }); if (!c) return GLR = { cv: a, ve() {} };
    g.addEventListener('webglcontextlost', () => { GLR = GLP = null; });
    const sh = (t, s) => { const o = c.createShader(t); c.shaderSource(o, s); c.compileShader(o); return o; }, ct = (v, f) => { const P = c.createProgram(); c.attachShader(P, sh(c.VERTEX_SHADER, v)); c.attachShader(P, sh(c.FRAGMENT_SHADER, f)); c.bindAttribLocation(P, 0, 'v'); c.linkProgram(P); return P; }, P = ct(VS, FS), Q = ct(VL, FL);
    /* chờ máy dịch bộ vẽ ở luồng khác, hỏi kết quả sớm là đứng hình 50 ms */ const kp = c.getExtension('KHR_parallel_shader_compile'); if (kp) while (!c.getProgramParameter(P, kp.COMPLETION_STATUS_KHR) || !c.getProgramParameter(Q, kp.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 8)); c.useProgram(P);
    const o1 = c.createBuffer(), o2 = c.createBuffer(), diem = new Float32Array(K.NC * HANG * 24); c.bindBuffer(c.ARRAY_BUFFER, o1); c.bufferData(c.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), c.STATIC_DRAW); c.enableVertexAttribArray(0);
    [a, m, lu].forEach((im, i) => { const F = i === 2 ? c.RGBA : c.RGB; c.activeTexture(c.TEXTURE0 + i); c.bindTexture(c.TEXTURE_2D, c.createTexture()); c.texImage2D(c.TEXTURE_2D, 0, F, F, c.UNSIGNED_BYTE, im); for (const [k, z] of [[c.TEXTURE_WRAP_S, c.CLAMP_TO_EDGE], [c.TEXTURE_WRAP_T, c.CLAMP_TO_EDGE], [c.TEXTURE_MIN_FILTER, c.LINEAR], [c.TEXTURE_MAG_FILTER, c.LINEAR]]) c.texParameteri(c.TEXTURE_2D, k, z); if (i === 2) { c.generateMipmap(c.TEXTURE_2D); c.texParameteri(c.TEXTURE_2D, c.TEXTURE_MIN_FILTER, c.LINEAR_MIPMAP_LINEAR); } });
    c.useProgram(Q); c.uniform1i(c.getUniformLocation(Q, 'luoi'), 2); c.blendFunc(c.ONE, c.ONE_MINUS_SRC_ALPHA); c.useProgram(P);
    c.uniform1i(c.getUniformLocation(P, 'anh'), 0); c.uniform1i(c.getUniformLocation(P, 'man'), 1); const U = Object.fromEntries(['ham', 'tren', 'duoi', 'ga'].map(k => [k, c.getUniformLocation(P, k)]));
    return GLR = { cv: g, ve(D, L) {
      c.useProgram(P); c.disable(c.BLEND); c.bindBuffer(c.ARRAY_BUFFER, o1); c.vertexAttribPointer(0, 2, c.FLOAT, false, 0, 0); for (const k in D) c.uniform2f(U[k], D[k][0] / 843, D[k][1] / 843); c.drawArrays(c.TRIANGLE_STRIP, 0, 4);
      let n = 0; const cham = (i, j) => { const [A, B] = L[i], v = j / HANG; diem[n++] = A[0] + (B[0] - A[0]) * v; diem[n++] = A[1] + (B[1] - A[1]) * v; diem[n++] = i / K.NC; diem[n++] = v; }; for (let i = 0; i < K.NC; i++) for (let j = 0; j < HANG; j++) { cham(i, j); cham(i + 1, j); cham(i, j + 1); cham(i, j + 1); cham(i + 1, j); cham(i + 1, j + 1); }
      c.useProgram(Q); c.enable(c.BLEND); c.bindBuffer(c.ARRAY_BUFFER, o2); c.bufferData(c.ARRAY_BUFFER, diem, c.DYNAMIC_DRAW); c.vertexAttribPointer(0, 4, c.FLOAT, false, 0, 0); c.drawArrays(c.TRIANGLES, 0, n / 4);
    } };
  }).catch(() => { GLP = null; }));
  function nenDau() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 640; const x = cv.getContext('2d', { alpha: false }); let cuoi = null; const to = () => { if (GLR && cuoi) { GLR.ve(cuoi[0], cuoi[1]); x.drawImage(GLR.cv, 0, 0, 640, 640); } };
    return { cv, ve: (D, L) => { cuoi = [D, L]; if (GLR) to(); else boVe().then(to); } };
  }
  /* tới mục Luyện thì dựng sẵn bộ vẽ lúc rảnh, bấm vào khẩu hình là có ngay */
  addEventListener('hashchange', () => { if (!GLP && /^#(luyen|pinyin|bang-am)/.test(location.hash) && window.requestIdleCallback) requestIdleCallback(() => setTimeout(boVe, 700)); });
  function hinh(ten) {
    const o = h('div.khau-dau', { role: 'img', 'aria-label': 'Khẩu hình ' + ten }), nen = nenDau(), s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 843 843'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<g class="hoi"></g><circle class="cg2" r="26"/><circle class="cg" r="11"/>'; o.append(nen.cv, s);
    const $ = k => s.querySelector('.' + k), CG = [$('cg'), $('cg2')], G = $('hoi'), hat = Array.from({ length: 16 }, () => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('opacity', 0); G.append(c); return c; }); let moiX = 150, moiY = 412, cuD = null, tatHoi = true;
    o.dang = (D, cg, sang) => {
      s.classList.toggle('nhip', !!cg && sang === 'nhip'); CG.forEach((c, i) => { if (cg) { c.setAttribute('cx', cg[0]); c.setAttribute('cy', cg[1]); } c.setAttribute('opacity', cg ? i ? sang === 'nhip' ? 1 : sang * .5 : 1 : 0); });
      if (D === cuD) return; cuD = D; /* đứng yên thì không vẽ lại */
      const jy = K.jyCua(D), tron = D.tr * 30, det = D.de * 9;
      nen.ve({ ham: [D.ha * 8 - 4, jy], tren: [det - tron, 24 * D.kin + 9 * D.tr - 5 * D.de], duoi: [det - tron + 32 * D.rang, -20 * D.kin - 14 * D.tr - 24 * D.rang + 3 * D.de], ga: [26 * (1 - D.mui), -46 * (1 - D.mui)] }, K.cotLuoi(D)); moiX = 130 + det - tron; moiY = 412 + jy * .5;
    };
    /* hơi: chấm bay ra theo kiểu của âm; p chạy 0..1 */
    o.thoi = (kieu, p) => { if (!kieu) { if (!tatHoi) hat.forEach(c => c.setAttribute('opacity', 0)); tatHoi = true; return; } tatHoi = false; hat.forEach((c, i) => { let x = 0, y = 0, a = 0, r = 6; const u = i / hat.length;
      if (kieu === 'manh') { const v = Math.min(1, p * 1.7 - (i % 4) * .06); if (v > 0 && v < 1) { const goc = (u - .5) * 1.1; x = moiX + 20 - v * 175 * (.55 + .45 * ((i * 5) % 7) / 6) * Math.cos(goc); y = moiY + Math.sin(goc) * v * 150; a = 1 - v * v; r = 7 + v * 9; if (x > moiX) a = 0; } }
      else if (kieu === 'nhe') { const v = p * 1.6; if (i < 3 && v < 1) { x = moiX - 14 - v * 34; y = moiY + (i - 1) * 13; a = (1 - v) * .7; r = 5; } }
      else if (kieu === 'xat' || kieu === 'rung') { const v = (p * 2.4 + u) % 1; x = moiX + 44 - v * 160; y = moiY + Math.sin(i * 2.1) * (6 + v * 24) + (kieu === 'rung' ? Math.sin(p * 40 + i) * 6 : 0); a = p < 1 ? (1 - v) * .85 : 0; r = 5; if (x > moiX) a = 0; }
      else if (kieu === 'mui') { const v = (p * 1.5 + u) % 1, P = [[664, 640], [668, 470], [650, 330], [560, 232], [420, 190], [260, 180], [170, 205], [120, 262], [96, 330]], k = v * (P.length - 1), j = Math.min(P.length - 2, k | 0); x = tr(P[j][0], P[j + 1][0], k - j); y = tr(P[j][1], P[j + 1][1], k - j); a = p < 1 ? .95 : 0; r = 7; }
      else if (kieu === 'ben') { const v = (p * 1.8 + u) % 1; x = 440 - v * 380; y = 420 + Math.sin(v * 3) * 20 + (i % 2) * 18; a = p < 1 ? (1 - v) * .85 : 0; r = 6; }
      c.setAttribute('cx', f1(x)); c.setAttribute('cy', f1(y)); c.setAttribute('r', f1(r)); c.setAttribute('opacity', Math.max(0, a).toFixed(2)); }); };
    return o;
  }
  /* môi nhìn thẳng: app/anh/khau-moi.webp là lưới 10 cột (khép tới há) x 5 hàng (kéo ngang tới chu tròn), ô đầu hàng sáu là âm f.
     Dáng nào cũng tính ra từ độ há, chu, kéo của âm nên môi đi cùng nhịp với lưỡi. Dựng lưới: thiet-ke/khau-hinh/dung_moi.py */
  function moi() {
    const o = h('div.khau-moi', { 'aria-hidden': 'true' }), cv = document.createElement('canvas'); cv.width = 256; cv.height = 217; o.append(cv); const x = cv.getContext('2d', { alpha: false }); let anh = null, cuoi = null, da = null;
    const ve1 = (i, j, a) => { x.globalAlpha = a; x.drawImage(anh, i * 256, j * 217, 256, 217, 0, 0, 256, 217); }, to = () => {
      if (!anh || da === cuoi) return; const D = da = cuoi, { u, v } = K.viTriMoi(D), a = u * 9, c = v * 4, i = Math.min(8, a | 0), j = Math.min(3, c | 0), s = a - i, t = c - j; let tong = 0;
      for (const [p, q, w] of [[i, j, (1 - s) * (1 - t)], [i + 1, j, s * (1 - t)], [i, j + 1, (1 - s) * t], [i + 1, j + 1, s * t]]) if (w > .004) { tong += w; ve1(p, q, w / tong); } if (D.rang > .01) ve1(0, 5, D.rang); };
    napAnh('khau-moi.webp').then(a => { anh = a; to(); }).catch(() => {}); o.dang = D => { cuoi = D; to(); }; return o;
  }
  const tenAm = k => K.TEN[k] || k;
  /* khung khẩu hình của một âm tiết. a: 'zhi1'; o.tuChay: chạy ngay; o.gon: bỏ lời.
     Đổi âm thì gọi .doi(a) trên khung đang có, đừng dựng khung mới: lưỡi đi tiếp từ chỗ đang đứng, không chớp. */
  const nhacAm = k => { const l = K.LOI[k], H = K.HINH[k]; return !l ? 'Lướt qua, miệng mở vừa.' : k === 'v' ? 'Lưỡi để như i, môi chu tròn như u.' : (/^[bpmfaou]$/.test(k) ? l[1] : l[0]) + (H.hoi === 'manh' ? ' Phả hơi mạnh.' : H.hoi === 'mui' && k === 'm' ? ' Hơi lên mũi.' : ''); };
  const TIENG = {}; /* đầu và cuối phần có tiếng trong từng tệp, ms */
  function khung(a0, o) {
    o = o || {}; const H = K.HINH, s = hinh(''), m = moi(), oBuoc = h('div.khau-buoc', { role: 'group', 'aria-label': 'Dừng ở từng âm' }), loi = h('div.khau-loi'), nhac = h('div.khau-nhac', { 'aria-live': 'polite' }), lan = EV.lan(), con = () => s.isConnected && lan === EV.lan();
    const keo = h('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'Kéo để tự đưa miệng và lưỡi', oninput: () => { ngung(); veTai(keo.value / 1000 * goc.het, goc, H.nghi, 0, noiLoi); } });
    let a, am, ds, N, buoc, bang, goc, tai = o.tai == null ? -1 : o.tai, rf = 0, dang = -1, luot = 0, loa = null, nayD = H.nghi;
    const theLoi = k => { const l = K.LOI[k]; return h('div', null, l ? [h('b', null, tenAm(k) + (l[3] ? ': ' + l[3][0].toLowerCase() + l[3].slice(1) : '')), h('ul', null, h('li', null, h('i', null, 'Lưỡi'), l[0]), h('li', null, h('i', null, 'Môi'), l[1]), l[2] ? h('li', null, h('i', null, 'Hơi'), l[2]) : null), l[4] ? h('p.luu-y', null, l[4]) : ''] : [h('b', null, tenAm(k)), h('p.phu', null, 'Âm chuyển tiếp, lướt qua nhanh.')]); };
    function nap(x) {
      a = x; am = PY.am[a]; ds = K.tach(a) || ['nghi']; N = ds.map(k => H[k]); dang = -1; s.setAttribute('aria-label', 'Khẩu hình ' + (am ? am.p : a));
      buoc = ds.map((k, i) => nut(tenAm(k), () => { ngung(); dung(i); }, 'nho', { 'aria-label': `Dừng ở âm ${tenAm(k)}` })); oBuoc.replaceChildren(...(ds.length > 1 ? buoc : []));
      /* lời của mọi âm nằm chồng một ô, chỉ hiện một: khung không cao thấp theo từng nhịp */
      if (!o.gon) { if (loi.offsetHeight) loi.style.minHeight = loi.offsetHeight + 'px'; bang = ds.map(theLoi); loi.replaceChildren(...bang); }
      /* nhịp xem từng bước: mỗi âm giữ đủ lâu để đọc xong lời nhắc và bắt chước, âm lướt thì ngắn hơn */
      goc = lich(ds.map(k => K.LOI[k] ? 1500 : 700), 750);
    }
    const lich = (GIU, DI) => { const moc = []; let t = DI; GIU.forEach(g => { moc.push(t); t += g + DI; }); return { GIU, DI, moc, het: t - DI }; }, ngung = () => { luot++; cancelAnimationFrame(rf); if (loa) loa.pause(); };
    /* chia thời gian theo tiếng thật: D là độ dài phần có tiếng (ms). Phụ âm ngắn, bật hơi dài hơn chút, còn lại cho vần */
    const theoTieng = D => { const n = ds.length, DI = Math.min(95, D * .13), pa = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])$/.test(ds[0]) && n > 1 ? D * (N[0].hoi === 'manh' ? .2 : .12) : 0, con = Math.max(60, D - pa - DI * (n - 1)), nv = n - (pa ? 1 : 0), GIU = ds.map((_, i) => pa && i === 0 ? pa : con / nv); return lich(GIU, DI); };
    const sangNut = i => buoc.forEach((b, k) => b.setAttribute('aria-pressed', k === i)), noiLoi = i => { sangNut(i); if (dang === i) return; dang = i; nhac.replaceChildren(h('b', null, tenAm(ds[i])), h('span', null, nhacAm(ds[i]))); if (!o.gon) bang.forEach((e, k) => { e.style.visibility = k === i ? '' : 'hidden'; }); };
    const veO = (D, cg, sang) => { nayD = D; s.dang(D, cg, sang); m.dang(D); };
    /* đi êm từ chỗ đang đứng tới âm i rồi giữ; chỉ chạy tiếp khi âm đó có hơi */
    function dung(i) {
      cancelAnimationFrame(rf); const D = N[i], tuD = nayD, DI = tuD === D || QD.giam() ? 0 : 300, t0 = performance.now(); noiLoi(i); s.thoi('', 0); if (!DI) veO(D, D.cg, 'nhip'); if (QD.giam()) return s.thoi(D.hoi, .4);
      (function lap() { if (!con()) return; const t = performance.now() - t0; if (t < DI) { const q = em(t / DI); veO(tron(tuD, D, q), null, 0); } else { if (nayD !== D) veO(D, D.cg, 'nhip'); if (!D.hoi) return; s.thoi(D.hoi, Math.min(1, (t - DI) % 1500 / 1000)); } rf = requestAnimationFrame(lap); })();
    }
    /* vẽ miệng ở mốc u của lịch k: đi từ D0 qua từng âm, dừng ở âm cuối */
    function veTai(u, k, D0, u0, noi2) {
      const { GIU, DI, moc } = k; let i = moc.findIndex((x, n) => u < x + GIU[n]); if (i < 0) i = N.length - 1; const D = N[i], T = moc[i], truoc = i ? N[i - 1] : D0, q = Math.max(0, Math.min(1, i ? 1 - (T - u) / DI : (u - u0) / Math.max(75, T - u0)));
      veO(q >= 1 ? D : tron(truoc, D, em(q)), D.cg && q > .8 ? D.cg : null, 1); noi2(i);
      /* âm chặn (b p d t g k j q zh ch z c): hơi bật ra lúc nhả, tức đầu quãng chuyển sang âm sau */
      const nha = i && truoc.hoi && /nhe|manh/.test(truoc.hoi) && u - (moc[i - 1] + GIU[i - 1]); if (nha !== false && nha >= -60 && nha < 700) s.thoi(truoc.hoi, (nha + 60) / 760); else if (q >= 1 && D.hoi && !/nhe|manh/.test(D.hoi)) s.thoi(D.hoi, Math.min(.98, (u - T) / GIU[i])); else s.thoi('', 0);
    }
    /* chạy theo lịch k, v: tốc độ. Xong thì đứng ở âm cuối, không quay về miệng nghỉ vì dễ tưởng là còn đang đọc */
    function chay(k, v, noi2, xong) {
      cancelAnimationFrame(rf); if (QD.giam()) { dung(0); return xong && setTimeout(xong, 600); } const som = k.som || 0, u0 = Math.max(0, som), t0 = performance.now() - som / v, D0 = nayD;
      (function lap() { if (!con()) return; const u = (performance.now() - t0) * v; if (u >= 0) { veTai(Math.min(u, k.het), k, D0, u0, noi2); keo.value = Math.round(Math.min(1, u / k.het) * 1000); } if (u > k.het) return xong ? xong() : dung(tai < 0 ? N.length - 1 : Math.min(tai, N.length - 1)); rf = requestAnimationFrame(lap); })();
    }
    /* bấm vào một âm: nghe một lần, rồi miệng đi từng bước thật chậm, rồi nghe chậm lần nữa để ghép tiếng với miệng */
    async function day() { ngung(); const l = luot; if (am && (window.AUDIO || {})[am.c]) { dung(0); await tieng(1); if (l !== luot || !con()) return; await new Promise(r => setTimeout(r, 250)); if (l !== luot || !con()) return; } chay(goc, 1, noiLoi, () => { if (l === luot && am) phat(.5); }); }
    const tieng = v => new Promise(r => { loa = new Audio(AUDIO[am.c]); loa.playbackRate = EV.cd('toc') * v; loa.onended = loa.onpause = loa.onerror = r; loa.play().catch(r); });
    const doTieng = async c => { if (TIENG[c]) return TIENG[c]; const y = AMTHANH.ve16(await AMTHANH.tai(c)), E = []; for (let i = 0; i + 160 <= y.length; i += 160) { let s = 0; for (let j = 0; j < 160; j++) s += y[i + j] ** 2; E.push(Math.sqrt(s / 160)); } const ng = Math.max(...E) * .07, x = E.findIndex(v => v > ng); let b = E.length - 1; while (b > x && E[b] <= ng) b--; return TIENG[c] = { dau: x * 10, D: Math.max(160, (b - x) * 10) }; };
    /* bấm dồn thì chỉ lượt cuối được phát */
    async function phat(toc) {
      ngung(); const l = luot, u = am && (window.AUDIO || {})[am.c]; if (!u) { if (am) doc(am.c); return chay(goc, 3 * toc, sangNut); }
      try { const c = await doTieng(am.c); if (l !== luot || !con()) return; const n = theoTieng(c.D), v = toc * EV.cd('toc'); loa = new Audio(u); loa.playbackRate = v; loa.preservesPitch = true; loa.onplaying = () => { loa.onplaying = null; if (l === luot && con()) chay(Object.assign(n, { som: Math.max(-400, n.DI - c.dau) }), v, sangNut); }; await loa.play(); } catch (e) { if (l !== luot || e.name === 'AbortError') return; doc(am.c); chay(goc, 3 * toc, sangNut); }
    }
    const coAm = !!PY.am[a0], e = h('div.khau-o', null, h('div.khau-hinh', null, s, m), nhac, h('label.khau-keo', null, h('span', null, 'Kéo để tự xem'), keo), oBuoc, h('div.khau-nut', null, nut('Xem từng bước', () => day(), 'nho.chinh'), coAm ? nut([EV.loa(), 'Nghe chậm'], () => phat(.5), 'nho') : null, coAm ? nut('Tốc độ thật', () => phat(1), 'nho') : null), o.gon ? null : loi);
    nap(a0); s.dang(H.nghi); m.dang(H.nghi); noiLoi(Math.min(Math.max(0, tai), N.length - 1)); requestAnimationFrame(() => { if (!s.isConnected || luot) return; if (o.tuChay) chay(goc, 1, noiLoi); else dung(Math.min(Math.max(0, tai), N.length - 1)); });
    e.day = day; e.phat = phat; e.doi = x => { ngung(); nap(x); noiLoi(0); return day(); }; return e;
  }
  EV.khauHinh = khung;
  const coHinh = a => !!(PY.am[a] && K.tach(a)); EV.coKhau = coHinh;
  /* mục xoè dùng chung ở các màn dạy bính âm */
  EV.xemKhau = (a, mo) => { if (!coHinh(a)) return null; const o = h('details.khau-xoe', { open: !!mo }, h('summary', null, 'Xem miệng và lưỡi')); const san = () => { if (o.open && !o.querySelector('.khau-o')) o.append(khung(a, { tuChay: 2 })); }; o.addEventListener('toggle', san); if (mo) san(); return o; };
  const NHOM = [['Môi', 'ba1 pa1 ma1 fa1'], ['Đầu lưỡi ở gờ lợi', 'da1 ta1 ni3 li3'], ['Gốc lưỡi', 'ge1 ke1 he1'], ['Lưỡi bẹt, tì răng dưới', 'ji1 qi1 xi1'], ['Đầu lưỡi nâng lên', 'zhi1 chi1 shi1 ri4'], ['Đầu lưỡi thẳng sau răng', 'zi1 ci2 si1'], ['Nguyên âm', 'a1 wo3 e4 yi1 wu1 yu2 er2'], ['Đuôi n và ng', 'an1 ang4 xin1 xing1']];
  /* hai âm khác nhau từ âm thứ mấy, để dừng sẵn đúng chỗ cần nhìn */
  const khac = (a, b) => { const p = K.tach(a) || [], q = K.tach(b) || [], i = p.findIndex((k, n) => k !== q[n]); return Math.max(0, i); };
  MAN['khau-hinh'] = x => {
    const so = /^so-(\d+)$/.exec(x || ''), a = !so && coHinh(x) ? x : 'zhi1', c = so && K.CAP[+so[1]];
    const chonO = h('div.khau-ds', null, NHOM.map(([t, ds]) => [h('h3', null, t), h('div.hang', null, ds.split(' ').filter(coHinh).map(k => h('a.nut.nho', { href: '#khau-hinh/' + k, 'aria-current': !c && k === a ? 'true' : null }, PY.am[k].p)))]));
    ve(h('a.lui', { href: '#luyen' }, 'Luyện'), h('h1', null, c ? 'So hai âm' : 'Khẩu hình'), h('p.phu', null, c ? c[2] : 'Hình cắt ngang khoang miệng. Chấm sáng là chỗ lưỡi hoặc môi chạm, chấm nhỏ bay ra là hơi.'),
      c ? h('div.khau-so', null, [c[0], c[1]].map(k => h('div', null, h('h2', null, PY.am[k] ? PY.am[k].p : k), khung(k, { tai: khac(c[0], c[1]) })))) : [h('h2.khau-ten', null, PY.am[a].p), khung(a, { tuChay: 2 })],
      h('h2', null, 'Cặp hay lẫn'), h('div.hang', null, K.CAP.map(([p, q], i) => coHinh(p) && coHinh(q) ? h('a.nut.nho', { href: '#khau-hinh/so-' + i, 'aria-current': c === K.CAP[i] ? 'true' : null }, PY.am[p].p + ' và ' + PY.am[q].p) : null)), h('h2', null, 'Chọn âm để xem'), chonO, h('p.phu', null, 'Hình vẽ theo mô tả ngữ âm, giản lược để dễ nhìn. Lưỡi mỗi người dài ngắn khác nhau, nghe giống mẫu là được.'));
  };
})();
