import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";
import { useState } from "react";

function MainLayout() {
  const [active, setActive] = useState("Dashboard");

  return (
    <div className="flex">
      <Sidebar active={active} setActive={setActive} />

      <div className="flex-1 bg-[#0b0f14] min-h-screen">
        <Outlet />
      </div>
    </div>
  );
}

export default MainLayout;