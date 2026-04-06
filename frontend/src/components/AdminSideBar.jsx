import { useNavigate } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();

  const menu = [
    { name: "Admin Dashboard", path: "/admin" },
    { name: "Users", path: "/admin/users" },
    { name: "System Stats", path: "/admin/stats" },
  ];

  return (
    <div className="h-screen w-64 bg-[#0b0f14] border-r border-white/5 p-4">

      <h2 className="text-red-400 font-bold text-xl mb-6">
        Admin Panel
      </h2>

      {menu.map((item) => (
        <div
          key={item.name}
          onClick={() => navigate(item.path)}
          className="p-3 rounded-lg text-slate-400 hover:bg-white/5 cursor-pointer"
        >
          {item.name}
        </div>
      ))}

    </div>
  );
}

export default AdminSidebar;