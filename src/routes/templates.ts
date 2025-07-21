import { Router, Request, Response } from "express";
import sgClient from "@sendgrid/client";

sgClient.setApiKey(process.env.SENDGRID_API_KEY!);

const router = Router();

interface SendGridTemplate {
  id: string;
  name: string;
  generation: string;
  updated_at: string;
  versions?: Array<{ active: number; name: string; subject: string }>;
}

/**
 * GET /templates
 * Returns all dynamic transactional templates with their active version metadata.
 */
router.get("/", async (_req: Request, res: Response) => {
  const [, body] = await sgClient.request({
    method: "GET",
    url: "/v3/templates",
    qs: { generations: "dynamic", page_size: 100 },
  });

  const templates = (body as { result: SendGridTemplate[] }).result.map(
    (t) => ({
      id: t.id,
      name: t.name,
      updatedAt: t.updated_at,
      activeVersion: t.versions?.find((v) => v.active === 1)?.name ?? null,
      subject: t.versions?.find((v) => v.active === 1)?.subject ?? null,
    })
  );

  res.json({ templates });
});

export default router;
