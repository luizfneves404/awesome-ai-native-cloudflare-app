import { afterEach, expect, spyOn, test } from "bun:test";
import type { Env } from "../src/server/env";
import { handleInbound } from "../src/server/pipeline/inbound";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("the turns are saved even when WhatsApp rejects the reply", async () => {
  const saved: string[] = [];
  const env = {
    META_ACCESS_TOKEN: "t",
    META_PHONE_NUMBER_ID: "1",
    AI_GATEWAY_ACCOUNT_ID: "a",
    AI_GATEWAY_NAME: "g",
    THREADS: { get: async () => null, put: async (_key: string, value: string) => void saved.push(value) },
    DB: { prepare: () => ({ bind: () => ({ run: async () => ({}) }) }) },
  } as unknown as Env;
  globalThis.fetch = (async (url: string) =>
    String(url).includes("gateway.ai.cloudflare.com")
      ? Response.json({ choices: [{ message: { content: "hello!" } }] })
      : new Response("down", { status: 500 })) as unknown as typeof fetch;
  const errorLog = spyOn(console, "error").mockImplementation(() => {});

  await handleInbound(env, { id: "m1", from: "15550001111", text: "hi" });

  expect(errorLog).toHaveBeenCalledTimes(1); // the failed send is still logged
  errorLog.mockRestore();
  expect(saved).toHaveLength(1);
  expect(JSON.parse(saved[0]!).map((t: { content: string }) => t.content)).toEqual(["hi", "hello!"]);
});
