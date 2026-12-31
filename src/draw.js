/* Small helpers for writing on a canvas. */
export const F = (w, s) => `${w} ${s}px Kanit, "Noto Sans", system-ui, sans-serif`;
export const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
/* the largest size that still fits in one line */
export function fit(g, t, w, weight, size, min = 10) {
  let s = size;
  g.font = F(weight, s);
  while (s > min && g.measureText(t).width > w) {
    s -= 1;
    g.font = F(weight, s);
  }
  return s;
}
export function lines(g, t, w) {
  const out = [];
  let l = "";
  for (let q of String(t).split(/\s+/)) {
    while (g.measureText(q).width > w && q.length > 1) {
      let k = q.length - 1;
      while (k > 1 && g.measureText(q.slice(0, k)).width > w) k--;
      if (l) {
        out.push(l);
        l = "";
      }
      out.push(q.slice(0, k));
      q = q.slice(k);
    }
    if (l && g.measureText(l + " " + q).width > w) {
      out.push(l);
      l = q;
    } else l = l ? l + " " + q : q;
  }
  if (l) out.push(l);
  return out;
}
/* a paragraph: gets smaller, and at the very end cut, so it never leaves its box. Returns the y below it */
export function para(g, t, x, y, w, maxH, weight, size, { lh = 1.25, min = 0.72, align = "left" } = {}) {
  if (!t) return y;
  let s = size,
    L;
  for (;;) {
    g.font = F(weight, s);
    L = lines(g, t, w);
    if (L.length * s * lh <= maxH || s <= size * min) break;
    s -= 0.5;
  }
  const n = Math.max(1, Math.floor(maxH / (s * lh)));
  if (L.length > n) {
    L = L.slice(0, n);
    let e = L[n - 1];
    while (e && g.measureText(e + "…").width > w) e = e.slice(0, -1);
    L[n - 1] = e.trimEnd() + "…";
  }
  g.textAlign = align;
  const cx = align === "center" ? x + w / 2 : x;
  L.forEach((l, i) => g.fillText(l, cx, y + s * 0.95 + i * s * lh));
  g.textAlign = "left";
  return y + L.length * s * lh;
}
export function cover(g, i, x, y, w, h, r = 0, top = 0.3) {
  g.save();
  rr(g, x, y, w, h, r);
  g.clip();
  const W = i.naturalWidth || i.width,
    H = i.naturalHeight || i.height,
    s = Math.max(w / W, h / H);
  g.drawImage(i, x - (W * s - w) / 2, y - (H * s - h) * top, W * s, H * s);
  g.restore();
}
export function contain(g, i, x, y, w, h) {
  const W = i.naturalWidth || i.width || w,
    H = i.naturalHeight || i.height || h,
    s = Math.min(w / W, h / H);
  g.drawImage(i, x + (w - W * s) / 2, y + (h - H * s) / 2, W * s, H * s);
}
/* a calm coloured picture for places without a photo */
const HUES = [
  ["#23415e", "#d98b5f", "#f3d9a8"],
  ["#5a2f3c", "#e08e6d", "#f6dcc0"],
  ["#1f4a43", "#7fb08a", "#f1e3b8"],
  ["#3b3460", "#c97f8f", "#f4d3b4"],
  ["#6b3a22", "#e2a458", "#f8e7c4"],
  ["#274b66", "#8fb7c4", "#f5e2bd"],
  ["#473a2c", "#c5a06a", "#f3e6cd"],
];
export function art(g, n, x, y, w, h, r = 0) {
  const [a, b, c] = HUES[n % HUES.length];
  g.save();
  rr(g, x, y, w, h, r);
  g.clip();
  const q = g.createLinearGradient(x, y, x, y + h);
  q.addColorStop(0, a);
  q.addColorStop(1, b);
  g.fillStyle = q;
  g.fillRect(x, y, w, h);
  g.fillStyle = c;
  g.beginPath();
  g.arc(x + w * (0.3 + 0.12 * (n % 4)), y + h * 0.42, Math.min(w, h) * 0.17, 0, 7);
  g.fill();
  for (let k = 0; k < 3; k++) {
    g.fillStyle = a;
    g.globalAlpha = 0.35 + k * 0.28;
    g.beginPath();
    g.moveTo(x, y + h);
    for (let i = 0; i <= 24; i++) g.lineTo(x + (w * i) / 24, y + h * (0.62 + k * 0.12) + Math.sin(i * 0.45 + n * 1.7 + k * 2) * h * 0.055);
    g.lineTo(x + w, y + h);
    g.fill();
  }
  g.restore();
}
export function letters(g, t, x, y, w, h, r, bg = "#1c1512", fg = "#fff") {
  g.fillStyle = bg;
  rr(g, x, y, w, h, r);
  g.fill();
  g.fillStyle = fg;
  g.textAlign = "center";
  const s = fit(g, t, w * 0.72, 600, h * 0.5);
  g.fillText(t, x + w / 2, y + h / 2 + s * 0.35);
  g.textAlign = "left";
}
export const initials = (s) =>
  String(s)
    .split(/\s+/)
    .map((w) => [...w][0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
export const fonts = () => Promise.all([300, 500, 600].map((w) => document.fonts.load(`${w} 40px Kanit`, "Aa é"))).catch(() => {});
