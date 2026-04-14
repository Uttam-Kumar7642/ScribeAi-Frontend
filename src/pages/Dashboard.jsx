import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, FileText, BookOpen, Mail, User, ArrowRight, TrendingUp, Clock, Star } from "lucide-react";
import toast from "react-hot-toast";
import useAuthStore from "../store/authStore";
import api from "../utils/api";

const docTypes = [
  { type: "resume", icon: FileText, label: "Resume", desc: "ATS-optimized professional resume", color: "#a78bfa", bg: "rgba(167,139,250,0.1)" },
  { type: "blog", icon: BookOpen, label: "Blog Post", desc: "SEO-rich engaging content", color: "#67e8f9", bg: "rgba(103,232,249,0.1)" },
  { type: "cover_letter", icon: Mail, label: "Cover Letter", desc: "Personalized application letter", color: "#fdba74", bg: "rgba(253,186,116,0.1)" },
  { type: "bio", icon: User, label: "Professional Bio", desc: "Compelling personal biography", color: "#f9a8d4", bg: "rgba(249,168,212,0.1)" },
];

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/documents/stats")
      .then((r) => setStats(r.data))
      .catch(() => toast.error("Failed to load stats"))
      .finally(() => setLoading(false));
  }, []);

  const usagePct = user ? Math.round((user.generationsUsed / user.generationsLimit) * 100) : 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-10 animate-fade-in">
      {/* Welcome */}
      <div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-white">
          {greeting}, <span className="gradient-text">{user?.name?.split(" ")[0]}</span> 👋
        </h1>
        <p className="text-ink-400 mt-2">What would you like to create today?</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Documents", value: loading ? "—" : stats?.total || 0, icon: FileText, color: "#a78bfa" },
          { label: "Resumes Created", value: loading ? "—" : stats?.byType?.resume || 0, icon: FileText, color: "#67e8f9" },
          { label: "Blogs Written", value: loading ? "—" : stats?.byType?.blog || 0, icon: BookOpen, color: "#fdba74" },
          { label: "AI Generations Left", value: user ? user.generationsLimit - user.generationsUsed : "—", icon: Sparkles, color: "#00FFB2" },
        ].map((s, i) => (
          <motion.div key={s.label} initial="hidden" animate="visible" variants={fadeUp} transition={{ delay: i * 0.08 }}
            className="card glass-hover">
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs text-ink-500 font-mono uppercase tracking-wide">{s.label}</p>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${s.color}15` }}>
                <s.icon size={14} style={{ color: s.color }} />
              </div>
            </div>
            <p className="font-display font-bold text-2xl text-white">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Generation limit bar */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-display font-semibold text-white">Monthly AI Usage</h3>
            <p className="text-ink-400 text-sm mt-1">{user?.generationsUsed} of {user?.generationsLimit} generations used</p>
          </div>
          <span className="text-sm font-mono" style={{ color: usagePct > 80 ? "#f87171" : "#00FFB2" }}>{usagePct}%</span>
        </div>
        <div className="w-full h-2 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${usagePct}%`,
              background: usagePct > 80 ? "linear-gradient(90deg, #f59e0b, #ef4444)" : "linear-gradient(90deg, #00FFB2, #0d9488)"
            }} />
        </div>
        {usagePct >= 80 && (
          <p className="text-xs text-amber-400 mt-2">⚡ Running low! Consider upgrading to Pro for more generations.</p>
        )}
      </div>

      {/* Create New */}
      <div>
        <h2 className="font-display font-bold text-xl text-white mb-5">Create New Document</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {docTypes.map((d, i) => (
            <motion.div key={d.type} initial="hidden" animate="visible" variants={fadeUp} transition={{ delay: 0.2 + i * 0.1 }}>
              <Link to={`/generate?type=${d.type}`}
                className="card glass-hover group block h-full">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                  style={{ background: d.bg, border: `1px solid ${d.color}25` }}>
                  <d.icon size={22} style={{ color: d.color }} />
                </div>
                <h3 className="font-display font-semibold text-white mb-1">{d.label}</h3>
                <p className="text-ink-400 text-sm leading-relaxed">{d.desc}</p>
                <div className="flex items-center gap-1 mt-4 text-xs font-medium transition-colors group-hover:text-aurora-400" style={{ color: d.color }}>
                  Generate <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Documents */}
      {stats?.recentDocuments?.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-xl text-white">Recent Documents</h2>
            <Link to="/history" className="text-sm text-aurora-400 hover:text-aurora-300 flex items-center gap-1 transition-colors">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {stats.recentDocuments.map((doc, i) => {
              const typeInfo = docTypes.find((d) => d.type === doc.type) || docTypes[0];
              return (
                <motion.div key={doc._id} initial="hidden" animate="visible" variants={fadeUp} transition={{ delay: 0.4 + i * 0.08 }}>
                  <Link to={`/editor/${doc._id}`}
                    className="card glass-hover flex items-center gap-4 group py-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: typeInfo.bg }}>
                      <typeInfo.icon size={16} style={{ color: typeInfo.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{doc.title}</p>
                      <p className="text-xs text-ink-500 mt-0.5 capitalize">{doc.type.replace("_", " ")} · {new Date(doc.createdAt).toLocaleDateString()}</p>
                    </div>
                    <ArrowRight size={16} className="text-ink-600 transition-all group-hover:text-aurora-400 group-hover:translate-x-1 flex-shrink-0" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && stats?.total === 0 && (
        <motion.div initial="hidden" animate="visible" variants={fadeUp}
          className="card text-center py-16 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center" style={{ background: "rgba(0,255,178,0.08)" }}>
            <Sparkles size={28} className="text-aurora-400" />
          </div>
          <h3 className="font-display font-bold text-xl text-white">Start creating with AI</h3>
          <p className="text-ink-400 max-w-sm mx-auto">You have {user?.generationsLimit} free generations waiting. Pick a document type above to get started.</p>
          <Link to="/generate" className="btn-primary inline-flex mx-auto">
            <Sparkles size={16} /> Generate My First Document
          </Link>
        </motion.div>
      )}
    </div>
  );
}
