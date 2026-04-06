import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

function Anomalies() {
  const { token } = useAuth();

  const [monthly, setMonthly] = useState([]);
  const [category, setCategory] = useState([]);

  const [mean, setMean] = useState(null);
  const [std, setStd] = useState(null);

  useEffect(() => {
    if (!token) return;
    fetchAnomalies();
  }, [token]);

  const fetchAnomalies = async () => {
    try {
      const monthlyRes = await axios.get(
        "http://localhost:8000/user-anomaly-report",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const categoryRes = await axios.get(
        "http://localhost:8000/user-category-anomaly",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("MONTHLY RAW:", monthlyRes.data);
      console.log("CATEGORY RAW:", categoryRes.data);

      // 🔥 STORE INSIGHTS
      setMean(monthlyRes.data.mean_spending || null);
      setStd(monthlyRes.data.standard_deviation || null);

      // 🔥 EXTRACT DATA SAFELY
      const monthlyData =
        monthlyRes.data.monthly_anomalies ||
        monthlyRes.data.anomalies ||
        monthlyRes.data.monthly ||
        monthlyRes.data.data ||
        [];

      const categoryData =
        categoryRes.data.category_anomalies ||
        categoryRes.data.anomalies ||
        categoryRes.data.category ||
        categoryRes.data.data ||
        [];

      // ✅ SAFE ARRAY CONVERSION
      setMonthly(
        Array.isArray(monthlyData)
          ? monthlyData
          : Object.values(monthlyData || {})
      );

      setCategory(
        Array.isArray(categoryData)
          ? categoryData
          : Object.values(categoryData || {})
      );

    } catch (err) {
      console.error("Anomaly error:", err);
    }
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl text-red-400 font-bold">
        Anomaly Detection
      </h1>

      {/* 🔴 MONTHLY */}
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg text-red-300 mb-4">
          Monthly Anomalies
        </h3>

        {monthly.length > 0 ? (
          monthly.map((item, i) => (
            <div
              key={i}
              className="mb-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
            >
              <p className="text-red-300 font-semibold">
                {item.month || item.label || "Month"}
              </p>

              <p className="text-sm text-slate-300">
                Amount: ₹{
                  item.amount ||
                  item.total ||
                  item.total_spending ||
                  item.value ||
                  0
                }
              </p>

              <p className="text-xs text-red-400 mt-1">
                ⚠️ Unusual spending detected
              </p>
            </div>
          ))
        ) : (
          <div className="text-slate-400">
            <p>✅ No anomalies detected</p>

            {mean !== null && (
              <p className="text-sm mt-2">
                Average Spending: ₹{mean.toFixed(2)}
              </p>
            )}

            {std !== null && (
              <p className="text-sm">
                Standard Deviation: ₹{std.toFixed(2)}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 🟡 CATEGORY */}
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg text-yellow-300 mb-4">
          Category Anomalies
        </h3>

        {category.length > 0 ? (
          category.map((item, i) => (
            <div
              key={i}
              className="mb-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg"
            >
              <p className="text-yellow-300 font-semibold">
                {
                  item.category ||
                  item.category_name ||
                  item.name ||
                  "Category"
                }
              </p>

              <p className="text-sm text-slate-300">
                Spending: ₹{
                  item.amount ||
                  item.total ||
                  item.total_spending ||
                  item.value ||
                  0
                }
              </p>

              <p className="text-xs text-yellow-400 mt-1">
                ⚠️ Unusual category usage
              </p>
            </div>
          ))
        ) : (
          <p className="text-slate-400">
            ✅ No category anomalies detected
          </p>
        )}
      </div>

    </div>
  );
}

export default Anomalies;