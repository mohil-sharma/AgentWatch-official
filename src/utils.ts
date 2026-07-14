export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export function sanitizeErrorText(text: string): string {
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]")
    .replace(/\b\d{4,}\b/g, "[REDACTED]")
    .slice(0, 200);
}

// Simple YAML parser for AgentWatch policy schema
// Handles our specific nested structure — not a general-purpose YAML parser
export function parsePolicyYaml(yaml: string): Record<string, unknown> {
  const lines = yaml.split("\n");
  const root: Record<string, unknown> = {};
  // Stack tracks the current nesting path
  const stack: Array<{ key: string; obj: any; indent: number }> = [{ key: "", obj: root, indent: -1 }];

  for (const rawLine of lines) {
    const line = rawLine.replace(/\r$/, "");
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const indent = line.search(/\S/);
    const content = line.trim();

    // Pop stack to find parent at correct indent level
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }

    const parent = stack[stack.length - 1];

    // List item: - value
    if (content.startsWith("- ")) {
      const item = content.slice(2).trim().replace(/^["']|["']$/g, "");
      if (!Array.isArray(parent.obj)) {
        // Convert parent to array
        const parentObj = stack.length >= 2 ? stack[stack.length - 2].obj : root;
        const key = parent.key;
        parent.obj = [];
        parentObj[key] = parent.obj;
      }
      parent.obj.push(item);
      continue;
    }

    // Key: value or Key: (nested)
    if (content.includes(":")) {
      const colonIdx = content.indexOf(":");
      const key = content.slice(0, colonIdx).trim();
      const value = content.slice(colonIdx + 1).trim();

      if (value) {
        // Leaf value
        const parsed = isNaN(Number(value)) ? value.replace(/^["']|["']$/g, "") : Number(value);
        if (Array.isArray(parent.obj)) {
          // We're inside an array — shouldn't happen with key:value, treat as object
          const newObj: Record<string, unknown> = {};
          newObj[key] = parsed;
          const grandparent = stack.length >= 2 ? stack[stack.length - 2].obj : root;
          const lastIdx = parent.obj.length - 1;
          if (lastIdx >= 0 && typeof parent.obj[lastIdx] === "object") {
            parent.obj[lastIdx][key] = parsed;
          }
        } else {
          parent.obj[key] = parsed;
        }
      } else {
        // Nested object or array placeholder
        const newObj: Record<string, unknown> = {};
        parent.obj[key] = newObj;
        stack.push({ key, obj: newObj, indent });
      }
    }
  }

  return root;
}

export function escapeJsString(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/`/g, "\\`")
    .replace(/\$\{/g, "\\${")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r")
    .replace(/\t/g, "\\t")
    .replace(/\0/g, "\\0");
}

export function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function cspHeaders(nonce: string): Record<string, string> {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Content-Security-Policy": `default-src 'self'; script-src 'self' 'unsafe-inline' 'nonce-${nonce}' https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://checkout.razorpay.com https://api.razorpay.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://fonts.googleapis.com; img-src 'self' data: https:; connect-src 'self' https://api.agent-watch.dev https://api.razorpay.com https://checkout.razorpay.com https://cdn.jsdelivr.net; frame-src 'self' https://checkout.razorpay.com https://api.razorpay.com`,
  };
}
