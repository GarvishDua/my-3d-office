import * as THREE from "three";
import { bake } from "./mats.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
/* The moving parts of the lift: two doors, the floor display, the light that passes while it moves. */
export function makeLift(tex) {
  const g = new THREE.Group(),
    lit = {
      uUp: { value: new THREE.Color(0.75, 0.64, 0.5) },
      uDown: { value: new THREE.Color(0.34, 0.26, 0.19) },
      uKey: { value: new THREE.Color(0.2, 0.16, 0.11) },
      uKeyDir: { value: new THREE.Vector3(0, 0.55, -0.83) },
    },
    steel = (() => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 512;
      const x = c.getContext("2d"),
        a = x.createLinearGradient(0, 0, 0, 512);
      a.addColorStop(0, "#d9dcdf");
      a.addColorStop(0.42, "#b9bdc2");
      a.addColorStop(0.75, "#8f949b");
      a.addColorStop(1, "#6c7078");
      x.fillStyle = a;
      x.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 2600; i++) {
        x.fillStyle = `rgba(${i % 2 ? "255,255,255" : "20,22,28"},${0.02 + Math.random() * 0.045})`;
        x.fillRect(Math.random() * 256, Math.random() * 512, 0.6, 30 + Math.random() * 190);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    })(),
    m = bake(new THREE.MeshStandardMaterial({ map: steel, metalness: 0.7, roughness: 0.32 }), "dyn", { U: lit, wear: [0.1, 0.3, 0.05], spec: 1.6 });
  const D = [-1, 1].map((s) => {
      const d = new THREE.Mesh(new RoundedBoxGeometry(1.062, 2.352, 0.045, 3, 0.012), m);
      g.add(d);
      return d;
    }),
    dark = new THREE.MeshBasicMaterial({ color: "#07080a" });
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 64;
  const x = c.getContext("2d"),
    t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.17), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  g.add(disp);
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.03, 1.5),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { a: { value: 0 } },
      vertexShader: "varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:
        "varying vec2 u; uniform float a; void main(){ gl_FragColor = vec4(vec3(1.5,1.25,.9)*a*pow(1.-abs(u.x),1.5)*pow(1.-abs(u.y),1.2), 1.); }",
    }),
  );
  g.add(beam);
  let z = 0,
    txt = "";
  void dark;
  return {
    group: g,
    at(z1) {
      z = z1;
      D.forEach((d) => d.position.set(0, 1.176, z1 + 0.07));
      disp.position.set(0, 2.53, z1 + 0.164);
      beam.position.set(0, 1.2, z1 + 0.105);
      this.open(this.k || 0);
    },
    k: 0,
    open(k) {
      this.k = k;
      D.forEach((d, i) => {
        d.position.x = (i ? 1 : -1) * (0.531 + k * 1.03);
        d.visible = true;
      });
    },
    show(s) {
      if (s === txt) return;
      txt = s;
      x.fillStyle = "#08090b";
      x.fillRect(0, 0, 192, 64);
      x.fillStyle = "#ffb347";
      x.font = "600 50px Kanit, sans-serif";
      x.textAlign = "center";
      x.fillText(s, 96, 50);
      t.needsUpdate = true;
    },
    pass(p) {
      beam.material.uniforms.a.value = p === null ? 0 : 0.9;
      if (p !== null) beam.position.y = 2.9 - p * 3.4;
    },
  };
}
