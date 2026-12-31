import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bake } from "./mats.js";
import { AVATAR } from "./content.js";
/* The toy person who walks around: colours, hair, cap and glasses come from "avatar" in my-office.js. One mesh per moving part, colours stored per point. */
export const C = {
  red: "#d01c16",
  red2: "#9c1111",
  skin: "#f3bd95",
  blush: "#ee8a7c",
  hair: "#2b1d17",
  ink: "#14161c",
  white: "#f7f2e8",
  jean: "#26334d",
  shoe: "#f4efe6",
  sole: "#d9462e",
  mouth: "#d9534f",
  gold: "#e7a83e",
};
{
  const A = AVATAR,
    mix = (a, b, k) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
  C.skin = A.skin || C.skin;
  C.blush = mix(C.skin, "#e0564a", 0.45);
  C.hair = A.hair || C.hair;
  C.red = A.top || "#2f6fb0";
  C.red2 = mix(C.red, "#000000", 0.35);
  C.cap = A.capColor || C.red;
  C.cap2 = mix(C.cap, "#000000", 0.35);
  C.jean = A.trousers || C.jean;
  C.shoe = A.shoes || C.shoe;
}
export const Part = () => {
  const L = [];
  const add = (g, c, x = 0, y = 0, z = 0, r = [0, 0, 0], s = 1) => {
    g = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
        Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s),
      ),
    );
    const k = new THREE.Color(C[c] || c),
      n = g.attributes.position.count,
      a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) k.toArray(a, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    L.push(g);
  };
  return { add, done: (m) => new THREE.Mesh(mergeGeometries(L), m) };
};
export const sph = (r, a = 22, b = 16, ...q) => new THREE.SphereGeometry(r, a, b, ...q),
  tor = (r, t, a = 8, b = 26, c) => new THREE.TorusGeometry(r, t, a, b, c),
  capg = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 14);
export function makeBoy() {
  const mat = bake(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), "dyn", { spec: 0.8 }),
    root = new THREE.Group(),
    body = new THREE.Group();
  root.add(body);
  const bone = (p, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  };
  /* torso */
  const t = Part();
  t.add(capg(0.165, 0.2), "red", 0, 0.62, 0, [0, 0, 0], [1.05, 1, 0.86]);
  t.add(new THREE.CylinderGeometry(0.17, 0.165, 0.06, 22), "red2", 0, 0.47, 0, [0, 0, 0], [1.05, 1, 0.88]);
  t.add(tor(0.12, 0.052, 10, 24), "red", 0, 0.835, 0.0, [Math.PI / 2 + 0.2, 0, 0], [1.12, 1, 1]);
  t.add(sph(0.13), "red2", 0, 0.8, -0.11, [0.3, 0, 0], [1.05, 0.72, 0.62]);
  for (const s of [-1, 1]) t.add(capg(0.006, 0.09), "white", s * 0.045, 0.74, 0.15, [0.12, 0, s * 0.06]);
  t.add(new THREE.BoxGeometry(0.19, 0.09, 0.02), "red2", 0, 0.57, 0.135, [-0.05, 0, 0]);
  body.add(t.done(mat));
  const arm = (s) => {
      const b = bone(body, s * 0.185, 0.765, 0),
        p = Part();
      p.add(sph(0.068), "red");
      p.add(capg(0.058, 0.2), "red", s * 0.02, -0.13, 0, [0, 0, s * 0.12]);
      p.add(tor(0.05, 0.018, 8, 18), "red2", s * 0.036, -0.255, 0, [Math.PI / 2, 0, 0]);
      p.add(sph(0.052), "skin", s * 0.04, -0.3, 0.005, [0, 0, 0], [0.85, 1.05, 1]);
      b.add(p.done(mat));
      return b;
    },
    leg = (s) => {
      const b = bone(body, s * 0.085, 0.46, 0),
        p = Part();
      p.add(capg(0.072, 0.26), "jean", 0, -0.17, 0);
      p.add(new THREE.CylinderGeometry(0.078, 0.08, 0.05, 16), "jean", 0, -0.345, 0);
      p.add(sph(0.08), "shoe", 0, -0.405, 0.04, [0, 0, 0], [0.92, 0.62, 1.5]);
      p.add(sph(0.083), "sole", 0, -0.432, 0.04, [0, 0, 0], [0.95, 0.3, 1.52]);
      b.add(p.done(mat));
      return b;
    };
  const aL = arm(-1),
    aR = arm(1),
    lL = leg(-1),
    lR = leg(1);
  /* head, same proportions as the logo */
  const head = bone(body, 0, 0.87, 0.01),
    h = Part(),
    y0 = 0.93;
  h.add(new THREE.CylinderGeometry(0.24, 0.28, 0.4, 14), "skin", 0, 0.05, 0);
  h.add(sph(0.93, 32, 24), "skin", 0, y0, 0, [0, 0, 0], [1, 0.92, 0.88]);
  h.add(sph(0.62), "skin", 0, y0 - 0.36, 0.14, [0, 0, 0], [1.08, 0.72, 0.95]);
  for (const s of [-1, 1]) {
    h.add(sph(0.24), "skin", s * 0.95, y0 - 0.12, -0.02, [0, 0, 0], [0.6, 1, 0.8]);
    h.add(sph(0.14), "blush", s * 0.52, y0 - 0.32, 0.68, [0, s * 0.6, 0], [1, 0.55, 0.3]);
    if (AVATAR.glasses) h.add(tor(0.335, 0.042, 10, 34), "ink", s * 0.44, y0 + 0.03, 0.8, [0, s * 0.3, 0]);
    h.add(tor(0.17, 0.04, 8, 18, Math.PI * 0.86), "ink", s * 0.44, y0 - 0.04, 0.79, [0, s * 0.3, 0.2]);
    h.add(capg(0.032, 0.2), "hair", s * 0.45, y0 + 0.31, 0.83, [0, 0, Math.PI / 2 - s * 0.12]);
    if (AVATAR.glasses) h.add(capg(0.028, 0.62), "ink", s * 0.87, y0 + 0.04, 0.38, [Math.PI / 2, 0, -s * 0.33]);
  }
  if (AVATAR.glasses) h.add(tor(0.1, 0.034, 8, 14, Math.PI), "ink", 0, y0 + 0.03, 0.9);
  h.add(sph(0.25, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), "ink", 0, y0 - 0.33, 0.72, [0.16, 0, 0], [1.05, 1.0, 0.42]);
  h.add(sph(0.14), "mouth", 0, y0 - 0.49, 0.77, [0, 0, 0], [1.05, 0.5, 0.3]);
  h.add(new THREE.BoxGeometry(0.36, 0.05, 0.05), "white", 0, y0 - 0.335, 0.815);
  h.add(sph(0.97, 28, 20), "hair", 0, y0 + 0.08, -0.13, [0, 0, 0], [1.0, 0.94, 0.92]);
  for (const [x, y, z, rx, ry, rz, s] of [
    [-0.35, 0.34, 0.76, 0.35, 0, 1.95, 0.9],
    [-0.05, 0.35, 0.84, 0.3, 0, -1.8, 1],
    [0.25, 0.33, 0.82, 0.3, 0.1, -1.75, 1],
    [0.55, 0.3, 0.68, 0.3, 0.4, -1.95, 1],
    [-0.86, 0.02, 0.36, 0.1, -0.8, 3, 1.05],
    [0.88, 0.04, 0.3, 0, 0.9, -2.95, 1],
  ])
    h.add(new THREE.ConeGeometry(0.2, 0.62, 12), "hair", x, y0 + y, z, [rx, ry, rz], [s, s, s * 0.55]);
  const H = new THREE.Group(),
    hp = Part();
  hp.add(sph(1.03, 34, 14, 0, Math.PI * 2, 0, Math.PI / 2), "cap", 0, 0, 0, [0, 0, 0], [1, 0.82, 1]);
  for (let i = 0; i < 3; i++) hp.add(tor(1.032, 0.014, 6, 40, Math.PI), "cap2", 0, 0, 0, [0, (i * Math.PI) / 3, 0], [1, 0.82, 1]);
  hp.add(sph(0.09), "cap2", 0, 0.86, 0, [0, 0, 0], [1, 0.5, 1]);
  hp.add(tor(1, 0.045, 8, 44), "cap2", 0, 0, 0, [Math.PI / 2, 0, 0]);
  {
    const s = new THREE.Shape();
    s.moveTo(-0.86, 0.34);
    s.bezierCurveTo(-0.9, 1.2, -0.45, 1.62, 0, 1.62);
    s.bezierCurveTo(0.45, 1.62, 0.9, 1.2, 0.86, 0.34);
    s.quadraticCurveTo(0, 0.95, -0.86, 0.34);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 2,
      curveSegments: 18,
    });
    g.rotateX(Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.32 * p.getX(i) ** 2 + 0.02);
    g.computeVertexNormals();
    hp.add(g, "cap", 0, 0.06, 0, [-0.2, 0, 0]);
  }
  if (AVATAR.cap === false) {
    h.add(sph(0.99, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), "hair", 0, y0 + 0.07, -0.1, [-0.48, 0, 0], [1.02, 0.98, 0.96]);
    for (const [x, y, z, rz, k] of [
      [-0.42, 0.74, 0.48, 0.75, 1.1],
      [-0.08, 0.82, 0.54, 0.35, 1.15],
      [0.28, 0.8, 0.5, -0.15, 1.05],
      [0.55, 0.68, 0.42, -0.5, 0.9],
    ])
      h.add(sph(0.3), "hair", x, y0 + y, z, [0, 0, rz], [1.25 * k, 0.62, 0.85]);
  }
  if (AVATAR.hairStyle === "long") {
    for (const s of [-1, 1]) h.add(capg(0.24, 0.75), "hair", s * 0.86, y0 - 0.32, -0.08, [0.08, 0, s * 0.08], [0.72, 1, 1.3]);
    h.add(sph(0.95), "hair", 0, y0 - 0.3, -0.36, [0, 0, 0], [0.98, 1, 0.68]);
  }
  if (AVATAR.hairStyle === "bun") {
    const up = AVATAR.cap === false;
    h.add(sph(0.36), "hair", 0, y0 + (up ? 1.02 : 0.05), up ? -0.4 : -1.18);
    h.add(tor(0.22, 0.05, 8, 24), "cap", 0, y0 + (up ? 0.84 : 0.05), up ? -0.35 : -0.96, [up ? 1.1 : 0, 0, 0]);
  }
  H.add(hp.done(mat));
  H.visible = AVATAR.cap !== false;
  H.position.set(0, y0 + 0.42, -0.05);
  H.rotation.set(-0.06, 0.35, 0.06, "ZYX");
  const hs = new THREE.Group();
  hs.scale.setScalar(0.265);
  hs.add(h.done(mat), H);
  head.add(hs);
  let ph = 0,
    wv = 0;
  const lerp = THREE.MathUtils.lerp;
  return {
    root,
    mat,
    head,
    wave: () => (wv = 1.7),
    update(dt, sp, t) {
      const w = Math.min(1, sp / 1.2),
        run = Math.min(1, Math.max(0, (sp - 3.4) / 2));
      ph += dt * (4.5 + sp * 2.1) * w;
      const s = Math.sin(ph),
        A = 0.62 * w + 0.3 * run;
      lL.rotation.x = -s * A;
      lR.rotation.x = s * A;
      aL.rotation.x = s * A * 0.95 + 0.04;
      aR.rotation.x = -s * A * 0.95 + 0.04;
      aL.rotation.z = -0.1 - 0.03 * Math.sin(t * 1.7);
      aR.rotation.z = 0.1 + 0.03 * Math.sin(t * 1.7);
      wv = Math.max(0, wv - dt);
      if (wv > 0) {
        const k = Math.min(1, wv * 4, (1.7 - wv) * 5);
        aR.rotation.z = lerp(aR.rotation.z, 2.65 + 0.3 * Math.sin(t * 13), k);
        aR.rotation.x *= 1 - k;
      }
      body.position.y = Math.abs(Math.cos(ph)) * 0.035 * w + 0.006 * Math.sin(t * 2.1);
      body.rotation.x = 0.05 * w + 0.12 * run;
      body.rotation.y = s * 0.07 * w;
      head.rotation.y = lerp(head.rotation.y, w ? -s * 0.05 : 0.25 * Math.sin(t * 0.6), 0.1);
      head.rotation.z = 0.025 * Math.sin(t * 1.3);
      return w && Math.floor(ph / Math.PI) !== Math.floor((ph - dt * (4.5 + sp * 2.1) * w) / Math.PI);
    },
  };
}
/* The little robot: floats next to the visitor and gives tips */
export function makeBro() {
  const m = bake(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 }), "dyn"),
    p = Part();
  p.add(sph(0.11, 28, 20), "white", 0, 0, 0, [0, 0, 0], [1.08, 0.92, 1]);
  p.add(sph(0.1, 26, 16), "ink", 0, 0.002, 0.025, [0, 0, 0], [0.98, 0.7, 0.92]);
  for (const s of [-1, 1]) {
    p.add(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 18), "gold", s * 0.12, 0, 0, [0, 0, Math.PI / 2]);
    p.add(sph(0.03), "white", s * 0.09, -0.115, 0.01, [0, 0, 0], [0.8, 1.3, 0.8]);
  }
  p.add(new THREE.CylinderGeometry(0.004, 0.004, 0.07, 6), "ink", 0, 0.13, 0);
  p.add(sph(0.014, 10, 8), "sole", 0, 0.17, 0);
  p.add(sph(0.06), "white", 0, -0.13, 0, [0, 0, 0], [1, 0.9, 0.85]);
  const g = new THREE.Group(),
    b = p.done(m);
  g.add(b);
  const e = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.4, 2.8) }),
    E = [-1, 1].map((s) => {
      const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.02, 4, 10), e);
      o.position.set(s * 0.036, 0.008, 0.116);
      g.add(o);
      return o;
    });
  return {
    root: g,
    blink: (t) => {
      const k = t % 3.7 < 0.13 ? 0.15 : 1;
      E.forEach((o) => (o.scale.y = k));
    },
  };
}
