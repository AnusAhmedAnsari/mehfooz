export interface AiImageInput {
  bytes: Uint8Array;
  mimeType: string;
}

export interface StructuredAiRequest {
  instruction: string;
  responseSchema: Record<string, unknown>;
  image?: AiImageInput;
}

export interface AiProvider {
  generateStructuredOutput<T>(request: StructuredAiRequest): Promise<T>;
}
