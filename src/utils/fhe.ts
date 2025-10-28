/**
 * FHE Utility Functions for Zen Pulse Anti-Stress App
 * Based on Zama FHE Complete Guide v8.0
 *
 * This module handles:
 * - SDK initialization
 * - FHE instance creation
 * - Encrypted data creation
 */

import { createInstance, initSDK, SepoliaConfig } from '@zama-fhe/relayer-sdk/bundle';
import { getAddress } from 'ethers';

// Singleton instance to avoid multiple initializations
let fheInstance: any = null;
let initPromise: Promise<any> | null = null;

/**
 * Initialize FHE SDK and create instance
 * This function ensures only one initialization happens
 *
 * @returns FHE instance
 */
export async function initializeFHE(): Promise<any> {
  // Return existing instance if available
  if (fheInstance) {
    return fheInstance;
  }

  // Return existing promise if initialization is in progress
  if (initPromise) {
    return initPromise;
  }

  // Start initialization
  initPromise = (async () => {
    try {
      console.log('Initializing FHE SDK...');

      // Step 1: Initialize WASM module (required before createInstance)
      await initSDK();
      console.log('WASM module initialized');

      // Step 2: Create FHE instance with Sepolia configuration
      const instance = await createInstance(SepoliaConfig);
      console.log('FHE instance created successfully');

      fheInstance = instance;
      return instance;
    } catch (error) {
      console.error('FHE initialization failed:', error);
      initPromise = null; // Reset promise to allow retry
      throw error;
    }
  })();

  return initPromise;
}

/**
 * Create encrypted input for the contract
 *
 * @param contractAddress - The contract address (must be checksum format)
 * @param userAddress - The user's wallet address
 * @returns Encrypted input object
 */
export async function createEncryptedInput(
  contractAddress: string,
  userAddress: string
) {
  const fhe = await initializeFHE();

  // Ensure address is in checksum format
  const contractAddr = getAddress(contractAddress) as `0x${string}`;

  return fhe.createEncryptedInput(contractAddr, userAddress);
}

/**
 * Encrypt heart rate (BPM) and stress minutes
 *
 * @param bpm - Heart rate in beats per minute (0-255)
 * @param stressMinutes - Stress minutes (0-1440)
 * @param contractAddress - Target contract address
 * @param userAddress - User's wallet address
 * @returns Object containing encrypted handles and proof
 */
export async function encryptStressData(
  bpm: number,
  stressMinutes: number,
  contractAddress: string,
  userAddress: string
): Promise<{
  handles: Uint8Array[];
  inputProof: Uint8Array;
}> {
  const fhe = await initializeFHE();

  // Validate inputs
  if (bpm < 0 || bpm > 255) {
    throw new Error('BPM must be between 0 and 255');
  }
  if (stressMinutes < 0 || stressMinutes > 1440) {
    throw new Error('Stress minutes must be between 0 and 1440');
  }

  // Ensure address is in checksum format
  const contractAddr = getAddress(contractAddress) as `0x${string}`;

  // Create encrypted input
  const input = fhe.createEncryptedInput(contractAddr, userAddress);

  // Add both values (must be in same order as contract expects)
  // Contract expects: (externalEuint16 bpmExt, externalEuint16 stressMinExt, bytes proof)
  input.add16(bpm);           // First parameter: BPM as euint16
  input.add16(stressMinutes); // Second parameter: stress minutes as euint16

  // Encrypt and get handles + proof
  const encrypted = await input.encrypt();

  console.log('Encrypted stress data:', {
    bpm,
    stressMinutes,
    handlesCount: encrypted.handles.length
  });

  return encrypted;
}

/**
 * Check if FHE is initialized
 * @returns boolean indicating initialization status
 */
export function isFHEInitialized(): boolean {
  return fheInstance !== null;
}

/**
 * Reset FHE instance (for testing or re-initialization)
 */
export function resetFHE(): void {
  fheInstance = null;
  initPromise = null;
  console.log('FHE instance reset');
}
