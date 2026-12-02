import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function CreateStory() {
  const navigate = useNavigate();

  const [storyTitle, setStoryTitle] = useState("");
  const [storyTypeId, setStoryTypeId] = useState("");
  const [storyThumbnailUrl, setStoryThumbnailUrl] = useState("");
  const [storyOneLine, setStoryOneLine] = useState("");
  const [storySummary, setStorySummary] = useState("");
  const [genreIds, setGenreIds] = useState([]);

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailUploading, setThumbnailUploading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const handleGenreToggle = (genreId) => {
    setGenreIds((current) =>
      current.includes(genreId)
        ? current.filter((id) => id !== genreId)
        : [...current, genreId],
    );
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    setThumbnailFile(file);
    setStoryThumbnailUrl("");
    setError("");
  };

  const uploadThumbnail = async () => {
    if (!thumbnailFile) {
      return null;
    }

    const formData = new FormData();
    formData.append("file", thumbnailFile);

    const response = await api.post("/WriterPost/thumbnail", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data.imageUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (genreIds.length === 0) {
      setError("Please select at least one genre.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      let thumbnailUrl = storyThumbnailUrl;

      if (thumbnailFile) {
        setThumbnailUploading(true);
        thumbnailUrl = await uploadThumbnail();
        setThumbnailUploading(false);
      }

      await api.post("/WriterPost", {
        storyTypeId: Number(storyTypeId),
        storyTitle,
        storyThumbnailUrl: thumbnailUrl,
        storyOneLine,
        storySummary,
        genreIds,
      });

      navigate("/writer-posts");
    } catch (error) {
      setThumbnailUploading(false);
      setError(error.response?.data || "Failed to create story");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] px-6 py-12 text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute -right-32 top-1/4 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-[0.025]">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => navigate("/writer-posts")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-white"
        >
          ← Back to Stories
        </button>

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400/80">
            Writer
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Create Story
          </h1>

          <p className="mt-3 text-white/50">
            Share your story with the Storyhub creative community.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-white/[0.10] bg-white/[0.055] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8"
        >
          {/* Story Title */}
          <div>
            <label className="mb-2 block text-sm font-medium text-white/85">
              Story Title
            </label>

            <input
              type="text"
              value={storyTitle}
              onChange={(e) => setStoryTitle(e.target.value)}
              placeholder="Enter your story title"
              required
              className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-blue-400/50 focus:bg-white/[0.07]"
            />
          </div>

          {/* Story Type */}
          <div>
            <label className="mb-2 block text-sm font-medium text-white/85">
              Story Type
            </label>

            <select
              value={storyTypeId}
              onChange={(e) => setStoryTypeId(e.target.value)}
              required
              className="w-full rounded-xl border border-white/10 bg-[#182235] px-4 py-3 text-white outline-none transition focus:border-blue-400/50"
            >
              <option value="" className="bg-[#182235]">
                Select story type
              </option>
              <option value="1" className="bg-[#182235]">
                Feature Film
              </option>
              <option value="2" className="bg-[#182235]">
                Short Film
              </option>
              <option value="3" className="bg-[#182235]">
                Web Series
              </option>
              <option value="4" className="bg-[#182235]">
                TV Series
              </option>
              <option value="5" className="bg-[#182235]">
                Documentary
              </option>
            </select>
          </div>

          {/* Genres */}
          <div>
            <label className="mb-3 block text-sm font-medium text-white/85">
              Genres
            </label>

            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => {
                const selected = genreIds.includes(genre.id);

                return (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => handleGenreToggle(genre.id)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      selected
                        ? "border-blue-400/40 bg-blue-500/20 text-blue-200 shadow-lg shadow-blue-500/10"
                        : "border-white/10 bg-white/[0.04] text-white/55 hover:border-white/20 hover:bg-white/[0.08] hover:text-white/80"
                    }`}
                  >
                    {genre.name}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-white/35">
              Select at least one genre.
            </p>
          </div>

          {/* Thumbnail */}
          <div>
            <label className="mb-2 block text-sm font-medium text-white/85">
              Thumbnail
            </label>

            <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.035] px-4 py-7 transition hover:border-blue-400/30 hover:bg-white/[0.055]">
              <div className="text-center">
                <div className="mb-2 text-2xl text-white/35">＋</div>

                <p className="text-sm font-medium text-white/65">
                  Choose thumbnail
                </p>

                <p className="mt-1 text-xs text-white/30">JPG, PNG or WebP</p>
              </div>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleThumbnailChange}
                className="hidden"
              />
            </label>

            {thumbnailFile && (
              <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.035] px-4 py-3">
                <p className="truncate text-sm text-white/60">
                  Selected:{" "}
                  <span className="text-white/85">{thumbnailFile.name}</span>
                </p>
              </div>
            )}
          </div>

          {/* One Line */}
          <div>
            <label className="mb-2 block text-sm font-medium text-white/85">
              One Line
            </label>

            <input
              type="text"
              value={storyOneLine}
              onChange={(e) => setStoryOneLine(e.target.value)}
              placeholder="Describe your story in one line"
              required
              className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-blue-400/50 focus:bg-white/[0.07]"
            />
          </div>

          {/* Story Summary */}
          <div>
            <label className="mb-2 block text-sm font-medium text-white/85">
              Story Summary
            </label>

            <textarea
              value={storySummary}
              onChange={(e) => setStorySummary(e.target.value)}
              placeholder="Write your story summary..."
              rows="8"
              required
              className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-blue-400/50 focus:bg-white/[0.07]"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/writer-posts")}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 font-medium text-white/65 transition hover:bg-white/[0.08] hover:text-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-white px-6 py-3 font-semibold text-[#111827] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {thumbnailUploading
                ? "Uploading Thumbnail..."
                : loading
                  ? "Creating..."
                  : "Create Story"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateStory;
