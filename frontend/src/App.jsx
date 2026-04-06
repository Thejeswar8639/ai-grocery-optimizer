import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";

import Login from "./pages/Login";

import UserLayout from "./layouts/UserLayout";
import AdminLayout from "./layouts/AdminLayout";

import Dashboard from "./pages/user/Dashboard"; // or UserDashboard if not renamed
import Analytics from "./pages/user/Analytics";
import Forecast from "./pages/user/Forecast";
import Anomalies from "./pages/user/Anomalies";
import Risk from "./pages/user/Risk";

import AdminDashboard from "./pages/admin/AdminDashboard";
import Users from "./pages/admin/Users";
import SystemStats from "./pages/admin/SystemStats";

function App() {
  const { token, user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN ROUTE */}
        <Route
          path="/"
          element={
            !token ? (
              <Login />
            ) : user?.role === "admin" ? (
              <Navigate to="/admin" />
            ) : (
              <Navigate to="/user" />
            )
          }
        />

        {/* USER ROUTES */}
        <Route
          path="/user"
          element={
            token && user?.role === "user"
              ? <UserLayout />
              : <Navigate to="/" />
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="forecast" element={<Forecast />} />
          <Route path="anomalies" element={<Anomalies />} />
          <Route path="risk" element={<Risk />} />
        </Route>

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            token && user?.role === "admin"
              ? <AdminLayout />
              : <Navigate to="/" />
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="stats" element={<SystemStats />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;