import { toPost } from "./frontmatter.js";

export { DEFAULT_AUTHOR, parseFrontMatter, readingTime, toPost } from "./frontmatter.js";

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
