import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { getTrustedClientIp } from "./client-ip.ts";

Deno.test("uses only the gateway-provided client IP", () => {
  const request = new Request("https://example.test", {
    headers: {
      "cf-connecting-ip": "203.0.113.12",
      "x-real-ip": "198.51.100.40",
      "x-forwarded-for": "192.0.2.10",
    },
  });

  assertEquals(getTrustedClientIp(request), "203.0.113.12");
});

Deno.test("does not fall back to caller-controlled address headers", () => {
  const request = new Request("https://example.test", {
    headers: {
      "x-real-ip": "198.51.100.40",
      "x-forwarded-for": "192.0.2.10",
    },
  });

  assertEquals(getTrustedClientIp(request), null);
});

Deno.test("rejects missing or ambiguous gateway IP values", () => {
  const missing = new Request("https://example.test");
  const ambiguous = new Request("https://example.test", {
    headers: { "cf-connecting-ip": "203.0.113.12, 198.51.100.40" },
  });

  assertEquals(getTrustedClientIp(missing), null);
  assertEquals(getTrustedClientIp(ambiguous), null);
});