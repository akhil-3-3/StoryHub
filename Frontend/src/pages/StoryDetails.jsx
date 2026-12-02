import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

function StoryDetails() {
  const { storyId } = useParams();

  const [story, setStory] = useState(null);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");

  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const [requestStatus, setRequestStatus] = useState(null);
  const [connected, setConnected] = useState(false);

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingComment, setEditingComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [liking, setLiking] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [updatingCommentId, setUpdatingCommentId] = useState(null);

  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  let currentUserId = null;

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      currentUserId =
        payload.nameid ||
        payload[
          "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
        ] ||
        payload.sub;
    } catch {
      currentUserId = null;
    }
  }

  useEffect(() => {
    const getStory = async () => {
      try {
        const response = await api.get(`/WriterPost/${storyId}`);

        setStory(response.data);

        const authorId = response.data.userId;

        const likeResponse = await api.get(`/WriterPost/${storyId}/likes`);

        setLikeCount(likeResponse.data.likeCount);

        const commentResponse = await api.get(
          `/WriterPost/${storyId}/comments`,
        );

        setComments(commentResponse.data);

        const followerResponse = await api.get(
          `/User/${authorId}/followers/count`,
        );

        setFollowerCount(followerResponse.data.followerCount);

        const followingResponse = await api.get(
          `/User/${authorId}/following/count`,
        );

        setFollowingCount(followingResponse.data.followingCount);

        if (token && Number(currentUserId) !== Number(authorId)) {
          const followingStatusResponse = await api.get(
            `/User/${authorId}/is-following`,
          );

          setIsFollowing(followingStatusResponse.data.isFollowing);

          const connectionResponse = await api.get(
            `/ConnectionRequest/connected/${authorId}`,
          );

          setConnected(connectionResponse.data.connected);
        }
      } catch (error) {
        setError(
          error.response?.data?.message ||
            error.response?.data ||
            "Failed to load story",
        );
      } finally {
        setLoading(false);
      }
    };

    getStory();
  }, [storyId]);

  const handleFollow = async () => {
    if (!token || followLoading || !story) {
      return;
    }

    if (Number(currentUserId) === Number(story.userId)) {
      return;
    }

    setFollowLoading(true);

    try {
      if (isFollowing) {
        await api.delete(`/User/unfollow/${story.userId}`);

        setIsFollowing(false);

        setFollowerCount((current) => Math.max(0, current - 1));
      } else {
        await api.post(`/User/follow/${story.userId}`);

        setIsFollowing(true);

        setFollowerCount((current) => current + 1);
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to update follow status",
      );
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSendRequest = async () => {
    if (!token || requestLoading || !story) {
      return;
    }

    if (Number(currentUserId) === Number(story.userId)) {
      return;
    }

    setRequestLoading(true);
    setError("");

    try {
      await api.post(`/ConnectionRequest/send/${story.userId}`);

      setRequestStatus("Pending");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to send connection request",
      );
    } finally {
      setRequestLoading(false);
    }
  };

  const handleLike = async () => {
    if (!token || liking) {
      return;
    }

    setLiking(true);

    try {
      const response = await api.post(`/WriterPost/${storyId}/like`);

      if (response.data.liked) {
        setLikeCount((current) => current + 1);
      } else {
        setLikeCount((current) => Math.max(0, current - 1));
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to like story",
      );
    } finally {
      setLiking(false);
    }
  };

  const handleComment = async (event) => {
    event.preventDefault();

    if (!token || commenting) {
      return;
    }

    if (!comment.trim()) {
      return;
    }

    setCommenting(true);

    try {
      await api.post(`/WriterPost/${storyId}/comments`, {
        comment: comment.trim(),
      });

      const response = await api.get(`/WriterPost/${storyId}/comments`);

      setComments(response.data);
      setComment("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to add comment",
      );
    } finally {
      setCommenting(false);
    }
  };

  const handleEditComment = (item) => {
    setEditingCommentId(item.commentId);
    setEditingComment(item.comment);
  };

  const handleUpdateComment = async (commentId) => {
    if (!editingComment.trim() || updatingCommentId) {
      return;
    }

    setUpdatingCommentId(commentId);

    try {
      await api.put(`/WriterPost/comments/${commentId}`, {
        comment: editingComment.trim(),
      });

      const response = await api.get(`/WriterPost/${storyId}/comments`);

      setComments(response.data);

      setEditingCommentId(null);
      setEditingComment("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to update comment",
      );
    } finally {
      setUpdatingCommentId(null);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (deletingCommentId) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?",
    );

    if (!confirmed) {
      return;
    }

    setDeletingCommentId(commentId);

    try {
      await api.delete(`/WriterPost/comments/${commentId}`);

      setComments((current) =>
        current.filter((item) => item.commentId !== commentId),
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to delete comment",
      );
    } finally {
      setDeletingCommentId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-100">
        <p className="text-gray-500">Loading story...</p>
      </div>
    );
  }

  if (error && !story) {
    return (
      <div className="min-h-screen bg-blue-100 px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-lg bg-red-50 px-4 py-3 text-red-600">
            {error}
          </div>

          <Link
            to="/writer-posts"
            className="mt-6 inline-block text-sm font-medium text-gray-700 hover:text-black hover:underline"
          >
            ← Back to Stories
          </Link>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-100">
        <p className="text-gray-500">Story not found.</p>
      </div>
    );
  }

  const isOwner =
    currentUserId && Number(currentUserId) === Number(story.userId);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gray-800 px-6 py-12">
      <div className="floating-light"></div>

      <div className="relative z-10 mx-auto max-w-5xl">
        <Link
          to="/writer-posts"
          className="text-sm font-medium text-white transition hover:text-blue-400 hover:underline"
        >
          ← Back to Stories
        </Link>

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
          <div className="grid md:grid-cols-[260px_1fr]">
            <div className="flex items-start justify-center bg-gray-100 p-5">
              {story.thumbnailUrl ? (
                <img
                  src={`https://localhost:7108${story.thumbnailUrl}`}
                  alt={story.storyTitle}
                  className="w-full max-w-[230px] rounded-lg object-contain shadow-md"
                />
              ) : (
                <div className="flex aspect-[2/3] w-full max-w-[230px] items-center justify-center rounded-lg bg-gray-200 text-gray-500">
                  No Image
                </div>
              )}
            </div>

            <div className="p-8">
              {story.genres?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {story.genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-900"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-gray-900">
                {story.storyTitle}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <p className="text-gray-500">
                  Written by{" "}
                  <Link
                    to={`/user/${story.userId}`}
                    state={{
                      fromStory: true,
                      storyId: story.storyId,
                    }}
                    className="font-medium text-gray-800 hover:text-blue-600 hover:underline"
                  >
                    {story.userName}
                  </Link>
                </p>

                {!isOwner && token && (
                  <button
                    type="button"
                    onClick={handleFollow}
                    disabled={followLoading}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                      isFollowing
                        ? "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                        : "bg-black text-white hover:bg-gray-800"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    {followLoading
                      ? "Loading..."
                      : isFollowing
                        ? "Following"
                        : "Follow"}
                  </button>
                )}

                {!isOwner && !token && (
                  <Link
                    to="/login"
                    className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
                  >
                    Follow
                  </Link>
                )}
              </div>

              <div className="mt-4 flex gap-6 text-sm text-gray-500">
                <span>
                  <strong className="text-gray-900">{followerCount}</strong>{" "}
                  Followers
                </span>

                <span>
                  <strong className="text-gray-900">{followingCount}</strong>{" "}
                  Following
                </span>
              </div>

              <div className="mt-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Story Type
                </p>

                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {story.storyTypeName}
                </p>
              </div>

              <div className="mt-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  One Line
                </p>

                <p className="mt-2 text-lg leading-7 text-gray-700">
                  {story.storyOneLine}
                </p>
              </div>

              <div className="mt-8">
                {isOwner ? (
                  <div className="rounded-lg bg-gray-100 px-5 py-4 text-center text-sm text-gray-600">
                    This is your story.
                  </div>
                ) : token ? (
                  connected ? (
                    <Link
                      to={`/chat/${story.userId}`}
                      className="block w-full rounded-lg bg-black px-6 py-3 text-center font-medium text-white transition hover:-translate-y-0.5 hover:bg-gray-800 hover:shadow-lg"
                    >
                      Message
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendRequest}
                      disabled={requestLoading || requestStatus === "Pending"}
                      className="w-full rounded-lg bg-black px-6 py-3 font-medium text-white transition hover:-translate-y-0.5 hover:bg-gray-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {requestLoading
                        ? "Sending..."
                        : requestStatus === "Pending"
                          ? "Request Sent"
                          : "Send Request"}
                    </button>
                  )
                ) : (
                  <Link
                    to="/login"
                    className="block w-full rounded-lg bg-black px-6 py-3 text-center font-medium text-white transition hover:-translate-y-0.5 hover:bg-gray-800 hover:shadow-lg"
                  >
                    Login to Send Request
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900">Story Summary</h2>

            <div className="mt-5 max-w-4xl">
              <p className="whitespace-pre-line text-base leading-8 text-gray-700">
                {story.storySummary}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-200 px-8 py-6">
            {token ? (
              <button
                type="button"
                onClick={handleLike}
                disabled={liking}
                className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-800 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ❤️ {likeCount} Likes
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-block rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-800 transition hover:bg-gray-100"
              >
                ❤️ {likeCount} Likes
              </Link>
            )}
          </div>

          <div className="border-t border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900">Comments</h2>

            {token ? (
              <form onSubmit={handleComment} className="mt-5">
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Write a comment..."
                  rows="4"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none transition focus:border-gray-500"
                />

                <button
                  type="submit"
                  disabled={commenting || !comment.trim()}
                  className="mt-3 rounded-lg bg-black px-5 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {commenting ? "Posting..." : "Post Comment"}
                </button>
              </form>
            ) : (
              <div className="mt-5 rounded-lg bg-gray-100 px-5 py-4 text-sm text-gray-600">
                <Link
                  to="/login"
                  className="font-medium text-black hover:underline"
                >
                  Login
                </Link>{" "}
                to write a comment.
              </div>
            )}

            <div className="mt-8 space-y-5">
              {comments.length === 0 ? (
                <p className="text-gray-500">No comments yet.</p>
              ) : (
                comments.map((item) => {
                  const isCommentOwner =
                    currentUserId &&
                    Number(currentUserId) === Number(item.userId);

                  return (
                    <div
                      key={item.commentId}
                      className="rounded-xl border border-gray-200 bg-gray-50 p-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {item.profileImgUrl ? (
                            <img
                              src={
                                item.profileImgUrl.startsWith("http")
                                  ? item.profileImgUrl
                                  : `https://localhost:7108${item.profileImgUrl}`
                              }
                              alt={item.userName}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-300 text-sm font-semibold text-gray-700">
                              {item.userName?.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <p className="font-semibold text-gray-900">
                            {item.userName}
                          </p>
                        </div>

                        <p className="text-xs text-gray-400">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {editingCommentId === item.commentId ? (
                        <div className="mt-3">
                          <textarea
                            value={editingComment}
                            onChange={(event) =>
                              setEditingComment(event.target.value)
                            }
                            rows="3"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:border-gray-500"
                          />

                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateComment(item.commentId)
                              }
                              disabled={updatingCommentId === item.commentId}
                              className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                            >
                              {updatingCommentId === item.commentId
                                ? "Saving..."
                                : "Save"}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingCommentId(null);
                                setEditingComment("");
                              }}
                              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-3 whitespace-pre-line text-gray-700">
                          {item.comment}
                        </p>
                      )}

                      {isCommentOwner &&
                        editingCommentId !== item.commentId && (
                          <div className="mt-4 flex gap-4">
                            <button
                              type="button"
                              onClick={() => handleEditComment(item)}
                              className="text-sm font-medium text-gray-600 hover:text-black hover:underline"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteComment(item.commentId)
                              }
                              disabled={deletingCommentId === item.commentId}
                              className="text-sm font-medium text-red-600 hover:text-red-800 hover:underline disabled:opacity-50"
                            >
                              {deletingCommentId === item.commentId
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StoryDetails;
