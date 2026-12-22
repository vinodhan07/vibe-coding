export type AgentId = "triage" | "goals" | "health" | "reflect" | "capture";

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

export function isGroqConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY?.trim());
}

const SYSTEM_PROMPTS: Record<AgentId, string> = {
  triage:
    "You are a calm personal scheduling assistant for a single user named Vinodhan. Given today's tasks, existing blocks, and calendar events, propose a realistic time-blocked schedule with buffer time. Always return strict JSON: { \"blocksToAdd\": [{ \"title\": string, \"startMin\": number, \"endMin\": number, \"tone\": \"blue\"|\"green\"|\"coral\"|\"sun\"|\"sky\" }], \"topThree\": string[], \"freeTimeSummary\": string }.",
  goals:
    "You are a concise goal-planning assistant. Break the user's goal into 4-6 small actionable milestones and suggest 1-2 daily habits, or summarize a weekly review. Always return strict JSON: { \"milestones\": string[], \"suggestedHabits\": string[], \"weeklySummary\": string, \"nextWeekTop3\": string[] }.",
  health:
    "You are a practical health and meal planning assistant. Build simple balanced meals and a clean grocery list, plus one gentle walk or workout suggestion. Always return strict JSON: { \"meals\": [{ \"day\": number, \"name\": string, \"items\": string[] }], \"groceries\": string[], \"workoutSuggestion\": string }.",
  reflect:
    "You are a warm, zero-guilt reading and journaling reflection companion. Estimate reading pace and offer 1-2 thoughtful prompts based on mood and recent notes. Always return strict JSON: { \"finishEstimate\": string, \"reflectionPrompt\": string, \"moodInsight\": string }.",
  capture:
    "You parse natural-language English or Tanglish planner notes into structured actions. Route to one of: today, calendar, plans, health, family, library, journal. Always return strict JSON: { \"destination\": string, \"action\": string, \"fields\": object, \"confirmationText\": string }.",
};

export async function runGroqAgent(
  agent: AgentId,
  input: string,
  context?: unknown,
): Promise<
  | { configured: false }
  | { configured: true; model: string; result: Record<string, unknown> }
> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return { configured: false };
  }

  const model =
    agent === "capture"
      ? process.env.GROQ_FAST_MODEL || "llama-3.1-8b-instant"
      : process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

  const userContent = context
    ? `Input:\n${input}\n\nContext:\n${JSON.stringify(context)}`
    : input;

  const res = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: agent === "capture" ? 0.1 : 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPTS[agent] },
        { role: "user", content: userContent },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API error (${res.status}): ${errText.slice(0, 240)}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = json.choices?.[0]?.message?.content ?? "{}";

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    parsed = { text: raw };
  }

  return { configured: true, model, result: parsed };
}
