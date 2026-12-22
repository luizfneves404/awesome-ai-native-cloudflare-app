import { expect, test } from "bun:test";
import type { Env } from "../src/server/env";
import { webhook } from "../src/server/routes/webhook";

const body = JSON.stringify({ entry: [] });

const post = (secret?: string, signature?: string) =>
  webhook.request(
    "/",
    { method: "POST", body, headers: signature ? { "x-hub-signature-256": signature } : {} },
    { META_APP_SECRET: secret } as Env,
  );

async function sign(secret: string): Promise<string> {
  const enc = new TextEncoder();
  const algorithm = { name: "HMAC", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), algorithm, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(body)));
  return `sha256=${[...mac].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

test("webhook only accepts bodies signed with the app secret", async () => {
  const signature = await sign("s3cret");
  expect((await post("s3cret", signature)).status).toBe(200);
  expect((await post("s3cret")).status).toBe(401);
  expect((await post("other", signature)).status).toBe(401);
});

test("webhook is closed when the app secret is not configured", async () => {
  expect((await post()).status).toBe(503);
});
