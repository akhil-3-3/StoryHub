import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function ProducerPosts() {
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
      const response = await api.get("/ProducerPost");

      setPosts(response.data);
    } catch (error) {
      setError(error.response?.data || "Failed to load producer requirements");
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

    if (sortBy === "highestBudget") {
      return b.budget - a.budget;
    }

    if (sortBy === "lowestBudget") {
      return a.budget - b.budget;
    }

    return 0;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111827] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-violet-300"></div>

          <p className="text-sm tracking-wide text-white/50">
            Loading production calls
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[15%] top-[-220px] h-[550px] w-[650px] rounded-full bg-violet-500/15 blur-[150px]" />

        <div className="absolute right-[5%] top-[20%] h-[500px] w-[500px] rounded-full bg-blue-500/12 blur-[150px]" />

        <div className="absolute bottom-[-250px] left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-cyan-500/8 blur-[150px]" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        <header className="animate-premium-fade">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-10 bg-violet-400"></span>

                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300">
                  Storyhub
                </span>
              </div>

              <h1 className="text-5xl font-semibold tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
                Production Calls
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-white/55 sm:text-lg">
                Discover stories, genres and creative projects that producers
                are looking for.
              </p>
            </div>

            {role === "Producer" && (
              <Link
                to="/create-producer-post"
                className="group relative inline-flex w-fit items-center gap-3 overflow-hidden rounded-full border border-white/15 bg-white px-6 py-3.5 text-sm font-semibold text-black shadow-2xl shadow-black/20 transition duration-300 hover:scale-[1.02] hover:bg-violet-50"
              >
                <span className="relative z-10">Post Production Call</span>

                <span className="relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>

                <span className="absolute inset-0 -translate-x-full bg-violet-100 transition-transform duration-500 group-hover:translate-x-0" />
              </Link>
            )}
          </div>

          <div className="mt-12 h-px bg-gradient-to-r from-white/20 via-white/10 to-transparent" />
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
              {posts.length === 1 ? "production call" : "production calls"}{" "}
              available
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
                  className="appearance-none rounded-full border border-white/10 bg-white/[0.06] py-2.5 pl-4 pr-10 text-sm font-medium text-white/75 outline-none backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.09] focus:border-white/30"
                >
                  <option value="latest" className="bg-[#1f2937]">
                    Latest
                  </option>

                  <option value="oldest" className="bg-[#1f2937]">
                    Oldest
                  </option>

                  <option value="highestBudget" className="bg-[#1f2937]">
                    Highest Budget
                  </option>

                  <option value="lowestBudget" className="bg-[#1f2937]">
                    Lowest Budget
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
          <div className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.055] px-6 py-24 text-center shadow-2xl shadow-black/10 backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-violet-300/15 bg-violet-400/[0.08] text-2xl">
              🎬
            </div>

            <h2 className="mt-6 text-2xl font-semibold tracking-tight">
              No production calls yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/45">
              Producers haven't posted any requirements yet. New production
              calls will appear here.
            </p>

            {role === "Producer" && (
              <Link
                to="/create-producer-post"
                className="mt-7 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-violet-50"
              >
                Create Your First Production Call
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-7 space-y-4">
            {sortedPosts.map((post, index) => (
              <article
                key={post.producerPostId}
                className="premium-producer-card group animate-producer-card overflow-hidden rounded-2xl border border-white/[0.10] bg-white/[0.055] backdrop-blur-xl transition duration-500 hover:-translate-y-1 hover:border-white/[0.18] hover:bg-white/[0.075] hover:shadow-2xl hover:shadow-black/20"
                style={{
                  animationDelay: `${index * 80}ms`,
                }}
              >
                <div className="flex flex-col md:flex-row">
                  <div className="relative flex shrink-0 items-center justify-center overflow-hidden bg-white/[0.025] p-6 md:w-48">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/[0.12] via-transparent to-blue-500/[0.08]" />

                    <div className="relative">
                      <div className="absolute -inset-3 rounded-full bg-violet-500/10 blur-xl transition duration-500 group-hover:bg-violet-500/20" />

                      {post.profileImgUrl ? (
                        <img
                          src={`https://localhost:7108${post.profileImgUrl}`}
                          alt={post.userName}
                          className="relative h-28 w-28 rounded-full border border-white/20 object-cover shadow-2xl shadow-black/40 transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/45 shadow-2xl shadow-black/40">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="h-14 w-14"
                          >
                            <path
                              fillRule="evenodd"
                              d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm0 4a3 3 0 1 1-3 3 3 3 0 0 1 3-3Zm0 12a7.96 7.96 0 0 1-5.33-2.05A5.99 5.99 0 0 1 12 13a5.99 5.99 0 0 1 5.33 2.95A7.96 7.96 0 0 1 12 18Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between p-6 sm:p-7 lg:p-8">
                    <div>
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-300/75">
                            Production Call
                          </p>

                          <h2 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-white transition duration-300 group-hover:text-violet-200 sm:text-3xl">
                            {post.description}
                          </h2>

                          <p className="mt-3 text-sm text-white/40">
                            Posted by{" "}
                            <Link
                              to={`/user/${post.userId}`}
                              className="font-medium text-white/70 transition hover:text-violet-300"
                            >
                              {post.userName}
                            </Link>
                          </p>
                        </div>

                        <div className="shrink-0 sm:text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
                            Budget
                          </p>

                          <p className="mt-1 text-2xl font-semibold tracking-tight text-white">
                            ₹{post.budget?.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {post.storyTypeName && (
                          <span className="rounded-full border border-white/10 bg-white/[0.055] px-3.5 py-1.5 text-xs font-medium text-white/55">
                            {post.storyTypeName}
                          </span>
                        )}

                        {post.genres?.map((genre) => (
                          <span
                            key={genre}
                            className="rounded-full border border-violet-400/15 bg-violet-400/[0.08] px-3 py-1 text-[11px] font-medium tracking-wide text-violet-200/75"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-7 flex flex-col gap-5 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-5 text-xs text-white/35">
                        <span>
                          Posted {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <Link
                        to={`/producer-post/${post.producerPostId}`}
                        className="group/button inline-flex w-fit items-center gap-3 rounded-full border border-white/10 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-white/75 transition duration-300 hover:border-white/20 hover:bg-white hover:text-black"
                      >
                        View Production Call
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

        @keyframes producerCard {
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

        .animate-producer-card {
          animation: producerCard 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .premium-producer-card {
          position: relative;
        }

        .premium-producer-card::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          background: linear-gradient(
            110deg,
            transparent 20%,
            rgba(255, 255, 255, 0.04) 45%,
            rgba(255, 255, 255, 0.09) 50%,
            rgba(255, 255, 255, 0.04) 55%,
            transparent 80%
          );
          transform: translateX(-100%);
        }

        .premium-producer-card:hover::before {
          opacity: 1;
          animation: producerShine 1.2s ease forwards;
        }

        @keyframes producerShine {
          from {
            transform: translateX(-100%);
          }

          to {
            transform: translateX(100%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-premium-fade,
          .animate-producer-card {
            animation: none;
          }

          .premium-producer-card::before {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export default ProducerPosts;
