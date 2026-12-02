import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from "@microsoft/signalr";
import api from "../services/api";

const MAX_WORDS = 100;

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function limitWords(text) {
  const words = text.match(/\S+/g) || [];

  if (words.length <= MAX_WORDS) return text;

  return words.slice(0, MAX_WORDS).join(" ");
}

function Chat() {
  const { userId } = useParams();

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [otherUser, setOtherUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("Connecting");

  const connectionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const token = localStorage.getItem("token");

  const getCurrentUserId = useCallback(() => {
    try {
      if (!token) return null;

      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      );

      return Number(
        payload.nameid ||
          payload[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
          ] ||
          payload.sub,
      );
    } catch {
      return null;
    }
  }, [token]);

  const currentUserId = getCurrentUserId();

  const getImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;

    return `https://localhost:7108${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const markAsRead = useCallback(async () => {
    try {
      await api.put(`/Message/conversation/${userId}/read`);
    } catch (error) {
      console.warn("Read status is unavailable:", error);
    }
  }, [userId]);

  useEffect(() => {
    let cancelled = false;

    const loadChat = async () => {
      try {
        setLoading(true);
        setError("");

        const profileResponse = await api.get(`/User/${userId}/public-profile`);

        if (cancelled) return;
        setOtherUser(profileResponse.data);

        const messagesResponse = await api.get(
          `/Message/conversation/${userId}`,
        );

        if (cancelled) return;

        setMessages(
          Array.isArray(messagesResponse.data) ? messagesResponse.data : [],
        );

        await markAsRead();
      } catch (error) {
        if (!cancelled) {
          setError(
            error.response?.data?.message ||
              "Unable to load this conversation. Please try again.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (token && userId) {
      loadChat();
    } else {
      setLoading(false);
      setError("Please log in to access your messages.");
    }

    return () => {
      cancelled = true;
    };
  }, [userId, token, markAsRead]);

  useEffect(() => {
    if (!token || !currentUserId || !userId) return;

    let cancelled = false;
    let connection;

    const startConnection = async () => {
      setConnectionStatus("Connecting");

      connection = new HubConnectionBuilder()
        .withUrl("https://localhost:7108/chatHub", {
          accessTokenFactory: () => localStorage.getItem("token") || "",
        })
        .withAutomaticReconnect()
        .configureLogging(LogLevel.Warning)
        .build();

      connection.onreconnecting(() => {
        setConnectionStatus("Reconnecting");
      });

      connection.onreconnected(() => {
        setConnectionStatus("Connected");
      });

      connection.onclose(() => {
        setConnectionStatus("Disconnected");
      });

      connection.on("ReceiveMessage", (newMessage) => {
        const isThisConversation =
          (Number(newMessage.senderId) === Number(currentUserId) &&
            Number(newMessage.receiverId) === Number(userId)) ||
          (Number(newMessage.senderId) === Number(userId) &&
            Number(newMessage.receiverId) === Number(currentUserId));

        if (!isThisConversation) return;

        setMessages((previous) => {
          if (
            newMessage.messageId != null &&
            previous.some(
              (item) => Number(item.messageId) === Number(newMessage.messageId),
            )
          ) {
            return previous;
          }

          return [...previous, newMessage];
        });

        if (
          Number(newMessage.senderId) === Number(userId) &&
          Number(newMessage.receiverId) === Number(currentUserId)
        ) {
          markAsRead();
        }
      });

      try {
        await connection.start();

        if (cancelled) {
          await connection.stop();
          return;
        }

        connectionRef.current = connection;
        setConnectionStatus("Connected");
      } catch (error) {
        if (!cancelled) {
          console.error("SignalR connection failed:", error);
          setConnectionStatus("Disconnected");
        }
      }
    };

    startConnection();

    return () => {
      cancelled = true;

      if (connectionRef.current === connection) {
        connectionRef.current = null;
      }

      if (connection) connection.stop();
    };
  }, [token, userId, currentUserId, markAsRead]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const handleMessageChange = (event) => {
    const nextMessage = event.target.value;
    const nextWords = countWords(nextMessage);

    if (nextWords > MAX_WORDS) {
      setMessage(limitWords(nextMessage));
      setError(`Messages are limited to ${MAX_WORDS} words.`);
      return;
    }

    setMessage(nextMessage);
    setError("");
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const trimmedMessage = message.trim();
    const wordCount = countWords(trimmedMessage);
    const connection = connectionRef.current;

    if (!trimmedMessage || sending) return;

    if (wordCount > MAX_WORDS) {
      setError(`A message cannot exceed ${MAX_WORDS} words.`);
      return;
    }

    if (!connection || connection.state !== HubConnectionState.Connected) {
      setError("Chat is reconnecting. Please wait and try again.");
      return;
    }

    try {
      setSending(true);
      setError("");

      await connection.invoke("SendMessage", Number(userId), trimmedMessage);

      setMessage("");
      inputRef.current?.focus();
    } catch (error) {
      console.error("Failed to send message:", error);
      setError("Message could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const formatMessageTime = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDateLabel = (dateValue) => {
    if (!dateValue) return "Today";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

    return date.toLocaleDateString([], {
      day: "numeric",
      month: "short",
      year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1020]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-11 w-11 animate-spin rounded-full border-2 border-white/10 border-t-violet-400" />
          <p className="text-sm text-slate-400">Opening your conversation...</p>
        </div>
      </div>
    );
  }

  const avatarUrl = getImageUrl(otherUser?.profileImgUrl);

  return (
    <main className="min-h-screen bg-[#0b1020] px-0 py-0 text-slate-100 sm:px-5 sm:py-6 lg:px-8">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col sm:min-h-0 sm:py-2">
        <div className="flex min-h-[100dvh] flex-1 flex-col overflow-hidden border-white/[0.08] bg-[#11182a] sm:min-h-[calc(100dvh-4rem)] sm:rounded-3xl sm:border sm:shadow-2xl">
          <header className="flex items-center gap-3 border-b border-white/[0.08] bg-[#131b2e]/95 px-4 py-4 sm:px-6">
            <Link
              to={`/profile/${userId}`}
              aria-label="Back to profile"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
                <path d="M9 12h12" />
              </svg>
            </Link>

            <div className="relative shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={otherUser?.userName || "User"}
                  className="h-11 w-11 rounded-2xl border border-white/10 object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
                  {getInitials(otherUser?.userName)}
                </div>
              )}

              <span
                className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#131b2e] ${
                  connectionStatus === "Connected"
                    ? "bg-emerald-400"
                    : connectionStatus === "Reconnecting"
                      ? "animate-pulse bg-amber-400"
                      : "bg-slate-500"
                }`}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold text-white sm:text-lg">
                {otherUser?.userName || "Conversation"}
              </h1>

              <div className="mt-1 flex flex-wrap items-center gap-2">
                {otherUser?.roleName && (
                  <span className="rounded-md bg-violet-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                    {otherUser.roleName}
                  </span>
                )}

                <span className="text-xs text-slate-500">
                  {connectionStatus === "Connected"
                    ? "Real-time chat"
                    : connectionStatus === "Reconnecting"
                      ? "Reconnecting..."
                      : connectionStatus === "Connecting"
                        ? "Connecting..."
                        : "Connection unavailable"}
                </span>
              </div>
            </div>

            <Link
              to={`/profile/${userId}`}
              className="hidden rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white sm:inline-flex"
            >
              View profile
            </Link>
          </header>

          <section className="relative flex flex-1 flex-col overflow-hidden">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -right-32 top-12 h-72 w-72 rounded-full bg-violet-600/[0.06] blur-3xl" />
              <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-500/[0.05] blur-3xl" />
            </div>

            <div className="relative flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
              {error && (
                <div
                  role="alert"
                  className="mx-auto mb-5 flex max-w-xl items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-sm text-rose-200"
                >
                  <span className="flex-1">{error}</span>
                  <button
                    type="button"
                    onClick={() => setError("")}
                    aria-label="Dismiss error"
                    className="px-1 text-rose-200/70 hover:text-white"
                  >
                    ×
                  </button>
                </div>
              )}

              {messages.length === 0 ? (
                <div className="flex min-h-[360px] flex-col items-center justify-center px-4 py-12 text-center">
                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-[28px] border border-violet-300/10 bg-gradient-to-br from-violet-400/10 to-indigo-400/10">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-9 w-9 text-violet-300"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
                    </svg>
                  </div>

                  <h2 className="text-xl font-semibold text-white">
                    Start a conversation
                  </h2>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                    Say hello to {otherUser?.userName || "this user"} and
                    connect with another creative mind.
                  </p>

                  <button
                    type="button"
                    onClick={() => inputRef.current?.focus()}
                    className="mt-6 rounded-xl bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400"
                  >
                    Send the first message
                  </button>
                </div>
              ) : (
                <div className="relative mx-auto flex max-w-3xl flex-col gap-5">
                  <div className="flex justify-center">
                    <span className="rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-1.5 text-[10px] text-slate-500">
                      Conversation history
                    </span>
                  </div>

                  {messages.map((item, index) => {
                    const isMine =
                      Number(item.senderId) === Number(currentUserId);

                    const previousMessage = messages[index - 1];
                    const currentDate = item.sentAt
                      ? new Date(item.sentAt).toDateString()
                      : "";
                    const previousDate = previousMessage?.sentAt
                      ? new Date(previousMessage.sentAt).toDateString()
                      : "";

                    const showDate =
                      index === 0 || currentDate !== previousDate;

                    return (
                      <div key={item.messageId ?? `${item.sentAt}-${index}`}>
                        {showDate && (
                          <div className="mb-5 mt-1 flex justify-center">
                            <span className="rounded-full bg-white/[0.04] px-3 py-1 text-[10px] text-slate-500">
                              {formatDateLabel(item.sentAt)}
                            </span>
                          </div>
                        )}

                        <div
                          className={`flex ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`flex max-w-[88%] items-end gap-2 sm:max-w-[75%] ${
                              isMine ? "flex-row-reverse" : "flex-row"
                            }`}
                          >
                            {!isMine && (
                              <div className="mb-5 flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-500/30 to-indigo-500/30 text-[10px] font-semibold text-violet-200">
                                {avatarUrl ? (
                                  <img
                                    src={avatarUrl}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  getInitials(otherUser?.userName)
                                )}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div
                                className={`rounded-2xl px-4 py-3 shadow-sm ${
                                  isMine
                                    ? "rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white"
                                    : "rounded-bl-md border border-white/[0.07] bg-[#1b253a] text-slate-100"
                                }`}
                              >
                                <p className="whitespace-pre-wrap break-words text-[13px] leading-6 sm:text-sm">
                                  {item.message}
                                </p>
                              </div>

                              <div
                                className={`mt-1.5 flex items-center gap-1.5 px-1 text-[10px] text-slate-500 ${
                                  isMine ? "justify-end" : "justify-start"
                                }`}
                              >
                                <span>{formatMessageTime(item.sentAt)}</span>

                                {isMine && (
                                  <svg
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    className="h-3.5 w-3.5 text-slate-400"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-label="Sent"
                                  >
                                    <path d="m3 8 3 3 7-7" />
                                  </svg>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </section>

          <footer className="relative z-10 border-t border-white/[0.08] bg-[#131b2e]/95 px-3 py-3 sm:px-6 sm:py-5">
            <form onSubmit={handleSendMessage} className="mx-auto max-w-3xl">
              <div className="flex items-end gap-2 rounded-2xl border border-white/[0.09] bg-[#0d1425] p-2 transition focus-within:border-violet-400/40 focus-within:ring-2 focus-within:ring-violet-500/10 sm:gap-3 sm:p-2.5">
                <div className="flex min-h-11 flex-1 items-center pl-2 sm:pl-3">
                  <textarea
                    ref={inputRef}
                    value={message}
                    onChange={handleMessageChange}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder={`Write a message (max ${MAX_WORDS} words)...`}
                    aria-label="Write a message"
                    rows={1}
                    className="max-h-32 min-h-6 w-full resize-y bg-transparent py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    sending ||
                    !message.trim() ||
                    countWords(message) > MAX_WORDS ||
                    connectionStatus !== "Connected"
                  }
                  className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-semibold text-white transition hover:bg-violet-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
                >
                  <span className="hidden sm:inline">
                    {sending ? "Sending..." : "Send"}
                  </span>

                  {sending ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 px-2 pt-2.5">
                <p className="text-[10px] text-slate-500">
                  Enter to send · Shift + Enter for a new line
                </p>

                <p
                  className={`shrink-0 text-[10px] ${
                    countWords(message) >= MAX_WORDS
                      ? "text-amber-400"
                      : "text-slate-500"
                  }`}
                >
                  {countWords(message)}/{MAX_WORDS} words
                </p>
              </div>
            </form>
          </footer>
        </div>
      </div>
    </main>
  );
}

export default Chat;
