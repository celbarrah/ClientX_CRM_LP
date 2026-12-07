import { handleNotify } from "@/lib/notify";

// Node / Netlify hosts. On Cloudflare Pages the same logic runs in functions/api/notify.ts.
export async function POST(req: Request) {
  return handleNotify(req, process.env);
}
