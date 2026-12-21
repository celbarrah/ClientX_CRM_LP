import { handleStep } from "@/lib/step";

// Node / Netlify hosts. On Cloudflare Pages the same logic runs in functions/api/step.ts.
export async function POST(req: Request) {
  return handleStep(req, process.env);
}
