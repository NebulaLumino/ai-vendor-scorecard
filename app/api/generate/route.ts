import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  return new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey });
}

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();
    if (!input?.trim()) {
      return NextResponse.json({ error: "Input is required." }, { status: 400 });
    }

    const client = getClient();

    const systemPrompt = `You are an expert vendor management and procurement analyst. Given vendor performance data, generate a comprehensive vendor scorecard with:

1. OVERALL SCORE (0-100) with letter grade (A-F)
2. DIMENSION SCORES:
   - Quality (defect rate, accuracy)
   - Delivery (on-time %, lead time)
   - Cost (value for money, competitiveness)
   - Communication (responsiveness, transparency)
   - Compliance (SLA adherence, regulatory)
3. AI NARRATIVE: Write a 2-3 paragraph performance summary
4. RISK FLAGS: List any concerns (SLA breaches, quality issues, etc.)
5. RECOMMENDATION: Renew / Renegotiate / Replace / Put on Watch
6. COMPARATIVE RANKING: If multiple vendors, rank them
7. RENEWAL CALENDAR: Suggest contract renewal timing

Format as structured markdown report.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: input },
      ],
      temperature: 0.4,
      max_tokens: 2000,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
