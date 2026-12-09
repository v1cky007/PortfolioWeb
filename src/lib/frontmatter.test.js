import { describe, expect, it } from "vitest";
import { DEFAULT_AUTHOR, parseFrontMatter, readingTime, toPost } from "./frontmatter";

describe("parseFrontMatter", () => {
  it("reads plain text, JSON values and the body", () => {
    const { data, body } = parseFrontMatter(
      [
        "---",
        "title: Hello: world",
        'excerpt: "Quoted, with \\"quotes\\""',
        "date: 2026-12-09",
        'tags: ["A", "B"]',
        "featured: true",
        "---",
        "",
        "Body text",
      ].join("\n")
    );
    expect(data.title).toBe("Hello: world");
    expect(data.excerpt).toBe('Quoted, with "quotes"');
    expect(data.date).toBe("2026-12-09");
    expect(data.tags).toEqual(["A", "B"]);
    expect(data.featured).toBe(true);
    expect(body).toBe("Body text");
  });

  it("handles Windows line endings", () => {
    const { data, body } = parseFrontMatter("---\r\ntitle: Win\r\n---\r\nBody\r\n");
    expect(data.title).toBe("Win");
    expect(body).toBe("Body");
  });

  it("treats a file without a header as all body", () => {
    expect(parseFrontMatter("Just text")).toEqual({ data: {}, body: "Just text" });
  });
});

describe("readingTime", () => {
  it("rounds words / 200 and never goes below 1 minute", () => {
    expect(readingTime("word ".repeat(10))).toBe("1 min read");
    expect(readingTime("word ".repeat(1000))).toBe("5 min read");
  });
});

describe("toPost", () => {
  it("uses the file name as the id and fills defaults", () => {
    const post = toPost("/src/content/blog/my-post.md", "---\ntitle: T\n---\nHi");
    expect(post.id).toBe("my-post");
    expect(post.tags).toEqual([]);
    expect(post.featured).toBe(false);
    expect(post.author).toEqual(DEFAULT_AUTHOR);
    expect(post.readTime).toBe("1 min read");
  });
});
