# Virtual Try-On Shopify App

An AI-powered Shopify app that enables customers to virtually try on clothing items (dresses, shirts, shorts, and skirts) using Google Gemini 2.5 Flash AI.

## Features

- **AI-Powered Virtual Try-On**: Upload a full-body photo and see how clothing items look on you
- **Seamless Shopify Integration**: Easy OAuth installation flow
- **Theme Extension**: Embed the Virtual Try-On button directly into product pages
- **Real-time Processing**: Fast AI generation using Google Gemini
- **Secure**: Built with Row Level Security and proper authentication
- **Analytics**: Track try-on requests and usage statistics

## Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Backend**: Supabase Edge Functions (Deno)
- **Database**: PostgreSQL (Supabase)
- **AI**: Google Gemini 2.5 Flash
- **Shopify**: OAuth, Theme Extensions, Liquid

## Architecture

```
┌─────────────────┐
│  Shopify Store  │
└────────┬────────┘
         │
         │ (OAuth Flow)
         │
┌────────▼────────┐         ┌──────────────────┐
│  React Frontend │────────▶│  Supabase Edge   │
│  (Installation) │         │    Functions     │
└─────────────────┘         └────────┬─────────┘
                                     │
         ┌───────────────────────────┼──────────────────┐
         │                           │                  │
         ▼                           ▼                  ▼
┌────────────────┐         ┌─────────────────┐  ┌──────────┐
│   PostgreSQL   │         │   Gemini API    │  │ Shopify  │
│   (Supabase)   │         │  (AI Gen Model) │  │   API    │
└────────────────┘         └─────────────────┘  └──────────┘
```

## Project Structure

```
project/
├── src/
│   ├── components/
│   │   ├── VirtualTryOnButton.tsx    # Main CTA button
│   │   ├── VirtualTryOnModal.tsx     # Modal with upload & results
│   │   ├── ShopifyAppInstall.tsx     # Installation page
│   │   ├── SuccessPage.tsx           # Post-install success
│   │   └── ProductDemo.tsx           # Demo product page
│   ├── hooks/
│   │   └── useVirtualTryOn.ts        # Virtual try-on logic
│   ├── types/
│   │   └── shopify.ts                # TypeScript interfaces
│   ├── App.tsx                       # Main app router
│   └── main.tsx                      # Entry point
├── shopify-app/
│   ├── shopify.app.toml              # App configuration
│   └── extensions/
│       └── theme-app-extension/
│           └── blocks/
│               └── virtual-tryon-button.liquid  # Theme block
├── supabase/
│   └── functions/
│       ├── shopify-oauth/            # OAuth & webhooks
│       └── virtual-tryon/            # AI processing
└── DEPLOYMENT.md                     # Deployment guide
```

## Getting Started

### Prerequisites

- Node.js 18+
- Shopify Partner account
- Supabase account
- Google Cloud account (for Gemini API)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd project
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy .env file and fill in values
cp .env.example .env
```

Required environment variables:
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anon key

4. Run the development server:
```bash
npm run dev
```

5. View the demo:
   - Installation page: http://localhost:5173/install
   - Product demo: http://localhost:5173/demo

## Database Schema

The app uses three main tables:

1. **shopify_stores**: Store OAuth credentials and installation status
2. **shopify_sessions**: Temporary session management for OAuth flow
3. **try_on_requests**: Log all virtual try-on requests and results

All tables have Row Level Security enabled and are only accessible via service role.

## Edge Functions

### shopify-oauth
Handles:
- OAuth installation initiation (`/install`)
- OAuth callback and token exchange (`/callback`)
- App uninstall webhooks (`/uninstall`)

### virtual-tryon
Handles:
- Virtual try-on generation (`/generate`)
- Request status checking (`/status`)

## Theme Extension

The Liquid template `virtual-tryon-button.liquid` can be added to any product page in the Shopify theme editor. It includes:
- Custom button styling
- Modal with image upload
- Real-time API integration
- Loading states and error handling

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive deployment instructions.

Quick deployment steps:
1. Set up environment variables in Supabase
2. Create Shopify app in Partner Dashboard
3. Deploy Edge Functions (already deployed)
4. Deploy frontend to Vercel/Netlify
5. Deploy theme extension via Shopify CLI

## Usage

### For Store Owners

1. Install the app from the installation URL
2. Complete OAuth authorization
3. In theme editor, add "Virtual Try-On Button" block to product pages
4. Configure the block with your settings
5. Publish changes

### For Customers

1. Visit a product page with the Virtual Try-On button
2. Click "Virtual Try-On"
3. Upload a full-body photo
4. Wait for AI processing (typically 2-5 seconds)
5. View the generated try-on result

## API Reference

### POST /functions/v1/virtual-tryon/generate

Generate a virtual try-on image.

Request:
```json
{
  "shopDomain": "store.myshopify.com",
  "productId": "prod_123",
  "productImageUrl": "https://...",
  "userImageBase64": "base64_encoded_image",
  "customerId": "optional_customer_id"
}
```

Response:
```json
{
  "success": true,
  "requestId": "uuid",
  "message": "Virtual try-on generated successfully",
  "processingTimeMs": 2500,
  "analysis": "AI analysis text"
}
```

### GET /functions/v1/virtual-tryon/status?requestId=uuid

Check the status of a try-on request.

## Configuration

### Shopify App Settings

Update `shopify-app/shopify.app.toml`:
- `client_id`: Your Shopify API key
- `application_url`: Your deployed app URL
- `redirect_urls`: OAuth callback URLs

### Theme Extension Settings

The theme block accepts:
- `button_text`: Custom button text
- `modal_title`: Modal header text
- `modal_description`: Instructions for users
- `api_url`: Supabase project URL

## Development

### Run Tests
```bash
npm test
```

### Lint Code
```bash
npm run lint
```

### Type Check
```bash
npm run typecheck
```

### Build for Production
```bash
npm run build
```

## Limitations

- Currently uses Gemini 2.5 Flash which is optimized for text generation
- For production-quality image generation, consider integrating Google Imagen or similar
- Image processing time depends on AI API response times
- Rate limits apply based on Gemini API quotas

## Future Enhancements

- [ ] Integration with Google Imagen for higher quality results
- [ ] Support for accessories (hats, jewelry, shoes)
- [ ] Multiple outfit combinations
- [ ] Social sharing features
- [ ] Analytics dashboard for merchants
- [ ] A/B testing capabilities
- [ ] Mobile app version

## Troubleshooting

### Installation Issues
- Verify OAuth redirect URLs match exactly
- Check that API credentials are correct
- Ensure required scopes are granted

### Virtual Try-On Not Working
- Verify Gemini API key is valid
- Check Edge Function logs
- Ensure image is properly formatted (JPEG/PNG)
- Confirm user image shows full body

### Theme Extension Not Showing
- Verify app is installed on the store
- Check that theme supports app blocks (2.0 themes)
- Ensure block is added and published

## Security

- All API keys stored as environment variables
- Row Level Security enabled on all tables
- OAuth tokens encrypted in database
- CORS properly configured
- Rate limiting recommended for production

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support:
- Check the DEPLOYMENT.md guide
- Review Edge Function logs
- Contact Shopify Partner support
- Review Google Gemini API documentation

## Acknowledgments

- Built with Supabase Edge Functions
- Powered by Google Gemini AI
- Designed for Shopify merchants
