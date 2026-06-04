import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import {
  Plant, GearSix, Storefront, ShoppingBag, ChartLineUp, ShieldCheck, Brain, Cube,
  ArrowRight,
} from "@phosphor-icons/react";

const roleMeta = {
  farmer: { icon: Plant, title: "Farmer", color: "text-emerald-700" },
  processor: { icon: GearSix, title: "Processor", color: "text-amber-700" },
  trader: { icon: Storefront, title: "Trader", color: "text-blue-700" },
  consumer: { icon: ShoppingBag, title: "Consumer", color: "text-rose-700" },
  admin: { icon: ShieldCheck, title: "Admin", color: "text-foreground" },
};

const tilesByRole = {
  farmer: [
    { to: "/farms", title: "My Farms", desc: "Estates & plots", icon: Plant, testid: "tile-farms" },
    { to: "/batches", title: "Harvest Batches", desc: "Log new harvest", icon: Cube, testid: "tile-batches" },
    { to: "/grading", title: "AI Quality Grade", desc: "Get instant SCA-style score", icon: Brain, testid: "tile-grading" },
    { to: "/market", title: "Market Forecast", desc: "ML price prediction", icon: ChartLineUp, testid: "tile-market" },
  ],
  processor: [
    { to: "/batches", title: "Process Batches", desc: "Add processing block", icon: GearSix, testid: "tile-batches" },
    { to: "/processing", title: "Processing Guide", desc: "Pulping → Roasting", icon: Plant, testid: "tile-proc-guide" },
    { to: "/grading", title: "AI Quality Grade", desc: "Score post-processing", icon: Brain, testid: "tile-grading" },
    { to: "/insights", title: "Insights", desc: "Operations data", icon: ChartLineUp, testid: "tile-insights" },
  ],
  trader: [
    { to: "/market", title: "Live Market", desc: "Prices & 14d forecast", icon: ChartLineUp, testid: "tile-market" },
    { to: "/batches", title: "Trade Batches", desc: "Add trade block", icon: Storefront, testid: "tile-batches" },
    { to: "/trace", title: "Provenance", desc: "Verify any batch", icon: ShieldCheck, testid: "tile-trace" },
    { to: "/insights", title: "Data Mining", desc: "Top regions & yields", icon: Cube, testid: "tile-insights" },
  ],
  consumer: [
    { to: "/trace", title: "Trace your cup", desc: "Search by Batch ID", icon: ShieldCheck, testid: "tile-trace" },
    { to: "/plantation", title: "Plantation Story", desc: "How coffee is grown", icon: Plant, testid: "tile-plantation" },
    { to: "/processing", title: "Processing", desc: "Bean to roast", icon: GearSix, testid: "tile-proc" },
    { to: "/chat", title: "Ask AgroBean", desc: "AI coffee assistant", icon: Brain, testid: "tile-chat" },
  ],
  admin: [
    { to: "/insights", title: "Platform Insights", desc: "All metrics", icon: ChartLineUp, testid: "tile-insights" },
    { to: "/batches", title: "All Batches", desc: "System-wide", icon: Cube, testid: "tile-batches" },
    { to: "/trace", title: "Trace", desc: "Verify chains", icon: ShieldCheck, testid: "tile-trace" },
    { to: "/market", title: "Market", desc: "Prices", icon: ChartLineUp, testid: "tile-market" },
  ],
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get("/insights/dashboard").then((r) => setStats(r.data)).catch(() => {});
  }, []);
  const meta = roleMeta[user.role] || roleMeta.consumer;
  const tiles = tilesByRole[user.role] || tilesByRole.consumer;
  const Icon = meta.icon;

  return (
    <div className="w-full max-w-[1600px] mx-auto p-4 md:p-6" data-testid="dashboard-page">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Icon size={22} weight="duotone" className={meta.color} />
        </div>
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">{meta.title.toUpperCase()} workspace</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">Welcome, {user.name.split(" ")[0]}.</h1>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {[
          { k: "Farms", v: stats?.totals?.farms ?? "—", t: "registered estates" },
          { k: "Batches", v: stats?.totals?.batches ?? "—", t: "across the network" },
          { k: "Blocks", v: stats?.totals?.blocks ?? "—", t: "blockchain entries" },
          { k: "Members", v: stats?.totals?.users ?? "—", t: "supply chain users" },
        ].map((s) => (
          <div key={s.k} className="bg-white border border-border rounded-lg p-4">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">{s.k}</div>
            <div className="font-heading font-extrabold text-3xl mt-1 text-foreground" data-testid={`stat-${s.k.toLowerCase()}`}>{s.v}</div>
            <div className="text-xs text-muted-foreground mt-1">{s.t}</div>
          </div>
        ))}
      </div>

      {/* Tiles */}
      <h2 className="font-heading font-bold text-xl mt-8">Quick actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-3">
        {tiles.map((t) => (
          <Link to={t.to} key={t.to + t.title} data-testid={t.testid}
            className="bg-white border border-border rounded-lg p-5 hover:shadow-sm hover:border-primary transition-all group">
            <t.icon size={24} weight="duotone" className="text-primary" />
            <div className="font-heading font-bold text-lg mt-3">{t.title}</div>
            <div className="text-sm text-muted-foreground mt-1">{t.desc}</div>
            <div className="mt-3 inline-flex items-center gap-1 text-sm font-heading font-semibold text-primary">
              Open <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      {/* Distribution */}
      {stats?.by_variety?.length > 0 && (
        <div className="grid grid-cols-12 gap-4 mt-8">
          <div className="col-span-12 lg:col-span-6 bg-white border border-border rounded-lg p-5">
            <h3 className="font-heading font-bold text-lg">Batches by variety</h3>
            <div className="mt-3 space-y-2">
              {stats.by_variety.map((v) => (
                <div key={v.variety} className="flex items-center justify-between gap-3">
                  <span className="text-sm capitalize">{v.variety}</span>
                  <span className="font-mono text-xs text-muted-foreground">{v.count} batch · {v.weight} kg</span>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-12 lg:col-span-6 bg-white border border-border rounded-lg p-5">
            <h3 className="font-heading font-bold text-lg">Status distribution</h3>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {(stats.by_status || []).map((s) => (
                <div key={s.status} className="rounded-md border border-border p-3">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.status}</div>
                  <div className="font-heading font-bold text-2xl">{s.count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
