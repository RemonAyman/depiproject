import { NavLink } from 'react-router-dom';

export default function Navbar({ users, user, onChangeUser }) {
  function handleChange(e) {
    const selected = users.find((u) => u.id === e.target.value);
    onChangeUser(selected);
  }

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

        {/* للتجربة بس: تبديل المستخدم */}
        <label className="muted">
          داخل باسم:{' '}
          <select value={user.id} onChange={handleChange}>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </header>
  );
}
