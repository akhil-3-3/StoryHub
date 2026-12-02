import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function CreateProducerPost() {
  const navigate = useNavigate();

  const [storyTypeId, setStoryTypeId] = useState("");
  const [budget, setBudget] = useState("");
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

    if (!budget || Number(budget) < 0) {
      setError("Please enter a valid budget.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter a description.");
      return;
    }

    if (genreIds.length === 0) {
      setError("Please select at least one genre.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/ProducerPost", {
        storyTypeId: Number(storyTypeId),
        budget: Number(budget),
        description,
        genreIds,
      });

      navigate("/producer-posts");
    } catch (error) {
      setError(
        error.response?.data || "Failed to create production call.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08090c] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[15%] top-[-250px] h-[550px] w-[650px] rounded-full bg-violet-500/10 blur-[150px]" />

        <div className="absolute right-[-150px] top-[30%] h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[150px]" />

        <div className="absolute bottom-[-250px] left-1/2 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-cyan-500/5 blur-[150px]" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        <header className="animate-premium-fade">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-violet-400"></span>

            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300">
              Storyhub
            </span>
          </div>

          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
            Post a Production Call
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-white/45 sm:text-lg">
            Tell writers and directors what kind of project, story or creative
            idea you are looking for.
          </p>
        </header>

        <div className="mt-10 h-px bg-gradient-to-r from-white/15 via-white/5 to-transparent" />

        <div className="mt-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8 lg:p-10">
          {error && (
            <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm leading-6 text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="mb-3 block text-sm font-medium text-white/70">
                Story Type
              </label>

              <select
                value={storyTypeId}
                onChange={(e) => setStoryTypeId(e.target.value)}
                className="w-full appearance-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white outline-none transition hover:border-white/20 hover:bg-white/[0.06] focus:border-violet-400/50 focus:bg-white/[0.06]"
              >
                <option value="" className="bg-[#111318]">
                  Select story type
                </option>

                {storyTypes.map((type) => (
                  <option
                    key={type.id}
                    value={type.id}
                    className="bg-[#111318]"
                  >
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-white/70">
                Budget
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/35">
                  ₹
                </span>

                <input
                  type="number"
                  min="0"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="Enter project budget"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3.5 pl-9 pr-4 text-sm text-white placeholder:text-white/25 outline-none transition hover:border-white/20 hover:bg-white/[0.06] focus:border-violet-400/50 focus:bg-white/[0.06]"
                />
              </div>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-white/70">
                What are you looking for?
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the kind of story, screenplay or project you are looking for..."
                rows="7"
                className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm leading-7 text-white placeholder:text-white/25 outline-none transition hover:border-white/20 hover:bg-white/[0.06] focus:border-violet-400/50 focus:bg-white/[0.06]"
              />

              <p className="mt-2 text-xs text-white/25">
                Be specific about the kind of project you want to discover.
              </p>
            </div>

            <div>
              <div className="mb-4 flex items-center justify-between">
                <label className="block text-sm font-medium text-white/70">
                  Genres
                </label>

                <span className="text-xs text-white/30">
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

            <div className="border-t border-white/[0.07] pt-8">
              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-black transition duration-300 hover:scale-[1.01] hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="relative z-10">
                  {loading ? "Posting..." : "Post Production Call"}
                </span>

                {!loading && (
                  <span className="relative z-10 text-lg transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                )}

                <span className="absolute inset-0 -translate-x-full bg-violet-100 transition-transform duration-500 group-hover:translate-x-0" />
              </button>
            </div>
          </form>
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

export default CreateProducerPost;