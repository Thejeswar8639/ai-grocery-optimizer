import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

function Risk() {
  const { token } = useAuth();

  const [score, setScore] = useState(null);
  const [riskData, setRiskData] = useState(null);

  useEffect(() => {
    if (token) {
      fetchRiskData();
    }
  }, [token]);

  const fetchRiskData = async () => {
  try {
    const headers = {
      Authorization: `Bearer ${token}`
    };

    const scoreRes = await axios.get(
      "http://localhost:8000/user-financial-score",
      { headers }
    );
    console.log("SCORE API:", scoreRes.data);

    const riskRes = await axios.get(
      "http://localhost:8000/user-risk-dashboard",
      { headers }
    );
    console.log("RISK API:", riskRes.data);

    setScore(scoreRes.data);
    setRiskData(riskRes.data);

  } catch (err) {
    console.error("Risk fetch error:", err);
  }
};

  return (
  <div className="p-6 space-y-6">

    <h1 className="text-2xl text-red-400 font-bold">
      Risk Analysis
    </h1>

    {/* FINANCIAL SCORE */}
    <div className="neo-card">
      <p className="card-title">Financial Health Score</p>
      <h2 className="card-value text-green-400">
        {score?.financial_health_score ?? "--"}
      </h2>
    </div>

    {/* RISK LEVEL */}
    <div className="neo-card">
      <p className="card-title">Risk Level</p>
      <h2 className="card-value text-red-400">
        {score?.risk_level ?? "--"}
      </h2>
    </div>

    {/* METRICS */}
    <div className="neo-card">
      <p className="card-title mb-2">Detailed Metrics</p>

      <ul className="text-sm text-slate-300 space-y-1">
        <li>Category Balance: {score?.metrics?.category_balance_score}</li>
        <li>Discretionary Risk: {score?.metrics?.discretionary_risk_score}</li>
        <li>Spending Stability: {score?.metrics?.spending_stability_score}</li>
      </ul>
    </div>

  </div>
);
}

export default Risk;