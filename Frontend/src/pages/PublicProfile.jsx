import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function PublicProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [stories, setStories] = useState([]);
  const [producerPosts, setProducerPosts] = useState([]);
  const [directorPosts, setDirectorPosts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const [connected, setConnected] = useState(false);
  const [requestStatus, setRequestStatus] = useState("none");
  const [requestId, setRequestId] = useState(null);
  const [requestLoading, setRequestLoading] = useState(false);

  const token = localStorage.getItem("token");

  let currentUserId = null;

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      currentUserId = Number(
        payload.nameid ||
          payload[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
          ] ||
          payload.sub,
      );
    } catch {
      currentUserId = null;
    }
  }

  const isOwner =
    currentUserId !== null &&
    profile !== null &&
    Number(currentUserId) === Number(profile.userId);

  const getImageUrl = (url) => {
    if (!url) return null;

    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }

    return `https://localhost:7108${url}`;
  };

  const loadConnectionStatus = useCallback(async () => {
    if (!token || !currentUserId || Number(currentUserId) === Number(userId)) {
      setConnected(false);
      setRequestStatus("none");
      setRequestId(null);
      return;
    }

    try {
      const [connectionResponse, sentResponse, receivedResponse] =
        await Promise.all([
          api.get(`/ConnectionRequest/connected/${userId}`),
          api.get("/ConnectionRequest/sent"),
          api.get("/ConnectionRequest/received"),
        ]);

      if (connectionResponse.data.connected) {
        setConnected(true);
        setRequestStatus("connected");
        setRequestId(null);
        return;
      }

      setConnected(false);

      const sentRequest = (sentResponse.data || []).find(
        (request) =>
          Number(request.userId) === Number(userId) &&
          request.status === "Pending",
      );

      const receivedRequest = (receivedResponse.data || []).find(
        (request) =>
          Number(request.userId) === Number(userId) &&
          request.status === "Pending",
      );

      if (receivedRequest) {
        setRequestStatus("received");
        setRequestId(receivedRequest.requestId);
      } else if (sentRequest) {
        setRequestStatus("sent");
        setRequestId(sentRequest.requestId);
      } else {
        setRequestStatus("none");
        setRequestId(null);
      }
    } catch (err) {
      console.error("Failed to load connection status:", err);
    }
  }, [token, userId, currentUserId]);

  useEffect(() => {
    let cancelled = false;

    const getProfile = async () => {
      try {
        setLoading(true);
        setError("");

        setProfile(null);
        setStories([]);
        setProducerPosts([]);
        setDirectorPosts([]);

        const profileResponse = await api.get(`/User/${userId}/public-profile`);

        if (cancelled) return;

        const profileData = profileResponse.data;
        setProfile(profileData);

        const requests = [];

        if (profileData.roleName === "Writer") {
          requests.push(
            api.get(`/WriterPost/user/${userId}`).then((response) => {
              if (!cancelled) {
                setStories(response.data || []);
              }
            }),
          );
        }

        if (profileData.roleName === "Producer") {
          requests.push(
            api.get(`/ProducerPost/user/${userId}`).then((response) => {
              if (!cancelled) {
                setProducerPosts(response.data || []);
              }
            }),
          );
        }

        if (profileData.roleName === "Director") {
          requests.push(
            api.get(`/DirectorPost/user/${userId}`).then((response) => {
              if (!cancelled) {
                setDirectorPosts(response.data || []);
              }
            }),
          );
        }

        if (
          token &&
          currentUserId !== null &&
          Number(currentUserId) !== Number(userId)
        ) {
          requests.push(
            api
              .get(`/User/${userId}/is-following`)
              .then((response) => {
                if (!cancelled) {
                  setIsFollowing(Boolean(response.data.isFollowing));
                }
              })
              .catch(() => {
                if (!cancelled) setIsFollowing(false);
              }),
          );

          requests.push(loadConnectionStatus());
        } else {
          setIsFollowing(false);
          setConnected(false);
          setRequestStatus("none");
          setRequestId(null);
        }

        await Promise.all(requests);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              (typeof err.response?.data === "string"
                ? err.response.data
                : "Failed to load profile."),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (userId) getProfile();

    return () => {
      cancelled = true;
    };
  }, [userId, token, loadConnectionStatus]);

  const handleFollow = async () => {
    if (!token || followLoading || !profile || isOwner) return;

    setFollowLoading(true);
    setError("");

    try {
      if (isFollowing) {
        await api.delete(`/User/unfollow/${profile.userId}`);

        setIsFollowing(false);

        setProfile((current) => ({
          ...current,
          followerCount: Math.max(0, (current.followerCount || 0) - 1),
        }));
      } else {
        await api.post(`/User/follow/${profile.userId}`);

        setIsFollowing(true);

        setProfile((current) => ({
          ...current,
          followerCount: (current.followerCount || 0) + 1,
        }));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (typeof err.response?.data === "string"
            ? err.response.data
            : "Failed to update follow status."),
      );
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSendRequest = async () => {
    if (
      !token ||
      !profile ||
      isOwner ||
      requestLoading ||
      connected ||
      requestStatus !== "none"
    ) {
      return;
    }

    setRequestLoading(true);
    setError("");

    try {
      await api.post(`/ConnectionRequest/send/${profile.userId}`);

      setRequestStatus("sent");
      await loadConnectionStatus();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (typeof err.response?.data === "string"
            ? err.response.data
            : "Failed to send connection request."),
      );

      await loadConnectionStatus();
    } finally {
      setRequestLoading(false);
    }
  };

  const handleAcceptRequest = async () => {
    if (!requestId || requestLoading) return;

    setRequestLoading(true);
    setError("");

    try {
      await api.put(`/ConnectionRequest/${requestId}/accept`);
      await loadConnectionStatus();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to accept connection request.",
      );
    } finally {
      setRequestLoading(false);
    }
  };

  const handleRejectRequest = async () => {
    if (!requestId || requestLoading) return;

    setRequestLoading(true);
    setError("");

    try {
      await api.put(`/ConnectionRequest/${requestId}/reject`);
      await loadConnectionStatus();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to decline connection request.",
      );
    } finally {
      setRequestLoading(false);
    }
  };

  const handleDeleteProducerPost = async (producerPostId) => {
    if (!window.confirm("Delete this production call?")) return;

    try {
      await api.delete(`/ProducerPost/${producerPostId}`);

      setProducerPosts((posts) =>
        posts.filter((post) => post.producerPostId !== producerPostId),
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete production call.",
      );
    }
  };

  const handleDeleteDirectorPost = async (directorPostId) => {
    if (!window.confirm("Delete this director requirement?")) return;

    try {
      await api.delete(`/DirectorPost/${directorPostId}`);

      setDirectorPosts((posts) =>
        posts.filter((post) => post.directorPostId !== directorPostId),
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete director requirement.",
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111827] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-blue-300" />
          <p className="text-sm tracking-wide text-white/55">Loading profile</p>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111827] px-5 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.055] p-8 text-center">
          <h1 className="text-2xl font-semibold">Profile unavailable</h1>
          <p className="mt-3 text-sm text-white/50">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-7 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111827] text-white">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">User not found</h1>
          <button
            onClick={() => navigate(-1)}
            className="mt-6 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const roleName = profile.roleName?.toLowerCase();
  const isWriter = roleName === "writer";
  const isProducer = roleName === "producer";
  const isDirector = roleName === "director";

  const renderConnectionAction = () => {
    if (isOwner) return null;

    if (!token) {
      return (
        <Link
          to="/login"
          className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-blue-50"
        >
          Sign in to connect
        </Link>
      );
    }

    if (connected || requestStatus === "connected") {
      return (
        <Link
          to={`/chat/${profile.userId}`}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-[#08130f] transition hover:bg-emerald-300"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5 8.4 8.4 0 0 1 8.5 8.5Z" />
          </svg>
          Message
        </Link>
      );
    }

    if (requestStatus === "sent") {
      return (
        <button
          type="button"
          disabled
          className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-6 py-3 text-sm font-medium text-white/55"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
          Request Sent
        </button>
      );
    }

    if (requestStatus === "received") {
      return (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAcceptRequest}
            disabled={requestLoading}
            className="rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#08130f] transition hover:bg-emerald-300 disabled:opacity-50"
          >
            {requestLoading ? "Please wait..." : "Accept Request"}
          </button>

          <button
            type="button"
            onClick={handleRejectRequest}
            disabled={requestLoading}
            className="rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-white/75 transition hover:bg-white/10 disabled:opacity-50"
          >
            Decline
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={handleSendRequest}
        disabled={requestLoading}
        className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        {requestLoading ? "Sending..." : "Connect"}
      </button>
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-250px] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-blue-500/15 blur-[140px]" />
        <div className="absolute bottom-[-250px] left-[-150px] h-[500px] w-[500px] rounded-full bg-violet-500/15 blur-[140px]" />
        <div className="absolute right-[-150px] top-[35%] h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[140px]" />
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-300">
            <span>
              {typeof error === "string" ? error : "Something went wrong."}
            </span>
            <button
              onClick={() => setError("")}
              className="text-lg leading-none"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
        >
          <span className="text-lg">←</span>
          Back
        </button>

        <section className="overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] backdrop-blur-xl">
          <div className="relative h-32 overflow-hidden border-b border-white/[0.08] sm:h-44">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-violet-500/10 to-cyan-500/10" />
            <div className="absolute left-1/4 top-[-120px] h-64 w-64 rounded-full bg-blue-500/15 blur-[100px]" />
            <div className="absolute right-1/4 top-[-120px] h-64 w-64 rounded-full bg-violet-500/15 blur-[100px]" />
          </div>

          <div className="relative px-6 pb-7 sm:px-8 sm:pb-9 lg:px-10">
            <div className="-mt-16 flex flex-col gap-6 sm:-mt-20 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-3xl border-4 border-[#111827] bg-white/[0.08] shadow-2xl sm:h-40 sm:w-40">
                  {profile.profileImgUrl ? (
                    <img
                      src={getImageUrl(profile.profileImgUrl)}
                      alt={profile.userName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-white/30">
                      {profile.userName?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}
                </div>

                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">
                      {profile.userName}
                    </h1>

                    {profile.roleName && (
                      <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs font-medium text-blue-200">
                        {profile.roleName}
                      </span>
                    )}
                  </div>

                  {profile.location && (
                    <p className="mt-2 text-sm text-white/45">
                      {profile.location}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!isOwner && token && (
                  <button
                    onClick={handleFollow}
                    disabled={followLoading}
                    className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
                      isFollowing
                        ? "border border-white/15 bg-white/[0.07] text-white hover:bg-white/[0.11]"
                        : "bg-white text-black hover:bg-blue-50"
                    }`}
                  >
                    {followLoading
                      ? "Please wait..."
                      : isFollowing
                        ? "Following"
                        : "Follow"}
                  </button>
                )}

                {renderConnectionAction()}

                {isOwner && (
                  <Link
                    to="/profile"
                    className="rounded-full border border-white/10 bg-white/[0.055] px-6 py-3 text-sm font-medium text-white/75 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
                  >
                    Edit Profile
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-8 border-t border-white/[0.08] pt-7">
              <div>
                <p className="text-2xl font-semibold text-white">
                  {profile.followerCount || 0}
                </p>
                <p className="mt-1 text-xs uppercase tracking-widest text-white/35">
                  Followers
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold text-white">
                  {profile.followingCount || 0}
                </p>
                <p className="mt-1 text-xs uppercase tracking-widest text-white/35">
                  Following
                </p>
              </div>

              {isWriter && (
                <div>
                  <p className="text-2xl font-semibold text-white">
                    {stories.length}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-widest text-white/35">
                    Stories
                  </p>
                </div>
              )}

              {isProducer && (
                <div>
                  <p className="text-2xl font-semibold text-white">
                    {producerPosts.length}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-widest text-white/35">
                    Production Calls
                  </p>
                </div>
              )}

              {isDirector && (
                <div>
                  <p className="text-2xl font-semibold text-white">
                    {directorPosts.length}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-widest text-white/35">
                    Requirements
                  </p>
                </div>
              )}
            </div>

            {profile.about && (
              <div className="mt-8 max-w-3xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/35">
                  About
                </p>
                <p className="text-sm leading-7 text-white/60">
                  {profile.about}
                </p>
              </div>
            )}
          </div>
        </section>

        {isWriter && (
          <section className="mt-10">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-300">
                  Published Work
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Stories
                </h2>
              </div>
              <span className="text-sm text-white/35">{stories.length}</span>
            </div>

            {stories.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.055] px-6 py-16 text-center">
                <p className="text-sm text-white/40">
                  This writer hasn't published any stories yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {stories.map((story) => (
                  <Link
                    key={story.storyId}
                    to={`/writer-post/${story.storyId}`}
                    className="group overflow-hidden rounded-2xl border border-white/[0.10] bg-white/[0.055] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/[0.18] hover:bg-white/[0.075]"
                  >
                    <div className="flex gap-5">
                      {story.thumbnailUrl ? (
                        <img
                          src={getImageUrl(story.thumbnailUrl)}
                          alt={story.storyTitle}
                          className="h-28 w-20 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-xs text-white/30">
                          No Image
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="line-clamp-2 text-lg font-semibold text-white transition group-hover:text-blue-200">
                          {story.storyTitle}
                        </h3>

                        {story.storyTypeName && (
                          <p className="mt-2 text-xs text-blue-300/70">
                            {story.storyTypeName}
                          </p>
                        )}

                        {story.storyOneLine && (
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/45">
                            {story.storyOneLine}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {isProducer && (
          <section className="mt-10">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
                  Production
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Production Calls
                </h2>
              </div>
              <span className="text-sm text-white/35">
                {producerPosts.length}
              </span>
            </div>

            {producerPosts.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.055] px-6 py-16 text-center">
                <p className="text-sm text-white/40">
                  This producer hasn't posted any production calls yet.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {producerPosts.map((post) => (
                  <div
                    key={post.producerPostId}
                    className="rounded-2xl border border-white/[0.10] bg-white/[0.055] p-6 transition hover:border-white/[0.16] hover:bg-white/[0.07]"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap gap-2">
                          {post.storyTypeName && (
                            <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                              {post.storyTypeName}
                            </span>
                          )}

                          {post.genres?.map((genre) => (
                            <span
                              key={genre}
                              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/50"
                            >
                              {genre}
                            </span>
                          ))}
                        </div>

                        <p className="mt-4 text-sm leading-7 text-white/50">
                          {post.description}
                        </p>

                        {post.budget !== undefined && post.budget !== null && (
                          <p className="mt-3 text-sm text-violet-300">
                            Budget: ₹{post.budget}
                          </p>
                        )}
                      </div>

                      {isOwner && (
                        <div className="flex shrink-0 gap-2">
                          <Link
                            to={`/producer-post/${post.producerPostId}/edit`}
                            className="rounded-full border border-white/10 bg-white/[0.055] px-4 py-2 text-xs font-medium text-white/70 transition hover:bg-white/[0.1] hover:text-white"
                          >
                            Edit
                          </Link>

                          <button
                            onClick={() =>
                              handleDeleteProducerPost(post.producerPostId)
                            }
                            className="rounded-full border border-red-400/15 bg-red-400/[0.06] px-4 py-2 text-xs font-medium text-red-300 transition hover:bg-red-400/10"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-5">
                      <Link
                        to={`/producer-post/${post.producerPostId}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-violet-300 transition hover:text-violet-200"
                      >
                        View Production Call <span>→</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {isDirector && (
          <section className="mt-10">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
                  Director Calls
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  What I'm Looking For
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-white/40">
                  Stories, writers and creative projects this director is
                  looking to work on.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm text-white/35">
                  {directorPosts.length}
                </span>

                {isOwner && (
                  <Link
                    to="/create-director-post"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-violet-50"
                  >
                    <span>+</span> Post Requirement
                  </Link>
                )}
              </div>
            </div>

            {directorPosts.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.055] px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-violet-500/10 text-xl text-violet-300">
                  ✦
                </div>

                <p className="mt-5 text-sm text-white/40">
                  This director hasn't posted any requirements yet.
                </p>

                {isOwner && (
                  <Link
                    to="/create-director-post"
                    className="mt-5 inline-flex rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
                  >
                    Create your first requirement
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {directorPosts.map((post) => (
                  <article
                    key={post.directorPostId}
                    className="group relative overflow-hidden rounded-2xl border border-white/[0.10] bg-white/[0.055] p-6 transition duration-500 hover:-translate-y-1 hover:border-white/[0.18] hover:bg-white/[0.075] hover:shadow-2xl hover:shadow-black/30"
                  >
                    <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-violet-400/40 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

                    <div className="flex flex-col gap-5">
                      <div>
                        <div className="flex flex-wrap gap-2">
                          {post.storyTypeName && (
                            <span className="rounded-full border border-violet-400/15 bg-violet-400/[0.08] px-3 py-1.5 text-[11px] font-medium text-violet-200/80">
                              {post.storyTypeName}
                            </span>
                          )}

                          {post.genres?.map((genre) => (
                            <span
                              key={genre}
                              className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-[11px] font-medium text-white/55"
                            >
                              {genre}
                            </span>
                          ))}
                        </div>

                        <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-white/55">
                          {post.description}
                        </p>

                        {post.createdAt && (
                          <p className="mt-4 text-xs text-white/25">
                            Posted{" "}
                            {new Date(post.createdAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.08] pt-5">
                        <Link
                          to={`/director-post/${post.directorPostId}`}
                          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-xs font-medium text-white/75 transition hover:border-white/20 hover:bg-white hover:text-black"
                        >
                          View <span>→</span>
                        </Link>

                        {isOwner && (
                          <>
                            <Link
                              to={`/director-post/${post.directorPostId}/edit`}
                              className="inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-400/[0.07] px-5 py-2.5 text-xs font-medium text-violet-200 transition hover:border-violet-400/25 hover:bg-violet-400/[0.12]"
                            >
                              Edit
                            </Link>

                            <button
                              onClick={() =>
                                handleDeleteDirectorPost(post.directorPostId)
                              }
                              className="inline-flex items-center gap-2 rounded-full border border-red-400/15 bg-red-400/[0.06] px-5 py-2.5 text-xs font-medium text-red-300 transition hover:border-red-400/25 hover:bg-red-400/10"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default PublicProfile;
