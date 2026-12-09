import blogData from "@/Component/blogData";

// Blog posts are built into the site (src/Component/blogData.js).
// To add or edit a post, edit that file and redeploy.

/** All blog posts. */
export function useBlogPosts() {
  return { posts: blogData, loading: false };
}

/** A single blog post by id, or null if it doesn't exist. */
export function useBlogPost(postId) {
  const post = postId ? blogData.find((p) => p.id === postId) || null : null;
  return { post, loading: false };
}
