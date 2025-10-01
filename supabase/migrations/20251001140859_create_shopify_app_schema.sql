-- Create Shopify Virtual Try-On App Schema
--
-- 1. New Tables
--   - shopify_stores: Store OAuth credentials and installation data
--   - shopify_sessions: Temporary session management for OAuth flow
--   - try_on_requests: Log all virtual try-on requests and results
--
-- 2. Security
--   - Enable RLS on all tables
--   - Service role policies for backend operations only
--
-- 3. Indexes for performance on frequently queried columns

-- Create shopify_stores table
CREATE TABLE IF NOT EXISTS shopify_stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_domain text UNIQUE NOT NULL,
  access_token text NOT NULL,
  scope text NOT NULL,
  installed_at timestamptz NOT NULL DEFAULT now(),
  uninstalled_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create shopify_sessions table
CREATE TABLE IF NOT EXISTS shopify_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text UNIQUE NOT NULL,
  shop_domain text NOT NULL,
  state text,
  access_token text,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create try_on_requests table
CREATE TABLE IF NOT EXISTS try_on_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_domain text NOT NULL,
  customer_id text,
  product_id text NOT NULL,
  product_image_url text NOT NULL,
  user_image_url text NOT NULL,
  result_image_url text,
  status text NOT NULL DEFAULT 'processing',
  error_message text,
  processing_time_ms integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_shopify_stores_shop_domain ON shopify_stores(shop_domain);
CREATE INDEX IF NOT EXISTS idx_shopify_stores_active ON shopify_stores(is_active);
CREATE INDEX IF NOT EXISTS idx_shopify_sessions_session_id ON shopify_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_shopify_sessions_shop_domain ON shopify_sessions(shop_domain);
CREATE INDEX IF NOT EXISTS idx_try_on_requests_shop_domain ON try_on_requests(shop_domain);
CREATE INDEX IF NOT EXISTS idx_try_on_requests_status ON try_on_requests(status);
CREATE INDEX IF NOT EXISTS idx_try_on_requests_created_at ON try_on_requests(created_at DESC);

-- Enable Row Level Security
ALTER TABLE shopify_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopify_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE try_on_requests ENABLE ROW LEVEL SECURITY;

-- Create restrictive policies (backend only access via service role)
-- No public access - all operations must go through Edge Functions with service role

CREATE POLICY "Service role full access to shopify_stores"
  ON shopify_stores
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access to shopify_sessions"
  ON shopify_sessions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access to try_on_requests"
  ON try_on_requests
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for shopify_stores
DROP TRIGGER IF EXISTS update_shopify_stores_updated_at ON shopify_stores;
CREATE TRIGGER update_shopify_stores_updated_at
  BEFORE UPDATE ON shopify_stores
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();