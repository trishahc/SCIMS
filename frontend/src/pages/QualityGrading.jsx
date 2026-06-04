import { useState } from "react";
import api, { formatApiError } from "../lib/api";
import { Brain } from "@phosphor-icons/react";

const FIELDS = [
  ["altitude_m", "Altitude (m)", "number", 1500],
  ["moisture_pct", "Moisture %", "number", 11],
  ["defects_per_300g", "Defects / 300g", "number", 4],
  ["aroma", "Aroma (1-10)", "number", 8],
  ["acidity", "Acidity (1-10)", "number", 7],
  ["body", "Body (1-10)", "number", 7],
  ["sweetness", "Sweetness (1-10)", "number", 8],
];

export default function QualityGrading() {
  const [form, setForm] = useState({
    variety: "Arabica", altitude_m: 1500, moisture_pct: 11,
    defects_per_300g: 4, aroma: 8, acidity: 7, body: 7, sweetness: 8,
  });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const change = (k) => (e) => setForm({ ...form, [k]: e.target.type === "number" ? Number(e.target.value) : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(""); setResult(null);
    try {
      const { data } = await api.post("/ai/quality-grade", form);
      setResult(data);
    } catch (e) {
      setErr(formatApiError(e?.response?.data?.detail) || e.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto p-4 md:p-6" data-testid="grading-page">
      <div className="flex items-center gap-3 mb-6">
        <Brain size={28} weight="duotone" className="text-accent" />
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">module · ai grading</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">SCA-Style Quality Score</h1>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <form onSubmit={submit} className="col-span-12 lg:col-span-5 bg-white border border-border rounded-lg p-5 space-y-3" data-testid="grading-form">
          <label>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">Variety</div>
            <select value={form.variety} onChange={change("variety")} data-testid="grading-variety"
              className="w-full border border-input rounded-md px-3 py-2.5">
              <option>Arabica</option><option>Robusta</option><option>Liberica</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {FIELDS.map(([k, label]) => (
              <label key={k}>
                <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">{label}</div>
                <input type="number" step="any" value={form[k]} onChange={change(k)} data-testid={`grading-${k}`}
                  className="w-full border border-input rounded-md px-3 py-2.5" />
              </label>
            ))}
          </div>
          {err && <div className="text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md p-2.5" data-testid="grading-error">{err}</div>}
          <button disabled={busy} type="submit" data-testid="grading-submit"
            className="w-full bg-primary text-primary-foreground rounded-full px-4 py-2.5 font-heading font-semibold hover:opacity-90 disabled:opacity-50">
            {busy ? "Grading…" : "Run AI grading"}
          </button>
        </form>

        <div className="col-span-12 lg:col-span-7 bg-white border border-border rounded-lg p-6" data-testid="grading-result">
          {!result ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground font-mono">
              Submit the form to receive an AI-augmented score.
            </div>
          ) : (
            <div>
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">Result</div>
              <div className="flex items-baseline gap-4 mt-2">
                <span className="font-heading font-extrabold text-6xl text-primary tracking-tighter">{result.score}</span>
                <span className="font-mono text-sm text-muted-foreground">/ 100</span>
              </div>
              <div className="mt-2 inline-block px-3 py-1 rounded-full bg-accent/10 text-accent font-heading font-semibold text-sm" data-testid="grading-grade">{result.grade}</div>

              <h3 className="font-heading font-bold mt-6">AI Tasting Notes</h3>
              <p className="text-sm text-muted-foreground mt-2 whitespace-pre-line leading-relaxed" data-testid="grading-ai-notes">{result.ai_notes}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-6">
                {Object.entries(result.input).filter(([k]) => !["variety"].includes(k)).map(([k, v]) => (
                  <div key={k} className="rounded-md border border-border p-2.5 bg-muted/30">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{k.replace(/_/g, " ")}</div>
                    <div className="font-mono text-sm font-semibold">{String(v)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
