const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, '..', 'llm_pricing_database.csv');
const outPath = path.join(__dirname, '..', 'src', 'pricing.ts');

const csvData = fs.readFileSync(csvPath, 'utf8');
const lines = csvData.split('\n');

const exactMap = {};
const fuzzyArray = [];

for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line) continue;
  
  // Basic CSV parsing splitting by comma
  const cols = line.split(',');
  const provider = cols[0];
  const model = cols[1];
  const operator = cols[2];
  const prompt = parseFloat(cols[3]) || 0;
  const completion = parseFloat(cols[4]) || 0;
  const prompt_cache_write = parseFloat(cols[5]) || 0;
  const prompt_cache_read = parseFloat(cols[6]) || 0;
  
  const obj = { prompt, completion, prompt_cache_write, prompt_cache_read };
  
  if (operator === 'equals') {
    exactMap[model] = obj;
  } else {
    fuzzyArray.push({ operator, model, ...obj });
  }
}

// Ensure a fallback default
if (!exactMap['default']) {
  exactMap['default'] = { prompt: 0.50, completion: 1.50, prompt_cache_write: 0, prompt_cache_read: 0 };
}

const tsContent = `// AUTO-GENERATED FILE. DO NOT EDIT DIRECTLY.
// Generated from llm_pricing_database.csv

export interface ModelPricing {
  prompt: number; // USD per 1M prompt tokens
  completion: number; // USD per 1M completion tokens
  prompt_cache_write: number;
  prompt_cache_read: number;
}

export interface FuzzyModelPricing extends ModelPricing {
  operator: "includes" | "startsWith";
  model: string;
}

export const EXACT_MATCH_PRICING: Record<string, ModelPricing> = ${JSON.stringify(exactMap, null, 2)};

export const FUZZY_MATCH_PRICING: FuzzyModelPricing[] = ${JSON.stringify(fuzzyArray, null, 2)};

/**
 * Calculates the exact cost in USD for a given request.
 * Cost calculation is per 1 million tokens.
 *
 * @param promptTokens The number of prompt/input tokens.
 * @param completionTokens The number of completion/output tokens.
 * @param model The ID of the model used.
 * @returns The total cost in USD.
 */
export function calculateCost(promptTokens: number, completionTokens: number, model: string | null | undefined): number {
  if (!model) return 0;
  
  let pricing = EXACT_MATCH_PRICING[model];
  
  // If the exact model ID isn't found, try fuzzy matching
  if (!pricing) {
    for (const rule of FUZZY_MATCH_PRICING) {
      if (rule.operator === "includes" && model.includes(rule.model)) {
        pricing = rule;
        break;
      }
      if (rule.operator === "startsWith" && model.startsWith(rule.model)) {
        pricing = rule;
        break;
      }
    }
  }

  // Fallback to default if absolutely no match
  if (!pricing) {
    pricing = EXACT_MATCH_PRICING["default"];
  }

  const promptCost = (promptTokens / 1_000_000) * pricing.prompt;
  const completionCost = (completionTokens / 1_000_000) * pricing.completion;

  return promptCost + completionCost;
}
`;

fs.writeFileSync(outPath, tsContent);
console.log('Successfully generated src/pricing.ts with ' + Object.keys(exactMap).length + ' exact models and ' + fuzzyArray.length + ' fuzzy models.');
