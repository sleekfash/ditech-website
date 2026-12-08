import { assert, assertEquals, assertFalse } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { getCorsHeaders, isAllowedOrigin } from "./cors.ts";

Deno.test("parent site and standalone Orcka app are allowed", () => {
  for (const origin of ["https://ditech.website", "https://www.ditech.website", "https://orcka.ditech.website"]) {
    assert(isAllowedOrigin(origin), origin);
  }
});

Deno.test("look-alike and other origins are refused", () => {
  for (const origin of ["https://evil-ditech.website", "https://orcka.ditech.website.evil.com", "http://ditech.website", "https://example.vercel.app"]) {
    assertFalse(isAllowedOrigin(origin), origin);
  }
});

Deno.test("allowed origin is echoed, refused origin is not", () => {
  const ok = getCorsHeaders(new Request("https://x", { headers: { origin: "https://orcka.ditech.website" } }));
  assertEquals(ok["Access-Control-Allow-Origin"], "https://orcka.ditech.website");
  const bad = getCorsHeaders(new Request("https://x", { headers: { origin: "https://evil.example" } }));
  assertEquals(bad["Access-Control-Allow-Origin"], "https://ditech.website");
});
