import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from './sections/depi/context/AuthContext.jsx';
import ProtectedRoute from './sections/depi/shared/components/ProtectedRoute.jsx';
import Navbar from './sections/depi/shared/components/Navbar.jsx';
import ThemeToggle from './shell/ThemeToggle.jsx';
import Footer from './sections/depi/shared/components/Footer.jsx';

import Home from './sections/depi/pages/Home.jsx';
import Login from './sections/depi/pages/Login.jsx';
import MyBookings from './sections/depi/pages/MyBookings.jsx';
import Account from './sections/depi/pages/Account.jsx';
import Dashboard from './sections/depi/pages/Dashboard.jsx';

import ExploreRoutes from './sections/explore/ExploreRoutes.jsx';
import SlotsPage from './sections/slots/SlotsPage.jsx';
import SplitRoutes from './sections/split/SplitRoutes.jsx';
import OwnerApp from './sections/owner/OwnerApp.jsx';
import AdminApp from './sections/admin/AdminApp.jsx';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});

function NotFound() {
  return (
    <main className="section">
      <div className="wrap" style={{ padding: '80px 0', textAlign: 'center' }}>
        <h1 className="title">الصفحة دي مش موجودة</h1>
        <p className="desc">يمكن اللينك قديم أو مكتوب غلط. جرّب تبدأ من الرئيسية.</p>
        <p style={{ marginTop: '1.5rem' }}>
          <Link to="/" className="btn primary">
            ارجع للرئيسية
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeToggle />
        {/* شريط التنقل المشترك — فوق كل الصفحات */}
        <div className="sec-depi depi-nav-wrap">
          <Navbar />
        </div>

        <div className="site-main">
          <Routes>
            {/* واجهة اللاعب: الصفحة الرئيسية + تسجيل الدخول + البحث + الحجز */}
            <Route
              path="/"
              element={
                <div className="sec-depi">
                  <Home />
                </div>
              }
            />
            <Route
              path="/login"
              element={
                <div className="sec-depi">
                  <Login />
                </div>
              }
            />
            <Route
              path="/my-bookings"
              element={
                <div className="sec-depi">
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                </div>
              }
            />
            <Route
              path="/account"
              element={
                <div className="sec-depi">
                  <ProtectedRoute>
                    <Account />
                  </ProtectedRoute>
                </div>
              }
            />
            <Route path="/booking" element={<Navigate to="/slots" replace />} />
            <Route
              path="/dashboard"
              element={
                <div className="sec-depi">
                  <ProtectedRoute allowedRole="owner">
                    <Dashboard />
                  </ProtectedRoute>
                </div>
              }
            />

            {/* الملاعب على الخريطة */}
            <Route
              path="/explore/*"
              element={
                <div className="sec-explore">
                  <ExploreRoutes />
                </div>
              }
            />

            {/* تفاصيل الملعب وحجز المواعيد */}
            <Route
              path="/slots"
              element={
                <div className="sec-slots">
                  <SlotsPage />
                </div>
              }
            />

            {/* تقسيم الفاتورة واللوبيهات */}
            <Route
              path="/split/*"
              element={
                <div className="sec-split">
                  <SplitRoutes />
                </div>
              }
            />

            {/* لوحة صاحب الملعب */}
            <Route
              path="/owner"
              element={
                <div className="sec-owner">
                  <ProtectedRoute allowedRole="owner">
                    <OwnerApp />
                  </ProtectedRoute>
                </div>
              }
            />

            {/* لوحة إدارة المنصة */}
            <Route
              path="/admin"
              element={
                <div className="sec-admin">
                  <ProtectedRoute allowedRole="admin">
                    <AdminApp />
                  </ProtectedRoute>
                </div>
              }
            />

            <Route path="*" element={<div className="sec-depi"><NotFound /></div>} />
          </Routes>
        </div>

        {/* الفوتر المشترك */}
        <div className="sec-depi depi-footer-wrap">
          <Footer />
        </div>
      </QueryClientProvider>
    </AuthProvider>
  );
}
