// Secrets of the current deployment, set by the request handlers (same values for every request).
import type { Env } from "../market";

export let ENV: Env = {};
export const setEnv = (env: Env) => { ENV = env; };
