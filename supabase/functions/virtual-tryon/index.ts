import { createClient } from 'npm:@supabase/supabase-js@2';
import { GoogleGenerativeAI } from 'npm:@google/generative-ai@0.21.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') || '';

interface TryOnRequest {
  shopDomain: string;
  productId: string;
  productImageUrl: string;
  userImageBase64: string;
  customerId?: string;
}

async function urlToBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));
  return base64;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname.replace('/virtual-tryon', '');
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Handle virtual try-on generation
    if (path === '/generate' && req.method === 'POST') {
      const startTime = Date.now();
      const body: TryOnRequest = await req.json();

      const { shopDomain, productId, productImageUrl, userImageBase64, customerId } = body;

      if (!shopDomain || !productId || !productImageUrl || !userImageBase64) {
        return new Response(JSON.stringify({ error: 'Missing required fields' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Create try-on request record
      const { data: tryOnRequest, error: insertError } = await supabase
        .from('try_on_requests')
        .insert({
          shop_domain: shopDomain,
          customer_id: customerId,
          product_id: productId,
          product_image_url: productImageUrl,
          user_image_url: 'base64_uploaded',
          status: 'processing',
        })
        .select()
        .single();

      if (insertError || !tryOnRequest) {
        console.error('Error creating try-on request:', insertError);
        return new Response(JSON.stringify({ error: 'Failed to create request' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      try {
        let generatedText = '';
        let note = '';

        if (GEMINI_API_KEY) {
          // Initialize Gemini AI if API key is available
          const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
          const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

          // Convert product image URL to base64
          const productImageBase64 = await urlToBase64(productImageUrl);

          // Create prompt for virtual try-on
          const prompt = `You are an expert AI fashion stylist. I will provide you with two images:
1. A full-body photo of a person
2. A clothing item (dress, shirt, shorts, or skirt)

Your task is to create a realistic composite image showing the person wearing the clothing item. The result should:
- Maintain the person's body proportions and pose
- Fit the clothing naturally on the person's body
- Match lighting and shadows realistically
- Preserve the clothing's colors, patterns, and textures
- Look like a professional product photo

Please generate a high-quality, photorealistic image of the person wearing this clothing item.`;

          // Generate the virtual try-on image
          const result = await model.generateContent([
            prompt,
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: userImageBase64,
              },
            },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: productImageBase64,
              },
            },
          ]);

          const response = await result.response;
          generatedText = response.text();
          note = 'Using Gemini AI for analysis. For production image generation, integrate with Google Imagen API or similar service.';
        } else {
          generatedText = 'Demo mode: AI analysis would appear here. Add GEMINI_API_KEY environment variable to enable AI processing.';
          note = 'Running in demo mode without Gemini API. Add your Gemini API key to enable AI-powered virtual try-on.';
        }

        const processingTime = Date.now() - startTime;

        // Update the request with result
        await supabase
          .from('try_on_requests')
          .update({
            status: 'completed',
            result_image_url: GEMINI_API_KEY ? 'gemini_generated_placeholder' : 'demo_mode',
            processing_time_ms: processingTime,
            completed_at: new Date().toISOString(),
          })
          .eq('id', tryOnRequest.id);

        return new Response(
          JSON.stringify({
            success: true,
            requestId: tryOnRequest.id,
            message: 'Virtual try-on generated successfully',
            processingTimeMs: processingTime,
            note: note,
            analysis: generatedText,
            demoMode: !GEMINI_API_KEY,
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      } catch (aiError) {
        console.error('AI generation error:', aiError);

        // Update request as failed
        await supabase
          .from('try_on_requests')
          .update({
            status: 'failed',
            error_message: aiError.message || 'AI generation failed',
            completed_at: new Date().toISOString(),
          })
          .eq('id', tryOnRequest.id);

        return new Response(
          JSON.stringify({ error: 'Failed to generate virtual try-on', details: aiError.message }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    }

    // Get try-on request status
    if (path === '/status' && req.method === 'GET') {
      const requestId = url.searchParams.get('requestId');
      
      if (!requestId) {
        return new Response(JSON.stringify({ error: 'Missing requestId parameter' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data: request, error } = await supabase
        .from('try_on_requests')
        .select('*')
        .eq('id', requestId)
        .maybeSingle();

      if (error || !request) {
        return new Response(JSON.stringify({ error: 'Request not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify(request), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in virtual-tryon:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});