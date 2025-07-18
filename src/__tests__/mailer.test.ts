import { sendEmail, sendBulk } from "../mailer";

jest.mock("@sendgrid/mail", () => ({
  setApiKey: jest.fn(),
  send: jest.fn().mockResolvedValue([{ statusCode: 202 }]),
  sendMultiple: jest.fn().mockResolvedValue([{ statusCode: 202 }]),
}));

const sgMail = require("@sendgrid/mail");

describe("mailer", () => {
  beforeEach(() => jest.clearAllMocks());

  describe("sendEmail", () => {
    it("sends a transactional email successfully", async () => {
      await sendEmail({
        to: "user@example.com",
        templateId: "d-abc123",
        dynamicData: { name: "Alice" },
      });
      expect(sgMail.send).toHaveBeenCalledTimes(1);
      const call = sgMail.send.mock.calls[0][0];
      expect(call.to).toBe("user@example.com");
      expect(call.templateId).toBe("d-abc123");
    });

    it("throws when SendGrid returns a non-2xx status", async () => {
      sgMail.send.mockRejectedValueOnce(
        Object.assign(new Error("Forbidden"), { code: 403 })
      );
      await expect(
        sendEmail({ to: "x@y.com", templateId: "d-abc", dynamicData: {} })
      ).rejects.toMatchObject({ code: 403 });
    });
  });

  describe("sendBulk", () => {
    it("sends to multiple recipients", async () => {
      await sendBulk([
        { to: "a@b.com", templateId: "d-t1", dynamicData: { n: "A" } },
        { to: "c@d.com", templateId: "d-t1", dynamicData: { n: "C" } },
      ]);
      expect(sgMail.send).toHaveBeenCalledTimes(2);
    });
  });
});
