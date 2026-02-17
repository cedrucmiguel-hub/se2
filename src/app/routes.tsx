import { createBrowserRouter, Navigate } from "react-router";
import { Login } from "./pages/Login";
import { MainLayout } from "./layouts/MainLayout";
import { Dashboard } from "./pages/Dashboard";
import { Inventory } from "./pages/Inventory";
import { Settings } from "./pages/Settings";
import { YourProfile } from "./pages/settings/YourProfile";
import { TeamManagement } from "./pages/settings/TeamManagement";
import { DataControls } from "./pages/settings/DataControls";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    Component: MainLayout,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", Component: Dashboard },
      { path: "inventory", Component: Inventory },
      { 
        path: "settings",
        Component: Settings,
        children: [
          { index: true, element: <Navigate to="profile" replace /> },
          { path: "profile", Component: YourProfile },
          { path: "team", Component: TeamManagement },
          { path: "data", Component: DataControls },
        ]
      },
      { path: "*", element: <Navigate to="/dashboard" replace /> },
    ],
  },
  { path: "*", element: <Navigate to="/login" replace /> },
]);
