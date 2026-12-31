/* Every sign, plate, board and framed photo in the office, drawn from my-office.js when the page opens. */
import {
  ACCENT,
  AWARDS,
  CITY,
  CONTACT,
  FIRST,
  FLOOR2,
  FRAMES,
  INITIALS,
  LOGO,
  NAME,
  PHOTO,
  PHOTOS,
  POSTERS,
  SKILLS,
  WORK,
  picture,
} from "./content.js";
import { F, art, contain, cover, fit, initials, letters, para, rr } from "./draw.js";
const sheet = (n, bg = "#222") => {
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, n, n);
  return g;
};
const pill = (g, t, cx, y, w, h, bg, fg, size) => {
  g.fillStyle = bg;
  rr(g, cx - w / 2, y, w, h, h / 2);
  g.fill();
  g.fillStyle = fg;
  const s = fit(g, t, w - 40, 600, size);
  g.textAlign = "center";
  g.fillText(t, cx, y + h / 2 + s * 0.35);
  g.textAlign = "left";
};

function chalk(g) {
  g.fillStyle = "#23312c";
  g.fillRect(0, 0, 1020, 640);
  g.fillStyle = "#f3efe4";
  g.font = F(600, 60);
  g.fillText("What I do", 44, 92);
  g.strokeStyle = "#ffcf70";
  g.lineWidth = 5;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(48, 120);
  g.bezierCurveTo(106, 114, 166, 124, 294, 117);
  g.stroke();
  const n = SKILLS.length,
    tall = n < 3;
  SKILLS.forEach((s, i) => {
    const x = 44 + (i % 2) * 481,
      y = 154 + Math.floor(i / 2) * 240,
      w = n === 1 ? 932 : 451,
      h = tall ? 440 : 222,
      m = tall ? 1.35 : 1;
    g.strokeStyle = "rgba(243,239,228,.4)";
    g.lineWidth = 3;
    rr(g, x, y, w, h, 18);
    g.stroke();
    g.fillStyle = ["#ffcf70", "#9fd8ff", "#ffb0a0", "#b9e8a8"][i];
    let b = para(g, `${i + 1}. ${s.title}`, x + 20, y + 14, w - 40, 84 * m, 500, 33 * m, { lh: 1.12 });
    g.fillStyle = "#f3efe4";
    b = para(g, s.text, x + 20, b + 6, w - 40, y + h - 48 - b, 300, 23 * m);
    g.globalAlpha = 0.78;
    para(g, s.tools, x + 20, b + 6, w - 40, 30 * m, 500, 22 * m, { min: 0.6 });
    g.globalAlpha = 1;
  });
}
async function boards(g) {
  for (let i = 0; i < 5; i++) {
    const x = i * 408,
      y = 660,
      r = WORK[i];
    g.fillStyle = "#f4eee3";
    g.fillRect(x, y, 400, 560);
    if (!r) {
      art(g, i + 2, x, y, 400, 560);
      g.fillStyle = "#fff";
      para(g, i === WORK.length ? "The next chapter" : "", x + 36, y + 60, 328, 160, 600, 54, { lh: 1.02 });
      continue;
    }
    const im = await picture(r.logo);
    if (im) {
      g.fillStyle = "#fff";
      g.shadowColor = "rgba(0,0,0,.2)";
      g.shadowBlur = 14;
      g.shadowOffsetY = 4;
      rr(g, x + 32, y + 30, 128, 128, 26);
      g.fill();
      g.shadowColor = "transparent";
      g.save();
      rr(g, x + 32, y + 30, 128, 128, 26);
      g.clip();
      contain(g, im, x + 32, y + 30, 128, 128);
      g.restore();
    } else letters(g, initials(r.place || r.role), x + 32, y + 30, 128, 128, 26, ["#2f4a5e", "#7a3b2a", "#3f625d", "#5a4576", "#8a5a1d"][i]);
    g.fillStyle = ACCENT;
    let b = para(g, r.when, x + 32, y + 184, 336, 32, 500, 23);
    g.fillStyle = "#1c1916";
    b = para(g, r.role, x + 32, b + 6, 336, 100, 600, 44, { lh: 1.06, min: 0.6 });
    b = para(g, r.place, x + 32, b + 12, 336, 62, 500, 25, { lh: 1.2 });
    g.globalAlpha = 0.86;
    para(g, r.points.slice(0, 2).join(" "), x + 32, b + 12, 336, y + 540 - b, 300, 21, { lh: 1.32, min: 0.85 });
    g.globalAlpha = 1;
  }
}
function plates(g) {
  for (let i = 0; i < 7; i++) {
    const x = i * 292,
      y = 1232,
      a = AWARDS[i],
      q = g.createLinearGradient(x, y, x + 20, y + 92);
    q.addColorStop(0, "#e3c078");
    q.addColorStop(1, "#b98a3e");
    g.fillStyle = q;
    g.fillRect(x, y, 284, 92);
    g.strokeStyle = "#8d672a";
    g.lineWidth = 3;
    g.strokeRect(x + 1.5, y + 1.5, 281, 89);
    g.fillStyle = "#241803";
    g.textAlign = "center";
    const [t, s] = a ? a.plate : ["SOON", "The next one"];
    fit(g, t, 262, 600, 33);
    g.fillText(t, x + 142, y + 42);
    fit(g, s, 262, 500, 23);
    g.fillText(s, x + 142, y + 72);
    g.textAlign = "left";
  }
}
async function rug(g) {
  g.fillStyle = "#3a241f";
  g.fillRect(0, 1340, 700, 700);
  const im = await picture(LOGO),
    cx = 350,
    cy = 1690;
  g.save();
  g.beginPath();
  g.arc(cx, cy, 334, 0, 7);
  g.clip();
  if (im) cover(g, im, cx - 334, cy - 334, 668, 668, 0, 0.5);
  else {
    g.fillStyle = "#f4e4c8";
    g.textAlign = "center";
    const s = fit(g, INITIALS, 460, 600, 330);
    g.fillText(INITIALS, cx, cy + s * 0.35);
    g.textAlign = "left";
  }
  g.restore();
  g.strokeStyle = "#c89b57";
  g.lineWidth = 10;
  g.beginPath();
  g.arc(cx, cy, 337, 0, 7);
  g.stroke();
}
function phone(g) {
  const x = 712,
    y = 1340;
  g.fillStyle = ACCENT;
  g.fillRect(x, y, 480, 700);
  g.fillStyle = "#fff6e8";
  const b = para(g, CONTACT.sign, x + 34, y + 56, 412, 210, 600, 94, { lh: 0.96, align: "center", min: 0.5 });
  para(g, CONTACT.small, x + 50, b + 34, 380, 100, 300, 35, { align: "center" });
  pill(g, "Pick up the phone", x + 240, y + 436, 330, 78, "#fff6e8", "#1c1916", 32);
  g.strokeStyle = "#fff6e8";
  g.lineWidth = 8;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  g.moveTo(x + 240, y + 546);
  g.lineTo(x + 240, y + 622);
  g.moveTo(x + 217, y + 598);
  g.lineTo(x + 240, y + 624);
  g.lineTo(x + 263, y + 598);
  g.stroke();
}
function doorSign(g, x, y, w, h, t, s, size) {
  g.fillStyle = "#15161a";
  g.fillRect(x, y, w, h);
  g.strokeStyle = "#2f3138";
  g.lineWidth = 5;
  g.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
  g.fillStyle = "#ffce7a";
  g.textAlign = "center";
  fit(g, t, w - 50, 600, size);
  g.fillText(t, x + w / 2, y + h * 0.56);
  g.fillStyle = "rgba(255,255,255,.78)";
  fit(g, s, w - 50, 300, size * 0.44);
  g.fillText(s, x + w / 2, y + h * 0.82);
  g.textAlign = "left";
}
async function certificate(g) {
  const x = 1204,
    y = 1500,
    a = AWARDS[1];
  g.fillStyle = "#16171a";
  g.fillRect(x, y, 380, 540);
  g.fillStyle = "#fdfcf8";
  g.fillRect(x + 16, y + 16, 348, 508);
  g.strokeStyle = "#c89b57";
  g.lineWidth = 4;
  g.strokeRect(x + 30, y + 30, 320, 480);
  if (!a) {
    g.fillStyle = "#8b8178";
    para(g, "Room for one more", x + 60, y + 200, 260, 160, 600, 44, { lh: 1.05, align: "center" });
    return;
  }
  g.fillStyle = ACCENT;
  para(g, a.plate[0], x + 50, y + 70, 280, 30, 600, 24, { align: "center" });
  g.fillStyle = "#1a1a1a";
  const b = para(g, a.title, x + 50, y + 118, 280, 190, 600, 40, { lh: 1.1, align: "center" });
  g.fillStyle = "#4b423c";
  para(g, NAME, x + 50, b + 26, 280, 60, 500, 26, { align: "center" });
  para(g, a.when, x + 50, y + 440, 280, 34, 300, 24, { align: "center" });
}

export async function drawSigns() {
  const g = sheet(2048);
  chalk(g);
  g.fillStyle = "#1b1233";
  g.fillRect(1028, 0, 1020, 510);
  await boards(g);
  plates(g);
  await rug(g);
  phone(g);
  doorSign(g, 1204, 1340, 640, 150, `${FIRST}'s office`.toUpperCase(), "Floor 1" + (CITY ? " · " + CITY : ""), 62);
  await certificate(g);
  return g.canvas;
}

const AT = [
  [0, 690],
  [0, 0],
  [1348, 690],
  [440, 0],
  [1474, 0],
  [674, 690],
  [957, 0],
];
export async function drawPhotos() {
  const g = sheet(2048);
  for (let i = 0; i < 7; i++) {
    const [x, y] = AT[i],
      [w, h] = FRAMES[i],
      p = PHOTOS[i],
      im = p && (await picture(p.picture));
    if (im) cover(g, im, x, y, w, h);
    else {
      art(g, i, x, y, w, h);
      if (p) {
        g.fillStyle = "#fff";
        para(g, p.text, x + 40, y + 40, w - 80, h * 0.4, 600, 44, { lh: 1.08 });
      }
    }
  }
  const me = await picture(PHOTO);
  if (me) cover(g, me, 0, 1200, 490, 640, 0, 0.15);
  else {
    art(g, 1, 0, 1200, 490, 640);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.font = F(600, 200);
    g.fillText(INITIALS, 245, 1590);
    g.textAlign = "left";
  }
  return g.canvas;
}

export function quote(g, x, y, w, h, q, name, role, bg = "#f6efe3", fg = "#1c1916") {
  const k = h / 286;
  g.fillStyle = bg;
  g.fillRect(x, y, w, h);
  g.fillStyle = ACCENT;
  g.font = F(600, 110 * k);
  g.fillText("“", x + 26 * k, y + 92 * k);
  g.fillStyle = fg;
  const b = para(g, q, x + 34 * k, y + 66 * k, w - 68 * k, h - 140 * k, 500, 33 * k, { lh: 1.22, min: 0.55 });
  g.globalAlpha = 0.8;
  para(g, [name, role].filter(Boolean).join(", "), x + 34 * k, Math.min(b + 12 * k, y + h - 44 * k), w - 68 * k, 30 * k, 300, 21 * k, { min: 0.6 });
  g.globalAlpha = 1;
}
export async function drawSigns2() {
  const g = sheet(1024),
    P = [
      [0, 0],
      [516, 0],
      [0, 294],
    ],
    N = [0, 338, 676],
    S = FLOOR2.seat;
  for (let i = 0; i < 3; i++) {
    const [x, y] = P[i],
      p = POSTERS[i],
      im = p?.picture && (await picture(p.picture));
    if (im) cover(g, im, x, y, 508, 286, 0, 0.4);
    else if (p?.quote) quote(g, x, y, 508, 286, p.quote, p.name, p.role);
    else {
      art(g, i + 3, x, y, 508, 286);
      if (p?.video) {
        g.fillStyle = "rgba(255,255,255,.92)";
        g.beginPath();
        g.arc(x + 254, y + 143, 46, 0, 7);
        g.fill();
        g.fillStyle = "#1c1512";
        g.beginPath();
        g.moveTo(x + 240, y + 119);
        g.lineTo(x + 240, y + 167);
        g.lineTo(x + 280, y + 143);
        g.fill();
      }
    }
    g.fillStyle = "#1c1f24";
    g.fillRect(N[i], 782, 330, 64);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    const t = p?.title || "Free wall";
    const s = fit(g, t, 306, 500, 30);
    g.fillText(t, N[i] + 165, 814 + s * 0.35);
    g.textAlign = "left";
  }
  g.fillStyle = "#f6efe3";
  g.fillRect(516, 294, 360, 480);
  g.fillStyle = "#1c1916";
  const b = para(g, S.sign, 546, 328, 300, 190, 600, 58, { lh: 1, min: 0.6 });
  para(g, S.text, 546, b + 20, 300, 130, 300, 26, { lh: 1.3 });
  pill(g, "Sit down", 516 + 180, 680, 300, 60, ACCENT, "#fff", 26);
  doorSign(g, 0, 588, 480, 112, FLOOR2.neon.toUpperCase(), FLOOR2.sign, 47);
  return g.canvas;
}
