import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles, FileText, BookOpen, Mail, User, ArrowRight,
  CheckCircle2, Zap, Shield, Globe, Star, Github
} from "lucide-react";

const features = [
  { icon: FileText, label: "Resume Builder", desc: "ATS-optimized resumes tailored to your target role with quantifiable achievements", color: "#a78bfa" },
  { icon: BookOpen, label: "Blog Generator", desc: "SEO-rich blog posts that engage and convert readers in any niche", color: "#67e8f9" },
  { icon: Mail, label: "Cover Letters", desc: "Personalized letters that make hiring managers stop scrolling", color: "#fdba74" },
  { icon: User, label: "Professional Bios", desc: "Compelling bios for LinkedIn, websites, and press kits", color: "#f9a8d4" },
];

const perks = [
  { icon: Zap, label: "Instant Generation", desc: "Polished content in under 10 seconds" },
  { icon: Shield, label: "ATS-Optimized", desc: "Beat applicant tracking systems with smart keywords" },
  { icon: Globe, label: "Multi-language", desc: "Create content in multiple languages" },
];

const plans = [
  { name: "Free", price: "₹0", desc: "Get started", gens: 10, features: ["10 generations/month", "All document types", "PDF export", "Edit & save history"] },
  { name: "Pro", price: "₹499", desc: "/month", gens: 100, features: ["100 generations/month", "Priority AI model", "All templates", "AI improvement tool", "Priority support"], highlight: true },
  { name: "Enterprise", price: "₹1499", desc: "/month", gens: "∞", features: ["Unlimited generations", "Custom AI prompts", "Team collaboration", "API access", "Dedicated support"] },
];

const faqs = [
  { q: "What AI model powers ScribeAI?", a: "Google Gemini 1.5 Flash with OpenAI GPT-3.5 as fallback — fast, high-quality outputs every time." },
  { q: "Can I edit the generated content?", a: "Yes! Every document opens in a rich text editor — tweak, format, and personalize to your liking." },
  { q: "How do I export my documents?", a: "Export as PDF or HTML with one click. PDF export preserves formatting perfectly." },
  { q: "Is my data safe?", a: "Absolutely. All data is encrypted in transit and at rest. We never share your content with third parties." },
];

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } };

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink-950 overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 px-6 py-4 flex items-center justify-between"
        style={{ background: "rgba(10,9,15,0.8)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)" }}>
            <span className="text-ink-950 font-display font-bold">S</span>
          </div>
          <span className="font-display font-bold text-white text-lg">ScribeAI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm px-4 py-2">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm px-4 py-2">Start Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20 mesh-bg">
        {/* Floating orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl animate-pulse-slow"
          style={{ background: "radial-gradient(circle, #7C3AED, transparent)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl animate-float"
          style={{ background: "radial-gradient(circle, #00FFB2, transparent)", animationDelay: "2s" }} />

        <div className="relative max-w-5xl mx-auto text-center space-y-8">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
            style={{ background: "rgba(0,255,178,0.08)", border: "1px solid rgba(0,255,178,0.2)", color: "#00FFB2" }}>
            <Sparkles size={14} />
            <span>Powered by Gemini AI + GPT-3.5</span>
          </motion.div>

          <motion.h1 initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display font-bold text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-tight tracking-tight">
            Write Smarter.
            <br />
            <span className="gradient-text">Land Further.</span>
          </motion.h1>

          <motion.p initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-ink-300 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            Generate professional resumes, blogs, cover letters, and bios in seconds.
            Edit, save, and export — all powered by state-of-the-art AI.
          </motion.p>

          <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-base px-8 py-4 w-full sm:w-auto justify-center">
              <Sparkles size={18} />
              Start Writing for Free
              <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-secondary text-base px-8 py-4 w-full sm:w-auto justify-center">
              View Demo
            </Link>
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.6, delay: 0.4 }}
            className="flex items-center justify-center gap-6 text-sm text-ink-400">
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-aurora-400" />No credit card required</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-aurora-400" />10 free generations</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-aurora-400" />Cancel anytime</span>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16 space-y-4">
            <h2 className="font-display font-bold text-4xl md:text-5xl">Everything you need to write</h2>
            <p className="text-ink-400 text-lg max-w-xl mx-auto">Four powerful tools, one seamless platform</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.label} initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} transition={{ delay: i * 0.1 }}
                className="card glass-hover group cursor-default">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ background: `${f.color}15`, border: `1px solid ${f.color}30` }}>
                  <f.icon size={22} style={{ color: f.color }} />
                </div>
                <h3 className="font-display font-semibold text-white mb-2">{f.label}</h3>
                <p className="text-ink-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why ScribeAI */}
      <section className="py-24 px-6" style={{ background: "rgba(255,255,255,0.01)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-display font-bold text-4xl md:text-5xl">Why professionals choose ScribeAI</h2>
                <p className="text-ink-400 text-lg">Not just another AI writer — a complete content workflow from idea to export.</p>
              </div>
              <div className="space-y-6">
                {perks.map((p, i) => (
                  <div key={p.label} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(0,255,178,0.1)", border: "1px solid rgba(0,255,178,0.2)" }}>
                      <p.icon size={18} className="text-aurora-400" />
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-white">{p.label}</h4>
                      <p className="text-ink-400 text-sm mt-1">{p.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            {/* Mock UI preview */}
            <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.7 }} className="relative">
              <div className="card" style={{ background: "rgba(40,39,61,0.6)" }}>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  <span className="ml-2 text-xs text-ink-500 font-mono">scribeai.app/generate</span>
                </div>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg" style={{ background: "rgba(0,255,178,0.06)", border: "1px solid rgba(0,255,178,0.15)" }}>
                    <p className="text-xs text-aurora-400 font-mono mb-1">✦ AI Generated Resume</p>
                    <div className="space-y-1.5">
                      {["Senior Software Engineer", "React · Node.js · AWS", "5+ years experience"].map((t) => (
                        <div key={t} className="h-2.5 rounded-full shimmer" style={{ width: t.length * 7 + "px", maxWidth: "100%" }} />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {["Work Experience", "Education", "Skills", "Achievements"].map((s) => (
                      <div key={s} className="p-2 rounded-lg" style={{ background: "rgba(255,255,255,0.04)" }}>
                        <div className="h-2 rounded shimmer mb-1.5" style={{ width: "60%" }} />
                        <div className="h-1.5 rounded shimmer" style={{ width: "80%" }} />
                        <div className="h-1.5 rounded shimmer mt-1" style={{ width: "50%" }} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <div className="flex-1 h-8 rounded-lg" style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)", opacity: 0.8 }} />
                  <div className="w-20 h-8 rounded-lg" style={{ background: "rgba(255,255,255,0.06)" }} />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16 space-y-4">
            <h2 className="font-display font-bold text-4xl md:text-5xl">Simple, transparent pricing</h2>
            <p className="text-ink-400 text-lg">No hidden fees. Start free, upgrade when you're ready.</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {plans.map((p, i) => (
              <motion.div key={p.name} initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} transition={{ delay: i * 0.1 }}
                className={`card relative ${p.highlight ? "glow-neon" : ""}`}
                style={p.highlight ? { borderColor: "rgba(0,255,178,0.3)" } : {}}>
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-mono"
                    style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)", color: "#0a090f" }}>
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-display font-bold text-xl text-white mb-1">{p.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display font-bold text-3xl gradient-text">{p.price}</span>
                    <span className="text-ink-400 text-sm">{p.desc}</span>
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-ink-300">
                      <CheckCircle2 size={14} className="text-aurora-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register" className={`block text-center py-3 px-4 rounded-xl font-semibold transition-all ${p.highlight ? "btn-primary w-full justify-center" : "btn-secondary w-full justify-center"}`}>
                  {p.name === "Free" ? "Start Free" : "Get Started"}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6" style={{ background: "rgba(255,255,255,0.01)" }}>
        <div className="max-w-3xl mx-auto">
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="font-display font-bold text-4xl text-center mb-12">Frequently asked questions</motion.h2>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <motion.div key={f.q} initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} transition={{ delay: i * 0.1 }}
                className="card glass-hover">
                <h4 className="font-display font-semibold text-white mb-2">{f.q}</h4>
                <p className="text-ink-400 text-sm leading-relaxed">{f.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="space-y-4">
            <h2 className="font-display font-bold text-4xl md:text-5xl">Ready to write better, faster?</h2>
            <p className="text-ink-400 text-lg">Join thousands of professionals already using ScribeAI.</p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: 0.2 }}>
            <Link to="/register" className="btn-primary text-base px-10 py-4">
              <Sparkles size={18} /> Create Your Free Account <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)" }}>
              <span className="text-ink-950 font-bold text-xs">S</span>
            </div>
            <span className="font-display font-semibold text-white">ScribeAI</span>
          </div>
          <p className="text-ink-500 text-sm">© 2025 ScribeAI. All rights reserved.</p>
          <div className="flex items-center gap-4 text-sm text-ink-500">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
