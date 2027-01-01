/* Reads my-office.js, fills the gaps, and hands clean data to the office. Nothing to change here. */
import my from "../my-office.js";

const list = (x, max = 99) => (Array.isArray(x) ? x.filter(Boolean).slice(0, max) : []);
const txt = (x, d = "") => (typeof x === "string" || typeof x === "number" ? String(x) : d);
const url = (x) => (/^(https?:|mailto:|tel:|\.?\/)/i.test(txt(x).trim()) ? txt(x).trim() : "");
const slug = (s, i) =>
  txt(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "item-" + i;

export const NAME = txt(my.name, "Your Name");
export const FIRST = NAME.split(" ")[0];
export const TITLE = txt(my.title);
export const CITY = txt(my.city);
export const ABOUT = list(my.about);
export const ROBOT = txt(my.robot, "Bit");
export const CREDIT = my.credit !== false;
export const PHOTO = txt(my.photo);
export const LOGO = txt(my.logo);
export const ACCENT = txt(my.accent, "#c93f24");
export const NEON = txt(my.neon, "#ffb870");
export const AVATAR = my.avatar || {};
export const INITIALS = NAME.split(/\s+/)
  .map((w) => [...w][0])
  .filter(Boolean)
  .slice(0, 2)
  .join("")
  .toUpperCase();

const L = my.links || {};
const mail = txt(L.email).trim();
export const LINKS = {
  ...Object.fromEntries(Object.entries(L).map(([k, v]) => [k, url(v)])),
  email: mail ? (mail.startsWith("mailto:") ? mail : "mailto:" + mail) : "",
};
/* Booking: a link = it works, empty = "coming soon", false = no booking at all.
   Only these sites let other pages show their calendar. Any other link opens in a new tab. */
const shown = (u) => {
  try {
    const l = new URL(u),
      h = l.hostname.replace(/^www\./, "");
    if (h === "calendly.com" || h === "cal.com") return l.href;
    if (h === "calendar.google.com" && l.pathname.includes("/appointments/")) {
      l.pathname = l.pathname.replace(/\/u\/\d+/, "");
      l.searchParams.set("gv", "true");
      return l.href;
    }
  } catch {}
  return "";
};
export const BOOKING = { state: LINKS.booking ? "live" : L.booking === false ? "off" : "soon", inside: shown(LINKS.booking) };
const LABEL = {
  github: "GitHub",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  youtube: "YouTube",
  x: "X",
  behance: "Behance",
  dribbble: "Dribbble",
  website: "Website",
};
export const SOCIAL = Object.keys(L)
  .filter((k) => LINKS[k] && !["email", "booking", "resume"].includes(k))
  .map((k) => [LABEL[k] || k[0].toUpperCase() + k.slice(1), LINKS[k]]);

export const PROJECTS = list(my.projects).map((p, i) => ({
  id: i + "-" + slug(p.name, i),
  name: txt(p.name, "Project"),
  kind: txt(p.kind),
  year: txt(p.year),
  role: txt(p.role),
  short: txt(p.short),
  about: txt(p.about),
  points: list(p.points),
  tools: list(p.tools),
  pictures: list(p.pictures).length ? list(p.pictures) : [""],
  link: url(p.link),
  story: url(p.story),
}));
export const AWARDS = list(my.awards, 7).map((a) => ({
  plate: [txt(a.plate?.[0]), txt(a.plate?.[1])],
  title: txt(a.title),
  when: txt(a.when),
  text: txt(a.text),
  picture: txt(a.picture),
  game: !!a.game,
}));
export const PHOTOS = list(my.photos, 7).map((p) => ({ picture: txt(p.picture), text: txt(p.text) }));
export const WORK = list(my.work, 5).map((r) => ({
  logo: txt(r.logo),
  role: txt(r.role),
  place: txt(r.place),
  when: txt(r.when),
  points: list(r.points),
  link: url(r.link),
}));
export const SKILLS = list(my.skills, 4).map((s) => ({ title: txt(s.title), text: txt(s.text), tools: txt(s.tools) }));
const S = my.shelf || {};
export const SHELF = {
  title: txt(S.title, "Résumé"),
  text: txt(S.text),
  picture: txt(S.picture),
  buttons: list(S.buttons)
    .map(([t, u]) => [txt(t), url(u)])
    .filter((b) => b[1]),
};
const K = my.contact || {};
export const CONTACT = { sign: txt(K.sign, "Call me."), small: BOOKING.state !== "live" && /book/i.test(txt(K.small)) ? (BOOKING.state === "soon" ? "Booking opens soon" : "") : txt(K.small), title: txt(K.title, "Let's talk"), text: txt(K.text) };

const F = my.floor2 || {},
  open = F.open !== false && !!my.floor2;
const seat = F.seat || {};
export const FLOOR2 = {
  open,
  neon: txt(F.neon, "CLIENT FLOOR"),
  small: txt(F.small, "GOOD TO SEE YOU"),
  sign: txt(F.sign, "Floor 2"),
  group: txt(F.group, "clients"),
  seat: {
    sign: txt(seat.sign, "This seat is yours."),
    text: txt(seat.text),
    title: txt(seat.title, "This seat is yours"),
    long: txt(seat.long),
    points: list(seat.points),
  },
};
export const POSTERS = open
  ? list(F.posters, 3).map((p) => ({
      title: txt(p.title),
      picture: txt(p.picture),
      video: txt(p.video),
      quote: txt(p.quote),
      name: txt(p.name),
      role: txt(p.role),
      text: txt(p.text),
      link: url(p.link),
    }))
  : [];
export const CLIENTS = open
  ? list(F.clients, 2).map((c, i) => {
      const t = c.testimonial?.text ? { text: txt(c.testimonial.text), name: txt(c.testimonial.name), role: txt(c.testimonial.role) } : null;
      const asks = list(c.questions, 5).map((q, j) => ({ ask: txt(q.ask), say: txt(q.answer), by: j % 2, show: q.show || null }));
      if (t) asks.push({ ask: "How was it to work together?", say: t.text, by: asks.length % 2, show: { quote: t } });
      return {
        id: "client" + "AB"[i],
        name: txt(c.name, "Client"),
        kind: txt(c.kind),
        logo: txt(c.logo),
        color: txt(c.color),
        link: url(c.link),
        hello: txt(c.hello, `Hi! We are from ${txt(c.name)}.`),
        asks,
        quote: t,
      };
    })
  : [];

/* pictures */
export const file = (n) => (/^(https?:|data:)/.test(n) ? n : `./pictures/${n}`);
const shots = {};
export const picture = (n) =>
  (shots[n] ??= new Promise((res) => {
    if (!n) return res(null);
    const i = new Image();
    if (/^https?:/.test(n)) i.crossOrigin = "anonymous";
    i.onload = () => res(i);
    i.onerror = () => {
      console.warn("Picture not found: public/pictures/" + n);
      res(null);
    };
    i.src = file(n);
  }));

/* wide photos go into wide frames, tall ones into tall frames. Frames 0, 2 and 5 are wide */
export const FRAMES = [
  [666, 500],
  [433, 680],
  [652, 500],
  [510, 680],
  [510, 680],
  [666, 500],
  [510, 680],
];
export async function sortPhotos() {
  const size = await Promise.all(PHOTOS.map((p) => picture(p.picture))),
    rest = PHOTOS.map((p, i) => ({ p, wide: size[i] ? size[i].naturalWidth >= size[i].naturalHeight : null })),
    out = [];
  for (const [w, h] of FRAMES) {
    if (!rest.length) break;
    const k = rest.findIndex((r) => r.wide === w > h);
    out.push(rest.splice(Math.max(0, k), 1)[0].p);
  }
  PHOTOS.splice(0, PHOTOS.length, ...out);
}
