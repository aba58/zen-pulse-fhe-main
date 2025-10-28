import { Activity, Lock, Zap, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ConnectWallet } from '@/components/ConnectWallet';
import { NetworkStatus } from '@/components/NetworkStatus';
import { useWeb3 } from '@/contexts/Web3Context';
import { useNavigate } from 'react-router-dom';

export default function Welcome() {
  const { address } = useWeb3();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Activity className="h-10 w-10 text-primary animate-pulse-glow" />
              <div className="absolute inset-0 animate-ping opacity-20">
                <Activity className="h-10 w-10 text-accent" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                ZenPulse
              </h1>
              <p className="text-sm text-muted-foreground">FHE-Powered Stress Assessment</p>
            </div>
          </div>
          <ConnectWallet />
        </header>

        {/* Hero Section */}
        <div className="text-center space-y-6 py-12">
          <div className="space-y-4">
            <h2 className="text-5xl md:text-6xl font-bold">
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
                Monitor Your Wellness
              </span>
            </h2>
            <h3 className="text-3xl md:text-4xl font-bold text-foreground/90">
              With Complete Privacy
            </h3>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Decentralized stress assessment using Zama's Fully Homomorphic Encryption.
            Your health data stays encrypted, even during computation.
          </p>

          {address ? (
            <div className="flex gap-4 justify-center pt-4">
              <Button
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="gradient-zen shadow-zen hover:shadow-pulse transition-all text-lg px-8"
              >
                <Activity className="mr-2 h-5 w-5" />
                My Dashboard
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/public')}
                className="border-primary/30 hover:border-primary/60 hover:bg-primary/10 text-lg px-8"
              >
                Public Board
              </Button>
            </div>
          ) : (
            <div className="pt-4">
              <p className="text-muted-foreground mb-4">Connect your wallet to get started</p>
              <div className="flex justify-center">
                <ConnectWallet />
              </div>
            </div>
          )}
        </div>

        {/* Network Status */}
        {address && (
          <div className="max-w-md mx-auto">
            <NetworkStatus />
          </div>
        )}

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 pt-8">
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-colors">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Fully Encrypted</CardTitle>
              <CardDescription>
                Your BPM and stress data are encrypted using FHE before submission.
                Only you can decrypt your private results.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-accent/30 transition-colors">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-accent" />
              </div>
              <CardTitle>Instant Assessment</CardTitle>
              <CardDescription>
                Smart contract evaluates your encrypted data using configurable thresholds.
                Get immediate rest recommendations.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-success/30 transition-colors">
            <CardHeader>
              <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-success" />
              </div>
              <CardTitle>Your Choice</CardTitle>
              <CardDescription>
                Choose between private results (only you can see) or public results
                (anyone can decrypt) for transparency.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Info Section */}
        <Card className="border-primary/20 bg-gradient-card">
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold mb-1">Input Your Metrics</h4>
                <p className="text-sm text-muted-foreground">
                  Enter your heart rate (BPM) and stress duration in minutes
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold mb-1">Encrypt & Submit</h4>
                <p className="text-sm text-muted-foreground">
                  Data is encrypted client-side using Zama SDK before blockchain submission
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold mb-1">Get Results</h4>
                <p className="text-sm text-muted-foreground">
                  Smart contract processes encrypted data and returns a recommendation
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                4
              </div>
              <div>
                <h4 className="font-semibold mb-1">Decrypt Securely</h4>
                <p className="text-sm text-muted-foreground">
                  View your binary result: "Must Rest" or "Can Continue" - no raw data exposed
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
