export interface ModelPricing {
  prompt: number; // USD per 1M prompt tokens
  completion: number; // USD per 1M completion tokens
}

export const PRICING_MAP: Record<string, ModelPricing> = {
  // OpenAI Models (Modern 5.x Series)
  "gpt-5.5-pro": { prompt: 10.00, completion: 30.00 },
  "gpt-5.5": { prompt: 5.00, completion: 15.00 },
  "gpt-5.4": { prompt: 2.50, completion: 15.00 },
  "gpt-5.4-mini": { prompt: 0.15, completion: 0.60 },
  "gpt-5.4-nano": { prompt: 0.20, completion: 1.25 },
  "gpt-5.4-pro": { prompt: 30.00, completion: 180.00 },

  // OpenAI Models (Legacy 4.x/3.x Series)
  "gpt-4o": { prompt: 5.00, completion: 15.00 },
  "gpt-4o-2024-05-13": { prompt: 5.00, completion: 15.00 },
  "gpt-4o-2024-08-06": { prompt: 2.50, completion: 10.00 },
  "chatgpt-4o-latest": { prompt: 5.00, completion: 15.00 },
  "gpt-4o-mini": { prompt: 0.15, completion: 0.60 },
  "gpt-4o-mini-2024-07-18": { prompt: 0.15, completion: 0.60 },
  "gpt-4-turbo": { prompt: 10.00, completion: 30.00 },
  "gpt-4-turbo-preview": { prompt: 10.00, completion: 30.00 },
  "gpt-4": { prompt: 30.00, completion: 60.00 },
  "gpt-3.5-turbo": { prompt: 0.50, completion: 1.50 },
  "gpt-3.5-turbo-0125": { prompt: 0.50, completion: 1.50 },

  // Anthropic Models (Modern 4/5 Series)
  "claude-fable-5": { prompt: 10.00, completion: 50.00 },
  "claude-mythos-5": { prompt: 10.00, completion: 50.00 },
  "claude-opus-4.8": { prompt: 5.00, completion: 25.00 },
  "claude-sonnet-4.6": { prompt: 3.00, completion: 15.00 },
  "claude-haiku-4.5": { prompt: 1.00, completion: 5.00 },

  // Anthropic Models (Legacy 3 Series)
  "claude-3-5-sonnet-20240620": { prompt: 3.00, completion: 15.00 },
  "claude-3-5-sonnet-latest": { prompt: 3.00, completion: 15.00 },
  "claude-3-opus-20240229": { prompt: 15.00, completion: 75.00 },
  "claude-3-sonnet-20240229": { prompt: 3.00, completion: 15.00 },
  "claude-3-haiku-20240307": { prompt: 0.25, completion: 1.25 },

  // Google Gemini Models (1.x Series - Legacy)
  "gemini-1.5-pro": { prompt: 1.25, completion: 5.00 }, // Under 128k context, approx rate
  "gemini-1.5-pro-latest": { prompt: 1.25, completion: 5.00 },
  "gemini-1.5-flash": { prompt: 0.075, completion: 0.30 }, // Under 128k context, approx rate
  "gemini-1.5-flash-latest": { prompt: 0.075, completion: 0.30 },
  "gemini-1.0-pro": { prompt: 0.50, completion: 1.50 },

  // Google Gemini Models (2.x / 3.x Series)
  "gemini-2.0-flash": { prompt: 0.10, completion: 0.40 },
  "gemini-2.5-flash": { prompt: 0.30, completion: 2.50 },
  "gemini-2.5-pro": { prompt: 1.25, completion: 10.00 },
  "gemini-3.1-pro": { prompt: 2.00, completion: 12.00 },

  // Xiaomi / Mimo Models
  "mimo-v2-flash": { prompt: 0.14, completion: 0.28 }, // Routed to v2.5
  "mimo-v2-omni": { prompt: 0.14, completion: 0.28 },
  "mimo-v2-pro": { prompt: 0.435, completion: 0.87 }, // Routed to v2.5-pro
  "mimo-v2.5": { prompt: 0.14, completion: 0.28 },
  "mimo-v2.5-pro": { prompt: 0.435, completion: 0.87 },
  "mimo-v2.5-pro-ultraspeed": { prompt: 0.435, completion: 0.87 },
  
  // Default fallback if unknown (blended $3.00/1M rate)
  "default": { prompt: 1.00, completion: 3.00 }
};

/**
 * Calculates the exact USD cost for a given model and token usage.
 * @param promptTokens The number of prompt/input tokens.
 * @param completionTokens The number of completion/output tokens.
 * @param model The ID of the model used.
 * @returns The total cost in USD.
 */
export function calculateCost(promptTokens: number, completionTokens: number, model: string | null | undefined): number {
  if (!model) return 0;
  
  let pricing = PRICING_MAP[model];
  
  // If the exact model ID isn't found, try basic matching (e.g., if model is "gpt-5.5-something")
  if (!pricing) {
    for (const [key, val] of Object.entries(PRICING_MAP)) {
      if (key !== "default" && model.includes(key)) {
        pricing = val;
        break;
      }
    }
  }

  // Fallback to default if absolutely no match
  if (!pricing) {
    pricing = PRICING_MAP["default"];
  }

  const promptCost = (promptTokens / 1_000_000) * pricing.prompt;
  const completionCost = (completionTokens / 1_000_000) * pricing.completion;

  return promptCost + completionCost;
}
