import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { LocationProvider } from './LocationContext';

// Layouts
import MainLayout from './components/layout/MainLayout';

// Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import PharmacyDiscovery from './pages/customer/PharmacyDiscovery';
import PharmacyDetail from './pages/customer/PharmacyDetail';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderHistory from './pages/customer/OrderHistory';

// Seller Pages
import SellerDashboard from './pages/seller/SellerDashboard';
import InventoryManagement from './pages/seller/InventoryManagement';
import SellerOrders from './pages/seller/SellerOrders';
import PharmacyProfile from './pages/seller/PharmacyProfile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import SellerVerification from './pages/admin/SellerVerification';
import MedicineMasterCatalog from './pages/admin/MedicineMasterCatalog';

// Delivery Pages
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';

const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles?: string[] 
}> = ({ children, allowedRoles }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user || !profile) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  const { profile } = useAuth();

  const getDashboardRedirect = () => {
    if (!profile) return <LandingPage />;
    switch (profile.role) {
      case 'admin': return <Navigate to="/admin" />;
      case 'seller': return <Navigate to="/seller" />;
      case 'customer': return <Navigate to="/dashboard" />;
      case 'delivery': return <Navigate to="/delivery" />;
      case 'pharmacist': return <Navigate to="/pharmacist" />;
      default: return <LandingPage />;
    }
  };

  return (
    <Routes>
      <Route path="/" element={getDashboardRedirect()} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Customer Routes */}
      <Route path="/" element={<ProtectedRoute allowedRoles={['customer']}><MainLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<CustomerDashboard />} />
        <Route path="discover" element={<PharmacyDiscovery />} />
        <Route path="pharmacy/:id" element={<PharmacyDetail />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<OrderHistory />} />
      </Route>

      {/* Seller Routes */}
      <Route path="/seller" element={<ProtectedRoute allowedRoles={['seller']}><MainLayout /></ProtectedRoute>}>
        <Route index element={<SellerDashboard />} />
        <Route path="inventory" element={<InventoryManagement />} />
        <Route path="orders" element={<SellerOrders />} />
        <Route path="profile" element={<PharmacyProfile />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><MainLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="verifications" element={<SellerVerification />} />
        <Route path="catalog" element={<MedicineMasterCatalog />} />
      </Route>

      {/* Delivery Routes */}
      <Route path="/delivery" element={<ProtectedRoute allowedRoles={['delivery']}><MainLayout /></ProtectedRoute>}>
        <Route index element={<DeliveryDashboard />} />
      </Route>
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <Router>
          <AppRoutes />
        </Router>
      </LocationProvider>
    </AuthProvider>
  );
}
