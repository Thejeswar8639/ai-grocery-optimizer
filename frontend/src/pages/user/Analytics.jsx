import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import SpendingChart from "../../components/SpendingChart";
import CategoryChart from "../../components/CategoryChart";

function Analytics() {
  const { token } = useAuth();

  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);

  useEffect(() => {
    if (token) {
      fetchAnalytics();
    }
  }, [token]);

  const fetchAnalytics = async () => {
  try {
    const headers = {
      Authorization: `Bearer ${token}`
    };

    const monthlyRes = await axios.get(
      "http://localhost:8000/user-monthly-spending",
      { headers }
    );

    const categoryRes = await axios.get(
      "http://localhost:8000/user-category-breakdown",
      { headers }
    );

    console.log("MONTHLY:", monthlyRes.data);
    console.log("CATEGORY:", categoryRes.data);

    // 🔥 TRANSFORM DATA
    const formattedMonthly = (monthlyRes.data.monthly_spending || []).map(item => ({
      month: item.month || item.date || "Unknown",
      amount: item.total || item.amount || item.value || 0
    }));

    const formattedCategory = (categoryRes.data.categories || []).map(item => ({
      name: item.category || item.name || "Unknown",
      value: item.total || item.amount || item.value || 0
    }));

    setMonthlyData(formattedMonthly);
    setCategoryData(formattedCategory);

  } catch (err) {
    console.error("Analytics error:", err);
  }
};
  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl text-blue-400 font-bold">
        Spending Analytics
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <SpendingChart data={monthlyData} />

        <CategoryChart data={categoryData} />

      </div>

    </div>
  );
}

export default Analytics;