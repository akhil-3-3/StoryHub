import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditDirectorPost() {
  const { directorPostId } = useParams();
  const navigate = useNavigate();

  const [storyTypeId, setStoryTypeId] = useState("");
  const [description, setDescription] = useState("");
  const [genreIds, setGenreIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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

  useEffect(() => {
    loadPost();
  }, [directorPostId]);

  const loadPost = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/DirectorPost/${directorPostId}`);

      const post = response.data;

      setStoryTypeId(String(post.storyTypeId));
      setDescription(post.description || "");

      const selectedGenreIds = genres
        .filter((genre) => post.genres?.includes(genre.name))
        .map((genre) => genre.id);

      setGenreIds(selectedGenreIds);
    } catch (error) {
      setError(error.response?.data || "Failed to load director requirement.");
    } finally {
      setLoading(false);
    }
  };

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
      setSaving(true);

      await api.put(`/DirectorPost/${directorPostId}`, {
        storyTypeId: Number(storyTypeId),
        description,
        genreIds,
      });

      navigate(`/director-post/${directorPostId}`);
    } catch (error) {
      setError(
        error.response?.data || "Failed to update director requirement.",
      );
    } finally {
      setSaving(false);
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
            Loading requirement
          </p>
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
        {/* Back */}
        <button
          type="button"
          onClick={() => navigate(`/director-post/${directorPostId}`)}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/70 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
        >
          <span className="text-lg">←</span>
          Back to Requirement
        </button>

        {/* Main card */}
        <div className="premium-edit-card animate-premium-fade overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] shadow-2xl shadow-black/30 backdrop-blur-xl">
          {/* Header */}
          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />

            <div className="mb-2 flex items-center gap-3">
              <span className="h-px w-8 bg-violet-400" />

              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300">
                Storyhub
              </p>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              Edit Director Requirement
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/50 sm:text-base">
              Update the kind of story you are looking for.
            </p>
          </div>

          {/* Divider */}
          <div className="h-px bg-white/[0.08]" />

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-8 p-6 sm:p-8 lg:p-10"
          >
            {/* Error */}
            {error && (
              <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm leading-6 text-red-300">
                {error}
              </div>
            )}

            {/* Story Type */}
            <div>
              <label className="mb-3 block text-sm font-medium text-white/75">
                Story Type
              </label>

              <div className="relative">
                <select
                  value={storyTypeId}
                  onChange={(e) => setStoryTypeId(e.target.value)}
                  className="w-full appearance-none rounded-2xl border border-white/10 bg-white/[0.045] px-5 py-4 pr-12 text-sm text-white outline-none backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.065] focus:border-violet-400/40 focus:bg-white/[0.07]"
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

                <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-xs text-white/40">
                  ↓
                </span>
              </div>
            </div>

            {/* Genres */}
            <div>
              <div className="mb-3 flex items-end justify-between gap-4">
                <label className="block text-sm font-medium text-white/75">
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
                      className={`group cursor-pointer rounded-xl border px-4 py-3.5 text-sm transition duration-200 ${
                        selected
                          ? "border-violet-400/30 bg-violet-400/[0.10] text-violet-200"
                          : "border-white/10 bg-white/[0.035] text-white/45 hover:border-white/20 hover:bg-white/[0.06] hover:text-white/70"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => handleGenreChange(genre.id)}
                        className="sr-only"
                      />

                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border text-[10px] transition ${
                            selected
                              ? "border-violet-300 bg-violet-400 text-black"
                              : "border-white/20 bg-white/[0.03]"
                          }`}
                        >
                          {selected && "✓"}
                        </span>

                        <span>{genre.name}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="mb-3 flex items-end justify-between gap-4">
                <label className="block text-sm font-medium text-white/75">
                  Description
                </label>

                <span className="text-xs text-white/30">
                  {description.length} characters
                </span>
              </div>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={9}
                placeholder="Describe the kind of story you are looking for..."
                className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.045] px-5 py-4 text-sm leading-7 text-white outline-none placeholder:text-white/20 transition hover:border-white/20 hover:bg-white/[0.06] focus:border-violet-400/40 focus:bg-white/[0.07]"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-7 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate(`/director-post/${directorPostId}`)}
                className="rounded-full border border-white/10 bg-white/[0.045] px-6 py-3.5 text-sm font-medium text-white/65 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="group relative overflow-hidden rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black shadow-xl shadow-black/20 transition duration-300 hover:scale-[1.01] hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="relative z-10">
                  {saving ? "Saving..." : "Save Changes"}
                </span>

                {!saving && (
                  <span className="relative z-10 ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                )}

                {!saving && (
                  <span className="absolute inset-0 -translate-x-full bg-violet-100 transition-transform duration-500 group-hover:translate-x-0" />
                )}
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
          animation: premiumFade 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .premium-edit-card {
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

export default EditDirectorPost;
