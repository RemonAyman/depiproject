import { Link, Navigate, useLocation } from "react-router-dom";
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
    const needed =
      allowedRole === "owner" ? "صاحب ملعب" : allowedRole === "admin" ? "حساب إدارة المنصة" : "حساب تاني";
    return (
      <main className="section">
        <div className="wrap" style={{ padding: "64px 0", textAlign: "center" }}>
          <h1 className="title">الصفحة دي لـ{needed}</h1>
          <p className="desc">
            حسابك مسجل كـ
            {currentUser.role === "player" ? " لاعب" : currentUser.role === "owner" ? " صاحب ملعب" : " إدارة"}،
            ومش من حقه يفتح الصفحة دي. لو محتاج صلاحية زيادة كلّم إدارة المنصة.
          </p>
          <p style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/" className="btn primary">
              الرئيسية
            </Link>
            <Link to="/account" className="btn outline">
              حسابي
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return children;
}
