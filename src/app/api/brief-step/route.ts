import { handleBriefStep } from "@/lib/brief/handlers";

// Node / Netlify hosts. On Cloudflare Pages the same logic runs in functions/api/brief-step.ts.
export async function POST(req: Request) {
  return handleBriefStep(req, process.env);
}
