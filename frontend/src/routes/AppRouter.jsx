import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../pages/auth/LoginPage";
import VerifyCodePage from "../pages/auth/VerifyCodePage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import UsersPage from "../pages/users/UsersPage";
import ProductsPage from "../pages/products/ProductsPage";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";

function PrivatePage({ children }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/verify-code" element={<VerifyCodePage />} />

      <Route
        path="/dashboard"
        element={
          <PrivatePage>
            <DashboardPage />
          </PrivatePage>
        }
      />

      <Route
        path="/users"
        element={
          <PrivatePage>
            <UsersPage />
          </PrivatePage>
        }
      />

      <Route
        path="/products"
        element={
          <PrivatePage>
            <ProductsPage />
          </PrivatePage>
        }
      />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default AppRouter;