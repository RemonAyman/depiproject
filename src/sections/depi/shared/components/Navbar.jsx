import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

/**
 * شريط التنقل الموحّد للموقع كله (كان في الأصل روابط لأقسام الصفحة الرئيسية بس).
 * اتوسّع بروابط أقسام الموقع الخمسة عشان كل صفحة توصل لأي صفحة تانية.
 */
const SECTION_LINKS = [
  { to: "/", label: "الرئيسية", end: true },
  { to: "/search", label: "ابحث عن ملعب" },
  { to: "/explore", label: "الملاعب على الخريطة" },
  { to: "/slots", label: "احجز ميعاد" },
  { to: "/split", label: "قسّم الفاتورة" },
  { to: "/owner", label: "لوحة صاحب الملعب" },
];

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(location.pathname);
  const isMenuOpen = menuOpen && menuPath === location.pathname;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.classList.toggle("lock", isMenuOpen);
    return () => document.body.classList.remove("lock");
  }, [isMenuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  function toggleMenu() {
    if (menuPath !== location.pathname) {
      setMenuPath(location.pathname);
      setMenuOpen(true);
      return;
    }
    setMenuOpen((open) => !open);
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/");
  }

  const panel =
    currentUser?.role === "owner"
      ? { to: "/dashboard", label: "ملخص حسابي" }
      : { to: "/booking", label: "حجوزاتي" };

  function renderAuthActions(compact) {
    const size = compact ? "small" : "";

    if (currentUser) {
      return (
        <>
          <span className="sh-user">
            <i className="fa-solid fa-user" aria-hidden="true"></i>
            <span>{currentUser.name}</span>
          </span>
          <Link to={panel.to} className={`btn outline ${size}`.trim()} onClick={closeMenu}>
            {panel.label}
          </Link>
          <button type="button" className={`btn ghost ${size}`.trim()} onClick={handleLogout}>
            تسجيل الخروج
          </button>
        </>
      );
    }

    return (
      <>
        <Link to="/login" className={`btn ghost ${size}`.trim()} onClick={closeMenu}>
          تسجيل الدخول
        </Link>
        <Link to="/login?tab=signup" className={`btn primary ${size}`.trim()} onClick={closeMenu}>
          إنشاء حساب
        </Link>
      </>
    );
  }

  return (
    <header className="bar" id="navbar">
      <div className="wrap inner">
        <Link to="/" className="logo" aria-label="ملعبك - الرئيسية" onClick={closeMenu}>
          <span className="mark" aria-hidden="true">
            <i className="fa-solid fa-futbol"></i>
          </span>
          <span className="brand">ملعبك</span>
        </Link>

        <nav className={`nav ${isMenuOpen ? "open" : ""}`} id="nav" aria-label="القائمة الرئيسية">
          <ul className="links">
            {SECTION_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  onClick={closeMenu}
                  className={({ isActive }) => `link ${isActive ? "active" : ""}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="actions mobile">{renderAuthActions(false)}</div>
        </nav>

        <div className="tools">
          <div className="actions desktop">{renderAuthActions(true)}</div>
          <button
            className="round burger"
            type="button"
            aria-label={isMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={isMenuOpen}
            onClick={toggleMenu}
          >
            <span className="line"></span>
            <span className="line"></span>
            <span className="line"></span>
          </button>
        </div>
      </div>
    </header>
  );
}
