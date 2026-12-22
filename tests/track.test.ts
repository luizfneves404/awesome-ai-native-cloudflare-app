import { expect, test } from "bun:test";
import { encodeDims } from "../src/server/lib/track";

test("a long referrer and user agent keep every dimension", () => {
  const dims = { ref: "r".repeat(200), ua: "u".repeat(200), asOrg: "o".repeat(60), status: 200, cache: "n/a" };
  expect(JSON.parse(encodeDims(dims))).toEqual(dims);
});

test("oversized dims stay valid JSON and lose only the longest entries", () => {
  const json = encodeDims({ huge: "x".repeat(5000), agent: "builder" });
  expect(JSON.parse(json)).toEqual({ agent: "builder" });
});
