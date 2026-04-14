import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Shield, Lock, Eye, EyeOff, ArrowRight, RotateCcw, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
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
        className="input-field pl-10" placeholder="you@gmail.com" />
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
    const next = arr.join("").padEnd(length, "");
    onChange(next.slice(0, length));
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

export default function ForgotPassword() {
  const [step, setStep] = useState("email"); // email | otp | password | done
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [showC, setShowC] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const startCountdown = () => {
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown((c) => { if (c <= 1) { clearInterval(timerRef.current); return 0; } return c - 1; });
    }, 1000);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) return toast.error("Enter your email");
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setStep("otp"); startCountdown();
      toast.success("OTP sent to your email!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to send OTP");
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) return toast.error("Enter the 6-digit OTP");
    setLoading(true);
    try {
      const res = await api.post("/auth/verify-otp", { email, otp, type: "reset" });
      setResetToken(res.data.resetToken);
      setStep("password");
    } catch (err) {
      toast.error(err.response?.data?.error || "Invalid OTP");
    } finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    if (password !== confirm) return toast.error("Passwords don't match");
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { resetToken, newPassword: password });
      setStep("done");
      toast.success("Password reset successfully!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Reset failed");
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    try {
      await api.post("/auth/resend-otp", { email, type: "reset" });
      toast.success("New OTP sent!"); setOtp(""); startCountdown();
    } catch { toast.error("Failed to resend"); }
  };

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center px-4">
      <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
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
            {step === "done" ? "Password Reset!" : "Reset Password"}
          </h1>
          <p className="text-ink-400 text-sm">
            {step === "email" && "Enter your email to receive a reset OTP"}
            {step === "otp" && `Enter the OTP sent to ${email}`}
            {step === "password" && "Create your new password"}
            {step === "done" && "You can now sign in with your new password"}
          </p>
        </div>

        <div className="card">
          <AnimatePresence mode="wait">

            {step === "email" && (
              <motion.form key="email" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onSubmit={handleSendOTP} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-ink-300 mb-2">Email Address</label>
                  <EmailInput value={email} onChange={setEmail} />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5">
                  {loading
                    ? <><div className="w-4 h-4 rounded-full border-2 border-ink-950/30 border-t-ink-950 animate-spin" />Sending OTP...</>
                    : <><Mail size={16} />Send Reset OTP<ArrowRight size={16} /></>}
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
                <button onClick={handleVerifyOTP} disabled={loading || otp.length !== 6}
                  className="btn-primary w-full justify-center py-3.5">
                  {loading
                    ? <><div className="w-4 h-4 rounded-full border-2 border-ink-950/30 border-t-ink-950 animate-spin" />Verifying...</>
                    : <><Shield size={16} />Verify OTP<ArrowRight size={16} /></>}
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

            {step === "password" && (
              <motion.form key="password" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                onSubmit={handleReset} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-ink-300 mb-2">New Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
                    <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                      className="input-field pl-10 pr-10" placeholder="Min. 6 characters" />
                    <button type="button" onClick={() => setShow(!show)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-white">
                      {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-300 mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
                    <input type={showC ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)}
                      className="input-field pl-10 pr-10" placeholder="Repeat password" />
                    <button type="button" onClick={() => setShowC(!showC)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-white">
                      {showC ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                {password && confirm && (
                  <div className="flex items-center gap-2 text-xs" style={{ color: password === confirm ? "#00FFB2" : "#f87171" }}>
                    <CheckCircle size={12} /> {password === confirm ? "Passwords match" : "Passwords don't match"}
                  </div>
                )}
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5">
                  {loading
                    ? <><div className="w-4 h-4 rounded-full border-2 border-ink-950/30 border-t-ink-950 animate-spin" />Resetting...</>
                    : <><Lock size={16} />Reset Password<ArrowRight size={16} /></>}
                </button>
              </motion.form>
            )}

            {step === "done" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-6 py-4">
                <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
                  style={{ background: "rgba(0,255,178,0.1)", border: "1px solid rgba(0,255,178,0.2)" }}>
                  <CheckCircle size={32} className="text-aurora-400" />
                </div>
                <div>
                  <p className="text-white font-display font-semibold text-lg">All done!</p>
                  <p className="text-ink-400 text-sm mt-1">Your password has been updated successfully.</p>
                </div>
                <Link to="/login" className="btn-primary w-full justify-center py-3.5 block text-center">
                  Sign In Now <ArrowRight size={16} />
                </Link>
              </motion.div>
            )}

          </AnimatePresence>

          {(step === "email" || step === "otp") && (
            <div className="mt-6 pt-6 border-t border-white/5 text-center">
              <Link to="/login" className="text-ink-400 text-sm hover:text-white transition-colors">
                ← Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
