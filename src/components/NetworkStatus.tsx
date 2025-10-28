import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useWeb3 } from '@/contexts/Web3Context';
import { SEPOLIA_CHAIN_ID } from '@/lib/web3';

export function NetworkStatus() {
  const { address, chainId, isOwner } = useWeb3();

  if (!address) return null;

  const isCorrectChain = chainId === SEPOLIA_CHAIN_ID;

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Network</span>
            <div className="flex items-center gap-2">
              {isCorrectChain ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="text-sm font-medium">Sepolia</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-warning" />
                  <span className="text-sm font-medium text-warning">Wrong Network</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Account</span>
            <span className="text-sm font-mono">
              {address.slice(0, 6)}...{address.slice(-4)}
            </span>
          </div>

          {isOwner && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Role</span>
              <Badge className="bg-primary/20 text-primary border-primary/30">
                <ShieldCheck className="mr-1 h-3 w-3" />
                Owner
              </Badge>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
