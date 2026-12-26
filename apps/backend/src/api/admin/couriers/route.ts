import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http";

import type { CourierBody } from "../../validators";
import { deliveryService } from "../helpers";

/** GET /admin/couriers */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const couriers = await deliveryService(req).listCouriers(
    {},
    { relations: ["company"], order: { name: "ASC" } }
  );
  res.json({ couriers });
}

/** POST /admin/couriers */
export async function POST(req: AuthenticatedMedusaRequest<CourierBody>, res: MedusaResponse) {
  const courier = await deliveryService(req).createCouriers(req.validatedBody);
  res.status(201).json({ courier });
}
