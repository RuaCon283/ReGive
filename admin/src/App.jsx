import { Navigate, Outlet, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout';
import { Spinner } from './components/ui';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import AiReviewPage from './pages/AiReviewPage';
import CampaignsPage from './pages/CampaignsPage';
import CampaignDetailPage from './pages/CampaignDetailPage';
import CommunityPage from './pages/CommunityPage';
import DashboardPage from './pages/DashboardPage';
import DonationsPage from './pages/DonationsPage';
import InventoryPage from './pages/InventoryPage';
import LoginPage from './pages/LoginPage';
import NotificationsPage from './pages/NotificationsPage';
import OrdersPage from './pages/OrdersPage';
import PaymentsPage from './pages/PaymentsPage';
import ProductCreatePage from './pages/ProductCreatePage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductsPage from './pages/ProductsPage';
import ProfilePage from './pages/ProfilePage';
import SupportPage from './pages/SupportPage';
import UsersPage from './pages/UsersPage';
import VolunteersPage from './pages/VolunteersPage';

// ========================================
// AUTHENTICATION GUARD
// ========================================

function Guard() {
  const { user, booting, isStaff } = useAuth();

  if (booting) {
    return <Spinner />;
  }

  if (!user || !isStaff) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// ========================================
// ADMIN AUTHORIZATION
// ========================================

function AdminOnly() {
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// ========================================
// PUBLIC ROUTES
// ========================================

function PublicOnly() {
  const { user, booting, isStaff } = useAuth();

  if (booting) {
    return <Spinner />;
  }

  if (user && isStaff) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// ========================================
// APPLICATION ROUTES
// ========================================

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>

          {/* PUBLIC ROUTES */}

          <Route element={<PublicOnly />}>
            <Route
              path="/login"
              element={<LoginPage />}
            />
          </Route>

          {/* PROTECTED ROUTES */}

          <Route element={<Guard />}>
            <Route element={<Layout />}>

              {/* DASHBOARD */}

              <Route
                index
                element={<DashboardPage />}
              />

              {/* CAMPAIGNS */}

              <Route
                path="campaigns"
                element={<CampaignsPage />}
              />

              <Route
                path="campaigns/:id"
                element={<CampaignDetailPage />}
              />

              {/* DONATIONS */}

              <Route
                path="donations"
                element={<DonationsPage />}
              />

              {/* VOLUNTEERS */}

              <Route
                path="volunteers"
                element={<VolunteersPage />}
              />

              {/* SUPPORT */}

              <Route
                path="support"
                element={<SupportPage />}
              />

              {/* PRODUCTS */}

              <Route
                path="products"
                element={<ProductsPage />}
              />

              <Route
                path="products/new"
                element={<ProductCreatePage />}
              />

              <Route
                path="products/:id"
                element={<ProductDetailPage />}
              />

              {/* INVENTORY */}

              <Route
                path="inventory"
                element={<InventoryPage />}
              />

              {/* ORDERS */}

              <Route
                path="orders"
                element={<OrdersPage />}
              />

              {/* PAYMENTS */}

              <Route
                path="payments"
                element={<PaymentsPage />}
              />

              {/* AI ASSESSMENT */}

              <Route
                path="ai"
                element={<AiReviewPage key="queue" />}
              />

              <Route
                path="ai/:id"
                element={<AiReviewPage />}
              />

              {/* NOTIFICATIONS */}

              <Route
                path="notifications"
                element={<NotificationsPage />}
              />

              {/* PROFILE */}

              <Route
                path="profile"
                element={<ProfilePage />}
              />

              {/* ADMIN ONLY ROUTES */}

              <Route element={<AdminOnly />}>

                {/* USER MANAGEMENT */}

                <Route
                  path="users"
                  element={<UsersPage />}
                />

                {/* COMMUNITY MANAGEMENT */}

                <Route
                  path="community"
                  element={<CommunityPage />}
                />

              </Route>

            </Route>
          </Route>

          {/* FALLBACK ROUTE */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}