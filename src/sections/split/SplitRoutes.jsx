import { Routes, Route } from 'react-router-dom';
import SplitNavbar from './components/Navbar';
import BookingsPage from './pages/BookingsPage';
import SplitBillPage from './pages/SplitBillPage';
import PaymentPage from './pages/PaymentPage';
import LobbiesPage from './pages/LobbiesPage';
import { useAuth } from '../depi/context/AuthContext.jsx';
import CreateLobbyPage from './pages/CreateLobbyPage';

export default function SplitRoutes() {
  const { currentUser } = useAuth();

  // القسم بيشتغل على الحساب الحقيقي اللي داخل بيه، مفيش تبديل مستخدمين تجريبي
  const user = currentUser
    ? {
        id: `me-${(currentUser.email || currentUser.phone || 'user').toLowerCase()}`,
        name: currentUser.name || 'أنا',
      }
    : { id: 'guest', name: 'ضيف' };

  return (
    <>
      <SplitNavbar user={user} />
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
