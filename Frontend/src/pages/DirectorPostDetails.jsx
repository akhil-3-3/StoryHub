import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function DirectorPostDetails() {
  const { directorPostId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPost();
  }, [directorPostId]);

  const loadPost = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/DirectorPost/${directorPostId}`);

      setPost(response.data);
    } catch (error) {
      setError(error.response?.data || "Failed to load director requirement.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#111827] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-250px] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet-500/15 blur-[140px]" />

          <div className="absolute bottom-[-200px] left-[-150px] h-[450px] w-[450px] rounded-full bg-blue-500/15 blur-[140px]" />

          <div className="absolute right-[-150px] top-[35%] h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[140px]" />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-violet-300" />

          <p className="text-sm tracking-wide text-white/45">
            Loading director call
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#111827] px-5 py-10 text-white sm:px-8 sm:py-14">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-250px] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet-500/10 blur-[140px]" />
        </div>

        <main className="relative z-10 mx-auto max-w-4xl">
          <button
            type="button"
            onClick={() => navigate("/director-posts")}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/70 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
          >
            <span className="text-lg">←</span>
            Back to Director Calls
          </button>

          <div className="rounded-3xl border border-red-400/20 bg-red-400/10 px-6 py-6 text-sm leading-7 text-red-300 backdrop-blur-xl">
            {error}
          </div>
        </main>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#111827] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-250px] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet-500/10 blur-[140px]" />
        </div>

        <div className="relative z-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-2xl">
            ✦
          </div>

          <h2 className="mt-6 text-2xl font-semibold">
            Director requirement not found
          </h2>

          <button
            type="button"
            onClick={() => navigate("/director-posts")}
            className="mt-6 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-violet-50"
          >
            Back to Director Calls
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[750px] -translate-x-1/2 rounded-full bg-violet-500/15 blur-[150px]" />

        <div className="absolute bottom-[-250px] left-[-150px] h-[500px] w-[500px] rounded-full bg-blue-500/15 blur-[140px]" />

        <div className="absolute right-[-150px] top-[40%] h-[450px] w-[450px] rounded-full bg-cyan-500/10 blur-[140px]" />
      </div>

      {/* Background grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        {/* Back button */}
        <button
          type="button"
          onClick={() => navigate("/director-posts")}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/70 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
        >
          <span className="text-lg">←</span>
          Back to Director Calls
        </button>

        {/* Main card */}
        <article className="premium-detail-card animate-premium-fade overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] shadow-2xl shadow-black/30 backdrop-blur-xl">
          {/* Profile section */}
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />

            <div className="flex flex-col gap-7 sm:flex-row sm:items-start">
              {/* Profile image */}
              <div className="relative shrink-0">
                {post.profileImgUrl ? (
                  <img
                    src={`https://localhost:7108${post.profileImgUrl}`}
                    alt={post.userName}
                    className="h-24 w-24 rounded-2xl border border-white/10 object-cover shadow-2xl shadow-black/25 sm:h-28 sm:w-28"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-white/10 bg-violet-500/10 text-3xl font-semibold text-violet-200 sm:h-28 sm:w-28 sm:text-4xl">
                    {post.userName?.charAt(0)?.toUpperCase() || "D"}
                  </div>
                )}
              </div>

              {/* Director information */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Link
                      to={`/user/${post.userId}`}
                      className="text-2xl font-semibold tracking-tight text-white transition hover:text-violet-300 sm:text-3xl"
                    >
                      {post.userName}
                    </Link>

                    <p className="mt-1 text-sm text-white/35">Director</p>
                  </div>

                  {post.storyTypeName && (
                    <span className="w-fit rounded-full border border-violet-400/15 bg-violet-400/[0.08] px-4 py-2 text-xs font-medium text-violet-200/80">
                      {post.storyTypeName}
                    </span>
                  )}
                </div>

                {/* Genres */}
                {post.genres?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {post.genres.map((genre) => (
                      <span
                        key={genre}
                        className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-xs font-medium tracking-wide text-white/55"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-5 text-xs text-white/30">
                  Posted {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="mx-6 h-px bg-white/[0.08] sm:mx-8 lg:mx-10" />

          {/* Requirement */}
          <div className="p-6 sm:p-8 lg:p-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-violet-400" />

              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
                Director Call
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              What I'm Looking For
            </h1>

            <p className="mt-6 whitespace-pre-wrap text-[15px] leading-8 text-white/60">
              {post.description}
            </p>
          </div>

          {/* Profile action only */}
          <div className="border-t border-white/[0.08] px-6 py-6 sm:px-8 lg:px-10">
            <Link
              to={`/user/${post.userId}`}
              className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-6 py-3 text-sm font-medium text-white/75 transition duration-300 hover:border-white/20 hover:bg-white hover:text-black"
            >
              View Director Profile
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </article>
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

        .animate-premium-fade {
          animation: premiumFade 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .premium-detail-card {
          position: relative;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-premium-fade {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export default DirectorPostDetails;
