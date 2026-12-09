import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Clock, GitFork, Star } from "lucide-react";
import { GithubIcon } from "@/components/ui/brand-icons";

const USER = "v1cky007";
const PROFILE_URL = `https://github.com/${USER}`;
const API_URL = `https://api.github.com/users/${USER}/repos?sort=pushed&per_page=12&type=owner`;
const CACHE_KEY = "gh_repos_v1";
const CACHE_MS = 60 * 60 * 1000; // 1 hour; the public API allows 60 requests/hour per visitor
const SHOW = 6;

const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Go: "#00ADD8",
  "C++": "#f34b7d",
  C: "#555555",
  Shell: "#89e051",
};

function readCache() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.repos;
  } catch {
    // storage unavailable or bad data: fetch again
  }
  return null;
}

function timeAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "today";
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

// Keep only the fields we show, from trusted github.com URLs
function toRepo(r) {
  return {
    id: r.id,
    name: r.name,
    description: r.description || "",
    language: r.language || "",
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    pushedAt: r.pushed_at,
    url: typeof r.html_url === "string" && r.html_url.startsWith("https://github.com/") ? r.html_url : PROFILE_URL,
  };
}

const GithubActivity = () => {
  const [repos, setRepos] = useState(readCache);
  const [failed, setFailed] = useState(false);
  const sectionRef = useRef(null);

  // Fetch only when the section is about to scroll into view
  useEffect(() => {
    if (repos || failed) return;
    const el = sectionRef.current;
    if (!el) return;
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(API_URL, { headers: { Accept: "application/vnd.github+json" } });
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        const data = await res.json();
        const list = data.filter((r) => !r.fork && !r.archived).slice(0, SHOW).map(toRepo);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos: list }));
        } catch {
          // ignore storage errors
        }
        if (!cancelled) setRepos(list);
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [repos, failed]);

  return (
    <section ref={sectionRef} id="github" className="py-20 px-4 sm:px-6" aria-labelledby="github-heading">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BF00FF] mb-3">Open source</p>
            <h2 id="github-heading" className="text-3xl sm:text-4xl font-bold text-themed">
              Latest on <span className="text-[#BF00FF]">GitHub</span>
            </h2>
            <p className="text-themed-secondary text-sm mt-3 max-w-lg">
              What I&apos;ve been pushing to recently, straight from my public repositories.
            </p>
          </div>
          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#9a00cc] dark:text-[#d580ff] hover:gap-3 transition-all"
          >
            <GithubIcon size={16} /> View profile <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>

        {failed ? (
          <p className="text-themed-secondary text-sm">
            Couldn&apos;t load repositories right now.{" "}
            <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="text-[#BF00FF] underline">
              See them on GitHub
            </a>
            .
          </p>
        ) : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy={!repos}>
            {(repos || Array.from({ length: SHOW }, (_, i) => ({ id: `skeleton-${i}` }))).map((repo) =>
              repo.name ? (
                <li key={repo.id}>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col h-full p-5 rounded-xl border border-[#BF00FF]/10 bg-[#BF00FF]/[0.02] hover:border-[#BF00FF]/30 hover:bg-[#BF00FF]/[0.05] transition-colors"
                  >
                    <span className="flex items-center gap-2 text-themed font-semibold text-[15px] group-hover:text-[#BF00FF] transition-colors break-all">
                      <GithubIcon size={14} className="shrink-0 text-themed-muted" />
                      {repo.name}
                    </span>
                    <span className="text-themed-secondary text-xs leading-relaxed mt-2 flex-1 line-clamp-2">
                      {repo.description || "No description yet."}
                    </span>
                    <span className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 text-[11px] text-themed-muted">
                      {repo.language && (
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: LANGUAGE_COLORS[repo.language] || "#BF00FF" }}
                            aria-hidden="true"
                          />
                          {repo.language}
                        </span>
                      )}
                      {repo.stars > 0 && (
                        <span className="flex items-center gap-1">
                          <Star size={11} aria-hidden="true" /> {repo.stars}
                        </span>
                      )}
                      {repo.forks > 0 && (
                        <span className="flex items-center gap-1">
                          <GitFork size={11} aria-hidden="true" /> {repo.forks}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock size={11} aria-hidden="true" /> Updated {timeAgo(repo.pushedAt)}
                      </span>
                    </span>
                  </a>
                </li>
              ) : (
                <li key={repo.id} className="h-[132px] rounded-xl border border-[#BF00FF]/10 bg-[#BF00FF]/[0.02] animate-pulse" aria-hidden="true" />
              )
            )}
          </ul>
        )}
      </div>
    </section>
  );
};

export default GithubActivity;
