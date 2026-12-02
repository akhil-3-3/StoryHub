import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function WriterPosts() {
  const [posts, setPosts] = useState([]);
  const [sortBy, setSortBy] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  let role = null;

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      role =
        payload[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] || payload.role;
    } catch {
      role = null;
    }
  }

  const getPosts = async () => {
    try {
      const response = await api.get("/WriterPost");

      const stories = response.data;

      const storiesWithLikes = await Promise.all(
        stories.map(async (post) => {
          try {
            const likeResponse = await api.get(
              `/WriterPost/${post.storyId}/likes`,
            );

            const commentResponse = await api.get(
              `/WriterPost/${post.storyId}/comments`,
            );

            return {
              ...post,
              likeCount: likeResponse.data.likeCount,
              commentCount: commentResponse.data.length,
            };
          } catch {
            return {
              ...post,
              likeCount: 0,
              commentCount: 0,
            };
          }
        }),
      );

      setPosts(storiesWithLikes);
    } catch (error) {
      setError(error.response?.data || "Failed to load stories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPosts();
  }, []);

  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === "latest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (sortBy === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    if (sortBy === "mostLiked") {
      return b.likeCount - a.likeCount;
    }

    if (sortBy === "mostCommented") {
      return b.commentCount - a.commentCount;
    }

    return 0;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111827] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-blue-300"></div>

          <p className="text-sm tracking-wide text-white/55">Loading stories</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-250px] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-blue-500/15 blur-[140px]" />

        <div className="absolute bottom-[-250px] left-[-150px] h-[500px] w-[500px] rounded-full bg-violet-500/15 blur-[140px]" />

        <div className="absolute right-[-150px] top-[35%] h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[140px]" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        <header className="animate-premium-fade">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-blue-400" />

                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">
                  Storyhub
                </span>
              </div>

              <h1 className="text-5xl font-semibold tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
                Stories
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-white/55 sm:text-lg">
                Discover original worlds, characters and ideas created by
                writers on Storyhub.
              </p>
            </div>

            {role === "Writer" && (
              <Link
                to="/create-story"
                className="group relative inline-flex w-fit items-center gap-3 overflow-hidden rounded-full border border-white/15 bg-white px-6 py-3.5 text-sm font-semibold text-black shadow-2xl shadow-black/20 transition duration-300 hover:scale-[1.02] hover:bg-blue-50"
              >
                <span className="relative z-10">Create Story</span>

                <span className="relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>

                <span className="absolute inset-0 -translate-x-full bg-blue-100 transition-transform duration-500 group-hover:translate-x-0" />
              </Link>
            )}
          </div>

          <div className="mt-12 h-px bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
        </header>

        {error && (
          <div className="mt-8 rounded-2xl border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {posts.length > 0 && (
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-white/45">
              <span className="font-medium text-white/80">{posts.length}</span>{" "}
              {posts.length === 1 ? "story" : "stories"} published
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-widest text-white/35">
                Sort
              </span>

              <div className="relative">
                <select
                  id="sortBy"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="appearance-none rounded-full border border-white/10 bg-white/[0.055] py-2.5 pl-4 pr-10 text-sm font-medium text-white/75 outline-none backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.08] focus:border-white/30"
                >
                  <option value="latest" className="bg-[#1f2937]">
                    Latest
                  </option>

                  <option value="oldest" className="bg-[#1f2937]">
                    Oldest
                  </option>

                  <option value="mostLiked" className="bg-[#1f2937]">
                    Most Liked
                  </option>

                  <option value="mostCommented" className="bg-[#1f2937]">
                    Most Commented
                  </option>
                </select>

                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/45">
                  ↓
                </span>
              </div>
            </div>
          </div>
        )}

        {posts.length === 0 ? (
          <div className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.055] px-6 py-24 text-center backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-2xl">
              ✦
            </div>

            <h2 className="mt-6 text-2xl font-semibold tracking-tight">
              No stories yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/50">
              The first chapter hasn't been written yet. Publish your story and
              let the Storyhub community discover it.
            </p>

            {role === "Writer" && (
              <Link
                to="/create-story"
                className="mt-7 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-blue-50"
              >
                Create Your First Story
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-7 space-y-4">
            {sortedPosts.map((post, index) => (
              <article
                key={post.storyId}
                className="premium-story-card group animate-story-card overflow-hidden rounded-2xl border border-white/[0.10] bg-white/[0.055] backdrop-blur-xl transition duration-500 hover:-translate-y-1 hover:border-white/[0.18] hover:bg-white/[0.075] hover:shadow-2xl hover:shadow-black/30"
                style={{
                  animationDelay: `${index * 80}ms`,
                }}
              >
                <div className="flex flex-col md:flex-row">
                  <div className="relative flex shrink-0 items-center justify-center overflow-hidden bg-black/15 p-5 md:w-48">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.10] via-transparent to-violet-500/[0.07]" />

                    {post.thumbnailUrl ? (
                      <img
                        src={`https://localhost:7108${post.thumbnailUrl}`}
                        alt={post.storyTitle}
                        className="relative h-52 w-36 rounded-lg object-contain shadow-2xl shadow-black/40 transition duration-700 group-hover:scale-[1.035]"
                      />
                    ) : (
                      <div className="relative flex h-52 w-36 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-center text-xs text-white/35">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between p-6 sm:p-7 lg:p-8">
                    <div>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-white transition duration-300 group-hover:text-blue-200 sm:text-3xl">
                            {post.storyTitle}
                          </h2>

                          <p className="mt-2 text-sm text-white/45">
                            Written by{" "}
                            <Link
                              to={`/user/${post.userId}`}
                              onClick={(e) => e.stopPropagation()}
                              className="font-medium text-white/75 transition hover:text-blue-300"
                            >
                              {post.userName}
                            </Link>
                          </p>
                        </div>

                        {post.storyTypeName && (
                          <span className="w-fit shrink-0 rounded-full border border-white/10 bg-white/[0.055] px-3.5 py-1.5 text-xs font-medium text-white/60">
                            {post.storyTypeName}
                          </span>
                        )}
                      </div>

                      {post.genres?.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {post.genres.map((genre) => (
                            <span
                              key={genre}
                              className="rounded-full border border-blue-400/15 bg-blue-400/[0.08] px-3 py-1 text-[11px] font-medium tracking-wide text-blue-200/75"
                            >
                              {genre}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="mt-6 max-w-3xl text-sm leading-7 text-white/60 sm:text-[15px]">
                        {post.storyOneLine}
                      </p>
                    </div>

                    <div className="mt-7 flex flex-col gap-5 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-5 text-xs text-white/40">
                        <span className="transition group-hover:text-white/60">
                          ❤️ {post.likeCount}
                        </span>

                        <span className="transition group-hover:text-white/60">
                          💬 {post.commentCount}
                        </span>

                        <span className="hidden sm:inline">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <Link
                        to={`/writer-post/${post.storyId}`}
                        className="group/button inline-flex w-fit items-center gap-3 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/75 transition duration-300 hover:border-white/20 hover:bg-white hover:text-black"
                      >
                        Read Story
                        <span className="transition-transform duration-300 group-hover/button:translate-x-1">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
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

        .premium-story-card {
          position: relative;
        }

        .premium-story-card::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          background: linear-gradient(
            110deg,
            transparent 20%,
            rgba(255, 255, 255, 0.04) 45%,
            rgba(255, 255, 255, 0.08) 50%,
            rgba(255, 255, 255, 0.04) 55%,
            transparent 80%
          );
          transform: translateX(-100%);
          transition: opacity 300ms ease;
        }

        .premium-story-card:hover::before {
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

          .premium-story-card::before {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export default WriterPosts;
