
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100">
      <Navbar />

      <main className="flex-1 bg-white dark:bg-gray-950">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default MainLayout;
