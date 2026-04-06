import { useNavigate } from "react-router-dom";
import { Home, BarChart, AlertTriangle, TrendingUp } from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();

  const menu = [
    { name: "Dashboard", path: "/user", icon: <Home size={18} /> },
    { name: "Analytics", path: "/user/analytics", icon: <BarChart size={18} /> },
    { name: "Forecast", path: "/user/forecast", icon: <TrendingUp size={18} /> },
    { name: "Anomalies", path: "/user/anomalies", icon: <AlertTriangle size={18} /> },
    { name: "Risk", path: "/user/risk", icon: <BarChart size={18} /> },
  ];

  return (
    <div className="h-screen w-64 bg-[#0b0f14] border-r border-white/5 p-4">

      <h2 className="text-green-400 font-bold text-xl mb-6">
        AI Dashboard
      </h2>

      {menu.map((item) => (
        <div
          key={item.name}
          onClick={() => navigate(item.path)}
          className="flex items-center gap-3 p-3 rounded-lg cursor-pointer text-slate-400 hover:bg-white/5"
        >
          {item.icon}
          {item.name}
        </div>
      ))}

    </div>
  );
}

export default Sidebar;