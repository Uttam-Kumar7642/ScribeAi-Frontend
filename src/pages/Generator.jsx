import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, FileText, BookOpen, Mail, User, ArrowRight, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";

const docTypes = [
  { type: "resume", icon: FileText, label: "Resume", color: "#a78bfa", bg: "rgba(167,139,250,0.1)" },
  { type: "blog", icon: BookOpen, label: "Blog Post", color: "#67e8f9", bg: "rgba(103,232,249,0.1)" },
  { type: "cover_letter", icon: Mail, label: "Cover Letter", color: "#fdba74", bg: "rgba(253,186,116,0.1)" },
  { type: "bio", icon: User, label: "Professional Bio", color: "#f9a8d4", bg: "rgba(249,168,212,0.1)" },
];

const fields = {
  resume: [
    { key: "name", label: "Full Name", placeholder: "e.g. Uttam Kumar", required: true },
    { key: "email", label: "Email Address", placeholder: "e.g. uttam@gmail.com", required: true },
    { key: "phone", label: "Phone Number", placeholder: "e.g. +91 98765 43210", required: true },
    { key: "linkedin", label: "LinkedIn URL", placeholder: "e.g. linkedin.com/in/uttamkumar" },
    { key: "location", label: "Location", placeholder: "e.g. Bangalore, India" },
    { key: "jobTitle", label: "Target Job Title", placeholder: "e.g. Senior Frontend Developer", required: true },
    { key: "experience", label: "Years of Experience", placeholder: "e.g. 3 years", required: true },
    { key: "skills", label: "Technical Skills", placeholder: "e.g. React, Node.js, MongoDB, TypeScript, AWS", required: true, textarea: true },
    { key: "workHistory", label: "Work History", placeholder: "Company name, role, duration and key responsibilities...", required: true, textarea: true },
    { key: "education", label: "Education", placeholder: "e.g. B.Tech Computer Science, VIT University, 2021", required: true },
    { key: "achievements", label: "Key Achievements", placeholder: "e.g. Reduced app load time by 60%, Led team of 5 developers...", textarea: true },
  ],
  blog: [
    { key: "topic", label: "Blog Topic", placeholder: "e.g. How AI is transforming software development in 2025", required: true },
    { key: "audience", label: "Target Audience", placeholder: "e.g. Junior developers, startup founders" },
    { key: "tone", label: "Writing Tone", placeholder: "e.g. Professional, casual, inspirational" },
    { key: "keyPoints", label: "Key Points to Cover", placeholder: "List the main ideas you want to include...", textarea: true },
    { key: "keywords", label: "SEO Keywords", placeholder: "e.g. AI tools, machine learning, productivity" },
    { key: "wordCount", label: "Target Word Count", placeholder: "e.g. 800-1000 words" },
  ],
  cover_letter: [
    { key: "name", label: "Your Full Name", placeholder: "e.g. Uttam Kumar", required: true },
    { key: "company", label: "Company Name", placeholder: "e.g. Google", required: true },
    { key: "position", label: "Job Position", placeholder: "e.g. Product Manager", required: true },
    { key: "skills", label: "Your Key Skills", placeholder: "e.g. Leadership, data analysis, communication" },
    { key: "experience", label: "Relevant Experience", placeholder: "Your most relevant past experience..." },
    { key: "whyCompany", label: "Why This Company?", placeholder: "What excites you about this company?", textarea: true },
  ],
  bio: [
    { key: "name", label: "Your Full Name", placeholder: "e.g. Uttam Kumar", required: true },
    { key: "role", label: "Your Role / Title", placeholder: "e.g. Full Stack Developer & Tech Lead", required: true },
    { key: "background", label: "Professional Background", placeholder: "Your career story and expertise...", textarea: true },
    { key: "achievements", label: "Key Achievements", placeholder: "Awards, notable projects, milestones..." },
    { key: "personal", label: "Personal Touch", placeholder: "Hobbies, passions, what drives you..." },
    { key: "tone", label: "Tone", placeholder: "e.g. Professional, friendly, inspirational" },
    { key: "length", label: "Length", placeholder: "e.g. Short (150 words), Medium (300 words)" },
  ],
};

const tips = {
  resume: "💡 Fill in your real email, phone and LinkedIn — these are required for ATS compliance. The more detail you provide, the better your resume.",
  blog: "💡 Include your target SEO keywords to get better search-optimized output.",
  cover_letter: "💡 Be specific about why you want to work at this company — it makes the letter feel genuine.",
  bio: "💡 A personal touch makes your bio memorable and relatable.",
};

export default function Generator() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState(searchParams.get("type") || "");
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = searchParams.get("type");
    if (t && docTypes.find((d) => d.type === t)) setSelectedType(t);
  }, [searchParams]);

  const handleGenerate = async () => {
    if (!selectedType) return toast.error("Please select a document type");
    const required = fields[selectedType]?.filter((f) => f.required) || [];
    for (const f of required) {
      if (!formData[f.key]?.trim()) return toast.error(`${f.label} is required`);
    }
    setLoading(true);
    try {
      const res = await api.post("/ai/generate", { type: selectedType, data: formData });
      toast.success("Document generated!");
      navigate(`/editor/${res.data.documentId}`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectedInfo = docTypes.find((d) => d.type === selectedType);

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl md:text-4xl text-white mb-2">
          AI <span className="gradient-text">Generator</span>
        </h1>
        <p className="text-ink-400">Choose a document type, fill in your details, and let AI do the rest.</p>
      </div>

      {/* Type Selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {docTypes.map((d) => (
          <button key={d.type} onClick={() => { setSelectedType(d.type); setFormData({}); }}
            className={`p-4 rounded-2xl text-left transition-all duration-200 border ${
              selectedType === d.type ? "border-aurora-400/40 glow-neon" : "border-white/5 hover:border-white/15"
            }`}
            style={{ background: selectedType === d.type ? d.bg : "rgba(255,255,255,0.03)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: d.bg }}>
              <d.icon size={18} style={{ color: d.color }} />
            </div>
            <span className="font-display font-semibold text-sm text-white">{d.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {selectedType && (
          <motion.div key={selectedType} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="space-y-5">

            <div className="px-4 py-3 rounded-xl text-sm text-amber-300"
              style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.15)" }}>
              {tips[selectedType]}
            </div>

            <div className="card space-y-5">
              <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: selectedInfo?.bg }}>
                  {selectedInfo && <selectedInfo.icon size={16} style={{ color: selectedInfo.color }} />}
                </div>
                {selectedInfo?.label} Details
              </h2>

              {/* Two-column layout for short fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {fields[selectedType].filter((f) => !f.textarea).map((f) => (
                  <div key={f.key} className={f.key === "name" || f.key === "topic" ? "md:col-span-2" : ""}>
                    <label className="block text-sm font-medium text-ink-300 mb-2">
                      {f.label}
                      {f.required && <span className="text-aurora-400 ml-1">*</span>}
                    </label>
                    <input type={f.key === "email" ? "email" : f.key === "phone" ? "tel" : "text"}
                      value={formData[f.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                      className="input-field" placeholder={f.placeholder} />
                  </div>
                ))}
              </div>

              {/* Full-width textarea fields */}
              {fields[selectedType].filter((f) => f.textarea).map((f) => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-ink-300 mb-2">
                    {f.label}
                    {f.required && <span className="text-aurora-400 ml-1">*</span>}
                  </label>
                  <textarea value={formData[f.key] || ""}
                    onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                    className="input-field resize-none" rows={4} placeholder={f.placeholder} />
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button onClick={handleGenerate} disabled={loading} className="btn-primary px-10 py-4 text-base">
                {loading
                  ? <><Loader2 size={18} className="animate-spin" />Generating with AI...</>
                  : <><Sparkles size={18} />Generate {selectedInfo?.label}<ArrowRight size={16} /></>}
              </button>
            </div>

            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="card text-center py-10 space-y-4">
                <div className="relative w-16 h-16 mx-auto">
                  <div className="absolute inset-0 rounded-full border-2 border-aurora-400/20 border-t-aurora-400 animate-spin" />
                  <div className="absolute inset-2 rounded-full border-2 border-purple-400/20 border-b-purple-400 animate-spin"
                    style={{ animationDirection: "reverse", animationDuration: "0.8s" }} />
                  <Sparkles size={20} className="absolute inset-0 m-auto text-aurora-400" />
                </div>
                <p className="font-display font-semibold text-white">AI is crafting your document…</p>
                <p className="text-ink-400 text-sm">This usually takes 5–15 seconds</p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!selectedType && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="card text-center py-20 space-y-3">
          <Sparkles size={32} className="mx-auto text-ink-600" />
          <p className="font-display font-semibold text-ink-400">Select a document type above to get started</p>
        </motion.div>
      )}
    </div>
  );
}
