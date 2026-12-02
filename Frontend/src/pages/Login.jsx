import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/User/login", {
        email,
        password,
      });

      const token = response.data;

      localStorage.setItem("token", token);

      const payload = JSON.parse(atob(token.split(".")[1]));

      const role =
        payload[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] || payload.role;

      if (role === "Writer") {
        navigate("/writer-posts");
      } else if (role === "Producer") {
        navigate("/producer-posts");
      } else if (role === "Director") {
        navigate("/director-posts");
      } else if (role === "Admin") {
        navigate("/");
      } else {
        navigate("/");
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        (typeof error.response?.data === "string"
          ? error.response.data
          : null) ||
        error.message ||
        "Login failed";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#111827] px-4 py-10 text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-250px] h-[550px] w-[700px] -translate-x-1/2 rounded-full bg-blue-500/15 blur-[150px]" />

        <div className="absolute bottom-[-250px] left-[-150px] h-[500px] w-[500px] rounded-full bg-violet-500/15 blur-[150px]" />

        <div className="absolute right-[-150px] top-[30%] h-[450px] w-[450px] rounded-full bg-cyan-500/10 blur-[150px]" />
      </div>

      {/* Grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:70px_70px]" />

      <div className="relative z-10 w-full max-w-md animate-login">
        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-blue-400" />

            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">
              Storyhub
            </span>

            <span className="h-px w-8 bg-blue-400" />
          </div>

          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-white">
            Welcome Back
          </h1>

          <p className="mt-3 text-sm text-white/45">
            Login to your Storyhub account.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-white/[0.10] bg-white/[0.055] p-7 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-8">
          {error && (
            <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition focus:border-blue-400/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-400/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition focus:border-blue-400/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-400/10"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative mt-2 w-full overflow-hidden rounded-xl bg-white py-3.5 text-sm font-semibold text-black shadow-xl shadow-black/20 transition duration-300 hover:scale-[1.01] hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="relative z-10">
                {loading ? "Logging in..." : "Login"}
              </span>

              {!loading && (
                <span className="absolute inset-0 -translate-x-full bg-blue-100 transition-transform duration-500 group-hover:translate-x-0" />
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-white/[0.08] pt-6 text-center">
            <p className="text-sm text-white/40">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-blue-300 transition hover:text-blue-200"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-white/25">
          Writers • Directors • Producers
        </p>
      </div>

      <style>{`
        @keyframes loginFade {
          from {
            opacity: 0;
            transform: translateY(20px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-login {
          animation: loginFade 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-login {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export default Login;
