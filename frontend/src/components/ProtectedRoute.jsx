import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (role !== allowedRole) {
    if (role === "ADMIN") {
      return <Navigate to="/admin" />;
    }

    if (role === "USER") {
      return <Navigate to="/user" />;
    }

    if (role === "STORE_OWNER") {
      return <Navigate to="/store-owner" />;
    }
  }

  return children;
}

export default ProtectedRoute;
