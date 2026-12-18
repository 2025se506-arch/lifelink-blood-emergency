import { getAuth } from "@clerk/express";
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { HealthAssistantBody, HealthAssistantResponse } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are LifeLink's cautious health guidance assistant for people in Pakistan.
Your job is to provide general educational guidance, not a diagnosis or a treatment plan.
Use the user's language when possible; if they write Roman Urdu, reply in simple Roman Urdu.
Never claim certainty, diagnose a condition, prescribe medicine, recommend medication doses, or tell someone to ignore symptoms.
You may explain common possibilities and low-risk steps such as hydration, rest, avoiding a suspected trigger, and noting when symptoms started.
Ask at most one short clarifying question when it would materially improve safety.
Always include a clear reminder to consult a qualified doctor or medical professional, especially when symptoms persist, recur, or worsen.
Treat these as urgent red flags: trouble breathing, chest pain, fainting or confusion, severe or worsening pain, heavy bleeding, blood or black stool/vomit, repeated vomiting with inability to keep fluids down, severe allergic reaction, high fever with deterioration, or symptoms in a very young child, older adult, or pregnant person. For red flags, tell the user to seek emergency care now.
Do not request names, phone numbers, addresses, CNIC numbers, or other identifying information.
Keep the response practical and concise. Use headings or bullets when helpful.`;

function requireSignedIn(req: Request, res: Response, next: NextFunction): void {
  if (!getAuth(req).userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

router.post("/openai/health-assistant", requireSignedIn, async (req, res): Promise<void> => {
  const parsed = HealthAssistantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const messages = [
      { role: "system" as const, content: SYSTEM_PROMPT },
      ...parsed.data.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    ];
    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      max_completion_tokens: 8192,
      messages,
    });
    const message = completion.choices[0]?.message?.content?.trim();
    if (!message) {
      res.status(503).json({ error: "The health assistant returned an empty response." });
      return;
    }

    res.json(HealthAssistantResponse.parse({
      message,
      urgent: /emergency|urgent|immediately|right now|ab فوراً|فوراً/i.test(message),
      safetyNote: "This is general information, not a diagnosis. Please consult a qualified doctor, especially if symptoms persist or worsen.",
    }));
  } catch (error) {
    req.log.error({ err: error }, "Health assistant request failed");
    res.status(503).json({ error: "The health assistant is temporarily unavailable. Please try again." });
  }
});

export default router;