import { handleBriefSubmit } from "@/lib/brief/handlers";

// Node / Netlify hosts. On Cloudflare Pages the same logic runs in functions/api/brief-submit.ts.
export async function POST(req: Request) {
  return handleBriefSubmit(req, process.env);
}
