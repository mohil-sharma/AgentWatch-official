const MAX_SCAN_CHARS = 256 * 1024;
const EDGE_SCAN_CHARS = MAX_SCAN_CHARS / 2;
const MAX_STRUCTURED_CANDIDATES = 256;

const EMAIL_RE = /\b[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,253}\.[A-Z]{2,63}\b/i;
const SSN_RE = /\b(?!000|666|9\d{2})\d{3}[- ]?(?!00)\d{2}[- ]?(?!0000)\d{4}\b/;
const AWS_ACCESS_KEY_RE = /\b(?:AKIA|ASIA|AIDA|AROA|AGPA|ANPA)[A-Z0-9]{16}\b/;
const STRIPE_SECRET_KEY_RE = /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/;
const GITHUB_TOKEN_RE = /\b(?:gh[pousr]_[A-Za-z0-9_]{36,255}|github_pat_[A-Za-z0-9_]{22,255})\b/;
const CREDIT_CARD_CANDIDATE_RE = /(?=(?:^|[^\d])((?:\d[ -]?){13,19})(?!\d))/g;
const JWT_CANDIDATE_RE = /\b[A-Za-z0-9_-]{10,512}\.[A-Za-z0-9_-]{10,4096}\.[A-Za-z0-9_-]{16,1024}\b/g;

const HIGH_ENTROPY_MIN_SCORE = 3.25;
const JWT_SIGNATURE_MIN_ENTROPY = 3.5;

const TAG_ORDER = [
  "PII_EMAIL",
  "PII_SSN",
  "FINANCIAL_CREDIT_CARD",
  "SECRET_AWS_ACCESS_KEY",
  "SECRET_STRIPE",
  "SECRET_GITHUB",
  "SECRET_JWT",
] as const;

export type RiskTag = (typeof TAG_ORDER)[number];

function boundedScanText(text: string): string {
  if (text.length <= MAX_SCAN_CHARS) return text;
  const midStart = Math.floor((text.length - EDGE_SCAN_CHARS) / 2);
  const midChunk = text.slice(midStart, midStart + EDGE_SCAN_CHARS);
  return `${text.slice(0, EDGE_SCAN_CHARS)}\n${midChunk}\n${text.slice(-EDGE_SCAN_CHARS)}`;
}

function shannonEntropy(value: string): number {
  if (!value) return 0;
  const counts = new Map<string, number>();
  for (const char of value) {
    counts.set(char, (counts.get(char) || 0) + 1);
  }
  let entropy = 0;
  const length = value.length;
  for (const count of counts.values()) {
    const probability = count / length;
    entropy -= probability * Math.log2(probability);
  }
  return entropy;
}

function digitsOnly(value: string): string {
  let digits = "";
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code >= 48 && code <= 57) digits += value[i];
  }
  return digits;
}

function safeInt(value: string): number {
  return /^\d+$/.test(value) ? parseInt(value, 10) : -1;
}

function hasKnownCardPrefix(digits: string): boolean {
  const p2 = safeInt(digits.slice(0, 2));
  const p3 = safeInt(digits.slice(0, 3));
  const p4 = safeInt(digits.slice(0, 4));
  const p6 = safeInt(digits.slice(0, 6));
  const len = digits.length;

  if (digits.startsWith("4") && (len === 13 || len === 16 || len === 19)) return true;
  if (len === 15 && (p2 === 34 || p2 === 37)) return true;
  if (len === 16 && ((p2 >= 51 && p2 <= 55) || (p4 >= 2221 && p4 <= 2720))) return true;
  if ((len === 16 || len === 19) && (digits.startsWith("6011") || digits.startsWith("65") || (p3 >= 644 && p3 <= 649) || (p6 >= 622126 && p6 <= 622925))) return true;
  return (len === 16 || len === 17 || len === 18 || len === 19) && p4 >= 3528 && p4 <= 3589;
}

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits.charCodeAt(i) - 48;
    if (digit < 0 || digit > 9) return false;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function hasCreditCard(text: string): boolean {
  CREDIT_CARD_CANDIDATE_RE.lastIndex = 0;
  let checked = 0;
  let match: RegExpExecArray | null;
  while ((match = CREDIT_CARD_CANDIDATE_RE.exec(text)) !== null && checked < MAX_STRUCTURED_CANDIDATES) {
    checked++;
    CREDIT_CARD_CANDIDATE_RE.lastIndex = match.index + 1;
    const digits = digitsOnly(match[1]);
    if (digits.length >= 13 && digits.length <= 19 && hasKnownCardPrefix(digits) && passesLuhn(digits)) {
      return true;
    }
  }
  return false;
}

function hasAwsAccessKey(text: string): boolean {
  const re = new RegExp(AWS_ACCESS_KEY_RE.source, "g");
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (shannonEntropy(match[0]) >= HIGH_ENTROPY_MIN_SCORE) return true;
  }
  return false;
}

function hasStripeSecretKey(text: string): boolean {
  const re = new RegExp(STRIPE_SECRET_KEY_RE.source, "g");
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const tail = match[0].split("_").slice(2).join("_");
    if (tail.length >= 20 && shannonEntropy(tail) >= HIGH_ENTROPY_MIN_SCORE) return true;
  }
  return false;
}

function looksLikeJwtHeader(segment: string): boolean {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalized.length % 4)) % 4;
  try {
    const decoded = Buffer.from(normalized + "=".repeat(padding), "base64").toString("utf-8");
    return decoded.includes('"alg"') && decoded.includes('"typ"');
  } catch {
    return false;
  }
}

function hasHighEntropyJwt(text: string): boolean {
  JWT_CANDIDATE_RE.lastIndex = 0;
  let checked = 0;
  let match: RegExpExecArray | null;
  while ((match = JWT_CANDIDATE_RE.exec(text)) !== null && checked < MAX_STRUCTURED_CANDIDATES) {
    checked++;
    const parts = match[0].split(".");
    if (parts.length === 3 && looksLikeJwtHeader(parts[0]) && shannonEntropy(parts[2]) >= JWT_SIGNATURE_MIN_ENTROPY) {
      return true;
    }
  }
  return false;
}

export function analyzeText(text: string): RiskTag[] {
  if (!text) return [];
  const scan = boundedScanText(text);
  const risks = new Set<string>();

  if (EMAIL_RE.test(scan)) risks.add("PII_EMAIL");
  if (SSN_RE.test(scan)) risks.add("PII_SSN");
  if (hasCreditCard(scan)) risks.add("FINANCIAL_CREDIT_CARD");
  if (hasAwsAccessKey(scan)) risks.add("SECRET_AWS_ACCESS_KEY");
  if (STRIPE_SECRET_KEY_RE.test(scan)) risks.add("SECRET_STRIPE");
  if (GITHUB_TOKEN_RE.test(scan)) risks.add("SECRET_GITHUB");
  if (hasHighEntropyJwt(scan)) risks.add("SECRET_JWT");

  return TAG_ORDER.filter((tag) => risks.has(tag));
}