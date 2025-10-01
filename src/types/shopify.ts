export interface ShopifyProduct {
  id: string;
  title: string;
  images: Array<{
    src: string;
    alt?: string;
  }>;
  variants: Array<{
    id: string;
    title: string;
    price: string;
  }>;
}

export interface TryOnRequest {
  shopDomain: string;
  productId: string;
  productImageUrl: string;
  userImageBase64: string;
  customerId?: string;
}

export interface TryOnResponse {
  success: boolean;
  requestId: string;
  message: string;
  processingTimeMs: number;
  note?: string;
  analysis?: string;
}
