import OpenAI from "openai";

export type StructuredCompletionInput = {
  system: string;
  user: string;
  schemaName: string;
};

export interface StructuredLlmClient {
  completeJson<T>(input: StructuredCompletionInput): Promise<T>;
}

export class OpenAICompatibleLlmClient implements StructuredLlmClient {
  private readonly client: OpenAI;
  private readonly model: string;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.LLM_API_KEY,
      baseURL: process.env.LLM_BASE_URL
    });
    this.model = process.env.LLM_MODEL ?? "gpt-4.1-mini";
  }

  async completeJson<T>(input: StructuredCompletionInput): Promise<T> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user }
      ]
    });

    const content = response.choices[0]?.message.content;

    if (!content) {
      throw new Error(`LLM returned no JSON content for ${input.schemaName}`);
    }

    return JSON.parse(content) as T;
  }
}
