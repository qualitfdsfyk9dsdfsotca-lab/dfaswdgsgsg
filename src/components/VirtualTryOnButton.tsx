import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { VirtualTryOnModal } from './VirtualTryOnModal';

interface VirtualTryOnButtonProps {
  productId: string;
  productImageUrl: string;
  shopDomain: string;
}

export function VirtualTryOnButton({ productId, productImageUrl, shopDomain }: VirtualTryOnButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-cyan-700 transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <Sparkles className="w-5 h-5" />
        Virtual Try-On
      </button>

      <VirtualTryOnModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productId={productId}
        productImageUrl={productImageUrl}
        shopDomain={shopDomain}
      />
    </>
  );
}
