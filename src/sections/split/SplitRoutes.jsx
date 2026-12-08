import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import SplitNavbar from './components/Navbar';
import BookingsPage from './pages/BookingsPage';
import SplitBillPage from './pages/SplitBillPage';
import PaymentPage from './pages/PaymentPage';
import LobbiesPage from './pages/LobbiesPage';
import CreateLobbyPage from './pages/CreateLobbyPage';

const USERS = [
  { id: 'u1', name: 'آدم الدبسى' },
  { id: 'u2', name: 'أدهم وليد' },
  { id: 'u3', name: 'كيڤن أيمن' },
  { id: 'u4', name: 'فارس أحمد' },
  { id: 'u5', name: 'أحمد رضا' },
  { id: 'u6', name: 'أحمد محمد' },
];

const USER_KEY = 'splitUserId';

export default function SplitRoutes() {
  const [user, setUser] = useState(() => {
    let savedId = null;
    try {
      savedId = localStorage.getItem(USER_KEY);
    } catch {
      savedId = null;
    }
    return USERS.find((item) => item.id === savedId) || USERS[0];
  });

  function changeUser(newUser) {
    setUser(newUser);
    try {
      localStorage.setItem(USER_KEY, newUser.id);
    } catch {
      // التخزين مش متاح — بنكمل بالحالة في الذاكرة
    }
  }

  return (
    <>
      <SplitNavbar users={USERS} user={user} onChangeUser={changeUser} />
      <main className="container">
        <Routes>
          <Route index element={<BookingsPage user={user} />} />
          <Route path="bill/:bookingId" element={<SplitBillPage user={user} />} />
          <Route path="pay/:token" element={<PaymentPage />} />
          <Route path="lobbies" element={<LobbiesPage user={user} />} />
          <Route path="lobbies/new/:bookingId" element={<CreateLobbyPage user={user} />} />
          <Route path="*" element={<p className="card center">الصفحة دي مش موجودة</p>} />
        </Routes>
      </main>
    </>
  );
}
