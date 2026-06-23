// AgentWatch SSO / SAML Authentication
//
// IMPLEMENTATION STATUS: EXPERIMENTAL / NOT PRODUCTION-READY
//
// This module provides SAML SSO flow scaffolding. It generates AuthnRequests
// and parses basic SAML Response structure. However:
//
// CRITICAL GAP: XML signature verification is NOT implemented.
// A SAML Response without signature verification is a security vulnerability —
// any attacker can forge a SAML Response and authenticate as any user.
//
// This module is gated behind the SSO_ENABLED environment variable.
// It is DISABLED by default. Do not enable it in production until a proper
// XML signature verification library is integrated (e.g., xml-crypto with
// canonicalization support).
//
// When SSO_ENABLED is not set or false, all SAML endpoints return 501.
//
// TODO before production SSO:
// - Integrate xml-crypto or equivalent for XML signature verification
// - Implement XML canonicalization (C14N)
// - Validate Assertion Conditions (NotBefore, NotOnOrAfter)
// - Validate AudienceRestriction
// - Add IdP certificate rotation support
// - Add SP key pair for signing AuthnRequests

export interface SamlConfig {
  tenant_id: string;
  idp_entity_id: string;
  idp_sso_url: string;
  idp_certificate: string;
  sp_entity_id: string;
  sp_acs_url: string;
  name_id_format: string;
  enabled: boolean;
}

export interface AuthEvent {
  tenant_id: string;
  event_type: "saml_auth_request" | "saml_auth_response" | "saml_auth_success" | "saml_auth_failure" | "saml_logout";
  subject: string | null;
  ip_address: string | null;
  user_agent: string | null;
  details: Record<string, unknown>;
}

function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function generateAuthnRequest(spEntityName: string, acsUrl: string): { requestXml: string; requestId: string; redirectUrl: string } {
  const requestId = "_" + crypto.randomUUID();
  const issueInstant = new Date().toISOString();

  const requestXml = `<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="${requestId}" Version="2.0" IssueInstant="${issueInstant}" AssertionConsumerServiceURL="${acsUrl}" ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"><saml:Issuer>${escapeXml(spEntityName)}</saml:Issuer><samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/></samlp:AuthnRequest>`;

  const encoded = base64UrlEncode(requestXml);

  return { requestXml, requestId, redirectUrl: `?SAMLRequest=${encoded}` };
}

export function parseSamlResponse(samlResponseBase64: string): { success: boolean; subject: string | null; sessionIndex: string | null; error: string | null } {
  // STUBBED: In production, this would:
  // 1. Base64-decode the SAML Response
  // 2. Parse the XML
  // 3. Verify the XML signature against the IdP certificate
  // 4. Check Conditions (NotBefore, NotOnOrAfter)
  // 5. Check AudienceRestriction
  // 6. Extract NameID and SessionIndex
  //
  // For now, we do basic structure validation only.

  try {
    const xml = atob(samlResponseBase64.replace(/-/g, "+").replace(/_/g, "/"));

    // Basic structure check
    if (!xml.includes("saml:Assertion") && !xml.includes("Assertion")) {
      return { success: false, subject: null, sessionIndex: null, error: "Missing SAML Assertion" };
    }

    // Extract NameID (basic regex — production would use XML parser)
    const nameIdMatch = xml.match(/<saml:NameID[^>]*>([^<]+)<\/saml:NameID>/)
      || xml.match(/<NameID[^>]*>([^<]+)<\/NameID>/);
    const subject = nameIdMatch ? nameIdMatch[1] : null;

    if (!subject) {
      return { success: false, subject: null, sessionIndex: null, error: "Missing NameID in SAML Response" };
    }

    // Extract SessionIndex
    const sessionMatch = xml.match(/SessionIndex="([^"]+)"/);
    const sessionIndex = sessionMatch ? sessionMatch[1] : null;

    // WARNING: No signature verification in this stub
    return { success: true, subject, sessionIndex, error: null };
  } catch (err) {
    return { success: false, subject: null, sessionIndex: null, error: `Failed to parse SAML Response: ${err instanceof Error ? err.message : String(err)}` };
  }
}

export function mapSubjectToTenant(subject: string, config: SamlConfig): string | null {
  // In production, this would check the NameID against a tenant user mapping table.
  // For now, the subject IS the tenant identifier for SSO-enabled tenants.
  // This means SSO tenants use their email as the tenant_id, which is a simplification.
  // A production system would have a separate user/tenant mapping table.
  return config.tenant_id;
}

export function buildSamlResponseHtml(acsUrl: string, samlResponse: string, relayState: string): string {
  return `<!DOCTYPE html>
<html>
<head><title>Completing SSO Login...</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"></head>
<body>
<form method="POST" action="${escapeHtml(acsUrl)}" id="samlForm">
  <input type="hidden" name="SAMLResponse" value="${escapeHtml(samlResponse)}">
  <input type="hidden" name="RelayState" value="${escapeHtml(relayState)}">
</form>
<script>document.getElementById('samlForm').submit();</script>
</body>
</html>`;
}

function escapeXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
