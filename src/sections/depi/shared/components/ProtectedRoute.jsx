import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ProtectedRoute({ children, allowedRole }) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="section"><div className="wrap" style={{padding:'4rem 0',textAlign:'center'}}>جاري التحقق من تسجيل الدخول…</div></div>;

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
