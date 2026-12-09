import { posts } from "@/lib/posts";

// Blog posts are Markdown files in src/content/blog/ (see src/lib/posts.js).

/** All blog posts, newest first. */
export function useBlogPosts() {
  return { posts, loading: false };
}

/** A single blog post by id, or null if it doesn't exist. */
export function useBlogPost(postId) {
  const post = postId ? posts.find((p) => p.id === postId) || null : null;
  return { post, loading: false };
}
