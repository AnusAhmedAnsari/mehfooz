export type EmailProviderErrorCode = "configuration_error" | "send_failed" | "invalid_response";

export class EmailProviderError extends Error {
  constructor(
    public readonly code: EmailProviderErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "EmailProviderError";
  }
}
