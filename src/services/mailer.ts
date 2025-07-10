import sgMail from "@sendgrid/mail";
import Handlebars from "handlebars";
import fs from "fs";
import path from "path";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

interface SendOptions {
  to: string;
  subject: string;
  template: string;
  data: Record<string, unknown>;
  attachments?: Array<{ content: string; filename: string; type: string }>;
}

export class Mailer {
  private static loadTemplate(name: string): HandlebarsTemplateDelegate {
    const tmplPath = path.join(__dirname, "../templates", `${name}.html`);
    const source = fs.readFileSync(tmplPath, "utf-8");
    return Handlebars.compile(source);
  }

  static async send(opts: SendOptions): Promise<void> {
    const tmpl = this.loadTemplate(opts.template);
    const html = tmpl(opts.data);
    await sgMail.send({
      to: opts.to,
      from: { email: process.env.FROM_EMAIL!, name: process.env.FROM_NAME ?? "App" },
      subject: opts.subject,
      html,
      attachments: opts.attachments,
    });
  }

  static async sendBulk(messages: SendOptions[]): Promise<void> {
    const prepared = messages.map((m) => {
      const tmpl = this.loadTemplate(m.template);
      return {
        to: m.to,
        from: { email: process.env.FROM_EMAIL!, name: process.env.FROM_NAME ?? "App" },
        subject: m.subject,
        html: tmpl(m.data),
      };
    });
    await sgMail.send(prepared as Parameters<typeof sgMail.send>[0]);
  }
}
