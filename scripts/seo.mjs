// Runs after `vite build` (see package.json "build").
//
// The site is a single-page app, so every URL is served the same index.html.
// Link-preview bots (LinkedIn, WhatsApp, X, Slack...) don't run JavaScript, so
// without this every shared link would show the home page's title and image.
// This script writes a copy of index.html per page with that page's own
// <title>, description, canonical URL and Open Graph / Twitter tags:
//   dist/blog/index.html, dist/blog/<id>/index.html
// It also generates dist/sitemap.xml and dist/rss.xml from the blog posts.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { toPost } from "../src/lib/frontmatter.js";

const SITE = "https://portfolio-mauve-two-21.vercel.app";
const SITE_NAME = "M. Vigneash Portfolio";
const AUTHOR = "M. Vigneash";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const postsDir = join(root, "src/content/blog");

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const escapeXml = escapeHtml;
const absolute = (url) => (/^https?:\/\//.test(url) ? url : SITE + (url.startsWith("/") ? url : "/" + url));

// Social networks show previews at about 1200x630; ask Unsplash for that size.
function previewImage(url) {
  const abs = absolute(url);
  if (!/^https:\/\/images\.unsplash\.com\//.test(abs)) return abs;
  const u = new URL(abs);
  u.searchParams.set("w", "1200");
  u.searchParams.set("h", "630");
  u.searchParams.set("fit", "crop");
  return u.toString();
}

const posts = readdirSync(postsDir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => toPost(`/src/content/blog/${f}`, readFileSync(join(postsDir, f), "utf8")))
  .sort((a, b) => (a.date < b.date ? 1 : -1));

const template = readFileSync(join(dist, "index.html"), "utf8");

/** Replace the content of an existing tag, or fail loudly if the template changed. */
function setTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`seo.mjs: could not find ${label} in index.html`);
  return html.replace(pattern, replacement);
}

function pageHtml({ path, title, description, image, type = "website", extraHead = "" }) {
  const url = SITE + path;
  let html = template;
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`, "<title>");
  html = setTag(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escapeHtml(description)}" />`, "meta description");
  html = setTag(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`, "canonical link");
  html = setTag(html, /<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${type}" />`, "og:type");
  html = setTag(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`, "og:url");
  html = setTag(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapeHtml(title)}" />`, "og:title");
  html = setTag(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escapeHtml(description)}" />`, "og:description");
  html = setTag(html, /<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${escapeHtml(previewImage(image))}" />`, "og:image");
  html = setTag(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`, "twitter:title");
  html = setTag(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`, "twitter:description");
  html = setTag(html, /<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${escapeHtml(previewImage(image))}" />`, "twitter:image");
  if (extraHead) html = html.replace("</head>", `    ${extraHead}\n  </head>`);
  return html;
}

function write(relPath, content) {
  const file = join(dist, relPath);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

// --- Per-page HTML for link previews ---
write(
  "blog/index.html",
  pageHtml({
    path: "/blog",
    title: `Blog | ${AUTHOR}`,
    description: "Articles on cybersecurity, full-stack engineering, internships and building software that's fast, secure, and reliable.",
    image: "/og-image.png",
  })
);

for (const post of posts) {
  const published = post.date ? new Date(post.date).toISOString() : "";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.image ? previewImage(post.image) : undefined,
    datePublished: published || undefined,
    author: { "@type": "Person", name: AUTHOR, url: SITE },
    mainEntityOfPage: `${SITE}/blog/${post.id}`,
    keywords: post.tags.join(", "),
  };
  const extraHead = [
    published && `<meta property="article:published_time" content="${published}" />`,
    ...post.tags.map((t) => `<meta property="article:tag" content="${escapeHtml(t)}" />`),
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");

  write(
    `blog/${post.id}/index.html`,
    pageHtml({
      path: `/blog/${post.id}`,
      title: `${post.title} | ${AUTHOR}`,
      description: post.excerpt || post.title,
      image: post.image || "/og-image.png",
      type: "article",
      extraHead,
    })
  );
}

// --- sitemap.xml ---
const today = new Date().toISOString().slice(0, 10);
const latestPost = posts[0]?.date || today;
const urls = [
  { loc: `${SITE}/`, lastmod: today, priority: "1.0" },
  { loc: `${SITE}/blog`, lastmod: latestPost, priority: "0.8" },
  ...posts.map((p) => ({ loc: `${SITE}/blog/${p.id}`, lastmod: p.date || today, priority: "0.7" })),
];
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`).join("\n")}
</urlset>
`
);

// --- rss.xml ---
const rfc822 = (d) => new Date(d).toUTCString();
write(
  "rss.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${AUTHOR} — Blog`)}</title>
    <link>${SITE}/blog</link>
    <description>Articles on cybersecurity, full-stack engineering, and building software.</description>
    <language>en</language>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${rfc822(new Date())}</lastBuildDate>
${posts
  .map(
    (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${SITE}/blog/${p.id}</link>
      <guid isPermaLink="true">${SITE}/blog/${p.id}</guid>
      ${p.date ? `<pubDate>${rfc822(p.date)}</pubDate>` : ""}
      <description>${escapeXml(p.excerpt)}</description>
${p.tags.map((t) => `      <category>${escapeXml(t)}</category>`).join("\n")}
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`
);

console.log(`seo.mjs: ${posts.length + 1} preview pages, sitemap.xml (${urls.length} URLs), rss.xml (${posts.length} posts) — site ${SITE_NAME}`);
