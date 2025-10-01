import { VirtualTryOnButton } from './VirtualTryOnButton';

interface Product {
  id: string;
  title: string;
  price: string;
  image: string;
  category: string;
}

const DEMO_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    title: 'Summer Floral Dress',
    price: '$89.99',
    image: 'https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Dresses',
  },
  {
    id: 'prod_2',
    title: 'Casual Cotton T-Shirt',
    price: '$29.99',
    image: 'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Shirts',
  },
  {
    id: 'prod_3',
    title: 'Denim Shorts',
    price: '$49.99',
    image: 'https://images.pexels.com/photos/1381556/pexels-photo-1381556.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Shorts',
  },
  {
    id: 'prod_4',
    title: 'Elegant Midi Skirt',
    price: '$64.99',
    image: 'https://images.pexels.com/photos/7679454/pexels-photo-7679454.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Skirts',
  },
];

export function ProductDemo() {
  const shopDomain = 'demo-store.myshopify.com';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Fashion Store Demo</h1>
          <p className="text-gray-600 mt-2">Try on clothes virtually with AI</p>
        </div>
      </header>

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {DEMO_PRODUCTS.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
            >
              <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                    {product.category}
                  </p>
                  <h3 className="text-lg font-semibold text-gray-900 mt-1">
                    {product.title}
                  </h3>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{product.price}</p>
                </div>
                <VirtualTryOnButton
                  productId={product.id}
                  productImageUrl={product.image}
                  shopDomain={shopDomain}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Info Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold mb-4">How Virtual Try-On Works</h2>
            <div className="space-y-3 text-blue-50">
              <p className="flex items-start gap-3">
                <span className="font-bold text-xl">1.</span>
                <span>Click the "Virtual Try-On" button on any product</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="font-bold text-xl">2.</span>
                <span>Upload a full-body photo of yourself</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="font-bold text-xl">3.</span>
                <span>Our AI generates a realistic image showing how the item looks on you</span>
              </p>
              <p className="flex items-start gap-3">
                <span className="font-bold text-xl">4.</span>
                <span>Make confident purchasing decisions with visual confidence</span>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
