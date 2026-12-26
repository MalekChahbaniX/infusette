import { contactMessage } from "./contact-message";
import { orderPlaced } from "./order-placed";

export type RenderedEmail = { subject: string; html: string; text?: string };

const TEMPLATES: Record<string, (data: Record<string, unknown>) => RenderedEmail> = {
  "order-placed": orderPlaced,
  "contact-message": contactMessage,
};

export function renderTemplate(
  template: string,
  data: Record<string, unknown>
): RenderedEmail {
  const render = TEMPLATES[template];
  if (!render) {
    throw new Error(`Email template inconnu : ${template}`);
  }
  return render(data);
}
