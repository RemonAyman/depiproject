import { Routes, Route } from 'react-router-dom';
import SplitNavbar from './components/Navbar';
import BookingsPage from './pages/BookingsPage';
import SplitBillPage from './pages/SplitBillPage';
import PaymentPage from './pages/PaymentPage';
import LobbiesPage from './pages/LobbiesPage';
import { useAuth } from '../depi/context/AuthContext.jsx';
import ProtectedRoute from '../depi/shared/components/ProtectedRoute.jsx';
import CreateLobbyPage from './pages/CreateLobbyPage';
import LobbyPage from './pages/LobbyPage';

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
          <Route
            index
            element={
              <ProtectedRoute>
                <BookingsPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="bill/:bookingId"
            element={
              <ProtectedRoute>
                <SplitBillPage user={user} />
              </ProtectedRoute>
            }
          />
          {/* رابط الدفع بيتفتح لأي حد معاه اللينك من غير تسجيل دخول */}
          <Route path="pay/:token" element={<PaymentPage />} />
          <Route
            path="lobbies"
            element={
              <ProtectedRoute>
                <LobbiesPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="lobby/:id"
            element={
              <ProtectedRoute>
                <LobbyPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="lobbies/new/:bookingId"
            element={
              <ProtectedRoute>
                <CreateLobbyPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<p className="card center">الصفحة دي مش موجودة</p>} />
        </Routes>
      </main>
    </>
  );
}
