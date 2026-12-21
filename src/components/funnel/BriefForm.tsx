"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  FUNNELS, PAY_SCREENS, RDV_SCREENS, captureContact, oref, ref, scoreLead, send, store, track,
  type Contact, type Field, type FunnelId,
} from "@/lib/funnel";

type Data = Record<string, any>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function errorText(f: Field, funnel: FunnelId) {
  if (f.type === "check") return "Choisissez au moins une option.";
  if (f.type === "email") return "Indiquez un e-mail valide.";
  if (f.type === "tel") return funnel === "rdv" ? "Indiquez un numéro valide, avec l’indicatif." : "Indiquez un numéro WhatsApp valide.";
  return "Ce champ est requis.";
}

/**
 * The brief (4 steps on the appointment funnel, 3 after payment on the payment funnel).
 * Same questions, answers, scoring and webhook payload as the former static pages.
 */
export function BriefForm({ funnel }: { funnel: FunnelId }) {
  const F = FUNNELS[funnel];
  const screens = funnel === "rdv" ? RDV_SCREENS : PAY_SCREENS;
  const router = useRouter();
  const [data, setData] = useState<Data>({});
  const [cur, setCur] = useState(0);
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [paid, setPaid] = useState("");
  const started = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  // Everything that depends on the browser (memory, URL) is read after mount, on each visit.
  useEffect(() => {
    if (funnel === "pay") {
      ref();
      oref(); // keep ?cid= and ?oid= in the session (link received from the CRM)
      captureContact("pay");
    }
    const saved = store.get<Contact>("contact") || {};
    let d: Data = { ...(store.get<Data>("brief", funnel) || {}) };
    if (funnel === "rdv") {
      d = { first_name: saved.first || (saved.name || "").split(" ")[0] || "", last_name: saved.last || (saved.name || "").split(" ").slice(1).join(" "), email: saved.email || "", phone: saved.whatsapp || "", company: saved.company || "", ...d };
    } else {
      d.offer = store.get<string>("offer_url", funnel) || store.get<any>("order", funnel)?.offer || store.get<string>("offer", funnel) || "";
      // Return from the payment link: ?paid=1 counts the purchase once
      if (new URLSearchParams(location.search).get("paid") === "1") {
        const order = store.get<any>("order", funnel) || {};
        if (order.ttc && order.status !== "paid") {
          order.status = "paid";
          store.set("order", order, funnel);
          track("purchase", order);
        }
        const first = (saved.name || "").split(" ")[0];
        setPaid((first ? "Merci " + first + ", votre" : "Votre") + " paiement est bien reçu.");
      }
    }
    let step = Math.min(store.get<number>("brief_step", funnel) || 0, screens.length - 1);
    // Resume link (reminder sent by the CRM): ?step=N&cid=...&first_name=...&sector=... -> prefill the answers and open the step after N.
    // step = number of steps already submitted (1 to 3). Works from any browser: the CRM contact is the source of truth.
    if (funnel === "rdv") {
      try {
        const q = new URLSearchParams(location.search), n = parseInt(q.get("step") || "", 10);
        if (n >= 1) {
          const norm = (v: string) => v.replace(/[\[\]"]/g, "").trim();
          screens.slice(0, 3).forEach((sc) => sc.fields.forEach((f) => {
            let v = q.get(f.id);
            if (v === null || !norm(v)) return;
            if (f.id === "phone") v = (/^\s/.test(v) ? "+" : "") + norm(v);
            const opts = f.opts || [];
            if (f.type === "radio") {
              const t = norm(v).toLowerCase();
              const ex = opts.find((o) => o.toLowerCase() === t) || [...opts].sort((a, b) => b.length - a.length).find((o) => t.indexOf(o.toLowerCase()) >= 0);
              if (ex) d[f.id] = ex;
            } else if (f.type === "check") {
              let t = v.toLowerCase();
              const got: string[] = [];
              [...opts].sort((a, b) => b.length - a.length).forEach((o) => { if (t.indexOf(o.toLowerCase()) >= 0) { got.push(o); t = t.split(o.toLowerCase()).join(" "); } });
              d[f.id] = opts.filter((o) => got.includes(o));
            } else d[f.id] = norm(v);
          }));
          ref(); // keeps ?cid= (the CRM contact id) for the final webhook before the address is cleaned
          step = Math.max(0, Math.min(n, screens.length - 1));
          store.set("brief", d, funnel); store.set("brief_step", step, funnel);
          history.replaceState(null, "", location.pathname + "#brief"); // no personal data left in the address bar
        }
      } catch {}
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(d); setCur(step); setReady(true);
  }, [funnel, screens.length]);

  const screen = screens[cur];
  const last = cur === screens.length - 1;
  const set = (id: string, v: unknown) => {
    setData((p) => {
      const n = { ...p, [id]: v };
      store.set("brief", n, funnel);
      return n;
    });
    setBad((b) => (b[id] ? { ...b, [id]: false } : b));
  };

  function check() {
    const nb: Record<string, boolean> = {};
    let first = "";
    screen.fields.forEach((f) => {
      if (f.showIf && !f.showIf(data)) return;
      const v = data[f.id];
      let ok = !f.req || (Array.isArray(v) ? v.length > 0 : !!v);
      if (ok && v && f.type === "email") ok = EMAIL.test(v);
      if (ok && v && f.type === "tel") ok = /^\+?\d{9,15}$/.test(String(v).replace(/[\s.-]/g, ""));
      if (!ok) { nb[f.id] = true; if (!first) first = f.id; }
    });
    setBad(nb);
    if (first) {
      const el = root.current?.querySelector<HTMLElement>(`[data-f="${first}"]`);
      el?.querySelector<HTMLElement>("input,textarea")?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    return !first;
  }
  const top = () => (funnel === "rdv" ? document.getElementById("brief")?.scrollIntoView({ behavior: "smooth", block: "start" }) : window.scrollTo({ top: 0, behavior: "smooth" }));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!check()) return;
    if (!last) {
      // Every step but the last: GTM event + save the answers so far in the CRM contact (never blocks the visitor for more than 6 s).
      // The payment brief starts at "Entreprise", which is step 2 of the CRM mapping (the contact was captured before payment).
      const stepNo = funnel === "rdv" ? cur + 1 : cur + 2;
      track("brief_step_" + stepNo);
      const contact = store.get<Contact>("contact") || {};
      const names = String(contact.name || "").trim().split(/\s+/).filter(Boolean);
      const soFar: Data = funnel === "rdv" ? data : { first_name: contact.first || names[0] || "", last_name: contact.last || names.slice(1).join(" "), email: contact.email || "", phone: contact.whatsapp || "", company: contact.company || "", ...data };
      const dry = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]dry=1/.test(location.search);
      setBusy(true);
      const call = fetch("/api/step", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: stepNo, funnel, lead: soFar, utm: store.get("utm") || {}, dry }) })
        .then((r) => r.json())
        .then((j) => { if (j?.contact_id) { store.set("contact_id", j.contact_id, funnel); try { if (!ref()) sessionStorage.setItem("cx_cid", j.contact_id); } catch {} } })
        .catch(() => {});
      Promise.race([call, new Promise((r) => setTimeout(r, 6000))]).then(() => { setBusy(false); setCur(cur + 1); store.set("brief_step", cur + 1, funnel); top(); });
      return;
    }
    const q = scoreLead(data);
    setBusy(true);
    let lead: Data;
    if (funnel === "rdv") {
      const contact: Contact = { name: (data.first_name + " " + data.last_name).trim(), first: data.first_name, last: data.last_name, email: data.email, whatsapp: data.phone, company: data.company || "" };
      store.set("contact", contact);
      lead = { ...data, contact, leadScore: q.score, tags: q.tags, submittedAt: new Date().toISOString() };
    } else {
      const contact = store.get<Contact>("contact") || {};
      const names = String(contact.name || "").trim().split(/\s+/).filter(Boolean);
      lead = { first_name: contact.first || names[0] || "", last_name: contact.last || names.slice(1).join(" "), email: contact.email || "", phone: contact.whatsapp || "", company: contact.company || "", ...data, ref: ref(), oid: oref(), contact, leadScore: q.score, tags: q.tags, submittedAt: new Date().toISOString() };
    }
    store.set("lead", lead, funnel);
    store.set("brief_step", 0, funnel);
    send(F, "brief_complete", { cid: ref() || store.get<string>("contact_id", funnel) || "", contact_id: ref() || store.get<string>("contact_id", funnel) || "", oid: oref(), lead }).then(() => {
      if (funnel === "rdv") {
        const p = new URLSearchParams();
        [["first_name", data.first_name], ["last_name", data.last_name], ["email", data.email], ["phone", data.phone]].forEach(([k, v]) => v && p.set(k, v));
        router.push(F.base + "/rdv" + (p.toString() ? "?" + p.toString() : ""));
      } else router.push(F.base + "/rdv");
    });
  }

  const renderField = (f: Field) => {
    if (f.showIf && !f.showIf(data)) return null;
    const v = data[f.id];
    const id = `bf-${funnel}-${f.id}`;
    const isGroup = f.type === "radio" || f.type === "check";
    return (
      <div key={f.id} className={"fld" + (bad[f.id] ? " bad" : "")} data-f={f.id}>
        <label className="q" id={isGroup ? "l-" + id : undefined} htmlFor={isGroup ? undefined : id}>
          {f.label}
          {f.hint && <> <span className="hint">({f.hint})</span></>}
          {!f.req && <> <span className="hint">(facultatif)</span></>}
        </label>
        {isGroup ? (
          <div className="opts" role={f.type === "radio" ? "radiogroup" : "group"} aria-labelledby={"l-" + id}>
            {f.opts!.map((o) => {
              const on = f.type === "radio" ? v === o : (v || []).includes(o);
              return (
                <label className="opt" key={o}>
                  <input type={f.type === "radio" ? "radio" : "checkbox"} name={f.id} value={o} checked={!!on}
                    onChange={() => set(f.id, f.type === "radio" ? o : on ? (v as string[]).filter((x) => x !== o) : [...(v || []), o])} />
                  {o}
                </label>
              );
            })}
          </div>
        ) : f.type === "area" ? (
          <>
            <textarea id={id} name={f.id} maxLength={f.max} value={v || ""} onChange={(e) => set(f.id, e.target.value)} />
            <p className="count"><span>{(v || "").length}</span> / {f.max}</p>
          </>
        ) : (
          <input id={id} name={f.id} type={f.type} autoComplete={f.ac} inputMode={f.type === "tel" ? "tel" : undefined} placeholder={f.ph}
            value={v || ""} onChange={(e) => set(f.id, e.target.value)} />
        )}
        <p className="err">{errorText(f, funnel)}</p>
      </div>
    );
  };
  const fields = screen.fields.filter((f) => !f.showIf || f.showIf(data));
  const body: React.ReactNode[] = [];
  for (let i = 0; i < fields.length; i++) {
    if (fields[i].half) {
      const pair = [fields[i]];
      while (fields[i + 1]?.half) pair.push(fields[++i]);
      body.push(<div className="two" key={"two" + i}>{pair.map(renderField)}</div>);
    } else body.push(renderField(fields[i]));
  }

  const steps = (
    <div className="steps">
      {screens.map((x, j) => <span key={x.id} className={j === cur ? "on" : j < cur ? "done" : ""}>{j < cur ? "✓ " : ""}{x.step}</span>)}
    </div>
  );
  const bar = <div className="prog" aria-hidden="true"><i style={{ width: ((funnel === "rdv" ? cur + 1 : cur) / screens.length) * 100 + "%" }} /></div>;
  const actions = (
    <div className="actions">
      <button type="button" className="btn btn-o" style={{ visibility: cur ? "visible" : "hidden" }} disabled={busy}
        onClick={() => { if (cur) { setCur(cur - 1); store.set("brief_step", cur - 1, funnel); top(); } }}>← Retour</button>
      <button type="submit" className={"btn " + (funnel === "rdv" ? "btn-g" : "btn-p")} disabled={busy}>
        {busy ? (funnel === "rdv" ? "Envoi en cours…" : "Envoi…") : last ? (funnel === "rdv" ? "Envoyer et choisir mon créneau →" : "Envoyer mon brief et choisir mon créneau →") : "Continuer →"}
      </button>
    </div>
  );
  const onFocus = () => { if (!started.current) { started.current = true; track("brief_start"); } };

  if (funnel === "rdv")
    return (
      <div className="bezel bf-card" ref={root}><div className="in">
        <div className="bf-top"><span>Brief confidentiel</span><span><b>{cur + 1}</b> / {screens.length}</span></div>
        {bar}{steps}
        <form noValidate onSubmit={submit} onFocus={onFocus} style={{ opacity: ready ? 1 : 0.4 }}>
          <div aria-live="polite"><div className="screen"><h3>{screen.title}</h3><p className="small">{screen.sub}</p>{body}</div></div>
          {actions}
        </form>
        <p className="bf-foot">Environ 5 minutes · aucun paiement</p>
      </div></div>
    );
  return (
    <div ref={root}>
      {paid && <span className="eyebrow" style={{ marginBottom: 14 }}>{paid}</span>}
      <h1>Votre <em className="acc">brief</em><span className="dot">.</span></h1>
      <p className="lead">6 minutes pour que votre consultant prépare votre séance. Des ordres de grandeur suffisent. Vous choisirez votre créneau juste après.</p>
      <div style={{ marginTop: 22 }}>{bar}</div>
      {steps}
      <div className="bezel" style={{ marginTop: 22 }}>
        <form className="in" noValidate onSubmit={submit} onFocus={onFocus} style={{ opacity: ready ? 1 : 0.4 }}>
          <div aria-live="polite"><div className="screen"><h2>{screen.title}</h2><p className="small">{screen.sub}</p>{body}</div></div>
          {actions}
        </form>
      </div>
      <p className="small" style={{ marginTop: 12 }}>Vos réponses sont confidentielles et servent uniquement à préparer votre séance.</p>
    </div>
  );
}
