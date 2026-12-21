"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { A } from "@/components/SmartLink";
import {
  CONFIG, FUNNELS, OFFERS, calendarParams, captureContact, dh, ht, newOrder, oref, payUrl, ref, store, track, withBriefAnswers,
  type Contact, type FunnelId,
} from "@/lib/funnel";

const Check = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Lock = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 9V7a5 5 0 0 1 10 0v2h1v9H4V9zm2 0h6V7a3 3 0 0 0-6 0z" fill="currentColor" /></svg>
);
const Tick = () => (
  <div className="tick"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#04200a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
);

/** Small header of the inner pages (logo only, optional note on the right). */
/** Step banner under the site-wide header (the funnels share the one ClientX header and footer). */
export function FxHeader({ children }: { funnel?: FunnelId; children?: ReactNode }) {
  return children ? <div className="fxstep"><div className="wrap">{children}</div></div> : null;
}

const WaLink = ({ text, className = "btn btn-g" }: { text: string; className?: string }) =>
  CONFIG.whatsapp ? (
    <a className={className} href={`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">Une question ? WhatsApp</a>
  ) : null;

/** The payment page redirects inside its frame: break out so the thank-you page fills the window. */
function useFrameBust() {
  useEffect(() => {
    if (self !== top) {
      try { top!.location.replace(location.href); } catch {}
    }
  }, []);
}

/* ------------------------------ calendar ------------------------------ */
export function CalendarPage({ funnel }: { funnel: FunnelId }) {
  const F = FUNNELS[funnel];
  const router = useRouter();
  const [title, setTitle] = useState<ReactNode>(null);
  const [state, setState] = useState<"init" | "cal" | "booked" | "framed" | "redirect">("init");
  const [url, setUrl] = useState("");
  const [frameId, setFrameId] = useState("");
  const [okChip, setOkChip] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // React runs effects twice in development
    ran.current = true;
    const stored = store.get<Contact>("contact") || {};
    const qp = new URLSearchParams(location.search);
    let c: Contact;
    if (funnel === "pay") {
      // The calendar only shows after the brief (or with the contact id coming from the CRM): otherwise back to the brief.
      if (!store.get("lead", "pay") && !ref()) { setState("redirect"); router.replace(F.base + "/brief" + location.search); return; }
      c = { name: ((qp.get("first_name") || "") + " " + (qp.get("last_name") || "")).trim() || stored.name || "", email: qp.get("email") || stored.email || "", whatsapp: qp.get("phone") || stored.whatsapp || "", company: stored.company };
    } else c = stored;
    const first = c.first || (c.name || "").split(" ")[0] || "";
    if (funnel === "rdv") {
      setOkChip(!!first);
      setTitle(<>{first ? first.replace(/[&<>"']/g, "") + ", c" : "C"}hoisissez votre <em className="acc">créneau</em><span className="dot">.</span></>);
    } else setTitle(first ? `Merci ${first}, votre brief est bien reçu.` : "Merci, votre brief est bien reçu.");

    if (funnel === "pay" && store.get("booked", "pay")) {
      setTitle((first ? first + ", v" : "V") + "otre séance est réservée.");
      setState("booked");
      return;
    }
    const q = withBriefAnswers(calendarParams(c), funnel, c);
    // Also in this page's own address: the CRM embed script (form_embed.js) copies the page's query string into the calendar,
    // so name, e-mail and phone are filled whichever way the calendar reads them.
    try {
      const pq = new URLSearchParams(location.search);
      q.forEach((v, k) => { if (!pq.has(k)) pq.set(k, v); });
      history.replaceState(null, "", location.pathname + "?" + pq.toString());
    } catch {}
    const base = F.booking;
    const full = base + (q.toString() ? (base.indexOf("?") >= 0 ? "&" : "?") + q.toString() : "");
    setUrl(full);
    setFrameId(base.split("/").pop()!.split("?")[0] + "_" + Date.now());
    let framed = false;
    try { framed = window.self !== window.top; } catch { framed = true; }
    if (funnel === "pay" && framed) { setState("framed"); return; }
    setState("cal");
    const sc = document.createElement("script");
    sc.src = new URL(base).origin + "/js/form_embed.js";
    document.body.appendChild(sc);
  }, [funnel, F, router]);

  // Booking finished: go to the thank-you page, which counts the conversion.
  useEffect(() => {
    let done = false;
    const onMsg = (e: MessageEvent) => {
      try {
        const d = typeof e.data === "string" ? e.data : JSON.stringify(e.data);
        if (!done && /booking-complete/i.test(d) && !(funnel === "pay" && store.get("booked", "pay"))) {
          done = true;
          if (funnel === "pay") store.set("booked", true, "pay");
          location.href = F.base + (funnel === "pay" ? "/merci-rdv" : "/merci");
        }
      } catch {}
    };
    addEventListener("message", onMsg);
    return () => removeEventListener("message", onMsg);
  }, [funnel, F]);

  const cal =
    state === "cal" ? <iframe src={url} title="Calendrier de réservation ClientX" id={frameId} scrolling="no" />
    : state === "booked" ? <div className="ph"><div><b>Votre séance est déjà réservée</b><p>La confirmation et le lien de connexion vous ont été envoyés par e-mail et sur WhatsApp.</p></div></div>
    : state === "framed" ? <div className="ph"><div><b>Calendrier ClientX</b><p>Dans cet aperçu, le calendrier s’ouvre dans un nouvel onglet. Sur le site, il s’affiche directement ici.</p><a className="btn btn-g" href={url} target="_blank" rel="noopener">Choisir mon créneau</a></div></div>
    : <div className="ph">Chargement du calendrier…</div>;

  if (funnel === "rdv")
    return (
      <main className="band"><div className="rv">
        <div className="rv-h">
          {okChip && <span className="rv-ok"><Check />Brief bien reçu</span>}
          <h1>{title ?? <>Choisissez votre <em className="acc">créneau</em><span className="dot">.</span></>}</h1>
          <p className="lead">Dernière étape : sélectionnez la date et l’heure de votre séance en visio avec un consultant.</p>
        </div>
        <div className="cal" id="cal">{cal}</div>
        <div className="assure">
          <span><Check />Séance en visio avec un consultant</span>
          <span><Check />Vous choisissez la date et l’heure</span>
          <span><Check />Confirmation par e-mail</span>
        </div>
      </div></main>
    );
  const tickSvg = <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#04200a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <main className="band"><div className="box">
      <div className="done" aria-label="Avancement">
        <span><i>{tickSvg}</i>Paiement</span>
        <span><i>{tickSvg}</i>Brief</span>
        <span className="now"><i>3</i>Créneau</span>
      </div>
      <h1>{title ?? "Merci, votre brief est bien reçu."}</h1>
      <p className="lead">Dernière étape : choisissez le créneau de votre séance. Les premières dates disponibles laissent à votre consultant le temps d’analyser votre situation.</p>
      <div className="cal" id="cal">{cal}</div>
      <p className="small" style={{ marginTop: 12 }}>Séance en visio, heure de Casablanca. La confirmation et le lien de connexion vous sont envoyés sur WhatsApp et par email.</p>
    </div></main>
  );
}


/** "While you wait" card shown under both thank-you timelines: the ClientX consultant portrait and two useful reads. */
function WhileYouWait({ funnel }: { funnel: FunnelId }) {
  const links = funnel === "rdv"
    ? [["/agents-ia", "Voir nos agents IA en action"], ["/blog", "Lire nos analyses marketing"]]
    : [["/agents-ia", "Voir nos agents IA en action"], ["/cas-d-usage", "Découvrir des cas d’usage"]];
  return (
    <div className="grain relative isolate mt-10 overflow-hidden rounded-[1.75rem] bg-[#0b0b0b] text-white" style={{ textAlign: "left" }}>
      <div className="pointer-events-none absolute -right-16 -top-20 -z-10 size-[340px] rounded-full bg-[radial-gradient(closest-side,rgba(50,220,50,0.35),transparent)]" />
      <div className="grid items-end gap-0 sm:grid-cols-[200px_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/clone/2026/02/CX-V-3-1.png" alt="" className="mx-auto h-52 w-auto object-contain object-bottom sm:h-60" />
        <div className="p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">Pendant ce temps</p>
          <p className="mt-2 text-xl font-semibold leading-snug tracking-[-0.02em]">Votre consultant prépare votre séance. Explorez ce que nous construisons pour vous.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {links.map(([h, t]) => <A key={h} href={h} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/90 transition-colors hover:bg-white hover:text-black">{t} →</A>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ thank-you pages ------------------------------ */
/** After the booking. Counted once per browser; a reload does not count again. */
export function BookingThanks({ funnel }: { funnel: FunnelId }) {
  const [first, setFirst] = useState("");
  useFrameBust();
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const c = store.get<Contact>("contact") || {};
    const f = (q.get("first_name") || (c.name || "").split(" ")[0] || "").trim();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (f && f.indexOf("{{") < 0) setFirst(f);
    if (!store.get("booking_tracked", funnel)) {
      store.set("booking_tracked", true, funnel);
      track("booking");
    }
    store.set("booked", true, funnel);
  }, [funnel]);
  const title = first ? `Merci ${first}, votre rendez-vous est confirmé.` : "Votre rendez-vous est confirmé.";
  const rdv = funnel === "rdv";
  return (
    <main className="band"><div className="box">
      <Tick />
      <h1>{title}</h1>
      <p className="lead">{rdv ? "La confirmation et le lien de connexion à la visio vous sont envoyés par e-mail. Pensez à l’ajouter à votre agenda." : "La confirmation et le lien de connexion à la visio vous sont envoyés par e-mail et sur WhatsApp. Pensez à l’ajouter à votre agenda."}</p>
      <ol className="tl">
        {rdv ? (
          <>
            <li className="done"><span className="n">✓</span><div><b>Rendez-vous confirmé</b><p>À la date et à l’heure que vous avez choisies, en visio.</p></div></li>
            <li className="now"><span className="n">2</span><div><b>Vous recevez la confirmation</b><p>Par e-mail, avec le lien de connexion à la visio.</p></div></li>
            <li><span className="n">3</span><div><b>Votre consultant prépare votre séance</b><p>Il étudie votre tunnel de vente et la place des agents IA avant le rendez-vous.</p></div></li>
            <li><span className="n">4</span><div><b>Il vous présente votre plan</b><p>En visio, au créneau que vous avez choisi.</p></div></li>
          </>
        ) : (
          <>
            <li className="done"><span className="n">✓</span><div><b>Paiement reçu</b><p>Votre séance est réglée.</p></div></li>
            <li className="done"><span className="n">✓</span><div><b>Brief envoyé</b><p>Votre consultant dispose de vos réponses.</p></div></li>
            <li className="done"><span className="n">✓</span><div><b>Rendez-vous confirmé</b><p>À la date et à l’heure que vous avez choisies, en visio.</p></div></li>
            <li className="now"><span className="n">4</span><div><b>Votre consultant prépare votre séance</b><p>Pendant 5 jours ouvrés, il étudie votre tunnel de vente et la place des agents IA.</p></div></li>
            <li><span className="n">5</span><div><b>Il vous présente votre plan</b><p>En visio, au créneau que vous avez choisi.</p></div></li>
          </>
        )}
      </ol>
      <WhileYouWait funnel={funnel} />
      <div className="cta">
        <WaLink text="Bonjour ClientX, je viens de réserver mon rendez-vous et j’ai une question." />
        <A className="btn btn-o" href="/">Retour au site ClientX</A>
      </div>
    </div></main>
  );
}

/** After the payment (the payment link redirects here). */
export function PaymentThanks() {
  const [c, setC] = useState<Contact>({});
  const [o, setO] = useState<{ name?: string; ttc?: number }>({});
  useFrameBust();
  useEffect(() => {
    captureContact("pay");
    let order = store.get<any>("order", "pay") || {};
    const fromUrl = store.get<string>("offer_url", "pay");
    if ((!order.ttc || (fromUrl && order.offer !== fromUrl)) && fromUrl === "plan") order = { ...newOrder(), status: "awaiting_payment" };
    // Return from the payment page after a successful payment: mark the order paid and send the Purchase event once.
    if (order.method === "card" && order.status !== "paid") {
      order.status = "paid";
      store.set("order", order, "pay");
      track("purchase", order);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setC(store.get<Contact>("contact") || {}); setO(order);
  }, []);
  const first = (c.name || "").split(" ")[0];
  return (
    <main className="band"><div className="box">
      <Tick />
      <h1>Merci{first ? " " + first : ""}, votre paiement est confirmé.</h1>
      <p className="lead">{o.name ? "Formule " + o.name + ". " : ""}Prochaine étape : ouvrez le message que nous vous envoyons pour remplir votre brief, puis choisir le créneau de votre séance.</p>
      <ol className="tl">
        <li className="done"><span className="n">✓</span><div><b>Paiement reçu</b><p>{o.ttc ? dh(o.ttc) + " TTC réglés. Facture envoyée par email." : "Facture envoyée par email."}</p></div></li>
        <li className="now"><span className="n">2</span><div><b>Vous recevez le lien de votre brief</b><p>Sur WhatsApp au <span>{c.whatsapp || "votre numéro"}</span> et par email à <span>{c.email || "votre adresse"}</span>, dans les prochaines minutes.</p></div></li>
        <li><span className="n">3</span><div><b>Vous remplissez le brief et choisissez votre créneau</b><p>6 minutes : votre activité, vos chiffres, vos objectifs. C’est la base du travail de votre consultant.</p></div></li>
        <li><span className="n">4</span><div><b>Votre consultant analyse votre situation</b><p>Pendant 5 jours ouvrés, il étudie votre tunnel de vente et prépare votre plan.</p></div></li>
        <li><span className="n">5</span><div><b>Il vous présente votre plan</b><p>En visio, au créneau que vous aurez choisi.</p></div></li>
      </ol>
      <WhileYouWait funnel="pay" />
      <div className="cta"><WaLink text="Bonjour ClientX, je viens de réserver ma séance et j’ai une question." /></div>
      <p className="small" style={{ marginTop: 12 }}>Le lien de votre brief est personnel : il vous est envoyé sur WhatsApp et par email. Rien d’autre à faire pour l’instant.</p>
    </div></main>
  );
}

/* ------------------------------ payment pop-up ------------------------------ */
const PayCtx = createContext<{ open: () => boolean }>({ open: () => false });
export const usePayment = () => useContext(PayCtx);

/** One click on any [data-pay] button opens the payment link in a window, without an intermediate page. */
export function PaymentProvider({ children }: { children: ReactNode }) {
  const [url, setUrl] = useState("");
  const [shown, setShown] = useState(false);
  const [spin, setSpin] = useState(true);
  const [tall, setTall] = useState(false);
  const loads = useRef(0);
  const last = useRef<HTMLElement | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const open = useCallback(() => {
    const o = OFFERS.plan;
    const order = { id: "CX" + Date.now().toString(36).toUpperCase(), offer: o.id, name: o.name, ht: Math.round(ht(o.price)), ttc: o.price, method: "card", status: "awaiting_payment", at: new Date().toISOString() };
    store.set("offer", o.id, "pay");
    store.set("order", order, "pay");
    const u = payUrl({});
    if (!u) return false;
    track("checkout", order); // Meta / Google events only: nothing is sent to Google Chat or the webhook
    last.current = document.activeElement as HTMLElement;
    loads.current = 0; setSpin(true); setTall(false); setUrl(u); setShown(true);
    document.documentElement.style.overflow = "hidden";
    return true;
  }, []);
  const close = useCallback(() => {
    setShown(false); setUrl(""); document.documentElement.style.overflow = "";
    last.current?.focus?.();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("[data-pay]");
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && open()) e.preventDefault();
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) close(); };
    document.addEventListener("click", onClick);
    addEventListener("keydown", onKey);
    addEventListener("pageshow", onShow);
    return () => { document.removeEventListener("click", onClick); removeEventListener("keydown", onKey); removeEventListener("pageshow", onShow); document.documentElement.style.overflow = ""; };
  }, [open, close]);
  useEffect(() => { if (shown) closeBtn.current?.focus(); }, [shown]);

  return (
    <PayCtx.Provider value={{ open }}>
      {children}
      <div className="modal" id="pm" hidden={!shown} role="dialog" aria-modal="true" aria-labelledby="pm-t">
        <div className="modal-bg" onClick={close} />
        <div className="modal-box">
          <div className="modal-top">
            <span className="lockt" id="pm-t"><Lock />Paiement sécurisé · <span className="pz"><img src="/fx/img/payzone.svg" alt="Payzone" /></span></span>
            <button type="button" className="x" ref={closeBtn} onClick={close} aria-label="Fermer">×</button>
          </div>
          <div className="modal-body" ref={body}>
            {spin && <div className="spin">Chargement du paiement…</div>}
            {shown && url && (
              <iframe className={tall ? "tall" : ""} src={url} title="Paiement sécurisé" allow="payment *" referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => { setSpin(false); if (++loads.current > 1) { setTall(true); if (body.current) body.current.scrollTop = 0; } }} />
            )}
          </div>
          <p className="modal-foot">Le paiement ne s’affiche pas ? <a href={url || "#"} target="_blank" rel="noopener">Ouvrir dans un nouvel onglet</a></p>
        </div>
      </div>
    </PayCtx.Provider>
  );
}

/** Order page (fallback entry, /plan-2027/commander). */
export function OrderPage() {
  const { open } = usePayment();
  const [busy, setBusy] = useState(false);
  const o = OFFERS.plan, h = ht(o.price);
  useEffect(() => { const f = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); }; addEventListener("pageshow", f); return () => removeEventListener("pageshow", f); }, []);
  return (
    <main className="band">
      <form className="co" noValidate onSubmit={(e) => { e.preventDefault(); setBusy(true); open(); setTimeout(() => setBusy(false), 800); }}>
        <div>
          <h1>Votre plan de croissance <em className="acc">2027</em><span className="dot">.</span></h1>
          <p className="lead">Payez par carte en deux minutes. Juste après, vous remplissez un court brief de 6 minutes, puis vous choisissez le créneau de votre séance.</p>
          <div className="plans" role="radiogroup" aria-label="Formule">
            <label className="plan"><span className="rec">Prix de lancement</span><input type="radio" name="offer" value="plan" defaultChecked /><div><b>Plan de croissance 2027</b><p className="d">Audit de votre tunnel + priorités et étapes pour 2027</p></div><div className="p"><s className="was">2 490 DH</s>990 DH<small>TTC · jusqu’au 31/12</small></div></label>
          </div>
          <button className="btn paybtn" type="submit" disabled={busy}>Payer {dh(o.price)} TTC</button>
          <p className="secure"><Lock />Paiement par carte bancaire, sécurisé par <span className="pz"><img src="/fx/img/payzone.svg" alt="Payzone" /></span></p>
        </div>
        <aside className="sum" aria-live="polite">
          <b style={{ fontSize: 17 }}>{o.name}</b>
          <table><tbody>
            <tr><td>Montant HT</td><td>{dh(h)}</td></tr>
            <tr><td>TVA 20 %</td><td>{dh(o.price - h)}</td></tr>
            <tr className="t"><td>Total TTC</td><td>{dh(o.price)}</td></tr>
          </tbody></table>
          <ol className="next">
            <li><span className="n">1</span><div><b>Vous remplissez votre brief</b><span>6 minutes, juste après le paiement : votre activité, vos chiffres, vos objectifs.</span></div></li>
            <li><span className="n">2</span><div><b>Vous choisissez votre créneau</b><span>Dès le brief envoyé, en visio, à l’heure qui vous convient.</span></div></li>
            <li><span className="n">3</span><div><b>Votre consultant analyse votre situation</b><span>Pendant 5 jours ouvrés, avant votre séance.</span></div></li>
            <li><span className="n">4</span><div><b>Il vous présente votre plan</b><span>En visio, au créneau que vous avez choisi.</span></div></li>
          </ol>
        </aside>
      </form>
    </main>
  );
}

/* ------------------------------ landing page behaviours ------------------------------ */
/** Sticky call-to-action on phones + videos that download only when tapped. */
export function LandingBehaviours({ pay }: { pay?: boolean }) {
  useEffect(() => {
    const st = document.getElementById("sticky");
    let queued = false, on = false;
    const run = () => {
      queued = false;
      if (!st) return;
      const h = innerHeight - 84;
      const hero = [...document.querySelectorAll<HTMLElement>(".ctas .btn, .book .btn")].find((b) => b.offsetParent) || document.querySelector<HTMLElement>(".book .btn");
      const btns = [...document.querySelectorAll<HTMLElement>(".ctas .btn, .book .btn, .pack .cta .btn, .final .btn, #brief")];
      if (!hero) return;
      const next = hero.getBoundingClientRect().bottom < 0 && !btns.some((b) => { const r = b.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < h; });
      if (next === on) return;
      on = next; st.classList.toggle("on", on); st.setAttribute("aria-hidden", on ? "false" : "true"); st.tabIndex = on ? 0 : -1;
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); run();
    const onVid = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest?.<HTMLElement>(".vid");
      if (!b) return;
      document.querySelectorAll("video").forEach((v) => v.pause());
      if (b.querySelector("video")) return;
      const v = document.createElement("video");
      v.src = b.dataset.src || ""; v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("playsinline", "");
      b.querySelectorAll(".pl,.nm").forEach((x) => x.remove());
      b.appendChild(v);
      track("video_play");
    };
    document.addEventListener("click", onVid);
    return () => { removeEventListener("scroll", queue); removeEventListener("resize", queue); document.removeEventListener("click", onVid); };
  }, [pay]);
  return null;
}
