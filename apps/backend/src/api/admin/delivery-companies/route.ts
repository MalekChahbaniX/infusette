import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import type { CompanyBody } from "../../validators";
import { deliveryService } from "../helpers";

/** GET /admin/delivery-companies */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const companies = await deliveryService(req).listDeliveryCompanies({}, { order: { name: "ASC" } });
  res.json({ companies });
}

/** POST /admin/delivery-companies */
export async function POST(req: AuthenticatedMedusaRequest<CompanyBody>, res: MedusaResponse) {
  const company = await deliveryService(req).createDeliveryCompanies(req.validatedBody);
  res.status(201).json({ company });
}
