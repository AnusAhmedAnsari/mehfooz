import "server-only";

import { Resend } from "resend";
import { getResendEnvironment } from "@/config/server-environment";
import { EmailProviderError } from "@/lib/email/errors";
import type { EmailMessage, EmailProvider } from "@/lib/email/types";

export function createResendAdapter(): EmailProvider {
  let configuration: ReturnType<typeof getResendEnvironment>;

  try {
    configuration = getResendEnvironment();
  } catch {
    throw new EmailProviderError(
      "configuration_error",
      "Resend integration is not fully configured.",
    );
  }

  const { apiKey, fromEmail } = configuration;
  const resend = new Resend(apiKey);

  return {
    async send(message: EmailMessage) {
      const content = message.text
        ? { text: message.text }
        : message.html
          ? { html: message.html }
          : null;

      if (!content) {
        throw new EmailProviderError(
          "send_failed",
          "Email content must include plain text or HTML.",
        );
      }

      const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: [...(typeof message.to === "string" ? [message.to] : message.to)],
        subject: message.subject,
        ...content,
      });

      if (error) {
        throw new EmailProviderError("send_failed", "Resend could not accept the email.");
      }

      if (!data?.id) {
        throw new EmailProviderError(
          "invalid_response",
          "Resend returned no provider message identifier.",
        );
      }

      return {
        providerMessageId: data.id,
        status: "accepted",
      };
    },
  };
}
