import "server-only";

import { GoogleGenAI, type Schema } from "@google/genai";
import { getGeminiEnvironment } from "@/config/server-environment";
import { AiProviderError } from "@/lib/ai/errors";
import type { AiProvider, StructuredAiRequest } from "@/lib/ai/types";

export function createGeminiAdapter(): AiProvider {
  let configuration: ReturnType<typeof getGeminiEnvironment>;

  try {
    configuration = getGeminiEnvironment();
  } catch {
    throw new AiProviderError("configuration_error", "Gemini integration is not fully configured.");
  }

  const { apiKey, model } = configuration;
  const client = new GoogleGenAI({ apiKey });

  return {
    async generateStructuredOutput<T>(request: StructuredAiRequest): Promise<T> {
      try {
        const parts = request.image
          ? [
              { text: request.instruction },
              {
                inlineData: {
                  mimeType: request.image.mimeType,
                  data: Buffer.from(request.image.bytes).toString("base64"),
                },
              },
            ]
          : [{ text: request.instruction }];

        const response = await client.models.generateContent({
          model,
          contents: [{ role: "user", parts }],
          config: {
            responseMimeType: "application/json",
            responseSchema: request.responseSchema as Schema,
          },
        });

        if (!response.text) {
          throw new AiProviderError(
            "invalid_response",
            "Gemini returned an empty structured response.",
          );
        }

        try {
          return JSON.parse(response.text) as T;
        } catch {
          throw new AiProviderError(
            "invalid_response",
            "Gemini returned an invalid JSON response.",
          );
        }
      } catch (error) {
        if (error instanceof AiProviderError) {
          throw error;
        }

        throw new AiProviderError("provider_error", "Gemini request failed.");
      }
    },
  };
}
