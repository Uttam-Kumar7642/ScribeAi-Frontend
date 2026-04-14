import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useAuthStore from "./store/authStore";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Generator from "./pages/Generator";
import Editor from "./pages/Editor";
import History from "./pages/History";
import Settings from "./pages/Settings";
import AppLayout from "./components/layout/AppLayout";

const SplashScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-ink-950 mesh-bg">
    <div className="text-center space-y-4 animate-fade-in">
      <div className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center shadow-2xl"
        style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)" }}>
        <span className="text-ink-950 font-display font-bold text-2xl">S</span>
      </div>
      <div className="flex items-center gap-2 justify-center">
        <div className="w-2 h-2 rounded-full bg-aurora-400 animate-bounce" style={{ animationDelay: "0ms" }} />
        <div className="w-2 h-2 rounded-full bg-aurora-400 animate-bounce" style={{ animationDelay: "150ms" }} />
        <div className="w-2 h-2 rounded-full bg-aurora-400 animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  </div>
);

const PrivateRoute = ({ children }) => {
  const { token, initialized } = useAuthStore();
  if (!initialized) return <SplashScreen />;
  return token ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { token, initialized } = useAuthStore();
  if (!initialized) return <SplashScreen />;
  return !token ? children : <Navigate to="/dashboard" replace />;
};

export default function App() {
  const { init } = useAuthStore();
  useEffect(() => { init(); }, [init]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#28273d",
            color: "#f0f0f5",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "12px",
            fontFamily: "'DM Sans', sans-serif",
          },
          success: { iconTheme: { primary: "#00FFB2", secondary: "#0a090f" } },
          error: { iconTheme: { primary: "#f87171", secondary: "#0a090f" } },
        }}
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><AppLayout><Dashboard /></AppLayout></PrivateRoute>} />
        <Route path="/generate" element={<PrivateRoute><AppLayout><Generator /></AppLayout></PrivateRoute>} />
        <Route path="/editor/:id" element={<PrivateRoute><AppLayout><Editor /></AppLayout></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><AppLayout><History /></AppLayout></PrivateRoute>} />
        <Route path="/settings" element={<PrivateRoute><AppLayout><Settings /></AppLayout></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
