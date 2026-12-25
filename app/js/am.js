/* Âm thanh: phát mẫu, ghi âm trên máy, đo cao độ giọng để vẽ đường thanh điệu. Không gửi tiếng đi đâu. */
(function (g) {
  'use strict';
  let ctx; const AC = g.AudioContext || g.webkitAudioContext, bc = () => (ctx = ctx || new AC());
  const nho = {};
  async function tai(chu) { const u = (g.AUDIO || {})[chu]; if (!u) return null; if (nho[chu]) return nho[chu]; const b = await (await fetch(u)).arrayBuffer(); const ds = Object.keys(nho); if (ds.length >= 12) delete nho[ds[0]]; /* tiếng đã giải nén rất nặng, giữ 12 câu gần nhất */ return nho[chu] = await bc().decodeAudioData(b); }
  /* đưa về 16 kHz một kênh */
  function ve16(buf) {
    const x = buf.getChannelData(0), k = buf.sampleRate / 16000, n = Math.floor(x.length / k), y = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = Math.floor(i * k), b = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < b && j < x.length; j++) s += x[j]; y[i] = s / (b - a); }
    return y;
  }
  /* cao độ từng 10 ms bằng tự tương quan chuẩn hoá; trả {f: Hz hoặc 0, e: độ to} */
  function loc(y) { for (let v = 0; v < 2; v++) { const z = new Float32Array(y.length); let s = 0; for (let i = 0; i < y.length; i++) { s += y[i]; if (i >= 9) s -= y[i - 9]; z[i] = s / 9; } y = z; } return y; }
  function caoDo(y) {
    y = loc(y);
    const W = 640, H = 160, lo = 32, hi = 230, ra = []; let dinh = 0;
    for (let i = 0; i + W + hi < y.length; i += H) { let e = 0; for (let j = 0; j < W; j += 2) e += y[i + j] * y[i + j]; e = Math.sqrt(e / (W / 2)); dinh = Math.max(dinh, e); ra.push({ i, e, f: 0 }); }
    for (const r of ra) {
      if (r.e < dinh * .10 || r.e < .002) continue; let tot = 0, tk = 0; const c = new Float32Array(hi + 1);
      for (let k = lo; k <= hi; k++) { let a = 0, b = 0, d = 0; for (let j = 0; j < W; j += 2) { const p = y[r.i + j], q = y[r.i + j + k]; a += p * q; b += p * p; d += q * q; } c[k] = a / Math.sqrt(b * d + 1e-9); if (c[k] > tot) tot = c[k]; }
      if (tot < .42) continue; for (let k = lo + 1; k < hi; k++) if (c[k] > tot * .88 && c[k] >= c[k - 1] && c[k] >= c[k + 1]) { tk = k; break; }
      if (tk) { const a = c[tk - 1], b = c[tk], d = c[tk + 1]; r.f = 16000 / (tk + (a - d) / (2 * (a - 2 * b + d) || 1)); }
    }
    for (let i = 1; i < ra.length - 1; i++) { const t = [ra[i - 1].f, ra[i].f, ra[i + 1].f].sort((a, b) => a - b); if (ra[i].f && ra[i - 1].f && ra[i + 1].f) ra[i].f = t[1]; }
    return ra;
  }
  /* đường cao độ cả câu để vẽ: [[vị trí 0..1, nửa cung so với giọng trung bình của chính người nói]] , null = chỗ ngắt.
     Không tự chấm thanh: thử 23/12/2026 trên giọng chưa gặp chỉ đúng 38-71%, chấm sẽ dạy sai. */
  function duong(y) {
    const r = caoDo(y), co = r.map((x, i) => x.f ? i : -1).filter(i => i >= 0); if (co.length < 8) return null;
    const a = co[0], b = co[co.length - 1], st = r.map(x => x.f ? 12 * Math.log2(x.f / 100) : null), tb = co.map(i => st[i]).sort((p, q) => p - q)[co.length >> 1], o = []; let trong = 0;
    for (let i = a; i <= b; i++) { if (st[i] != null && Math.abs(st[i] - tb) < 12) { if (trong > 4) o.push(null); o.push([(i - a) / (b - a), st[i] - tb]); trong = 0; } else trong++; }
    return o;
  }
  /* ghi âm: bấm bắt đầu, bấm dừng, tối đa 6 giây, giữ trong bộ nhớ */
  async function ghi() {
    if (!navigator.mediaDevices || !g.MediaRecorder) throw new Error('khong-co'); const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
    const m = new MediaRecorder(st), ch = []; m.ondataavailable = e => ch.push(e.data); let xong; const p = new Promise(r => { xong = r; });
    m.onstop = async () => { st.getTracks().forEach(t => t.stop()); const b = new Blob(ch, { type: m.mimeType }); try { const buf = await bc().decodeAudioData(await b.arrayBuffer()); xong({ url: URL.createObjectURL(b), y: ve16(buf) }); } catch (e) { xong(null); } };
    m.start(); const hen = setTimeout(() => m.state !== 'inactive' && m.stop(), 6000); return { dung: () => { clearTimeout(hen); if (m.state !== 'inactive') m.stop(); return p; }, xong: p };
  }
  /* app ra nền: bỏ tiếng đã giải nén */
  const nhe = () => { for (const k in nho) delete nho[k]; };
  g.AMTHANH = { nhe, tai, ve16, caoDo, duong, ghi };
})(window);
