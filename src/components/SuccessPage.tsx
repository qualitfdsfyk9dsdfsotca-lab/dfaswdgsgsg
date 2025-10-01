import { useEffect, useState } from 'react';
import { CheckCircle, ExternalLink } from 'lucide-react';

export function SuccessPage() {
  const [shopDomain, setShopDomain] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shop = params.get('shop');
    setShopDomain(shop);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">Installation Successful</h1>
            <p className="text-gray-600">
              Virtual Try-On has been installed on {shopDomain || 'your store'}
            </p>
          </div>

          <div className="pt-6 border-t border-gray-200 space-y-4 text-left">
            <h3 className="font-semibold text-gray-900">Next Steps:</h3>
            <ol className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-3">
                <span className="font-bold text-blue-600">1.</span>
                <span>Go to your Shopify admin and navigate to Online Store → Themes</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-bold text-blue-600">2.</span>
                <span>Click "Customize" on your active theme</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-bold text-blue-600">3.</span>
                <span>Navigate to a product page template</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-bold text-blue-600">4.</span>
                <span>Add the "Virtual Try-On" app block to your product page</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-bold text-blue-600">5.</span>
                <span>Save and publish your changes</span>
              </li>
            </ol>
          </div>

          {shopDomain && (
            <a
              href={`https://${shopDomain}/admin`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all"
            >
              Go to Shopify Admin
              <ExternalLink className="w-5 h-5" />
            </a>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Need help? Contact support or check our documentation
        </p>
      </div>
    </div>
  );
}
