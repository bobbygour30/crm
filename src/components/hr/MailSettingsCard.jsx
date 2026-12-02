// src/components/hr/MailSettingsCard.jsx — My HR › Settings: the company mailbox every CRM e-mail is sent from
import { useEffect, useState } from "react";
import { FaEnvelope, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { Btn, Card, Notice, inputCls } from "./ui";

const API = import.meta.env.VITE_BACKEND_URL;
const call = async (path, opts = {}) => {
  const res = await fetch(`${API}/api/mail${path}`, { ...opts, headers: { Authorization: `Bearer ${localStorage.getItem("token")}`, ...(opts.body ? { "Content-Type": "application/json" } : {}) } });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error([d.error, d.hint].filter(Boolean).join(" — ") || `Server error ${res.status}`); throw e; }
  return d;
};

export default function MailSettingsCard() {
  const [s, setS] = useState(null);
  const [to, setTo] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { call("/status").then(setS).catch((e) => setMsg({ kind: "error", text: e.message })); }, []);
  const test = async () => {
    if (busy) return; setBusy(true); setMsg(null);
    try { const r = await call("/test", { method: "POST", body: JSON.stringify({ to }) }); setMsg({ kind: "ok", text: `Test e-mail sent from ${r.from} to ${r.to}${r.cc?.length ? ` (CC ${r.cc.join(", ")})` : ""}. Check the inbox (and spam).` }); }
    catch (e) { setMsg({ kind: "error", text: e.message }); } finally { setBusy(false); }
  };
  return (
    <Card title={<span className="flex items-center gap-2"><FaEnvelope className="text-indigo-600" /> E-mail (all CRM mails)</span>}>
      {!s ? <p className="text-sm text-gray-500">Loading…</p> : (
        <div className="space-y-3 text-sm" data-mail-status>
          <div className="flex items-center gap-2">{s.usingNewMailbox ? <FaCheckCircle className="text-emerald-600" /> : <FaExclamationTriangle className="text-amber-600" />}
            <span>{s.usingNewMailbox ? <>Sending from <b>{s.from}</b></> : s.configured ? <>Still sending from the old account <b>{s.from}</b></> : <>Not set up yet</>}</span></div>
          <dl className="grid grid-cols-[150px_1fr] gap-y-1">
            <dt className="text-gray-500">From</dt><dd>{s.wantedFrom}</dd>
            <dt className="text-gray-500">CC on every mail</dt><dd>{s.cc || "—"}</dd>
            <dt className="text-gray-500">Mail provider</dt><dd>{s.provider} <span className="text-xs text-gray-500">({s.detectedBy})</span></dd>
            <dt className="text-gray-500">Server</dt><dd>{s.host}:{s.port}</dd>
          </dl>
          {s.note && <Notice kind="warn">{s.note}</Notice>}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
            <input aria-label="Send a test e-mail to" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Send a test e-mail to…" className={`${inputCls()} max-w-xs`} />
            <Btn onClick={test} disabled={busy || !to}><FaEnvelope /> {busy ? "Sending…" : "Send test e-mail"}</Btn>
          </div>
        </div>
      )}
      {msg && <div className="mt-3"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
    </Card>
  );
}
