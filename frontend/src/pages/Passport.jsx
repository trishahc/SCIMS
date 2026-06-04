import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api, { formatApiError } from "../lib/api";
import {
  Coffee, ShieldCheck, Plant, GearSix, Storefront, ShoppingBag,
  ArrowDown, MapPin, Calendar, Scales, Check, Warning, ShareNetwork, Copy,
} from "@phosphor-icons/react";

const ROLE_ICON = { farmer: Plant, processor: GearSix, trader: Storefront, consumer: ShoppingBag };
const ROLE_TINT = {
  farmer: "bg-emerald-50 text-emerald-700 border-emerald-200",
  processor: "bg-amber-50 text-amber-700 border-amber-200",
  trader: "bg-blue-50 text-blue-700 border-blue-200",
  consumer: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function Passport() {
  const { batchId } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=10&data=${encodeURIComponent(url)}`;

  useEffect(() => {
    let alive = true;
    api.get(`/batches/${batchId.toUpperCase()}/trace`)
      .then((r) => { if (alive) setData(r.data); })
      .catch((e) => { if (alive) setErr(formatApiError(e?.response?.data?.detail) || e.message); });
    return () => { alive = false; };
  }, [batchId]);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Coffee Passport", text: `Trace this coffee on SCIMS`, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch {}
  };

  if (err) {
    return (
      <div className="min-h-screen bean-bg flex items-center justify-center p-6" data-testid="passport-error">
        <div className="bg-white border border-border rounded-2xl p-8 max-w-md text-center">
          <Warning size={36} className="mx-auto text-destructive" />
          <h1 className="font-heading font-bold text-2xl mt-3">Passport not found</h1>
          <p className="text-sm text-muted-foreground mt-2">{err}</p>
          <Link to="/" className="mt-5 inline-block bg-primary text-primary-foreground rounded-full px-5 py-2 font-heading font-semibold">Back to home</Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center font-mono text-sm text-muted-foreground" data-testid="passport-loading">Loading passport…</div>;
  }

  const { batch, blocks, verification } = data;
  const harvestBlock = blocks.find((b) => b.role === "farmer");
  const processBlock = blocks.find((b) => b.role === "processor");
  const tradeBlock = blocks.find((b) => b.role === "trader");

  return (
    <div className="min-h-screen bean-bg" data-testid="passport-page">
      {/* Header */}
      <header className="glass border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2" data-testid="passport-brand">
            <Coffee size={22} weight="duotone" className="text-primary" />
            <span className="font-heading font-extrabold tracking-tight">SCIMS</span>
            <span className="hidden sm:inline text-xs font-mono text-muted-foreground border-l border-border pl-2 ml-1">coffee passport</span>
          </Link>
          <button onClick={share} data-testid="passport-share"
            className="ml-auto inline-flex items-center gap-1.5 border border-border rounded-full px-3 py-1.5 text-sm hover:bg-muted">
            {copied ? <><Check size={14} /> Copied</> : <><ShareNetwork size={14} /> Share</>}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 md:py-14">
        {/* Hero card */}
        <section className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-7 fade-up">
            <div className="text-xs font-mono uppercase tracking-[0.3em] text-primary">verified passport</div>
            <h1 className="mt-3 font-heading font-extrabold text-4xl md:text-6xl tracking-tighter leading-[0.95]">
              {batch.variety}
              <br />
              <span className="text-primary">batch · {batch.id}</span>
            </h1>
            <p className="mt-4 text-base text-muted-foreground max-w-lg">
              Every step in this coffee's journey is recorded as an immutable block.
              Scan the seal, taste the story.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <Pill icon={Scales}>{batch.weight_kg} kg</Pill>
              <Pill icon={Calendar}>Harvested {batch.harvest_date}</Pill>
              <Pill icon={MapPin}>{batch.farm_name}</Pill>
            </div>

            <div className={`mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 border ${verification.valid ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-destructive/5 text-destructive border-destructive/30"}`} data-testid="passport-verification">
              {verification.valid ? <Check size={16} weight="bold" /> : <Warning size={16} />}
              <span className="font-heading font-semibold text-sm">
                {verification.valid ? "Blockchain verified" : "Chain compromised"}
              </span>
              <span className="font-mono text-xs opacity-70">· {blocks.length} blocks</span>
            </div>
          </div>

          {/* QR card */}
          <div className="col-span-12 md:col-span-5 fade-up delay-2">
            <div className="bg-white border border-border rounded-2xl p-5 relative overflow-hidden">
              <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">scan or share</div>
              <div className="mt-3 grid place-items-center bg-muted/40 rounded-xl p-4">
                <img src={qrSrc} alt="QR code" className="w-56 h-56" data-testid="passport-qr" />
              </div>
              <div className="mt-3 font-mono text-[11px] text-muted-foreground break-all" data-testid="passport-url">{url}</div>
              <button onClick={share} className="mt-4 w-full inline-flex items-center justify-center gap-1.5 bg-foreground text-background rounded-full px-4 py-2 text-sm font-heading font-semibold hover:opacity-90">
                <Copy size={14} /> {copied ? "Copied" : "Copy link"}
              </button>
            </div>
          </div>
        </section>

        {/* Journey */}
        <section className="mt-14">
          <div className="text-xs font-mono uppercase tracking-[0.3em] text-muted-foreground">the journey</div>
          <h2 className="mt-2 font-heading font-extrabold text-3xl tracking-tight">From seed to your cup</h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Stage block={harvestBlock} fallbackTitle="Awaiting harvest" />
            <Stage block={processBlock} fallbackTitle="Awaiting processing" />
            <Stage block={tradeBlock} fallbackTitle="Awaiting trade" />
          </div>
        </section>

        {/* Full chain */}
        <section className="mt-14">
          <div className="text-xs font-mono uppercase tracking-[0.3em] text-muted-foreground">on-chain ledger</div>
          <h2 className="mt-2 font-heading font-extrabold text-3xl tracking-tight">Verified blocks</h2>
          <div className="mt-6 space-y-3">
            {blocks.map((b, i) => {
              const Icon = ROLE_ICON[b.role] || ShieldCheck;
              return (
                <div key={b.hash} data-testid={`passport-block-${b.index}`}>
                  <div className="bg-white border border-border rounded-xl p-5 grid grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-3 flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center border ${ROLE_TINT[b.role] || "bg-muted text-foreground border-border"}`}>
                        <Icon size={20} weight="duotone" />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">Block {b.index}</div>
                        <div className="font-heading font-bold capitalize">{b.role}</div>
                      </div>
                    </div>
                    <div className="col-span-12 md:col-span-9">
                      <div className="font-heading font-bold text-base">{b.data.event}</div>
                      <div className="font-mono text-xs text-muted-foreground">{new Date(b.timestamp).toLocaleString()} · by {b.actor_name}</div>
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div><span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">hash:</span> <span className="hash-pill">{b.hash.slice(0, 36)}…</span></div>
                        <div><span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">prev:</span> <span className="hash-pill">{b.prev_hash.slice(0, 36)}…</span></div>
                      </div>
                    </div>
                  </div>
                  {i < blocks.length - 1 && <div className="flex justify-center py-1"><ArrowDown size={20} className="text-muted-foreground" /></div>}
                </div>
              );
            })}
          </div>
        </section>

        <footer className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Coffee size={18} weight="duotone" className="text-primary" />
            <span className="font-heading font-semibold text-foreground">SCIMS</span>
            <span className="font-mono text-xs">coffee passport · v1.0</span>
          </div>
          <Link to="/" className="font-heading font-semibold text-primary" data-testid="passport-home-link">Learn about the platform →</Link>
        </footer>
      </main>
    </div>
  );
}

function Pill({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 bg-white border border-border rounded-full px-3 py-1.5 text-sm">
      <Icon size={14} className="text-muted-foreground" /> {children}
    </span>
  );
}

function Stage({ block, fallbackTitle }) {
  if (!block) {
    return (
      <div className="bg-muted/40 border border-dashed border-border rounded-2xl p-5 min-h-[160px] flex flex-col justify-center text-center">
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">pending</div>
        <div className="font-heading font-semibold text-foreground/60 mt-1">{fallbackTitle}</div>
      </div>
    );
  }
  const Icon = ROLE_ICON[block.role] || ShieldCheck;
  const tint = ROLE_TINT[block.role] || "bg-muted text-foreground border-border";
  const date = new Date(block.timestamp);
  return (
    <div className="bg-white border border-border rounded-2xl p-5 min-h-[160px] flex flex-col">
      <div className={`self-start inline-flex items-center gap-1.5 border rounded-full px-2.5 py-1 text-[11px] font-heading font-semibold uppercase tracking-wider ${tint}`}>
        <Icon size={14} weight="duotone" /> {block.role}
      </div>
      <div className="font-heading font-bold text-lg mt-3">{block.data.event}</div>
      <div className="font-mono text-xs text-muted-foreground">{date.toLocaleDateString()}</div>
      <div className="text-sm text-muted-foreground mt-2 flex-1">
        {Object.entries(block.data).filter(([k]) => k !== "event").slice(0, 3).map(([k, v]) => (
          <div key={k} className="text-xs"><span className="font-mono uppercase tracking-wider text-[10px]">{k.replace(/_/g, " ")}:</span> {String(v)}</div>
        ))}
      </div>
      <div className="mt-3 text-[10px] font-mono text-muted-foreground truncate">by {block.actor_name}</div>
    </div>
  );
}
