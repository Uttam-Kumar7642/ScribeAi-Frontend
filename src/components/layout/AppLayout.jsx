import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Sparkles, History, Settings, LogOut,
  Menu, X, ChevronRight, Zap
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";

const navItems = [
  { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/generate", icon: Sparkles, label: "Generate" },
  { path: "/history", icon: History, label: "My Documents" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

function SidebarContent({ onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const usagePct = user ? Math.round((user.generationsUsed / user.generationsLimit) * 100) : 0;

  const handleLogout = () => {
    logout();
    toast.success("Signed out");
    navigate("/");
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Logo */}
      <div className="p-6" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <Link to="/dashboard" onClick={onClose} className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
            style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)" }}>
            <span className="text-ink-950 font-display font-bold text-lg">S</span>
          </div>
          <div>
            <span className="font-display font-bold text-white text-lg tracking-tight">ScribeAI</span>
            <div className="mt-0.5">
              <span className="text-[10px] font-mono uppercase tracking-widest"
                style={{ color: "#00FFB2" }}>
                {user?.plan || "free"} plan
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path} onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium"
              style={{
                background: active ? "rgba(0,255,178,0.08)" : "transparent",
                color: active ? "#00FFB2" : "rgba(255,255,255,0.5)",
                border: active ? "1px solid rgba(0,255,178,0.15)" : "1px solid transparent",
              }}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.color = "white"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
              onMouseLeave={(e) => { if (!active) { e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.background = "transparent"; } }}>
              <Icon size={17} />
              <span>{label}</span>
              {active && <ChevronRight size={13} className="ml-auto opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* Usage bar */}
      <div className="px-4 mb-4">
        <div className="p-4 rounded-xl" style={{ background: "rgba(20,19,30,0.9)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-ink-500">AI Generations</span>
            <span className="text-xs font-mono" style={{ color: usagePct > 80 ? "#f87171" : "#00FFB2" }}>
              {user?.generationsUsed}/{user?.generationsLimit}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(usagePct, 100)}%`,
                background: usagePct > 80 ? "linear-gradient(90deg,#f59e0b,#ef4444)" : "linear-gradient(90deg,#00FFB2,#0d9488)"
              }} />
          </div>
          {user?.plan === "free" && (
            <Link to="/settings" className="flex items-center gap-1 mt-2 text-[11px] text-ink-500 hover:text-amber-400 transition-colors">
              <Zap size={10} className="text-amber-400" />
              Upgrade for more
            </Link>
          )}
        </div>
      </div>

      {/* User + logout */}
      <div className="p-4" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-ink-950 flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #00FFB2, #7C3AED)" }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-ink-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all"
          style={{ color: "rgba(248,113,113,0.7)" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(248,113,113,0.7)"; e.currentTarget.style.background = "transparent"; }}>
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen flex bg-ink-950 mesh-bg">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 sticky top-0 h-screen"
        style={{ background: "rgba(10,9,15,0.95)", borderRight: "1px solid rgba(255,255,255,0.05)" }}>
        <SidebarContent onClose={() => {}} />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)} />
            <motion.aside
              initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 h-full w-72 z-50 lg:hidden flex flex-col"
              style={{ background: "rgba(10,9,15,0.98)", borderRight: "1px solid rgba(255,255,255,0.08)" }}>
              <button onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-ink-400 hover:text-white hover:bg-white/5 transition-all z-10">
                <X size={18} />
              </button>
              <SidebarContent onClose={() => setSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-30 px-4 py-3 flex items-center justify-between"
          style={{ background: "rgba(10,9,15,0.95)", borderBottom: "1px solid rgba(255,255,255,0.05)", backdropFilter: "blur(20px)" }}>
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg text-ink-400 hover:text-white hover:bg-white/5 transition-all">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)" }}>
              <span className="text-ink-950 font-display font-bold text-sm">S</span>
            </div>
            <span className="font-display font-bold text-white">ScribeAI</span>
          </div>
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-ink-950"
            style={{ background: "linear-gradient(135deg, #00FFB2, #7C3AED)" }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-auto">
          <motion.div key={location.pathname}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }} className="h-full">
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
