import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Shield, Zap, Check, Loader2, Moon, Sun, Globe, Crown } from "lucide-react";
import toast from "react-hot-toast";
import useAuthStore from "../store/authStore";
import api from "../utils/api";

const plans = [
  { name: "Free", price: "₹0", gens: 10, color: "#a78bfa" },
  { name: "Pro", price: "₹499/mo", gens: 100, color: "#00FFB2", highlight: true },
  { name: "Enterprise", price: "₹1499/mo", gens: "∞", color: "#f9a8d4" },
];

export default function Settings() {
  const { user, updateUser, logout } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [theme, setTheme] = useState(user?.preferences?.theme || "dark");

  const saveProfile = async () => {
    if (!name.trim() || name.length < 2) return toast.error("Name must be at least 2 characters");
    setSavingProfile(true);
    try {
      await api.put("/users/profile", { name });
      updateUser({ name });
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const savePreferences = async (newTheme) => {
    setTheme(newTheme);
    try {
      await api.put("/users/preferences", { theme: newTheme, language: "en" });
      updateUser({ preferences: { theme: newTheme } });
      toast.success("Preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    }
  };

  const usagePct = user ? Math.round((user.generationsUsed / user.generationsLimit) * 100) : 0;

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto animate-fade-in space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-white">Settings</h1>
        <p className="text-ink-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card space-y-5">
        <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
          <User size={18} className="text-aurora-400" /> Profile
        </h2>

        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-display font-bold text-ink-950 flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #00FFB2, #7C3AED)" }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-display font-semibold text-white">{user?.name}</p>
            <p className="text-ink-400 text-sm">{user?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-mono capitalize"
              style={{ background: "rgba(0,255,178,0.1)", color: "#00FFB2", border: "1px solid rgba(0,255,178,0.2)" }}>
              {user?.plan} plan
            </span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-300 mb-2">Display Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)}
            className="input-field" placeholder="Your name" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink-300 mb-2">Email Address</label>
          <input value={user?.email || ""} disabled
            className="input-field opacity-50 cursor-not-allowed" />
          <p className="text-xs text-ink-600 mt-1.5">Email cannot be changed.</p>
        </div>

        <button onClick={saveProfile} disabled={savingProfile} className="btn-primary">
          {savingProfile ? <><Loader2 size={15} className="animate-spin" />Saving…</> : <><Check size={15} />Save Profile</>}
        </button>
      </motion.div>

      {/* Usage */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card space-y-4">
        <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
          <Zap size={18} className="text-amber-400" /> AI Usage
        </h2>
        <div className="flex items-center justify-between">
          <span className="text-ink-300 text-sm">Generations this month</span>
          <span className="font-mono text-sm" style={{ color: usagePct > 80 ? "#f87171" : "#00FFB2" }}>
            {user?.generationsUsed} / {user?.generationsLimit}
          </span>
        </div>
        <div className="w-full h-2 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${Math.min(usagePct, 100)}%`,
              background: usagePct > 80 ? "linear-gradient(90deg, #f59e0b, #ef4444)" : "linear-gradient(90deg, #00FFB2, #0d9488)"
            }} />
        </div>
        <p className="text-xs text-ink-500">Generations reset on the 1st of every month.</p>
      </motion.div>

      {/* Plan */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card space-y-5">
        <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
          <Crown size={18} className="text-amber-400" /> Plan & Billing
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {plans.map((p) => (
            <div key={p.name}
              className={`p-4 rounded-xl border transition-all ${
                user?.plan === p.name.toLowerCase()
                  ? "border-aurora-400/30"
                  : "border-white/5"
              }`}
              style={user?.plan === p.name.toLowerCase() ? { background: "rgba(0,255,178,0.05)" } : { background: "rgba(255,255,255,0.02)" }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-display font-semibold text-white text-sm">{p.name}</span>
                {user?.plan === p.name.toLowerCase() && (
                  <span className="text-xs font-mono text-aurora-400">Current</span>
                )}
              </div>
              <p className="font-display font-bold text-lg" style={{ color: p.color }}>{p.price}</p>
              <p className="text-xs text-ink-500 mt-1">{p.gens} generations/mo</p>
            </div>
          ))}
        </div>
        {user?.plan === "free" && (
          <div className="p-4 rounded-xl" style={{ background: "rgba(0,255,178,0.06)", border: "1px solid rgba(0,255,178,0.15)" }}>
            <p className="text-sm text-aurora-400 font-medium">🚀 Upgrade to Pro for 100 generations/month + priority AI access</p>
            <button className="btn-primary mt-3 text-sm py-2">
              <Zap size={14} /> Upgrade to Pro — ₹499/mo
            </button>
          </div>
        )}
      </motion.div>

      {/* Preferences */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card space-y-5">
        <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
          <Globe size={18} className="text-purple-400" /> Preferences
        </h2>
        <div>
          <label className="block text-sm font-medium text-ink-300 mb-3">Theme</label>
          <div className="flex gap-3">
            {[
              { key: "dark", icon: Moon, label: "Dark" },
              { key: "light", icon: Sun, label: "Light" },
            ].map((t) => (
              <button key={t.key} onClick={() => savePreferences(t.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  theme === t.key
                    ? "border-aurora-400/30 text-aurora-400 bg-aurora-400/10"
                    : "border-white/10 text-ink-400 hover:text-white"
                }`}>
                <t.icon size={15} /> {t.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Danger zone */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="card space-y-4"
        style={{ borderColor: "rgba(239,68,68,0.15)" }}>
        <h2 className="font-display font-semibold text-lg text-red-400 flex items-center gap-2">
          <Shield size={18} /> Danger Zone
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white">Sign out of ScribeAI</p>
            <p className="text-xs text-ink-500 mt-0.5">You will need to sign in again to access your documents.</p>
          </div>
          <button onClick={logout} className="btn-danger text-sm">Sign Out</button>
        </div>
      </motion.div>
    </div>
  );
}
