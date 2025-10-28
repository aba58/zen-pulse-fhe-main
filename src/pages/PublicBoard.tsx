import { useState, useEffect } from 'react';
import { Activity, Eye, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ConnectWallet } from '@/components/ConnectWallet';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { Contract, BrowserProvider } from 'ethers';
import { useWeb3 } from '@/contexts/Web3Context';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

const ANTI_STRESS_ABI = [
  'event StressChecked(address indexed user, bytes32 decisionHandle, bool isPublic)',
  'function getMyLastDecisionHandle() external view returns (bytes32)',
];

interface PublicAssessment {
  id: string;
  handle: string;
  address: string;
  timestamp: number;
  blockNumber: number;
  transactionHash: string;
}

export default function PublicBoard() {
  const navigate = useNavigate();
  const { address } = useWeb3();
  const [assessments, setAssessments] = useState<PublicAssessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPublicAssessments();
  }, []);

  const loadPublicAssessments = async () => {
    if (!CONTRACT_ADDRESS) {
      toast({
        title: 'Configuration Error',
        description: 'Contract address not configured',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      if (!window.ethereum) {
        throw new Error('Please install MetaMask');
      }

      const provider = new BrowserProvider(window.ethereum);
      const contract = new Contract(CONTRACT_ADDRESS, ANTI_STRESS_ABI, provider);

      // Get all StressChecked events (isPublic is not indexed, so we can't filter it)
      const filter = contract.filters.StressChecked();
      const events = await contract.queryFilter(filter, -10000); // Last ~10000 blocks

      // Filter for public assessments (isPublic = true) on the client side
      const publicEvents = events.filter(event => {
        const isPublic = event.args?.[2]; // Third parameter is isPublic
        return isPublic === true;
      });

      const publicAssessments: PublicAssessment[] = await Promise.all(
        publicEvents.map(async (event) => {
          const block = await event.getBlock();
          return {
            id: event.transactionHash + '-' + event.index,
            handle: event.args?.[1] || '',
            address: event.args?.[0] || '',
            timestamp: block.timestamp,
            blockNumber: event.blockNumber,
            transactionHash: event.transactionHash,
          };
        })
      );

      // Sort by newest first
      publicAssessments.sort((a, b) => b.timestamp - a.timestamp);

      setAssessments(publicAssessments);

      if (publicAssessments.length === 0) {
        toast({
          title: 'No Public Assessments',
          description: 'No public stress assessments found yet',
        });
      }
    } catch (error: any) {
      console.error('Failed to load public assessments:', error);
      toast({
        title: 'Loading Failed',
        description: error.message || 'Failed to load public assessments',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadPublicAssessments();
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <Activity className="h-8 w-8 text-accent" />
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
                ZenPulse
              </h1>
              <p className="text-sm text-muted-foreground">Public Board</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              My Dashboard
            </Button>
            <ConnectWallet />
          </div>
        </header>

        {/* Public Assessments */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-accent" />
                  Public Assessments
                </CardTitle>
                <CardDescription>
                  Recently submitted public stress assessments from the blockchain
                </CardDescription>
              </div>
              <Button
                onClick={handleRefresh}
                disabled={isLoading}
                className="gradient-zen shadow-zen"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 h-4 w-4" />
                )}
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : assessments.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No Public Assessments Yet</p>
                <p className="text-sm mt-2">
                  Public assessments will appear here when users submit using the "Public" mode
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {assessments.map((assessment) => (
                  <Card key={assessment.id} className="border-border/30 bg-background/30">
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Address:</span>
                          <code className="text-xs font-mono">
                            {assessment.address.slice(0, 6)}...{assessment.address.slice(-4)}
                          </code>
                          {address?.toLowerCase() === assessment.address.toLowerCase() && (
                            <Badge variant="outline" className="ml-2 border-primary/30 text-primary">
                              You
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Decision Handle:</span>
                          <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                            {assessment.handle.slice(0, 10)}...{assessment.handle.slice(-8)}
                          </code>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Time:</span>
                          <span className="text-sm">
                            {new Date(assessment.timestamp * 1000).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Block:</span>
                          <code className="text-xs font-mono">{assessment.blockNumber}</code>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Transaction:</span>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${assessment.transactionHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-primary hover:underline"
                          >
                            {assessment.transactionHash.slice(0, 10)}...
                            {assessment.transactionHash.slice(-8)}
                          </a>
                        </div>

                        <div className="pt-2 border-t border-border/30">
                          <Badge className="bg-primary/20 text-primary border-primary/30">
                            Publicly Decryptable
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="border-primary/20 bg-gradient-card">
          <CardHeader>
            <CardTitle className="text-lg">About Public Assessments</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>
              Public assessments allow transparent verification of the system's recommendations
              while still protecting the raw biometric data through FHE encryption.
            </p>
            <p className="pt-2">
              <strong className="text-foreground">What's visible:</strong> Decision handle that can be decrypted by anyone
            </p>
            <p>
              <strong className="text-foreground">What's protected:</strong> Actual BPM and stress minutes remain encrypted on-chain
            </p>
            <p className="pt-2">
              <strong className="text-foreground">Note:</strong> To decrypt the decision handles, you'll need to use the Zama Gateway API with the proper decryption keys. The handles are stored on-chain and marked as publicly decryptable.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
