import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BrowserProvider, JsonRpcSigner } from 'ethers';
import { connectWallet, switchToSepolia, SEPOLIA_CHAIN_ID, Web3State } from '@/lib/web3';
import { toast } from '@/hooks/use-toast';

interface Web3ContextType extends Web3State {
  connect: () => Promise<void>;
  disconnect: () => void;
  isConnecting: boolean;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Web3State>({
    provider: null,
    signer: null,
    address: null,
    chainId: null,
    isOwner: false,
  });
  const [isConnecting, setIsConnecting] = useState(false);

  const connect = async () => {
    try {
      setIsConnecting(true);
      const newState = await connectWallet();

      if (newState.chainId !== SEPOLIA_CHAIN_ID) {
        toast({
          title: 'Wrong Network',
          description: 'Switching to Sepolia Testnet...',
        });
        await switchToSepolia();
        // Reconnect after switch
        const updatedState = await connectWallet();
        setState(updatedState);
        // Store connection state in localStorage
        localStorage.setItem('walletConnected', 'true');
      } else {
        setState(newState);
        // Store connection state in localStorage
        localStorage.setItem('walletConnected', 'true');
      }

      toast({
        title: 'Wallet Connected',
        description: `Connected to ${newState.address?.slice(0, 6)}...${newState.address?.slice(-4)}`,
      });
    } catch (error: any) {
      toast({
        title: 'Connection Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    setState({
      provider: null,
      signer: null,
      address: null,
      chainId: null,
      isOwner: false,
    });
    // Remove connection state from localStorage
    localStorage.removeItem('walletConnected');
    toast({
      title: 'Wallet Disconnected',
    });
  };

  // Auto-reconnect on mount if previously connected
  useEffect(() => {
    const wasConnected = localStorage.getItem('walletConnected');
    if (wasConnected === 'true' && window.ethereum) {
      // Silently reconnect without showing toast
      connectWallet()
        .then((newState) => {
          setState(newState);
        })
        .catch((error) => {
          console.error('Auto-reconnect failed:', error);
          // Clear the flag if auto-reconnect fails
          localStorage.removeItem('walletConnected');
        });
    }
  }, []);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnect();
        } else {
          connect();
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  return (
    <Web3Context.Provider value={{ ...state, connect, disconnect, isConnecting }}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
}
