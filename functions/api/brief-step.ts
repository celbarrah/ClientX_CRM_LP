// Cloudflare Pages Function: POST /api/brief-step. Same logic as src/app/api/brief-step/route.ts.
import { handleBriefStep } from "../../src/lib/brief/handlers";
import type { PagesContext } from "../_types";

export const onRequestPost = ({ request, env }: PagesContext) => handleBriefStep(request, env);
