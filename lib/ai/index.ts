// OpenAI-compatible AI provider with configurable baseURL.
export interface AIProvider {
  chat(messages: { role: string; content: string }[]): Promise<string>;
}

export function createAIProvider(opts: { baseURL: string; apiKey: string; model: string }): AIProvider {
  return {
    async chat(messages) {
      const res = await fetch(`${opts.baseURL.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${opts.apiKey}`,
        },
        body: JSON.stringify({ model: opts.model, messages, temperature: 0.7 }),
      });
      if (!res.ok) throw new Error(`AI request failed: ${res.status}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content ?? "";
    },
  };
}