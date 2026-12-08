import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import SplitNavbar from './components/Navbar';
import BookingsPage from './pages/BookingsPage';
import SplitBillPage from './pages/SplitBillPage';
import PaymentPage from './pages/PaymentPage';
import LobbiesPage from './pages/LobbiesPage';
import { useAuth } from '../depi/context/AuthContext.jsx';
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
  const { currentUser } = useAuth();

  // اللاعب اللي عامل حساب وداخل الموقع هو المستخدم الحالي هنا،
  // وأصحابه اللي في القائمة بيقدر يبدل بينهم عشان يجرب تقسيم الفاتورة.
  const me = currentUser
    ? {
        id: `me-${(currentUser.email || currentUser.phone || 'user').toLowerCase()}`,
        name: currentUser.name || 'أنا',
      }
    : null;
  const users = me ? [me, ...USERS] : USERS;

  const [selectedId, setSelectedId] = useState(() => {
    try {
      return localStorage.getItem(USER_KEY);
    } catch {
      return null;
    }
  });

  const user = users.find((item) => item.id === selectedId) || me || users[0];

  function changeUser(newUser) {
    setSelectedId(newUser.id);
    try {
      localStorage.setItem(USER_KEY, newUser.id);
    } catch {
      // التخزين مش متاح — بنكمل بالحالة في الذاكرة
    }
  }

  return (
    <>
      <SplitNavbar users={users} user={user} onChangeUser={changeUser} />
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
