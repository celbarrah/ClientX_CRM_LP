// Copy of finished briefs / demo requests into the team's Google Sheet (Apps Script web app, see /sheet/apps-script-multi.gs).
// Server side only: BRIEF_SHEET_URL contains the shared key (https://script.google.com/macros/s/.../exec?key=...), it never reaches the browser.
// The Apps Script upserts one row per contact (same e-mail / contact id updates the row); `tab` picks the sheet tab, a missing tab is created.
import type { Env } from "./market";

/** Resolves when the sheet answered (or failed): never throws, never blocks the lead. */
export async function toSheet(env: Env, payload: Record<string, unknown>, tab?: string): Promise<{ ok: boolean }> {
  const base = (env.BRIEF_SHEET_URL || "").trim();
  if (!base) return { ok: false };
  try {
    const url = base + (tab ? (base.includes("?") ? "&" : "?") + "tab=" + encodeURIComponent(tab) : "");
    // text/plain avoids a CORS preflight on Apps Script; the script reads the JSON from the body either way.
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow" });
    // Apps Script answers HTTP 200 even when it refuses ({ok:false,error:"unauthorized"}): read the body.
    const j = (await r.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!r.ok || !j?.ok) console.error("[sheet] refused:", r.status, j?.error ?? "no answer");
    return { ok: r.ok && j?.ok === true };
  } catch (e) {
    console.error("[sheet] copy failed:", e instanceof Error ? e.message : e);
    return { ok: false };
  }
}
