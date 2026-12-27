import "./App.css";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layout/DashboardLayout";
import MainLayout from "./layout/MainLayout";
import DashProfile from "./pages/dashboard/DashProfile";
import ProjectDetails from "./pages/dashboard/ProjectDetails";
import Project from "./pages/dashboard/Project";
import Calendar from "./pages/dashboard/Calendar";
import NotFound from "./pages/NotFound";
import GitHubCallback from "./pages/GitHubCallback";

function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route element={<Home />} path="/" />
          <Route element={<Login />} path="/login" />
          <Route element={<Register />} path="/register" />
        </Route>

        <Route path="/auth/callback" element={<GitHubCallback />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />} path="/dashboard">
            <Route index element={<Dashboard />} />
            <Route element={<Project />} path="projects" />
            <Route element={<ProjectDetails />} path="projects/:projectId" />
            <Route element={<Calendar />} path="calendar" />
            <Route element={<DashProfile />} path="profile" />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
