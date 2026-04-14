import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Save, Download, Copy, Sparkles, ArrowLeft, Loader2,
  CheckCircle, Wand2, Eye, Edit3, Trash2
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";
import { exportToPDF, copyToClipboard } from "../utils/export";

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [improving, setImproving] = useState(false);
  const [improvePrompt, setImprovePrompt] = useState("");
  const [showImprove, setShowImprove] = useState(false);
  const [preview, setPreview] = useState(true);
  const [saved, setSaved] = useState(true);
  const saveTimerRef = useRef(null);
  const iframeRef = useRef(null);

  useEffect(() => { fetchDoc(); }, [id]);

  // Update iframe whenever content changes
  useEffect(() => {
    if (iframeRef.current && preview) {
      updateIframe(content);
    }
  }, [content, preview]);

  const updateIframe = (html) => {
    if (!iframeRef.current) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: Arial, sans-serif;
    font-size: 14px;
    line-height: 1.7;
    color: #222;
    background: #fff;
    padding: 48px 56px;
    max-width: 900px;
    margin: 0 auto;
  }
  h1 { font-size: 26px; font-weight: 700; color: #111; margin-bottom: 4px; }
  h2 { font-size: 16px; font-weight: 700; color: #333; margin: 20px 0 8px;
       border-bottom: 2px solid #00b894; padding-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
  h3 { font-size: 14px; font-weight: 700; color: #222; margin-bottom: 2px; }
  p { margin-bottom: 8px; color: #444; }
  ul { padding-left: 18px; margin-bottom: 10px; }
  li { margin-bottom: 4px; color: #444; }
  a { color: #0984e3; text-decoration: none; }
  span { display: inline; }
  br { display: block; margin: 4px 0; content: ""; }
  .section { margin-bottom: 20px; }
  strong, b { color: #222; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 4px 8px; }
</style>
</head>
<body>${html}</body>
</html>`);
    doc.close();
  };

  const fetchDoc = async () => {
    try {
      const res = await api.get(`/documents/${id}`);
      const d = res.data.document;
      setDoc(d);
      setContent(d.content || "");
      setTitle(d.title || "Untitled");
    } catch {
      toast.error("Document not found");
      navigate("/history");
    } finally {
      setLoading(false);
    }
  };

  const scheduleSave = useCallback((newContent, newTitle) => {
    setSaved(false);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => saveDoc(newContent, newTitle, true), 2000);
  }, []);

  const saveDoc = async (c = content, t = title, silent = false) => {
    if (!silent) setSaving(true);
    try {
      await api.put(`/documents/${id}`, { content: c, rawContent: c, title: t });
      setSaved(true);
      if (!silent) toast.success("Saved!");
    } catch {
      if (!silent) toast.error("Save failed");
    } finally {
      if (!silent) setSaving(false);
    }
  };

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    scheduleSave(content, e.target.value);
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      await exportToPDF(content, title);
      toast.success("PDF exported!");
    } catch {
      toast.error("PDF export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(content);
    toast.success("Copied to clipboard!");
  };

  const handleImprove = async () => {
    if (!improvePrompt.trim()) return toast.error("Enter an improvement instruction");
    setImproving(true);
    try {
      const res = await api.post("/ai/improve", {
        content, instruction: improvePrompt, type: doc?.type,
      });
      setContent(res.data.content);
      scheduleSave(res.data.content, title);
      setImprovePrompt("");
      setShowImprove(false);
      toast.success("Document improved!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Improvement failed");
    } finally {
      setImproving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this document?")) return;
    try {
      await api.delete(`/documents/${id}`);
      toast.success("Deleted");
      navigate("/history");
    } catch {
      toast.error("Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <Loader2 size={32} className="animate-spin text-aurora-400 mx-auto" />
          <p className="text-ink-400">Loading document…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-fade-in" style={{ minHeight: "100vh" }}>
      {/* Toolbar */}
      <div className="sticky top-0 z-20 px-4 md:px-6 py-3 flex flex-wrap items-center gap-3"
        style={{ background: "rgba(10,9,15,0.97)", borderBottom: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(20px)" }}>

        <button onClick={() => navigate("/history")}
          className="p-2 rounded-lg text-ink-400 hover:text-white hover:bg-white/5 transition-all flex-shrink-0">
          <ArrowLeft size={18} />
        </button>

        <input value={title} onChange={handleTitleChange}
          className="flex-1 min-w-0 bg-transparent border-none outline-none font-display font-semibold text-white text-base md:text-lg truncate"
          placeholder="Document title…" />

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="hidden sm:flex items-center gap-1.5 text-xs font-mono">
            {saved
              ? <><CheckCircle size={12} className="text-aurora-400" /><span className="text-aurora-400">Saved</span></>
              : <><Loader2 size={12} className="animate-spin text-ink-500" /><span className="text-ink-500">Saving…</span></>}
          </span>

          <div className="w-px h-4 bg-white/10 hidden sm:block" />

          <button onClick={() => setPreview(!preview)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${preview ? "text-aurora-400 bg-aurora-400/10" : "text-ink-400 hover:text-white hover:bg-white/5"}`}>
            {preview ? <><Edit3 size={13} /> Edit HTML</> : <><Eye size={13} /> Preview</>}
          </button>

          <button onClick={() => setShowImprove(!showImprove)}
            className={`p-2 rounded-lg transition-all ${showImprove ? "text-purple-400 bg-purple-400/10" : "text-ink-400 hover:text-white hover:bg-white/5"}`}
            title="AI Improve">
            <Wand2 size={16} />
          </button>

          <button onClick={handleCopy}
            className="p-2 rounded-lg text-ink-400 hover:text-white hover:bg-white/5 transition-all" title="Copy">
            <Copy size={16} />
          </button>

          <button onClick={handleExportPDF} disabled={exporting}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-ink-300 hover:text-white hover:bg-white/5 transition-all">
            {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            PDF
          </button>

          <button onClick={() => saveDoc()} disabled={saving} className="btn-primary px-4 py-2 text-sm">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Save
          </button>

          <button onClick={handleDelete}
            className="p-2 rounded-lg text-ink-600 hover:text-red-400 hover:bg-red-400/10 transition-all" title="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* AI Improve Bar */}
      {showImprove && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
          className="px-4 md:px-6 py-4 flex gap-3 items-center"
          style={{ background: "rgba(124,58,237,0.06)", borderBottom: "1px solid rgba(124,58,237,0.15)" }}>
          <Sparkles size={16} className="text-purple-400 flex-shrink-0" />
          <input value={improvePrompt} onChange={(e) => setImprovePrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleImprove()}
            className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-ink-500"
            placeholder='e.g. "Make it more concise" / "Add more metrics" / "Change tone to casual"' />
          <button onClick={handleImprove} disabled={improving} className="btn-primary px-4 py-2 text-sm flex-shrink-0">
            {improving ? <><Loader2 size={14} className="animate-spin" /> Improving…</> : <><Wand2 size={14} /> Improve</>}
          </button>
        </motion.div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto h-full">
          {preview ? (
            /* Rendered HTML preview in iframe */
            <div className="rounded-2xl overflow-hidden shadow-2xl" style={{ border: "1px solid rgba(255,255,255,0.08)", minHeight: "600px" }}>
              <div className="flex items-center gap-2 px-4 py-2.5" style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                <span className="ml-2 text-xs text-ink-500 font-mono">{title}</span>
              </div>
              <iframe
                ref={iframeRef}
                title="Document Preview"
                style={{ width: "100%", minHeight: "600px", border: "none", background: "#fff", display: "block" }}
                onLoad={() => updateIframe(content)}
              />
            </div>
          ) : (
            /* Raw HTML editor */
            <div className="space-y-2">
              <p className="text-xs text-ink-500 font-mono">Editing raw HTML — switch to Preview to see rendered output</p>
              <textarea
                value={content}
                onChange={(e) => { setContent(e.target.value); scheduleSave(e.target.value, title); }}
                className="w-full resize-none outline-none text-xs leading-relaxed font-mono"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "1rem",
                  padding: "1.5rem",
                  color: "#a3e635",
                  minHeight: "600px",
                }}
                placeholder="HTML content will appear here…"
              />
            </div>
          )}

          <div className="flex items-center justify-between mt-3 text-xs text-ink-600 font-mono">
            <span>{content.replace(/<[^>]*>/g, "").trim().split(/\s+/).filter(Boolean).length} words</span>
            <span>{preview ? "Preview mode" : "Edit HTML mode"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
