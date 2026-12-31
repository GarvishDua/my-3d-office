import * as THREE from "three";
import { U } from "./mats.js";
/* What the air does with light: soft beams under every lamp and a glow around every bulb. One draw call each. */
export function makeGlow(W, names = []) {
  const g = new THREE.Group(),
    pos = [],
    nor = [],
    at = [],
    ix = [],
    q = new THREE.Quaternion(),
    up = new THREE.Vector3(0, -1, 0),
    v = new THREE.Vector3(),
    n = 22;
  for (const [x, y, z, dx, dy, dz, L, r0, r1, k] of W.beams) {
    q.setFromUnitVectors(up, v.set(dx, dy, dz).normalize());
    const b = pos.length / 3,
      sl = (r1 - r0) / L;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a);
      for (const [r, h] of [
        [r0, 0],
        [r1, -L],
      ]) {
        v.set(c * r, h, s * r).applyQuaternion(q);
        pos.push(x + v.x, y + v.y, z + v.z);
        v.set(c, sl, s).normalize().applyQuaternion(q);
        nor.push(v.x, v.y, v.z);
        at.push(h ? 1 : 0, k);
      }
      if (i) {
        const o = b + i * 2;
        ix.push(o - 2, o - 1, o, o, o - 1, o + 1);
      }
    }
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  bg.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  bg.setAttribute("t", new THREE.Float32BufferAttribute(at, 2));
  bg.setIndex(ix);
  const beam = new THREE.Mesh(
    bg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uMix: U.uMix, uWear: U.uWear },
      vertexShader:
        "attribute vec2 t; varying vec2 u; varying vec3 n, e, w; void main(){ u = t; w = position; n = normalize(mat3(viewMatrix) * normal); vec4 p = viewMatrix * vec4(position, 1.); e = -p.xyz; gl_Position = projectionMatrix * p; }",
      fragmentShader:
        "varying vec2 u; varying vec3 n, e, w; uniform float uMix; uniform sampler2D uWear; void main(){ float f = abs(dot(normalize(n), normalize(e))); float a = pow(f, 2.4) * pow(1. - u.x, 1.6) * smoothstep(0., .05, u.x) * u.y; float d = texture2D(uWear, w.xy * .23 + w.zz * .11).r; a *= .75 + .5 * d; a *= smoothstep(.25, 1.6, length(e)); gl_FragColor = vec4(vec3(1., .78, .5) * a * mix(.2, .34, uMix), 1.); }",
    }),
  );
  beam.renderOrder = 6;
  beam.frustumCulled = false;
  g.add(beam);
  const P = W.glows,
    gp = new THREE.BufferGeometry();
  gp.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      P.flatMap((a) => a.slice(0, 3)),
      3,
    ),
  );
  gp.setAttribute(
    "k",
    new THREE.Float32BufferAttribute(
      P.flatMap((a) => a.slice(3)),
      2,
    ),
  );
  const pts = new THREE.Points(
    gp,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uMix: U.uMix, H: { value: 800 } },
      vertexShader:
        "attribute vec2 k; uniform float H; varying float a; void main(){ vec4 p = viewMatrix * vec4(position, 1.); float d = -p.z; p.xyz *= 1. - min(.3, d * .5) / max(d, .01); a = k.y * smoothstep(.4, 1.4, d); gl_Position = projectionMatrix * p; gl_PointSize = min(620., k.x * H * projectionMatrix[1][1] * .5 / max(d, .1)); }",
      fragmentShader:
        "varying float a; uniform float uMix; void main(){ float d = length(gl_PointCoord - .5) * 2.; float g = pow(max(0., 1. - d), 2.6); gl_FragColor = vec4(vec3(1., .74, .42) * g * a * mix(.42, .55, uMix), 1.); }",
    }),
  );
  pts.renderOrder = 8;
  pts.frustumCulled = false;
  g.add(pts);
  /* halo behind the neon names */
  for (const [x, y, z, w, h] of names) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uMix: U.uMix },
        vertexShader: "varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader:
          "varying vec2 u; uniform float uMix; void main(){ vec2 q = vec2(max(abs(u.x) - .62, 0.) / .38, u.y); float a = pow(max(0., 1. - length(q)), 2.); gl_FragColor = vec4(vec3(1., .66, .33) * a * mix(.16, .24, uMix), 1.); }",
      }),
    );
    m.position.set(x, y, z);
    m.renderOrder = 5;
    g.add(m);
  }
  return { group: g, size: (h) => (pts.material.uniforms.H.value = h) };
}
