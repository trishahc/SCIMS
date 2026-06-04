import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatApiError } from "../lib/api";
import { Coffee } from "@phosphor-icons/react";

const ROLES = ["farmer", "processor", "trader", "consumer"];

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: "", email: "", password: "", role: "farmer", country: "",
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const r = params.get("role");
    if (r && ROLES.includes(r)) setForm((f) => ({ ...f, role: r }));
  }, [params]);

  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      await register(form);
      nav("/dashboard");
    } catch (e) {
      setErr(formatApiError(e?.response?.data?.detail) || e.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bean-bg p-4" data-testid="register-page">
      <div className="w-full max-w-3xl bg-white border border-border rounded-2xl shadow-sm grid grid-cols-12 overflow-hidden">
        <div className="col-span-12 md:col-span-5 bg-foreground text-background p-8 relative">
          <Link to="/" className="inline-flex items-center gap-2 font-heading font-bold text-lg">
            <Coffee size={20} weight="duotone" className="text-primary" /> SCIMS
          </Link>
          <h2 className="font-heading font-extrabold text-3xl tracking-tighter mt-8">Join the bean network.</h2>
          <ul className="mt-6 space-y-3 text-sm opacity-90">
            <li>· Log harvests on an immutable ledger</li>
            <li>· Get AI-powered quality grades</li>
            <li>· Forecast prices with ML</li>
            <li>· Trace any cup to its origin</li>
          </ul>
        </div>
        <form onSubmit={onSubmit} className="col-span-12 md:col-span-7 p-8" data-testid="register-form">
          <h1 className="font-heading font-extrabold text-2xl tracking-tight">Create your account</h1>
          <p className="text-sm text-muted-foreground mt-1">It takes less than a minute.</p>
          <div className="grid grid-cols-2 gap-3 mt-6">
            <label className="col-span-2">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">Full name</div>
              <input data-testid="register-name" required value={form.name} onChange={change("name")}
                className="w-full border border-input rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary" />
            </label>
            <label className="col-span-2">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">Email</div>
              <input data-testid="register-email" type="email" required value={form.email} onChange={change("email")}
                className="w-full border border-input rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary" />
            </label>
            <label>
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">Password</div>
              <input data-testid="register-password" type="password" required minLength={6} value={form.password} onChange={change("password")}
                className="w-full border border-input rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary" />
            </label>
            <label>
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">Country</div>
              <input data-testid="register-country" value={form.country} onChange={change("country")}
                className="w-full border border-input rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Ethiopia" />
            </label>
            <div className="col-span-2">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">I am a…</div>
              <div className="grid grid-cols-4 gap-2" data-testid="register-roles">
                {ROLES.map((r) => (
                  <button type="button" key={r} onClick={() => setForm({ ...form, role: r })}
                    data-testid={`register-role-${r}`}
                    className={`px-3 py-2 rounded-full text-sm font-heading font-semibold border transition-colors capitalize ${
                      form.role === r ? "bg-primary text-primary-foreground border-primary" : "bg-white border-border hover:bg-muted"
                    }`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {err && <div className="mt-4 text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md p-2.5" data-testid="register-error">{err}</div>}
          <button type="submit" disabled={busy} data-testid="register-submit"
            className="mt-6 w-full bg-primary text-primary-foreground rounded-full px-4 py-2.5 font-heading font-semibold hover:opacity-90 disabled:opacity-50">
            {busy ? "Creating…" : "Create account"}
          </button>
          <div className="text-center mt-5 text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="font-heading font-semibold text-primary" data-testid="goto-login">Log in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
