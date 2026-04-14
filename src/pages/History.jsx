import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, BookOpen, Mail, User, Search, Filter, Star,
  Trash2, ArrowRight, Clock, Loader2, Sparkles, StarOff
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";

const typeMap = {
  resume: { icon: FileText, color: "#a78bfa", bg: "rgba(167,139,250,0.1)", label: "Resume" },
  blog: { icon: BookOpen, color: "#67e8f9", bg: "rgba(103,232,249,0.1)", label: "Blog Post" },
  cover_letter: { icon: Mail, color: "#fdba74", bg: "rgba(253,186,116,0.1)", label: "Cover Letter" },
  bio: { icon: User, color: "#f9a8d4", bg: "rgba(249,168,212,0.1)", label: "Bio" },
};

const tabs = [
  { key: "all", label: "All" },
  { key: "resume", label: "Resumes" },
  { key: "blog", label: "Blogs" },
  { key: "cover_letter", label: "Cover Letters" },
  { key: "bio", label: "Bios" },
];

export default function History() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 12,
        ...(activeTab !== "all" && { type: activeTab }),
        ...(search && { search }),
        ...(favoriteOnly && { favorite: "true" }),
      });
      const res = await api.get(`/documents?${params}`);
      setDocs(res.data.documents);
      setTotalPages(res.data.pages);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [page, activeTab, search, favoriteOnly]);

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [activeTab, search, favoriteOnly]);

  const toggleFavorite = async (doc, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.put(`/documents/${doc._id}`, { isFavorite: !doc.isFavorite });
      setDocs((prev) => prev.map((d) => d._id === doc._id ? { ...d, isFavorite: !d.isFavorite } : d));
    } catch {
      toast.error("Failed to update");
    }
  };

  const deleteDoc = async (docId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this document?")) return;
    setDeleting(docId);
    try {
      await api.delete(`/documents/${docId}`);
      setDocs((prev) => prev.filter((d) => d._id !== docId));
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">My Documents</h1>
          <p className="text-ink-400 mt-1">All your AI-generated content in one place</p>
        </div>
        <Link to="/generate" className="btn-primary self-start sm:self-auto">
          <Sparkles size={16} /> New Document
        </Link>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10" placeholder="Search documents…" />
        </div>
        <button onClick={() => setFavoriteOnly(!favoriteOnly)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all border ${
            favoriteOnly
              ? "border-amber-400/40 text-amber-400 bg-amber-400/10"
              : "border-white/10 text-ink-400 hover:border-white/20 hover:text-white"
          }`}>
          <Star size={15} fill={favoriteOnly ? "currentColor" : "none"} />
          Favorites
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${
              activeTab === t.key
                ? "border-aurora-400/30 text-aurora-400 bg-aurora-400/10"
                : "border-white/5 text-ink-400 hover:text-white hover:border-white/15"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-40 shimmer" />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="card text-center py-20 space-y-4">
          <FileText size={36} className="mx-auto text-ink-700" />
          <h3 className="font-display font-semibold text-ink-400">No documents found</h3>
          <p className="text-ink-600 text-sm">
            {search ? "Try a different search term" : "Create your first AI document to see it here"}
          </p>
          <Link to="/generate" className="btn-primary inline-flex mx-auto">
            <Sparkles size={15} /> Generate Now
          </Link>
        </motion.div>
      ) : (
        <AnimatePresence>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {docs.map((doc, i) => {
              const info = typeMap[doc.type] || typeMap.resume;
              return (
                <motion.div key={doc._id}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}>
                  <Link to={`/editor/${doc._id}`}
                    className="card glass-hover group flex flex-col h-full relative min-h-[160px]">
                    {/* Type badge */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: info.bg }}>
                        <info.icon size={16} style={{ color: info.color }} />
                      </div>
                      <span className="text-xs font-mono uppercase tracking-wide" style={{ color: info.color }}>
                        {info.label}
                      </span>
                      <div className="ml-auto flex items-center gap-1">
                        <button onClick={(e) => toggleFavorite(doc, e)}
                          className="p-1.5 rounded-lg hover:bg-white/10 transition-all">
                          <Star size={13} className={doc.isFavorite ? "text-amber-400 fill-amber-400" : "text-ink-600"} />
                        </button>
                        <button onClick={(e) => deleteDoc(doc._id, e)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-ink-600 hover:text-red-400 transition-all">
                          {deleting === doc._id
                            ? <Loader2 size={13} className="animate-spin" />
                            : <Trash2 size={13} />}
                        </button>
                      </div>
                    </div>

                    <h3 className="font-display font-semibold text-white text-sm leading-snug line-clamp-2 flex-1">
                      {doc.title}
                    </h3>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                      <span className="text-xs text-ink-500 flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(doc.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </span>
                      <span className="text-xs text-ink-600 font-mono">
                        {doc.metadata?.wordCount || 0}w
                      </span>
                    </div>

                    <ArrowRight size={14}
                      className="absolute bottom-5 right-5 text-ink-700 transition-all group-hover:text-aurora-400 group-hover:translate-x-1" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
            className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">← Prev</button>
          <span className="text-ink-400 text-sm font-mono px-4">{page} / {totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  );
}
