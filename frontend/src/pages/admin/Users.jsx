import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

function Users() {
  const { token } = useAuth();

  const [riskUsers, setRiskUsers] = useState([]);
  const [anomalyUsers, setAnomalyUsers] = useState([]);

  useEffect(() => {
    if (!token) return;
    fetchUsers();
  }, [token]);

  const fetchUsers = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const riskRes = await axios.get(
        "http://localhost:8000/admin/high-risk-users",
        { headers }
      );

      const anomalyRes = await axios.get(
        "http://localhost:8000/admin/anomaly-users",
        { headers }
      );

      console.log("RISK USERS:", riskRes.data);
      console.log("ANOMALY USERS:", anomalyRes.data);

      setRiskUsers(riskRes.data.high_risk_users || []);
      setAnomalyUsers(anomalyRes.data.users_with_anomalies || []);

    } catch (err) {
      console.error("Users fetch error:", err);
    }
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl text-blue-400 font-bold">
        User Management
      </h1>

      {/* 🔴 HIGH RISK USERS */}
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg text-red-300 mb-4">
          High Risk Users
        </h3>

        {riskUsers.length > 0 ? (
          riskUsers.map((user, i) => (
            <div
              key={i}
              className="mb-3 p-3 border border-red-500/20 bg-red-500/10 rounded-lg"
            >
              <p className="text-white font-semibold">
                {user.email}
              </p>
              <p className="text-sm text-slate-400">
                User ID: {user.user_id}
              </p>
              <p className="text-sm text-red-400">
                Risk Level: {user.risk_level}
              </p>
            </div>
          ))
        ) : (
          <p className="text-slate-500">
            No high-risk users
          </p>
        )}
      </div>

      {/* 🟡 USERS WITH ANOMALIES */}
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg text-yellow-300 mb-4">
          Users with Anomalies
        </h3>

        {anomalyUsers.length > 0 ? (
          anomalyUsers.map((user, i) => (
            <div
              key={i}
              className="mb-3 p-3 border border-yellow-500/20 bg-yellow-500/10 rounded-lg"
            >
              <p className="text-white font-semibold">
                {user.email}
              </p>
              <p className="text-sm text-slate-400">
                User ID: {user.user_id}
              </p>
              <p className="text-sm text-yellow-400">
                Anomalies: {user.anomaly_count}
              </p>
            </div>
          ))
        ) : (
          <p className="text-slate-500">
            No anomaly users
          </p>
        )}
      </div>

    </div>
  );
}

export default Users;