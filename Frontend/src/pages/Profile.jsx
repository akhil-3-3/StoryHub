import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [profileImgUrl, setProfileImgUrl] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const [urls, setUrls] = useState([]);
  const [stories, setStories] = useState([]);
  const [producerPosts, setProducerPosts] = useState([]);
  const [directorPosts, setDirectorPosts] = useState([]);

  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [connections, setConnections] = useState([]);

  const [showConnections, setShowConnections] = useState(false);
  const [showMessages, setShowMessages] = useState(false);

  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const [editing, setEditing] = useState(false);

  const [userName, setUserName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [location, setLocation] = useState("");
  const [about, setAbout] = useState("");

  const [newUrl, setNewUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getImageUrl = (url) => {
    if (!url) {
      return null;
    }

    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }

    return `https://localhost:7108${url}`;
  };

  const getProfile = async () => {
    try {
      const response = await api.get("/User/profile");

      setProfile(response.data);

      setUserName(response.data.userName || "");
      setProfileImgUrl(response.data.profileImgUrl || "");
      setPhoneNumber(response.data.phoneNumber || "");
      setLocation(response.data.location || "");
      setAbout(response.data.about || "");

      return response.data;
    } catch (error) {
      setError(error.response?.data || "Failed to load profile");

      return null;
    }
  };

  const getFollowCounts = async (userId) => {
    try {
      const response = await api.get(`/User/${userId}/public-profile`);

      setFollowerCount(response.data.followerCount || 0);

      setFollowingCount(response.data.followingCount || 0);
    } catch {
      console.log("Failed to load follow counts");
    }
  };

  const getUrls = async () => {
    try {
      const response = await api.get("/User/urls");

      setUrls(response.data || []);
    } catch {
      console.log("Failed to load URLs");
    }
  };

  const getStories = async (userId) => {
    try {
      const response = await api.get("/WriterPost");

      const myStories = response.data.filter(
        (story) => Number(story.userId) === Number(userId),
      );

      setStories(myStories);
    } catch {
      console.log("Failed to load stories");
    }
  };

  const getProducerPosts = async (userId) => {
    try {
      const response = await api.get(`/ProducerPost/user/${userId}`);

      setProducerPosts(response.data || []);
    } catch {
      console.log("Failed to load production calls");
    }
  };

  const getDirectorPosts = async (userId) => {
    try {
      const response = await api.get(`/DirectorPost/user/${userId}`);

      setDirectorPosts(response.data || []);
    } catch {
      console.log("Failed to load director requirements");
    }
  };

  const getReceivedRequests = async () => {
    try {
      const response = await api.get("/ConnectionRequest/received");

      setReceivedRequests(response.data || []);
    } catch {
      console.log("Failed to load received requests");
    }
  };

  const getSentRequests = async () => {
    try {
      const response = await api.get("/ConnectionRequest/sent");

      setSentRequests(response.data || []);
    } catch {
      console.log("Failed to load sent requests");
    }
  };

  const getConnections = async () => {
    try {
      const response = await api.get("/ConnectionRequest/connections");

      setConnections(response.data || []);
    } catch {
      console.log("Failed to load connections");
    }
  };
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    let connection;
    let cancelled = false;

    const loadUnreadCount = async () => {
      try {
        const response = await api.get("/Message/unread-count");

        if (!cancelled) {
          setUnreadCount(response.data.count || 0);
        }
      } catch (error) {
        console.error("Failed to load unread count:", error);
      }
    };

    const startConnection = async () => {
      await loadUnreadCount();

      if (cancelled) return;

      connection = new HubConnectionBuilder()
        .withUrl("https://localhost:7108/chatHub", {
          accessTokenFactory: () => localStorage.getItem("token") || "",
        })
        .withAutomaticReconnect()
        .configureLogging(LogLevel.Warning)
        .build();

      connection.on("ReceiveMessage", (newMessage) => {
        const payload = JSON.parse(atob(token.split(".")[1]));

        const currentUserId = Number(
          payload.nameid ||
            payload[
              "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
            ] ||
            payload.sub,
        );

        if (Number(newMessage.receiverId) !== currentUserId) {
          return;
        }

        setUnreadCount((count) => count + 1);
      });

      connection.onreconnected(() => {
        loadUnreadCount();
      });

      try {
        await connection.start();

        if (cancelled) {
          await connection.stop();
          return;
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Profile SignalR connection failed:", error);
        }
      }
    };

    startConnection();

    return () => {
      cancelled = true;

      if (connection) {
        connection.stop();
      }
    };
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const profileData = await getProfile();

        if (!profileData) {
          return;
        }

        await Promise.all([
          getUrls(),
          getFollowCounts(profileData.userId),
          getReceivedRequests(),
          getSentRequests(),
          getConnections(),
        ]);

        if (profileData.roleName === "Writer") {
          await getStories(profileData.userId);
        }

        if (profileData.roleName === "Producer") {
          await getProducerPosts(profileData.userId);
        }

        if (profileData.roleName === "Director") {
          await getDirectorPosts(profileData.userId);
        }
      } catch (error) {
        setError(error.response?.data || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);

    try {
      await api.put("/User/profile", {
        userName,
        profileImgUrl,
        phoneNumber,
        location,
        about,
      });

      if (profileImage) {
        const formData = new FormData();

        formData.append("file", profileImage);

        await api.post("/User/profile-image", formData);
      }

      const updatedProfile = await getProfile();

      if (updatedProfile) {
        await getFollowCounts(updatedProfile.userId);
      }

      setProfileImage(null);
      setEditing(false);
    } catch (error) {
      setError(error.response?.data || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAddUrl = async (e) => {
    e.preventDefault();

    if (!newUrl.trim()) {
      return;
    }

    try {
      await api.post("/User/urls", {
        url: newUrl,
      });

      setNewUrl("");

      await getUrls();
    } catch (error) {
      setError(error.response?.data || "Failed to add URL");
    }
  };

  const handleDeleteUrl = async (urlId) => {
    try {
      await api.delete(`/User/urls/${urlId}`);

      await getUrls();
    } catch (error) {
      setError(error.response?.data || "Failed to delete URL");
    }
  };

  const handleDeleteStory = async (storyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this story?",
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/WriterPost/${storyId}`);

      setStories((currentStories) =>
        currentStories.filter((story) => story.storyId !== storyId),
      );
    } catch (error) {
      setError(error.response?.data || "Failed to delete story");
    }
  };

  const handleDeleteProducerPost = async (producerPostId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this production call?",
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/ProducerPost/${producerPostId}`);

      setProducerPosts((currentPosts) =>
        currentPosts.filter((post) => post.producerPostId !== producerPostId),
      );
    } catch (error) {
      setError(error.response?.data || "Failed to delete production call.");
    }
  };

  const handleDeleteDirectorPost = async (directorPostId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this director requirement?",
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/DirectorPost/${directorPostId}`);

      setDirectorPosts((currentPosts) =>
        currentPosts.filter((post) => post.directorPostId !== directorPostId),
      );
    } catch (error) {
      setError(
        error.response?.data || "Failed to delete director requirement.",
      );
    }
  };

  const acceptRequest = async (requestId) => {
    try {
      await api.put(`/ConnectionRequest/${requestId}/accept`);

      await Promise.all([getReceivedRequests(), getConnections()]);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to accept request");
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      await api.put(`/ConnectionRequest/${requestId}/reject`);

      await getReceivedRequests();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to reject request");
    }
  };

  const pendingReceivedCount = receivedRequests.filter(
    (request) => request.status === "Pending",
  ).length;

  const pendingSentCount = sentRequests.filter(
    (request) => request.status === "Pending",
  ).length;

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

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111827] px-5 text-white">
        <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-6 py-5 text-sm text-red-300">
          {error || "Profile not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#111827] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[15%] top-[-250px] h-[550px] w-[650px] rounded-full bg-blue-500/15 blur-[150px]" />

        <div className="absolute right-[-150px] top-[25%] h-[500px] w-[500px] rounded-full bg-violet-500/15 blur-[150px]" />

        <div className="absolute bottom-[-250px] left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[150px]" />
      </div>

      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <main className="relative z-10 mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:py-20">
        {error && (
          <div className="mb-6 rounded-2xl border border-red-400/20 bg-red-400/10 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* PROFILE */}
        <section className="overflow-visible rounded-3xl border border-white/[0.10] bg-white/[0.055] shadow-2xl shadow-black/20 backdrop-blur-xl">
          <div className="relative h-32 overflow-hidden rounded-t-3xl bg-gradient-to-r from-blue-500/15 via-violet-500/15 to-cyan-500/15 sm:h-40">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#111827]/85" />
          </div>

          <div className="relative px-6 pb-7 sm:px-8 lg:px-10">
            <div className="-mt-14 flex flex-col gap-6 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border-4 border-[#111827] bg-white/10 shadow-2xl sm:h-32 sm:w-32">
                  {profile.profileImgUrl ? (
                    <img
                      src={getImageUrl(profile.profileImgUrl)}
                      alt={profile.userName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-white/40">
                      {profile.userName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="pb-1">
                  <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                    {profile.userName}
                  </h1>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="rounded-full border border-blue-400/20 bg-blue-400/[0.10] px-3 py-1 text-xs font-medium text-blue-200/80">
                      {profile.roleName}
                    </span>

                    {profile.location && (
                      <span className="text-sm text-white/50">
                        {profile.location}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-6">
                    <div>
                      <span className="font-semibold text-white">
                        {followerCount}
                      </span>

                      <span className="ml-1.5 text-sm text-white/45">
                        Followers
                      </span>
                    </div>

                    <div>
                      <span className="font-semibold text-white">
                        {followingCount}
                      </span>

                      <span className="ml-1.5 text-sm text-white/45">
                        Following
                      </span>
                    </div>

                    <div>
                      <span className="font-semibold text-white">
                        {connections.length}
                      </span>

                      <span className="ml-1.5 text-sm text-white/45">
                        Connections
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* CONNECTIONS BUTTON */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowConnections(!showConnections);
                      setShowMessages(false);
                    }}
                    title="Connections"
                    className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/70 transition hover:border-white/20 hover:bg-white hover:text-black"
                  >
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>

                    {pendingReceivedCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white">
                        {pendingReceivedCount}
                      </span>
                    )}
                  </button>

                  {showConnections && (
                    <div className="absolute right-0 top-14 z-50 w-[340px] overflow-hidden rounded-2xl border border-white/10 bg-[#171d2b] shadow-2xl shadow-black/40">
                      <div className="border-b border-white/[0.08] px-5 py-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-white">
                              Connections
                            </h3>

                            <p className="mt-1 text-xs text-white/40">
                              Manage your network
                            </p>
                          </div>

                          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-white/50">
                            {connections.length}
                          </span>
                        </div>
                      </div>

                      <div className="max-h-[420px] overflow-y-auto">
                        {pendingReceivedCount > 0 && (
                          <div className="border-b border-white/[0.08] p-4">
                            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300/70">
                              Requests
                            </p>

                            <div className="space-y-3">
                              {receivedRequests
                                .filter(
                                  (request) => request.status === "Pending",
                                )
                                .map((request) => (
                                  <div
                                    key={request.requestId}
                                    className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3"
                                  >
                                    <div className="flex items-center gap-3">
                                      {request.profileImgUrl ? (
                                        <img
                                          src={getImageUrl(
                                            request.profileImgUrl,
                                          )}
                                          alt={request.userName}
                                          className="h-10 w-10 rounded-full object-cover"
                                        />
                                      ) : (
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white/50">
                                          {request.userName
                                            ?.charAt(0)
                                            .toUpperCase()}
                                        </div>
                                      )}

                                      <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-white">
                                          {request.userName}
                                        </p>

                                        <p className="text-xs text-white/35">
                                          Wants to connect
                                        </p>
                                      </div>
                                    </div>

                                    <div className="mt-3 flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          acceptRequest(request.requestId)
                                        }
                                        className="flex-1 rounded-lg bg-white py-2 text-xs font-semibold text-black transition hover:bg-blue-50"
                                      >
                                        Accept
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          rejectRequest(request.requestId)
                                        }
                                        className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-white/60 transition hover:bg-white/[0.08] hover:text-white"
                                      >
                                        Decline
                                      </button>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}

                        <div className="p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                              Your Network
                            </p>

                            {pendingSentCount > 0 && (
                              <span className="text-[10px] text-white/30">
                                {pendingSentCount} pending
                              </span>
                            )}
                          </div>

                          {connections.length === 0 ? (
                            <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-7 text-center">
                              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-white/30">
                                <svg
                                  width="18"
                                  height="18"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                >
                                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                              </div>

                              <p className="mt-3 text-xs text-white/35">
                                No connections yet.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {connections.map((connection) => (
                                <div
                                  key={connection.userId}
                                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-white/[0.05]"
                                >
                                  {connection.profileImgUrl ? (
                                    <img
                                      src={getImageUrl(
                                        connection.profileImgUrl,
                                      )}
                                      alt={connection.userName}
                                      className="h-10 w-10 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white/50">
                                      {connection.userName
                                        ?.charAt(0)
                                        .toUpperCase()}
                                    </div>
                                  )}

                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-white">
                                      {connection.userName}
                                    </p>

                                    <p className="text-xs text-white/35">
                                      Connected
                                    </p>
                                  </div>

                                  <Link
                                    to={`/chat/${connection.userId}`}
                                    onClick={() => setShowConnections(false)}
                                    title="Message"
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/55 transition hover:bg-white hover:text-black"
                                  >
                                    <svg
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                    >
                                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                                    </svg>
                                  </Link>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {sentRequests.length > 0 && (
                          <div className="border-t border-white/[0.08] p-4">
                            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">
                              Sent Requests
                            </p>

                            <div className="space-y-2">
                              {sentRequests.map((request) => (
                                <div
                                  key={request.requestId}
                                  className="flex items-center gap-3 rounded-xl bg-white/[0.025] p-2.5"
                                >
                                  {request.profileImgUrl ? (
                                    <img
                                      src={getImageUrl(request.profileImgUrl)}
                                      alt={request.userName}
                                      className="h-9 w-9 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white/50">
                                      {request.userName
                                        ?.charAt(0)
                                        .toUpperCase()}
                                    </div>
                                  )}

                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-medium text-white/80">
                                      {request.userName}
                                    </p>

                                    <p className="text-[10px] text-white/30">
                                      {request.status}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* MESSAGES BUTTON */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMessages(!showMessages);
                      setShowConnections(false);
                    }}
                    title={
                      unreadCount > 0
                        ? `${unreadCount} unread messages`
                        : "Messages"
                    }
                    className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/70 transition hover:border-white/20 hover:bg-white hover:text-black"
                  >
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                    </svg>

                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-[#111827]">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </button>

                  {showMessages && (
                    <div className="absolute right-0 top-14 z-50 w-[320px] overflow-hidden rounded-2xl border border-white/10 bg-[#171d2b] shadow-2xl shadow-black/40">
                      <div className="border-b border-white/[0.08] px-5 py-4">
                        <h3 className="font-semibold text-white">Messages</h3>

                        <p className="mt-1 text-xs text-white/40">
                          Your conversations
                        </p>
                      </div>

                      <div className="max-h-[380px] overflow-y-auto p-3">
                        {connections.length === 0 ? (
                          <div className="px-4 py-10 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.05] text-white/25">
                              <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              >
                                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                              </svg>
                            </div>

                            <p className="mt-3 text-sm text-white/40">
                              No conversations yet.
                            </p>

                            <p className="mt-1 text-xs text-white/25">
                              Connect with someone to start chatting.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {connections.map((connection) => (
                              <Link
                                key={connection.userId}
                                to={`/chat/${connection.userId}`}
                                onClick={() => setShowMessages(false)}
                                className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-white/[0.06]"
                              >
                                {connection.profileImgUrl ? (
                                  <img
                                    src={getImageUrl(connection.profileImgUrl)}
                                    alt={connection.userName}
                                    className="h-11 w-11 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white/50">
                                    {connection.userName
                                      ?.charAt(0)
                                      .toUpperCase()}
                                  </div>
                                )}

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-medium text-white">
                                    {connection.userName}
                                  </p>

                                  <p className="mt-0.5 text-xs text-white/35">
                                    Open conversation
                                  </p>
                                </div>

                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  className="text-white/25"
                                >
                                  <path d="m9 18 6-6-6-6" />
                                </svg>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* EDIT PROFILE */}
                <button
                  type="button"
                  onClick={() => setEditing(!editing)}
                  className="ml-1 rounded-full border border-white/15 bg-white/[0.07] px-5 py-2.5 text-sm font-medium text-white/80 transition duration-300 hover:border-white/25 hover:bg-white hover:text-black"
                >
                  {editing ? "Cancel" : "Edit Profile"}
                </button>
              </div>
            </div>

            {/* EDIT PROFILE */}
            {editing ? (
              <form
                onSubmit={handleUpdateProfile}
                className="mt-10 space-y-6 border-t border-white/[0.09] pt-8"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium text-white/75">
                    Username
                  </label>

                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/25 hover:border-white/20 focus:border-blue-400/50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white/75">
                    Profile Picture
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfileImage(e.target.files[0])}
                    className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white/55 file:mr-4 file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-medium file:text-black hover:border-white/20"
                  />
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-white/75">
                      Phone Number
                    </label>

                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-sm text-white outline-none transition hover:border-white/20 focus:border-blue-400/50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-white/75">
                      Location
                    </label>

                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Kerala, India"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-sm text-white placeholder:text-white/25 outline-none transition hover:border-white/20 focus:border-blue-400/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white/75">
                    About
                  </label>

                  <textarea
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    rows="5"
                    placeholder="Tell people about yourself..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-sm leading-7 text-white placeholder:text-white/25 outline-none transition hover:border-white/20 focus:border-blue-400/50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            ) : (
              <div className="mt-10 border-t border-white/[0.09] pt-8">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.15em] text-white/35">
                      Email
                    </p>

                    <p className="mt-2 text-sm text-white/75">
                      {profile.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-[0.15em] text-white/35">
                      Phone
                    </p>

                    <p className="mt-2 text-sm text-white/75">
                      {profile.phoneNumber || "Not added"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-[0.15em] text-white/35">
                      Location
                    </p>

                    <p className="mt-2 text-sm text-white/75">
                      {profile.location || "Not added"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-[0.15em] text-white/35">
                      Role
                    </p>

                    <p className="mt-2 text-sm text-white/75">
                      {profile.roleName}
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <p className="text-xs uppercase tracking-[0.15em] text-white/35">
                    About
                  </p>

                  <p className="mt-3 max-w-3xl text-sm leading-7 text-white/60">
                    {profile.about || "No information added yet."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* LINKS */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300/70">
              Social
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              My Links
            </h2>
          </div>

          <form
            onSubmit={handleAddUrl}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://instagram.com/username"
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-sm text-white placeholder:text-white/25 outline-none transition hover:border-white/20 focus:border-blue-400/50"
            />

            <button
              type="submit"
              className="rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-blue-50"
            >
              Add Link
            </button>
          </form>

          <div className="mt-5 space-y-3">
            {urls.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-5 py-6 text-center">
                <p className="text-sm text-white/40">No links added yet.</p>
              </div>
            ) : (
              urls.map((url) => (
                <div
                  key={url.urlId}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3.5"
                >
                  <a
                    href={url.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 truncate text-sm text-blue-300 transition hover:text-blue-200 hover:underline"
                  >
                    {url.url}
                  </a>

                  <button
                    type="button"
                    onClick={() => handleDeleteUrl(url.urlId)}
                    className="shrink-0 text-xs font-medium text-red-400/75 transition hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* WRITER STORIES */}
        {profile.roleName === "Writer" && (
          <section className="mt-6 overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/70">
                  Portfolio
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                  My Stories
                </h2>
              </div>

              {stories.length > 0 && (
                <span className="text-sm text-white/45">
                  {stories.length} {stories.length === 1 ? "story" : "stories"}
                </span>
              )}
            </div>

            {stories.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-5 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xl">
                  ✦
                </div>

                <p className="mt-4 text-sm text-white/40">
                  You haven't posted any stories yet.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {stories.map((story) => (
                  <article
                    key={story.storyId}
                    className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] transition duration-300 hover:border-white/[0.16] hover:bg-white/[0.065]"
                  >
                    <div className="flex flex-col sm:flex-row">
                      <div className="relative flex h-48 shrink-0 items-center justify-center overflow-hidden bg-black/15 sm:h-auto sm:w-40">
                        {story.thumbnailUrl ? (
                          <img
                            src={getImageUrl(story.thumbnailUrl)}
                            alt={story.storyTitle}
                            className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-white/30">
                            No Image
                          </div>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <h3 className="text-xl font-semibold tracking-tight text-white transition group-hover:text-blue-200">
                            {story.storyTitle}
                          </h3>

                          {story.storyTypeName && (
                            <p className="mt-1 text-xs text-white/40">
                              {story.storyTypeName}
                            </p>
                          )}

                          {story.genres?.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {story.genres.map((genre) => (
                                <span
                                  key={genre}
                                  className="rounded-full border border-blue-400/15 bg-blue-400/[0.08] px-3 py-1 text-[11px] text-blue-200/70"
                                >
                                  {genre}
                                </span>
                              ))}
                            </div>
                          )}

                          <p className="mt-4 line-clamp-2 text-sm leading-6 text-white/55">
                            {story.storyOneLine}
                          </p>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-3">
                          <Link
                            to={`/writer-post/${story.storyId}`}
                            className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white hover:text-black"
                          >
                            View Story
                          </Link>

                          <Link
                            to={`/writer-post/${story.storyId}/edit`}
                            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-blue-50"
                          >
                            Edit Story
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDeleteStory(story.storyId)}
                            className="rounded-full border border-red-400/20 bg-red-400/[0.05] px-4 py-2 text-sm font-medium text-red-300 transition hover:border-red-400/40 hover:bg-red-400/10"
                          >
                            Delete Story
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* PRODUCER POSTS */}
        {profile.roleName === "Producer" && (
          <section className="mt-6 overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/70">
                  Production
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                  My Production Calls
                </h2>
              </div>

              {producerPosts.length > 0 && (
                <span className="text-sm text-white/45">
                  {producerPosts.length}{" "}
                  {producerPosts.length === 1
                    ? "production call"
                    : "production calls"}
                </span>
              )}
            </div>

            {producerPosts.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-5 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xl">
                  🎬
                </div>

                <p className="mt-4 text-sm text-white/40">
                  You haven't posted any production calls yet.
                </p>

                <Link
                  to="/create-producer-post"
                  className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-violet-50"
                >
                  Post Production Call
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {producerPosts.map((post) => (
                  <article
                    key={post.producerPostId}
                    className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 transition duration-300 hover:border-white/[0.16] hover:bg-white/[0.065]"
                  >
                    <div className="flex flex-col gap-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-300/70">
                            Production Call
                          </p>

                          <h3 className="mt-2 text-xl font-semibold tracking-tight text-white">
                            {post.description}
                          </h3>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {post.storyTypeName && (
                              <span className="rounded-full border border-white/10 bg-white/[0.055] px-3 py-1 text-xs text-white/55">
                                {post.storyTypeName}
                              </span>
                            )}

                            {post.genres?.map((genre) => (
                              <span
                                key={genre}
                                className="rounded-full border border-violet-400/15 bg-violet-400/[0.08] px-3 py-1 text-[11px] text-violet-200/70"
                              >
                                {genre}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="shrink-0">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-white/30">
                            Budget
                          </p>

                          <p className="mt-1 text-xl font-semibold text-white">
                            ₹{post.budget?.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
                        <Link
                          to={`/producer-post/${post.producerPostId}`}
                          className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white hover:text-black"
                        >
                          View Production Call
                        </Link>

                        <Link
                          to={`/producer-post/${post.producerPostId}/edit`}
                          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-violet-50"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProducerPost(post.producerPostId)
                          }
                          className="rounded-full border border-red-400/20 bg-red-400/[0.05] px-4 py-2 text-sm font-medium text-red-300 transition hover:border-red-400/40 hover:bg-red-400/10"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* DIRECTOR POSTS */}
        {profile.roleName === "Director" && (
          <section className="mt-6 overflow-hidden rounded-3xl border border-white/[0.10] bg-white/[0.055] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/70">
                  Director
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                  My Requirements
                </h2>

                <p className="mt-2 text-sm leading-6 text-white/40">
                  Stories and creative projects you are looking to work on.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {directorPosts.length > 0 && (
                  <span className="text-sm text-white/45">
                    {directorPosts.length}{" "}
                    {directorPosts.length === 1
                      ? "requirement"
                      : "requirements"}
                  </span>
                )}

                <Link
                  to="/create-director-post"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-violet-50"
                >
                  <span>+</span>
                  Post Requirement
                </Link>
              </div>
            </div>

            {directorPosts.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.035] px-5 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-xl text-violet-300">
                  ✦
                </div>

                <p className="mt-4 text-sm text-white/40">
                  You haven't posted any director requirements yet.
                </p>

                <Link
                  to="/create-director-post"
                  className="mt-5 inline-flex rounded-full border border-white/10 bg-white/[0.055] px-5 py-2.5 text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white"
                >
                  Create your first requirement
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {directorPosts.map((post) => (
                  <article
                    key={post.directorPostId}
                    className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 transition duration-300 hover:border-white/[0.16] hover:bg-white/[0.065]"
                  >
                    <div className="flex flex-col gap-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-300/70">
                          Director Requirement
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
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

                        <p className="mt-4 text-xs text-white/25">
                          Posted {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
                        <Link
                          to={`/director-post/${post.directorPostId}`}
                          className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white hover:text-black"
                        >
                          View
                        </Link>

                        <Link
                          to={`/director-post/${post.directorPostId}/edit`}
                          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-violet-50"
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteDirectorPost(post.directorPostId)
                          }
                          className="rounded-full border border-red-400/20 bg-red-400/[0.05] px-4 py-2 text-sm font-medium text-red-300 transition hover:border-red-400/40 hover:bg-red-400/10"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          * {
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Profile;
