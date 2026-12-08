import { STANDALONE_ORCKA_URL } from "@/config/bot";

const MAX_QUESTION_LENGTH = 1000;

/** Standalone Orcka URL, carrying an optional starting question as ?q=. */
export function buildOrckaHandoffUrl(question?: string | null, base: string = STANDALONE_ORCKA_URL): string {
  const url = new URL(base);
  const q = question?.trim().slice(0, MAX_QUESTION_LENGTH);
  if (q) url.searchParams.set("q", q);
  return url.toString();
}
