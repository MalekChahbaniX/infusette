import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";

import type { ContactBody } from "../../validators";

/**
 * POST /store/contact — message du formulaire de contact, envoyé par email à
 * l'adresse CONTACT_EMAIL (validation et limite anti-spam dans middlewares.ts).
 */
export async function POST(req: MedusaRequest<ContactBody>, res: MedusaResponse) {
  const body = req.validatedBody;
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER);

  // Champ piège rempli : robot. On répond comme si tout allait bien.
  if (body.website) {
    return res.json({ success: true });
  }

  const to = process.env.CONTACT_EMAIL || "contact@infusette.tn";
  const notificationService = req.scope.resolve(Modules.NOTIFICATION);

  try {
    await notificationService.createNotifications({
      to,
      channel: "email",
      template: "contact-message",
      data: { ...body, received_at: new Date().toISOString() },
    });
  } catch (error) {
    logger.error(`[contact] Envoi impossible : ${(error as Error).message}`);
    return res.status(502).json({ success: false, message: "send_failed" });
  }

  res.json({ success: true });
}
