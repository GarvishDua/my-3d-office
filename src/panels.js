/* The white card with text that opens next to every object. All words come from my-office.js. */
import {
  ABOUT,
  AWARDS,
  BOOKING,
  CLIENTS,
  CONTACT,
  FIRST,
  FLOOR2,
  LINKS,
  NAME,
  PHOTO,
  PHOTOS,
  POSTERS,
  PROJECTS,
  SHELF,
  SKILLS,
  SOCIAL,
  WORK,
  file,
} from "./content.js";
const P = document.getElementById("panel");
export const e = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const a = (u, t, c = "") => (u ? `<a class="go ${c}" href="${e(u)}" target="_blank" rel="noopener">${e(t)}</a>` : "");
const row = (...l) => {
  const s = l.flat().filter(Boolean).join("");
  return s ? `<div class="row">${s}</div>` : "";
};
const chips = (l) => (l.length ? `<div class="chips">${l.map((x) => `<span>${e(x)}</span>`).join("")}</div>` : "");
const bullets = (l) => (l.length ? `<ul>${l.map((t) => `<li>${e(t)}</li>`).join("")}</ul>` : "");
const p = (t) => (t ? `<p>${e(t)}</p>` : "");
const img = (n, t = "") => (n ? `<img class="big" src="${e(file(n))}" alt="${e(t)}" loading="lazy" onerror="this.remove()" />` : "");
const quote = (q) => (q?.text ? `<blockquote>${e(q.text)}<cite>${e([q.name, q.role].filter(Boolean).join(", "))}</cite></blockquote>` : "");
const ids = (k, l) => l.map((_, i) => `${k}:${i}`);
const nav = (id, L) => {
  const i = L.indexOf(id),
    n = L.length;
  return n > 1
    ? `<div class="nav"><button data-go="${L[(i + n - 1) % n]}">Previous</button><button data-go="${L[(i + 1) % n]}">Next</button></div>`
    : "";
};
const free = `<h2>This place is still free</h2><p>Something new will be here soon.</p>`;
const talk = () =>
  BOOKING.state === "live"
    ? row(`<button class="go" data-book>Book a call</button>`, a(LINKS.email, "Email me", "alt"))
    : row(a(LINKS.email, "Email me"), BOOKING.state === "soon" ? `<button class="go alt" data-book>Book a call<em>Soon</em></button>` : "");

/* this month, as a picture only: nobody can pick a day until there is a real booking link */
const month = () => {
  const d = new Date(),
    y = d.getFullYear(),
    m = d.getMonth(),
    lead = (new Date(y, m, 1).getDay() + 6) % 7,
    days = new Date(y, m + 1, 0).getDate();
  return `<div class="cal" aria-hidden="true"><b>${d.toLocaleDateString("en", { month: "long", year: "numeric" })}</b><div>${["M", "T", "W", "T", "F", "S", "S"].map((x) => `<i>${x}</i>`).join("")}${"<span></span>".repeat(lead)}${Array.from({ length: days }, (_, i) => `<span${i + 1 === d.getDate() ? ' class="now"' : ""}>${i + 1}</span>`).join("")}</div><strong>Coming soon</strong></div>`;
};
const booking = () => {
  if (BOOKING.state !== "live")
    return `<h2>Book a call</h2>${p(`${FIRST}'s calendar is not open yet.${LINKS.email ? " Until then, an email works." : ""}`)}${month()}${row(a(LINKS.email, "Email me"))}`;
  if (!BOOKING.inside) return `<h2>Book a call</h2>${p("Pick a day and time that suits you. The calendar opens in a new tab.")}${row(a(LINKS.booking, "Open the calendar"))}`;
  return `<h2>Book a call</h2><div class="frame"><p>Opening the calendar…</p><iframe src="${e(BOOKING.inside)}" title="Booking calendar"></iframe></div><p class="k"><a href="${e(LINKS.booking)}" target="_blank" rel="noopener">Calendar not showing? Open it in a new tab</a></p>`;
};
export const book = () => {
  P.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>` + booking();
  P.classList.toggle("booking", !!BOOKING.inside);
  P.scrollTop = 0;
};

export function html(id) {
  const [k, v] = id.split(":");
  if (k === "computer")
    return `<h2>My projects</h2><p>${PROJECTS.length ? "Open one to look inside." : "The first one is on its way."}</p>${PROJECTS.map((x) => `<button class="card${x.pictures[0] ? "" : " bare"}" data-go="project:${x.id}">${x.pictures[0] ? `<img src="${e(file(x.pictures[0]))}" alt="" />` : ""}<div><b>${e(x.name)}</b><span>${e(x.short)}</span></div></button>`).join("")}${row(a(LINKS.github, "GitHub", "alt"))}`;
  if (k === "project") {
    const x = PROJECTS.find((q) => q.id === v);
    if (!x) return free;
    return `<p class="k">${e([x.kind, x.year].filter(Boolean).join(", "))}</p><h2>${e(x.name)}</h2>${p([x.short, x.about].filter(Boolean).join(" "))}${x.role ? p("My part: " + x.role) : ""}${img(x.pictures[0], x.name)}${bullets(x.points)}${chips(x.tools)}${row(a(x.link, "Open it"), a(x.story, "Read the story", x.link ? "alt" : ""))}${x.pictures
      .slice(1)
      .map((m) => img(m, x.name))
      .join("")}<div class="nav"><button data-go="computer">All projects</button></div>`;
  }
  if (k === "awards")
    return AWARDS.length
      ? `<h2>Wins</h2><p>Pick a trophy, or tap it on the shelf.</p><div class="list">${AWARDS.map((x, i) => `<button data-go="award:${i}">${e(x.title)}<span>${e(x.when)}</span></button>`).join("")}</div>`
      : free;
  if (k === "award") {
    const x = AWARDS[+v];
    if (!x) return free + nav("award:0", []);
    return `<p class="k">${e(x.when)}</p><h2>${e(x.title)}</h2>${p(x.text)}${img(x.picture, x.title)}${x.game ? `<div class="row"><button class="go" data-go="pingpong">Play me</button></div>` : ""}${nav(id, ids("award", AWARDS))}`;
  }
  if (k === "photos")
    return PHOTOS.length
      ? `<h2>Photo wall</h2><p>Tap a frame to step closer.</p><div class="list">${PHOTOS.map((x, i) => `<button data-go="photo:${i}">${e(x.text || "Photo " + (i + 1))}</button>`).join("")}</div>`
      : free;
  if (k === "photo") {
    if (v === "me") return html("about");
    const x = PHOTOS[+v];
    return x ? `<h2>${e(x.text || "Photo")}</h2>${nav(id, ids("photo", PHOTOS))}` : free;
  }
  if (k === "role") {
    const r = WORK[+v];
    return r
      ? `<p class="k">${e(r.when)}</p><h2>${e(r.role)}</h2><p><b>${e(r.place)}</b></p>${bullets(r.points)}${row(a(r.link, "Visit " + r.place, "alt"))}${nav(id, ids("role", WORK))}`
      : free;
  }
  if (k === "skills")
    return SKILLS.length
      ? `<h2>What I do</h2>${SKILLS.map((s) => `<p><b class="t">${e(s.title)}</b><br />${e(s.text)}<br /><span class="k">${e(s.tools)}</span></p>`).join("")}`
      : free;
  if (k === "contact") return `<h2>${e(CONTACT.title)}</h2>${p(CONTACT.text)}${talk()}${row(SOCIAL.map(([t, u]) => a(u, t, "alt")))}`;
  if (k === "research")
    return !SHELF.text && !SHELF.buttons.length
      ? free
      : `<h2>${e(SHELF.title)}</h2>${p(SHELF.text)}${img(SHELF.picture, SHELF.title)}${row(SHELF.buttons.map(([t, u], i) => a(u, t, i ? "alt" : "")))}`;
  if (k === "poster") {
    const x = POSTERS[+v];
    if (!x) return free;
    return `<h2>${e(x.title)}</h2>${p(x.text)}${quote({ text: x.quote, name: x.name, role: x.role })}${x.video ? `<video class="big" src="${e(file(x.video))}" controls playsinline preload="metadata"${x.picture ? ` poster="${e(file(x.picture))}"` : ""}></video>` : img(x.picture, x.title)}${row(a(x.link, "Take a look"))}${nav(id, ids("poster", POSTERS))}`;
  }
  if (k === "seat") {
    const s = FLOOR2.seat;
    return `<h2>${e(s.title)}</h2>${p(s.long)}${bullets(s.points)}${talk()}`;
  }
  if (k === "about")
    return `<h2>Hi, I'm ${e(FIRST)}</h2>${ABOUT.map(p).join("")}${img(PHOTO, NAME)}${row(
      a(LINKS.resume, "Résumé"),
      SOCIAL.slice(0, 3).map(([t, u]) => a(u, t, "alt")),
    )}`;
  const c = CLIENTS.find((q) => q.id === k);
  if (c)
    return `<p class="k">${e(c.kind)}</p><h2>${e(c.name)}</h2>${c.asks.length ? p("Pick a question. They will show it on the screen.") : ""}<div class="asks">${c.asks.map((q, i) => `<button data-ask="${i}"><i>${i + 1}</i>${e(q.ask)}</button>`).join("")}</div>${quote(c.quote)}${row(a(c.link, "Visit " + c.name, "alt"))}`;
  return free;
}
export const show = (id) => {
  P.classList.remove("booking");
  P.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>` + html(id);
  P.hidden = false;
  P.scrollTop = 0;
  P.style.animation = "none";
  void P.offsetWidth;
  P.style.animation = "";
};
export const hide = () => {
  P.querySelector("video")?.pause();
  P.hidden = true;
};
export const markAsk = (i) => P.querySelectorAll("[data-ask]").forEach((b, j) => b.classList.toggle("on", i === j));
