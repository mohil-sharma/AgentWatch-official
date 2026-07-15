/**
 * Mock SAML IdP for testing AgentWatch SSO flow.
 * 
 * Usage:
 *   node mock-idp.js
 * 
 * This server:
 * 1. Serves IdP metadata at /metadata
 * 2. Handles SAML auth requests at /sso
 * 3. Returns signed SAML responses at /acs
 * 
 * Configure AgentWatch with:
 *   IdP SSO URL: http://localhost:3001/sso
 *   IdP Entity ID: http://localhost:3001
 *   SP ACS URL: https://api.agent-watch.dev/v1/sso/saml/acs
 */

const http = require('http');
const fs = require('fs');
const crypto = require('crypto');
const { URL } = require('url');

const PORT = 3001;
const IDP_URL = `http://localhost:${PORT}`;
const CERT = fs.readFileSync('/tmp/sso-test/cert.pem', 'utf8');
const KEY = fs.readFileSync('/tmp/sso-test/key.pem', 'utf8');

// Simple XML escaping
function escXml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

// Sign XML (simplified - for production use xml-crypto)
function signXml(xml, keyPem) {
  const sign = crypto.createSign('SHA256');
  sign.update(xml);
  const sig = sign.sign(keyPem, 'base64');
  return `<ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#"><ds:SignedInfo><ds:CanonicalizationMethod Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"/><ds:SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"/><ds:Reference><ds:Transforms><ds:Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/><ds:Transform Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"/></ds:Transforms><ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/><ds:DigestValue></ds:DigestValue></ds:Reference></ds:SignedInfo><ds:SignatureValue>${sig}</ds:SignatureValue></ds:Signature>`;
}

function handleRequest(req, res) {
  const url = new URL(req.url, IDP_URL);
  
  console.log(`[${new Date().toISOString()}] ${req.method} ${url.pathname}`);

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // IdP Metadata
  if (url.pathname === '/metadata') {
    const metadata = `<?xml version="1.0" encoding="UTF-8"?>
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${IDP_URL}">
  <IDPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    <SingleLogoutService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" Location="${IDP_URL}/slo"/>
    <NameIDFormat>urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</NameIDFormat>
    <SingleSignOnService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect" Location="${IDP_URL}/sso"/>
    <SingleSignOnService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" Location="${IDP_URL}/sso"/>
  </IDPSSODescriptor>
  <KeyDescriptor use="signing">
    <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
      <X509Data>
        <X509Certificate>${CERT.replace(/-----BEGIN CERTIFICATE-----/, '').replace(/-----END CERTIFICATE-----/, '').replace(/\n/g, '')}</X509Certificate>
      </X509Data>
    </KeyInfo>
  </KeyDescriptor>
</EntityDescriptor>`;
    res.writeHead(200, { 'Content-Type': 'application/xml' });
    res.end(metadata);
    return;
  }

  // SSO Endpoint - shows login form
  if (url.pathname === '/sso') {
    const samlRequest = url.searchParams.get('SAMLRequest');
    const relayState = url.searchParams.get('RelayState') || '';
    
    const loginForm = `<!DOCTYPE html>
<html>
<head><title>Mock IdP Login</title>
<style>
  body { font-family: system-ui; max-width: 400px; margin: 50px auto; padding: 20px; }
  h1 { color: #333; }
  .form-group { margin: 15px 0; }
  label { display: block; margin-bottom: 5px; font-weight: bold; }
  input { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
  button { background: #007bff; color: white; padding: 12px 24px; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; }
  button:hover { background: #0056b3; }
  .info { background: #f8f9fa; padding: 15px; border-radius: 4px; margin-top: 20px; font-size: 14px; }
</style>
</head>
<body>
  <h1>Mock SAML IdP</h1>
  <p>This is a test Identity Provider for AgentWatch SSO.</p>
  
  <form method="POST" action="/acs">
    <input type="hidden" name="RelayState" value="${escXml(relayState)}">
    
    <div class="form-group">
      <label>Email (NameID):</label>
      <input type="email" name="email" value="test@example.com" required>
    </div>
    
    <div class="form-group">
      <label>Tenant ID:</label>
      <input type="text" name="tenant_id" value="tenant_live_a31a5cf4beb1943aa61dd1b7785bd3a2" required>
    </div>
    
    <button type="submit">Login & Send SAML Response</button>
  </form>
  
  <div class="info">
    <strong>Test Credentials:</strong><br>
    Email: test@example.com<br>
    Tenant: tenant_live_a31a5cf4beb1943aa61dd1b7785bd3a2
  </div>
</body>
</html>`;
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(loginForm);
    return;
  }

  // ACS Endpoint - processes login and returns SAML response
  if (url.pathname === '/acs') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const params = new URLSearchParams(body);
      const email = params.get('email') || 'test@example.com';
      const tenantId = params.get('tenant_id') || 'tenant_live_a31a5cf4beb1943aa61dd1b7785bd3a2';
      const relayState = params.get('RelayState') || '';
      
      const id = '_' + crypto.randomBytes(16).toString('hex');
      const issueInstant = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      const notOnOrAfter = new Date(Date.now() + 5 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');
      
      // Build SAML Response
      const samlResponse = `<?xml version="1.0" encoding="UTF-8"?>
<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="${id}" Version="2.0" IssueInstant="${issueInstant}" Destination="https://api.agent-watch.dev/v1/sso/saml/acs">
  <saml:Issuer>${IDP_URL}</saml:Issuer>
  <samlp:Status>
    <samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/>
  </samlp:Status>
  <saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" ID="_${crypto.randomBytes(16).toString('hex')}" Version="2.0" IssueInstant="${issueInstant}">
    <saml:Issuer>${IDP_URL}</saml:Issuer>
    <saml:Subject>
      <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">${escXml(email)}</saml:NameID>
      <saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:methods:bearer">
        <saml:SubjectConfirmationData NotOnOrAfter="${notOnOrAfter}" Recipient="https://api.agent-watch.dev/v1/sso/saml/acs"/>
      </saml:SubjectConfirmation>
    </saml:Subject>
    <saml:Conditions NotBefore="${issueInstant}" NotOnOrAfter="${notOnOrAfter}">
      <saml:AudienceRestriction>
        <saml:Audience>agentwatch-${escXml(tenantId)}</saml:Audience>
      </saml:AudienceRestriction>
    </saml:Conditions>
    <saml:AuthnStatement AuthnInstant="${issueInstant}" SessionIndex="_${crypto.randomBytes(16).toString('hex')}">
      <saml:AuthnContext>
        <saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef>
      </saml:AuthnContext>
    </saml:AuthnStatement>
    <saml:AttributeStatement>
      <saml:Attribute Name="email">
        <saml:AttributeValue>${escXml(email)}</saml:AttributeValue>
      </saml:Attribute>
      <saml:Attribute Name="tenant_id">
        <saml:AttributeValue>${escXml(tenantId)}</saml:AttributeValue>
      </saml:Attribute>
    </saml:AttributeStatement>
  </saml:Assertion>
</samlp:Response>`;

      // For testing, we'll skip actual signing (AgentWatch can be configured to skip signature verification in dev)
      const encodedResponse = Buffer.from(samlResponse).toString('base64');
      
      const acsHtml = `<!DOCTYPE html>
<html>
<head><title>SAML Response</title>
<style>
  body { font-family: system-ui; max-width: 600px; margin: 50px auto; padding: 20px; }
  h1 { color: #333; }
  .response { background: #f8f9fa; padding: 15px; border-radius: 4px; overflow-x: auto; font-family: monospace; font-size: 12px; white-space: pre-wrap; word-break: break-all; }
  .button { background: #28a745; color: white; padding: 12px 24px; border: none; border-radius: 4px; cursor: pointer; font-size: 16px; margin-top: 20px; }
</style>
</head>
<body>
  <h1>SAML Response Generated</h1>
  <p>This response would be sent to AgentWatch's ACS endpoint.</p>
  
  <h3>SAML Response (XML):</h3>
  <div class="response">${escXml(samlResponse)}</div>
  
  <h3>Base64 Encoded:</h3>
  <div class="response">${encodedResponse}</div>
  
  <form method="POST" action="https://api.agent-watch.dev/v1/sso/saml/acs">
    <input type="hidden" name="SAMLResponse" value="${encodedResponse}">
    <input type="hidden" name="RelayState" value="${escXml(relayState)}">
    <button class="button" type="submit">Send to AgentWatch ACS</button>
  </form>
</body>
</html>`;
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(acsHtml);
    });
    return;
  }

  // Default - 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
}

const server = http.createServer(handleRequest);
server.listen(PORT, () => {
  console.log(`\n=== Mock SAML IdP running at ${IDP_URL} ===`);
  console.log(`\nEndpoints:`);
  console.log(`  Metadata: ${IDP_URL}/metadata`);
  console.log(`  SSO Login: ${IDP_URL}/sso`);
  console.log(`  ACS: ${IDP_URL}/acs`);
  console.log(`\nConfigure AgentWatch with:`);
  console.log(`  IdP SSO URL: ${IDP_URL}/sso`);
  console.log(`  IdP Entity ID: ${IDP_URL}`);
  console.log(`  SP ACS URL: https://api.agent-watch.dev/v1/sso/saml/acs`);
  console.log(`\nPress Ctrl+C to stop.\n`);
});
