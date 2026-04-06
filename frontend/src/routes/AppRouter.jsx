import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

import LoginPage from "../pages/auth/LoginPage";
import VerifyCodePage from "../pages/auth/VerifyCodePage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import UsersPage from "../pages/users/UsersPage";
import ClientsPage from "../pages/clients/ClientsPage";
import SuppliersPage from "../pages/suppliers/SuppliersPage";
import RawMaterialsPage from "../pages/raw-materials/RawMaterialsPage";
import ProductsPage from "../pages/products/ProductsPage";
import PurchasesPage from "../pages/purchases/PurchasesPage";
import RecipesPage from "../pages/recipes/RecipesPage";
import ProductionPage from "../pages/production/ProductionPage";
import SalesPage from "../pages/sales/SalesPage";
import AlertsPage from "../pages/alerts/AlertsPage";
import ReportsPage from "../pages/reports/ReportsPage";
import PredictionsPage from "../pages/predictions/PredictionsPage";
import InventoryRawMaterialsPage from "../pages/inventory/InventoryRawMaterialsPage";
import InventoryMovementsPage from "../pages/inventory/InventoryMovementsPage";
function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/verify-code" element={<VerifyCodePage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clients"
          element={
            <ProtectedRoute>
              <ClientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <SuppliersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/raw-materials"
          element={
            <ProtectedRoute>
              <RawMaterialsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <ProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchases"
          element={
            <ProtectedRoute>
              <PurchasesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recipes"
          element={
            <ProtectedRoute>
              <RecipesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/production"
          element={
            <ProtectedRoute>
              <ProductionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sales"
          element={
            <ProtectedRoute>
              <SalesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <AlertsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <InventoryRawMaterialsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventory-movements"
          element={
            <ProtectedRoute>
              <InventoryMovementsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <AlertsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/predictions"
          element={
            <ProtectedRoute>
              <PredictionsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;