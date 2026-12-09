// Smoke tests: each page renders without crashing and shows its key content.
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BlogPage from "@/Component/BlogPage";
import BlogPost from "@/Component/BlogPost";
import NotFound from "@/Component/NotFound";
import { posts } from "@/lib/posts";

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Blog list", () => {
  it("shows every post and the tag filters", () => {
    renderAt("/blog");
    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
    for (const post of posts) {
      expect(screen.getAllByText(post.title).length).toBeGreaterThan(0);
    }
    const filters = screen.getByRole("region", { name: /filter articles by tag/i });
    expect(within(filters).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters by the tag in the URL", () => {
    const tag = posts[0].tags[0];
    renderAt(`/blog?tag=${encodeURIComponent(tag)}`);
    expect(screen.getByRole("heading", { name: `Tagged “${tag}”` })).toBeInTheDocument();
    const expected = posts.filter((p) => p.tags.includes(tag)).length;
    expect(screen.getByText(`${expected} post${expected === 1 ? "" : "s"}`)).toBeInTheDocument();
  });
});

describe("Blog post", () => {
  it("renders the article with real lists and tag links", () => {
    const post = posts[0];
    const { container } = renderAt(`/blog/${post.id}`);
    expect(screen.getByRole("heading", { level: 1, name: post.title })).toBeInTheDocument();
    expect(screen.getByText(post.readTime)).toBeInTheDocument();
    // list items are always inside a list element
    for (const li of container.querySelectorAll("#article-content li")) {
      expect(["UL", "OL"]).toContain(li.parentElement.tagName);
    }
    for (const tag of post.tags) {
      expect(screen.getByRole("link", { name: tag })).toHaveAttribute("href", `/blog?tag=${encodeURIComponent(tag)}`);
    }
  });

  it("redirects an unknown post to the blog list", () => {
    renderAt("/blog/no-such-post");
    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
  });
});

describe("404 page", () => {
  it("has a readable main heading", () => {
    renderAt("/nope");
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeInTheDocument();
  });
});
