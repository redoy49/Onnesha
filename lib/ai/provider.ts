import { AiProviderKey, AI_ENGINES } from "./types";
import { GoogleGenAI } from "@google/genai";

export interface AIProvider {
  key: AiProviderKey;
  name: string;
  generateText(prompt: string, systemInstruction?: string, options?: { fast?: boolean }): Promise<string>;
}

// 1. ChatGPT (OpenAI)
export class ChatGPTProvider implements AIProvider {
  key = "chatgpt" as const;
  name = "ChatGPT";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "gpt-4o") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }
}

// 2. Claude (Anthropic)
export class ClaudeProvider implements AIProvider {
  key = "claude" as const;
  name = "Claude";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "claude-3-5-sonnet-20241022") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    };

    if (systemInstruction) {
      body.system = systemInstruction;
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic Claude API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const content = data.content?.[0]?.text;
    if (!content) {
      throw new Error("No text response generated from Claude API.");
    }
    return content;
  }
}

// 3. Gemini (Google)
export class GeminiProvider implements AIProvider {
  key = "gemini" as const;
  name = "Gemini";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "gemini-3.8-flash") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateText(
    prompt: string,
    systemInstruction?: string,
    options?: { fast?: boolean }
  ): Promise<string> {
    const fullPrompt = systemInstruction ? `${systemInstruction}\n\n${prompt}` : prompt;

    // 1. Primary: Use official Google GenAI SDK (handles Antigravity agent & Interactions API seamlessly)
    if (this.apiKey) {
      try {
        const client = new GoogleGenAI({ apiKey: this.apiKey });

        // Try interactions API with antigravity agent unless fast inline mode is requested
        if (!options?.fast) {
          try {
            const interaction = await client.interactions.create({
              agent: "antigravity-preview-09-2026",
              input: fullPrompt,
              environment: "remote",
            });
            const out = interaction.output_text || (interaction as any).outputText;
            if (out && typeof out === "string" && out.trim()) {
              return out.trim();
            }
          } catch {
            // Fall through to models.generateContent
          }
        }

        // Try models.generateContent with current Google model candidates
        const candidateModels = [this.model, "gemini-3.8-flash", "gemini-3.5-flash-lite"].filter(
          (m, idx, arr) => m && arr.indexOf(m) === idx
        );

        for (const candidateModel of candidateModels) {
          try {
            const res = await client.models.generateContent({
              model: candidateModel,
              contents: fullPrompt,
            });
            if (res.text && res.text.trim()) {
              return res.text.trim();
            }
          } catch {
            // continue candidate loop
          }
        }
      } catch (sdkErr) {
        console.warn("GoogleGenAI SDK call failed, falling back to REST:", sdkErr);
      }
    }

    // 2. Fallback: Direct REST call across reliable Gemini models
    const restModels = [this.model, "gemini-3.8-flash", "gemini-3.5-flash-lite"].filter(
      (m, idx, arr) => m && arr.indexOf(m) === idx
    );

    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    let lastErrorText = "";
    let lastStatus = 500;

    for (const modelName of restModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${this.apiKey}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const data = await response.json();
        const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) return candidate;
      } else {
        lastStatus = response.status;
        lastErrorText = await response.text();
      }
    }

    throw new Error(`Gemini API error (${lastStatus}): ${lastErrorText}`);
  }
}

// 4. Grok (xAI)
export class GrokProvider implements AIProvider {
  key = "grok" as const;
  name = "Grok";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "grok-2-1212") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const response = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`xAI Grok API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }
}

// 5. Kimi (Moonshot AI)
export class KimiProvider implements AIProvider {
  key = "kimi" as const;
  name = "Kimi";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "moonshot-v1-8k") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const response = await fetch("https://api.moonshot.cn/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.6,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Moonshot Kimi API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }
}

// 6. DeepSeek (DeepSeek AI)
export class DeepSeekProvider implements AIProvider {
  key = "deepseek" as const;
  name = "DeepSeek";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "deepseek-chat") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const messages = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DeepSeek API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }
}

/**
 * Resolves an AIProvider instance for the given key (checking explicit userKey or env vars).
 */
export function resolveAiProvider(
  key: AiProviderKey,
  userKey?: string
): { provider: AIProvider | null; isExternal: boolean; model: string } {
  const engine = AI_ENGINES[key] || AI_ENGINES.gemini;

  switch (key) {
    case "chatgpt": {
      const apiKey = userKey || process.env.OPENAI_API_KEY;
      if (apiKey) return { provider: new ChatGPTProvider(apiKey, engine.defaultModel), isExternal: true, model: engine.defaultModel };
      break;
    }
    case "claude": {
      const apiKey = userKey || process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY;
      if (apiKey) return { provider: new ClaudeProvider(apiKey, engine.defaultModel), isExternal: true, model: engine.defaultModel };
      break;
    }
    case "gemini": {
      const apiKey = userKey || process.env.GEMINI_API_KEY;
      if (apiKey) return { provider: new GeminiProvider(apiKey, engine.defaultModel), isExternal: true, model: engine.defaultModel };
      break;
    }
    case "grok": {
      const apiKey = userKey || process.env.GROK_API_KEY || process.env.XAI_API_KEY;
      if (apiKey) return { provider: new GrokProvider(apiKey, engine.defaultModel), isExternal: true, model: engine.defaultModel };
      break;
    }
    case "kimi": {
      const apiKey = userKey || process.env.KIMI_API_KEY || process.env.MOONSHOT_API_KEY;
      if (apiKey) return { provider: new KimiProvider(apiKey, engine.defaultModel), isExternal: true, model: engine.defaultModel };
      break;
    }
    case "deepseek": {
      const apiKey = userKey || process.env.DEEPSEEK_API_KEY;
      if (apiKey) return { provider: new DeepSeekProvider(apiKey, engine.defaultModel), isExternal: true, model: engine.defaultModel };
      break;
    }
  }

  return { provider: null, isExternal: false, model: engine.defaultModel };
}

/**
 * Resolves the preferred AI provider or falls back to the first configured provider in environment variables.
 */
export function resolveAnyAvailableProvider(
  preferredKey: AiProviderKey = "gemini",
  userKey?: string
): { provider: AIProvider | null; key: AiProviderKey; model: string } {
  const primary = resolveAiProvider(preferredKey, userKey);
  if (primary.provider) {
    return { provider: primary.provider, key: preferredKey, model: primary.model };
  }

  const fallbackOrder: AiProviderKey[] = ["gemini", "claude", "chatgpt", "grok", "deepseek", "kimi"];
  for (const key of fallbackOrder) {
    if (key === preferredKey) continue;
    const candidate = resolveAiProvider(key);
    if (candidate.provider) {
      return { provider: candidate.provider, key, model: candidate.model };
    }
  }

  return { provider: null, key: preferredKey, model: primary.model };
}
