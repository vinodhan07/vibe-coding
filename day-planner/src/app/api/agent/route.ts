import { NextRequest, NextResponse } from "next/server";
import { isGroqConfigured, runGroqAgent, type AgentId } from "@/lib/groq";

const VALID_AGENTS = new Set<AgentId>([
  "triage",
  "goals",
  "health",
  "reflect",
  "capture",
]);

export async function GET() {
  return NextResponse.json({
    ok: true,
    provider: "groq",
    configured: isGroqConfigured(),
    agents: Array.from(VALID_AGENTS),
  });
}

export async function POST(req: NextRequest) {
  let body: { agent?: unknown; input?: unknown; context?: unknown };
  try {
    body = (await req.json()) as {
      agent?: unknown;
      input?: unknown;
      context?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (typeof body.agent !== "string" || !VALID_AGENTS.has(body.agent as AgentId)) {
    return NextResponse.json(
      { ok: false, error: "Invalid agent. Use: triage, goals, health, reflect, or capture." },
      { status: 400 },
    );
  }

  if (typeof body.input !== "string" || !body.input.trim()) {
    return NextResponse.json(
      { ok: false, error: "Missing required field: input" },
      { status: 400 },
    );
  }

  if (!isGroqConfigured()) {
    return NextResponse.json({
      ok: true,
      provider: "groq",
      configured: false,
      message: "Set GROQ_API_KEY in .env.local to enable Groq agents.",
    });
  }

  try {
    const out = await runGroqAgent(
      body.agent as AgentId,
      body.input.trim(),
      body.context,
    );
    if (!out.configured) {
      return NextResponse.json({
        ok: true,
        provider: "groq",
        configured: false,
      });
    }
    return NextResponse.json({
      ok: true,
      provider: "groq",
      configured: true,
      model: out.model,
      result: out.result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Groq request failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
