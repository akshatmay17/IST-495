import { NextResponse } from "next/server";
import type { ZodType } from "zod";

/** Parse a JSON request body against a zod schema; returns data or a 400 response. */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<{ data: T } | { response: NextResponse }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { response: NextResponse.json({ error: "Invalid request: body must be JSON." }, { status: 400 }) };
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    const issue = result.error.issues[0];
    const where = issue?.path?.length ? ` (${issue.path.join(".")})` : "";
    return { response: NextResponse.json({ error: `Invalid request${where}: ${issue?.message ?? "bad input"}` }, { status: 400 }) };
  }
  return { data: result.data };
}
