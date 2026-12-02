import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function CreateDirectorPost() {
  const navigate = useNavigate();

  const [storyTypeId, setStoryTypeId] = useState("");
  const [description, setDescription] = useState("");
  const [genreIds, setGenreIds] = useState([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const storyTypes = [
    { id: 1, name: "Feature Film" },
    { id: 2, name: "Short Film" },
    { id: 3, name: "Web Series" },
    { id: 4, name: "TV Series" },
    { id: 5, name: "Documentary" },
  ];

  const genres = [
    { id: 1, name: "Action" },
    { id: 2, name: "Adventure" },
    { id: 3, name: "Comedy" },
    { id: 4, name: "Crime" },
    { id: 5, name: "Drama" },
    { id: 6, name: "Fantasy" },
    { id: 7, name: "Horror" },
    { id: 8, name: "Liminal" },
    { id: 9, name: "Mystery" },
    { id: 10, name: "Romance" },
    { id: 11, name: "Sci-Fi" },
    { id: 12, name: "Thriller" },
    { id: 13, name: "Historical" },
    { id: 14, name: "Musical" },
    { id: 15, name: "Psychological" },
    { id: 16, name: "Documentary" },
    { id: 17, name: "Animation" },
    { id: 18, name: "Family" },
    { id: 19, name: "Sports" },
    { id: 20, name: "War" },
    { id: 21, name: "Supernatural" },
  ];

  const handleGenreChange = (genreId) => {
    setGenreIds((current) =>
      current.includes(genreId)
        ? current.filter((id) => id !== genreId)
        : [...current, genreId],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!storyTypeId) {
      setError("Please select a story type.");
      return;
    }

    if (!description.trim()) {
      setError("Description is required.");
      return;
    }

    if (genreIds.length === 0) {
      setError("Please select at least one genre.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/DirectorPost", {
        storyTypeId: Number(storyTypeId),
        description,
        genreIds,
      });

      navigate("/director-posts");
    } catch (error) {
      setError(
        error.response?.data || "Failed to create director requirement.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[750px] -translate-x-1/2 rounded-full bg-violet-500/15 blur-[150px]" />

        <div className="absolute bottom-[-250px] left-[-150px] h-[500px] w-[500px] rounded-full bg-blue-500/15 blur-[140px]" />

        <div className="absolute right-[-150px] top-[35%] h-[450px] w-[450px] rounded-full bg-cyan-500/10 blur-[140px]" />
      </div>

      {/* Background grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        {/* Header */}
        <header className="animate-premium-fade">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-violet-400" />

            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300">
              Storyhub
            </span>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                Post Director Requirement
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-white/55 sm:text-lg">
                Tell writers what kind of story you are looking for.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/director-posts")}
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/70 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
            >
              <span className="text-lg">←</span>
              Back
            </button>
          </div>

          <div className="mt-10 h-px bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
        </header>

        {/* Main form */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] shadow-2xl shadow-black/30 backdrop-blur-xl">
          {/* Form heading */}
          <div className="border-b border-white/[0.08] px-6 py-6 sm:px-8 lg:px-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/80">
              Director Call
            </p>

            <h2 className="mt-2 text-xl font-semibold text-white">
              What kind of story are you looking for?
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/40">
              Give writers enough information to understand your creative
              requirements.
            </p>
          </div>

          <div className="px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
            {error && (
              <div className="mb-8 rounded-2xl border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm leading-6 text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-9">
              {/* Story Type */}
              <div>
                <label className="mb-3 block text-sm font-medium text-white/75">
                  Story Type
                </label>

                <select
                  value={storyTypeId}
                  onChange={(e) => setStoryTypeId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3.5 text-sm text-white outline-none transition hover:border-white/20 hover:bg-white/[0.07] focus:border-violet-400/40 focus:bg-white/[0.07]"
                >
                  <option value="" className="bg-[#1f2937]">
                    Select story type
                  </option>

                  {storyTypes.map((type) => (
                    <option
                      key={type.id}
                      value={type.id}
                      className="bg-[#1f2937]"
                    >
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Genres */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <label className="block text-sm font-medium text-white/75">
                      Genres
                    </label>

                    <p className="mt-1 text-xs text-white/30">
                      Select the genres that match your requirement.
                    </p>
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-xs text-white/45">
                    {genreIds.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {genres.map((genre) => {
                    const selected = genreIds.includes(genre.id);

                    return (
                      <label
                        key={genre.id}
                        className={`group flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition duration-200 ${
                          selected
                            ? "border-violet-400/30 bg-violet-400/10"
                            : "border-white/[0.08] bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.05]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => handleGenreChange(genre.id)}
                          className="sr-only"
                        />

                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                            selected
                              ? "border-violet-400 bg-violet-400 text-black"
                              : "border-white/20 bg-white/[0.03]"
                          }`}
                        >
                          {selected && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              className="h-3 w-3"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.3a1 1 0 0 1-1.42.003L3.29 9.247a1 1 0 1 1 1.42-1.406l4.039 4.08 6.544-6.585a1 1 0 0 1 1.411-.046Z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </span>

                        <span
                          className={`text-sm transition ${
                            selected
                              ? "font-medium text-violet-200"
                              : "text-white/50 group-hover:text-white/70"
                          }`}
                        >
                          {genre.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="mb-3 block text-sm font-medium text-white/75">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={8}
                  placeholder="Describe the kind of story you are looking for..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3.5 text-sm leading-7 text-white outline-none placeholder:text-white/25 transition hover:border-white/20 hover:bg-white/[0.07] focus:border-violet-400/40 focus:bg-white/[0.07]"
                />

                <p className="mt-2 text-xs text-white/30">
                  Be specific about the story, themes, characters or creative
                  direction you have in mind.
                </p>
              </div>

              {/* Submit */}
              <div className="border-t border-white/[0.08] pt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-white px-6 py-4 text-sm font-semibold text-black shadow-xl shadow-black/20 transition duration-300 hover:scale-[1.01] hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="relative z-10">
                    {loading ? "Publishing..." : "Publish Requirement"}
                  </span>

                  {!loading && (
                    <span className="relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  )}

                  <span className="absolute inset-0 -translate-x-full bg-violet-100 transition-transform duration-500 group-hover:translate-x-0" />
                </button>

                <p className="mt-4 text-center text-xs text-white/25">
                  Your requirement will be visible to writers on Storyhub.
                </p>
              </div>
            </form>
          </div>
        </div>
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
          animation: premiumFade 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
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

export default CreateDirectorPost;
