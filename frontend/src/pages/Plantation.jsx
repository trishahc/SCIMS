import { useEffect, useState } from "react";
import api from "../lib/api";
import { Plant } from "@phosphor-icons/react";

export default function Plantation() {
  const [varieties, setVarieties] = useState([]);
  const [steps, setSteps] = useState([]);
  useEffect(() => {
    api.get("/coffee/varieties").then((r) => setVarieties(r.data));
    api.get("/coffee/plantation-guide").then((r) => setSteps(r.data));
  }, []);

  return (
    <div className="w-full max-w-[1400px] mx-auto p-4 md:p-6" data-testid="plantation-page">
      <div className="flex items-center gap-3 mb-6">
        <Plant size={28} weight="duotone" className="text-primary" />
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">module · plantation</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">Coffee Plantation Guide</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {varieties.map((v) => (
          <div key={v.id} className="bg-white border border-border rounded-lg overflow-hidden" data-testid={`variety-${v.id}`}>
            <div className="h-40 overflow-hidden">
              <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-5">
              <div className="font-heading font-bold text-lg">{v.name}</div>
              <div className="font-mono text-xs text-muted-foreground mt-1">Origin: {v.origin} · {v.altitude}</div>
              <p className="text-sm text-muted-foreground mt-2">{v.description}</p>
              <div className="grid grid-cols-3 gap-2 mt-3 text-xs">
                <div className="rounded-md bg-muted px-2 py-1.5"><div className="text-muted-foreground">Caffeine</div><div className="font-mono font-semibold">{v.caffeine}</div></div>
                <div className="rounded-md bg-muted px-2 py-1.5"><div className="text-muted-foreground">Share</div><div className="font-mono font-semibold">{v.global_share}%</div></div>
                <div className="rounded-md bg-muted px-2 py-1.5"><div className="text-muted-foreground">Flavor</div><div className="font-mono font-semibold truncate">{v.flavor.split(",")[0]}</div></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-heading font-bold text-xl mb-4">Cultivation Steps</h2>
      <ol className="space-y-3">
        {steps.map((s) => (
          <li key={s.step} className="bg-white border border-border rounded-lg p-5 flex gap-4" data-testid={`plantation-step-${s.step}`}>
            <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground font-heading font-bold flex items-center justify-center shrink-0">{s.step}</div>
            <div className="flex-1">
              <div className="flex items-baseline justify-between gap-3 flex-wrap">
                <div className="font-heading font-bold text-lg">{s.title}</div>
                <div className="font-mono text-xs text-muted-foreground">{s.duration}</div>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{s.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
