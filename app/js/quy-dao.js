/* Ngôn ngữ hình của app: mọi thứ toả ra từ một chấm, rìa là quỹ đạo, hành tinh nhích theo tiến độ thật.
   Đổi tên app: sửa TEN (chữ) và CHU (nét vẽ chữ), rồi chạy thuong-hieu/nguon/xuat.py để xuất lại logo. */
(g => {
  const D = Math.PI / 180, Q = v => (+v).toFixed(2), TEN = 'EVOLUDY'; let dem = 0;
  const M = { dem: '#0b0d11', toi: '#171c24', cham: '#1d4a69', xanh: '#2a7db3', troi: '#83cbef', kem: '#fff6e3', vang: '#eda93c', cam: '#ee8a45', do: '#d9583f', la: '#8fc7a0' };
  /* chùm vòng tròn cùng chạm nhau tại P; h là hướng nở (độ, 0 = xuống dưới, 90 = sang phải) */
  const he = (P, h) => { const nx = Math.sin(h * D), ny = Math.cos(h * D); return { tam: r => [P[0] + r * nx, P[1] + r * ny], diem: (r, phi) => { const a = Math.atan2(-ny, -nx) + phi * D; return [P[0] + r * nx + r * Math.cos(a), P[1] + r * ny + r * Math.sin(a)]; } }; };
  const tron = (c, r, f, x = '') => `<circle cx="${Q(c[0])}" cy="${Q(c[1])}" r="${Q(r)}" fill="${f}" ${x}/>`;
  /* hành tinh nửa sáng nửa tối, phần sáng quay về nguồn sáng (mặc định: dưới trái) */
  const hanh = (p, R, f, toi, tu = [p[0] - 5, p[1] + 5], x = '') => { const l = Math.hypot(p[0] - tu[0], p[1] - tu[1]) || 1, ux = (p[0] - tu[0]) / l, uy = (p[1] - tu[1]) / l; return `<g ${x}>${tron(p, R, toi)}<path d="M${Q(p[0] - uy * R)} ${Q(p[1] + ux * R)}A${Q(R)} ${Q(R)} 0 0 1 ${Q(p[0] + uy * R)} ${Q(p[1] - ux * R)}A${Q(R * 1.5)} ${Q(R * 1.5)} 0 0 1 ${Q(p[0] - uy * R)} ${Q(p[1] + ux * R)}z" fill="${f}"/></g>`; };
  const svg = (vb, ruot, x = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${x}>${ruot}</svg>`;

  // ---------- dấu hiệu và chữ
  const LG = he([21, 80], 72), MAU = { toi: { nen: M.cham, b: [M.troi, M.kem, M.vang], a: [M.cam, '#a84f1c'], l: ['#fff8ea', '#cdbf9f'], g: '#fff8ea', chu: '#f3ecdc', n: M.cam }, sang: { nen: '#14202c', b: ['#3f94c6', '#f3dfb4', '#e39a2b'], a: ['#d9692b', '#8f3d12'], l: ['#3a4152', '#14181f'], g: '#1b1e25', chu: '#1b1e25', n: '#e0802c' }, den: { nen: '#000', b: ['#000', '#000', '#000'], a: ['#000', '#000'], l: ['#000', '#000'], g: '#000', chu: '#000', n: '#000', mot: 1 }, trang: { nen: '#fff', b: ['#fff', '#fff', '#fff'], a: ['#fff', '#fff'], l: ['#fff', '#fff'], g: '#fff', chu: '#fff', n: '#fff', mot: 1 } };
  function dau(mau, nho) {
    const m = MAU[mau], i = 'd' + dem++, k = nho ? 4 : m.mot ? 2.6 : 1.5, R = nho ? [70.9, 40] : [70.9, 45.7, 29.5], b = nho ? [m.b[0], m.b[2]] : m.b, A = [57.63, 48.96], B = [88.44, 31.0], rA = 6.6, rB = nho ? 16 : 12, rG = nho ? 9 : 7.5;
    return `<defs><clipPath id="${i}a"><circle cx="54" cy="54" r="42"/></clipPath><mask id="${i}m" maskUnits="userSpaceOnUse" x="-10" y="-10" width="130" height="130"><rect x="-10" y="-10" width="130" height="130" fill="#fff"/>${R.map(r => tron(LG.tam(r), r, 'none', `stroke="#000" stroke-width="${k}"`)).join('')}${nho ? '' : tron(A, rA + k, '#000')}${tron(B, rB + k, '#000')}${tron([21, 80], rG + k, '#000')}</mask></defs><g mask="url(#${i}m)"><g clip-path="url(#${i}a)"><rect width="100" height="100" fill="${m.nen}"/>${R.map((r, q) => tron(LG.tam(r), r, b[q])).join('')}</g></g>${nho ? '' : hanh(A, rA, m.a[0], m.a[1], [21, 80])}${hanh(B, rB, m.l[0], m.l[1], [21, 80])}${tron([21, 80], rG, m.g)}`;
  }
  const CHU = ['M42 5H24C12 5 5 12.500 5 22S12 39 24 39H42M5 22H36', 'M55 3 74.500 39.500 94 3', 'M143.300 20A17.500 17.500 0 1 1 127.500 4.560', 'M164 2V39H190', 'M204 2V23A16 16 0 0 0 236 23V2', 'M256 39V5H270A17 17 0 0 1 270 39H253.200', 'M299 3 316.500 24.500 334 3M316.500 22V42'], HT = [139, 9.5];
  const chu = mau => { const m = MAU[mau]; return `<path d="${CHU.join('')}" fill="none" stroke="${m.chu}" stroke-width="5.600" stroke-miterlimit="10"/>${tron(HT, 6.2, m.n)}`; };

  // ---------- icon app, phủ kín khung
  const KIEU = ['Quỹ đạo', 'Ban ngày', 'Hoàng hôn', 'Đêm'], MIC = [
    [['#11141a', '#222833'], ['#1a5078', '#2a7db3'], ['#63b6e2', '#a3ddf7'], ['#f1e2c2', '#fffaee'], ['#e39a2e', '#f7c060'], '#fff8ea', '#cdbf9f'],
    [['#efe4cb', '#fffaf0'], ['#4fa3d3', '#83cbef'], ['#a3ddf7', '#d3effb'], ['#ffffff', '#fffaee'], ['#eda93c', '#f9cd78'], '#2b323e', '#14181f'],
    [['#1c0f18', '#3b1a28'], ['#8f2f33', '#c24a3a'], ['#e8745a', '#f59a63'], ['#f7c98a', '#ffe6bd'], ['#eda93c', '#f9cd78'], '#fff8ea', '#e0b99a'],
    [['#000000', '#0c0f14'], ['#1a2029', '#2c3440'], ['#4b5462', '#79838f'], ['#cfcabd', '#f3ecdc'], ['#e39a2e', '#f7c060'], '#fff8ea', '#8f887a']];
  function icon(nho, kieu) {
    const C = MIC[kieu || 0], i = 'i' + dem++, E = he([21, 80], 72), BK = [112, 70, 42, 24], m = C.slice(0, 5), b = nho ? '' : `filter="url(#${i}s)"`;
    return `<defs>${m.map(([a, e], k) => `<radialGradient id="${i}${k}" gradientUnits="userSpaceOnUse" cx="21" cy="80" r="${[118, 112, 100, 80, 52][k]}"><stop offset=".08" stop-color="${a}"/><stop offset="1" stop-color="${e}"/></radialGradient>`).join('')}<filter id="${i}s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="-.5" dy="-.7" stdDeviation="1.4" flood-color="#04101c" flood-opacity=".32"/></filter></defs><rect width="100" height="100" fill="url(#${i}0)"/>${BK.map((r, k) => (k === 3 ? `<path d="M21 80H-4V104H24z" fill="url(#${i}0)"/>` : '') + tron(E.tam(r), r, `url(#${i}${k + 1})`, b)).join('')}${nho ? '' : hanh([54.27, 50.04], 7.4, M.cam, '#a84f1c', [21, 80], b)}${hanh([79.79, 32.4], nho ? 14.5 : 12.5, C[5], C[6], [21, 80], b)}${tron([21, 80], nho ? 8.5 : 6.4, C[5], b)}`;
  }
  const giam = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.dataset.dong === 'nhe';

  // ---------- cửa sổ ở đầu màn Hôm nay: ba quỹ đạo, ba tiến độ (0..1)
  const CUA = [[24, 33, 132, 3.8, M.xanh, '#123a59'], [37, 45, 112, 5.4, M.cam, '#a84f1c'], [57, 43, 84, 8, '#fff8ea', '#cdbf9f']];
  function cua(td) {
    const P = [13, 72], H = he(P, 74), i = 'c' + dem++, b = '', /* bóng là vòng chuyển màu, không dùng filter vì filter phải tính lại mỗi lần đổi màn */ bong = (c, r, d) => tron([c[0] - .4, c[1] - .7], r + d, `url(#${i}b${d > 2 ? 0 : 1}${Math.round(r)})`), m = [['#12161d', '#252c38'], ['#184b71', '#2a7db3'], ['#5fb2de', '#a3ddf7'], ['#efe0c0', '#fffaee'], ['#e39a2e', '#f7c060']], BK = [92, 57, 37, 24];
    return svg('0 0 100 86', `<defs>${m.map(([a, e], k) => `<radialGradient id="${i}${k}" gradientUnits="userSpaceOnUse" cx="13" cy="72" r="${[130, 118, 96, 72, 50][k]}"><stop offset=".06" stop-color="${a}"/><stop offset="1" stop-color="${e}"/></radialGradient>`).join('')}${[...BK.map(r => [r, 2.6, 0]), ...CUA.map(c => [c[3], 1.6, 1])].map(([r, d, k]) => `<radialGradient id="${i}b${k}${Math.round(r)}"><stop offset="${Q(r / (r + d))}" stop-color="#04101c" stop-opacity=".36"/><stop offset="${Q((r + d * .45) / (r + d))}" stop-color="#04101c" stop-opacity=".12"/><stop offset="1" stop-color="#04101c" stop-opacity="0"/></radialGradient>`).join('')}</defs><rect x="-60" y="-60" width="260" height="220" fill="url(#${i}0)"/>${BK.map((r, k) => (k === 3 ? `<path d="M13 72H-60V160H15z" fill="url(#${i}0)"/>` : '') + bong(H.tam(r), r, 2.6) + tron(H.tam(r), r, `url(#${i}${k + 1})`)).join('')}${CUA.map(([r, a, e, R, f, t], k) => { const c = H.tam(r), phi = a + (e - a) * Math.max(0, Math.min(1, td[k] || 0)); return `<g class="bay" style="transform-origin:${Q(c[0])}px ${Q(c[1])}px;--phi:${Q(-(phi - 6))}deg;animation-delay:${.12 * (2 - k)}s">${bong(H.diem(r, phi), R, 1.6)}${hanh(H.diem(r, phi), R, f, t, P)}</g>`; }).join('')}${tron(P, 4.6, '#fff8ea', b)}`, 'preserveAspectRatio="xMinYMax slice" aria-hidden="true"');
  }

  // ---------- sáu bậc: cùng một nét vẽ, bậc sau lớn hơn bậc trước
  const BAC = [
    () => `<clipPath id="b0"><circle cx="24" cy="24" r="13"/></clipPath>${hanh([24, 24], 13, '#5fb4e0', '#1f587e')}<g clip-path="url(#b0)"><path d="M9 26c5-7 10-3 12-8s7-5 9-9H9z" fill="${M.la}"/><path d="M22 37c1-5 7-4 8-8l7 2v9H22z" fill="#5d9c78"/></g>`,
    () => `<g transform="rotate(-18 24 24)"><ellipse cx="24" cy="24" rx="21.500" ry="6" fill="none" stroke="#cdbf9f" stroke-width="2.800"/></g><clipPath id="b1"><circle cx="24" cy="24" r="13.500"/></clipPath>${hanh([24, 24], 13.5, '#eda93c', '#a8681c')}<path d="M8 15c10 3 22 2.500 32-.5M8 34c10 2 22 1.500 32-1.500" clip-path="url(#b1)" stroke="#fff6e3" stroke-width="2.600" fill="none" opacity=".45"/><path d="M2.500 24A21.500 6 0 0 0 45.500 24" transform="rotate(-18 24 24)" fill="none" stroke="#fff6e3" stroke-width="2.800" stroke-linecap="round"/>`,
    () => tron([24, 24], 18, '#d98a26') + tron([22, 26], 14.500, '#f7c060') + tron([20, 28], 9.500, '#fff6e3'),
    () => `<path d="${Array.from({ length: 20 }, (_, k) => { const a = k * 18 * D, r = k % 2 ? 12.5 : 21; return [24 + r * Math.sin(a), 24 - r * Math.cos(a)].map(Q).join(' '); }).reduce((s, p, k) => s + (k ? 'L' : 'M') + p, '')}z" fill="${M.do}" stroke="${M.do}" stroke-width="2" stroke-linejoin="round"/>` + tron([22.5, 25.5], 12, M.vang) + tron([21, 27], 7, '#fff6e3'),
    () => `<g transform="rotate(-28 24 24)"><ellipse cx="24" cy="24" rx="22" ry="11" fill="#1f587e"/><path d="M2 24a22 11 0 0 1 40-6.300c-7-3.500-25-4.700-29 5.300-1 3 0 6 4 8.500A22 11 0 0 1 2 24z" fill="#83cbef"/><path d="M46 24a22 11 0 0 1-40 6.300c7 3.500 25 4.700 29-5.300 1-3 0-6-4-8.500A22 11 0 0 1 46 24z" fill="#3f94c6"/><ellipse cx="24" cy="24" rx="7.500" ry="5.500" fill="#fff6e3"/></g>`,
    () => tron([24, 24], 19, '#fff6e3') + tron([25.5, 22.5], 15.500, '#eda93c') + tron([24.6, 23.400], 13.200, '#08090b') + `<path d="M1 27.500C14 22 34 21 47 24.500 34 26 14 28 1 27.500z" fill="#fff6e3"/>`];
  const bac = i => svg('0 0 48 48', BAC[i]());

  // ---------- trạng thái một phần học, theo DESIGN.md: chưa học viền đứt, tạm ổn sáng nửa, nắm sáng trọn, hổng thì nứt
  const PHAN = {
    CHUA_HOC: () => `<circle cx="24" cy="24" r="17" fill="var(--nen)" stroke="var(--phu)" stroke-width="1.800" stroke-dasharray="3.200 5" stroke-linecap="round" opacity=".7"/>`,
    CHUA_DO: () => `<circle cx="24" cy="24" r="17" fill="var(--mat)" stroke="${M.xanh}" stroke-width="2"/>` + hanh([24, 24], 9, M.xanh, '#174766'),
    TAM_ON: () => hanh([24, 24], 18, M.troi, '#1f587e'), NAM: () => tron([24, 24], 18, M.vang) + tron([19, 29], 9.500, '#f7c060') + `<path d="M17 24.500l5 5 9.500-10.500" fill="none" stroke="#14181f" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`,
    CAN_ON: () => hanh([24, 24], 18, M.cam, '#a84f1c'), HONG: () => hanh([24, 24], 18, M.do, '#7e2a1a') + `<path d="M27 6l-6 10 7 5-8 9 5 12" fill="none" stroke="var(--nen)" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"/>`,
    DANG: () => `<g class="xoay"><circle cx="24" cy="24" r="22.500" fill="none" stroke="var(--vang)" stroke-width="1.500" opacity=".55"/>${tron([24, 1.8], 3.400, M.cam)}</g>` + hanh([24, 24], 15.500, '#fff8ea', '#cdbf9f') };
  const phan = tt => svg('-4 -4 56 56', (PHAN[tt] || PHAN.CHUA_HOC)(), 'aria-hidden="true"');

  // ---------- tranh bìa tập: mỗi tập một bố cục từ cùng bộ hình
  const chum = (P, h, ds) => { const H = he(P, h); return ds.map(([r, f]) => tron(H.tam(r), r, f)).join(''); }, net = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round"/>`;
  const cau = (t, x, y, co, f = '#fff6e3') => `<text x="${x}" y="${y}" font-size="${co}" fill="${f}" font-family="'Noto Serif SC','Noto Serif CJK SC','Songti SC',STSong,SimSun,serif" letter-spacing=".6">${t}</text>`;
  const BIA = {
    1: () => ['#171c24', chum([66, 78], 72, [[96, M.cham], [60, M.xanh], [38, M.troi], [24, M.kem]]) + hanh([91, 53], 9, M.vang, '#a8681c', [112, 44]) + hanh([114, 45], 9, M.cam, '#a84f1c', [91, 53]) + tron([66, 78], 4, '#fff8ea') + cau('你好！', 11, 30, 17)],
    2: () => [M.cham, tron([150, 100], 74, '#17405c') + hanh([72, 58], 15, M.vang, '#a84f1c') + hanh([103, 48], 15, M.troi, '#a8681c') + hanh([134, 58], 15, M.cam, '#184b71') + cau('你叫什么名字？', 11, 25, 11.500)],
    3: () => ['#10141b', chum([160, 96], 262, [[84, '#16232f'], [58, '#1b3346'], [36, M.cham]]) + hanh([98, 56], 6, '#fff8ea', '#8d8672') + cau('我很累。', 11, 48, 15.500)],
    4: () => [M.vang, tron([108, 48], 46, '#f7c060') + tron([102, 53], 32, '#fff6e3') + tron([107, 49], 30, '#14181f') + cau('他是谁？', 11, 30, 14.500, '#14181f')],
    5: () => ['#b8452f', tron([20, 120], 96, '#d9583f') + tron([20, 120], 60, '#e8745a') + hanh([44, 66], 5, '#fff8ea', '#cdbf9f') + hanh([64, 58], 7.500, M.vang, '#a8681c') + hanh([90, 47], 11, M.troi, '#184b71') + hanh([126, 34], 16, '#2b323e', '#14181f') + cau('三零五八', 11, 24, 12.500)],
    6: () => [M.troi, chum([-6, 84], 74, [[150, '#a3ddf7'], [96, '#d3effb'], [60, M.kem]]) + net('M160 22C140 24 124 32 113 44', M.cam, 3) + hanh([110, 47], 9, M.cam, '#a84f1c', [80, 70]) + cau('明天来一个学生。', 11, 24, 11, '#14202c')],
    7: () => [M.cham, chum([112, 102], 180, [[72, M.xanh], [52, M.troi], [35, M.kem], [21, M.vang]]) + hanh([64, 47], 5.500, M.cam, '#a84f1c', [112, 80]) + hanh([87, 27], 6.500, '#fff8ea', '#cdbf9f', [112, 80]) + hanh([145, 33], 8, M.vang, '#a8681c', [112, 80]) + cau('欢迎！', 11, 30, 16)],
    'tai-lieu': () => ['#171c24', [[-34, M.xanh], [-14, M.troi], [6, M.kem], [26, M.vang]].map(([a, f]) => `<rect x="84" y="14" width="42" height="74" rx="4" fill="${f}" transform="rotate(${a} 78 96)"/>`).join('') + hanh([128, 22], 7, M.cam, '#a84f1c', [80, 90]) + tron([78, 92], 5, '#fff8ea') + cau('文', 12, 40, 27)]
  };
  const bia = n => { const [nen, r] = BIA[n](); return svg('0 0 160 90', `<rect width="160" height="90" fill="${nen}"/>${r}`); };

  // ---------- đoạn mở app: chấm nở ra thành dấu hiệu, chạm để bỏ qua
  function mo() {
    try { if (sessionStorage.getItem('evolt-mo')) return; sessionStorage.setItem('evolt-mo', '1'); } catch (e) { return; }
    if (giam() || (window.EV && EV.cd && (!EV.cd('mo') || EV.cd('dong') === 'nhe'))) return;
    const goc = 'transform-origin:21px 80px;', v = (r, f, s) => tron(LG.tam(r), r, f, `class="mo-v" style="${goc}animation-delay:${s}s" stroke="#0b0d11" stroke-width="1.500"`), h = (r, a, R, f, t, s) => { const c = LG.tam(r); return `<g class="mo-h" style="transform-origin:${Q(c[0])}px ${Q(c[1])}px;--phi:${Q(-a + 4)}deg;animation-delay:${s}s">${hanh(LG.diem(r, a), R, f, t, [21, 80], 'stroke="#0b0d11" stroke-width="1.500"')}</g>`; };
    const o = document.createElement('div'); o.id = 'mo-app'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = svg('4 4 104 100', `<defs><clipPath id="moc"><circle class="mo-v" style="${goc}animation-delay:.18s;animation-duration:.75s" cx="54" cy="54" r="42"/></clipPath></defs><g clip-path="url(#moc)"><rect width="110" height="110" fill="${M.cham}"/>${v(70.9, M.troi, .34)}${v(45.7, M.kem, .26)}${v(29.5, M.vang, .18)}</g>${h(45.7, 60.2, 6.6, M.cam, '#a84f1c', .58)}${h(70.9, 72, 12, '#fff8ea', '#cdbf9f', .42)}<circle class="mo-c" style="${goc}" cx="21" cy="80" r="7.500" fill="#fff8ea" stroke="#0b0d11" stroke-width="1.500"/>`);
    const meo = window.EV && EV.meoMo ? EV.meoMo() : ''; if (meo) { const p = document.createElement('p'); p.className = 'mo-meo'; const b = document.createElement('b'); b.textContent = 'Mẹo'; p.append(b, ' ' + meo); o.append(p); }
    const lau = meo ? 1100 : 0, bo = () => o.remove(); o.addEventListener('pointerdown', () => { bo(); if (window.EV && EV.boQuaMo) EV.boQuaMo(); }); setTimeout(() => o.classList.add('tan'), 1350 + lau); setTimeout(bo, 1750 + lau); document.body.append(o);
  }
  g.QD = { TEN, M, dau, chu, icon, KIEU, giam, cua, bac, bia, phan, svg, mo };
})(window);
