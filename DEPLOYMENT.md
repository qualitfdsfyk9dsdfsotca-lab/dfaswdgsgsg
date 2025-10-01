# Virtual Try-On Shopify App - Deployment Guide

This guide covers everything you need to deploy your Virtual Try-On Shopify app to production.

## Prerequisites

- A Shopify Partner account
- A Supabase account with a project set up
- A Google Cloud account with Gemini API access
- Node.js 18+ installed

## Architecture Overview

The app consists of:
- **Frontend**: React app for installation flow and product demo
- **Backend**: Supabase Edge Functions for OAuth and AI processing
- **Database**: Supabase PostgreSQL for storing shop credentials and try-on requests
- **Theme Extension**: Liquid template for embedding the Virtual Try-On button in Shopify themes

## Step 1: Configure Environment Variables

### Required Environment Variables

The following environment variables need to be configured in your Supabase project:

1. **SHOPIFY_API_KEY**: Your Shopify app's API key (from Shopify Partner Dashboard)
2. **SHOPIFY_API_SECRET**: Your Shopify app's API secret
3. **APP_URL**: Your deployed application URL (e.g., https://your-domain.com)
4. **GEMINI_API_KEY**: Your Google Gemini API key

### Setting Environment Variables in Supabase

You can set these via the Supabase Dashboard:
1. Go to your project settings
2. Navigate to Edge Functions
3. Add secrets for each environment variable

Or use the Supabase CLI:
```bash
supabase secrets set SHOPIFY_API_KEY=your_key_here
supabase secrets set SHOPIFY_API_SECRET=your_secret_here
supabase secrets set APP_URL=https://your-domain.com
supabase secrets set GEMINI_API_KEY=your_gemini_key_here
```

## Step 2: Create Shopify App

1. Go to your [Shopify Partner Dashboard](https://partners.shopify.com/)
2. Click "Apps" → "Create app"
3. Choose "Create app manually"
4. Fill in the app details:
   - **App name**: Virtual Try-On
   - **App URL**: Your deployed frontend URL
   - **Allowed redirection URL(s)**:
     - `https://your-domain.com/shopify-oauth/callback`

5. In the API access section, request these scopes:
   - `read_products`
   - `read_customers`

6. Copy your API key and API secret

## Step 3: Configure Webhooks

In your Shopify app settings:

1. Go to "Webhooks" section
2. Subscribe to `app/uninstalled` webhook
3. Set webhook URL to: `https://your-supabase-url.supabase.co/functions/v1/shopify-oauth/uninstall`

## Step 4: Get Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the API key for use in environment variables

## Step 5: Deploy Edge Functions

The Edge Functions are already deployed to your Supabase project:
- `shopify-oauth`: Handles OAuth installation and webhooks
- `virtual-tryon`: Processes virtual try-on requests with Gemini AI

Verify they're deployed:
```bash
# List deployed functions
supabase functions list
```

## Step 6: Deploy Frontend

### Option A: Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Deploy: `vercel --prod`
3. Set environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Option B: Deploy to Netlify

1. Install Netlify CLI: `npm i -g netlify-cli`
2. Build: `npm run build`
3. Deploy: `netlify deploy --prod --dir=dist`
4. Set environment variables in Netlify dashboard

### Option C: Deploy to Any Static Host

1. Build: `npm run build`
2. Upload the `dist` folder to your host
3. Configure environment variables as needed

## Step 7: Update Configuration Files

Update `shopify-app/shopify.app.toml`:
```toml
client_id = "YOUR_ACTUAL_SHOPIFY_API_KEY"
application_url = "https://your-actual-domain.com"

[auth]
redirect_urls = [
  "https://your-actual-domain.com/shopify-oauth/callback"
]
```

Update the theme extension `shopify-app/extensions/theme-app-extension/blocks/virtual-tryon-button.liquid`:
- Set the `api_url` default to your Supabase URL

## Step 8: Deploy Theme Extension

1. Install Shopify CLI: `npm install -g @shopify/cli @shopify/app`
2. Navigate to the shopify-app directory: `cd shopify-app`
3. Login: `shopify auth login`
4. Deploy extension: `shopify app deploy`

## Step 9: Test Installation Flow

1. Visit your app installation URL: `https://your-domain.com/install`
2. Enter a test store domain (use a development store)
3. Complete OAuth flow
4. Verify the app appears in the store's admin

## Step 10: Test Virtual Try-On

1. In the test store's theme editor:
   - Go to Online Store → Themes → Customize
   - Navigate to a product page
   - Add the "Virtual Try-On Button" app block
   - Configure the block settings with your Supabase URL
   - Save and publish

2. Visit a product page on the storefront
3. Click "Virtual Try-On" button
4. Upload a full-body image
5. Verify the AI processing works

## Production Checklist

- [ ] All environment variables set correctly
- [ ] Shopify app created and configured
- [ ] OAuth redirect URLs match deployment URL
- [ ] Webhooks configured for app uninstall
- [ ] Edge Functions deployed and working
- [ ] Frontend deployed and accessible
- [ ] Theme extension deployed
- [ ] Database migrations applied
- [ ] Test installation on a development store
- [ ] Test virtual try-on functionality
- [ ] Monitor Edge Function logs for errors

## Monitoring and Maintenance

### Check Edge Function Logs
```bash
supabase functions logs shopify-oauth
supabase functions logs virtual-tryon
```

### Monitor Database
Check the Supabase dashboard for:
- `shopify_stores`: Active installations
- `try_on_requests`: Usage statistics and error rates

### Performance Optimization

1. **Image Processing**: Consider adding image compression before sending to Gemini API
2. **Caching**: Implement caching for frequently requested try-ons
3. **Rate Limiting**: Add rate limits to prevent abuse

## Troubleshooting

### OAuth Flow Issues
- Verify redirect URLs match exactly
- Check that API key and secret are correct
- Ensure scopes are properly requested

### Virtual Try-On Not Working
- Verify Gemini API key is valid and has quota
- Check Edge Function logs for errors
- Ensure CORS headers are properly set

### Theme Extension Not Appearing
- Verify extension is deployed: `shopify app deploy`
- Check that the app is installed on the store
- Ensure the store's theme supports app blocks

## Cost Considerations

- **Supabase**: Free tier includes 500MB database, 2GB bandwidth
- **Gemini API**: Check Google AI pricing for API calls
- **Shopify**: App listing may require monthly fees

## Support

For issues or questions:
- Check Supabase Edge Function logs
- Review Shopify app status in Partner Dashboard
- Monitor Gemini API usage and quotas

## Security Notes

- Never commit API keys or secrets to version control
- Use environment variables for all sensitive data
- Implement rate limiting to prevent abuse
- Regularly rotate API keys
- Monitor for unusual activity in Edge Function logs
