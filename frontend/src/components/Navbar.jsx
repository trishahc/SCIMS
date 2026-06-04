import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Coffee, SignOut, User } from "@phosphor-icons/react";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/plantation", label: "Plantation" },
  { to: "/processing", label: "Processing" },
  { to: "/market", label: "Market" },
  { to: "/grading", label: "AI Grade" },
  { to: "/chat", label: "Assistant" },
  { to: "/trace", label: "Trace" },
  { to: "/insights", label: "Insights" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  if (!user) return null;
  return (
    <header className="sticky top-0 z-40 glass border-b border-border" data-testid="navbar">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 h-14 flex items-center gap-3">
        <Link to="/dashboard" className="flex items-center gap-2 mr-4" data-testid="logo-link">
          <Coffee size={22} weight="duotone" className="text-primary" />
          <span className="font-heading font-bold tracking-tight text-foreground">SCIMS</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1 overflow-x-auto">
          {links.map((l) => (
            <NavLink
              key={l.to} to={l.to}
              data-testid={`nav-${l.label.toLowerCase().replace(/\s/g, "-")}`}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-full text-sm font-heading font-medium transition-colors ${
                  isActive ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-muted-foreground border border-border rounded-full px-3 py-1.5">
            <User size={14} />
            <span data-testid="user-email">{user.email}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary uppercase tracking-wider text-[10px] font-semibold">{user.role}</span>
          </div>
          <button
            onClick={async () => { await logout(); nav("/"); }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-sm hover:bg-muted transition-colors"
            data-testid="logout-button"
          >
            <SignOut size={14} /> Logout
          </button>
        </div>
      </div>
    </header>
  );
}
