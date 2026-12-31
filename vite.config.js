import { readdir, rename, stat, unlink } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const safe = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* the web address, needed for the picture in shared links */
function site() {
  const { VERCEL_PROJECT_PRODUCTION_URL: vercel, URL: netlify, GITHUB_REPOSITORY: repo } = process.env;
  if (vercel) return `https://${vercel}/`;
  if (process.env.NETLIFY && netlify) return netlify + "/";
  if (repo) { const [owner, name] = repo.split("/"), home = `${owner.toLowerCase()}.github.io`; return name.toLowerCase() === home ? `https://${home}/` : `https://${home}/${name}/`; }
  return "./";
}

/* writes the name, title and colours from my-office.js into the page */
const fillPage = {
  name: "fill-page",
  transformIndexHtml: {
    order: "pre",
    async handler(html) {
      const my = (await import(pathToFileURL(join(import.meta.dirname, "my-office.js")).href + "?t=" + Date.now())).default;
      const credit = `<a class="credit" href="https://garvishduaportfolio.vercel.app/?utm_source=3d-office-template" target="_blank" rel="noopener">Office by Garvish Dua</a>`;
      const words = { NAME: safe(my.name), TITLE: safe(my.title), ABOUT: safe(my.about?.[0] || my.title), HELLO: safe([my.name, my.title].filter(Boolean).join(" · ")), ACCENT: /^#[0-9a-f]{3,8}$/i.test(my.accent || "") ? my.accent : "#c93f24", ICON: my.logo ? "./pictures/" + safe(my.logo) : "./icon.svg", SITE: site(), CREDIT: my.credit === false ? "" : credit };
      return html.replace(/\{\{([A-Z]+)\}\}/g, (_, k) => words[k] ?? "");
    },
  },
};

/* very large photos are made smaller in the finished site, your own files stay as they are */
let out = "dist";
const shrink = {
  name: "shrink-pictures",
  apply: "build",
  configResolved(c) { out = join(c.root, c.build.outDir); },
  async closeBundle() {
    const dir = join(out, "pictures"), files = await readdir(dir).catch(() => []);
    const sharp = (await import("sharp").catch(() => null))?.default;
    if (!sharp) return console.warn("sharp is missing, large pictures stay large");
    sharp.cache(false);
    await Promise.all(files.filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).map(async (f) => {
      const p = join(dir, f), t = p + ".tmp", before = (await stat(p)).size;
      if (before < 350_000) return;
      try {
        let q = sharp(p).rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true });
        q = /png$/i.test(f) ? q.png({ palette: true, quality: 85 }) : /webp$/i.test(f) ? q.webp({ quality: 82 }) : q.jpeg({ quality: 82, mozjpeg: true });
        await q.toFile(t);
        if ((await stat(t)).size < before) { await unlink(p); await rename(t, p); } else await unlink(t);
      } catch (e) { console.warn("Could not shrink", f, e.message); }
    }));
  },
};

export default {
  base: "./",
  plugins: [fillPage, shrink],
  build: { target: "es2022", assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  server: { port: 5189, host: true },
  preview: { port: 5189, host: true },
};
