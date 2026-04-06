import React, { useState, useEffect } from 'react';
import axios from "axios";

import ReceiptUploader from '../../components/ReceiptUploader';
import SpendingChart from "../../components/SpendingChart";
import CategoryChart from "../../components/CategoryChart";

import Login from '../Login';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut } from 'lucide-react';

import '../../index.css';

function App() {
  const [uploadedReceipts, setUploadedReceipts] = useState([]);
  const [riskData, setRiskData] = useState(null);

  const { token, user, logout } = useAuth();

  const handleUploadSuccess = (data) => {
    setUploadedReceipts(prev => [data, ...prev]);
  };

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get(
        "http://localhost:8000/user-risk-dashboard",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("DASHBOARD:", res.data);
      setRiskData(res.data);

    } catch (err) {
      console.error("Dashboard fetch error:", err);
    }
  };

  if (!token) return <Login />;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">

      {/* NAVBAR */}
      <nav className="border-b border-white/5 bg-slate-900/50 backdrop-blur sticky px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-slate-950">
              AI
            </div>
            <span className="text-xl font-bold text-slate-200">
              Grocery Optimizer
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-400">
              User ID: {user?.id} ({user?.role})
            </div>

            <button onClick={logout}>
              <LogOut className="w-5 h-5 text-red-400" />
            </button>
          </div>
        </div>
      </nav>

      {/* MAIN */}
      <main className="flex-1 max-w-7xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* 🔥 TOP CARDS */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Financial Score */}
          <div className="glass-card p-6 rounded-xl">
            <p className="text-sm text-slate-400">Financial Score</p>
            <h2 className="text-2xl font-bold text-emerald-400">
              {riskData?.internal_risk_score ?? "--"}
            </h2>
          </div>

          {/* Risk Level */}
          <div className="glass-card p-6 rounded-xl">
            <p className="text-sm text-slate-400">Risk Level</p>
            <h2 className="text-2xl font-bold text-red-400">
              {riskData?.consolidated_risk_level ?? "--"}
            </h2>
          </div>

          {/* Spending Stability */}
          <div className="glass-card p-6 rounded-xl">
            <p className="text-sm text-slate-400">Spending Stability</p>
            <h2 className="text-2xl font-bold text-blue-400">
              {riskData?.forecast_deviation_level ?? "--"}
            </h2>
          </div>

        </div>

        {/* 🔥 AI INSIGHTS */}
        <div className="lg:col-span-12 glass-card p-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-3 text-emerald-400">
            AI Insights
          </h3>

          {riskData ? (
            <ul className="space-y-2 text-sm text-slate-300">

              <li>• Overall Risk: {riskData.consolidated_risk_level}</li>

              <li>• Financial Risk: {riskData.financial_risk_level}</li>

              <li>• Forecast Deviation: {riskData.forecast_deviation_level}</li>

              <li>
                • Monthly Anomaly:
                {riskData.monthly_anomaly_detected ? " Yes ⚠️" : " No ✅"}
              </li>

              <li>
                • Category Anomaly:
                {riskData.category_anomaly_detected ? " Yes ⚠️" : " No ✅"}
              </li>

            </ul>
          ) : (
            <p className="text-slate-500">Loading insights...</p>
          )}
        </div>

        {/* CHARTS (STATIC - backend doesn’t provide yet) */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">

          <SpendingChart 
            data={[
              { month: "Jan", amount: 200 },
              { month: "Feb", amount: 350 },
              { month: "Mar", amount: 500 }
            ]}
          />

          <CategoryChart 
            data={[
              { name: "Groceries", value: 400 },
              { name: "Snacks", value: 150 },
              { name: "Beverages", value: 100 }
            ]}
          />

        </div>

        {/* LEFT SIDE */}
        <div className="lg:col-span-7">
          <ReceiptUploader onUploadSuccess={handleUploadSuccess} />
        </div>

        {/* RIGHT SIDE */}
        <div className="lg:col-span-5">
          <div className="glass-card p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4">
              Recent Uploads
            </h3>

            {uploadedReceipts.length === 0 ? (
              <p className="text-slate-500">No receipts yet</p>
            ) : (
              uploadedReceipts.map((receipt, i) => (
                <div key={i} className="mb-4 border-b border-white/5 pb-2">
                  <p className="text-sm text-slate-300">
                    {receipt.date}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;