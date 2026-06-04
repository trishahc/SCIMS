import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatApiError } from "../lib/api";
import { Coffee } from "@phosphor-icons/react";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      await login(email, password);
      nav("/dashboard");
    } catch (e) {
      setErr(formatApiError(e?.response?.data?.detail) || e.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen grid grid-cols-12 bean-bg" data-testid="login-page">
      <div className="col-span-12 md:col-span-7 lg:col-span-8 hidden md:flex relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1746623691146-cf22b3ef7f55?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxNzV8MHwxfHNlYXJjaHwzfHxjb2ZmZWUlMjBwbGFudGF0aW9uJTIwZmFybWVyJTIwbW9ybmluZ3xlbnwwfHx8fDE3NzcxOTU1OTl8MA&ixlib=rb-4.1.0&q=85"
          alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />
        <div className="relative p-12 text-white self-end max-w-lg">
          <Link to="/" className="inline-flex items-center gap-2 font-heading font-bold text-xl">
            <Coffee size={22} weight="duotone" /> SCIMS
          </Link>
          <h2 className="mt-8 font-heading font-extrabold text-4xl tracking-tighter leading-tight">Welcome back, steward of the bean.</h2>
          <p className="opacity-90 mt-3 text-sm">Log in to manage your supply chain with AI, blockchain & data intelligence.</p>
        </div>
      </div>
      <div className="col-span-12 md:col-span-5 lg:col-span-4 flex items-center justify-center p-8">
        <form onSubmit={onSubmit} className="w-full max-w-sm bg-white border border-border rounded-2xl p-8 shadow-sm" data-testid="login-form">
          <Link to="/" className="md:hidden inline-flex items-center gap-2 font-heading font-bold text-lg mb-4">
            <Coffee size={20} weight="duotone" className="text-primary" /> SCIMS
          </Link>
          <h1 className="font-heading font-extrabold text-2xl tracking-tight">Log in</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome back to your dashboard.</p>

          <label className="block mt-6">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">Email</div>
            <input data-testid="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-input rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="you@coffee.io" />
          </label>
          <label className="block mt-4">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">Password</div>
            <input data-testid="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-input rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="••••••••" />
          </label>

          {err && <div className="mt-4 text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md p-2.5" data-testid="login-error">{err}</div>}

          <button type="submit" disabled={busy} data-testid="login-submit"
            className="mt-6 w-full bg-primary text-primary-foreground rounded-full px-4 py-2.5 font-heading font-semibold hover:opacity-90 disabled:opacity-50">
            {busy ? "Signing in…" : "Log in"}
          </button>

          <div className="text-center mt-5 text-sm text-muted-foreground">
            New here? <Link to="/register" className="font-heading font-semibold text-primary" data-testid="goto-register">Create an account</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
