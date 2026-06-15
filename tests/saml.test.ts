/**
 * SSO / SAML tests.
 *
 * Tests the SAML module's AuthnRequest generation, Response parsing,
 * and tenant mapping. The SAML Response parsing is STUBBED — it does
 * NOT verify XML signatures. This is documented in the module.
 *
 * SSO is gated behind SSO_ENABLED=true. The endpoints return 501 when
 * the flag is not set. This test suite verifies the gate behavior.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { generateAuthnRequest, parseSamlResponse, mapSubjectToTenant, buildSamlResponseHtml, type SamlConfig } from "../src/saml";
import { makeEnv, makeRequest, makeCtx } from "./helpers";

let worker: any;
let env: any;
let ctx: any;

beforeEach(async () => {
  vi.resetModules();
  const mod = await import("../src/index");
  worker = mod.default;
  env = makeEnv({ SSO_ENABLED: "true", SUPABASE_URL: "https://test.supabase.co" });
  ctx = makeCtx();
});

afterEach(() => {
  vi.restoreAllMocks();
});

function makeSamlConfig(overrides: Partial<SamlConfig> = {}): SamlConfig {
  return {
    tenant_id: "tenant_test",
    idp_entity_id: "https://idp.example.com",
    idp_sso_url: "https://idp.example.com/sso",
    idp_certificate: "MIIC...",
    sp_entity_id: "agentwatch-tenant_test",
    sp_acs_url: "https://agent-watch.dev/v1/sso/saml/acs",
    name_id_format: "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
    enabled: true,
    ...overrides,
  };
}

describe("AuthnRequest generation", () => {
  it("generates valid AuthnRequest XML", () => {
    const { requestXml, requestId } = generateAuthnRequest("agentwatch-test", "https://agent-watch.dev/v1/sso/saml/acs");
    expect(requestXml).toContain("samlp:AuthnRequest");
    expect(requestXml).toContain(`ID="${requestId}"`);
    expect(requestXml).toContain("Version=\"2.0\"");
    expect(requestXml).toContain("AssertionConsumerServiceURL");
  });

  it("includes SP issuer", () => {
    const { requestXml } = generateAuthnRequest("agentwatch-test", "https://agent-watch.dev/v1/sso/saml/acs");
    expect(requestXml).toContain("<saml:Issuer>agentwatch-test</saml:Issuer>");
  });

  it("generates unique request IDs", () => {
    const id1 = generateAuthnRequest("sp", "acs").requestId;
    const id2 = generateAuthnRequest("sp", "acs").requestId;
    expect(id1).not.toBe(id2);
  });

  it("generates redirect URL with SAMLRequest", () => {
    const { redirectUrl } = generateAuthnRequest("sp", "acs");
    expect(redirectUrl).toContain("SAMLRequest=");
  });
});

describe("SAML Response parsing", () => {
  it("parses valid SAML Response", () => {
    const xml = `<samlp:Response><saml:Assertion><saml:Subject><saml:NameID>user@example.com</saml:NameID></saml:Subject></saml:Assertion></samlp:Response>`;
    const encoded = btoa(xml);
    const result = parseSamlResponse(encoded);
    expect(result.success).toBe(true);
    expect(result.subject).toBe("user@example.com");
  });

  it("extracts SessionIndex", () => {
    const xml = `<saml:Assertion><saml:AuthnStatement SessionIndex="_session123"><saml:Subject><saml:NameID>user@example.com</saml:NameID></saml:Subject></saml:AuthnStatement></saml:Assertion>`;
    const encoded = btoa(xml);
    const result = parseSamlResponse(encoded);
    expect(result.sessionIndex).toBe("_session123");
  });

  it("rejects response without Assertion", () => {
    const xml = `<samlp:Response><samlp:Status></samlp:Status></samlp:Response>`;
    const encoded = btoa(xml);
    const result = parseSamlResponse(encoded);
    expect(result.success).toBe(false);
    expect(result.error).toContain("Missing SAML Assertion");
  });

  it("rejects response without NameID", () => {
    const xml = `<saml:Assertion><saml:Subject></saml:Subject></saml:Assertion>`;
    const encoded = btoa(xml);
    const result = parseSamlResponse(encoded);
    expect(result.success).toBe(false);
    expect(result.error).toContain("Missing NameID");
  });

  it("handles malformed base64", () => {
    const result = parseSamlResponse("not-valid-base64!!!");
    expect(result.success).toBe(false);
    expect(result.error).toContain("Failed to parse");
  });

  it("handles empty input", () => {
    const result = parseSamlResponse("");
    expect(result.success).toBe(false);
  });

  it("WARNING: does not verify XML signatures (stubbed)", () => {
    // This test explicitly documents that signature verification is NOT implemented.
    // In production, this MUST be implemented before SSO is used with real IdPs.
    const xml = `<saml:Assertion><saml:Subject><saml:NameID>attacker@evil.com</saml:NameID></saml:Subject></saml:Assertion>`;
    const encoded = btoa(xml);
    const result = parseSamlResponse(encoded);
    // This succeeds even though there's no signature — this is the documented limitation
    expect(result.success).toBe(true);
    expect(result.subject).toBe("attacker@evil.com");
  });
});

describe("Tenant mapping", () => {
  it("maps subject to configured tenant", () => {
    const config = makeSamlConfig({ tenant_id: "tenant_acme" });
    const tenant = mapSubjectToTenant("user@acme.com", config);
    expect(tenant).toBe("tenant_acme");
  });

  it("returns configured tenant regardless of subject", () => {
    const config = makeSamlConfig({ tenant_id: "tenant_fixed" });
    expect(mapSubjectToTenant("anyone@example.com", config)).toBe("tenant_fixed");
    expect(mapSubjectToTenant("different@example.com", config)).toBe("tenant_fixed");
  });
});

describe("SSO Response HTML", () => {
  it("generates auto-submit form", () => {
    const html = buildSamlResponseHtml("https://acs.example.com", "base64response", "relay");
    expect(html).toContain("<form");
    expect(html).toContain("method=\"POST\"");
    expect(html).toContain("SAMLResponse");
    expect(html).toContain("RelayState");
    expect(html).toContain(".submit()");
  });

  it("escapes HTML in parameters", () => {
    const html = buildSamlResponseHtml("https://acs.example.com", "<script>alert(1)</script>", "relay");
    // The input value should be escaped, but the form still has a legitimate <script> for auto-submit
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain('value="<script>');
  });
});

describe("SSO gate behavior", () => {
  it("parseSamlResponse works regardless of gate (module-level function)", () => {
    // The gate is enforced at the Worker endpoint level, not in the module functions.
    // Module functions are tested independently. The gate prevents the Worker from
    // reaching these functions when SSO_ENABLED is not set.
    const xml = `<saml:Assertion><saml:Subject><saml:NameID>user@example.com</saml:NameID></saml:Subject></saml:Assertion>`;
    const result = parseSamlResponse(btoa(xml));
    expect(result.success).toBe(true);
  });

  it("documented: SAML signature verification is NOT implemented", () => {
    // This test exists to ensure we never accidentally remove the documentation
    // about the missing signature verification. If someone implements it, they
    // should update this test to verify it works.
    const forgedXml = `<saml:Assertion><saml:Subject><saml:NameID>attacker@evil.com</saml:NameID></saml:Subject></saml:Assertion>`;
    const result = parseSamlResponse(btoa(forgedXml));
    // This SHOULD fail in a production implementation, but currently succeeds
    // because signatures are not verified. This is the documented gap.
    expect(result.success).toBe(true);
  });
});

describe("SAML Worker Endpoints", () => {
  it("GET /v1/sso/saml/init returns 302 redirect to IdP", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request) => {
      const urlStr = typeof url === 'string' ? url : (url as Request).url || url.toString();
      if (urlStr.includes("supabase.co")) {
        return new Response(JSON.stringify({
          idp_sso_url: "https://idp.example.com/sso",
          idp_entity_id: "https://idp.example.com",
          sp_entity_id: "aw-test",
          sp_acs_url: "https://agent-watch.dev/v1/sso/saml/acs"
        }), { status: 200, headers: { "content-type": "application/json" } });
      }
      return new Response("ok", { status: 200 });
    });

    const req = makeRequest("GET", "/v1/sso/saml/init?tenant_id=tenant_a", {});
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("https://idp.example.com/sso");
  });

  it("GET /v1/sso/saml/init returns 501 when SSO_ENABLED is false", async () => {
    const noSsoEnv = makeEnv({ SSO_ENABLED: "false" });
    const req = makeRequest("GET", "/v1/sso/saml/init?tenant_id=tenant_a", {});
    const res = await worker.fetch(req, noSsoEnv, ctx);
    expect(res.status).toBe(501);
  });

  it("POST /v1/sso/saml/acs returns HTML response and maps tenant", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request) => {
      const urlStr = typeof url === 'string' ? url : (url as Request).url || url.toString();
      if (urlStr.includes("supabase.co")) {
        if (urlStr.includes("get_tenant_saml_config")) {
          return new Response(JSON.stringify({
            tenant_id: "tenant_mapped",
            mapping_rules: [{ attribute: "email", pattern: ".*@test.com", target_tenant: "tenant_mapped" }]
          }), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response(JSON.stringify({}), { status: 200, headers: { "content-type": "application/json" } });
      }
      return new Response("ok", { status: 200 });
    });

    const xml = `<saml:Assertion><saml:Subject><saml:NameID>user@test.com</saml:NameID></saml:Subject></saml:Assertion>`;
    
    // We need to use FormData for the POST body
    const formData = new FormData();
    formData.append("SAMLResponse", btoa(xml));
    formData.append("RelayState", "aw_test_token_1");
    
    const req = new Request("https://agent-watch.dev/v1/sso/saml/acs", {
      method: "POST",
      body: formData
    });
    
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain("SSO Login Successful");
  });
});
