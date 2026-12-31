import * as THREE from "three";
import { U } from "./mats.js";
/* The city behind the glass: sky by direction, two layers of skyline, light shafts and dust. */
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const TM = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
function skyline(seed, near) {
  const W = 2048,
    H = 512,
    c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d"),
    r = rnd(seed);
  g.clearRect(0, 0, W, H);
  const win = (x, y, w, h, s, p) => {
    for (let j = y + s; j < y + h - s; j += s * 1.9)
      for (let i = x + s * 0.8; i < x + w - s; i += s * 1.7)
        if (r() < p) {
          g.fillStyle = `rgb(255,${Math.round(90 + r() * 165)},0)`;
          g.fillRect(i, j, s * 0.9, s * 1.05);
        }
  };
  let x = -20;
  while (x < W) {
    const w = (near ? 60 : 34) + r() * (near ? 110 : 60),
      tall = r() < 0.16,
      h = (near ? 70 : 110) + r() * (near ? 90 : 90) + (tall ? 120 : 0),
      y = H - h;
    g.fillStyle = `rgb(0,0,${Math.round(40 + r() * 150)})`;
    g.fillRect(x, y, w, h);
    if (r() < 0.5) g.fillRect(x + w * 0.2, y - 10, w * 0.3, 12);
    if (r() < 0.35) g.fillRect(x + w * 0.65, y - 26, 2.5, 28);
    if (near && r() < 0.6) {
      g.fillRect(x + w * 0.55, y - 15, 20, 11);
    }
    win(x, y, w, h, near ? 7 : 4.4, near ? 0.3 : 0.36);
    x += w + (r() < 0.3 ? 14 * r() : -4);
  }
  if (!near) {
    g.fillStyle = "rgb(0,0,70)";
    const b = (X) => {
      /* India Gate */ const y = H - 250;
      g.fillRect(X, y, 110, 250);
      g.fillRect(X - 7, y + 34, 124, 9);
      g.fillRect(X - 7, y - 4, 124, 9);
      g.fillRect(X + 18, y - 18, 74, 15);
      g.fillRect(X + 34, y - 28, 42, 12);
      g.globalCompositeOperation = "destination-out";
      g.beginPath();
      g.moveTo(X + 32, H);
      g.lineTo(X + 32, y + 96);
      g.arc(X + 55, y + 96, 23, Math.PI, 0);
      g.lineTo(X + 78, H);
      g.fill();
      g.globalCompositeOperation = "source-over";
    };
    b(930);
    const q = 1240;
    for (let k = 0; k < 5; k++) {
      const w0 = 40 - k * 6,
        w1 = 36 - k * 6,
        y0 = H - 100 - k * 58;
      g.beginPath();
      g.moveTo(q - w0 / 2, y0);
      g.lineTo(q + w0 / 2, y0);
      g.lineTo(q + w1 / 2, y0 - 56);
      g.lineTo(q - w1 / 2, y0 - 56);
      g.fill();
      g.fillRect(q - w0 / 2 - 3, y0 - 59, w0 + 6, 5);
    }
    g.fillRect(q - 20, H - 100, 40, 100);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}
export function makeOutside(scene, sun) {
  const g = new THREE.Group();
  scene.add(g);
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 200),
    new THREE.ShaderMaterial({
      depthWrite: false,
      uniforms: { uMix: U.uMix, s: { value: sun.clone().normalize() } },
      vertexShader:
        "varying vec3 d; void main(){ vec4 w = modelMatrix * vec4(position,1.); d = w.xyz - vec3(0.,1.6,0.); gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `varying vec3 d; uniform float uMix; uniform vec3 s; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9,78.2))) * 43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec3 v = normalize(d); float e = max(v.y, 0.); vec3 c = mix(vec3(2.1,.92,.36), vec3(1.15,.66,.5), smoothstep(0.,.16,e)); c = mix(c, vec3(.36,.46,.68), smoothstep(.1,.55,e)); float k = max(dot(v, s), 0.); c += vec3(2.4,1.25,.45)*pow(k, 9.)*.55 + vec3(9.,6.2,3.2)*smoothstep(.9975,.9988,k);
    float cl = n(vec2(v.z*7./(e+.35), e*34.))*.6 + n(vec2(v.z*18./(e+.35), e*70.))*.4; cl = smoothstep(.52,.8,cl)*smoothstep(.03,.12,e); c = mix(c, vec3(2.3,1.15,.72), cl*.45);
    vec3 q = mix(vec3(.12,.075,.075), vec3(.012,.02,.052), smoothstep(0.,.34,e)); vec2 sp = vec2(v.z, v.y)*170.; float st = step(.9965, h(floor(sp))) * smoothstep(.12,.4,e); q += st * .55 * smoothstep(.5,.1,length(fract(sp)-.5)); vec3 md = normalize(vec3(-.86,.36,-.24)); float m = dot(v, md); q += vec3(1.5,1.42,1.2)*smoothstep(.99935,.99955,m) + vec3(.1,.11,.14)*pow(max(m,0.),90.);
    gl_FragColor = vec4(mix(c * .4, q, uMix), 1.); ${TM} }`,
    }),
  );
  sky.position.set(-150, 40, 0);
  sky.rotation.y = Math.PI / 2;
  sky.renderOrder = -10;
  g.add(sky);
  const layer = (tex, x, w, h, y, hz, nz) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uMix: U.uMix, t: { value: tex }, hz: { value: new THREE.Vector3(...hz) }, nz: { value: new THREE.Vector3(...nz) } },
        vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: `varying vec2 u; uniform sampler2D t; uniform float uMix; uniform vec3 hz, nz; void main(){ vec4 a = texture2D(t, u); if (a.a < .02) discard; float w = smoothstep(.5,.9,a.r); vec3 e = hz * (.62 + a.b*.55) * mix(1.35, .9, u.y) * (1.-.25*w); vec3 n = nz * (.6 + a.b) + w * vec3(1.5, 1.5*(a.g*.75+.12), .42*a.g) ; gl_FragColor = vec4(mix(e * .3, n, uMix), a.a); ${TM} }`,
      }),
    );
    m.position.set(x, y, 0);
    m.rotation.y = Math.PI / 2;
    m.renderOrder = -5;
    g.add(m);
  };
  layer(skyline(41, false), -95, 260, 60, 4, [1.25, 0.62, 0.36], [0.05, 0.04, 0.055]);
  layer(skyline(97, true), -48, 170, 32, -9.5, [0.5, 0.27, 0.2], [0.02, 0.018, 0.026]);
  /* shafts of evening sun, one per window bay */
  const d = sun.clone().normalize().multiplyScalar(-1),
    pos = [],
    uv = [],
    ix = [];
  const bays = 5,
    bw = 15 / bays;
  for (let i = 0; i < bays; i++)
    for (let k = 0; k < 3; k++) {
      const z = -7.5 + bw * (i + 0.5) + (k - 1) * bw * 0.27,
        L = 6.6,
        y0 = 0.7,
        y1 = 3.6,
        b = pos.length / 3;
      for (const [y, l] of [
        [y0, 0],
        [y1, 0],
        [y0, L],
        [y1, L],
      ]) {
        pos.push(-11.95 + d.x * l, y + d.y * l, z + d.z * l);
        uv.push(y === y0 ? 0 : 1, l / L);
      }
      ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  sg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  sg.setIndex(ix);
  const shafts = new THREE.Mesh(
    sg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uMix: U.uMix },
      vertexShader:
        "varying vec2 u; varying float y; void main(){ u = uv; y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader:
        "varying vec2 u; varying float y; uniform float uMix; void main(){ float a = smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x)*pow(1.-u.y,1.5)*smoothstep(0.,.35,y); gl_FragColor = vec4(vec3(1.,.66,.36)*a*.12*(1.-uMix), 1.); }",
    }),
  );
  shafts.renderOrder = 6;
  g.add(shafts);
  const N = 170,
    p = new Float32Array(N * 3),
    r = rnd(5);
  for (let i = 0; i < N; i++) {
    p[i * 3] = -11.6 + r() * 9;
    p[i * 3 + 1] = 0.3 + r() * 3.2;
    p[i * 3 + 2] = -7 + r() * 14;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const T = { value: 0 },
    dust = new THREE.Points(
      dg,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uMix: U.uMix, T },
        vertexShader:
          "uniform float T; varying float a; void main(){ vec3 p = (modelMatrix * vec4(position, 1.)).xyz; p.y += .25*sin(T*.21+p.x*3.); p.x += .3*sin(T*.13+p.z*2.); p.z += .2*sin(T*.17+p.y*2.); vec4 v = viewMatrix * vec4(p,1.); a = .35+.65*sin(T*.7+position.x*40.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(16./-v.z, 1., 5.); }",
        fragmentShader:
          "varying float a; uniform float uMix; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(vec3(1.,.75,.45)*smoothstep(.5,0.,d)*max(a,0.)*.5*(1.-uMix), 1.); }",
      }),
    );
  dust.renderOrder = 7;
  g.add(dust);
  return {
    group: g,
    fx: [shafts, dust],
    floor: (n, r) => {
      const y = n === 1 ? 0 : -7;
      g.position.y = y;
      shafts.position.set(r.x0 + 12, -y, 0);
      shafts.scale.z = r.z1 / 7.5;
      dust.position.set(r.x0 + 12, -y, 0);
    },
    update: (t) => (T.value = t),
  };
}
