import AdminSidebar from "../components/AdminSidebar";
import { Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function AdminLayout() {
  const { logout, user } = useAuth();

  return (
    <div className="flex">

      <AdminSidebar />

      <div className="flex-1 min-h-screen bg-[#0b0f14] text-white">

        {/* TOP BAR */}
        <div className="flex justify-between items-center p-4 border-b border-white/5">

          <div className="text-sm text-slate-400">
            Admin ID: {user?.id}
          </div>

          <button
            onClick={logout}
            className="bg-red-500 px-4 py-2 rounded text-white"
          >
            Logout
          </button>

        </div>

        <Outlet />

      </div>
    </div>
  );
}

export default AdminLayout;