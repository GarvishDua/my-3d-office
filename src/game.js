import * as THREE from "three";
import { bake } from "./mats.js";
import { fx } from "./audio.js";
import { ROBOT } from "./content.js";
import { e as esc } from "./panels.js";
/* Table tennis against the robot. The ball flies on real arcs: every hit picks where it lands and how fast. First to 5. */
const TX = 6.6,
  TZ = 1.1,
  HL = 1.37,
  HW = 0.7625,
  TY = 0.775,
  G = -7.2,
  WIN = 5,
  EP = HL + 0.22;
export function makeGame({ scene, bro, onQuit, best }) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);
  const el = document.getElementById("game");
  const bat = (c) => {
    const g = new THREE.Group(),
      a = bake(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }), "dyn"),
      w = bake(new THREE.MeshStandardMaterial({ color: "#c8955a", roughness: 0.6 }), "dyn");
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.016, 30), a);
    d.rotation.z = Math.PI / 2;
    const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.075, 4, 10), w);
    h.position.y = -0.125;
    g.add(d, h);
    return g;
  };
  const me = bat("#d0261c"),
    it = bat("#20242c"),
    ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 18, 12), new THREE.MeshBasicMaterial({ color: "#fff3df" })),
    sh = new THREE.Mesh(
      new THREE.CircleGeometry(0.03, 18),
      new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.4, depthWrite: false }),
    );
  sh.rotation.x = -Math.PI / 2;
  root.add(me, it, ball, sh);
  const p = new THREE.Vector3(),
    v = new THREE.Vector3();
  let on = false,
    sc = [0, 0],
    rally = 0,
    top = best(),
    state = "wait",
    wait = 0,
    dir = 1,
    bz = 0,
    lastZ = 0,
    vz = 0,
    rz = 0,
    aim = 0,
    bounced = false,
    miss = false,
    first = true,
    swing = [0, 0];
  const hud = () =>
    (el.innerHTML = `<div class="sc">${sc[0]} : ${sc[1]}<small>You vs ${esc(ROBOT)}. Rally ${rally}, best ${top}</small></div><button class="q" data-quit>Leave table</button>`);
  const msg = (h) => {
    const d = document.createElement("div");
    d.className = "msg";
    d.innerHTML = h;
    el.append(d);
    return d;
  };
  /* send the ball so it lands at (tx, tz) after T seconds */
  const shoot = (tx, tz, T) => {
    v.set((tx - p.x) / T, (TY + 0.024 - p.y - 0.5 * G * T * T) / T, (tz - p.z) / T);
    bounced = false;
  };
  const serve = () => {
    rally = 0;
    first = true;
    miss = false;
    dir = 1;
    p.set(-EP, TY + 0.25, rz);
    shoot(HL * 0.52, (Math.random() - 0.5) * 0.6, 0.62);
    fx.bat();
    state = "play";
    swing[1] = 1;
    hud();
  };
  const point = (w) => {
    sc[w]++;
    w ? fx.lose() : fx.win();
    if (rally > top) {
      top = rally;
      best(top);
    }
    hud();
    if (sc[w] >= WIN) {
      state = "end";
      const t = w ? esc(ROBOT) + " wins this one" : "You beat my robot";
      msg(
        `<b>${t}</b>${sc[0]} : ${sc[1]}. Your best rally is ${top} hits.<div class="row"><button class="go" data-again>Play again</button><button class="go alt" data-share>Challenge a friend</button></div>`,
      );
    } else {
      state = "wait";
      wait = 1.05;
    }
  };
  const speed = () => Math.max(0.36, 0.7 - rally * 0.017);
  function sim(dt) {
    p.addScaledVector(v, dt);
    p.y += 0.5 * G * dt * dt;
    v.y += G * dt;
    const over = Math.abs(p.x) < HL + 0.02 && Math.abs(p.z) < HW + 0.02;
    if (over && p.y < TY + 0.024 && v.y < 0) {
      if (bounced) return;
      p.y = TY + 0.024;
      v.y = 2.15 + rally * 0.008;
      bounced = true;
      fx.table();
    }
    if (dir > 0 && p.x >= EP) {
      if (Math.abs(p.z - bz) < 0.17 && p.y > 0.35) {
        rally++;
        first = false;
        swing[0] = 1;
        fx.bat();
        p.x = EP;
        const a = THREE.MathUtils.clamp((p.z - bz) * 2.6 + vz * 0.11, -1, 1),
          T = speed();
        const tz = a * (HW - 0.1);
        shoot(-HL * (0.5 + 0.25 * Math.random()), tz, T);
        dir = -1;
        const hard = Math.abs(tz - rz) * 0.5 + rally * 0.012;
        miss = Math.random() < 0.03 + hard * 0.5;
        aim = tz + (tz - p.z) * 0.75;
        hud();
      } else if (p.x > EP + 0.55) point(1);
    }
    if (dir < 0 && p.x <= -EP) {
      if (!miss) {
        swing[1] = 1;
        fx.bat(0.8);
        p.x = -EP;
        const T = speed();
        shoot(HL * (0.45 + 0.3 * Math.random()), (Math.random() * 2 - 1) * Math.min(HW - 0.12, 0.3 + rally * 0.03), T);
        dir = 1;
      } else if (p.x < -EP - 0.5) point(0);
    }
    if (p.y < 0.03) {
      p.y = 0.03;
      v.y *= -0.6;
    }
  }
  return {
    get on() {
      return on;
    },
    start() {
      on = true;
      root.visible = true;
      sc = [0, 0];
      rally = 0;
      state = "wait";
      wait = 1.3;
      el.hidden = false;
      hud();
      const m = msg(`<b>First to 5</b>Move your finger or mouse left and right. Hit with the edge of the bat to aim wide.`);
      setTimeout(() => m.remove(), 2600);
    },
    stop() {
      on = false;
      root.visible = false;
      el.hidden = true;
      el.innerHTML = "";
    },
    again() {
      this.start();
    },
    top: () => top,
    move(n) {
      bz = THREE.MathUtils.clamp(-n * 1.0, -1.05, 1.05);
    },
    cam: (pos, look, portrait) => {
      pos.set(TX + HL + (portrait ? 1.7 : 1.4), portrait ? 1.95 : 1.62, TZ + bz * 0.1);
      look.set(TX - 0.5, portrait ? 0.5 : 0.72, TZ);
    },
    update(dt, t) {
      if (!on) return;
      vz = THREE.MathUtils.lerp(vz, (bz - lastZ) / Math.max(dt, 1e-3), 0.35);
      lastZ = bz;
      if (state === "wait" && (wait -= dt) < 0) serve();
      if (state === "play") {
        const n = 4;
        for (let i = 0; i < n && state === "play"; i++) sim(dt / n);
      }
      const goal = dir < 0 && state === "play" ? (miss ? aim * 0.45 : aim) : Math.sin(t) * 0.12;
      rz += (goal - rz) * Math.min(1, dt * 9);
      if (state === "wait") p.set(-EP, TY + 0.25, rz);
      swing[0] *= Math.exp(-dt * 9);
      swing[1] *= Math.exp(-dt * 9);
      ball.position.set(TX + p.x, p.y, TZ + p.z);
      const tb = Math.abs(p.x) < HL && Math.abs(p.z) < HW;
      sh.position.set(TX + p.x, tb ? TY + 0.004 : 0.012, TZ + p.z);
      sh.scale.setScalar(1 + (p.y - (tb ? TY : 0)) * 0.9);
      const hy = (d) => (dir === d && state === "play" ? THREE.MathUtils.clamp(p.y, 0.8, 1.15) : 0.95);
      me.position.set(TX + EP + 0.05 - swing[0] * 0.12, THREE.MathUtils.lerp(me.position.y, hy(1), 0.25), TZ + bz);
      me.rotation.set(-0.5 - bz * 0.3, 0, swing[0] * 0.5);
      it.position.set(TX - EP - 0.05 + swing[1] * 0.12, THREE.MathUtils.lerp(it.position.y, hy(-1), 0.25), TZ + rz);
      it.rotation.set(0.4 - rz * 0.3, 0, -swing[1] * 0.5);
      bro.root.position.lerp(new THREE.Vector3(TX - EP - 0.42, 1.28 + 0.03 * Math.sin(t * 2), TZ + rz * 0.85 - 0.12), Math.min(1, dt * 8));
      bro.root.rotation.set(0, Math.PI / 2 - rz * 0.3, 0);
    },
    auto(k = 1) {
      if (dir > 0) bz += (p.z - bz) * k;
    },
    dbg: () => ({ sc, rally, state, x: p.x, y: p.y, z: p.z, bz }),
  };
}
