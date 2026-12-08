import { NavLink } from 'react-router-dom';

// شريط قسم تقسيم الفاتورة — بيعرض المستخدم الحقيقي اللي داخل بحسابه
export default function Navbar({ user }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-links">
          <span className="logo">💸 تقسيم الفاتورة واللوبيهات</span>
          <NavLink to="/split" end>
            حجوزاتي
          </NavLink>
          <NavLink to="/split/lobbies">اللوبيهات</NavLink>
        </div>

        <span className="muted">داخل باسم: {user.name}</span>
      </div>
    </header>
  );
}
