import { useState } from "react";
import api, { formatApiError } from "../lib/api";
import { ShieldCheck, MagnifyingGlass, Plant, GearSix, Storefront, ShoppingBag, ArrowDown, Warning, Check, QrCode } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

const ROLE_ICON = { farmer: Plant, processor: GearSix, trader: Storefront, consumer: ShoppingBag };
const ROLE_COLOR = { farmer: "text-emerald-700 bg-emerald-50", processor: "text-amber-700 bg-amber-50", trader: "text-blue-700 bg-blue-50", consumer: "text-rose-700 bg-rose-50" };

export default function Trace() {
  const [bid, setBid] = useState("");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const search = async (e) => {
    e?.preventDefault();
    if (!bid.trim()) return;
    setBusy(true); setErr(""); setData(null);
    try {
      const { data } = await api.get(`/batches/${bid.trim().toUpperCase()}/trace`);
      setData(data);
    } catch (e) {
      setErr(formatApiError(e?.response?.data?.detail) || e.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto p-4 md:p-6" data-testid="trace-page">
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck size={28} weight="duotone" className="text-accent" />
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">module · blockchain trace</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">Provenance Explorer</h1>
        </div>
      </div>

      <form onSubmit={search} className="bg-white border border-border rounded-lg p-4 flex gap-2" data-testid="trace-search-form">
        <input value={bid} onChange={(e) => setBid(e.target.value)} placeholder="Enter Batch ID (e.g. 8AF4C2D1)"
          className="flex-1 border border-input rounded-md px-3 py-2.5 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-primary" data-testid="trace-input" />
        <button disabled={busy} className="bg-primary text-primary-foreground rounded-full px-5 inline-flex items-center gap-1.5 font-heading font-semibold hover:opacity-90 disabled:opacity-50" data-testid="trace-submit">
          <MagnifyingGlass size={16} /> Trace
        </button>
      </form>
      {err && <div className="mt-3 text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md p-2.5" data-testid="trace-error">{err}</div>}

      {data && (
        <div className="mt-6 space-y-4" data-testid="trace-result">
          <div className="bg-white border border-border rounded-lg p-5 grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-8">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">Batch</div>
              <div className="font-heading font-extrabold text-3xl tracking-tight">{data.batch.id}</div>
              <div className="text-sm text-muted-foreground mt-1">{data.batch.variety} · {data.batch.weight_kg} kg · from {data.batch.farm_name}</div>
              <Link to={`/passport/${data.batch.id}`} target="_blank" data-testid="open-passport"
                className="mt-3 inline-flex items-center gap-1.5 bg-foreground text-background rounded-full px-3 py-1.5 text-xs font-heading font-semibold hover:opacity-90">
                <QrCode size={14} /> Open public passport
              </Link>
            </div>
            <div className="col-span-12 md:col-span-4">
              <div className={`rounded-lg p-3 border ${data.verification.valid ? "border-emerald-200 bg-emerald-50" : "border-destructive/30 bg-destructive/5"}`} data-testid="trace-verification">
                <div className="flex items-center gap-2">
                  {data.verification.valid ? <Check size={18} className="text-emerald-700" weight="bold" /> : <Warning size={18} className="text-destructive" />}
                  <span className={`font-heading font-bold ${data.verification.valid ? "text-emerald-800" : "text-destructive"}`}>
                    {data.verification.valid ? "Chain verified" : "Chain compromised"}
                  </span>
                </div>
                <div className="font-mono text-xs text-muted-foreground mt-1">{data.verification.reason} · {data.blocks.length} blocks</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {data.blocks.map((b, i) => {
              const Icon = ROLE_ICON[b.role] || ShieldCheck;
              const color = ROLE_COLOR[b.role] || "text-foreground bg-muted";
              return (
                <div key={b.hash} data-testid={`block-${b.index}`}>
                  <div className="bg-white border border-border rounded-lg p-5 grid grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-3 flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${color}`}>
                        <Icon size={20} weight="duotone" />
                      </div>
                      <div>
                        <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">Block {b.index}</div>
                        <div className="font-heading font-bold capitalize">{b.role}</div>
                      </div>
                    </div>
                    <div className="col-span-12 md:col-span-9">
                      <div className="font-heading font-bold text-base">{b.data.event}</div>
                      <div className="font-mono text-xs text-muted-foreground">{new Date(b.timestamp).toLocaleString()} · by {b.actor_name}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                        {Object.entries(b.data).filter(([k]) => k !== "event").map(([k, v]) => (
                          <div key={k} className="bg-muted/40 rounded-md px-2.5 py-1.5">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{k.replace(/_/g, " ")}: </span>
                            <span className="text-xs font-mono">{String(v)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div><span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">hash:</span> <span className="hash-pill">{b.hash}</span></div>
                        <div><span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">prev:</span> <span className="hash-pill">{b.prev_hash.slice(0, 32)}…</span></div>
                      </div>
                    </div>
                  </div>
                  {i < data.blocks.length - 1 && (
                    <div className="flex justify-center py-1"><ArrowDown size={20} className="text-muted-foreground" /></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
