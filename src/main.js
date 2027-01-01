import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import W1 from "./world.json";
import { U, bake, makeMaterials } from "./mats.js";
import { makeBoy, makeBro } from "./character.js";
import { makePerson, cast } from "./people.js";
import { makeOutside } from "./outside.js";
import { makeGlow } from "./glow.js";
import { makeLift } from "./lift.js";
import { makePC, makeTV } from "./screens.js";
import { makeGame } from "./game.js";
import { push, path, useNav } from "./nav.js";
import * as S from "./audio.js";
import { show, book, hide, markAsk, e as esc } from "./panels.js";
import {
  ACCENT,
  AWARDS,
  CLIENTS,
  CREDIT,
  FIRST,
  FLOOR2,
  NAME,
  PHOTOS,
  POSTERS,
  PROJECTS,
  ROBOT,
  SHELF,
  SKILLS,
  TITLE,
  WORK,
  sortPhotos,
} from "./content.js";
import { fonts } from "./draw.js";
import { drawPhotos, drawSigns, drawSigns2 } from "./signs.js";
import { neon } from "./neon.js";
const $ = (i) => document.getElementById(i),
  V = (x, y, z) => new THREE.Vector3(x, y, z),
  Q = new URLSearchParams(location.search),
  TEST = Q.has("test"),
  clamp = THREE.MathUtils.clamp,
  lerp = THREE.MathUtils.lerp,
  damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)),
  ez = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  },
  wrapA = (a) => ((a + Math.PI * 9) % (Math.PI * 2)) - Math.PI,
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches || Q.has("touch");
document.body.classList.toggle("touch", touch);
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};
const canvas = $("c");
let R;
try {
  R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch {
  location.search = "?plain";
  throw new Error("no WebGL");
}
R.debug.checkShaderErrors = TEST;
R.toneMapping = THREE.CustomToneMapping;
R.toneMappingExposure = +(Q.get("ex") || 1.55);
const capDpr = Math.min(devicePixelRatio || 1, touch ? 1.8 : 1.6);
let scale = 1;
const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(50, 1, 0.08, 400);
scene.background = new THREE.Color(0x120c0a);

/* ---------- loading ---------- */
let total = 0,
  done = 0,
  booted = false;
const prog = () => {
  if (booted) return;
  const k = total ? done / total : 0;
  $("bar").style.transform = `scaleX(${k})`;
  if (k < 1) $("el").textContent = `Loading ${Math.round(k * 100)}%`;
};
const track = (p) => {
  total++;
  return p.then((v) => {
    done++;
    prog();
    return v;
  });
};
/* pictures are unpacked away from the main thread, so walking never waits for them */
const bitmap = async (t, url) => {
  const q = await fetch(url);
  if (!q.ok) throw 0;
  t.image = await createImageBitmap(await q.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  t.flipY = false;
  t.needsUpdate = true;
  return t;
};
const TL = new THREE.TextureLoader(),
  cache = {};
let wait = [];
const ATLAS = { signs: drawSigns, signs2: drawSigns2, photos: drawPhotos };
await Promise.all([fonts(), sortPhotos()]);
const tex = (n, srgb, rep) =>
  (cache[n] ??= (() => {
    let t;
    const url = `./assets/${n}.webp`,
      plain = () =>
        new Promise((res) => {
          const q = TL.load(
            url,
            async () => {
              await q.image.decode?.().catch(() => {});
              t.image = q.image;
              t.needsUpdate = true;
              res(t);
            },
            undefined,
            () => {
              console.warn("missing", n);
              res(t);
            },
          );
        });
    t = new THREE.Texture();
    wait.push(
      track(
        ATLAS[n]
          ? ATLAS[n]().then((c) => {
              t.image = c;
              t.needsUpdate = true;
            })
          : bitmap(t, url).catch(plain),
      ),
    );
    t.flipY = !!ATLAS[n];
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = rep || ATLAS[n] ? 8 : 2;
    return t;
  })());
const lightMap = (n) => {
  const t = tex(n);
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  return t;
};
U.uWear.value = tex("m/wear", false, 1);
MeshoptDecoder.useWorkers?.(2);
const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

/* ---------- floors ---------- */
const PLACES = [
  ["computer", "The computer", "My projects", 1],
  AWARDS.length && ["awards", "Trophy shelf", "What I have won", 1],
  PHOTOS.length && ["photos", "Photo wall", "Moments I like", 1],
  WORK.length && ["role:0", "Career wall", "Where I work", 1],
  SKILLS.length && ["skills", "Chalkboard", "What I do", 1],
  (SHELF.text || SHELF.buttons.length) && ["research", "Bookshelf", SHELF.title, 1],
  ["contact", "Payphone", "Talk to me", 1],
  ["pingpong", "Table tennis", "Beat my robot", 1],
  ["about", "Coffee table", "Who I am", 1],
  ["music", "Boombox", "Put on some music", 1],
  ...CLIENTS.map((c) => [c.id, c.name, c.kind, 2]),
  FLOOR2.open && ["seat", "The empty chair", "Your project", 2],
  POSTERS.length && ["poster:0", "Poster wall", POSTERS.map((p) => p.title).join(", "), 2],
].filter(Boolean);
const FL = {
  1: { n: 1, W: W1, glb: "office", lm: "light", names: [[0, 2.55, -7.24, 6.2, 1.5]] },
  2: { n: 2, W: null, glb: "office_2", lm: "light_2", names: [[0, 2.42, -5.86, 5.2, 1.25]] },
};
let F = FL[1];
const root = (id) =>
    id.startsWith("award")
      ? "awards"
      : id.startsWith("photo")
        ? "photos"
        : id.startsWith("role")
          ? "role:0"
          : id.startsWith("project")
            ? "computer"
            : id.startsWith("poster")
              ? "poster:0"
              : id.split(":")[0],
  floorOf = (id) => PLACES.find((p) => p[0] === root(id))?.[3] || F.n;
const mark = (() => {
  const mk = (ok) => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.beginPath();
    g.arc(64, 64, 52, 0, 7);
    g.fillStyle = "rgba(250,244,234,.96)";
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = ok ? "#3f8f5b" : ACCENT;
    g.stroke();
    if (ok) {
      g.beginPath();
      g.moveTo(42, 66);
      g.lineTo(58, 82);
      g.lineTo(88, 48);
      g.lineWidth = 11;
      g.lineCap = "round";
      g.stroke();
    } else {
      g.beginPath();
      g.arc(64, 64, 17, 0, 7);
      g.fillStyle = ACCENT;
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return [mk(false), mk(true)];
})();
const pc = makePC(),
  tv = { clientA: makeTV(CLIENTS[0]), clientB: makeTV(CLIENTS[1]) },
  people = {};
function spotsFor(f) {
  const H = f.HIT;
  return [...PLACES.filter((p) => p[3] === f.n), ["lift", f.n === 1 ? "Lift to floor 2" : "Lift to my office", "", f.n]].map(([id, name, sub]) => {
    const h = H[id],
      [x, y, z] = h.p,
      r = f.W.room,
      n =
        id === "pingpong"
          ? [1, 0, 0]
          : id.startsWith("client") || id === "seat"
            ? [0, 0, 1]
            : z < r.z0 + 1.5
              ? [0, 0, 1]
              : z > r.z1 - 1.5
                ? [0, 0, -1]
                : x > r.x1 - 1
                  ? [-1, 0, 0]
                  : [1, 0, 0.2];
    const off = { computer: 1.75, awards: 2, photos: 2, pingpong: 2.1, about: 1.3, clientA: 2.15, clientB: 2.15, seat: 1.35, lift: 1.1 }[id] ?? 1.35,
      at = push({ x: x + n[0] * off, z: (id === "role:0" ? -0.3 : id === "poster:0" ? 0.1 : z) + n[2] * off });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mark[0], transparent: true, depthWrite: false, toneMapped: false })),
      wall = id === "role:0" || id === "poster:0";
    s.position.set(
      wall ? r.x1 - 0.5 : id === "computer" ? 0.95 : x + n[0] * 0.5,
      {
        awards: 3.3,
        photos: 3.5,
        computer: 1.5,
        "role:0": 2.95,
        skills: 3.2,
        research: 2.95,
        contact: 2.45,
        pingpong: 1.35,
        about: 1.05,
        music: 1.45,
        clientA: 2.98,
        clientB: 2.98,
        "poster:0": 2.72,
        seat: 1.65,
        lift: 1.62,
      }[id],
      wall ? (id === "role:0" ? -0.3 : 0.1) : id.startsWith("client") ? r.z0 + 0.5 : z + n[2] * 0.5,
    );
    if (id === "lift") s.position.x = 1.16;
    s.renderOrder = 9;
    f.root.add(s);
    return { id, name, sub, at, s, y: s.position.y };
  });
}
const GLASS = bake(
  new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.06, transparent: true, opacity: 0.13, depthWrite: false }),
  "dyn",
  { spec: 1 },
);
function loadFloor(n) {
  const f = FL[n];
  return (f.ready ??= (async () => {
    const pause = n === 1 ? async () => {} : quiet;
    f.W ??= (await import("./world_2.json")).default;
    wait = [];
    f.lA = lightMap(f.lm + "_eve");
    f.lB = null;
    f.env = [];
    if (n === 2) [tex("signs2", true)];
    const M = makeMaterials(f.W, tex),
      office = await track(gl.loadAsync(`./assets/${f.glb}.glb`));
    await pause();
    f.root = new THREE.Group();
    f.root.visible = false;
    scene.add(f.root);
    f.ground = [];
    office.scene.traverse((o) => {
      if (!o.isMesh) return;
      const q = (o.userData.name || o.parent.userData.name || o.name).split("|"),
        m = M[q[0] + "|" + q[1]];
      if (!m) return console.warn("no material", q);
      o.material = m();
      o.name = q.join("|");
      if (/^(floor|polished)\|lm$/.test(o.name)) f.ground.push(o);
    });
    office.scene.updateMatrixWorld(true);
    office.scene.traverse((o) => (o.matrixAutoUpdate = false));
    f.root.add(office.scene);
    f.HIT = Object.fromEntries(f.W.hits.map((h) => [h.id, h]));
    f.box = Object.fromEntries(
      f.W.hits.map((h) => [h.id, new THREE.Box3(V(...h.p).sub(V(...h.s).multiplyScalar(0.5)), V(...h.p).add(V(...h.s).multiplyScalar(0.5)))]),
    );
    f.glow = makeGlow(f.W, f.names);
    f.root.add(f.glow.group);
    {
      const r = f.W.room,
        g = new THREE.Mesh(new THREE.PlaneGeometry(r.z1 - r.z0, r.h), GLASS);
      g.rotation.y = Math.PI / 2;
      g.position.set(r.x0 - 0.03, r.h / 2, 0);
      g.renderOrder = 3;
      f.root.add(g);
      f.glass = g;
    }
    await pause();
    const cur = F;
    F = f;
    useNav(f.W);
    f.spots = spotsFor(f);
    F = cur;
    useNav(cur.W);
    await pause();
    {
      const z0 = f.W.room.z0,
        L =
          n === 2
            ? [
                [FLOOR2.neon, 0.4, 0.05, 0, 2.36, z0 + 0.06, 6.2],
                [FLOOR2.small, 0.125, 0.018, 0, 2.06, z0 + 0.05, 6, 3],
              ]
            : [
                [NAME, 0.56, 0.05, 0, 2.42, z0 + 0.17, 7],
                [TITLE, 0.15, 0.018, 0, 2.08, z0 + 0.17, 7, 3],
              ];
      for (const q of L) if (q[0].trim()) f.root.add(await neon(...q));
      await pause();
    }
    if (n === 1) {
      pc.mesh.position.set(0, 1.34, -6.45 - 0.172);
      f.root.add(pc.mesh);
    } else
      for (const [id, bx] of [
        ["clientA", -5],
        ["clientB", 5],
      ]) {
        const z0 = f.W.room.z0;
        tv[id].mesh.position.set(bx, 2.07, z0 + 0.1185);
        f.root.add(tv[id].mesh);
        const who = CLIENTS.find((c) => c.id === id);
        if (!who) continue;
        people[id] = [];
        for (const [i, c] of cast(id === "clientA" ? 0 : 1, who.color).entries()) {
          await pause();
          const s = i ? 1 : -1,
            p = makePerson(c),
            ry = -s * 0.36;
          p.root.position.set(bx + s * 1.12 - Math.sin(ry) * 0.05, 0.02, z0 + 1.75 - Math.cos(ry) * 0.05);
          p.root.rotation.y = ry;
          f.root.add(p.root);
          people[id].push(p);
        }
      }
    await Promise.all(wait);
    for (const k in cache)
      if (!cache[k].up) {
        cache[k].up = 1;
        R.initTexture(cache[k]);
        await pause();
      }
    if (n === 2) await warm(f, pause);
    f.done = true;
    return f;
  })());
}
/* wait for a moment when nothing moves: standing still, reading, or behind closed lift doors */
const quiet = async () => {
  const t0 = performance.now();
  do await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  while (started && !open && (ride ? ride.ph !== "up" : P.sp > 0.15) && performance.now() - t0 < 4000);
};
/* half a second of standing still or reading before the client floor starts to load at all */
const settled = async () => {
  for (let n = 0; n < 5;) {
    await new Promise((r) => setTimeout(r, 110));
    if (ride) return;
    n = P.sp < 0.15 && !game.on && C.pos.distanceTo(wp) < 0.05 ? n + 1 : 0;
  }
};
/* first use of every material and shape, a few at a time, on a tiny hidden picture */
const TINY = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
async function warm(f, pause) {
  const home = scene,
    was = f.root.visible;
  f.root.visible = true;
  const jobs = [R.compileAsync(f.root, cam, home)];
  R.setRenderTarget(TINY);
  jobs.push(R.compileAsync(f.root, cam, home));
  R.setRenderTarget(null);
  f.root.visible = was;
  await Promise.all(jobs).catch(() => {});
  const all = [];
  f.root.traverse((o) => o.geometry && all.push(o));
  const box = new THREE.Scene();
  box.environment = scene.environment;
  for (let i = 0; i < all.length; i += 6) {
    await pause();
    const part = all.slice(i, i + 6).map((o) => {
      const c = o.isSprite
        ? new THREE.Sprite(o.material)
        : o.isPoints
          ? new THREE.Points(o.geometry, o.material)
          : new THREE.Mesh(o.geometry, o.material);
      c.frustumCulled = false;
      return c;
    });
    box.add(...part);
    R.setRenderTarget(TINY);
    R.render(box, cam);
    R.setRenderTarget(null);
    box.remove(...part);
  }
}
/* the start floor: draw everything once from all sides while the loading screen still covers it */
function warmAll() {
  const L = [];
  scene.traverse((o) => {
    L.push([o, o.visible, o.frustumCulled]);
    if (!Object.values(FL).some((q) => q.root === o && q !== F)) o.visible = true;
    o.frustumCulled = false;
  });
  if (MR.on) mirror();
  R.render(scene, cam);
  for (const [o, v, c] of L) {
    o.visible = v;
    o.frustumCulled = c;
  }
  const g = R.getContext();
  g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4));
}
const nightMap = (f) =>
  (f.nightP ??= (async () => {
    const t = new THREE.Texture(),
      url = `./assets/${f.lm}_night.webp`;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.flipY = false;
    await bitmap(t, url).catch(async () => {
      t.image = (await TL.loadAsync(url)).image;
      t.needsUpdate = true;
    });
    R.initTexture(t);
    f.lB = t;
    if (F === f) U.lB.value = t;
  })());
function activate(n) {
  const f = FL[n],
    r = f.W.room;
  for (const k in FL) if (FL[k].root) FL[k].root.visible = FL[k] === f;
  F = f;
  useNav(f.W);
  U.uRange.value = f.W.range;
  U.lA.value = f.lA;
  U.lB.value = f.lB || f.lA;
  U.uMin.value.set(r.x0 - 0.3, 0, r.z0);
  U.uMax.value.set(r.x1, r.h, r.z1);
  U.uProbe.value.set(0, 1.9, 0.6);
  out.floor(n, r);
  lift.at(r.z1);
  lift.show(String(n));
  scene.environment = snap(+(night > 0.5));
  lightPeople();
  f.glow.size(R.domElement.height);
}

/* ---------- people, sky, small things ---------- */
const SUN = V(-0.88, 0.4, 0.34),
  out = makeOutside(scene, SUN),
  boy = makeBoy(),
  bro = makeBro(),
  lift = makeLift();
scene.add(boy.root, bro.root, lift.group);
const blob = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d"),
    a = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  a.addColorStop(0, "rgba(0,0,0,.62)");
  a.addColorStop(0.45, "rgba(0,0,0,.36)");
  a.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.016;
  scene.add(m);
  return m;
})();
const ring = new THREE.Mesh(
  new THREE.RingGeometry(0.16, 0.2, 40),
  new THREE.MeshBasicMaterial({ color: "#ffcf70", transparent: true, depthWrite: false, opacity: 0 }),
);
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.022;
scene.add(ring);
const seen = new Set((store.get("seen") || "").split(",").filter((x) => PLACES.some((p) => p[0] === x)));
const conf = (() => {
  const N = 160,
    g = new THREE.PlaneGeometry(0.05, 0.08),
    m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), N),
    P = [];
  const c = ["#d9432a", "#f0b955", "#3f8f5b", "#4b83d6", "#faf4ea"];
  for (let i = 0; i < N; i++) {
    m.setColorAt(i, new THREE.Color(c[i % 5]));
    P.push({ p: V(0, -9, 0), v: V(0, 0, 0), r: Math.random() * 6 });
  }
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  let life = 0;
  const o = new THREE.Object3D();
  return {
    go(x, y, z) {
      life = 3.5;
      m.visible = true;
      for (const q of P) {
        q.p.set(x, y, z);
        q.v.set((Math.random() - 0.5) * 3.4, 2 + Math.random() * 3, (Math.random() - 0.5) * 3.4);
      }
    },
    update(dt, t) {
      if (life <= 0) return;
      life -= dt;
      if (life <= 0) m.visible = false;
      P.forEach((q, i) => {
        q.v.y -= 5 * dt;
        q.v.multiplyScalar(1 - 1.4 * dt);
        q.p.addScaledVector(q.v, dt);
        if (q.p.y < 0.02) q.p.y = 0.02;
        o.position.copy(q.p);
        o.rotation.set(t * 3 + q.r, t * 4 + q.r, q.r);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    },
  };
})();

/* ---------- light on the moving things ---------- */
const tmp = [0, 0, 0, 0, 0, 0];
function probe(x, z) {
  const PB = F.W.probes,
    fx = clamp(x - PB.x0, 0, PB.nx - 1.001),
    fz = clamp(z - PB.z0, 0, PB.nz - 1.001),
    i = fx | 0,
    j = fz | 0,
    u = fx - i,
    v = fz - j,
    m = U.uMix.value;
  for (let k = 0; k < 6; k++) {
    let s = 0;
    for (const [a, b, w] of [
      [i, j, (1 - u) * (1 - v)],
      [i + 1, j, u * (1 - v)],
      [i, j + 1, (1 - u) * v],
      [i + 1, j + 1, u * v],
    ]) {
      const q = (b * PB.nx + a) * 6 + k;
      s += w * lerp(PB.eve[q], PB.night[q], m);
    }
    tmp[k] = s;
  }
}
function light(x, z, o = U) {
  probe(x, z);
  const m = U.uMix.value,
    L = Math.min(1, 1.2 / Math.max(tmp[0], 0.01)),
    wd = F.W.room.x1 - F.W.room.x0;
  o.uUp.value.setRGB(tmp[0] * L + 0.05, tmp[1] * L + 0.047, tmp[2] * L + 0.047);
  o.uDown.value.setRGB(tmp[3] * 0.8 + 0.07, tmp[4] * 0.8 + 0.058, tmp[5] * 0.8 + 0.054);
  const k = (1 - m) * clamp(1.15 - (x - F.W.room.x0) / wd, 0.25, 1);
  o.uKey.value.setRGB(0.95 * k + 0.16 * m, 0.58 * k + 0.125 * m, 0.32 * k + 0.1 * m);
}
function lightPeople() {
  if (F.n === 2) for (const id in people) for (const p of people[id]) light(p.root.position.x, p.root.position.z + 0.6, p.lit);
}

/* ---------- reflections: a picture of the room for every surface, and a real mirror for the floor on fast devices ---------- */
const pm = new THREE.PMREMGenerator(R);
{
  const e = new THREE.Scene();
  scene.environment = pm.fromScene(e, 0, 0.1, 10, { size: 256 }).texture;
}
const helpers = () => [boy.root, bro.root, blob, ring, ...out.fx, ...(F.glow ? [F.glow.group, F.glass] : []), ...(F.spots || []).map((s) => s.s)];
function hidden(list, fn) {
  const was = list.map((o) => o.visible);
  list.forEach((o) => (o.visible = false));
  fn();
  list.forEach((o, i) => (o.visible = was[i]));
}
function snap(nt) {
  if (F.env[nt]) return F.env[nt];
  const m = U.uMix.value,
    p = U.uPlanar.value;
  U.uPlanar.value = 0;
  U.uMix.value = nt;
  if (!nt || F.lB) hidden(helpers(), () => (F.env[nt] = pm.fromScene(scene, 0, 0.1, 400, { size: 256, position: U.uProbe.value }).texture));
  U.uMix.value = m;
  U.uPlanar.value = p;
  return F.env[nt] || F.env[0];
}
const MR = { on: !touch, cam: new THREE.PerspectiveCamera(), rt: null, up: V(0, 1, 0), t: V(0, 0, 0) };
if (Q.has("mirror")) MR.on = Q.get("mirror") !== "0";
const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
function mirror() {
  if (!MR.on) {
    U.uPlanar.value = 0;
    return;
  }
  const w = Math.round(clamp(innerWidth * 0.5, 320, 800)),
    h = Math.round((w * innerHeight) / innerWidth);
  if (!MR.rt || MR.rt.width !== w || MR.rt.height !== h) {
    MR.rt?.dispose();
    MR.rt = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
    });
  }
  const c = MR.cam;
  cam.getWorldDirection(MR.t);
  c.position.set(cam.position.x, -cam.position.y, cam.position.z);
  c.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
  c.up.y *= -1;
  c.lookAt(c.position.x + MR.t.x, c.position.y - MR.t.y, c.position.z + MR.t.z);
  c.projectionMatrix.copy(cam.projectionMatrix);
  c.projectionMatrix.elements[8] *= -1;
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  c.updateMatrixWorld();
  U.uRM.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  U.uPlanar.value = 0;
  U.uRefl.value = null;
  hidden([...F.ground, blob, ring, ...out.fx, F.glow.group, ...F.spots.map((s) => s.s)], () => {
    const ac = R.shadowMap.autoUpdate;
    R.setRenderTarget(MR.rt);
    R.clear();
    R.render(scene, c);
    R.setRenderTarget(null);
    R.shadowMap.autoUpdate = ac;
  });
  U.uRefl.value = MR.rt.texture;
  U.uPlanar.value = 1;
}

/* ---------- state ---------- */
const P = { x: 1.9, z: 1.0, yaw: 0.55, sp: 0, vx: 0, vz: 0 },
  C = { yaw: 0, pitch: 0.2, dist: 3.7, focus: null, pos: V(0, 2, 6), look: V(0, 1.2, 0), sx: 0, sy: 0 };
let started = false,
  open = null,
  route = [],
  after = null,
  near = null,
  night = 0,
  nightGoal = 0,
  last = 0,
  T = 0,
  portrait = false,
  ride = null,
  talk = null;
const game = makeGame({ scene, bro, best: (v) => (v === undefined ? +(store.get("rally") || 0) : store.set("rally", v)) });
const size = () => {
  const w = innerWidth,
    h = innerHeight;
  portrait = h > w;
  cam.aspect = w / h;
  cam.fov = portrait ? 66 : 50;
  R.setPixelRatio(capDpr * scale);
  R.setSize(w, h, false);
  cam.updateProjectionMatrix();
  F.glow?.size(R.domElement.height);
};
addEventListener("resize", size);
size();

/* ---------- open, close, travel ---------- */
const toast = (t, ms = 2400) => {
  const e = $("toast");
  e.textContent = t;
  e.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.hidden = true), ms);
};
const say = (t, ms = 5200) => {
  const b = $("bubble");
  b.textContent = t;
  b.hidden = false;
  clearTimeout(say.t);
  say.t = setTimeout(() => (b.hidden = true), ms);
};
const list = () => {
  $("n-found").textContent = `${seen.size}/${PLACES.length}`;
  const row = ([id, n, s]) =>
    `<button data-travel="${id}" class="${seen.has(id) ? "ok" : ""}"><i>${seen.has(id) ? "✓" : ""}</i><span>${esc(n)}<small>${esc(s)}</small></span></button>`;
  $("map").innerHTML = `<h3>Floor 1, my office</h3>${PLACES.filter((p) => p[3] === 1)
    .map(row)
    .join("")}${
    FLOOR2.open
      ? `<h3>Floor 2, ${esc(FLOOR2.group)}</h3>${PLACES.filter((p) => p[3] === 2)
          .map(row)
          .join("")}`
      : ""
  }<div class="foot"><button data-reset>Clear my ticks</button><button data-site>Simple page</button></div>${CREDIT ? `<a class="credit" href="https://garvishduaportfolio.vercel.app/?utm_source=3d-office-template" target="_blank" rel="noopener">Office by Garvish Dua</a>` : ""}`;
  for (const k in FL) FL[k].spots?.forEach((s) => (s.s.material.map = mark[seen.has(s.id) ? 1 : 0]));
};
function found(id) {
  const r = root(id);
  if (seen.has(r) || !PLACES.some((p) => p[0] === r)) return;
  seen.add(r);
  store.set("seen", [...seen].join(","));
  list();
  if (seen.size === PLACES.length) {
    S.fx.win();
    conf.go(P.x, 1.6, P.z);
    toast("You found everything. Walk around as long as you like", 4600);
  }
}
function focusOf(id) {
  const r = id.startsWith("project") ? "computer" : id,
    h = F.HIT[r] || F.HIT[root(r)],
    [x, y, z] = h.p,
    rm = F.W.room,
    tan = Math.tan((cam.fov * Math.PI) / 360),
    fw = portrait ? 0.92 : 0.55,
    fh = portrait ? 0.4 : 0.8;
  if (r.startsWith("client"))
    return { pos: V(x + (portrait ? 0 : 0.1), portrait ? 1.75 : 1.5, rm.z0 + (portrait ? 7.0 : 5.6)), look: V(x, portrait ? 1.35 : 1.42, rm.z0 + 1) };
  if (r === "seat") return { pos: V(portrait ? 0.3 : 0.5, 1.45, rm.z0 + (portrait ? 6.6 : 6.1)), look: V(portrait ? 0.3 : 0.2, 1.12, rm.z0 + 1.7) };
  const side = x > rm.x1 - 1,
    w = side ? h.s[2] : h.s[0],
    hh = h.s[1];
  let d = Math.max(hh / (2 * tan * fh), w / (2 * tan * cam.aspect * fw));
  let lk = V(x, y, z);
  if (r === "computer") {
    d = portrait ? 2.1 : 1.62;
    lk = V(0, 1.2, -6.5);
  }
  if (r === "awards" || r === "photos") d = Math.min(d, 6.5);
  if (r === "research" || r === "skills") d = Math.min(d, 4.6);
  if (r === "about") return { pos: V(x + 1.9, 1.75, z + 1.0), look: V(x, 0.42, z) };
  d = Math.max(d, 1.25) + 0.12;
  const n = side ? V(-1, 0, 0) : z > rm.z1 - 1.5 ? V(0, 0, -1) : V(0, 0, 1);
  return {
    pos: lk
      .clone()
      .addScaledVector(n, d)
      .add(V(0, 0.12, 0)),
    look: lk,
  };
}
function go(id) {
  if (ride) return;
  if (id === "lift") return F.n === 1 && !FLOOR2.open ? toast("The second floor opens soon") : takeLift(F.n === 1 ? 2 : 1);
  if (floorOf(id) !== F.n) return takeLift(floorOf(id), id, true);
  if (id === "pingpong") return play();
  if (id === "music") {
    found(id);
    const on = S.toggle();
    btns();
    toast(on ? "Music on" : "Music off");
    return;
  }
  if (id.startsWith("live:")) {
    const p = PROJECTS.find((q) => q.id === id.slice(5));
    if (p?.link) window.open(p.link, "_blank", "noopener");
    return;
  }
  if (id.endsWith(":tv")) id = root(id);
  if (id.startsWith("client") && !people[id]) return toast("This corner is still free");
  const client = CLIENTS.find((c) => c.id === id);
  if (client && open === id) return;
  open = id;
  document.body.classList.add("busy");
  const f = focusOf(id);
  C.focus = f;
  route = [];
  after = null;
  show(id);
  S.fx.open();
  found(id);
  $("map").hidden = true;
  $("tag").hidden = true;
  $("bubble").hidden = true;
  $("act").hidden = true;
  const s = F.spots.find((q) => q.id === root(id));
  if (s) stand(s.at, f.look);
  if (root(id) === "computer") pc.show(id);
  endTalk();
  if (client) speak(client, 0, client.hello);
}
const stand = (a, l) => {
  P.x = a.x;
  P.z = a.z;
  P.yaw = Math.atan2(l.x - a.x, l.z - a.z);
  P.vx = P.vz = 0;
};
function close() {
  if (!open) return;
  if (root(open) === "computer") pc.show("computer");
  open = null;
  endTalk(true);
  document.body.classList.remove("busy");
  C.focus = null;
  hide();
  C.yaw = P.yaw + Math.PI;
  C.pitch = 0.2;
  canvas.focus?.();
}
function play() {
  close();
  $("map").hidden = true;
  found("pingpong");
  stand({ x: 9.4, z: 1.1 }, V(6.6, 0, 1.1));
  $("hud").hidden = true;
  game.start();
}
function quit() {
  game.stop();
  $("hud").hidden = false;
  C.yaw = Math.PI / 2 + 0.3;
}
function travel(id) {
  $("map").hidden = true;
  if (game.on) quit();
  if (id === "music" && F.n === 1) {
    close();
    const s = F.spots.find((q) => q.id === id);
    stand(s.at, V(...F.HIT.music.p));
    C.yaw = P.yaw + Math.PI;
  }
  go(id);
}

/* ---------- clients talk ---------- */
function speak(c, by, text) {
  talk = { c, by, text, n: 0, t: 0 };
  people[c.id].forEach((p, i) => (p.talking = i === by));
  const e = $("say");
  e.hidden = false;
  e.firstElementChild.textContent = "";
  e.dataset.by = by;
}
function ask(i) {
  const c = CLIENTS.find((q) => q.id === open),
    a = c?.asks[i];
  if (!a) return;
  markAsk(i);
  tv[c.id].play(a.show);
  speak(c, a.by, a.say);
}
function endTalk(off) {
  for (const k in people) people[k].forEach((p) => (p.talking = false));
  talk = null;
  $("say").hidden = true;
  if (off) for (const k in tv) tv[k].stop();
}
function talking(dt) {
  if (!talk) return;
  const e = $("say");
  talk.t += dt;
  const n = Math.min(talk.text.length, Math.floor(talk.t * 38));
  if (n !== talk.n) {
    talk.n = n;
    e.firstElementChild.textContent = talk.text.slice(0, n);
    if (n % 3 === 0) S.fx.blip(talk.by);
    if (n === talk.text.length) people[talk.c.id][talk.by].talking = false;
  }
  {
    const r = people[talk.c.id][talk.by].root;
    sp.copy(r.position);
    sp.x += Math.sin(r.rotation.y) * 0.3;
    sp.y = 0.66;
    sp.z += 0.3;
  }
  sp.project(cam);
  const w = e.offsetWidth,
    h = e.offsetHeight,
    px = (sp.x * 0.5 + 0.5) * innerWidth,
    py = (0.5 - sp.y * 0.5) * innerHeight,
    mid = innerWidth * (portrait ? 0.5 : 0.3),
    x = clamp(lerp(px, mid, 0.45) - w / 2, 10, innerWidth - w - 10),
    low = portrait ? $("panel").getBoundingClientRect().top : innerHeight,
    y = Math.min(py + 14, low - h - 12);
  e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  e.style.setProperty("--tail", `${clamp(px - x, 24, w - 24).toFixed(0)}px`);
}

/* ---------- the lift ---------- */
function takeLift(to, then = null, quick = false) {
  if (ride) return;
  close();
  $("map").hidden = true;
  $("tag").hidden = true;
  $("bubble").hidden = true;
  $("act").hidden = true;
  route = [];
  after = null;
  ride = { to, then, quick, ph: "in", t: 0, from: F.n, x: P.x, z: P.z, yaw: P.yaw, ok: false, loops: 0 };
  document.body.classList.add("busy");
  if (!quick) {
    S.fx.ding();
    S.fx.doors();
  }
  loadFloor(to).then(async (f) => {
    if (nightGoal) await nightMap(f);
    ride.ok = true;
  });
  if (quick) startUp();
}
function startUp() {
  ride.ph = "up";
  ride.t = 0;
  lift.open(0);
  const z1 = F.W.room.z1;
  P.x = -0.5;
  P.z = z1 + 0.78;
  P.yaw = Math.PI;
  bro.root.position.set(0.5, 1.36, z1 + 0.72);
  wp.set(0.2, 1.62, z1 + 2.14);
  wl.set(0, 1.74, z1);
  C.jump = 1;
  S.fx.ride(true);
}
function riding(dt) {
  const r = ride;
  r.t += dt;
  const z1 = F.W.room.z1,
    t = r.t,
    walk = (x0, z0, x, z, k) => {
      P.x = lerp(x0, x, k);
      P.z = lerp(z0, z, k);
    };
  P.vx = P.vz = 0;
  if (r.ph === "in") {
    lift.open(ez(t / 0.75) * (1 - ez((t - 2.0) / 0.65)));
    const a = ez(t / 1.0),
      b = ez((t - 0.95) / 0.95);
    if (t < 1.0) {
      walk(r.x, r.z, 0, z1 - 0.8, a);
      P.sp = 2.6;
      P.yaw += wrapA(Math.atan2(0 - r.x, z1 - 0.8 - r.z) - P.yaw) * Math.min(1, dt * 9);
    } else {
      walk(0, z1 - 0.8, -0.5, z1 + 0.9, b);
      P.sp = b < 0.98 ? 2.3 : 0;
      const face = t < 1.75 ? 0 : Math.PI;
      P.yaw += wrapA(face - P.yaw) * Math.min(1, dt * 8);
    }
    wp.set(0.25, 1.5, z1 - 3.7);
    wl.set(0, 1.22, z1);
    if (t > 1.95 && !r.c) {
      r.c = 1;
      S.fx.doors();
    }
    if (t > 2.75) startUp();
  } else if (r.ph === "up") {
    P.sp = 0;
    const up = r.to > r.from;
    if (!r.swap && r.ok && t > 0.25) {
      r.swap = 1;
      const dz = FL[r.to].W.room.z1 - z1;
      activate(r.to);
      P.z += dz;
      bro.root.position.z += dz;
      C.pos.z += dz;
      C.look.z += dz;
      lift.show(`${r.from} ${up ? "▲" : "▼"}`);
    } else if (!r.swap) lift.show(`${r.from} ${up ? "▲" : "▼"}`);
    const z = F.W.room.z1,
      p = (t % 0.62) / 0.62;
    lift.pass(t > 0.3 ? (up ? p : 1 - p) : null);
    const j = calm ? 0 : 0.0035;
    wp.set(0.2 + j * Math.sin(t * 31), 1.62 + j * Math.sin(t * 43), z + 2.14);
    wl.set(0, 1.74, z);
    const end = r.quick ? 1.5 : 2.3;
    if (r.swap && t > end - 0.5) lift.show(String(r.to));
    if (r.swap && t > end) {
      r.ph = "out";
      r.t = 0;
      lift.pass(null);
      S.fx.ride(false);
      S.fx.ding();
      S.fx.doors();
    }
  } else {
    const o = ez(t / 0.85),
      k = ez((t - 0.45) / 1.35);
    lift.open(o);
    walk(-0.5, z1 + 0.78, 0, z1 - 2.1, k);
    P.sp = k > 0.01 && k < 0.97 ? 2.7 : 0;
    P.yaw = Math.PI;
    const m = ez((t - 0.75) / 1.2);
    wp.set(lerp(0.2, 0, m), lerp(1.62, 1.95, m), lerp(z1 + 2.14, z1 - 0.25, m));
    wl.set(0, lerp(1.74, 1.3, m), lerp(z1, z1 - 4, m));
    if (t > (r.quick ? 1.3 : 2.0)) {
      const id = r.then;
      ride = null;
      document.body.classList.remove("busy");
      P.x = 0;
      P.z = z1 - 2.1;
      P.yaw = Math.PI;
      C.yaw = 0;
      C.pitch = 0.14;
      r.shut = 1;
      shut = 1;
      if (id) {
        found(id);
        go(id);
      } else toast(F.n === 2 ? FLOOR2.sign : "Floor 1. Back in my office");
    }
  }
}
let shut = 0;

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (b.closest("#hud,#map")) b.blur();
  if (d.go) go(d.go);
  else if (d.ask) ask(+d.ask);
  else if ("book" in d) book();
  else if ("close" in d) close();
  else if (d.travel) travel(d.travel);
  else if ("reset" in d) {
    seen.clear();
    store.set("seen", "");
    list();
    toast("Ticks cleared");
  } else if ("site" in d) location.search = "?plain";
  else if ("quit" in d) quit();
  else if ("again" in d) game.again();
  else if ("share" in d) share();
});
async function share() {
  const text = `I hit ${game.top()} balls in a row against ${FIRST}'s robot. Your turn.`,
    url = location.origin + location.pathname;
  try {
    if (navigator.share) await navigator.share({ title: document.title, text, url });
    else {
      await navigator.clipboard.writeText(text + " " + url);
      toast("Copied. Send it to a friend");
    }
  } catch {}
}
const I = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5.5l11-2V16"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
};
const btns = () => {
  $("b-day").innerHTML = nightGoal ? I.sun : I.moon;
  $("b-snd").innerHTML = I.on;
  $("b-snd").style.opacity = S.on ? 1 : 0.6;
};
btns();
list();
$("b-map").firstElementChild.innerHTML =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21.5s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="9.5" r="2.4"/></svg>';
$("b-map").onclick = () => ($("map").hidden = !$("map").hidden);
$("b-snd").onclick = () => {
  S.toggle();
  btns();
};
$("b-day").onclick = async () => {
  if (ride) return;
  nightGoal = nightGoal ? 0 : 1;
  btns();
  if (nightGoal) await nightMap(F);
  scene.environment = snap(nightGoal);
};
$("act").onclick = () => near && go(near.id);

/* ---------- keys, mouse, touch ---------- */
const K = {};
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || !started) return;
  const k = e.key.toLowerCase();
  if (k === "escape") {
    if (game.on) quit();
    else if (!$("map").hidden) $("map").hidden = true;
    else close();
    return;
  }
  const inUI = document.activeElement?.closest?.("#panel,#map,#game");
  if (inUI && (k === "enter" || k === " " || k === "tab")) return;
  K[k] = 1;
  if (open && /^(w|a|s|d|arrow)/.test(k)) close();
  if (open && /^[1-9]$/.test(k) && talk) ask(+k - 1);
  if ((k === "e" || k === "enter") && !e.repeat && near && !open && !game.on && !ride) {
    e.preventDefault();
    go(near.id);
  }
  if (k.startsWith("arrow") || k === " ") e.preventDefault();
});
addEventListener("keyup", (e) => (K[e.key.toLowerCase()] = 0));
addEventListener("blur", () => {
  for (const k in K) K[k] = 0;
});
const J = { id: null, x: 0, y: 0 },
  knob = $("stick").firstElementChild,
  D = { id: null };
const ray = new THREE.Raycaster(),
  ndc = new THREE.Vector2(),
  hitPt = V(0, 0, 0),
  aim = (x, y) => {
    ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
    ray.setFromCamera(ndc, cam);
  };
function pick(x, y) {
  aim(x, y);
  let b = null,
    bd = 1e9;
  for (const id in F.box) {
    const q = ray.ray.intersectBox(F.box[id], hitPt);
    if (!q) continue;
    let d = q.distanceTo(cam.position);
    if (id === "awards" || id === "photos") d += 0.6;
    if (d < bd) {
      bd = d;
      b = id;
    }
  }
  const o = ray.ray.origin,
    r = ray.ray.direction,
    tf = r.y < -0.01 ? -o.y / r.y : 1e9;
  return tf < bd ? { floor: V(o.x + r.x * tf, 0, o.z + r.z * tf) } : { id: b, d: bd };
}
/* the desk computer reacts to the pointer itself */
function onPC(x, y) {
  if (!open || root(open) !== "computer") return undefined;
  aim(x, y);
  const h = ray.intersectObject(pc.mesh)[0];
  return h ? pc.hover(h.uv.x, h.uv.y) : (pc.hover(-1, -1), undefined);
}
canvas.addEventListener("pointerdown", (e) => {
  if (!started || ride) return;
  if (game.on) {
    game.move((e.clientX / innerWidth - 0.5) * 2.4);
    return;
  }
  $("map").hidden = true;
  if (touch && J.id === null && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.55 && !open) {
    J.id = e.pointerId;
    const s = $("stick").getBoundingClientRect();
    J.cx = s.left + 58;
    J.cy = s.top + 58;
    J.sx = e.clientX;
    J.sy = e.clientY;
    J.t = performance.now();
    if (Math.hypot(e.clientX - J.cx, e.clientY - J.cy) > 75) {
      J.cx = e.clientX;
      J.cy = e.clientY;
    }
    stick(e);
  } else if (D.id === null) {
    D.id = e.pointerId;
    D.x = D.sx = e.clientX;
    D.y = D.sy = e.clientY;
    D.m = false;
  }
  canvas.setPointerCapture(e.pointerId);
});
const stick = (e) => {
  let x = (e.clientX - J.cx) / 46,
    y = (e.clientY - J.cy) / 46;
  const l = Math.hypot(x, y);
  if (l > 1) {
    x /= l;
    y /= l;
  }
  J.x = l < 0.16 ? 0 : x;
  J.y = l < 0.16 ? 0 : y;
  knob.style.transform = `translate(${x * 36}px,${y * 36}px)`;
};
canvas.addEventListener("pointermove", (e) => {
  if (game.on) return game.move((e.clientX / innerWidth - 0.5) * 2.4);
  if (e.pointerId === J.id) return stick(e);
  if (e.pointerId === D.id) {
    const dx = e.clientX - D.x,
      dy = e.clientY - D.y;
    D.x = e.clientX;
    D.y = e.clientY;
    if (Math.hypot(D.x - D.sx, D.y - D.sy) > 7) D.m = true;
    if (D.m && !open) {
      C.yaw -= dx * 0.0052;
      C.pitch = clamp(C.pitch + dy * 0.0036, -0.18, 0.85);
      C.free = 2.2;
      canvas.classList.add("drag");
    }
  } else if (!touch && started && !ride) {
    const s = onPC(e.clientX, e.clientY);
    canvas.classList.toggle("hot", s !== undefined ? !!s : !!pick(e.clientX, e.clientY).id);
  }
});
const up = (e) => {
  if (e.pointerId === J.id) {
    const tap = performance.now() - J.t < 220 && Math.hypot(e.clientX - J.sx, e.clientY - J.sy) < 8;
    J.id = null;
    J.x = J.y = 0;
    knob.style.transform = "";
    if (tap) tapAt(e);
  } else if (e.pointerId === D.id) {
    D.id = null;
    canvas.classList.remove("drag");
    if (!D.m && e.type === "pointerup") tapAt(e);
  }
};
canvas.addEventListener("pointerup", up);
canvas.addEventListener("pointercancel", up);
canvas.addEventListener(
  "wheel",
  (e) => {
    C.dist = clamp(C.dist + e.deltaY * 0.002, 1.9, 5.4);
  },
  { passive: true },
);
for (const t of ["touchstart", "touchmove", "touchend"]) canvas.addEventListener(t, (e) => e.cancelable && e.preventDefault(), { passive: false });
function tapAt(e) {
  if (ride || (open && $("panel").classList.contains("booking"))) return; /* a half-filled booking only closes with the X or Escape */
  const s = onPC(e.clientX, e.clientY);
  if (s) return go(s);
  if (s === null) return;
  const h = pick(e.clientX, e.clientY);
  if (h.id) {
    if (open && root(h.id) === root(open) && !/^(award|photo|role):/.test(h.id)) return;
    if (open || h.d < 5.2) return go(h.id);
    const q = F.spots.find((q) => q.id === root(h.id));
    if (!q) return;
    route = path(P, q.at);
    after = h.id;
    ringAt(q.at.x, q.at.z);
    return;
  }
  if (open) return close();
  if (h.floor) {
    const t = push({ x: h.floor.x, z: h.floor.z });
    route = path(P, t);
    after = null;
    ringAt(t.x, t.z);
  }
}
const ringAt = (x, z) => {
  ring.position.x = x;
  ring.position.z = z;
  ring.material.opacity = 1;
  ring.scale.setScalar(1.5);
};

/* ---------- every frame ---------- */
const TIPS = [
  [1.2, touch ? `Hi, I'm ${ROBOT}. Use the stick to walk, drag to look.` : `Hi, I'm ${ROBOT}. W A S D to walk, drag to look.`],
  [15, "The round dots are things you can open. Come back to them any time."],
  [32, FLOOR2.open ? "Take the lift. There is more upstairs." : "Tap the trophies to hear their stories."],
  [52, "I'm good at table tennis. Come and check."],
  [76, "Try the moon button. This place looks different at night."],
];
let tip = 0,
  played = 0,
  hi = 0;
const wp = V(0, 0, 0),
  wl = V(0, 0, 0),
  sp = V(0, 0, 0),
  eye = V(0, 0, 0);
function place(el, v, dx = 0, dy = 0) {
  sp.copy(v).project(cam);
  if (sp.z > 1) return false;
  const w = el.offsetWidth,
    x = clamp((sp.x * 0.5 + 0.5) * innerWidth + dx, 8, innerWidth - w - 8),
    y = clamp((0.5 - sp.y * 0.5) * innerHeight + dy, 64, innerHeight - 60);
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  return true;
}
let step = function (dt) {
  T += dt;
  const t = T,
    rm = F.W.room;
  if (night !== nightGoal) {
    night = Math.abs(nightGoal - night) < 0.01 ? nightGoal : night + Math.sign(nightGoal - night) * Math.min(dt / 1.4, 1);
    night = clamp(night, 0, 1);
    U.uMix.value = night * night * (3 - 2 * night);
    lightPeople();
  }
  let mx = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0) + J.x,
    mz = (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0) + J.y;
  const ml = Math.min(1, Math.hypot(mx, mz)),
    live = started && !open && !game.on && !ride;
  let gx = 0,
    gz = 0;
  if (live && ml > 0.05) {
    route = [];
    after = null;
    const a = Math.atan2(mx, mz) + C.yaw,
      s = (K.shift ? 4.7 : 2.9) * ml * (touch && ml > 0.95 ? 1.12 : 1);
    gx = Math.sin(a) * s;
    gz = Math.cos(a) * s;
  } else if (live && route.length) {
    const q = route[0],
      dx = q.x - P.x,
      dz = q.z - P.z,
      d = Math.hypot(dx, dz);
    if (d < 0.12) {
      route.shift();
      if (!route.length && after) {
        const a = after;
        after = null;
        go(a);
      }
    } else {
      const s = 3.3;
      gx = (dx / d) * s;
      gz = (dz / d) * s;
    }
  }
  if (ride) riding(dt);
  else {
    P.vx = damp(P.vx, gx, 11, dt);
    P.vz = damp(P.vz, gz, 11, dt);
    if (live) {
      const n = push({ x: P.x + P.vx * dt, z: P.z + P.vz * dt });
      const rx = (n.x - P.x) / dt,
        rz = (n.z - P.z) / dt;
      P.sp = damp(P.sp, Math.hypot(rx, rz), 14, dt);
      P.x = n.x;
      P.z = n.z;
      if (route.length && P.sp < 0.15 && (P.stuck = (P.stuck || 0) + dt) > 0.6) {
        route = [];
        P.stuck = 0;
        if (after) {
          const a = after;
          after = null;
          go(a);
        }
      }
      if (P.sp > 0.3) P.stuck = 0;
    } else P.sp = damp(P.sp, 0, 14, dt);
    if (Math.hypot(P.vx, P.vz) > 0.35) {
      const a = Math.atan2(P.vx, P.vz);
      P.yaw += wrapA(a - P.yaw) * (1 - Math.exp(-10 * dt));
      C.free = Math.max(0, (C.free || 0) - dt);
      if (!C.free && live) {
        const e = wrapA(P.yaw + Math.PI - C.yaw);
        if (Math.abs(e) < 2.5) C.yaw += e * (1 - Math.exp(-(route.length ? 1.7 : 1.1) * dt));
        C.pitch = damp(C.pitch, 0.2, 0.8, dt);
      }
    }
    if (shut > 0 && P.z < rm.z1 - 1.2) {
      shut = Math.max(0, shut - dt * 1.1);
      lift.open(ez(shut));
    }
  }
  boy.root.position.set(P.x, 0, P.z);
  boy.root.rotation.y = P.yaw;
  if (boy.update(dt, P.sp, t) && started) S.fx.step();
  blob.position.x = P.x;
  blob.position.z = P.z;
  light(P.x, P.z);
  /* camera */
  if (ride) {
    /* set by the lift */
  } else if (game.on) game.cam(wp, wl, portrait);
  else if (C.focus) {
    wp.copy(C.focus.pos);
    wl.copy(C.focus.look);
    if (!calm) {
      wp.x += 0.04 * Math.sin(t * 0.5);
      wp.y += 0.025 * Math.sin(t * 0.7);
    }
  } else if (!started) {
    const a = calm ? 0.35 : 0.35 + 0.22 * Math.sin(t * 0.16);
    wp.set(5.3 + 0.9 * Math.sin(t * 0.11), 1.45, 5.9);
    wl.set(-3.2 + a * 2, 1.35, -3.4);
    if (portrait) {
      wp.set(4.0 + 0.6 * Math.sin(t * 0.11), 1.7, 5.6);
      wl.set(1.25, -0.42, 0.9);
    }
  } else {
    wl.set(P.x, 1.22, P.z);
    const cp = Math.cos(C.pitch),
      dx = Math.sin(C.yaw) * cp,
      dy = Math.sin(C.pitch),
      dz = Math.cos(C.yaw) * cp;
    let d = C.dist + (portrait ? 0.7 : 0);
    const lim = (o, v, a, b) => {
      if (v > 1e-4) d = Math.min(d, (b - o) / v);
      else if (v < -1e-4) d = Math.min(d, (a - o) / v);
    };
    lim(wl.x, dx, rm.x0 + 0.25, rm.x1 - 0.32);
    lim(wl.z, dz, rm.z0 + 0.35, rm.z1 - 0.28);
    lim(wl.y, dy, 0.25, rm.h - 0.3);
    d = Math.max(d, 0.35);
    C.d = Math.min(damp(C.d ?? d, d, 5, dt), d + 0.02);
    wp.set(wl.x + dx * C.d, wl.y + dy * C.d + 0.1, wl.z + dz * C.d);
    wl.y += 0.08;
  }
  const kk = ride ? (ride.ph === "in" ? 4.5 : 14) : game.on || C.focus ? 4.2 : !started ? 1.5 : 9;
  if (C.jump) {
    C.pos.copy(wp);
    C.look.copy(wl);
    C.jump = 0;
  }
  C.pos.lerp(wp, 1 - Math.exp(-kk * dt));
  C.look.lerp(wl, 1 - Math.exp(-kk * dt));
  cam.position.copy(C.pos);
  cam.lookAt(C.look);
  const pan = open && !$("panel").hidden,
    tx = pan && !portrait ? 0.2 : 0,
    ty = pan && portrait ? 0.25 : 0;
  C.sx = damp(C.sx, tx, 5, dt);
  C.sy = damp(C.sy, ty, 5, dt);
  if (C.sx > 0.002 || C.sy > 0.002) cam.setViewOffset(innerWidth, innerHeight, C.sx * innerWidth, C.sy * innerHeight, innerWidth, innerHeight);
  else if (cam.view?.enabled) cam.clearViewOffset();
  cam.updateMatrixWorld();
  const cd = Math.hypot(C.pos.x - P.x, C.pos.z - P.z);
  boy.root.visible = blob.visible = !game.on && !C.focus && (cd > 0.75 || !started);
  /* guide */
  if (ride) {
    bro.root.visible = true;
    if (ride.ph === "in") {
      bro.root.position.x = damp(bro.root.position.x, P.x + 0.75, 3.4, dt);
      bro.root.position.z = damp(bro.root.position.z, P.z - 0.1, 3.4, dt);
    } else if (ride.ph === "out") bro.root.position.z = damp(bro.root.position.z, P.z + 0.3, 3, dt);
    bro.root.position.y = 1.36 + 0.04 * Math.sin(t * 1.9);
    bro.root.rotation.y = Math.atan2(C.pos.x - bro.root.position.x, C.pos.z - bro.root.position.z);
  } else if (!game.on) {
    const a = P.yaw + 2.2,
      bx = P.x + Math.sin(a) * 0.62,
      bz = P.z + Math.cos(a) * 0.62;
    const b = bro.root;
    b.visible = !C.focus;
    b.position.x = damp(b.position.x, bx, 3.2, dt);
    b.position.z = damp(b.position.z, bz, 3.2, dt);
    b.position.y = 1.32 + 0.05 * Math.sin(t * 1.9);
    b.rotation.y = Math.atan2(C.pos.x - b.position.x, C.pos.z - b.position.z);
    b.rotation.z = 0.06 * Math.sin(t * 1.3);
  } else {
    bro.root.visible = true;
    light(6.6, 1.1);
  }
  bro.blink(t);
  if (F.n === 1) game.update(dt, t);
  conf.update(dt, t);
  out.update(t);
  if (ring.material.opacity > 0) {
    ring.material.opacity = Math.max(0, ring.material.opacity - dt * 1.1);
    ring.scale.setScalar(damp(ring.scale.x, 1, 9, dt));
  }
  /* screens and clients of this floor */
  if (F.n === 1) pc.update(dt, open && root(open) === "computer");
  else
    for (const id in tv) {
      if (!people[id]) {
        tv[id].update(dt);
        continue;
      }
      const cl = open === id,
        dist = Math.hypot(people[id][0].root.position.x + 1.1 - P.x, people[id][0].root.position.z - P.z);
      if (cl) eye.copy(cam.position);
      else eye.set(P.x, 1.3, P.z);
      people[id].forEach((p) => p.update(dt, t, cl || dist < 4.6 ? eye : null));
      tv[id].update(dt);
    }
  talking(dt);
  /* what is close */
  let bd = 1.75,
    nn = null;
  for (const s of F.spots) {
    const d = Math.hypot(s.at.x - P.x, s.at.z - P.z);
    s.s.position.y = s.y + 0.045 * Math.sin(t * 2.2 + s.at.x);
    s.s.visible = started && !open && !game.on && !ride;
    const cd = s.s.position.distanceTo(C.pos);
    s.s.scale.setScalar(clamp(cd * 0.036, 0.1, 0.3));
    if (d < bd && (s.id !== "lift" || Math.cos(C.yaw) < -0.1)) {
      bd = d;
      nn = s;
    }
  }
  near = live && $("map").hidden ? nn : null;
  const tag = $("tag");
  if (near) {
    const again = seen.has(near.id);
    if (tag.dataset.id !== near.id + again) {
      tag.dataset.id = near.id + again;
      tag.innerHTML = `<kbd>E</kbd><span>${esc(near.name)}${again ? "<small>Open again</small>" : ""}</span>`;
      $("act").textContent =
        { contact: "Pick up", pingpong: "Play", music: S.on ? "Stop" : "Play", lift: "Get in", clientA: "Talk", clientB: "Talk", seat: "Sit down" }[
          near.id
        ] || "Open";
    }
    tag.hidden = false;
    $("act").hidden = false;
    if (!place(tag, near.s.position, 18, -20)) tag.hidden = true;
  } else {
    tag.hidden = true;
    $("act").hidden = true;
    tag.dataset.id = "";
  }
  if (!started && !calm && (hi += dt) > 6) {
    hi = 0;
    boy.wave();
  }
  if (live) {
    played += dt;
    if (tip < TIPS.length && played > TIPS[tip][0]) {
      if (!TEST) say(TIPS[tip][1]);
      tip++;
    }
  }
  const bb = $("bubble");
  if (!bb.hidden) {
    if (!live) bb.style.opacity = 0;
    else {
      bb.style.opacity = 1;
      sp.copy(bro.root.position);
      sp.y += 0.24;
      place(bb, sp.clone(), 6, -bb.offsetHeight);
    }
  }
};
let acc = 0,
  fr = 0;
const stat = { fps: 0 };
function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000;
  last = now;
  const dt = clamp(raw, 0.001, 0.05);
  step(dt);
  mirror();
  R.render(scene, cam);
  if (raw < 0.25 && !ride) {
    acc += raw;
    if (++fr === 50) {
      stat.fps = 50 / acc;
      if (!TEST && started) {
        if (stat.fps < 46) {
          if (MR.on) MR.on = false;
          else if (scale > 0.55) {
            scale *= 0.86;
            size();
          }
        } else if (stat.fps > 57 && scale < 0.95 && !stat.locked) {
          scale = Math.min(1, scale * 1.08);
          stat.up = (stat.up || 0) + 1;
          if (stat.up > 3) stat.locked = true;
          size();
        }
      }
      acc = fr = 0;
    }
  }
}

/* ---------- start ---------- */
await loadFloor(1);
$("el").textContent = "Getting the light right";
await new Promise((r) => setTimeout(r, 30));
boy.root.position.set(P.x, 0, P.z);
if (Q.has("night")) {
  await nightMap(FL[1]);
  night = nightGoal = 1;
  U.uMix.value = 1;
  btns();
}
activate(1);
light(P.x, P.z);
S.prepare();
await pc.ready();
list();
performance.mark("a");
{
  R.setRenderTarget(TINY);
  const j = [R.compileAsync(scene, cam)];
  R.setRenderTarget(null);
  j.push(R.compileAsync(scene, cam));
  await Promise.all(j).catch(() => {});
}
performance.mark("b");
warmAll();
const FIRSTP = PROJECTS[0] ? "project:" + PROJECTS[0].id : "computer";
show(FIRSTP); /* paint labels, panel, menu and bubbles once, too faint to see: the first paint of their shadows costs 0.1 s */
const ui = ["hud", "tag", "act", "say", "toast", "bubble", "map", "panel"].map($),
  was = ui.map((e) => e.hidden);
ui.forEach((e) => {
  e.hidden = false;
  e.style.opacity = 0.004;
  e.style.pointerEvents = "none";
});
$("tag").innerHTML = "<kbd>E</kbd><span>The computer<small>Open again</small></span>";
$("toast").textContent = "Music on";
$("bubble").textContent = "Hi";
$("say").firstElementChild.textContent = "Hi";
pc.show(FIRSTP);
pc.update(0.5, true);
R.render(scene, cam);
await Promise.all([...$("panel").querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
ui.forEach((e, i) => {
  e.hidden = was[i];
  e.style.opacity = e.style.pointerEvents = "";
});
hide();
pc.show("computer");
performance.mark("c");
booted = true;
C.jump = 1;
$("bar").style.transform = "scaleX(1)";
$("el").textContent = "Walk in";
$("enter").disabled = false;
bro.root.position.set(P.x - 0.6, 1.3, P.z);
boy.wave();
requestAnimationFrame((n) => {
  last = n;
  loop(n);
});
function enter() {
  started = true;
  C.yaw = 0.33;
  $("intro").classList.add("off");
  setTimeout(() => ($("intro").hidden = true), 900);
  $("hud").hidden = false;
  boy.wave();
  S.unlock();
  if (!TEST && !touch && FLOOR2.open) {
    settled()
      .then(() => loadFloor(2))
      .then(list);
  }
  canvas.tabIndex = -1;
  $("enter").blur();
}
$("enter").onclick = () => {
  enter();
  S.toggle(true);
  btns();
};
if (TEST)
  window.__o = {
    THREE,
    P,
    C,
    U,
    R,
    MR,
    scene,
    cam,
    go,
    ask,
    close,
    play,
    quit,
    game,
    enter,
    stat,
    takeLift,
    loadFloor,
    activate,
    people,
    tv,
    pc,
    lift,
    S,
    seen,
    FL,
    floor: () => F.n,
    riding: () => ride && { ph: ride.ph, t: ride.t, ok: ride.ok },
    open: () => open,
    night: async (v) => {
      nightGoal = v;
      await nightMap(F);
      night = v;
      U.uMix.value = v;
      scene.environment = snap(v);
      lightPeople();
    },
    view: (a, b, f) => {
      step = () => {
        cam.clearViewOffset();
        cam.position.set(...a);
        cam.lookAt(...b);
        if (f) cam.fov = f;
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
      };
    },
    info: () => ({
      calls: R.info.render.calls,
      tris: R.info.render.triangles,
      tex: R.info.memory.textures,
      fps: Math.round(stat.fps),
      scale,
      mirror: MR.on,
    }),
  };
