#!/bin/bash
# Insert SAML config into Supabase for AgentWatch SSO testing
# Usage: ./setup-sso-test.sh

set -e

# These need to be filled in from your Supabase dashboard
SUPABASE_URL="${SUPABASE_URL:-}"
SUPABASE_KEY="${SUPABASE_SERVICE_ROLE_KEY:-}"
TENANT_ID="tenant_live_a31a5cf4beb1943aa61dd1b7785bd3a2"
IDP_URL="http://localhost:3001/sso"
IDP_ENTITY="http://localhost:3001"
SP_ENTITY="agentwatch-${TENANT_ID}"
SP_ACS="https://api.agent-watch.dev/v1/sso/saml/acs"

# Read the certificate
CERT=$(cat /tmp/sso-test/cert.pem | sed -n '/-----BEGIN CERTIFICATE-----/,/-----END CERTIFICATE-----/p')

if [ -z "$SUPABASE_URL" ] || [ -z "$SUPABASE_KEY" ]; then
  echo "Error: Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables"
  echo "  export SUPABASE_URL=https://your-project.supabase.co"
  echo "  export SUPABASE_SERVICE_ROLE_KEY=your-service-role-key"
  exit 1
fi

echo "Inserting SAML config for tenant: $TENANT_ID"

# Insert via Supabase REST API (assumes saml_configs table exists)
curl -s -X POST "${SUPABASE_URL}/rest/v1/saml_configs" \
  -H "apikey: ${SUPABASE_KEY}" \
  -H "Authorization: Bearer ${SUPABASE_KEY}" \
  -H "Content-Type: application/json" \
  -H "Prefer: resolution=merge-duplicates" \
  -d "{
    \"tenant_id\": \"${TENANT_ID}\",
    \"idp_sso_url\": \"${IDP_URL}\",
    \"idp_entity_id\": \"${IDP_ENTITY}\",
    \"sp_entity_id\": \"${SP_ENTITY}\",
    \"sp_acs_url\": \"${SP_ACS}\",
    \"x509_certificate\": $(echo "$CERT" | jq -Rs .)
  }"

echo ""
echo "SAML config inserted successfully!"
echo ""
echo "Test SSO flow:"
echo "  1. Open http://localhost:3001/sso in your browser"
echo "  2. Or test the AgentWatch endpoint:"
echo "     curl -H 'Authorization: Bearer aw_live_034085aa66e9165a97ad32f0e8206273702ec8d93fc1a760' https://api.agent-watch.dev/v1/sso/saml/init"
