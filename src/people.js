import * as THREE from "three";
import { bake } from "./mats.js";
import { Part, sph, tor, capg, C } from "./character.js";
/* Clients: grown-up toy people, seated, same family as the person who walks around. They look at you, blink, talk with their hands. */
export function makePerson(o) {
  const lit = {
      uUp: { value: new THREE.Color(0.5, 0.45, 0.4) },
      uDown: { value: new THREE.Color(0.25, 0.2, 0.16) },
      uKey: { value: new THREE.Color(0, 0, 0) },
    },
    mat = bake(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), "dyn", { spec: 0.8, U: lit });
  const root = new THREE.Group(),
    body = new THREE.Group();
  root.add(body);
  const bone = (p, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  };
  const { skin, hair, top, pants, shoe = "#2a2522", inner = "#f7f2e8", trim } = o;
  const hip = 0.55;
  const t = Part();
  t.add(capg(0.185, 0.27), top, 0, hip + 0.29, -0.02, [-0.06, 0, 0], [1.08, 1, 0.82]);
  t.add(new THREE.CylinderGeometry(0.075, 0.085, 0.1, 18), skin, 0, hip + 0.565, 0.0);
  t.add(tor(0.095, 0.03, 10, 24), o.style === "blazer" ? inner : top, 0, hip + 0.53, 0.005, [Math.PI / 2 + 0.12, 0, 0], [1.1, 0.95, 1]);
  if (o.style === "blazer") {
    t.add(sph(0.15), inner, 0, hip + 0.4, 0.05, [0, 0, 0], [0.52, 1.05, 0.85]);
    for (const s of [-1, 1]) {
      t.add(new THREE.BoxGeometry(0.055, 0.26, 0.014), trim || top, s * 0.072, hip + 0.4, 0.166, [-0.1, s * 0.35, s * 0.3]);
    }
    t.add(sph(0.011, 10, 8), "#d8b36a", 0, hip + 0.24, 0.158);
  } else {
    t.add(new THREE.CylinderGeometry(0.2, 0.196, 0.05, 26), trim || top, 0, hip + 0.06, -0.01, [0, 0, 0], [1.06, 1, 0.86]);
    if (o.badge) t.add(new THREE.CylinderGeometry(0.034, 0.034, 0.01, 24), o.badge, 0.085, hip + 0.4, 0.147, [Math.PI / 2 - 0.12, 0, 0.3]);
  }
  for (const s of [-1, 1]) {
    t.add(capg(0.088, 0.27), pants, s * 0.105, hip + 0.02, 0.17, [Math.PI / 2 - 0.06, 0, s * 0.06]);
    t.add(sph(0.088), pants, s * 0.115, hip + 0.01, 0.35);
    t.add(capg(0.072, 0.31), pants, s * 0.118, hip - 0.22, 0.375, [-0.08, 0, 0]);
    t.add(new THREE.CylinderGeometry(0.079, 0.082, 0.05, 18), pants, s * 0.118, 0.145, 0.395);
    t.add(capg(0.05, 0.06), "#efe6d8", s * 0.118, 0.1, 0.395);
    t.add(sph(0.088), shoe, s * 0.12, 0.052, 0.45, [0, s * 0.12, 0], [0.88, 0.6, 1.55]);
    t.add(sph(0.09), "#e9e2d6", s * 0.12, 0.024, 0.45, [0, s * 0.12, 0], [0.92, 0.27, 1.56]);
  }
  body.add(t.done(mat));
  const arm = (s) => {
      const b = bone(body, s * 0.2, hip + 0.45, -0.01),
        p = Part();
      p.add(sph(0.075), top);
      p.add(capg(0.062, 0.2), top, s * 0.012, -0.13, 0, [0, 0, s * 0.08]);
      b.add(p.done(mat));
      const e = bone(b, s * 0.024, -0.27, 0),
        q = Part();
      q.add(sph(0.06), top);
      q.add(capg(0.053, 0.16), top, 0, -0.11, 0);
      q.add(tor(0.044, 0.015, 8, 18), trim || top, 0, -0.205, 0, [Math.PI / 2, 0, 0]);
      q.add(sph(0.05), skin, 0, -0.255, 0.002, [0, 0, 0], [0.8, 1.12, 0.95]);
      q.add(capg(0.015, 0.03), skin, -s * 0.035, -0.24, 0.022, [0.5, 0, -s * 0.5]);
      e.add(q.done(mat));
      return { b, e, s };
    },
    L = arm(-1),
    Rr = arm(1);
  const head = bone(body, 0, hip + 0.6, 0.012),
    hs = new THREE.Group();
  hs.scale.setScalar(0.232);
  head.add(hs);
  const h = Part(),
    y0 = 0.86;
  h.add(sph(0.93, 32, 24), skin, 0, y0, 0, [0, 0, 0], [0.96, 0.98, 0.88]);
  h.add(sph(0.62), skin, 0, y0 - 0.38, 0.12, [0, 0, 0], [1.04, 0.74, 0.95]);
  h.add(sph(0.085), o.nose || skin, 0, y0 - 0.12, 0.88, [0, 0, 0], [1, 0.9, 1]);
  for (const s of [-1, 1]) {
    h.add(sph(0.21), skin, s * 0.91, y0 - 0.08, -0.02, [0, 0, 0], [0.55, 1, 0.8]);
    h.add(sph(0.14), o.blush || C.blush, s * 0.5, y0 - 0.3, 0.7, [0, s * 0.6, 0], [1, 0.5, 0.25]);
    h.add(capg(0.034, 0.2), hair, s * 0.36, y0 + 0.33, 0.83, [0, -s * 0.25, Math.PI / 2 - s * 0.1]);
    if (o.glasses) {
      h.add(tor(0.26, 0.034, 10, 32), o.glasses, s * 0.35, y0 + 0.04, 0.84, [0, s * 0.26, 0]);
      h.add(capg(0.024, 0.66), o.glasses, s * 0.82, y0 + 0.06, 0.42, [Math.PI / 2, 0, -s * 0.33]);
    }
    if (o.earring) h.add(sph(0.05, 12, 8), "#e7b34a", s * 0.93, y0 - 0.32, 0.02);
  }
  if (o.glasses) h.add(tor(0.09, 0.028, 8, 14, Math.PI), o.glasses, 0, y0 + 0.05, 0.92);
  /* hair */
  const cap = (k = 0.99, y = 0.06, z = -0.12, sc = [1, 1, 0.94]) =>
    h.add(sph(k, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.58), hair, 0, y0 + y, z, [-0.5, 0, 0], sc);
  if (o.cut === "side") {
    cap();
    for (const [x, y, z, rx, rz, k] of [
      [-0.42, 0.72, 0.5, 1.2, 0.75, 1.1],
      [-0.08, 0.8, 0.56, 1.25, 0.35, 1.15],
      [0.28, 0.78, 0.52, 1.25, -0.15, 1.05],
      [0.55, 0.66, 0.44, 1.1, -0.5, 0.9],
    ])
      h.add(sph(0.3), hair, x, y0 + y, z, [rx - 1.2, 0, rz], [1.25 * k, 0.62, 0.85]);
  } else if (o.cut === "bun") {
    cap(1.0, 0.06, -0.12);
    h.add(sph(0.36), hair, 0, y0 + 1.0, -0.42);
    h.add(tor(0.23, 0.05, 8, 24), "#e8542e", 0, y0 + 0.83, -0.36, [1.1, 0, 0]);
    for (const s of [-1, 1]) h.add(sph(0.42), hair, s * 0.4, y0 + 0.6, 0.46, [0.5, s * 0.5, -s * 0.5], [1.1, 0.42, 0.62]);
  } else if (o.cut === "bob") {
    cap(1.02, 0.05, -0.1);
    for (const s of [-1, 1]) {
      h.add(capg(0.24, 0.62), hair, s * 0.84, y0 - 0.2, -0.06, [0.08, 0, s * 0.06], [0.75, 1, 1.35]);
      h.add(sph(0.42), hair, s * 0.36, y0 + 0.62, 0.5, [0.5, s * 0.4, -s * 0.42], [1.2, 0.45, 0.6]);
    }
    h.add(sph(0.9), hair, 0, y0 - 0.1, -0.35, [0, 0, 0], [0.98, 0.95, 0.72]);
  } else {
    cap(0.985, 0.05, -0.1);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = 0.86 * Math.sqrt((i + 0.5) / 26);
      h.add(sph(0.2, 12, 9), hair, Math.cos(a) * r * 0.95, y0 + 0.2 + Math.sqrt(Math.max(0, 1 - r * r)) * 0.82, Math.sin(a) * r * 0.8 - 0.04);
    }
  }
  if (o.beard) {
    h.add(sph(0.66, 26, 16), hair, 0, y0 - 0.43, 0.13, [0.18, 0, 0], [1.06, 0.7, 0.96]);
    h.add(sph(0.3), skin, 0, y0 - 0.2, 0.62, [0, 0, 0], [1.35, 0.42, 0.7]);
  }
  hs.add(h.done(mat));
  const ep = Part();
  for (const s of [-1, 1]) {
    ep.add(sph(0.085, 16, 12), "#17130f", s * 0.34, 0, 0.845, [0, s * 0.3, 0], [0.85, 1.2, 0.5]);
    ep.add(sph(0.026, 8, 6), "#ffffff", s * 0.34 + 0.03, 0.045, 0.892);
  }
  const eyes = ep.done(mat);
  eyes.position.y = y0 + 0.04;
  hs.add(eyes);
  const mp = Part();
  mp.add(sph(0.17, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), "#5b1f1c", 0, 0, 0.8, [0.1, 0, 0], [1, 0.8, 0.45]);
  mp.add(sph(0.09, 12, 8), "#e2635c", 0, -0.075, 0.82, [0, 0, 0], [1.05, 0.5, 0.45]);
  const mouth = mp.done(mat);
  mouth.position.y = y0 - 0.33;
  hs.add(mouth);
  const lerp = THREE.MathUtils.lerp,
    sd = o.seed || 0;
  let talk = 0,
    yaw = 0,
    pit = 0;
  const wp = new THREE.Vector3();
  return {
    root,
    head,
    lit,
    meshes: mat,
    talking: false,
    top: (v) => {
      head.getWorldPosition(v);
      v.y += 0.5;
      return v;
    },
    update(dt, t, look) {
      talk = lerp(talk, this.talking ? 1 : 0, 1 - Math.exp(-6 * dt));
      t += sd * 7.3;
      let ty = 0.12 * Math.sin(t * 0.37),
        tp = 0.03 * Math.sin(t * 0.5);
      if (look) {
        head.getWorldPosition(wp);
        const a = Math.atan2(look.x - wp.x, look.z - wp.z) - root.rotation.y;
        ty = THREE.MathUtils.clamp(((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -1.05, 1.05);
        tp = THREE.MathUtils.clamp(-(look.y - wp.y - 0.2) * 0.22, -0.25, 0.25);
      }
      yaw = lerp(yaw, ty, 1 - Math.exp(-4 * dt));
      pit = lerp(pit, tp, 1 - Math.exp(-4 * dt));
      head.rotation.set(pit + talk * 0.035 * Math.sin(t * 5.1), yaw, 0.02 * Math.sin(t * 0.9) + talk * 0.03 * Math.sin(t * 2.7));
      body.position.y = 0.004 * Math.sin(t * 1.6);
      body.rotation.x = talk * 0.045;
      const b = t % 4.1 < 0.12 || t % 6.7 < 0.1 ? 0.12 : 1;
      eyes.scale.y = b;
      const m = talk > 0.3 ? 0.3 + 0.75 * Math.abs(Math.sin(t * 9.3) * Math.sin(t * 5.7 + 1)) : 0.42;
      mouth.scale.y = lerp(mouth.scale.y, m, 0.4);
      const G = (A, on, w) => {
        A.b.rotation.x = -0.42 - on * (0.32 + 0.12 * Math.sin(t * 2.6 + w));
        A.b.rotation.z = A.s * (0.16 + on * 0.12);
        A.e.rotation.x = -0.98 - on * (0.52 + 0.3 * Math.sin(t * 3.4 + w));
        A.e.rotation.z = -A.s * (0.34 - on * 0.42);
      };
      G(L, talk * (o.hand === "L" ? 1 : 0.28), 1);
      G(Rr, talk * (o.hand === "L" ? 0.28 : 1), 0);
    },
  };
}
/* two people for every corner, dressed in the colour of the client */
const LOOKS = [
  [
    { skin: "#c98d62", hair: "#1d1513", pants: "#2a2d38", shoe: "#f1ece3", cut: "curly", beard: true, seed: 1, hand: "R", blush: "#c9775a" },
    {
      skin: "#efbf98",
      hair: "#3b2219",
      top: "#f2ede4",
      trim: "#dcd4c6",
      pants: "#3d5a80",
      shoe: "#d9462e",
      cut: "bun",
      glasses: "#2a2320",
      earring: true,
      seed: 2,
      hand: "L",
      blush: "#ee8a7c",
    },
  ],
  [
    {
      skin: "#a86f4b",
      hair: "#17110f",
      top: "#2f3a4a",
      trim: "#26303d",
      inner: "#f7f2e8",
      pants: "#c9b89c",
      shoe: "#5a3a26",
      cut: "bob",
      style: "blazer",
      earring: true,
      seed: 3,
      hand: "R",
      blush: "#b9634a",
    },
    { skin: "#f0c6a4", hair: "#6b4128", pants: "#23262e", shoe: "#f1ece3", cut: "side", glasses: "#1c1f26", seed: 4, hand: "L", blush: "#ee8a7c" },
  ],
];
export const cast = (i, color) => {
  const c = new THREE.Color(color || ["#5b3fd1", "#e2601f"][i]),
    top = "#" + c.getHexString(),
    trim = "#" + c.clone().multiplyScalar(0.7).getHexString();
  return LOOKS[i].map((o) => (o.top ? { ...o, badge: top } : { ...o, top, trim, badge: "#fff3e0" }));
};
