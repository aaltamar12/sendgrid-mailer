import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? "development",
  tracesSampleRate: 0.1,
});

export function captureMailError(
  err: unknown,
  context: { templateId?: string; recipientCount?: number }
): void {
  Sentry.withScope((scope) => {
    if (context.templateId) scope.setTag("mail.template_id", context.templateId);
    if (context.recipientCount !== undefined)
      scope.setTag("mail.recipient_count", String(context.recipientCount));
    Sentry.captureException(err);
  });
}
