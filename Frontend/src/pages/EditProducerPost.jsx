import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditProducerPost() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [storyTypeId, setStoryTypeId] = useState("");
  const [budget, setBudget] = useState("");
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
    const getPost = async () => {
      try {
        const response = await api.get(`/ProducerPost/${id}`);

        const post = response.data;

        setStoryTypeId(post.storyTypeId?.toString() || "");
        setBudget(post.budget?.toString() || "");
        setDescription(post.description || "");

        const selectedGenres =
          post.genreIds ||
          post.genres
            ?.map((genre) => {
              if (typeof genre === "number") {
                return genre;
              }

              const foundGenre = genres.find((item) => item.name === genre);

              return foundGenre?.id;
            })
            .filter(Boolean) ||
          [];

        setGenreIds(selectedGenres);
      } catch (error) {
        setError(error.response?.data || "Failed to load production call.");
      } finally {
        setLoading(false);
      }
    };

    getPost();
  }, [id]);

  const handleGenreChange = (genreId) => {
    setGenreIds((current) =>
      current.includes(genreId)
        ? current.filter((item) => item !== genreId)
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

    if (!budget) {
      setError("Please enter a budget.");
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
      setSaving(true);

      await api.put(`/ProducerPost/${id}`, {
        storyTypeId: Number(storyTypeId),
        budget: Number(budget),
        description: description.trim(),
        genreIds,
      });

      navigate(`/producer-post/${id}`);
    } catch (error) {
      setError(error.response?.data || "Failed to update production call.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111827] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-violet-300" />

          <p className="text-sm text-white/50">Loading production call...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] px-5 py-10 text-white sm:px-8 sm:py-14 lg:py-20">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[15%] top-[-220px] h-[550px] w-[650px] rounded-full bg-violet-500/15 blur-[150px]" />

        <div className="absolute right-[5%] top-[25%] h-[500px] w-[500px] rounded-full bg-blue-500/12 blur-[150px]" />

        <div className="absolute bottom-[-250px] left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-cyan-500/8 blur-[150px]" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-3xl">
        <div className="mb-8">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-10 bg-violet-400" />

            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300">
              Storyhub
            </span>
          </div>

          <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
            Edit Production Call
          </h1>

          <p className="mt-3 text-sm leading-7 text-white/45">
            Update your production requirements.
          </p>
        </div>

        <div className="rounded-3xl border border-white/[0.10] bg-white/[0.055] p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-8">
          {error && (
            <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Story Type
              </label>

              <select
                value={storyTypeId}
                onChange={(e) => setStoryTypeId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-400/50 focus:bg-white/[0.08]"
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

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Budget
              </label>

              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Enter budget"
                min="0"
                className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition focus:border-violet-400/50 focus:bg-white/[0.08]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the kind of story or project you are looking for..."
                rows={6}
                className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm leading-7 text-white placeholder:text-white/25 outline-none transition focus:border-violet-400/50 focus:bg-white/[0.08]"
              />
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-white/70">
                Genres
              </label>

              <div className="flex flex-wrap gap-2">
                {genres.map((genre) => {
                  const selected = genreIds.includes(genre.id);

                  return (
                    <button
                      key={genre.id}
                      type="button"
                      onClick={() => handleGenreChange(genre.id)}
                      className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                        selected
                          ? "border-violet-300/30 bg-violet-400/20 text-violet-200"
                          : "border-white/10 bg-white/[0.04] text-white/50 hover:border-white/20 hover:bg-white/[0.07] hover:text-white/75"
                      }`}
                    >
                      {genre.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate(`/producer-post/${id}`)}
                className="rounded-xl border border-white/10 bg-white/[0.05] px-6 py-3 text-sm font-medium text-white/65 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default EditProducerPost;
