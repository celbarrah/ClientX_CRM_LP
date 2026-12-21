// Cloudflare Pages Function: POST /api/step. Same logic as src/app/api/step/route.ts.
import { handleStep } from "../../src/lib/step";
import type { PagesContext } from "../_types";

export const onRequestPost = ({ request, env }: PagesContext) => handleStep(request, env);
