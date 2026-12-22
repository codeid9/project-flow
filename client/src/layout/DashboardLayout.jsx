import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";

function DashboardLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100">
      <Sidebar />

      <main className="min-w-0 flex-1 overflow-y-auto bg-gray-50 text-gray-900 pt-16 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
