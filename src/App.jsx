import React from "react";
import Dashboard from "./pages/Dashboard";
import { Routes, Route, BrowserRouter } from "react-router-dom";
import Home from "./pages/Home";
import Alter from "./pages/Alter";
import Report from "./pages/Report";
import Setting from "./pages/Setting";
import Profile from "./pages/Profile";

import AOS from "aos";
import "aos/dist/aos.css";
import HeroSection from "./pages/Alter/Landing/Herosection";
import GlassLoginPage from "./pages/Alter/Login/Login_page";
import UserDashboard from "./pages/UserDashboard";
import { AuthProvider } from "./components/context/AuthContext";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./components/ProtectRoute";

import "./style.css";
const App = () => {
  AOS.init();
  return (
    <div className="w-full h-screen">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element=<HeroSection /> />
            <Route
              path="/Dashboard/*"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/*"
              element={
                <ProtectedRoute allowedRoles={["user"]}>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/Login" element=<GlassLoginPage /> />
            <Route path="/unauthorized" element={<Unauthorized />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
};

export default App;
