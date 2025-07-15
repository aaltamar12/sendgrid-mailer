import crypto from "crypto";
import { Request, Response } from "express";

interface SendGridEvent {
  event: string;
  email: string;
  timestamp: number;
  sg_message_id: string;
  reason?: string;
}

function verifySignature(req: Request): boolean {
  const pubKey = process.env.SENDGRID_WEBHOOK_PUBKEY!;
  const signature = req.headers["x-twilio-email-event-webhook-signature"] as string;
  const timestamp = req.headers["x-twilio-email-event-webhook-timestamp"] as string;
  const payload = timestamp + req.body;
  const verify = crypto.createVerify("SHA256");
  verify.update(payload);
  return verify.verify(pubKey, signature, "base64");
}

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  if (!verifySignature(req)) {
    res.status(401).json({ error: "Invalid signature" });
    return;
  }
  const events: SendGridEvent[] = JSON.parse(req.body);
  for (const event of events) {
    if (event.event === "bounce" || event.event === "spamreport") {
      console.log(`[email] Suppressing ${event.email}: ${event.event} — ${event.reason ?? ""}`);
      // Mark address as suppressed in DB
    }
  }
  res.sendStatus(200);
}
