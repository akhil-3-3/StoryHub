import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function DirectorPosts() {
  const [posts, setPosts] = useState([]);
  const [sortBy, setSortBy] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  let currentRole = null;

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      currentRole =
        payload[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] || payload.role;
    } catch {
      currentRole = null;
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/DirectorPost");

      setPosts(response.data);
    } catch (error) {
      setError(error.response?.data || "Failed to load director requirements.");
    } finally {
      setLoading(false);
    }
  };

  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === "latest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (sortBy === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    return 0;
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-250px] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet-500/15 blur-[140px]" />

        <div className="absolute bottom-[-250px] left-[-150px] h-[500px] w-[500px] rounded-full bg-blue-500/15 blur-[140px]" />

        <div className="absolute right-[-150px] top-[35%] h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[140px]" />
      </div>

      {/* Background grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        {/* Header */}
        <header className="animate-premium-fade">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-violet-400" />

                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300">
                  Storyhub
                </span>
              </div>

              <h1 className="text-5xl font-semibold tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
                Director Calls
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-white/55 sm:text-lg">
                Discover stories and creative opportunities that directors are
                looking for on Storyhub.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Create requirement */}
              {currentRole === "Director" && (
                <Link
                  to="/create-director-post"
                  className="group relative inline-flex w-fit items-center gap-3 overflow-hidden rounded-full border border-white/15 bg-white px-6 py-3.5 text-sm font-semibold text-black shadow-2xl shadow-black/20 transition duration-300 hover:scale-[1.02] hover:bg-violet-50"
                >
                  <span className="relative z-10">Post Requirement</span>

                  <span className="relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>

                  <span className="absolute inset-0 -translate-x-full bg-violet-100 transition-transform duration-500 group-hover:translate-x-0" />
                </Link>
              )}

              {/* Sort */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none rounded-full border border-white/10 bg-white/[0.055] py-3 pl-5 pr-11 text-sm font-medium text-white/75 outline-none backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.08] focus:border-white/30"
                >
                  <option value="latest" className="bg-[#1f2937]">
                    Latest
                  </option>

                  <option value="oldest" className="bg-[#1f2937]">
                    Oldest
                  </option>
                </select>

                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/45">
                  ↓
                </span>
              </div>
            </div>
          </div>

          <div className="mt-12 h-px bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
        </header>

        {/* Error */}
        {error && (
          <div className="mt-8 rounded-2xl border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[350px] items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-violet-300" />

              <p className="text-sm tracking-wide text-white/45">
                Loading director calls
              </p>
            </div>
          </div>
        ) : sortedPosts.length === 0 ? (
          /* Empty state */
          <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.055] px-6 py-24 text-center backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-2xl">
              ✦
            </div>

            <h2 className="mt-6 text-2xl font-semibold tracking-tight">
              No director calls yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/50">
              Directors haven't posted any requirements yet. Be the first to
              share what you're looking for.
            </p>

            {currentRole === "Director" && (
              <Link
                to="/create-director-post"
                className="mt-7 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-violet-50"
              >
                Create Requirement
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Count */}
            <div className="mt-8 flex items-center justify-between">
              <p className="text-sm text-white/45">
                <span className="font-medium text-white/80">
                  {posts.length}
                </span>{" "}
                {posts.length === 1 ? "director call" : "director calls"}
              </p>
            </div>

            {/* Cards */}
            <div className="mt-7 grid gap-5 lg:grid-cols-2">
              {sortedPosts.map((post, index) => (
                <article
                  key={post.directorPostId}
                  className="premium-director-card group animate-story-card overflow-hidden rounded-2xl border border-white/[0.10] bg-white/[0.055] backdrop-blur-xl transition duration-500 hover:-translate-y-1 hover:border-white/[0.18] hover:bg-white/[0.075] hover:shadow-2xl hover:shadow-black/30"
                  style={{
                    animationDelay: `${index * 80}ms`,
                  }}
                >
                  <div className="relative p-6 sm:p-7">
                    {/* Card top glow */}
                    <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-violet-400/40 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

                    <div className="flex gap-4">
                      {/* Profile */}
                      <div className="relative shrink-0">
                        {post.profileImgUrl ? (
                          <img
                            src={`https://localhost:7108${post.profileImgUrl}`}
                            alt={post.userName}
                            className="h-16 w-16 rounded-2xl border border-white/10 object-cover shadow-xl shadow-black/20 transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-violet-500/10 text-xl font-semibold text-violet-200">
                            {post.userName?.charAt(0)?.toUpperCase() || "D"}
                          </div>
                        )}
                      </div>

                      {/* User information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              to={`/user/${post.userId}`}
                              className="font-semibold text-white/85 transition hover:text-violet-300"
                            >
                              {post.userName}
                            </Link>

                            <p className="mt-1 text-xs text-white/35">
                              Director
                            </p>
                          </div>

                          {post.storyTypeName && (
                            <span className="shrink-0 rounded-full border border-violet-400/15 bg-violet-400/[0.08] px-3 py-1.5 text-[11px] font-medium text-violet-200/80">
                              {post.storyTypeName}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Genres */}
                    {post.genres?.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {post.genres.map((genre) => (
                          <span
                            key={genre}
                            className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-[11px] font-medium tracking-wide text-white/55 transition group-hover:border-violet-400/15 group-hover:text-white/70"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Description */}
                    <p className="mt-6 line-clamp-4 text-sm leading-7 text-white/55">
                      {post.description}
                    </p>

                    {/* Footer */}
                    <div className="mt-6 flex flex-col gap-4 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs text-white/30">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>

                      {/* View only */}
                      <Link
                        to={`/director-post/${post.directorPostId}`}
                        className="group/button inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/75 transition duration-300 hover:border-white/20 hover:bg-white hover:text-black"
                      >
                        View
                        <span className="transition-transform duration-300 group-hover/button:translate-x-1">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      <style>{`
        @keyframes premiumFade {
          from {
            opacity: 0;
            transform: translateY(20px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes storyCard {
          from {
            opacity: 0;
            transform: translateY(18px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-premium-fade {
          animation: premiumFade 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .animate-story-card {
          animation: storyCard 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .premium-director-card {
          position: relative;
        }

        .premium-director-card::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          background: linear-gradient(
            110deg,
            transparent 20%,
            rgba(255, 255, 255, 0.03) 45%,
            rgba(255, 255, 255, 0.07) 50%,
            rgba(255, 255, 255, 0.03) 55%,
            transparent 80%
          );
          transform: translateX(-100%);
        }

        .premium-director-card:hover::before {
          opacity: 1;
          animation: cardShine 1.2s ease forwards;
        }

        @keyframes cardShine {
          from {
            transform: translateX(-100%);
          }

          to {
            transform: translateX(100%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-premium-fade,
          .animate-story-card {
            animation: none;
          }

          .premium-director-card::before {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export default DirectorPosts;
