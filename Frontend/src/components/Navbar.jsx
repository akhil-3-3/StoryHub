import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import Logo from "../assets/Group 4.png";

function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (token) {
      getProfile();
    }
  }, [token]);

  const getProfile = async () => {
    try {
      const response = await api.get("/User/profile");
      setProfile(response.data);
    } catch (error) {
      console.error("Failed to load profile image", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="relative z-50 border-b border-white/10 bg-[#1e293b]">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link
          to="/"
          className="animate-logo transition-transform duration-300 hover:scale-105"
        >
          <img src={Logo} alt="Logo" className="h-16" />
        </Link>

        <div className="flex items-center gap-8">
          {/* HOME */}

          <Link
            to="/"
            className="nav-link animate-nav-item text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
          >
            Home
          </Link>

          {/* STORIES */}

          <Link
            to="/writer-posts"
            className="nav-link animate-nav-item animation-delay-100 text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
          >
            Stories
          </Link>

          {token ? (
            <>
              {/* FEED */}

              <Link
                to="/feed"
                className="nav-link animate-nav-item animation-delay-200 text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
              >
                Feed
              </Link>

              {/* PRODUCER POSTS */}

              <Link
                to="/producer-posts"
                className="nav-link animate-nav-item animation-delay-300 text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
              >
                Producers
              </Link>

              {/* DIRECTOR POSTS */}

              <Link
                to="/director-posts"
                className="nav-link animate-nav-item animation-delay-300 text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
              >
                Directors
              </Link>

              {/* PROFILE */}

              <Link
                to="/profile"
                className="animate-profile flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/10 text-white/70 transition-all duration-300 hover:scale-105 hover:bg-white/15 hover:text-white"
                title="Profile"
              >
                {profile?.profileImgUrl ? (
                  <img
                    src={`https://localhost:7108${profile.profileImgUrl}`}
                    alt={profile.userName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm0 4a3 3 0 1 1-3 3 3 3 0 0 1-3-3Zm0 12a7.96 7.96 0 0 1-5.33-2.05A5.99 5.99 0 0 1 12 13a5.99 5.99 0 0 1 5.33 2.95A7.96 7.96 0 0 1 12 18Z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </Link>

              {/* LOGOUT */}

              <button
                onClick={handleLogout}
                className="nav-link animate-nav-item animation-delay-400 text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              {/* LOGIN */}

              <Link
                to="/login"
                className="nav-link animate-nav-item animation-delay-200 text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
              >
                Login
              </Link>

              {/* REGISTER */}

              <Link
                to="/register"
                className="animate-register rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#1e293b] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-lg"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
