import { BrowserProvider, JsonRpcSigner } from 'ethers';

// Ethereum Sepolia Testnet
export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC = 'https://rpc.ankr.com/eth_sepolia';

export interface Web3State {
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  address: string | null;
  chainId: number | null;
  isOwner: boolean;
}

export async function connectWallet(): Promise<Web3State> {
  if (!window.ethereum) {
    throw new Error('Please install MetaMask or another Web3 wallet');
  }

  const provider = new BrowserProvider(window.ethereum);
  const accounts = await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  const address = accounts[0];
  const network = await provider.getNetwork();
  const chainId = Number(network.chainId);

  return {
    provider,
    signer,
    address,
    chainId,
    isOwner: false, // Will be checked against contract
  };
}

export async function switchToSepolia(): Promise<void> {
  if (!window.ethereum) {
    throw new Error('No wallet detected');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}` }],
    });
  } catch (error: any) {
    // Chain not added, try to add it
    if (error.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}`,
            chainName: 'Sepolia',
            nativeCurrency: {
              name: 'Sepolia ETH',
              symbol: 'ETH',
              decimals: 18,
            },
            rpcUrls: [SEPOLIA_RPC],
            blockExplorerUrls: ['https://sepolia.etherscan.io'],
          },
        ],
      });
    } else {
      throw error;
    }
  }
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
