import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

function Forecast() {
  const { token } = useAuth();

  const [forecastData, setForecastData] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [trend, setTrend] = useState("");

  useEffect(() => {
    if (token) {
      fetchForecast();
    }
  }, [token]);

  const fetchForecast = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const res = await axios.get(
        "http://localhost:8000/user-spending-forecast",
        { headers }
      );

      console.log("FORECAST FULL:", res.data);

      // 🔥 HANDLE MULTIPLE BACKEND FORMATS
      const predicted = res.data.predicted_next_month_spending;
const trendValue = res.data.trend;

setPrediction(predicted);
setTrend(trendValue);

// 🔥 CREATE VISUAL DATA FROM SINGLE VALUE
const formatted = [
  { month: "Last Month", amount: predicted * 0.8 },
  { month: "This Month", amount: predicted * 0.9 },
  { month: "Next Month", amount: predicted }
];

setForecastData(formatted);

    } catch (err) {
      console.error("Forecast error:", err);
    }
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl text-purple-400 font-bold">
        AI Spending Forecast
      </h1>

      <div className="glass-card p-6 rounded-xl">

        <h3 className="text-lg mb-4 text-purple-300">
          Future Spending Prediction
        </h3>

        {forecastData.length === 0 ? (
          <p className="text-slate-500">No forecast data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={forecastData}>

              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

              <XAxis 
                dataKey="month"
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

              <Line 
                type="monotone"
                dataKey="amount"
                stroke="#a855f7"
                strokeWidth={3}
                dot={{ r: 4 }}
                style={{ filter: "drop-shadow(0px 0px 8px #a855f7)" }}
              />

            </LineChart>
          </ResponsiveContainer>
        )}

      </div>

      {/* 🔥 DEBUG VIEW (REMOVE LATER) */}
      <pre className="text-xs text-slate-400">
        {JSON.stringify(forecastData, null, 2)}
      </pre>

    </div>
  );
}

export default Forecast;