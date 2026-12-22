// The Env contract. `bun run types` (part of `bun run check`) generates
// Cloudflare.Env into worker-configuration.d.ts: bindings and vars from
// wrangler.jsonc, secret names from .dev.vars.example. Never edit that file.
//
// A deploy can run without some secrets, so list each one here to make it
// optional: the app degrades gracefully when a feature isn't configured.
type SecretName =
  | "MCP_AUTH_TOKEN"
  | "ANALYTICS_SALT"
  | "CF_AI_GATEWAY_TOKEN"
  | "OPENROUTER_API_KEY"
  | "META_ACCESS_TOKEN"
  | "META_APP_SECRET"
  | "META_VERIFY_TOKEN";

export type Env = Omit<Cloudflare.Env, SecretName> & Partial<Pick<Cloudflare.Env, SecretName>>;
