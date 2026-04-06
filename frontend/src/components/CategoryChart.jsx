import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

function CategoryChart({ data }) {

  if (!Array.isArray(data) || data.length === 0) {
    return <p className="text-slate-500">No category data</p>;
  }

  return (
    <div className="glass-card p-6 rounded-xl">
      <h3 className="text-lg font-semibold mb-4 text-emerald-400">
        Category Spending
      </h3>

      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>

          {/* 🔥 Gradient */}
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity={1} />
              <stop offset="100%" stopColor="#065f46" stopOpacity={0.8} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

          <XAxis 
            dataKey="name" 
            angle={-30} 
            textAnchor="end"
            tick={{ fill: "#94a3b8", fontSize: 12 }}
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
            dataKey="value" 
            fill="url(#barGradient)" 
            radius={[8, 8, 0, 0]} 
          />

        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CategoryChart;