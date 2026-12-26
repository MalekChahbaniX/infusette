import fs from "fs/promises";
import path from "path";

import { AbstractNotificationProviderService } from "@medusajs/framework/utils";
import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types";
import nodemailer, { type Transporter } from "nodemailer";

import { renderTemplate } from "./templates";

export type SmtpOptions = {
  host?: string;
  port?: number;
  secure?: boolean;
  user?: string;
  pass?: string;
  from: string;
};

/**
 * Envoi des emails Infusette par SMTP (nodemailer).
 *
 * Sans SMTP_HOST (développement), aucun email ne part : il est enregistré dans
 * `apps/backend/.emails/` pour être ouvert dans un navigateur.
 */
class SmtpNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "smtp";

  protected readonly logger_: Logger;
  protected readonly options_: SmtpOptions;
  protected readonly transporter_: Transporter | null;

  constructor({ logger }: { logger: Logger }, options: SmtpOptions) {
    super();
    this.logger_ = logger;
    this.options_ = options;
    this.transporter_ = options.host
      ? nodemailer.createTransport({
          host: options.host,
          port: options.port ?? 587,
          secure: options.secure ?? false,
          auth: options.user ? { user: options.user, pass: options.pass } : undefined,
        })
      : null;
  }

  async send(
    notification: ProviderSendNotificationDTO
  ): Promise<ProviderSendNotificationResultsDTO> {
    const rendered = notification.content?.html
      ? {
          subject: notification.content.subject ?? "Infusette",
          html: notification.content.html,
          text: notification.content.text ?? undefined,
        }
      : renderTemplate(notification.template, notification.data ?? {});

    const message = {
      from: notification.from ?? this.options_.from,
      to: notification.to,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    };

    if (!this.transporter_) {
      const dir = path.join(process.cwd(), ".emails");
      await fs.mkdir(dir, { recursive: true });
      const file = path.join(
        dir,
        `${new Date().toISOString().replace(/[:.]/g, "-")}-${notification.template}.html`
      );
      await fs.writeFile(file, rendered.html, "utf8");
      this.logger_.info(
        `[email] SMTP non configuré — « ${rendered.subject} » pour ${notification.to} enregistré dans ${file}`
      );
      return {};
    }

    const info = await this.transporter_.sendMail(message);
    return { id: info.messageId };
  }
}

export default SmtpNotificationProviderService;
