-- Product Hunt Launch Promo (PH50)
-- 50% off first month of Pro, limited to 50 redemptions

CREATE TABLE IF NOT EXISTS public.promo_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  promo_code TEXT NOT NULL,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  subscription_id TEXT,
  discount_amount NUMERIC(10,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_promo_redemptions_tenant ON public.promo_redemptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_promo_redemptions_code ON public.promo_redemptions(promo_code);

-- RPC: Check if tenant has redeemed a promo
CREATE OR REPLACE FUNCTION public.has_redeemed_promo(p_tenant_id TEXT, p_promo_code TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS(
    SELECT 1 FROM public.promo_redemptions
    WHERE tenant_id = p_tenant_id AND promo_code = p_promo_code
  );
$$ LANGUAGE sql STABLE;

GRANT EXECUTE ON FUNCTION public.has_redeemed_promo(TEXT, TEXT) TO service_role;

-- RPC: Record a promo redemption
CREATE OR REPLACE FUNCTION public.record_promo_redemption(
  p_tenant_id TEXT,
  p_promo_code TEXT,
  p_subscription_id TEXT,
  p_discount_amount NUMERIC(10,2)
)
RETURNS VOID AS $$
  INSERT INTO public.promo_redemptions (tenant_id, promo_code, subscription_id, discount_amount)
  VALUES (p_tenant_id, p_promo_code, p_subscription_id, p_discount_amount);
$$ LANGUAGE sql;

GRANT EXECUTE ON FUNCTION public.record_promo_redemption(TEXT, TEXT, TEXT, NUMERIC) TO service_role;
