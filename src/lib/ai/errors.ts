export type AiProviderErrorCode = "configuration_error" | "provider_error" | "invalid_response";

export class AiProviderError extends Error {
  constructor(
    public readonly code: AiProviderErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AiProviderError";
  }
}
