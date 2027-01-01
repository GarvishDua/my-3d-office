/* The simple page: the same content without 3D. Opens with ?plain at the end of the address. */
import {
  ABOUT,
  AWARDS,
  BOOKING,
  CITY,
  CLIENTS,
  CONTACT,
  CREDIT,
  FIRST,
  LINKS,
  NAME,
  PHOTO,
  PHOTOS,
  POSTERS,
  PROJECTS,
  SHELF,
  SKILLS,
  SOCIAL,
  TITLE,
  WORK,
  file,
} from "./content.js";
import { e } from "./panels.js";
const a = (u, t, c = "") => (u ? `<a class="go ${c}" href="${e(u)}" target="_blank" rel="noopener">${e(t)}</a>` : ""),
  row = (s) => (s ? `<div class="row">${s}</div>` : ""),
  img = (n, t) => (n ? `<img src="${e(file(n))}" alt="${e(t)}" loading="lazy" onerror="this.remove()" />` : ""),
  sec = (t, b) => (b ? `<section><h2>${e(t)}</h2>${b}</section>` : ""),
  ul = (l) => (l.length ? `<ul>${l.map((x) => `<li>${e(x)}</li>`).join("")}</ul>` : "");
const quotes = [
  ...CLIENTS.filter((c) => c.quote).map((c) => c.quote),
  ...POSTERS.filter((p) => p.quote).map((p) => ({ text: p.quote, name: p.name, role: p.role })),
];
document.documentElement.classList.add("plainpage");
document.body.innerHTML = `<main id="plain"><header>${img(PHOTO, NAME)}<div><h1>${e(NAME)}</h1><p>${e([TITLE, CITY].filter(Boolean).join(" · "))}</p>${row(a("./", "Walk into the 3D office"))}</div></header>
${sec("Hi, I'm " + FIRST, ABOUT.map((t) => `<p>${e(t)}</p>`).join(""))}
${sec("My projects", PROJECTS.map((p) => `<article>${img(p.pictures[0], p.name)}<h3>${e(p.name)}</h3><p>${e([p.short, p.about].filter(Boolean).join(" "))}</p>${ul(p.points)}${row(a(p.link, "Open it") + a(p.story, "Read the story", "alt"))}</article>`).join(""))}
${sec("What people say", quotes.map((q) => `<blockquote>${e(q.text)}<cite>${e([q.name, q.role].filter(Boolean).join(", "))}</cite></blockquote>`).join(""))}
${sec("Where I work", WORK.map((r) => `<article><h3>${e(r.role)}, ${e(r.place)}</h3><p>${e(r.when)}</p>${ul(r.points)}</article>`).join(""))}
${sec("Wins", AWARDS.map((x) => `<article><h3>${e(x.title)}</h3><p>${e([x.when, x.text].filter(Boolean).join(". "))}</p></article>`).join(""))}
${sec("What I do", SKILLS.map((s) => `<article><h3>${e(s.title)}</h3><p>${e(s.text)} ${e(s.tools)}</p></article>`).join(""))}
${sec("Photos", PHOTOS.length ? `<div class="pics">${PHOTOS.map((p) => (p.picture ? `<figure>${img(p.picture, p.text)}<figcaption>${e(p.text)}</figcaption></figure>` : "")).join("")}</div>` : "")}
${sec(SHELF.title, (SHELF.text ? `<p>${e(SHELF.text)}</p>` : "") + row(SHELF.buttons.map(([t, u]) => a(u, t, "alt")).join("")))}
${sec(CONTACT.title, `<p>${e(CONTACT.text)}</p>` + (BOOKING.state === "soon" ? "<p>Online booking is coming soon.</p>" : "") + row(a(LINKS.booking, "Book a call") + a(LINKS.email, "Email me", "alt") + SOCIAL.map(([t, u]) => a(u, t, "alt")).join("")))}
${CREDIT ? `<footer><a href="https://garvishduaportfolio.vercel.app/?utm_source=3d-office-template" target="_blank" rel="noopener">Office by Garvish Dua</a></footer>` : ""}</main>`;
