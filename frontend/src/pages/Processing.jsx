import { useEffect, useState } from "react";
import api from "../lib/api";
import { GearSix, Flask, Drop, Sun, Cube, Funnel, Fire, Package } from "@phosphor-icons/react";

const ICONS = { GearSix, Flask: Flask, Flask, Drop, Sun, Cube, Funnel, Fire, Package };

export default function Processing() {
  const [steps, setSteps] = useState([]);
  useEffect(() => { api.get("/coffee/processing-guide").then((r) => setSteps(r.data)); }, []);
  return (
    <div className="w-full max-w-[1400px] mx-auto p-4 md:p-6" data-testid="processing-page">
      <div className="flex items-center gap-3 mb-6">
        <GearSix size={28} weight="duotone" className="text-primary" />
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">module · processing</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">Bean Processing Pipeline</h1>
        </div>
      </div>
      <div className="relative pl-6">
        <div className="absolute top-0 bottom-0 left-2.5 w-px bg-border" />
        <div className="space-y-4">
          {steps.map((s) => {
            const Icon = ICONS[s.icon] || GearSix;
            return (
              <div key={s.step} className="relative bg-white border border-border rounded-lg p-5" data-testid={`processing-step-${s.step}`}>
                <div className="absolute -left-[26px] top-5 h-5 w-5 rounded-full bg-primary border-4 border-background" />
                <div className="flex items-center gap-3">
                  <Icon size={22} weight="duotone" className="text-accent" />
                  <div className="font-heading font-bold text-lg">Stage {s.step} · {s.title}</div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 ml-9">{s.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
