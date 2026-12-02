import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditStory() {
  const { storyId } = useParams();
  const navigate = useNavigate();

  const [storyTitle, setStoryTitle] = useState("");
  const [storyTypeId, setStoryTypeId] = useState("");
  const [storyThumbnailUrl, setStoryThumbnailUrl] = useState("");
  const [storyOneLine, setStoryOneLine] = useState("");
  const [storySummary, setStorySummary] = useState("");
  const [genreIds, setGenreIds] = useState([]);

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailUploading, setThumbnailUploading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  useEffect(() => {
    const getStory = async () => {
      try {
        const response = await api.get(`/WriterPost/${storyId}`);

        const story = response.data;

        setStoryTitle(story.storyTitle || "");
        setStoryTypeId(String(story.storyTypeId || ""));
        setStoryThumbnailUrl(story.thumbnailUrl || "");
        setStoryOneLine(story.storyOneLine || "");
        setStorySummary(story.storySummary || "");

        const storyGenreIds = [];

        story.genres?.forEach((genreName) => {
          const genre = genres.find((item) => item.name === genreName);

          if (genre) {
            storyGenreIds.push(genre.id);
          }
        });

        setGenreIds(storyGenreIds);
      } catch (error) {
        setError(error.response?.data || "Failed to load story");
      } finally {
        setLoading(false);
      }
    };

    getStory();
  }, [storyId]);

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
    setError("");
  };

  const uploadThumbnail = async () => {
    if (!thumbnailFile) {
      return storyThumbnailUrl;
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
    setSaving(true);

    try {
      let thumbnailUrl = storyThumbnailUrl;

      if (thumbnailFile) {
        setThumbnailUploading(true);

        thumbnailUrl = await uploadThumbnail();

        setThumbnailUploading(false);
      }

      await api.put(`/WriterPost/${storyId}`, {
        storyTypeId: Number(storyTypeId),
        storyTitle,
        storyThumbnailUrl: thumbnailUrl,
        storyOneLine,
        storySummary,
        genreIds,
      });

      navigate(`/writer-post/${storyId}`);
    } catch (error) {
      setThumbnailUploading(false);
      setError(error.response?.data || "Failed to update story");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading story...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/profile"
          className="text-sm font-medium text-gray-600 hover:text-black"
        >
          ← Back to Profile
        </Link>

        <h1 className="mt-6 text-3xl font-bold">Edit Story</h1>

        <p className="mt-2 text-gray-500">Update your story details.</p>

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl border bg-white p-8 shadow-sm"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Story Title
            </label>

            <input
              type="text"
              value={storyTitle}
              onChange={(e) => setStoryTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Story Type</label>

            <select
              value={storyTypeId}
              onChange={(e) => setStoryTypeId(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
            >
              <option value="">Select story type</option>
              <option value="1">Feature Film</option>
              <option value="2">Short Film</option>
              <option value="3">Web Series</option>
              <option value="4">TV Series</option>
              <option value="5">Documentary</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Genres</label>

            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => handleGenreToggle(genre.id)}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    genreIds.includes(genre.id)
                      ? "bg-black text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Thumbnail</label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleThumbnailChange}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
            />

            {thumbnailFile && (
              <p className="mt-2 text-sm text-gray-500">
                Selected: {thumbnailFile.name}
              </p>
            )}

            {!thumbnailFile && storyThumbnailUrl && (
              <p className="mt-2 text-sm text-gray-500">
                Current thumbnail will be kept unless you choose a new one.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">One Line</label>

            <input
              type="text"
              value={storyOneLine}
              onChange={(e) => setStoryOneLine(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Story Summary
            </label>

            <textarea
              value={storySummary}
              onChange={(e) => setStorySummary(e.target.value)}
              rows="10"
              required
              className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-black px-6 py-3 font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {thumbnailUploading
                ? "Uploading Thumbnail..."
                : saving
                  ? "Saving..."
                  : "Save Changes"}
            </button>

            <Link
              to={`/writer-post/${storyId}`}
              className="rounded-lg border border-gray-300 px-6 py-3 font-medium hover:bg-gray-100"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditStory;
