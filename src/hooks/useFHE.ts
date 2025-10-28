/**
 * useFHE Hook - Manages FHE SDK initialization
 * Based on Zama FHE Complete Guide Best Practices
 */

import { useState, useEffect } from 'react';
import { initializeFHE, isFHEInitialized } from '../utils/fhe';

export function useFHE() {
  const [fhe, setFhe] = useState<any>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Check if already initialized on mount
  useEffect(() => {
    if (isFHEInitialized()) {
      initializeFHE().then(setFhe).catch(console.error);
    }
  }, []);

  /**
   * Initialize FHE SDK
   * This is called lazily when user actually needs to encrypt data
   */
  const initialize = async () => {
    if (fhe) {
      return fhe; // Already initialized
    }

    if (isInitializing) {
      return; // Initialization in progress
    }

    try {
      setIsInitializing(true);
      setError(null);

      const instance = await initializeFHE();
      setFhe(instance);

      return instance;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('FHE initialization failed');
      setError(error);
      console.error('FHE initialization error:', error);
      throw error;
    } finally {
      setIsInitializing(false);
    }
  };

  return {
    fhe,
    initialize,
    isInitializing,
    isInitialized: !!fhe,
    error
  };
}
