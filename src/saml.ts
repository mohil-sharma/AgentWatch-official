// AgentWatch SSO / SAML Authentication
//
// Implementation boundaries:
// - This module handles SAML AuthnRequest generation and ACS endpoint logic.
// - SAML Response XML parsing is STUBBED — production use requires a proper
//   XML parser and signature verification library (e.g., xml2js + xml-crypto).
// - The module validates basic SAML Response structure but does NOT verify
//   XML signatures. This is explicitly documented.
// - Tenant mapping is done via the NameID (email) from the SAML Response.
// - Auth events are logged to Supabase for audit.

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
<head><title>Completing SSO Login...</title></head>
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
