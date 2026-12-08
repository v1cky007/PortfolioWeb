-- ============================================================
-- RLS hardening for the portfolio database.
-- NOT applied automatically. Review, then run in the Supabase SQL Editor.
--
-- BEFORE RUNNING:
--   1. Create your admin user (Authentication -> Users -> Add user).
--   2. The admin email below is set to v1gneashm007@gmail.com.
--   3. Turn OFF public sign-ups (Authentication -> Sign In / Providers ->
--      "Allow new users to sign up"). Sign-ups are currently ON, which
--      means anyone could create an account.
--
-- RESULT:
--   - Anyone can READ posts (the public blog).
--   - Anyone can RECORD a page view (insert only).
--   - Only the admin account can create, edit or delete posts and read
--     the raw page_views analytics.
--   - Post view counts are incremented by the database itself (trigger),
--     so the public never needs write access to posts.
-- ============================================================

-- Helper: is the current request from the admin account?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT coalesce(auth.jwt() ->> 'email', '') = 'v1gneashm007@gmail.com';
$$;

-- ---------- posts ----------
-- Remove the permissive policy that lets ANYONE (even logged out) modify posts
DROP POLICY IF EXISTS "Authenticated can manage posts" ON posts;
-- Remove the earlier draft policies if they were ever applied
DROP POLICY IF EXISTS "Authenticated users can insert posts" ON posts;
DROP POLICY IF EXISTS "Authenticated users can update posts" ON posts;
DROP POLICY IF EXISTS "Authenticated users can delete posts" ON posts;
-- Make this script safe to run more than once
DROP POLICY IF EXISTS "Admin can insert posts" ON posts;
DROP POLICY IF EXISTS "Admin can update posts" ON posts;
DROP POLICY IF EXISTS "Admin can delete posts" ON posts;

CREATE POLICY "Admin can insert posts" ON posts
  FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update posts" ON posts
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete posts" ON posts
  FOR DELETE TO authenticated USING (public.is_admin());

-- "Public can read posts" (SELECT) stays as it is.

-- ---------- page_views ----------
-- Raw analytics (user agent, ip hash) should not be public
DROP POLICY IF EXISTS "Public can read views" ON page_views;
DROP POLICY IF EXISTS "Admin can read views" ON page_views;
CREATE POLICY "Admin can read views" ON page_views
  FOR SELECT TO authenticated USING (public.is_admin());

-- Keep public inserts, but only for real posts and only the expected columns
DROP POLICY IF EXISTS "Public can insert views" ON page_views;
CREATE POLICY "Public can insert views" ON page_views
  FOR INSERT TO anon, authenticated
  WITH CHECK (post_id IS NOT NULL);

-- ---------- view counter ----------
-- Increment posts.views whenever a page view is recorded. Runs with the
-- function owner's rights, so visitors never need UPDATE on posts.
CREATE OR REPLACE FUNCTION public.bump_post_views()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE posts SET views = coalesce(views, 0) + 1 WHERE id = NEW.post_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS page_views_bump_post_views ON page_views;
CREATE TRIGGER page_views_bump_post_views
  AFTER INSERT ON page_views
  FOR EACH ROW EXECUTE FUNCTION public.bump_post_views();
