import { Navigate } from "react-router-dom";

function RoleRoute({ role, children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));

    const userRole =
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
      payload.role;

    if (userRole !== role) {
      return <Navigate to="/" replace />;
    }

    return children;
  } catch {
    localStorage.removeItem("token");

    return <Navigate to="/login" replace />;
  }
}

export default RoleRoute;
