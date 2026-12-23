// Failed CRM / sheet / chat writes go to the server logs (Cloudflare → Functions logs). No secrets, no memory store.
export interface SyncErrorInput {
  step: string;
  target: "CRM" | "SHEET" | "WORKFLOW" | "CHAT";
  email?: string | null | undefined;
  phone?: string | null | undefined;
  contactId?: string | null | undefined;
  message: string;
  payloadSummary?: Record<string, string> | null | undefined;
}

export function recordSyncError(i: SyncErrorInput): void {
  console.error(`[brief] [${i.target}] ${i.step} — ${i.contactId || "sans fiche"} : ${i.message}`);
}
