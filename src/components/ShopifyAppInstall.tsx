import { useState } from 'react';
import { Store, ArrowRight } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

export function ShopifyAppInstall() {
  const [shopDomain, setShopDomain] = useState('');
  const [isInstalling, setIsInstalling] = useState(false);

  const handleInstall = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!shopDomain) return;

    setIsInstalling(true);

    // Ensure proper domain format
    let formattedDomain = shopDomain.trim();
    if (!formattedDomain.endsWith('.myshopify.com')) {
      formattedDomain = `${formattedDomain}.myshopify.com`;
    }

    // Redirect to OAuth installation
    window.location.href = `${SUPABASE_URL}/functions/v1/shopify-oauth/install?shop=${formattedDomain}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl mb-4">
              <Store className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Virtual Try-On</h1>
            <p className="text-gray-600">
              Let your customers try on clothes virtually using AI
            </p>
          </div>

          <form onSubmit={handleInstall} className="space-y-4">
            <div>
              <label htmlFor="shop" className="block text-sm font-medium text-gray-700 mb-2">
                Your Shopify Store
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="shop"
                  value={shopDomain}
                  onChange={(e) => setShopDomain(e.target.value)}
                  placeholder="your-store"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  disabled={isInstalling}
                  required
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                  .myshopify.com
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isInstalling || !shopDomain}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isInstalling ? 'Installing...' : 'Install App'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <div className="pt-6 border-t border-gray-200 space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm">Features:</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>AI-powered virtual try-on for dresses, shirts, shorts, and skirts</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>Easy integration with your product pages</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>Increase conversions by reducing size uncertainty</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>Powered by Google Gemini 2.5 Flash</span>
              </li>
            </ul>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          By installing, you agree to grant read access to products and customers
        </p>
      </div>
    </div>
  );
}
