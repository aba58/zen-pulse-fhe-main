import { Wallet, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWeb3 } from '@/contexts/Web3Context';

export function ConnectWallet() {
  const { address, connect, disconnect, isConnecting } = useWeb3();

  if (address) {
    return (
      <Button
        onClick={disconnect}
        variant="outline"
        className="border-primary/30 hover:border-primary/60 hover:bg-primary/10"
      >
        <Wallet className="mr-2 h-4 w-4" />
        {address.slice(0, 6)}...{address.slice(-4)}
      </Button>
    );
  }

  return (
    <Button
      onClick={connect}
      disabled={isConnecting}
      className="gradient-zen shadow-zen hover:shadow-pulse transition-all"
    >
      {isConnecting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="mr-2 h-4 w-4" />
          Connect Wallet
        </>
      )}
    </Button>
  );
}
