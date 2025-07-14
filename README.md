# sendgrid-mailer

Transactional email service using SendGrid Dynamic Templates with bulk-send and inbound webhook support.

## Setup

```bash
npm install
cp .env.example .env
```

## Environment Variables

| Variable | Description |
|---|---|
| `SENDGRID_API_KEY` | SendGrid API key |
| `SENDGRID_INBOUND_WEBHOOK_KEY` | ECDSA public key for webhook verification |
| `FROM_EMAIL` | Verified sender email address |
| `FROM_NAME` | Sender display name |

## Usage

```ts
import { sendEmail } from "./src/mailer";

await sendEmail({
  to: "user@example.com",
  templateId: "d-xxxxxxxxxxxxxxxxxxxx",
  dynamicData: { name: "Alice", amount: "$120.00" },
});
```
