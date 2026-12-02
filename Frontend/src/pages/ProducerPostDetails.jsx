import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function ProducerPostDetails() {
  const { producerPostId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPost();
  }, [producerPostId]);

  const getPost = async () => {
    try {
      const response = await api.get(`/ProducerPost/${producerPostId}`);

      setPost(response.data);
    } catch (error) {
      setError(error.response?.data || "Failed to load producer requirement.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-800">
        <p className="text-white">Loading requirement...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-800 px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-gray-900">
              Requirement not found
            </h1>

            <p className="mt-3 text-gray-500">
              {error || "This producer requirement does not exist."}
            </p>

            <button
              onClick={() => navigate("/producer-posts")}
              className="mt-6 rounded-lg bg-black px-5 py-3 font-medium text-white transition hover:bg-gray-800"
            >
              Back to Producer Posts
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-800 px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => navigate("/producer-posts")}
          className="mb-6 text-sm font-medium text-white hover:underline"
        >
          ← Back to Producer Posts
        </button>

        <div className="overflow-hidden rounded-2xl bg-white shadow-lg">
          <div className="bg-gray-100 px-8 py-10">
            <p className="text-sm font-medium text-gray-500">
              Producer Requirement
            </p>

            <h1 className="mt-3 text-3xl font-bold text-gray-900">
              {post.storyTypeName}
            </h1>

            <p className="mt-3 text-gray-600">
              Posted by{" "}
              <Link
                to={`/user/${post.userId}`}
                className="font-semibold text-gray-900 hover:text-blue-600 hover:underline"
              >
                {post.userName}
              </Link>
            </p>
          </div>

          <div className="p-8">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-200 p-5">
                <p className="text-sm text-gray-500">Story Type</p>

                <p className="mt-2 text-lg font-semibold text-gray-900">
                  {post.storyTypeName}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 p-5">
                <p className="text-sm text-gray-500">Budget</p>

                <p className="mt-2 text-lg font-semibold text-gray-900">
                  ₹{post.budget?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-gray-900">Genres</h2>

              <div className="mt-3 flex flex-wrap gap-2">
                {post.genres?.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-gray-900">
                Requirement
              </h2>

              <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-700">
                {post.description}
              </p>
            </div>

            <div className="mt-8 border-t border-gray-200 pt-6">
              <p className="text-sm text-gray-500">Posted on</p>

              <p className="mt-1 text-sm font-medium text-gray-700">
                {new Date(post.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="mt-8">
              <Link
                to={`/user/${post.userId}`}
                className="inline-block rounded-lg bg-black px-6 py-3 font-medium text-white transition hover:bg-gray-800"
              >
                View Producer Profile →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProducerPostDetails;
