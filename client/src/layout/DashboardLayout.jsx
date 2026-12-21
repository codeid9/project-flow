import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";

function DashboardLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar />

      <main className="min-w-0 flex-1 overflow-y-auto pt-16 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
