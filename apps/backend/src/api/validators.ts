import { z } from "@medusajs/framework/zod";

import { DELIVERY_STATUSES } from "../modules/delivery/constants";

export const UpdateFeatureSchema = z.object({ enabled: z.boolean() }).strict();
export type UpdateFeatureBody = z.infer<typeof UpdateFeatureSchema>;

// --- Livraisons ---

const optionalText = z.string().trim().max(500).nullish().transform((v) => v || null);

export const CompanySchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    code: z.string().trim().min(1).max(60).regex(/^[a-z0-9-]+$/, "minuscules, chiffres et tirets"),
    contact_name: optionalText,
    phone: optionalText,
    email: optionalText,
    tracking_url: optionalText,
    is_active: z.boolean().optional(),
    notes: optionalText,
  })
  .strict();
export const UpdateCompanySchema = CompanySchema.partial();

export const CourierSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    phone: z.string().trim().min(8).max(30),
    company_id: z.string().nullish(),
    gouvernorats: z.array(z.string().regex(/^tn-\d{2}$/)).nullish(),
    is_active: z.boolean().optional(),
    notes: optionalText,
  })
  .strict();
export const UpdateCourierSchema = CourierSchema.partial();

export const UpdateDeliverySchema = z
  .object({
    company_id: z.string().nullish(),
    courier_id: z.string().nullish(),
    tracking_number: optionalText,
    notes: optionalText,
  })
  .strict();

export const DeliveryStatusSchema = z
  .object({ status: z.enum(DELIVERY_STATUSES), note: optionalText })
  .strict();

export const RemitSchema = z
  .object({ ids: z.array(z.string()).min(1).max(500), reference: optionalText })
  .strict();

export type CompanyBody = z.infer<typeof CompanySchema>;
export type UpdateCompanyBody = z.infer<typeof UpdateCompanySchema>;
export type CourierBody = z.infer<typeof CourierSchema>;
export type UpdateCourierBody = z.infer<typeof UpdateCourierSchema>;
export type UpdateDeliveryBody = z.infer<typeof UpdateDeliverySchema>;
export type DeliveryStatusBody = z.infer<typeof DeliveryStatusSchema>;
export type RemitBody = z.infer<typeof RemitSchema>;

// --- Formulaire de contact (boutique) ---

export const ContactSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(200),
    phone: z.string().trim().max(30).optional().default(""),
    order: z.string().trim().max(40).optional().default(""),
    subject: z.enum(["order", "delivery", "product", "partnership", "other"]).default("other"),
    message: z.string().trim().min(10).max(3000),
    lang: z.enum(["fr", "ar"]).default("fr"),
    /** Champ piège invisible : rempli seulement par les robots. */
    website: z.string().max(200).optional().default(""),
  })
  .strict();
export type ContactBody = z.infer<typeof ContactSchema>;
