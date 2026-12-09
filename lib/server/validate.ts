// lib/server/validate.ts -- request-body validation for the API routes.
//
// Each route describes the exact shape it accepts with a zod schema (types,
// allowed values, maximum lengths). Anything else is rejected with HTTP 400
// before it reaches Claude or the database, so malformed or oversized input
// can't cause errors or run up costs.

import { NextResponse } from "next/server";
import type { ZodType } from "zod";

/** Parse a JSON request body against a zod schema; returns data or a 400 response. */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<{ data: T } | { response: NextResponse }> {
  let raw: unknown;
  try {
    // 1) The body must be valid JSON.
    raw = await req.json();
  } catch {
    return { response: NextResponse.json({ error: "Invalid request: body must be JSON." }, { status: 400 }) };
  }
  // 2) It must match the schema. safeParse never throws; it returns either the
  // typed data or a list of problems.
  const result = schema.safeParse(raw);
  if (!result.success) {
    // Report the first problem and where it is, e.g. "Invalid request (messages.0.content): ..."
    const issue = result.error.issues[0];
    const where = issue?.path?.length ? ` (${issue.path.join(".")})` : "";
    return { response: NextResponse.json({ error: `Invalid request${where}: ${issue?.message ?? "bad input"}` }, { status: 400 }) };
  }
  return { data: result.data };
}
