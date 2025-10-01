import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const SHOPIFY_API_KEY = Deno.env.get('SHOPIFY_API_KEY')!;
const SHOPIFY_API_SECRET = Deno.env.get('SHOPIFY_API_SECRET')!;
const APP_URL = Deno.env.get('APP_URL')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname.replace('/shopify-oauth', '');

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Handle OAuth installation initiation
    if (path === '/install' && req.method === 'GET') {
      const shop = url.searchParams.get('shop');
      
      if (!shop) {
        return new Response(JSON.stringify({ error: 'Missing shop parameter' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Generate state for CSRF protection
      const state = crypto.randomUUID();
      const sessionId = crypto.randomUUID();

      // Store session
      await supabase.from('shopify_sessions').insert({
        session_id: sessionId,
        shop_domain: shop,
        state: state,
      });

      // Redirect to Shopify OAuth
      const scopes = 'read_products,read_customers';
      const redirectUri = `${APP_URL}/shopify-oauth/callback`;
      const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${SHOPIFY_API_KEY}&scope=${scopes}&redirect_uri=${redirectUri}&state=${state}`;

      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          'Location': installUrl,
        },
      });
    }

    // Handle OAuth callback
    if (path === '/callback' && req.method === 'GET') {
      const code = url.searchParams.get('code');
      const shop = url.searchParams.get('shop');
      const state = url.searchParams.get('state');

      if (!code || !shop || !state) {
        return new Response(JSON.stringify({ error: 'Missing required parameters' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Verify state
      const { data: session } = await supabase
        .from('shopify_sessions')
        .select('*')
        .eq('state', state)
        .eq('shop_domain', shop)
        .maybeSingle();

      if (!session) {
        return new Response(JSON.stringify({ error: 'Invalid state parameter' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Exchange code for access token
      const tokenResponse = await fetch(`https://${shop}/admin/oauth/access_token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: SHOPIFY_API_KEY,
          client_secret: SHOPIFY_API_SECRET,
          code: code,
        }),
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenData.access_token) {
        return new Response(JSON.stringify({ error: 'Failed to obtain access token' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Store or update shop credentials
      const { error: upsertError } = await supabase
        .from('shopify_stores')
        .upsert({
          shop_domain: shop,
          access_token: tokenData.access_token,
          scope: tokenData.scope,
          installed_at: new Date().toISOString(),
          is_active: true,
        }, {
          onConflict: 'shop_domain',
        });

      if (upsertError) {
        console.error('Error storing shop credentials:', upsertError);
        return new Response(JSON.stringify({ error: 'Failed to store credentials' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Clean up session
      await supabase.from('shopify_sessions').delete().eq('state', state);

      // Redirect to success page
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          'Location': `${APP_URL}/success?shop=${shop}`,
        },
      });
    }

    // Handle app uninstall webhook
    if (path === '/uninstall' && req.method === 'POST') {
      const body = await req.json();
      const shop = body.domain;

      if (!shop) {
        return new Response(JSON.stringify({ error: 'Missing shop domain' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Mark shop as uninstalled
      await supabase
        .from('shopify_stores')
        .update({
          is_active: false,
          uninstalled_at: new Date().toISOString(),
        })
        .eq('shop_domain', shop);

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in shopify-oauth:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});