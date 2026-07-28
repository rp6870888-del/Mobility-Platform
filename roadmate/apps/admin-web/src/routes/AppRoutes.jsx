import React, { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Spin } from 'antd';
import ProtectedRoute from './ProtectedRoute';
import PrivateLayout from '../components/layout/PrivateLayout';

// Lazy loaded page components for optimal Vite bundle chunking
const AdminLoginPage = React.lazy(() => import('../pages/AdminLoginPage'));
const AdminDashboardPage = React.lazy(() => import('../pages/AdminDashboardPage'));
const VendorListPage = React.lazy(() => import('../pages/VendorListPage'));
const CustomerListPage = React.lazy(() => import('../pages/CustomerListPage'));
const ReportsPage = React.lazy(() => import('../pages/ReportsPage'));
const SettingsPage = React.lazy(() => import('../pages/SettingsPage'));
const VerificationPage = React.lazy(() => import('../pages/VerificationPage'));
const ListingsPage = React.lazy(() => import('../pages/ListingsPage'));
const CategoriesPage = React.lazy(() => import('../pages/CategoriesPage'));
const ServicesPage = React.lazy(() => import('../pages/ServicesPage'));
const ReviewsPage = React.lazy(() => import('../pages/ReviewsPage'));
const TipsPage = React.lazy(() => import('../pages/TipsPage'));
const SubscriptionsPage = React.lazy(() => import('../pages/SubscriptionsPage'));
const PaymentsPage = React.lazy(() => import('../pages/PaymentsPage'));
const NotificationsPage = React.lazy(() => import('../pages/NotificationsPage'));
const ProfilePage = React.lazy(() => import('../pages/ProfilePage'));
const VehicleServicesManagementPage = React.lazy(() => import('../pages/VehicleServicesManagementPage'));

const Loader = (
  <div className="w-full min-h-[60vh] flex flex-col justify-center items-center gap-2">
    <Spin size="large" />
    <span className="text-xs text-slate-400 font-bold font-sans">Loading Page...</span>
  </div>
);

export default function AppRoutes() {
  return (
    <Suspense fallback={Loader}>
      <Routes>
        <Route path="/" element={<AdminLoginPage />} />
        <Route 
          element={
            <ProtectedRoute>
              <PrivateLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<AdminDashboardPage />} />
          <Route path="/vendors" element={<VendorListPage />} />
          <Route path="/customers" element={<CustomerListPage />} />
          <Route path="/verification" element={<VerificationPage />} />
          <Route path="/listings" element={<VehicleServicesManagementPage />} />
          <Route path="/categories" element={<VehicleServicesManagementPage />} />
          <Route path="/services" element={<VehicleServicesManagementPage />} />
          <Route path="/services-management" element={<VehicleServicesManagementPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/tips" element={<TipsPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
