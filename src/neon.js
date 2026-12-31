/* The glowing names on the wall. Real 3D letters, or a flat glowing sign for scripts the 3D font does not have. */
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { NEON } from "./content.js";
import { F, fit } from "./draw.js";
let font;
const load = () => (font ??= new FontLoader().loadAsync("./assets/fonts/neon.json"));
const glow = () => {
  const c = new THREE.Color(NEON),
    m = Math.max(c.r, c.g, c.b, 0.05);
  return c.multiplyScalar(2.9 / m).lerp(new THREE.Color(2.9, 2.9, 2.9), 0.16);
};
export async function neon(t, size, depth, x, y, z, maxW, seg = 5) {
  const f = await load(),
    m = new THREE.MeshBasicMaterial({ color: glow() }),
    side = new THREE.MeshBasicMaterial({ color: glow().multiplyScalar(0.09) });
  let o;
  if ([...t].every((c) => c === " " || f.data.glyphs[c])) {
    const g = new TextGeometry(t, { font: f, size, depth, curveSegments: seg, bevelEnabled: false });
    g.computeBoundingBox();
    const b = g.boundingBox,
      w = b.max.x - b.min.x || 1,
      k = Math.min(1, maxW / w);
    g.translate(-(b.min.x + b.max.x) / 2, 0, 0);
    g.scale(k, k, k);
    o = new THREE.Mesh(g, [m, side]);
    o.position.set(x, y + size * (1 - k) * 0.35, z);
  } else {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.textAlign = "center";
    const s = fit(g, t, 2000, 600, 170);
    g.font = F(600, s);
    g.fillText(t, 1024, 128 + s * 0.35);
    const q = new THREE.CanvasTexture(c);
    q.colorSpace = THREE.SRGBColorSpace;
    m.map = q;
    m.transparent = true;
    const h = size * 2.05,
      w = h * 8,
      k = Math.min(1, maxW / w);
    o = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), m);
    o.position.set(x, y + size * 0.36, z + depth);
  }
  return o;
}
