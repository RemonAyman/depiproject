import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProtectedRoute({ children, allowedRole }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate replace to="/login" />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    const fallback = currentUser.role === "owner" ? "/dashboard" : "/";
    return <Navigate replace to={fallback} />;
  }

  return children;
}
