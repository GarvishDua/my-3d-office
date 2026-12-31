/* Walking: circle against the furniture footprints, and a path finder for tap-to-walk */
export const R = 0.27;
let B, S, NX, NZ, free;
export function push(p, r = R) {
  for (let k = 0; k < 2; k++)
    for (const o of S) {
      const dx = p.x - o.x,
        dz = p.z - o.z,
        lx = dx * o.c - dz * o.s,
        lz = dx * o.s + dz * o.c,
        cx = Math.max(-o.hw, Math.min(o.hw, lx)),
        cz = Math.max(-o.hd, Math.min(o.hd, lz));
      let ex = lx - cx,
        ez = lz - cz,
        d = Math.hypot(ex, ez);
      if (d >= r) continue;
      let nx, nz;
      if (d > 1e-5) {
        nx = cx + (ex / d) * r;
        nz = cz + (ez / d) * r;
      } else {
        const a = o.hw - Math.abs(lx),
          b = o.hd - Math.abs(lz);
        nx = lx;
        nz = lz;
        if (a < b) nx = Math.sign(lx || 1) * (o.hw + r);
        else nz = Math.sign(lz || 1) * (o.hd + r);
      }
      p.x = o.x + nx * o.c + nz * o.s;
      p.z = o.z - nx * o.s + nz * o.c;
    }
  p.x = Math.max(B.x0, Math.min(B.x1, p.x));
  p.z = Math.max(B.z0, Math.min(B.z1, p.z));
  return p;
}
const G = 0.25,
  X = (i) => B.x0 + i * G,
  Z = (j) => B.z0 + j * G;
/* one map per floor */
export function useNav(W) {
  if (!W.nav) {
    const r = W.room;
    B = { x0: r.x0 + 0.28, x1: r.x1 - 0.34, z0: r.z0 + 0.3, z1: r.z1 - 0.3 };
    S = W.solids.map(([x, z, hw, hd, r]) => ({ x, z, hw, hd, c: Math.cos(r), s: Math.sin(r) }));
    NX = Math.round((B.x1 - B.x0) / G) + 1;
    NZ = Math.round((B.z1 - B.z0) / G) + 1;
    free = new Uint8Array(NX * NZ);
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const p = push({ x: X(i), z: Z(j) }, R + 0.03);
        free[j * NX + i] = Math.hypot(p.x - X(i), p.z - Z(j)) < 1e-3 ? 1 : 0;
      }
    W.nav = { B, S, NX, NZ, free };
  }
  ({ B, S, NX, NZ, free } = W.nav);
}
const cell = (p) => {
  let best = -1,
    bd = 1e9;
  const ci = Math.round((p.x - B.x0) / G),
    cj = Math.round((p.z - B.z0) / G);
  for (let r = 0; r < 9 && best < 0; r++)
    for (let j = cj - r; j <= cj + r; j++)
      for (let i = ci - r; i <= ci + r; i++)
        if (i >= 0 && j >= 0 && i < NX && j < NZ && free[j * NX + i]) {
          const d = Math.hypot(X(i) - p.x, Z(j) - p.z);
          if (d < bd) {
            bd = d;
            best = j * NX + i;
          }
        }
  return best;
};
const clear = (a, b) => {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1);
  for (let i = 1; i < n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n,
      q = push({ x, z }, R + 0.01);
    if (Math.hypot(q.x - x, q.z - z) > 1e-3) return false;
  }
  return true;
};
export function path(a, b) {
  const s = cell(a),
    e = cell(b);
  if (s < 0 || e < 0) return [];
  const g = new Float32Array(NX * NZ).fill(1e9),
    from = new Int32Array(NX * NZ).fill(-1),
    open = [[0, s]],
    ex = e % NX,
    ez = (e / NX) | 0;
  g[s] = 0;
  while (open.length) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i;
    const c = open.splice(k, 1)[0][1];
    if (c === e) break;
    const ci = c % NX,
      cj = (c / NX) | 0;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const i = ci + di,
          j = cj + dj,
          n = j * NX + i;
        if ((!di && !dj) || i < 0 || j < 0 || i >= NX || j >= NZ || !free[n]) continue;
        if (di && dj && (!free[cj * NX + i] || !free[j * NX + ci])) continue;
        const q = g[c] + Math.hypot(di, dj);
        if (q < g[n] - 1e-4) {
          g[n] = q;
          from[n] = c;
          open.push([q + Math.hypot(i - ex, j - ez), n]);
        }
      }
  }
  if (g[e] > 1e8) return [];
  const P = [];
  for (let c = e; c >= 0; c = from[c]) P.unshift({ x: X(c % NX), z: Z((c / NX) | 0) });
  const o = [];
  let i = 0,
    cur = { x: a.x, z: a.z };
  while (i < P.length) {
    let j = P.length - 1;
    while (j > i && !clear(cur, P[j])) j--;
    o.push((cur = P[j]));
    i = j + 1;
  }
  return o;
}
