import { NextResponse } from "next/server";
import { currentUser, endSession, sessionToken } from "@/lib/auth";
import { fail } from "@/lib/http";

export async function GET() {
  try {
    const user = await currentUser();
    // The login expired or the password was changed: forget it.
    if (!user && (await sessionToken())) await endSession();
    return NextResponse.json({ user }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return fail(503, (e as Error).message);
  }
}
