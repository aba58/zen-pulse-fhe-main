import { useState, useEffect } from 'react';
import { Activity, Lock, Unlock, Loader2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ConnectWallet } from '@/components/ConnectWallet';
import { NetworkStatus } from '@/components/NetworkStatus';
import { useWeb3 } from '@/contexts/Web3Context';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { useAntiStress } from '@/hooks/useAntiStress';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

export default function Dashboard() {
  const { address } = useWeb3();
  const navigate = useNavigate();
  const [bpm, setBpm] = useState('');
  const [stressMinutes, setStressMinutes] = useState('');
  const [lastResult, setLastResult] = useState<any>(null);

  const { checkStressPrivate, checkStressPublic, isChecking, getPolicy, policy } = useAntiStress(CONTRACT_ADDRESS);

  // Load policy on mount
  useEffect(() => {
    if (CONTRACT_ADDRESS) {
      getPolicy();
    }
  }, [CONTRACT_ADDRESS]);

  const handleSubmit = async (isPublic: boolean) => {
    if (!address) {
      toast({
        title: 'Wallet Not Connected',
        description: 'Please connect your wallet first',
        variant: 'destructive',
      });
      return;
    }

    if (!CONTRACT_ADDRESS) {
      toast({
        title: 'Configuration Error',
        description: 'Contract address not configured. Please set VITE_CONTRACT_ADDRESS.',
        variant: 'destructive',
      });
      return;
    }

    const bpmValue = parseInt(bpm);
    const stressValue = parseInt(stressMinutes);

    if (!bpmValue || !stressValue || bpmValue < 0 || stressValue < 0) {
      toast({
        title: 'Invalid Input',
        description: 'Please enter valid positive numbers',
        variant: 'destructive',
      });
      return;
    }

    if (bpmValue > 255 || stressValue > 1440) {
      toast({
        title: 'Input Out of Range',
        description: 'BPM should be under 255 and stress minutes under 1440',
        variant: 'destructive',
      });
      return;
    }

    try {
      toast({
        title: 'Encrypting Data',
        description: `Your health data is being encrypted with FHE...`,
      });

      // Call the appropriate function based on privacy mode
      const result = isPublic
        ? await checkStressPublic(bpmValue, stressValue)
        : await checkStressPrivate(bpmValue, stressValue);

      if (result.success) {
        setLastResult({
          handle: result.decisionHandle,
          isPublic,
          timestamp: new Date().toISOString(),
        });

        toast({
          title: 'Assessment Submitted',
          description: 'Your encrypted assessment has been recorded on-chain',
        });

        setBpm('');
        setStressMinutes('');
      } else {
        toast({
          title: 'Submission Failed',
          description: result.error || 'Unknown error occurred',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Submission Failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  if (!address) {
    return (
      <div className="min-h-screen p-4 md:p-8 flex items-center justify-center">
        <Card className="max-w-md w-full border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Connect Your Wallet</CardTitle>
            <CardDescription>
              Please connect your wallet to access the dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ConnectWallet />
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="w-full"
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <Activity className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                ZenPulse
              </h1>
              <p className="text-sm text-muted-foreground">My Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/public')}>
              Public Board
            </Button>
            <ConnectWallet />
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Input Section */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Stress Assessment
                </CardTitle>
                <CardDescription>
                  Enter your health metrics. Data will be encrypted before submission.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="border-primary/30 bg-primary/5">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Your raw data never leaves your device in plain form. All encryption happens client-side.
                  </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bpm">Heart Rate (BPM)</Label>
                    <Input
                      id="bpm"
                      type="number"
                      min="0"
                      max="300"
                      value={bpm}
                      onChange={(e) => setBpm(e.target.value)}
                      placeholder="e.g., 75"
                      className="bg-background/50"
                    />
                    <p className="text-xs text-muted-foreground">
                      Your current beats per minute
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stress">Stress Duration (minutes)</Label>
                    <Input
                      id="stress"
                      type="number"
                      min="0"
                      max="1440"
                      value={stressMinutes}
                      onChange={(e) => setStressMinutes(e.target.value)}
                      placeholder="e.g., 30"
                      className="bg-background/50"
                    />
                    <p className="text-xs text-muted-foreground">
                      Minutes of elevated stress
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-medium">Choose Assessment Mode:</p>
                  
                  <Button
                    onClick={() => handleSubmit(false)}
                    disabled={isChecking}
                    className="w-full gradient-zen shadow-zen hover:shadow-pulse transition-all"
                    size="lg"
                  >
                    {isChecking ? (
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                      <Lock className="mr-2 h-5 w-5" />
                    )}
                    Submit Private Assessment
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Only you can decrypt the result
                  </p>

                  <Button
                    onClick={() => handleSubmit(true)}
                    disabled={isChecking}
                    variant="outline"
                    className="w-full border-accent/30 hover:border-accent/60 hover:bg-accent/10"
                    size="lg"
                  >
                    {isChecking ? (
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                      <Unlock className="mr-2 h-5 w-5" />
                    )}
                    Submit Public Assessment
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Anyone can decrypt the result (for transparency)
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Recent Results */}
            {lastResult && (
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Last Assessment Result</CardTitle>
                  <CardDescription>
                    Your most recent encrypted assessment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Result Handle</span>
                    <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                      {lastResult.handle.slice(0, 10)}...{lastResult.handle.slice(-8)}
                    </code>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Type</span>
                    <Badge variant={lastResult.isPublic ? 'outline' : 'default'}>
                      {lastResult.isPublic ? (
                        <>
                          <Unlock className="mr-1 h-3 w-3" />
                          Public
                        </>
                      ) : (
                        <>
                          <Lock className="mr-1 h-3 w-3" />
                          Private
                        </>
                      )}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Timestamp</span>
                    <span className="text-sm">
                      {new Date(lastResult.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <Button className="w-full" variant="outline">
                    Decrypt Result
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <NetworkStatus />

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Current Policy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {policy ? (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">BPM Threshold</span>
                        <span className="font-mono">{policy.bpmThreshold}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Stress Threshold</span>
                        <span className="font-mono">{policy.stressMinThreshold} min</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Logic Mode</span>
                        <Badge variant="outline">{policy.mode === 0 ? 'OR' : 'AND'}</Badge>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Rest is recommended if {policy.mode === 0 ? 'either' : 'both'} threshold{policy.mode === 1 ? 's are' : ' is'} exceeded
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Loading policy...</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-primary/20 bg-gradient-card">
              <CardHeader>
                <CardTitle className="text-lg">Privacy Notice</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>
                  ✓ All data encrypted client-side
                </p>
                <p>
                  ✓ Computation on encrypted data
                </p>
                <p>
                  ✓ Only binary results shown
                </p>
                <p>
                  ✓ No biometric data exposure
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
