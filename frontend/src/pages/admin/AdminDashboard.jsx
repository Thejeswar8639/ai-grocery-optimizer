import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

function AdminDashboard() {
  const { token } = useAuth();

  const [data, setData] = useState(null);

  useEffect(() => {
    if (!token) return;
    fetchAdminData();
  }, [token]);

  const fetchAdminData = async () => {
    try {
      const res = await axios.get(
        "http://localhost:8000/admin/platform-overview",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("ADMIN DATA:", res.data);
      setData(res.data);

    } catch (err) {
      console.error("Admin error:", err);
    }
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl text-emerald-400 font-bold">
        Admin Dashboard
      </h1>

      {/* 🔥 STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="glass-card p-6 rounded-xl">
          <p className="text-sm text-slate-400">Total Users</p>
          <h2 className="text-2xl font-bold text-white">
            {data?.total_users ?? "--"}
          </h2>
        </div>

        <div className="glass-card p-6 rounded-xl">
          <p className="text-sm text-slate-400">High Risk Users</p>
          <h2 className="text-2xl font-bold text-red-400">
            {data?.high_risk_users ?? "--"}
          </h2>
        </div>

        <div className="glass-card p-6 rounded-xl">
          <p className="text-sm text-slate-400">Users with Anomalies</p>
          <h2 className="text-2xl font-bold text-yellow-400">
            {data?.users_with_anomalies ?? "--"}
          </h2>
        </div>

      </div>

      {/* 🔥 EXTRA INFO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div className="glass-card p-6 rounded-xl">
          <p className="text-sm text-slate-400">Average User Spending</p>
          <h2 className="text-2xl font-bold text-blue-400">
            ₹{data?.average_user_spending ?? "--"}
          </h2>
        </div>

        <div className="glass-card p-6 rounded-xl">
          <p className="text-sm text-slate-400">Most Common Risk Level</p>
          <h2 className="text-2xl font-bold text-purple-400">
            {data?.most_common_risk_level ?? "--"}
          </h2>
        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;