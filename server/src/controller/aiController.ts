import type { Request, Response } from "express";
import { z } from "zod";
import { CLIENT_AUTH_COOKIE_NAME } from "../config/env.js";
import { handleAiChat } from "../modules/ai/aiService.js";
import { verifyAuthToken } from "../utils/token.js";

const chatSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please type a question.")
    .max(500, "Message must be 500 characters or fewer."),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(1000),
      }),
    )
    .max(10)
    .default([]),
  currentProductSlug: z.string().trim().max(160).optional(),
});

// Lightweight per-IP rate limiter to protect the free Gemini quota.
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const requestBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = requestBuckets.get(ip) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    requestBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  requestBuckets.set(ip, recent);
  return false;
}

/**
 * POST /api/ai/chat — Public Rufus-style shopping assistant.
 * Optionally reads the isolated client session cookie ONLY to answer "my order" queries.
 */
export async function chatWithAi(req: Request, res: Response): Promise<void> {
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      message: "You're sending messages a bit fast. Please wait a minute and try again.",
    });
    return;
  }

  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message ?? "Invalid chat request.",
    });
    return;
  }

  // Optional authentication for order lookup — never forces login for product/FAQ chat.
  let userId: string | null = null;
  const clientToken = req.cookies?.[CLIENT_AUTH_COOKIE_NAME] as string | undefined;
  if (clientToken) {
    try {
      const payload = verifyAuthToken(clientToken);
      if (payload.role === "client") {
        userId = payload.sub;
      }
    } catch {
      userId = null;
    }
  }

  const response = await handleAiChat({
    message: parsed.data.message,
    history: parsed.data.history,
    currentProductSlug: parsed.data.currentProductSlug,
    userId,
  });

  res.status(200).json(response);
}
