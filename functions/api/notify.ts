// Cloudflare Pages Function: POST /api/notify. Same logic as src/app/api/notify/route.ts.
import { handleNotify } from "../../src/lib/notify";
import type { PagesContext } from "../_types";

export const onRequestPost = ({ request, env, waitUntil }: PagesContext & { waitUntil?: (p: Promise<unknown>) => void }) => handleNotify(request, env, waitUntil);
