import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    userName: "",
    email: "",
    password: "",
    role: "Writer",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      await api.post("/User/register", form);

      setSuccess("Registration successful. You can now login.");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setError(error.response?.data || "Registration failed.");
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

      <div className="relative z-10 w-full max-w-md animate-register">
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
            Create Account
          </h1>

          <p className="mt-3 text-sm text-white/45">
            Join a creative community built for storytellers.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-white/[0.10] bg-white/[0.055] p-7 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-8">
          {error && (
            <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-green-400/20 bg-green-400/10 px-4 py-3 text-sm leading-6 text-green-300">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Username
              </label>

              <input
                type="text"
                name="userName"
                value={form.userName}
                onChange={handleChange}
                required
                placeholder="Enter your username"
                className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition focus:border-blue-400/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-400/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
                className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition focus:border-blue-400/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-400/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="Create a password"
                className="w-full rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition focus:border-blue-400/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-400/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Register as
              </label>

              <div className="relative">
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-xl border border-white/10 bg-white/[0.055] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-400/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-400/10"
                >
                  <option value="Writer" className="bg-[#1f2937]">
                    Writer
                  </option>

                  <option value="Director" className="bg-[#1f2937]">
                    Director
                  </option>

                  <option value="Producer" className="bg-[#1f2937]">
                    Producer
                  </option>
                </select>

                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/40">
                  ↓
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="group relative mt-2 w-full overflow-hidden rounded-xl bg-white py-3.5 text-sm font-semibold text-black shadow-xl shadow-black/20 transition duration-300 hover:scale-[1.01] hover:bg-blue-50"
            >
              <span className="relative z-10">Create Account</span>

              <span className="absolute inset-0 -translate-x-full bg-blue-100 transition-transform duration-500 group-hover:translate-x-0" />
            </button>
          </form>

          <div className="mt-7 border-t border-white/[0.08] pt-6 text-center">
            <p className="text-sm text-white/40">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="font-medium text-blue-300 transition hover:text-blue-200"
              >
                Login
              </button>
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-white/25">
          Writers • Directors • Producers
        </p>
      </div>

      <style>{`
        @keyframes registerFade {
          from {
            opacity: 0;
            transform: translateY(20px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-register {
          animation: registerFade 800ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-register {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

export default Register;
