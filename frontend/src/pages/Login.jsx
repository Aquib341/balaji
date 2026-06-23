import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useAuth } from "../lib/auth";
import { BRAND } from "../lib/data";

function formatErr(detail) {
  if (!detail) return "Login failed";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((e) => e.msg || JSON.stringify(e)).join(" ");
  return String(detail);
}

export default function Login() {
  const { admin, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
      toast.success("Welcome back, Admin");
      nav("/admin");
    } catch (err) {
      toast.error(formatErr(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#0A0908] grain pt-20 px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-full bg-gradient-to-br from-[#DC2626] to-[#7F1D1D] grid place-items-center border border-[#F59E0B]/40 mb-5">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div className="text-[10px] uppercase tracking-[0.4em] text-[#F59E0B] mb-3">Admin Login</div>
          <h1 className="font-serif text-3xl md:text-4xl text-[#FDFBF7]">{BRAND.shortName}</h1>
          <p className="mt-2 text-sm text-[#A19991]">Authorized personnel only.</p>
        </div>

        <form onSubmit={submit} data-testid="login-form" className="bg-[#161311] border border-[#322A25] p-8">
          <div className="mb-5">
            <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Email</Label>
            <Input data-testid="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
          </div>
          <div className="mb-7">
            <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Password</Label>
            <Input data-testid="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
          </div>
          <button type="submit" disabled={busy} data-testid="login-submit"
            className="btn-primary w-full inline-flex items-center justify-center gap-2 disabled:opacity-60">
            <Lock className="w-4 h-4" />
            {busy ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
