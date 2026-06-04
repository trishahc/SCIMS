import { useEffect, useState } from "react";
import api from "../lib/api";
import { ChartBar, Cube } from "@phosphor-icons/react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";

const COLORS = ["hsl(24 85% 42%)", "hsl(201 96% 32%)", "hsl(142 50% 35%)", "hsl(43 74% 50%)", "hsl(27 87% 60%)"];

export default function Insights() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/insights/dashboard").then((r) => setData(r.data)); }, []);
  if (!data) return <div className="p-6 font-mono text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="w-full max-w-[1400px] mx-auto p-4 md:p-6" data-testid="insights-page">
      <div className="flex items-center gap-3 mb-6">
        <ChartBar size={28} weight="duotone" className="text-accent" />
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">module · data mining</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">Platform Insights</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(data.totals).map(([k, v]) => (
          <div key={k} className="bg-white border border-border rounded-lg p-4" data-testid={`insight-${k}`}>
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">{k}</div>
            <div className="font-heading font-extrabold text-3xl mt-1">{v}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4 mt-6">
        <div className="col-span-12 md:col-span-7 bg-white border border-border rounded-lg p-5">
          <h3 className="font-heading font-bold text-lg">Top farms by output</h3>
          {data.top_farms.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm font-mono text-muted-foreground">No batch data yet.</div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.top_farms} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
                  <CartesianGrid stroke="#E7E5E4" vertical={false} />
                  <XAxis dataKey="farm" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip contentStyle={{ background: "#fff", borderRadius: 8, border: "1px solid #E7E5E4", fontSize: 12 }} />
                  <Bar dataKey="weight" fill="hsl(24 85% 42%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="col-span-12 md:col-span-5 bg-white border border-border rounded-lg p-5">
          <h3 className="font-heading font-bold text-lg">Variety distribution</h3>
          {data.by_variety.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm font-mono text-muted-foreground">No variety data.</div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.by_variety} dataKey="count" nameKey="variety" outerRadius={100} label>
                    {data.by_variety.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-border rounded-lg p-5 mt-6">
        <h3 className="font-heading font-bold text-lg flex items-center gap-2"><Cube size={20} className="text-primary" /> Status breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          {data.by_status.map((s) => (
            <div key={s.status} className="rounded-md border border-border p-4">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.status}</div>
              <div className="font-heading font-bold text-2xl">{s.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
