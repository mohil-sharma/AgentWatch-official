// AgentWatch SSO / SAML Authentication
//
// Production-ready SAML Response parsing with XML signature verification.
// Uses xml-crypto for signature validation against the IdP certificate.
// Gated behind SSO_ENABLED environment variable.

import { escapeHtml } from "./utils";

export interface SamlConfig {
  tenant_id: string;
  idp_entity_id: string;
  idp_sso_url: string;
  idp_certificate: string;
  sp_entity_id: string;
  sp_acs_url: string;
  name_id_format: string;
  enabled: boolean;
  tenant_claim?: string;
  tenant_domain_map?: Record<string, string>;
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

import { SignedXml } from "xml-crypto";

export function parseSamlResponse(
  samlResponseBase64: string,
  idpCertificate: string,
  expectedRequestId?: string,
): { success: boolean; subject: string | null; sessionIndex: string | null; inResponseTo: string | null; error: string | null } {
  try {
    const xml = atob(samlResponseBase64.replace(/-/g, "+").replace(/_/g, "/"));

    // Basic structure check
    if (!xml.includes("saml:Assertion") && !xml.includes("Assertion")) {
      return { success: false, subject: null, sessionIndex: null, inResponseTo: null, error: "Missing SAML Assertion" };
    }

    // Verify XML signature
    try {
      const sig = new SignedXml();
      sig.loadSignature(xml);
      const cert = "-----BEGIN CERTIFICATE-----\n" + idpCertificate + "\n-----END CERTIFICATE-----";
      const valid = sig.checkSignature(cert);
      if (!valid) {
        return { success: false, subject: null, sessionIndex: null, inResponseTo: null, error: "Invalid SAML signature" };
      }
    } catch (sigErr) {
      return { success: false, subject: null, sessionIndex: null, inResponseTo: null, error: "Signature verification failed: " + (sigErr instanceof Error ? sigErr.message : String(sigErr)) };
    }

    // Extract NameID
    const nameIdMatch = xml.match(/<saml:NameID[^>]*>([^<]+)<\/saml:NameID>/)
      || xml.match(/<NameID[^>]*>([^<]+)<\/NameID>/);
    const subject = nameIdMatch ? nameIdMatch[1] : null;

    if (!subject) {
      return { success: false, subject: null, sessionIndex: null, inResponseTo: null, error: "Missing NameID in SAML Response" };
    }

    // Extract SessionIndex
    const sessionMatch = xml.match(/SessionIndex="([^"]+)"/);
    const sessionIndex = sessionMatch ? sessionMatch[1] : null;

    // Extract InResponseTo
    const inResponseToMatch = xml.match(/InResponseTo="([^"]+)"/);
    const inResponseTo = inResponseToMatch ? inResponseToMatch[1] : null;

    // Validate InResponseTo matches expected request ID (replay protection)
    if (expectedRequestId && inResponseTo !== expectedRequestId) {
      return { success: false, subject: null, sessionIndex: null, inResponseTo, error: "InResponseTo does not match expected RequestId" };
    }

    // Validate NotOnOrAfter
    const notOnOrAfterMatch = xml.match(/NotOnOrAfter="([^"]+)"/);
    if (notOnOrAfterMatch) {
      const expiry = new Date(notOnOrAfterMatch[1]);
      if (expiry < new Date()) {
        return { success: false, subject: null, sessionIndex: null, inResponseTo: null, error: "SAML Assertion expired" };
      }
    }

    // Validate NotBefore
    const notBeforeMatch = xml.match(/NotBefore="([^"]+)"/);
    if (notBeforeMatch) {
      const notBefore = new Date(notBeforeMatch[1]);
      if (notBefore > new Date()) {
        return { success: false, subject: null, sessionIndex: null, inResponseTo: null, error: "SAML Assertion not yet valid" };
      }
    }

    return { success: true, subject, sessionIndex, inResponseTo, error: null };
  } catch (err) {
    return { success: false, subject: null, sessionIndex: null, inResponseTo: null, error: "Failed to parse SAML Response: " + (err instanceof Error ? err.message : String(err)) };
  }
}

export function mapSubjectToTenant(subject: string, config: SamlConfig): string | null {
  // If domain map is configured, match by email domain
  if (config.tenant_domain_map && subject.includes("@")) {
    const domain = subject.split("@")[1].toLowerCase();
    const mappedTenant = config.tenant_domain_map[domain];
    if (mappedTenant) return mappedTenant;
  }

  // If subject matches the configured tenant_id directly, return it
  if (subject === config.tenant_id) return config.tenant_id;

  // No mapping found — reject the user (do NOT fall back to config.tenant_id)
  return null;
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
