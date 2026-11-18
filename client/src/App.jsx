import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';
import HomePage from './pages/HomePage';
import { AnalogSilkDefs } from './components/fx/AnalogSilk';
import { AtelierProvider } from './store/atelierStore';
import { CustomerProvider } from './store/customerStore';
import LoadingSpinner from './components/ui/LoadingSpinner';

// Code-split secondary public & admin routes for fast initial HomePage paint
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const DrapingPage = lazy(() => import('./pages/DrapingPage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const JournalArticlePage = lazy(() => import('./pages/JournalArticlePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const OrderTrackingPage = lazy(() => import('./pages/OrderTrackingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const MasterDashboard = lazy(() => import('./pages/admin/MasterDashboard'));
const SecondaryDashboard = lazy(() => import('./pages/admin/SecondaryDashboard'));

function PageFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#E9DCC5] text-[#682E3B] gap-3">
      <LoadingSpinner size="lg" label="Loading LuxeDrape page" />
      <span className="ld-mono text-xs uppercase tracking-widest text-[#645B51]">
        Opening Atelier Folio...
      </span>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'master_admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/admin/secondary" replace />;
  }

  return children;
}

function AppRoutes() {
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  return (
    <Suspense fallback={<PageFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />

          <Route path="/category/:categoryName" element={<CategoryPage />} />
          <Route path="/category/:categoryName/:subCategory" element={<CategoryPage />} />

          <Route path="/men" element={<CategoryPage defaultCategory="Men" />} />
          <Route path="/men/:subCategory" element={<CategoryPage defaultCategory="Men" />} />
          <Route path="/women" element={<CategoryPage defaultCategory="Women" />} />
          <Route path="/women/:subCategory" element={<CategoryPage defaultCategory="Women" />} />
          <Route path="/kids" element={<CategoryPage defaultCategory="Kids" />} />
          <Route path="/kids/:subCategory" element={<CategoryPage defaultCategory="Kids" />} />
          <Route path="/unisex" element={<CategoryPage defaultCategory="Unisex" />} />
          <Route path="/unisex/:subCategory" element={<CategoryPage defaultCategory="Unisex" />} />

          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/draping" element={<DrapingPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/journal/:slug" element={<JournalArticlePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/orders/track" element={<OrderTrackingPage />} />

          <Route
            path="/admin/login"
            element={
              isAuthenticated ? (
                user?.role === 'master_admin' ? (
                  <Navigate to="/admin/dashboard" replace />
                ) : (
                  <Navigate to="/admin/secondary" replace />
                )
              ) : (
                <LoginPage />
              )
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['master_admin']}>
                <MasterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/secondary"
            element={
              <ProtectedRoute allowedRoles={['secondary_admin', 'master_admin']}>
                <SecondaryDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CustomerProvider>
        <AtelierProvider>
          <AnalogSilkDefs />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '6px',
                background: '#211B1B',
                color: '#FFFCF6',
                border: '1px solid rgba(233, 220, 197, 0.2)',
                fontFamily: 'Manrope, sans-serif',
              },
              success: {
                iconTheme: { primary: '#C16B45', secondary: '#FFFCF6' },
              },
              error: {
                iconTheme: { primary: '#B98283', secondary: '#211B1B' },
              },
            }}
          />
          <AppRoutes />
        </AtelierProvider>
      </CustomerProvider>
    </MotionConfig>
  );
}
