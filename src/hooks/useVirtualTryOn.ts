import { useState } from 'react';
import type { TryOnRequest, TryOnResponse } from '../types/shopify';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

export function useVirtualTryOn() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TryOnResponse | null>(null);

  const generateTryOn = async (request: TryOnRequest) => {
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/virtual-tryon/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate virtual try-on');
      }

      const data: TryOnResponse = await response.json();
      setResult(data);
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const resetState = () => {
    setIsProcessing(false);
    setError(null);
    setResult(null);
  };

  return {
    generateTryOn,
    isProcessing,
    error,
    result,
    resetState,
  };
}
