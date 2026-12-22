import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

/**
 * Internal links navigate client-side (no full page reload); mailto:, tel: and external URLs stay plain anchors.
 * Drop-in replacement for <a>.
 */
// Pages that host third-party widgets (LeadConnector chat/voice simulators) start from a clean document: a hard navigation, on purpose.
const HARD = ["/agents-ia", "/"];
// The home sections' scripts start once per document: "/en" too, without the other /en/ pages.
const HARD_EXACT = /^\/en($|[?#])/;

export function A({ href = "", children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const internal = !HARD_EXACT.test(href) && (href.startsWith("/") || href.startsWith("#") || href === "") && !HARD.some((p) => href === p || href.startsWith(p + "?") || href.startsWith(p + "/") || href.startsWith(p + "#"));
  if (!internal) return <a href={href} {...rest}>{children}</a>;
  return <Link href={href} {...(rest as object)}>{children}</Link>;
}
