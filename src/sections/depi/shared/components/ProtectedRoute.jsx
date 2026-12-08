import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProtectedRoute({ children, allowedRole }) {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    // بنرجّعه لنفس الصفحة اللي كان عايزها بعد ما يدخل
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate replace to={`/login?next=${next}`} />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    const fallback = currentUser.role === "owner" ? "/dashboard" : "/";
    return <Navigate replace to={fallback} />;
  }

  return children;
}
