import { Link } from "react-router-dom";
import {
  Coffee, Cube, ChartLineUp, Brain, ShieldCheck, Leaf, Plant, Storefront, ShoppingBag,
  ArrowRight, GearSix
} from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";

const HERO = "https://images.unsplash.com/photo-1746623691146-cf22b3ef7f55?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxNzV8MHwxfHNlYXJjaHwzfHxjb2ZmZWUlMjBwbGFudGF0aW9uJTIwZmFybWVyJTIwbW9ybmluZ3xlbnwwfHx8fDE3NzcxOTU1OTl8MA&ixlib=rb-4.1.0&q=85";
const PROCESSING_IMG = "https://images.pexels.com/photos/8469500/pexels-photo-8469500.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const TRADER_IMG = "https://images.pexels.com/photos/32396570/pexels-photo-32396570.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const CONSUMER_IMG = "https://images.unsplash.com/photo-1773966071301-168b46e3410a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHwyfHxiYXJpc3RhJTIwcHJlcGFyaW5nJTIwY2FmZXxlbnwwfHx8fDE3NzcxOTU1OTl8MA&ixlib=rb-4.1.0&q=85";
const NODE_IMG = "https://images.unsplash.com/photo-1639322537228-f710d846310a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MTN8MHwxfHNlYXJjaHwxfHx0ZWNobm9sb2d5JTIwYWJzdHJhY3QlMjBjb25uZWN0aW9uJTIwbm9kZXxlbnwwfHx8fDE3NzcxOTU1OTl8MA&ixlib=rb-4.1.0&q=85";

const roles = [
  { id: "farmer", label: "Farmer", icon: Plant, blurb: "Manage estates, log harvests, get AI agronomic guidance." },
  { id: "processor", label: "Processor", icon: GearSix, blurb: "Record pulping, drying, roasting on-chain." },
  { id: "trader", label: "Trader", icon: Storefront, blurb: "Live prices, ML forecasts and verified provenance." },
  { id: "consumer", label: "Consumer", icon: ShoppingBag, blurb: "Scan a batch ID, taste the story behind the cup." },
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bean-bg" data-testid="landing-page">
      {/* Top bar */}
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center">
          <Link to="/" className="flex items-center gap-2" data-testid="brand">
            <Coffee size={26} weight="duotone" className="text-primary" />
            <span className="font-heading font-extrabold text-xl tracking-tight">SCIMS</span>
            <span className="hidden sm:inline text-xs font-mono text-muted-foreground border-l border-border pl-2 ml-1">
              smart coffee · bean to cup
            </span>
          </Link>
          <nav className="ml-auto flex items-center gap-3">
            <a href="#pillars" className="hidden md:inline text-sm font-medium text-muted-foreground hover:text-foreground">Tech</a>
            <a href="#roles" className="hidden md:inline text-sm font-medium text-muted-foreground hover:text-foreground">Roles</a>
            <a href="#how" className="hidden md:inline text-sm font-medium text-muted-foreground hover:text-foreground">How it works</a>
            {user ? (
              <Link to="/dashboard" data-testid="goto-dashboard"
                className="inline-flex items-center gap-1.5 bg-foreground text-background rounded-full px-4 py-2 text-sm font-heading font-semibold hover:opacity-90">
                Open dashboard <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" data-testid="login-link"
                  className="text-sm font-heading font-semibold px-4 py-2 rounded-full hover:bg-muted">Log in</Link>
                <Link to="/register" data-testid="register-link"
                  className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-heading font-semibold hover:opacity-90">
                  Get started <ArrowRight size={14} />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-16 md:pt-24 pb-12">
        <div className="grid grid-cols-12 gap-6 items-end">
          <div className="col-span-12 lg:col-span-8 fade-up">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.25em] text-primary mb-6">
              <span className="tick" /> agritech × blockchain × ai
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-heading font-extrabold tracking-tighter leading-[0.95]">
              The single source of truth<br />for every coffee bean,<br />
              <span className="text-primary">from soil to sip.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base md:text-lg text-muted-foreground leading-relaxed">
              SCIMS unites farmers, processors, traders and consumers on one verifiable platform.
              We pair real-time market intelligence with an immutable provenance ledger and an AI
              agronomist in your pocket.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" data-testid="cta-register"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-6 py-3 font-heading font-semibold hover:opacity-90">
                Create your account <ArrowRight size={16} />
              </Link>
              <a href="#pillars" data-testid="cta-explore"
                className="inline-flex items-center gap-2 border border-border bg-white rounded-full px-6 py-3 font-heading font-semibold hover:bg-muted">
                Explore the platform
              </a>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-4 fade-up delay-2">
            <div className="relative rounded-2xl overflow-hidden border border-border shadow-sm">
              <img src={HERO} alt="coffee plantation" className="w-full h-[420px] object-cover" />
              <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-3 border border-white/40">
                <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">live · arabica</div>
                <div className="flex items-baseline gap-3">
                  <span className="font-heading font-extrabold text-2xl">$2.34</span>
                  <span className="text-xs text-emerald-700 font-mono">+1.8% / 24h</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick stats bento */}
        <div className="grid grid-cols-12 gap-3 md:gap-4 mt-14 fade-up delay-3">
          {[
            { k: "60%", v: "global Arabica share" },
            { k: "8 stages", v: "blockchain provenance" },
            { k: "<200ms", v: "AI grading response" },
            { k: "4 roles", v: "unified on one platform" },
          ].map((s) => (
            <div key={s.k} className="col-span-6 md:col-span-3 bg-white border border-border rounded-xl p-5 hover:shadow-sm transition-shadow">
              <div className="font-heading font-extrabold text-3xl text-primary tracking-tight">{s.k}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section id="pillars" className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-5">
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">three pillars</div>
            <h2 className="mt-3 font-heading font-extrabold text-3xl md:text-5xl tracking-tight">
              Built on the technologies that move agriculture forward.
            </h2>
          </div>
          <div className="col-span-12 md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { i: Brain, t: "Advanced AI/ML", d: "GPT-powered quality grading and agronomic chat. Linear regression price forecasts.", color: "text-accent" },
              { i: Cube, t: "Blockchain ledger", d: "SHA-256 hash chain per batch — immutable provenance from farm to cup.", color: "text-primary" },
              { i: ChartLineUp, t: "Data mining", d: "Aggregate yield trends, regional patterns and price intelligence.", color: "text-foreground" },
              { i: ShieldCheck, t: "Verifiable trust", d: "Each block is signed by its actor; the chain validates in real-time.", color: "text-emerald-700" },
            ].map(({ i: Icon, t, d, color }) => (
              <div key={t} className="bg-white border border-border rounded-xl p-6 hover:shadow-sm transition-shadow">
                <Icon size={28} weight="duotone" className={color} />
                <div className="font-heading font-bold text-lg mt-3">{t}</div>
                <p className="text-sm text-muted-foreground mt-1.5">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">one platform</div>
        <h2 className="mt-3 font-heading font-extrabold text-3xl md:text-5xl tracking-tight">
          Four roles. One verifiable supply chain.
        </h2>
        <div className="grid grid-cols-12 gap-4 mt-10">
          {roles.map(({ id, label, icon: Icon, blurb }, idx) => (
            <Link key={id} to={`/register?role=${id}`} data-testid={`role-card-${id}`}
              className="col-span-12 sm:col-span-6 lg:col-span-3 bg-white border border-border rounded-xl p-6 hover:shadow-md hover:border-primary transition-all group">
              <div className="flex items-center justify-between">
                <Icon size={32} weight="duotone" className="text-primary" />
                <span className="font-mono text-xs text-muted-foreground">0{idx + 1}</span>
              </div>
              <div className="font-heading font-bold text-xl mt-4">{label}</div>
              <p className="text-sm text-muted-foreground mt-2">{blurb}</p>
              <div className="mt-4 inline-flex items-center gap-1 text-sm font-heading font-semibold text-primary">
                Sign up as {label} <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bento story */}
      <section id="how" className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-7 relative rounded-2xl overflow-hidden border border-border min-h-[320px] grain">
            <img src={PROCESSING_IMG} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
            <div className="relative p-8 text-white max-w-md">
              <div className="text-xs font-mono uppercase tracking-[0.25em] opacity-80">stage · processor</div>
              <div className="font-heading font-extrabold text-3xl mt-3">Every step recorded as a block.</div>
              <p className="opacity-90 mt-2 text-sm">Pulping, drying, roasting — each adds a tamper-proof page to the bean's diary.</p>
            </div>
          </div>
          <div className="col-span-12 md:col-span-5 grid gap-4">
            <div className="relative rounded-2xl overflow-hidden border border-border min-h-[150px]">
              <img src={NODE_IMG} alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-tr from-accent/80 to-accent/30" />
              <div className="relative p-6 text-white">
                <div className="text-xs font-mono uppercase tracking-[0.25em] opacity-80">on-chain</div>
                <div className="font-heading font-bold text-xl">Verifiable provenance</div>
              </div>
            </div>
            <div className="bg-foreground text-background rounded-2xl p-6">
              <div className="text-xs font-mono uppercase tracking-[0.25em] opacity-70">ai assistant</div>
              <div className="font-heading font-bold text-xl mt-2">"What fertilizer for shaded Arabica at 1500m?"</div>
              <p className="opacity-80 text-sm mt-2">Get instant, expert agronomic guidance from AgroBean.</p>
            </div>
          </div>
          <div className="col-span-6 md:col-span-4 relative rounded-2xl overflow-hidden border border-border min-h-[200px]">
            <img src={TRADER_IMG} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute bottom-4 left-4 text-white">
              <div className="text-xs font-mono uppercase tracking-[0.25em] opacity-80">market</div>
              <div className="font-heading font-bold text-lg">14-day price forecast</div>
            </div>
          </div>
          <div className="col-span-6 md:col-span-4 bg-primary/10 border border-primary/30 rounded-2xl p-6">
            <Leaf size={28} className="text-primary" weight="duotone" />
            <div className="font-heading font-bold text-xl mt-3">Sustainable practice</div>
            <p className="text-sm text-muted-foreground mt-2">Plantation guidance keeps farms healthy across generations.</p>
          </div>
          <div className="col-span-12 md:col-span-4 relative rounded-2xl overflow-hidden border border-border min-h-[200px]">
            <img src={CONSUMER_IMG} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute bottom-4 left-4 text-white">
              <div className="text-xs font-mono uppercase tracking-[0.25em] opacity-80">consumer</div>
              <div className="font-heading font-bold text-lg">Scan to taste the story</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="rounded-3xl bg-foreground text-background p-10 md:p-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(217,119,6,.6), transparent 40%), radial-gradient(circle at 80% 80%, rgba(3,105,161,.5), transparent 40%)",
          }} />
          <div className="relative grid grid-cols-12 gap-6 items-center">
            <div className="col-span-12 md:col-span-8">
              <h2 className="font-heading font-extrabold text-3xl md:text-5xl tracking-tight">
                Trace the origin. Trust the cup.
              </h2>
              <p className="opacity-80 mt-4 max-w-xl">Join SCIMS today and bring AI, blockchain and data mining to your coffee operation in minutes.</p>
            </div>
            <div className="col-span-12 md:col-span-4 flex md:justify-end">
              <Link to="/register" data-testid="cta-register-bottom"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-full px-6 py-3 font-heading font-semibold hover:opacity-90">
                Start free <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="max-w-7xl mx-auto px-6 md:px-12 py-10 border-t border-border">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Coffee size={18} weight="duotone" className="text-primary" />
            <span className="font-heading font-semibold text-foreground">SCIMS</span>
            <span className="font-mono text-xs">v1.0 · prototype</span>
          </div>
          <div>An integrated smart coffee information & management system.</div>
        </div>
      </footer>
    </div>
  );
}
