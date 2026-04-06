import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

function SystemStats() {
  const { token } = useAuth();

  const [riskData, setRiskData] = useState([]);

  useEffect(() => {
    if (!token) return;
    fetchStats();
  }, [token]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(
        "http://localhost:8000/admin/system-risk-distribution",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("SYSTEM STATS:", res.data);

      const distribution = res.data.risk_distribution || {};

      // 🔥 Convert object → array
      const formatted = Object.keys(distribution).map(key => ({
        level: key,
        count: distribution[key]
      }));

      setRiskData(formatted);

    } catch (err) {
      console.error("Stats error:", err);
    }
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl text-purple-400 font-bold">
        System Statistics
      </h1>

      <div className="glass-card p-6 rounded-xl">

        <h3 className="text-lg mb-4 text-purple-300">
          Risk Distribution
        </h3>

        {riskData.length === 0 ? (
          <p className="text-slate-500">
            No data available
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={riskData}>

              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

              <XAxis 
                dataKey="level"
                tick={{ fill: "#94a3b8" }}
              />

              <YAxis tick={{ fill: "#94a3b8" }} />

              <Tooltip 
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #1e293b",
                  borderRadius: "8px",
                  color: "#e2e8f0"
                }}
              />

              <Bar 
                dataKey="count"
                fill="#8b5cf6"
                radius={[6, 6, 0, 0]}
              />

            </BarChart>
          </ResponsiveContainer>
        )}

      </div>

    </div>
  );
}

export default SystemStats;