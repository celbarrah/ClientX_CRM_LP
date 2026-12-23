// Cloudflare Pages Function: POST /api/brief-submit. Same logic as src/app/api/brief-submit/route.ts.
import { handleBriefSubmit } from "../../src/lib/brief/handlers";
import type { PagesContext } from "../_types";

export const onRequestPost = ({ request, env }: PagesContext) => handleBriefSubmit(request, env);
