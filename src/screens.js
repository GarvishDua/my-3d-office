/* Live screens: the desk computer and the two big TVs upstairs. Drawn on a small canvas, only when something changes. */
import * as THREE from "three";
import { ACCENT, FIRST, PROJECTS, file, picture } from "./content.js";
import { F, art, contain, cover, fit, initials, letters, para, rr } from "./draw.js";
const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3,
  got = {};
/* the picture if it is here, false if there is none, undefined while it loads */
const pic = (n, cb) => {
  if (!n) return false;
  if (n in got) return got[n];
  picture(n).then((i) => {
    got[n] = i || false;
    cb?.();
  });
  return undefined;
};
function screen(w, h, W, H) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d"),
    t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xe9e9e9 }));
  return { c, g, t, m };
}

export function makePC() {
  const W = 1024,
    H = 512,
    { g, t, m } = screen(1.38, 0.69, W, H),
    grid = PROJECTS.length > 3;
  let at = "computer",
    from = "computer",
    k = 1,
    dirty = true,
    hot = null,
    time = 0,
    spots = [];
  const wake = () => (dirty = true),
    isHot = (id) => hot === id,
    btn = (id, x, y, w, h) => spots.push({ id, x, y, w, h });
  const wall = () => {
    const q = g.createLinearGradient(0, 0, W, H);
    q.addColorStop(0, "#1b1233");
    q.addColorStop(0.5, "#3a1c3f");
    q.addColorStop(1, "#a14a34");
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
  };
  const bar = (s) => {
    g.fillStyle = "rgba(10,8,18,.55)";
    g.fillRect(0, 0, W, 40);
    g.fillStyle = "#fff";
    fit(g, FIRST.toLowerCase() + "OS", 400, 500, 20);
    g.fillText(FIRST.toLowerCase() + "OS", 20, 27);
    g.textAlign = "right";
    fit(g, s, 520, 300, 18);
    g.fillText(s, W - 20, 27);
    g.textAlign = "left";
  };
  const shot = (n, x, y, w, h, r, i, pan = 0) => {
    const q = pic(n, wake);
    if (q) cover(g, q, x, y, w, h, r, pan);
    else if (q === false) art(g, i, x, y, w, h, r);
    else {
      g.fillStyle = "#181420";
      rr(g, x, y, w, h, r);
      g.fill();
    }
  };
  function home() {
    wall();
    bar(PROJECTS.length > 6 ? `Pick a project. All ${PROJECTS.length} are in the list` : "Pick a project");
    g.fillStyle = "#fff";
    g.font = F(600, grid ? 42 : 56);
    g.fillText("My projects", 40, grid ? 92 : 112);
    if (!PROJECTS.length) {
      g.font = F(300, 26);
      g.fillText("The first one is on its way.", 42, 160);
    }
    const n = Math.min(3, PROJECTS.length),
      left = grid ? 40 : 40 + ((3 - n) * 320) / 2;
    PROJECTS.slice(0, 6).forEach((p, i) => {
      const id = "project:" + p.id,
        x = left + (i % 3) * 320,
        h = isHot(id),
        hh = grid ? 186 : 322,
        y0 = grid ? 112 + Math.floor(i / 3) * 197 : 150,
        y = h ? y0 - (grid ? 4 : 8) : y0;
      g.fillStyle = h ? "#fff" : "rgba(255,255,255,.94)";
      rr(g, x, y, 304, hh, grid ? 18 : 22);
      g.fill();
      shot(p.pictures[0], x + 12, y + 12, 280, grid ? 122 : 176, 14, i);
      g.fillStyle = "#1c1512";
      if (grid) {
        fit(g, p.name, 270, 600, 26);
        g.fillText(p.name, x + 18, y + 165);
      } else {
        fit(g, p.name, 268, 600, 32);
        g.fillText(p.name, x + 18, y + 228);
        g.fillStyle = "#4b423c";
        para(g, p.short, x + 18, y + 240, 268, 74, 300, 19);
      }
      btn(id, x, y0 - 8, 304, hh + 8);
    });
  }
  function project(id) {
    const ix = PROJECTS.findIndex((q) => "project:" + q.id === id),
      p = PROJECTS[ix];
    if (!p) return home();
    const all = p.pictures,
      n = Math.floor(time / 4.2) % all.length,
      u = (time % 4.2) / 4.2;
    wall();
    bar(p.name);
    const a = ease(k);
    g.save();
    g.translate(0, (1 - a) * 46);
    g.globalAlpha = a;
    g.fillStyle = "#faf4ea";
    rr(g, 28, 56, W - 56, H - 80, 22);
    g.fill();
    const top = [p.kind, p.year].filter(Boolean).join(", ");
    g.fillStyle = ACCENT;
    fit(g, top, 340, 500, 19);
    g.fillText(top, 56, 98);
    g.fillStyle = "#1c1512";
    fit(g, p.name, 340, 600, 50);
    g.fillText(p.name, 54, 146);
    g.fillStyle = "#3b332e";
    let y = para(g, p.short, 56, 162, 334, 112, 300, 21) + 20,
      x = 56;
    g.font = F(500, 17);
    for (const s of p.tools.slice(0, 6)) {
      const w = Math.min(336, g.measureText(s).width + 24);
      if (x + w > 392) {
        x = 56;
        y += 38;
      }
      if (y > 384) break;
      g.strokeStyle = "rgba(28,21,18,.25)";
      g.lineWidth = 1.5;
      rr(g, x, y - 6, w, 30, 15);
      g.stroke();
      g.fillStyle = "#1c1512";
      g.fillText(s, x + 12, y + 15, w - 24);
      x += w + 8;
    }
    const b = (id, s, x, w, f) => {
      const h = isHot(id);
      g.fillStyle = f ? ACCENT : h ? "#1c1512" : "#fff";
      rr(g, x, 422, w, 46, 23);
      g.fill();
      if (f && h) {
        g.fillStyle = "rgba(0,0,0,.18)";
        g.fill();
      }
      if (!f) {
        g.strokeStyle = "#1c1512";
        g.lineWidth = 2;
        g.stroke();
      }
      g.fillStyle = f || h ? "#fff" : "#1c1512";
      g.font = F(500, 20);
      g.textAlign = "center";
      g.fillText(s, x + w / 2, 452);
      g.textAlign = "left";
      btn(id, x, 418, w, 54);
    };
    if (p.link) b("live:" + p.id, "Open it", 56, 130, 1);
    b("computer", "All projects", p.link ? 198 : 56, 150, 0);
    shot(all[n], 424, 76, 548, 390, 14, ix, 0.5 - 0.5 * Math.cos(Math.min(1, u * 1.15) * Math.PI));
    if (all.length > 1) {
      if (u > 0.88 || u < 0.06) {
        g.globalAlpha = a * (u > 0.88 ? (u - 0.88) / 0.12 : 1 - u / 0.06);
        g.fillStyle = "#181420";
        rr(g, 424, 76, 548, 390, 14);
        g.fill();
      }
      g.globalAlpha = a;
      all.forEach((_, i) => {
        g.fillStyle = i === n ? ACCENT : "rgba(255,255,255,.75)";
        g.beginPath();
        g.arc(698 + (i - (all.length - 1) / 2) * 20, 450, 5.5, 0, 7);
        g.fill();
      });
    }
    g.restore();
  }
  const draw = () => {
    spots = [];
    at === "computer" ? home() : project(at);
    if (k < 1 && at === "computer" && from !== at) {
      g.globalAlpha = 1 - ease(k);
      g.fillStyle = "#1b1233";
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
    }
    t.needsUpdate = true;
  };
  let acc = 0;
  return {
    mesh: m,
    ready: async () => {
      await Promise.all(
        PROJECTS.flatMap((p) => p.pictures)
          .filter(Boolean)
          .map(async (n) => (got[n] = (await picture(n)) || false)),
      );
      draw();
    },
    show(id) {
      if (id === at) return;
      from = at;
      at = id.startsWith("project") ? id : "computer";
      k = 0;
      time = 0;
      hot = null;
      dirty = true;
    },
    get at() {
      return at;
    },
    hover(u, v) {
      const x = u * W,
        y = (1 - v) * H,
        s = spots.find((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h),
        id = s ? s.id : null;
      if (id !== hot) {
        hot = id;
        dirty = true;
      }
      return id;
    },
    update(dt, live) {
      acc += dt;
      if (k < 1) {
        k = Math.min(1, k + dt / 0.4);
        dirty = true;
      }
      if (live && at !== "computer") {
        time += dt;
        if (acc > 1 / 30) dirty = true;
      }
      if (dirty) {
        dirty = false;
        acc = 0;
        draw();
      }
    },
  };
}

/* A big TV: the logo while nobody asks, then whatever the answer wants to show */
export function makeTV(client) {
  const W = 1024,
    H = 576,
    { g, t, m } = screen(2.4, 1.35, W, H),
    LOGO = {};
  let on = LOGO,
    time = 0,
    dirty = true,
    acc = 0,
    video = null,
    vt = null;
  const wake = () => (dirty = true);
  const fill = (c) => {
      g.fillStyle = c;
      g.fillRect(0, 0, W, H);
    },
    L = (x) => (Array.isArray(x) ? x : []).filter(Boolean).map((v) => (Array.isArray(v) ? v.map(String) : String(v)));
  const head = (s, c) => {
    if (!s) return;
    g.fillStyle = c;
    fit(g, s, W - 96, 600, 42);
    g.fillText(s, 48, 76);
  };
  const logo = () => {
    fill("#fbf3ea");
    if (!client) {
      art(g, 3, 0, 0, W, H);
      g.fillStyle = "#fff";
      para(g, "This corner is free", 60, 70, 700, 200, 600, 84, { lh: 1 });
      return;
    }
    const i = pic(client.logo, wake);
    if (i) contain(g, i, 212, 70, 600, 280);
    else if (i === false) letters(g, initials(client.name), 412, 110, 200, 200, 48);
    g.fillStyle = "#212b38";
    para(g, client.name, 112, 372, 800, 70, 600, 52, { align: "center" });
    g.globalAlpha = 0.8;
    para(g, client.kind, 112, 446, 800, 80, 300, 32, { align: "center" });
    g.globalAlpha = 1;
  };
  const steps = (s) => {
    const X = L(s.steps).slice(0, 8),
      n = X.length,
      two = n > 4;
    fill("#14161d");
    g.fillStyle = "rgba(255,255,255,.07)";
    for (let y = 16; y < H; y += 28) for (let x = 16; x < W; x += 28) g.fillRect(x, y, 2, 2);
    head(s.title, "#fff");
    const gap = two ? 255 : Math.min(300, 1020 / Math.max(n, 1)),
      P = X.map((_, i) => (!two ? [512 + (i - (n - 1) / 2) * gap, 300] : i < 4 ? [130 + i * 255, 190] : [895 - (i - 4) * 255, 408])),
      q = (time % (n * 1.25 + 2.3)) / 1.25;
    g.lineWidth = 5;
    g.lineCap = "round";
    for (let i = 0; i < n - 1; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1],
        bend = two && i === 3;
      g.beginPath();
      g.moveTo(a, b);
      bend ? g.bezierCurveTo(a + 90, b + 60, c + 90, d - 60, c, d) : g.lineTo(c, d);
      g.strokeStyle = q > i + 0.55 ? ACCENT : "#3a3f4d";
      g.stroke();
      const u = (q - i - 0.55) / 0.45;
      if (u > 0 && u < 1 && !bend) {
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(a + (c - a) * u, b, 8, 0, 7);
        g.fill();
      }
    }
    X.forEach((s, i) => {
      const [x, y] = P[i],
        lit = q >= i,
        act = lit && q < i + 0.55,
        ok = q > i + 0.55;
      g.save();
      g.translate(x, y);
      if (act) g.scale(1.08, 1.08);
      g.fillStyle = "#262a35";
      rr(g, -46, -46, 92, 92, 24);
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = act ? ACCENT : ok ? "#41c98a" : "#4a5060";
      g.stroke();
      g.fillStyle = lit ? "#fff" : "#8d94a5";
      g.font = F(600, 44);
      g.textAlign = "center";
      g.fillText(String(i + 1), 0, 16);
      if (ok) tick(44, -40, 15);
      g.restore();
      g.fillStyle = "#fff";
      para(g, s, x - gap / 2 + 12, y + 58, gap - 24, 66, 500, 25, { align: "center", lh: 1.15 });
    });
  };
  const tick = (x, y, r, c = "#41c98a") => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.strokeStyle = "#fff";
    g.lineWidth = r * 0.28;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - r * 0.45, y);
    g.lineTo(x - r * 0.1, y + r * 0.38);
    g.lineTo(x + r * 0.5, y - r * 0.4);
    g.stroke();
  };
  const checks = (s) => {
    const X = L(s.checklist).slice(0, 6),
      n = X.length,
      q = (time % (n * 0.85 + 3.6)) / 0.85,
      d = Math.min(n, Math.floor(q)),
      h = Math.min(84, 408 / Math.max(n, 1));
    fill("#f6f1e8");
    head(s.title || "Checklist", "#1c1512");
    g.fillStyle = "#e3d9c9";
    rr(g, 48, 102, W - 96, 12, 6);
    g.fill();
    g.fillStyle = "#3f8f5b";
    rr(g, 48, 102, Math.max(12, ((W - 96) * Math.min(n, q)) / Math.max(n, 1)), 12, 6);
    g.fill();
    X.forEach((c, i) => {
      const y = 138 + i * h,
        b = h - 12,
        ok = d > i,
        run = !ok && q > i;
      g.fillStyle = "#fff";
      rr(g, 48, y, W - 96, b, 14);
      g.fill();
      if (ok) tick(84, y + b / 2, 17, "#3f8f5b");
      else {
        g.lineWidth = 5;
        g.strokeStyle = run ? ACCENT : "#d8cebd";
        g.beginPath();
        const z = run ? time * 7 : 0;
        g.arc(84, y + b / 2, 14, z, z + (run ? 4.3 : 6.3));
        g.stroke();
      }
      g.fillStyle = "#1c1512";
      const z = fit(g, c, W - 230, 500, 28);
      g.fillText(c, 122, y + b / 2 + z * 0.35);
    });
  };
  const numbers = (s) => {
    const X = L(s.numbers).slice(0, 3),
      w = (W - 96) / Math.max(1, X.length),
      a = ease(time / 0.7);
    fill("#14161d");
    head(s.title, "#fff");
    g.globalAlpha = a;
    X.forEach((x, i) => {
      const [n, l] = Array.isArray(x) ? x : [x, ""],
        cx = 48 + w * i;
      g.fillStyle = "#ffce7a";
      g.textAlign = "center";
      fit(g, n, w - 40, 600, 130);
      g.fillText(n, cx + w / 2, 330 + (1 - a) * 30);
      g.textAlign = "left";
      g.fillStyle = "#fff";
      para(g, l, cx + 16, 366, w - 32, 120, 300, 34, { align: "center" });
    });
    g.globalAlpha = 1;
  };
  const image = (s) => {
    fill("#14161d");
    const i = pic(s.picture, wake);
    if (i) contain(g, i, 0, 0, W, H);
    else if (i === false) art(g, 2, 0, 0, W, H);
  };
  const said = (s) => {
    const q = typeof s.quote === "string" ? { text: s.quote, name: s.name, role: s.role } : s.quote;
    fill("#f6efe3");
    g.fillStyle = ACCENT;
    g.font = F(600, 220);
    g.fillText("“", 50, 190);
    g.fillStyle = "#1c1916";
    const y = para(g, q.text, 70, 140, W - 140, 300, 500, 56, { lh: 1.22, min: 0.5 });
    g.globalAlpha = 0.8;
    para(g, [q.name, q.role].filter(Boolean).join(", "), 72, y + 18, W - 144, 60, 300, 32);
    g.globalAlpha = 1;
  };
  const draw = () => {
      on.steps ? steps(on) : on.checklist ? checks(on) : on.numbers ? numbers(on) : on.picture ? image(on) : on.quote ? said(on) : logo();
      t.needsUpdate = true;
    },
    moves = () => on.steps || on.checklist || (on.numbers && time < 0.8);
  return {
    mesh: m,
    get mode() {
      return Object.keys(on).find((k) => k !== "title") || "logo";
    },
    play(x) {
      x ||= LOGO;
      if (x === on) return;
      on = x;
      time = 0;
      dirty = true;
      if (x.video) {
        video ??= Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "auto" });
        if (/^https?:/.test(x.video)) video.crossOrigin = "anonymous";
        video.setAttribute("playsinline", "");
        video.src = file(x.video);
        if (!vt) {
          vt = new THREE.VideoTexture(video);
          vt.colorSpace = THREE.SRGBColorSpace;
          vt.generateMipmaps = false;
          vt.minFilter = THREE.LinearFilter;
        }
        const go = () => {
          if (on === x) {
            m.material.map = vt;
            m.material.needsUpdate = true;
          }
        };
        video.requestVideoFrameCallback ? video.requestVideoFrameCallback(go) : video.addEventListener("playing", go, { once: true });
        video.play().catch(() => {});
      } else {
        video?.pause();
        if (m.material.map !== t) m.material.map = t;
      }
    },
    stop() {
      this.play(LOGO);
    },
    update(dt) {
      if (moves()) {
        time += dt;
        acc += dt;
        if (acc > 1 / 30) {
          acc = 0;
          dirty = true;
        }
      }
      if (dirty && (!on.video || m.material.map === t)) {
        dirty = false;
        draw();
      }
    },
  };
}
