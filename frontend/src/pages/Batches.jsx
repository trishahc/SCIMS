import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { formatApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Cube, Plant, GearSix, Storefront, Plus } from "@phosphor-icons/react";

export default function Batches() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [farms, setFarms] = useState([]);
  const [err, setErr] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ farm_id: "", variety: "Arabica", weight_kg: 100, harvest_date: new Date().toISOString().slice(0, 10), notes: "" });
  const [showFarm, setShowFarm] = useState(false);
  const [farm, setFarm] = useState({ name: "", location: "", altitude_m: 1500, variety: "Arabica", size_hectares: 2 });
  const [actionForm, setActionForm] = useState(null); // { type, batch_id, ... }

  const load = async () => {
    try {
      const [b, f] = await Promise.all([api.get("/batches"), api.get("/farms")]);
      setBatches(b.data); setFarms(f.data);
      if (f.data.length && !form.farm_id) setForm((s) => ({ ...s, farm_id: f.data[0].id }));
    } catch (e) { setErr(formatApiError(e?.response?.data?.detail) || e.message); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const createFarm = async (e) => {
    e.preventDefault(); setErr("");
    try { await api.post("/farms", farm); setShowFarm(false); await load(); }
    catch (e) { setErr(formatApiError(e?.response?.data?.detail) || e.message); }
  };
  const createBatch = async (e) => {
    e.preventDefault(); setErr("");
    try { await api.post("/batches", form); setShowCreate(false); await load(); }
    catch (e) { setErr(formatApiError(e?.response?.data?.detail) || e.message); }
  };
  const submitAction = async (e) => {
    e.preventDefault(); setErr("");
    try {
      if (actionForm.type === "process") {
        await api.post(`/batches/${actionForm.batch_id}/process`, {
          method: actionForm.method, roast_level: actionForm.roast_level,
          moisture_pct: Number(actionForm.moisture_pct), notes: actionForm.notes,
        });
      } else {
        await api.post(`/batches/${actionForm.batch_id}/trade`, {
          buyer_name: actionForm.buyer_name, price_per_kg: Number(actionForm.price_per_kg),
          quantity_kg: Number(actionForm.quantity_kg), notes: actionForm.notes,
        });
      }
      setActionForm(null); await load();
    } catch (e) { setErr(formatApiError(e?.response?.data?.detail) || e.message); }
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto p-4 md:p-6" data-testid="batches-page">
      <div className="flex items-center gap-3 mb-6">
        <Cube size={28} weight="duotone" className="text-primary" />
        <div className="flex-1">
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">module · batches</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">Coffee Batches</h1>
        </div>
        {user.role === "farmer" && (
          <div className="flex gap-2">
            <button onClick={() => setShowFarm(true)} data-testid="add-farm-btn" className="border border-border rounded-full px-4 py-2 text-sm font-heading font-semibold hover:bg-muted inline-flex items-center gap-1.5">
              <Plant size={14} /> New farm
            </button>
            <button onClick={() => setShowCreate(true)} disabled={!farms.length} data-testid="add-batch-btn"
              className="bg-primary text-primary-foreground rounded-full px-4 py-2 text-sm font-heading font-semibold inline-flex items-center gap-1.5 disabled:opacity-50">
              <Plus size={14} /> New batch
            </button>
          </div>
        )}
      </div>

      {user.role === "farmer" && farms.length > 0 && (
        <div className="bg-white border border-border rounded-lg p-4 mb-4">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-2">Your farms</div>
          <div className="flex flex-wrap gap-2">
            {farms.map((f) => (
              <div key={f.id} className="rounded-md border border-border bg-muted/30 px-3 py-1.5 text-sm" data-testid={`farm-${f.id}`}>
                <span className="font-heading font-semibold">{f.name}</span>
                <span className="font-mono text-xs text-muted-foreground"> · {f.location} · {f.altitude_m}m · {f.size_hectares}ha</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {err && <div className="mb-4 text-sm text-destructive bg-destructive/5 border border-destructive/20 rounded-md p-2.5" data-testid="batches-error">{err}</div>}

      {batches.length === 0 ? (
        <div className="bg-white border border-border rounded-lg p-10 text-center text-sm text-muted-foreground" data-testid="empty-batches">
          No batches yet. {user.role === "farmer" ? "Create your first farm and batch above." : "Ask a farmer to log a batch."}
        </div>
      ) : (
        <div className="bg-white border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="text-left p-3">Batch</th><th className="text-left p-3">Variety</th><th className="text-left p-3">Farm</th><th className="text-left p-3">Weight</th><th className="text-left p-3">Status</th><th className="text-right p-3">Actions</th></tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id} className="border-t border-border hover:bg-muted/40" data-testid={`batch-row-${b.id}`}>
                  <td className="p-3 font-mono font-semibold">{b.id}</td>
                  <td className="p-3 capitalize">{b.variety}</td>
                  <td className="p-3">{b.farm_name}</td>
                  <td className="p-3 font-mono">{b.weight_kg} kg</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs uppercase tracking-wider">{b.status}</span></td>
                  <td className="p-3 text-right space-x-2">
                    <Link to={`/passport/${b.id}`} target="_blank" className="text-xs underline" data-testid={`passport-${b.id}`}>Passport</Link>
                    <Link to="/trace" onClick={() => navigator.clipboard?.writeText(b.id)} className="text-xs underline">Trace</Link>
                    {user.role === "processor" && (
                      <button onClick={() => setActionForm({ type: "process", batch_id: b.id, method: "Washed", roast_level: "Medium", moisture_pct: 11, notes: "" })}
                        data-testid={`process-${b.id}`} className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full"><GearSix size={12} /> Process</button>
                    )}
                    {user.role === "trader" && (
                      <button onClick={() => setActionForm({ type: "trade", batch_id: b.id, buyer_name: "", price_per_kg: 6, quantity_kg: b.weight_kg, notes: "" })}
                        data-testid={`trade-${b.id}`} className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full"><Storefront size={12} /> Trade</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showFarm && (
        <Modal onClose={() => setShowFarm(false)} title="Create Farm">
          <form onSubmit={createFarm} className="space-y-3" data-testid="create-farm-form">
            <Input label="Name" value={farm.name} onChange={(v) => setFarm({ ...farm, name: v })} testid="farm-name" />
            <Input label="Location" value={farm.location} onChange={(v) => setFarm({ ...farm, location: v })} testid="farm-location" />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Altitude (m)" type="number" value={farm.altitude_m} onChange={(v) => setFarm({ ...farm, altitude_m: Number(v) })} testid="farm-altitude" />
              <Input label="Size (ha)" type="number" value={farm.size_hectares} onChange={(v) => setFarm({ ...farm, size_hectares: Number(v) })} testid="farm-size" />
            </div>
            <Select label="Variety" value={farm.variety} onChange={(v) => setFarm({ ...farm, variety: v })} options={["Arabica", "Robusta", "Liberica"]} testid="farm-variety" />
            <button className="w-full bg-primary text-primary-foreground rounded-full px-4 py-2.5 font-heading font-semibold" data-testid="farm-submit">Create farm</button>
          </form>
        </Modal>
      )}

      {showCreate && (
        <Modal onClose={() => setShowCreate(false)} title="Log New Batch">
          <form onSubmit={createBatch} className="space-y-3" data-testid="create-batch-form">
            <Select label="Farm" value={form.farm_id} onChange={(v) => setForm({ ...form, farm_id: v })} options={farms.map((f) => ({ value: f.id, label: f.name }))} testid="batch-farm" />
            <Select label="Variety" value={form.variety} onChange={(v) => setForm({ ...form, variety: v })} options={["Arabica", "Robusta", "Liberica"]} testid="batch-variety" />
            <Input label="Weight (kg)" type="number" value={form.weight_kg} onChange={(v) => setForm({ ...form, weight_kg: Number(v) })} testid="batch-weight" />
            <Input label="Harvest date" type="date" value={form.harvest_date} onChange={(v) => setForm({ ...form, harvest_date: v })} testid="batch-date" />
            <Input label="Notes" value={form.notes} onChange={(v) => setForm({ ...form, notes: v })} testid="batch-notes" />
            <button className="w-full bg-primary text-primary-foreground rounded-full px-4 py-2.5 font-heading font-semibold" data-testid="batch-submit">Log batch</button>
          </form>
        </Modal>
      )}

      {actionForm && (
        <Modal onClose={() => setActionForm(null)} title={actionForm.type === "process" ? `Process batch ${actionForm.batch_id}` : `Trade batch ${actionForm.batch_id}`}>
          <form onSubmit={submitAction} className="space-y-3" data-testid="action-form">
            {actionForm.type === "process" ? (
              <>
                <Select label="Method" value={actionForm.method} onChange={(v) => setActionForm({ ...actionForm, method: v })} options={["Washed", "Natural", "Honey"]} testid="proc-method" />
                <Select label="Roast level" value={actionForm.roast_level} onChange={(v) => setActionForm({ ...actionForm, roast_level: v })} options={["Light", "Medium", "Medium-Dark", "Dark"]} testid="proc-roast" />
                <Input label="Moisture %" type="number" value={actionForm.moisture_pct} onChange={(v) => setActionForm({ ...actionForm, moisture_pct: v })} testid="proc-moisture" />
                <Input label="Notes" value={actionForm.notes} onChange={(v) => setActionForm({ ...actionForm, notes: v })} testid="proc-notes" />
              </>
            ) : (
              <>
                <Input label="Buyer name" value={actionForm.buyer_name} onChange={(v) => setActionForm({ ...actionForm, buyer_name: v })} testid="trade-buyer" />
                <Input label="Price per kg (USD)" type="number" value={actionForm.price_per_kg} onChange={(v) => setActionForm({ ...actionForm, price_per_kg: v })} testid="trade-price" />
                <Input label="Quantity (kg)" type="number" value={actionForm.quantity_kg} onChange={(v) => setActionForm({ ...actionForm, quantity_kg: v })} testid="trade-qty" />
                <Input label="Notes" value={actionForm.notes} onChange={(v) => setActionForm({ ...actionForm, notes: v })} testid="trade-notes" />
              </>
            )}
            <button className="w-full bg-primary text-primary-foreground rounded-full px-4 py-2.5 font-heading font-semibold" data-testid="action-submit">Add to chain</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose} data-testid="modal-overlay">
      <div className="bg-white rounded-2xl border border-border w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="font-heading font-bold text-xl mb-4">{title}</div>
        {children}
      </div>
    </div>
  );
}
function Input({ label, value, onChange, type = "text", testid }) {
  return (
    <label className="block">
      <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">{label}</div>
      <input type={type} required value={value} onChange={(e) => onChange(e.target.value)} data-testid={testid}
        className="w-full border border-input rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary" />
    </label>
  );
}
function Select({ label, value, onChange, options, testid }) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <label className="block">
      <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1.5">{label}</div>
      <select value={value} onChange={(e) => onChange(e.target.value)} data-testid={testid}
        className="w-full border border-input rounded-md px-3 py-2.5">
        {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
