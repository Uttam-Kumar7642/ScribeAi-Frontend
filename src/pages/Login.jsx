import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Sparkles, ArrowRight, Mail, Lock, Shield, RotateCcw } from "lucide-react";
import toast from "react-hot-toast";
import useAuthStore from "../store/authStore";
import api from "../utils/api";

const EMAIL_DOMAINS = [
  "gmail.com","yahoo.com","outlook.com","hotmail.com","icloud.com",
  "protonmail.com","rediffmail.com","ymail.com","live.com","me.com",
];

function EmailInput({ value, onChange }) {
  const [suggestions, setSuggestions] = useState([]);
  const [show, setShow] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setShow(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);
    if (val.includes("@")) {
      const [local, partial = ""] = val.split("@");
      const filtered = EMAIL_DOMAINS.filter((d) => d.startsWith(partial.toLowerCase())).map((d) => `${local}@${d}`);
      setSuggestions(filtered); setShow(filtered.length > 0);
    } else if (val.length > 0) {
      setSuggestions(EMAIL_DOMAINS.map((d) => `${val}@${d}`)); setShow(true);
    } else { setShow(false); }
  };

  return (
    <div ref={ref} className="relative">
      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500 z-10" />
      <input type="email" value={value} onChange={handleChange}
        onFocus={() => value && setShow(suggestions.length > 0)}
        className="input-field pl-10" placeholder="you@gmail.com" autoComplete="email" />
      <AnimatePresence>
        {show && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl overflow-hidden"
            style={{ background: "#1e1d2e", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 8px 32px rgba(0,0,0,0.4)" }}>
            {suggestions.slice(0, 6).map((s) => (
              <button key={s} type="button"
                onMouseDown={(e) => { e.preventDefault(); onChange(s); setShow(false); }}
                className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2"
                style={{ color: "#c1c1d6" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(0,255,178,0.08)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                <Mail size={13} className="text-aurora-400 flex-shrink-0" />{s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function OTPInput({ length = 6, value, onChange }) {
  const inputs = useRef([]);
  const handleKey = (i, e) => { if (e.key === "Backspace" && !e.target.value && i > 0) inputs.current[i - 1]?.focus(); };
  const handleChange = (i, e) => {
    const digit = e.target.value.replace(/\D/g, "").slice(-1);
    const arr = value.split(""); arr[i] = digit;
    onChange(arr.join("").padEnd(length, "").slice(0, length));
    if (digit && i < length - 1) inputs.current[i + 1]?.focus();
  };
  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    onChange(pasted.padEnd(length, ""));
    inputs.current[Math.min(pasted.length, length - 1)]?.focus();
    e.preventDefault();
  };
  return (
    <div className="flex gap-3 justify-center">
      {Array.from({ length }).map((_, i) => (
        <input key={i} ref={(el) => (inputs.current[i] = el)}
          type="text" inputMode="numeric" maxLength={1}
          value={value[i] || ""}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          className="w-12 h-14 text-center text-xl font-bold rounded-xl outline-none transition-all"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: value[i] ? "2px solid #00FFB2" : "1px solid rgba(255,255,255,0.1)",
            color: "#f0f0f5", caretColor: "#00FFB2",
          }} />
      ))}
    </div>
  );
}

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [step, setStep] = useState("login"); // login | otp
  const [otpEmail, setOtpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(0);
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();
  const timerRef = useRef(null);

  const startCountdown = () => {
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown((c) => { if (c <= 1) { clearInterval(timerRef.current); return 0; } return c - 1; });
    }, 1000);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error("Please fill in all fields");
    const result = await login(form.email, form.password);
    if (result.success) {
      toast.success("Welcome back!");
      navigate("/dashboard");
    } else if (result.requiresVerification) {
      setOtpEmail(form.email);
      setStep("otp");
      startCountdown();
      toast.error(result.error);
    } else {
      toast.error(result.error);
    }
  };

  const handleVerify = async () => {
    if (otp.length !== 6) return toast.error("Enter the 6-digit OTP");
    try {
      const res = await api.post("/auth/verify-otp", { email: otpEmail, otp, type: "verify" });
      localStorage.setItem("token", res.data.token);
      window.location.href = "/dashboard";
    } catch (err) {
      toast.error(err.response?.data?.error || "Invalid OTP");
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      await api.post("/auth/resend-otp", { email: otpEmail, type: "verify" });
      toast.success("New OTP sent!"); setOtp(""); startCountdown();
    } catch { toast.error("Failed to resend"); }
  };

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center px-4">
      <div className="absolute top-1/3 left-1/3 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle, #7C3AED, transparent)" }} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #00FFB2, #0d9488)" }}>
              <span className="text-ink-950 font-display font-bold text-lg">S</span>
            </div>
            <span className="font-display font-bold text-white text-xl">ScribeAI</span>
          </Link>
          <h1 className="font-display font-bold text-3xl text-white mb-2">
            {step === "login" ? "Welcome back" : "Verify your email"}
          </h1>
          <p className="text-ink-400">
            {step === "login" ? "Sign in to continue creating" : `Enter the OTP sent to ${otpEmail}`}
          </p>
        </div>

        <div className="card">
          <AnimatePresence mode="wait">

            {step === "login" && (
              <motion.form key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-ink-300 mb-2">Email</label>
                  <EmailInput value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-ink-300">Password</label>
                    <Link to="/forgot-password" className="text-xs text-aurora-400 hover:text-aurora-300 transition-colors">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
                    <input type={show ? "text" : "password"} value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="input-field pl-10 pr-10" placeholder="Your password" />
                    <button type="button" onClick={() => setShow(!show)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-white transition-colors">
                      {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5">
                  {loading
                    ? <><div className="w-4 h-4 rounded-full border-2 border-ink-950/30 border-t-ink-950 animate-spin" />Signing in...</>
                    : <><Sparkles size={16} />Sign In<ArrowRight size={16} /></>}
                </button>
              </motion.form>
            )}

            {step === "otp" && (
              <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <div className="text-center">
                  <Shield size={28} className="mx-auto text-aurora-400 mb-2" />
                  <p className="text-ink-400 text-sm">Check your inbox and spam folder</p>
                </div>
                <OTPInput length={6} value={otp} onChange={setOtp} />
                <button onClick={handleVerify} disabled={otp.length !== 6} className="btn-primary w-full justify-center py-3.5">
                  <Shield size={16} />Verify & Sign In<ArrowRight size={16} />
                </button>
                <div className="text-center">
                  <button onClick={handleResend} disabled={countdown > 0}
                    className="flex items-center gap-2 mx-auto text-sm"
                    style={{ color: countdown > 0 ? "#656599" : "#00FFB2" }}>
                    <RotateCcw size={13} />
                    {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          <div className="mt-6 pt-6 border-t border-white/5 text-center">
            <p className="text-ink-400 text-sm">
              Don't have an account?{" "}
              <Link to="/register" className="text-aurora-400 hover:text-aurora-300 font-medium transition-colors">Create one free</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
