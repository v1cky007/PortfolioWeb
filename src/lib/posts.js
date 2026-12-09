// Blog posts live as Markdown files in src/content/blog/<id>.md.
// The file name is the post's URL id: my-post.md -> /blog/my-post
//
// Each file starts with a small header between --- lines, for example:
//   ---
//   title: My post title
//   excerpt: One-sentence summary shown in lists and link previews
//   date: 2026-12-09
//   category: Career
//   categoryColor: "#FF6B35"
//   tags: ["Internship", "Career"]
//   image: "https://images.unsplash.com/..."
//   featured: false
//   ---
// Values are either plain text or JSON (quoted strings, lists, true/false).

export const DEFAULT_AUTHOR = { name: "M. Vigneash", avatar: "/Profile.jpeg" };
const WORDS_PER_MINUTE = 200;

function parseValue(raw) {
  const v = raw.trim();
  if (/^["[{]/.test(v) || v === "true" || v === "false" || /^-?\d+(\.\d+)?$/.test(v)) {
    try {
      return JSON.parse(v);
    } catch {
      // fall through to plain text
    }
  }
  return v;
}

/** Split a Markdown file into its header fields and body. */
export function parseFrontMatter(text) {
  const normalized = text.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: normalized.trim() };
  const data = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i <= 0) continue;
    data[line.slice(0, i).trim()] = parseValue(line.slice(i + 1));
  }
  return { data, body: match[2].trim() };
}

/** "N min read" from the word count (code blocks included). */
export function readingTime(markdown) {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min read`;
}

/** Build a post object from a file path and its raw Markdown. */
export function toPost(path, raw) {
  const { data, body } = parseFrontMatter(raw);
  const id = path.split("/").pop().replace(/\.md$/, "");
  return {
    id,
    title: data.title || id,
    excerpt: data.excerpt || "",
    date: String(data.date || ""),
    category: data.category || "General",
    categoryColor: data.categoryColor || "#BF00FF",
    tags: Array.isArray(data.tags) ? data.tags : [],
    image: data.image || "",
    featured: data.featured === true,
    author: data.author || DEFAULT_AUTHOR,
    readTime: readingTime(body),
    content: body,
  };
}

const files = import.meta.glob("/src/content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** All posts, newest first. */
export const posts = Object.entries(files)
  .map(([path, raw]) => toPost(path, raw))
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

/** Every tag used by any post, alphabetically. */
export const allTags = [...new Set(posts.flatMap((p) => p.tags))].sort((a, b) =>
  a.localeCompare(b)
);
