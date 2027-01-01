/* npm run check: looks for typing mistakes, missing pictures, too long texts and forgotten sample data. */
import { readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url)), wrong = [], look = [];
const my = await import(new URL("../my-office.js", import.meta.url)).then((m) => m.default).catch((e) => { console.log("✗ my-office.js has a typing mistake:", e.message); process.exit(1); });
const files = await readdir(join(root, "public/pictures")).catch(() => []), used = new Set();
const SAMPLES = /^(me|logo|logo-(studio|labs|cafe|club|uni)|photo-[1-7]|plantpal-[12]|budget-[12]|trip-[12]|poster-[13]|client-(bakery|gym)|sample-film)\.(webp|mp4)$/;

const fits = (where, text, max) => { if (text && [...String(text)].length > max) look.push(`${where} is long (${[...String(text)].length} letters, ${max} look best): "${text}"`); };
const most = (where, list, max) => { if (list !== undefined && !Array.isArray(list)) wrong.push(`${where} must be a list [ ]`); else if (list?.length > max) look.push(`${where}: only the first ${max} of ${list.length} are shown`); };
const pic = (where, n) => {
  if (!n || /^https?:/.test(n)) return;
  used.add(n);
  if (files.includes(n)) return;
  const near = files.find((f) => f.toLowerCase() === n.toLowerCase());
  wrong.push(near ? `${where}: the file is called "${near}", not "${n}". Capital letters count` : `${where}: public/pictures/${n} is missing`);
};
const color = (where, c) => { if (c && !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) wrong.push(`${where}: "${c}" is not a colour like #2f6fb0`); };
const link = (where, u) => { if (u && !/^(https?:\/\/|mailto:|tel:|\.?\/)/i.test(u)) wrong.push(`${where}: "${u}" must start with https://`); };

if (!my.name) wrong.push("name is empty");
fits("name", my.name, 18); fits("title", my.title, 34);
pic("photo", my.photo); pic("logo", my.logo); color("accent", my.accent); color("neon", my.neon);
for (const k of ["skin", "hair", "capColor", "top", "trousers", "shoes"]) color("avatar." + k, my.avatar?.[k]);
for (const [k, u] of Object.entries(my.links || {})) if (k !== "email") link("links." + k, u);
if (my.links?.email && !/^(mailto:)?\S+@\S+\.\S+$/.test(my.links.email)) wrong.push("links.email is not an e-mail address");
if (!my.links?.booking && my.links?.booking !== false) look.push('no booking link yet: the office shows "Coming soon". Add a Calendly, Cal.com or Google Calendar link to links.booking to switch it on');
if (!my.links?.email && !my.links?.booking) look.push("no e-mail and no booking link: nobody can reach you");

most("projects", my.projects, Infinity);
if (!my.projects?.length) look.push("there are no projects yet, the computer will be empty");
if (my.projects?.length > 6) look.push("projects: the computer screen shows 6, all of them are in the list next to it");
my.projects?.forEach?.((p, i) => { const w = `projects ${i + 1}`; if (!p.name) wrong.push(w + " has no name"); fits(w + " name", p.name, 18); fits(w + " short", p.short, 80); most(w + " points", p.points, 6); p.pictures?.forEach((n) => pic(w, n)); link(w + " link", p.link); link(w + " story", p.story); });
most("awards", my.awards, 7);
my.awards?.forEach?.((a, i) => { const w = `awards ${i + 1}`; if (!a.title) wrong.push(w + " has no title"); if (!Array.isArray(a.plate)) wrong.push(`${w}: plate must be two short texts, like ["1ST PLACE", "City run"]`); else { fits(w + " plate", a.plate[0], 16); fits(w + " plate", a.plate[1], 24); } pic(w, a.picture); });
most("photos", my.photos, 7); my.photos?.forEach?.((p, i) => { pic(`photos ${i + 1}`, p.picture); fits(`photos ${i + 1} text`, p.text, 60); });
most("work", my.work, 5); my.work?.forEach?.((r, i) => { const w = `work ${i + 1}`; pic(w, r.logo); link(w, r.link); fits(w + " role", r.role, 32); fits(w + " points", r.points?.slice(0, 2).join(" "), 190); });
most("skills", my.skills, 4); my.skills?.forEach?.((s, i) => { fits(`skills ${i + 1} title`, s.title, 26); fits(`skills ${i + 1} text`, s.text, 90); fits(`skills ${i + 1} tools`, s.tools, 40); });
pic("shelf", my.shelf?.picture); my.shelf?.buttons?.forEach?.((b, i) => link(`shelf button ${i + 1}`, b?.[1]));
fits("contact.sign", my.contact?.sign, 14); fits("contact.small", my.contact?.small, 44);

const f = my.floor2;
if (f && f.open !== false) {
  fits("floor2.neon", f.neon, 18); fits("floor2.small", f.small, 44); fits("floor2.seat.sign", f.seat?.sign, 28);
  most("floor2.clients", f.clients, 2); most("floor2.posters", f.posters, 3);
  f.clients?.forEach?.((c, i) => {
    const w = `floor2 client ${i + 1}`;
    if (!c.name) wrong.push(w + " has no name");
    pic(w, c.logo); color(w, c.color); link(w, c.link); fits(w + " hello", c.hello, 130); most(w + " questions", c.questions, 5);
    if (c.testimonial?.text && !c.testimonial.name) wrong.push(`${w}: the testimonial needs the name of the person who said it`);
    fits(w + " testimonial", c.testimonial?.text, 220);
    c.questions?.forEach?.((q, j) => { if (!q.ask || !q.answer) wrong.push(`${w}, question ${j + 1} needs "ask" and "answer"`); fits(`${w} answer ${j + 1}`, q.answer, 170); pic(w, q.show?.picture); pic(w, q.show?.video); });
  });
  f.posters?.forEach?.((p, i) => { const w = `floor2 poster ${i + 1}`; pic(w, p.picture); pic(w, p.video); link(w, p.link); fits(w + " title", p.title, 24); fits(w + " quote", p.quote, 150); if (p.quote && !p.name) wrong.push(w + ": a quote needs a name"); });
}

for (const n of used) {
  const s = await stat(join(root, "public/pictures", n)).catch(() => null);
  if (/\.(heic|heif|tiff?|raw|dng)$/i.test(n)) wrong.push(`${n}: browsers can not show this type. Save it as JPG`);
  if (s && /\.(mp4|webm|mov)$/i.test(n) && s.size > 15e6) look.push(`${n} is ${Math.round(s.size / 1e6)} MB. Videos under 15 MB start faster`);
}

const left = [];
(function walk(v, at) { if (typeof v === "string") { if (/example\.com|\bsamples?\b|placeholder|lorem ipsum/i.test(v)) left.push(`${at}: "${v.slice(0, 60)}"`); } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, at ? `${at}.${k}` : k); })(my, "");
const oldPics = [...used].filter((n) => SAMPLES.test(n));

wrong.forEach((t) => console.log("✗", t));
look.forEach((t) => console.log("!", t));
if (my.demo) console.log(`\nThis is still the sample office (demo: true). ${left.length} sample texts are inside.`);
else { left.forEach((t) => console.log("! still sample text?", t)); if (oldPics.length) console.log("! same names as the sample pictures, are these really yours?", oldPics.join(", ")); }
const extra = files.filter((n) => !used.has(n) && !n.startsWith("."));
if (extra.length) console.log("! not used, can be deleted from public/pictures:", extra.join(", "));
console.log(wrong.length ? `\n${wrong.length} thing(s) to fix.` : "\n✓ Everything fits.");
process.exit(wrong.length ? 1 : 0);
