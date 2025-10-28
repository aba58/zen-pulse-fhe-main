/**
 * StressResult Component
 * Displays the encrypted decision result
 */

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle2, XCircle, Clock, Shield, RefreshCw } from 'lucide-react';
import { Contract, BrowserProvider } from 'ethers';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

const ANTI_STRESS_ABI = [
  'function getMyLastDecisionHandle() external view returns (bytes32)',
  'function hasDecision(address user) external view returns (bool)'
];

export function StressResult() {
  const [decisionHandle, setDecisionHandle] = useState<string | null>(null);
  const [hasDecision, setHasDecision] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const loadDecision = async () => {
    if (!CONTRACT_ADDRESS) return;

    try {
      setIsLoading(true);

      if (!window.ethereum) {
        console.error('MetaMask not found');
        return;
      }

      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();

      const contract = new Contract(CONTRACT_ADDRESS, ANTI_STRESS_ABI, provider);

      const hasDecisionResult = await contract.hasDecision(userAddress);
      setHasDecision(hasDecisionResult);

      if (hasDecisionResult) {
        const handle = await contract.getMyLastDecisionHandle();
        setDecisionHandle(handle);
      }
    } catch (error) {
      console.error('Failed to load decision:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDecision();
  }, []);

  if (!CONTRACT_ADDRESS) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Configuration Error</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>
              Contract address not configured. Please set VITE_CONTRACT_ADDRESS environment variable.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!hasDecision) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Your Result</CardTitle>
            <Button variant="ghost" size="icon" onClick={loadDecision} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <CardDescription>No stress check performed yet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Clock className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Complete a stress check to see your encrypted result here
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <CardTitle>Your Encrypted Result</CardTitle>
          </div>
          <Button variant="ghost" size="icon" onClick={loadDecision} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        <CardDescription>
          Your stress check decision is stored privately on-chain
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Decision Handle */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Shield className="w-4 h-4" />
            Encrypted Decision Handle
          </div>
          <div className="p-4 bg-muted rounded-lg font-mono text-xs break-all">
            {decisionHandle}
          </div>
        </div>

        {/* Explanation */}
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Privacy Protected:</strong> This encrypted handle contains your break
            recommendation (mandatory or optional), but the actual value is hidden. Only you can
            decrypt it with your private key.
          </AlertDescription>
        </Alert>

        {/* How to Interpret */}
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-semibold text-sm">Understanding Your Result:</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <strong>If result = 1 (Mandatory):</strong> Your stress indicators suggest taking a
                break now for your wellbeing
              </div>
            </div>
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div>
                <strong>If result = 0 (Optional):</strong> Your stress levels are within normal
                range, but you can still take a break if needed
              </div>
            </div>
          </div>
        </div>

        {/* Technical Note */}
        <div className="pt-4 border-t">
          <details className="text-sm">
            <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">
              Technical Details
            </summary>
            <div className="mt-3 space-y-2 text-xs text-muted-foreground">
              <p>
                • Your heart rate and stress data were encrypted using{' '}
                <strong>Fully Homomorphic Encryption (FHE)</strong>
              </p>
              <p>• The smart contract computed the decision on encrypted data</p>
              <p>• The result remains encrypted until you choose to decrypt it</p>
              <p>• No one, including the contract owner, can see your actual biometric values</p>
            </div>
          </details>
        </div>
      </CardContent>
    </Card>
  );
}
