import * as THREE from "three";
import FILES from "./files.json";
const HAS = new Set(FILES);
/* Shared by every surface: stored light (evening and night), and reflections of the room itself. */
export const U = {
  uMix: { value: 0 },
  lA: { value: null },
  lB: { value: null },
  uRange: { value: 6 },
  uProbe: { value: new THREE.Vector3(0, 1.9, 0.6) },
  uMin: { value: new THREE.Vector3(-12.3, 0, -7.5) },
  uMax: { value: new THREE.Vector3(12, 4, 7.5) },
  uUp: { value: new THREE.Color(0.4, 0.35, 0.3) },
  uDown: { value: new THREE.Color(0.2, 0.15, 0.1) },
  uKey: { value: new THREE.Color(0, 0, 0) },
  uKeyDir: { value: new THREE.Vector3(-0.88, 0.4, 0.34).normalize() },
  uGlow: { value: 1 },
  uWear: { value: null },
  uRefl: { value: null },
  uRM: { value: new THREE.Matrix4() },
  uPlanar: { value: 0 },
};
export function bake(m, mode, o = {}) {
  // mode: lm | vx | dyn
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, o.U);
    const D = mode === "lm" ? "#define LM" : mode === "vx" ? "#define VX" : "#define DY";
    s.vertexShader =
      D +
      "\nvarying vec3 vWP;\n#ifdef LM\nattribute vec2 uv1; varying vec2 vL;\n#endif\n#ifdef VX\nattribute vec4 _la; attribute vec4 _lb; varying vec3 vA; varying vec3 vB;\n#endif\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;\n#ifdef LM\nvL = uv1;\n#endif\n#ifdef VX\nvA = _la.rgb * _la.rgb; vB = _lb.rgb * _lb.rgb;\n#endif",
      );
    if (o.floor || o.wear) {
      const [A, Ro, S] = o.wear || [0, 0, 0];
      s.fragmentShader = s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
      ${o.floor ? "roughnessFactor = .17 + roughnessFactor * .3;" : ""}
      { vec3 aN = abs(cross(dFdx(vWP), dFdy(vWP))); vec2 dU = aN.y > max(aN.x, aN.z) ? vWP.xz : aN.x > aN.z ? vWP.zy : vWP.xy; vec3 w1 = texture2D(uWear, dU * .71).rgb, w2 = texture2D(uWear, dU * .163 + .37).rgb;
        float sm = w1.r * .45 + w2.r * .55 - .5; roughnessFactor = clamp(roughnessFactor + sm * ${Ro.toFixed(3)} + w1.g * ${S.toFixed(3)} + w1.b * ${(Ro * 0.5).toFixed(3)}, .05, 1.); diffuseColor.rgb *= 1. + (w2.r * .7 + w1.r * .3 - .5) * ${A.toFixed(3)} - w1.b * ${(A * 0.35).toFixed(3)} + w1.g * ${(S * 0.35).toFixed(3)}; }`,
      );
    }
    s.fragmentShader =
      D +
      "\nvarying vec3 vWP; uniform float uMix, uRange; uniform vec3 uProbe, uMin, uMax, uUp, uDown, uKey, uKeyDir; uniform sampler2D lA, lB, uWear, uRefl; uniform mat4 uRM; uniform float uPlanar;\n#ifdef LM\nvarying vec2 vL;\n#endif\n#ifdef VX\nvarying vec3 vA; varying vec3 vB;\n#endif\n" +
      s.fragmentShader.replace(
        "#include <lights_fragment_maps>",
        `
      vec3 wn = transformDirectionByInverseViewMatrix(normal, viewMatrix), bk;
      #ifdef LM
        vec3 a0 = texture2D(lA, vL).rgb, b0 = texture2D(lB, vL).rgb; bk = mix(a0 * a0, b0 * b0, uMix) * uRange;
      #endif
      #ifdef VX
        bk = mix(vA, vB, uMix) * uRange;
      #endif
      #ifdef DY
        bk = mix(uDown, uUp, wn.y * .5 + .5) + uKey * max(0., dot(wn, uKeyDir));
      #else
        #ifdef USE_NORMALMAP_TANGENTSPACE
          vec3 gn = transformDirectionByInverseViewMatrix(nonPerturbedNormal, viewMatrix), kd = normalize(vec3(-.55, .62, .3)); bk *= clamp(1. + 1.1 * (dot(wn, kd) - dot(gn, kd)), .35, 1.8);
        #endif
      #endif
      irradiance += bk * PI;
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
        vec3 rv = reflect(-geometryViewDir, normal); rv = normalize(mix(rv, normal, material.roughness * material.roughness)); rv = transformDirectionByInverseViewMatrix(rv, viewMatrix);
        vec3 p1 = (uMax - vWP) / rv, p2 = (uMin - vWP) / rv, pm = max(p1, p2); float t = min(min(pm.x, pm.y), pm.z); vec3 br = vWP + rv * t - uProbe;
        vec3 pr = textureLod(envMap, envMapRotation * br, roughnessToMip(material.roughness)).rgb; float oc = clamp(dot(bk, vec3(.333)) * 3.2 + .06, 0., 1.);
        ${o.floor ? `if (uPlanar > .01) { vec4 rc = uRM * vec4(vWP, 1.); vec2 ru = rc.xy / rc.w + (wn.xz) * .05; float ld = material.roughness * 9.; vec2 e = vec2(.0016, .0028) * ld; vec3 p0 = textureLod(uRefl, ru, ld).rgb * .36 + (textureLod(uRefl, ru + e, ld).rgb + textureLod(uRefl, ru - e, ld).rgb + textureLod(uRefl, ru + vec2(e.x, -e.y), ld).rgb + textureLod(uRefl, ru - vec2(e.x, -e.y), ld).rgb) * .16; pr = mix(pr, p0, uPlanar); oc = mix(oc, 1., uPlanar); }` : ""}
        radiance += pr * oc * ${(o.spec ?? 1).toFixed(2)};
      #endif`,
      );
  };
  m.customProgramCacheKey = () => mode + (o.spec ?? 1) + (o.floor ? "f" : "") + (o.wear || "").toString();
  return m;
}
/* how worn each surface is: [stains, uneven gloss, scratches] */
const WEAR = {
  floor: [0.22, 0.2, 0.1],
  polished: [0.3, 0.24, 0.12],
  plaster: [0.1, 0.05, 0],
  ink: [0.12, 0.08, 0.03],
  dark: [0.12, 0.08, 0.03],
  concrete: [0.2, 0.1, 0],
  brick: [0.22, 0.05, 0],
  wbrick: [0.16, 0.05, 0],
  walnut: [0.16, 0.22, 0.12],
  oak: [0.12, 0.2, 0.1],
  steel: [0.1, 0.24, 0.2],
  black: [0.1, 0.26, 0.14],
  silver: [0.05, 0.2, 0.12],
  silver2: [0.06, 0.24, 0.16],
  gold: [0.05, 0.16, 0.08],
  bronze: [0.08, 0.2, 0.1],
  ttblue: [0.08, 0.22, 0.16],
  white: [0.05, 0.12, 0.06],
  clay: [0.12, 0.1, 0],
};
const store = {},
  once = (f) => {
    let m;
    return () => (m ??= f());
  };
export function makeMaterials(world, tex) {
  const M = store;
  const col = (h) => new THREE.Color(h);
  for (const [k, d] of Object.entries(world.mats))
    for (const mode of ["lm", "vx"])
      M[k + "|" + mode] ??= once(() => {
        const m = new THREE.MeshStandardMaterial({ roughness: d.rough ?? 0.8, metalness: typeof d.metal === "number" ? d.metal : 0 });
        if (d.model) {
          const n = "m/" + d.model,
            f = (e) => HAS.has(d.model + e);
          if (f("_c")) m.map = tex(n + "_c", true);
          if (f("_n")) m.normalMap = tex(n + "_n");
          if (f("_r")) {
            m.roughnessMap = m.metalnessMap = tex(n + "_r");
            m.roughness = 1;
            m.metalness = 1;
          }
          if (d.mask) {
            m.side = THREE.DoubleSide;
            m.metalness = 0;
            m.metalnessMap = null;
          }
          if (/lamp_glass|lamp_01_glass|globe/.test(k)) {
            m.color = col("#000");
            m.emissive = new THREE.Color(3.4, 2.3, 1.3);
          } else if (/lens$/.test(k)) {
            m.color = col("#0b0d12");
            m.roughness = 0.08;
          }
        } else if (d.tex) {
          m.map = tex(`m/${d.tex}_c`, true, 1);
          m.normalMap = tex(`m/${d.tex}_n`, false, 1);
          m.roughnessMap = tex(`m/${d.tex}_r`, false, 1);
          m.roughness = Math.min(1, d.rough * 1.35);
          m.color = col(d.tint);
          if (k === "floor") m.normalScale.setScalar(0.5);
          if (k === "polished") m.normalScale.setScalar(0.25);
        } else if (d.atlas) {
          m.map = tex(d.atlas, true);
          if (d.glow) {
            m.color = col("#000");
            m.emissive = col("#fff");
            m.emissiveMap = m.map;
            m.emissiveIntensity = d.glow;
            m.map = null;
          }
        } else {
          m.color = col(d.color);
          if (d.nor) m.normalMap = tex(`m/${d.nor}_n`, false, 1);
          if (d.nor) m.normalScale.setScalar(0.6);
        }
        if (d.emit) {
          m.color = col("#000");
          m.emissive = new THREE.Color(...d.emit).multiplyScalar(k === "neon" ? 0.42 : 0.6);
        }
        return bake(m, mode, {
          floor: k === "floor" || k === "polished",
          wear: WEAR[k],
          spec: k === "floor" || k === "polished" ? 1 : k.startsWith("m:pachira") || k === "rug" ? 0.35 : 1,
        });
      });
  return M;
}
/* Film look: AgX keeps orange light orange (no neon red), then a little contrast and colour is put back */
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  `
vec3 CustomToneMapping( vec3 color ) {
  vec3 g = pow(max(AgXToneMapping(color), 0.), vec3(.4545)); g = mix(g, g * g * (3. - 2. * g), .52);
  g = mix(vec3(dot(g, vec3(.2126, .7152, .0722))), g, 1.3); return pow(clamp(g, 0., 1.), vec3(2.2));
}`,
);
