import { describe, expect, it } from "vitest";
import { allTags, posts } from "./posts";

// Guards against a broken header in any post file in src/content/blog/
describe("blog posts", () => {
  it("has at least one post", () => {
    expect(posts.length).toBeGreaterThan(0);
  });

  it.each(posts.map((p) => [p.id, p]))("%s has the required fields", (_id, post) => {
    expect(post.id).toMatch(/^[a-z0-9-]+$/);
    expect(post.title.length).toBeGreaterThan(0);
    expect(post.excerpt.length).toBeGreaterThan(0);
    expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(new Date(post.date).getTime())).toBe(false);
    expect(Array.isArray(post.tags)).toBe(true);
    expect(post.content.length).toBeGreaterThan(0);
  });

  it("has unique ids and is sorted newest first", () => {
    const ids = posts.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const dates = posts.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("lists every tag once", () => {
    expect(new Set(allTags).size).toBe(allTags.length);
    for (const post of posts) for (const tag of post.tags) expect(allTags).toContain(tag);
  });
});
