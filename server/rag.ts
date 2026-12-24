import { prepare, fromDocs, type RequestData, type Evidence } from "../lib/buddy/retrieve";
import { exactDocument, search } from "../lib/buddy/ranking";
import { type Reply } from "../lib/buddy/day";
import { semantic } from "./e5";
export async function retrieveHybrid(
  input: RequestData,
  clock: { today: string; time: string },
): Promise<{ evidence: Evidence; retrieval?: Reply["retrieval"] }> {
  const plan = prepare(input, clock);
  if (!("query" in plan)) return { evidence: plan };
  const exact = exactDocument(plan.query);
  if (exact) return { evidence: fromDocs([exact]) };
  const scores = await semantic(plan.query);
  const docs = search(plan.query, scores);
  return { evidence: fromDocs(docs), retrieval: scores ? "TF-IDF + E5" : "TF-IDF" };
}
