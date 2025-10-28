/**
 * useAntiStress Hook - Manages stress check operations
 * Handles encryption and contract interaction
 */

import { useState } from 'react';
import { Contract, BrowserProvider, hexlify } from 'ethers';
import { encryptStressData } from '../utils/fhe';
import { useFHE } from './useFHE';

// Contract ABI - only the functions we need
// IMPORTANT: externalEuint16 is compiled to bytes32, not bytes!
const ANTI_STRESS_ABI = [
  'function checkStressPrivate(bytes32 bpmExt, bytes32 stressMinExt, bytes proof) external returns (bytes32)',
  'function checkStressPublic(bytes32 bpmExt, bytes32 stressMinExt, bytes proof) external returns (bytes32)',
  'function getMyLastDecisionHandle() external view returns (bytes32)',
  'function policy() external view returns (uint16 bpmThreshold, uint16 stressMinThreshold, uint8 mode)',
  'function setPolicy(uint16 bpmThr, uint16 stressMinThr, uint8 mode) external',
  'function owner() external view returns (address)'
];

interface StressCheckResult {
  success: boolean;
  decisionHandle?: string;
  error?: string;
}

interface Policy {
  bpmThreshold: number;
  stressMinThreshold: number;
  mode: number; // 0 = OR, 1 = AND
}

export function useAntiStress(contractAddress: string) {
  const { initialize } = useFHE();
  const [isChecking, setIsChecking] = useState(false);
  const [policy, setPolicy] = useState<Policy | null>(null);

  /**
   * Check stress level (private result)
   * @param bpm - Heart rate in beats per minute
   * @param stressMinutes - Stress minutes from smartwatch
   * @returns Result with decision handle
   */
  const checkStressPrivate = async (
    bpm: number,
    stressMinutes: number
  ): Promise<StressCheckResult> => {
    try {
      setIsChecking(true);

      // Step 1: Initialize FHE if not already
      await initialize();

      // Step 2: Get wallet and contract
      if (!window.ethereum) {
        throw new Error('Please install MetaMask');
      }

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();

      const contract = new Contract(contractAddress, ANTI_STRESS_ABI, signer);

      // Step 3: Encrypt stress data
      const { handles, inputProof } = await encryptStressData(
        bpm,
        stressMinutes,
        contractAddress,
        userAddress
      );

      console.log('Calling checkStressPrivate with:', {
        bpm,
        stressMinutes,
        handlesLength: handles.length,
        proofLength: inputProof.length
      });

      // Step 4: Call contract with encrypted data
      // Contract expects: (externalEuint16 bpmExt, externalEuint16 stressMinExt, bytes proof)
      const tx = await contract.checkStressPrivate(
        hexlify(handles[0]),  // BPM encrypted handle
        hexlify(handles[1]),  // Stress minutes encrypted handle
        hexlify(inputProof)   // Proof
      );

      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt.hash);

      // Step 5: Get the decision handle
      const decisionHandle = await contract.getMyLastDecisionHandle();

      return {
        success: true,
        decisionHandle
      };
    } catch (error) {
      console.error('Stress check failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    } finally {
      setIsChecking(false);
    }
  };

  /**
   * Check stress level (public result - for testing/debugging)
   */
  const checkStressPublic = async (
    bpm: number,
    stressMinutes: number
  ): Promise<StressCheckResult> => {
    try {
      setIsChecking(true);

      await initialize();

      if (!window.ethereum) {
        throw new Error('Please install MetaMask');
      }

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();

      const contract = new Contract(contractAddress, ANTI_STRESS_ABI, signer);

      const { handles, inputProof } = await encryptStressData(
        bpm,
        stressMinutes,
        contractAddress,
        userAddress
      );

      const tx = await contract.checkStressPublic(
        hexlify(handles[0]),
        hexlify(handles[1]),
        hexlify(inputProof)
      );

      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt.hash);

      const decisionHandle = await contract.getMyLastDecisionHandle();

      return {
        success: true,
        decisionHandle
      };
    } catch (error) {
      console.error('Stress check failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    } finally {
      setIsChecking(false);
    }
  };

  /**
   * Get current policy from contract
   */
  const getPolicy = async (): Promise<Policy | null> => {
    try {
      if (!window.ethereum) {
        throw new Error('Please install MetaMask');
      }

      const provider = new BrowserProvider(window.ethereum);
      const contract = new Contract(contractAddress, ANTI_STRESS_ABI, provider);

      const policyData = await contract.policy();

      const policyObj = {
        bpmThreshold: Number(policyData.bpmThreshold),
        stressMinThreshold: Number(policyData.stressMinThreshold),
        mode: Number(policyData.mode)
      };

      setPolicy(policyObj);
      return policyObj;
    } catch (error) {
      console.error('Failed to get policy:', error);
      return null;
    }
  };

  /**
   * Update policy (owner only)
   */
  const updatePolicy = async (
    bpmThreshold: number,
    stressMinThreshold: number,
    mode: 0 | 1
  ): Promise<boolean> => {
    try {
      if (!window.ethereum) {
        throw new Error('Please install MetaMask');
      }

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new Contract(contractAddress, ANTI_STRESS_ABI, signer);

      const tx = await contract.setPolicy(bpmThreshold, stressMinThreshold, mode);
      await tx.wait();

      // Refresh policy
      await getPolicy();

      return true;
    } catch (error) {
      console.error('Failed to update policy:', error);
      return false;
    }
  };

  return {
    checkStressPrivate,
    checkStressPublic,
    getPolicy,
    updatePolicy,
    isChecking,
    policy
  };
}
