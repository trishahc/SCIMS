import { useState, useRef, useEffect } from "react";
import api, { formatApiError } from "../lib/api";
import { Brain, PaperPlaneTilt, User } from "@phosphor-icons/react";

const PROMPTS = [
  "Best fertilizer for shaded Arabica at 1500m altitude?",
  "How do I detect coffee berry borer early?",
  "When should I prune my coffee trees?",
  "What roast level pairs with Ethiopian Yirgacheffe?",
];

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi, I'm AgroBean, your coffee AI assistant. Ask me about farming, processing, roasting, or trading." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sid, setSid] = useState(null);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  const send = async (text) => {
    const t = (text ?? input).trim(); if (!t) return;
    setMessages((m) => [...m, { role: "user", text: t }]);
    setInput(""); setBusy(true); setErr("");
    try {
      const { data } = await api.post("/ai/chat", { message: t, session_id: sid });
      setSid(data.session_id);
      setMessages((m) => [...m, { role: "assistant", text: data.reply }]);
    } catch (e) {
      setErr(formatApiError(e?.response?.data?.detail) || e.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="w-full max-w-[1100px] mx-auto p-4 md:p-6" data-testid="chat-page">
      <div className="flex items-center gap-3 mb-6">
        <Brain size={28} weight="duotone" className="text-accent" />
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">assistant · agrobean</div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl tracking-tight">AI Coffee Assistant</h1>
        </div>
      </div>

      <div className="bg-white border border-border rounded-lg flex flex-col h-[68vh]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4" data-testid="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
              {m.role === "assistant" && (
                <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                  <Brain size={16} weight="duotone" className="text-accent" />
                </div>
              )}
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                m.role === "user" ? "bg-foreground text-background rounded-br-sm" : "bg-muted text-foreground rounded-bl-sm"
              }`}>
                {m.text}
              </div>
              {m.role === "user" && (
                <div className="h-8 w-8 rounded-full bg-foreground/10 flex items-center justify-center shrink-0">
                  <User size={16} className="text-foreground" />
                </div>
              )}
            </div>
          ))}
          {busy && <div className="text-xs font-mono text-muted-foreground">AgroBean is thinking…</div>}
          <div ref={endRef} />
        </div>

        {err && <div className="px-5 pb-2 text-sm text-destructive" data-testid="chat-error">{err}</div>}

        <div className="border-t border-border p-3">
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {PROMPTS.map((p) => (
                <button key={p} onClick={() => send(p)} data-testid={`chat-prompt-${p.slice(0, 8)}`}
                  className="text-xs bg-muted hover:bg-secondary rounded-full px-3 py-1.5 transition-colors">
                  {p}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask AgroBean…"
              className="flex-1 border border-input rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary"
              data-testid="chat-input" />
            <button disabled={busy || !input.trim()} type="submit" data-testid="chat-send"
              className="bg-primary text-primary-foreground rounded-full px-5 py-2.5 font-heading font-semibold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-50">
              <PaperPlaneTilt size={16} weight="fill" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
