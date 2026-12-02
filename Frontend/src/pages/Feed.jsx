import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    try {
      const response = await api.get("/Feed");

      setPosts(response.data || []);
    } catch (error) {
      console.error(error);
      setError("Unable to load feed.");
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (url) => {
    if (!url) {
      return null;
    }

    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }

    return `https://localhost:7108${url}`;
  };

  const getPostLink = (post) => {
    if (post.postType === "Writer") {
      return `/writer-post/${post.postId}`;
    }

    if (post.postType === "Producer") {
      return `/producer-post/${post.postId}`;
    }

    if (post.postType === "Director") {
      return `/director-post/${post.postId}`;
    }

    return "#";
  };

  const getRoleLabel = (postType) => {
    if (postType === "Writer") {
      return "Writer";
    }

    if (postType === "Producer") {
      return "Producer";
    }

    if (postType === "Director") {
      return "Director";
    }

    return postType;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111827] px-6 py-10 text-white">
        <div className="mx-auto max-w-3xl">
          <p className="text-gray-400">Loading feed...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#111827] px-6 py-10 text-white">
        <div className="mx-auto max-w-3xl">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111827] px-4 py-8 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Your Feed</h1>

          <p className="mt-2 text-gray-400">Posts from people you follow</p>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-gray-700 bg-[#1f2937] p-8 text-center">
            <h2 className="text-xl font-semibold">Your feed is empty</h2>

            <p className="mt-2 text-gray-400">
              Follow writers, directors, or producers to see their posts here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <article
                key={`${post.postType}-${post.postId}`}
                className="overflow-hidden rounded-2xl border border-gray-700 bg-[#1f2937]"
              >
                {/* USER */}

                <div className="flex items-center justify-between px-5 py-4">
                  <Link
                    to={`/user/${post.userId}`}
                    className="flex items-center gap-3"
                  >
                    {post.profileImgUrl ? (
                      <img
                        src={getImageUrl(post.profileImgUrl)}
                        alt={post.userName}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-700 text-lg font-semibold">
                        {post.userName?.charAt(0)?.toUpperCase()}
                      </div>
                    )}

                    <div>
                      <p className="font-semibold">{post.userName}</p>

                      <p className="text-sm text-gray-400">
                        {getRoleLabel(post.postType)}
                      </p>
                    </div>
                  </Link>

                  <span className="rounded-full bg-gray-700 px-3 py-1 text-xs text-gray-300">
                    {post.storyTypeName}
                  </span>
                </div>

                {/* WRITER THUMBNAIL */}

                {post.postType === "Writer" && post.thumbnailUrl && (
                  <img
                    src={getImageUrl(post.thumbnailUrl)}
                    alt={post.storyTitle}
                    className="max-h-[420px] w-full object-cover"
                  />
                )}

                {/* CONTENT */}

                <div className="p-5">
                  {/* WRITER */}

                  {post.postType === "Writer" && (
                    <>
                      <h2 className="text-2xl font-bold">{post.storyTitle}</h2>

                      {post.storyOneLine && (
                        <p className="mt-2 text-gray-300">
                          {post.storyOneLine}
                        </p>
                      )}
                    </>
                  )}

                  {/* PRODUCER */}

                  {post.postType === "Producer" && (
                    <div className="mb-3">
                      <span className="text-sm text-gray-400">Looking for</span>

                      <h2 className="text-2xl font-bold">Production Project</h2>

                      {post.budget !== null && post.budget !== undefined && (
                        <p className="mt-2 text-green-400">
                          Budget: ₹{Number(post.budget).toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>
                  )}

                  {/* DIRECTOR */}

                  {post.postType === "Director" && (
                    <div className="mb-3">
                      <span className="text-sm text-gray-400">Looking for</span>

                      <h2 className="text-2xl font-bold">Story / Project</h2>
                    </div>
                  )}

                  {/* GENRES */}

                  {post.genres?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {post.genres.map((genre) => (
                        <span
                          key={genre}
                          className="rounded-full bg-gray-700 px-3 py-1 text-xs text-gray-300"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* DESCRIPTION */}

                  {post.description && (
                    <p className="mt-5 whitespace-pre-line leading-7 text-gray-300">
                      {post.description}
                    </p>
                  )}

                  {/* VIEW POST */}

                  <div className="mt-6">
                    <Link
                      to={getPostLink(post)}
                      className="font-medium text-blue-400 hover:text-blue-300"
                    >
                      View post →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Feed;
