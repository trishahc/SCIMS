import { useEffect, useState } from "react";
import api from "../lib/api";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { ChartLineUp, Sparkle } from "@phosphor-icons/react";

export default function Market() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/market/forecast?horizon=14").then((r) => setData(r.data)); }, []);
  if (!data) return <div className="p-6 font-mono text-sm text-muted-foreground">Loading…</div>;

  const merged = [
    ...data.history.map((d) => ({ date: d.date, price: d.price })),
    ...data.forecast.map((d) => ({ date: d.date, forecast: d.price })),
  ];
  const last = data.history[data.history.length - 1];
  const first = data.history[0];
  const change = (((last.price - first.price) / first.price) * 100).toFixed(2);
  const forecastEnd = data.forecast[data.forecast.length - 1];
  const forecastChange = (((forecastEnd.price - last.price) / last.price) * 100).toFixed(2);

  return (
    <div className="w-full max-w-[1400px] mx-auto p-4 md:p-6" data-testid="market-page">
      <div className="flex items-center gap-3 mb-6">
        <ChartLineUp size={28} weight="duotone" className="text-primary" />
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">module · market</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">Coffee Market Intelligence</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Stat k="Spot price" v={`$${last.price}`} sub="USD per lb" testid="stat-spot" />
        <Stat k="90-day change" v={`${change}%`} sub="Arabica" tone={parseFloat(change) >= 0 ? "up" : "down"} testid="stat-change" />
        <Stat k="14-day forecast" v={`$${forecastEnd.price}`} sub="ML projection" tone={parseFloat(forecastChange) >= 0 ? "up" : "down"} testid="stat-forecast" />
        <Stat k="Forecast Δ" v={`${forecastChange}%`} sub="vs today" tone={parseFloat(forecastChange) >= 0 ? "up" : "down"} testid="stat-forecast-delta" />
      </div>

      <div className="bg-white border border-border rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-lg">Price (USD/lb) — Historical & 14-day forecast</h2>
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Sparkle size={14} className="text-accent" /> Model: {data.model}
          </div>
        </div>
        <div className="h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={merged} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#E7E5E4" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={11} stroke="#78716C" />
              <YAxis fontSize={11} stroke="#78716C" domain={["auto", "auto"]} />
              <Tooltip contentStyle={{ background: "#fff", borderRadius: 8, border: "1px solid #E7E5E4", fontSize: 12 }} />
              <ReferenceLine x={last.date} stroke="#0369A1" strokeDasharray="4 3" label={{ value: "today", fontSize: 10, fill: "#0369A1" }} />
              <Line type="monotone" dataKey="price" stroke="hsl(24 85% 42%)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="forecast" stroke="hsl(201 96% 32%)" strokeDasharray="5 5" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-6 mt-3 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-1.5"><span className="h-1 w-6 bg-primary inline-block" /> historical</div>
          <div className="flex items-center gap-1.5"><span className="h-1 w-6 bg-accent inline-block" style={{ borderTop: "2px dashed #0369A1", height: 0 }} /> ML forecast</div>
          <div>slope/day: {data.slope_per_day}</div>
        </div>
      </div>
    </div>
  );
}

function Stat({ k, v, sub, tone, testid }) {
  const color = tone === "up" ? "text-emerald-700" : tone === "down" ? "text-rose-700" : "text-foreground";
  return (
    <div className="bg-white border border-border rounded-lg p-4" data-testid={testid}>
      <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">{k}</div>
      <div className={`font-heading font-extrabold text-2xl mt-1 ${color}`}>{v}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>
    </div>
  );
}
