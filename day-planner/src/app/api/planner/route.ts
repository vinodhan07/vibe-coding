import { NextRequest, NextResponse } from "next/server";
import {
  clearPlannerState,
  fetchPlannerState,
  getFirebaseConfigStatus,
  upsertPlannerState,
} from "@/lib/firebase";

function resolveUserId(req: NextRequest, fallback?: unknown): string {
  if (typeof fallback === "string" && fallback.trim()) {
    return fallback.trim().slice(0, 128);
  }
  const headerUser = req.headers.get("x-planner-user");
  if (headerUser && headerUser.trim()) {
    return headerUser.trim().slice(0, 128);
  }
  const queryUser = req.nextUrl.searchParams.get("userId");
  if (queryUser && queryUser.trim()) {
    return queryUser.trim().slice(0, 128);
  }
  return "default";
}

export async function GET(req: NextRequest) {
  const status = getFirebaseConfigStatus();
  if (!status.configured) {
    return NextResponse.json({
      ok: true,
      mode: "local-only",
      configured: false,
    });
  }

  try {
    const userId = resolveUserId(req);
    const key = req.nextUrl.searchParams.get("key") ?? undefined;
    const result = await fetchPlannerState(userId, key);

    if (!result.configured) {
      return NextResponse.json({
        ok: true,
        mode: "local-only",
        configured: false,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: result.mode,
      configured: true,
      data: result.items,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Firebase fetch error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  let body: { key?: unknown; data?: unknown; userId?: unknown };
  try {
    body = (await req.json()) as {
      key?: unknown;
      data?: unknown;
      userId?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (typeof body.key !== "string" || !body.key.trim() || body.data === undefined) {
    return NextResponse.json(
      { ok: false, error: "Missing required fields: key and data" },
      { status: 400 },
    );
  }

  const status = getFirebaseConfigStatus();
  if (!status.configured) {
    return NextResponse.json({
      ok: true,
      mode: "local-only",
      configured: false,
    });
  }

  try {
    const userId = resolveUserId(req, body.userId);
    const result = await upsertPlannerState(userId, body.key.trim(), body.data);

    if (!result.configured) {
      return NextResponse.json({
        ok: true,
        mode: "local-only",
        configured: false,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: result.mode,
      configured: true,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Firebase upsert error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const status = getFirebaseConfigStatus();
  if (!status.configured) {
    return NextResponse.json({
      ok: true,
      mode: "local-only",
      configured: false,
    });
  }

  try {
    const userId = resolveUserId(req);
    await clearPlannerState(userId);
    return NextResponse.json({
      ok: true,
      mode: "firebase",
      configured: true,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Firebase delete error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
