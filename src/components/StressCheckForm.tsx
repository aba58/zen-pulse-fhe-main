/**
 * StressCheckForm Component
 * Form for users to input their heart rate and stress data
 */

import { useState, useEffect } from 'react';
import { useAntiStress } from '../hooks/useAntiStress';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { useToast } from './ui/use-toast';
import { Activity, Clock, Shield, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

// Get contract address from environment variable
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

export function StressCheckForm() {
  const [bpm, setBpm] = useState<number>(75);
  const [stressMinutes, setStressMinutes] = useState<number>(0);
  const { checkStressPrivate, isChecking, getPolicy, policy } = useAntiStress(CONTRACT_ADDRESS);
  const { toast } = useToast();

  // Load policy on mount
  useEffect(() => {
    getPolicy();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!CONTRACT_ADDRESS) {
      toast({
        title: 'Configuration Error',
        description: 'Contract address not configured. Please set VITE_CONTRACT_ADDRESS.',
        variant: 'destructive'
      });
      return;
    }

    if (bpm < 40 || bpm > 220) {
      toast({
        title: 'Invalid Input',
        description: 'Heart rate must be between 40 and 220 BPM',
        variant: 'destructive'
      });
      return;
    }

    if (stressMinutes < 0 || stressMinutes > 1440) {
      toast({
        title: 'Invalid Input',
        description: 'Stress minutes must be between 0 and 1440',
        variant: 'destructive'
      });
      return;
    }

    toast({
      title: 'Encrypting Data',
      description: 'Your health data is being encrypted with FHE...'
    });

    const result = await checkStressPrivate(bpm, stressMinutes);

    if (result.success) {
      toast({
        title: 'Check Complete',
        description: 'Your stress level has been analyzed privately on-chain.',
        variant: 'default'
      });
    } else {
      toast({
        title: 'Check Failed',
        description: result.error || 'Unknown error occurred',
        variant: 'destructive'
      });
    }
  };

  const getStressLevel = () => {
    if (stressMinutes === 0) return 'Relaxed';
    if (stressMinutes < 15) return 'Low';
    if (stressMinutes < 30) return 'Moderate';
    if (stressMinutes < 60) return 'High';
    return 'Critical';
  };

  const getBpmStatus = () => {
    if (bpm < 60) return 'Low';
    if (bpm <= 100) return 'Normal';
    if (bpm <= 140) return 'Elevated';
    return 'High';
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary" />
          <CardTitle>Private Stress Check</CardTitle>
        </div>
        <CardDescription>
          Your biometric data is encrypted using FHE before being sent on-chain.
          No one can see your actual values.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          {/* Policy Display */}
          {policy && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Current Policy:</strong> Break is mandatory if BPM ≥ {policy.bpmThreshold}{' '}
                {policy.mode === 0 ? 'OR' : 'AND'} Stress ≥ {policy.stressMinThreshold} minutes
              </AlertDescription>
            </Alert>
          )}

          {/* Heart Rate Input */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="bpm" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Heart Rate (BPM)
              </Label>
              <span className="text-2xl font-bold text-primary">
                {bpm} <span className="text-sm text-muted-foreground">({getBpmStatus()})</span>
              </span>
            </div>
            <Slider
              id="bpm"
              min={40}
              max={220}
              step={1}
              value={[bpm]}
              onValueChange={([value]) => setBpm(value)}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>40 (Resting)</span>
              <span>100 (Normal)</span>
              <span>220 (Max)</span>
            </div>
          </div>

          {/* Stress Minutes Input */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="stress" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Stress Minutes
              </Label>
              <span className="text-2xl font-bold text-primary">
                {stressMinutes}{' '}
                <span className="text-sm text-muted-foreground">({getStressLevel()})</span>
              </span>
            </div>
            <Slider
              id="stress"
              min={0}
              max={120}
              step={1}
              value={[stressMinutes]}
              onValueChange={([value]) => setStressMinutes(value)}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 (None)</span>
              <span>15 (Low)</span>
              <span>30 (Moderate)</span>
              <span>60 (High)</span>
            </div>
          </div>

          {/* Direct Input Alternative */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div className="space-y-2">
              <Label htmlFor="bpm-input">Or enter BPM directly:</Label>
              <Input
                id="bpm-input"
                type="number"
                min={40}
                max={220}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stress-input">Stress minutes:</Label>
              <Input
                id="stress-input"
                type="number"
                min={0}
                max={1440}
                value={stressMinutes}
                onChange={(e) => setStressMinutes(Number(e.target.value))}
              />
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-between">
          <div className="text-sm text-muted-foreground">
            <Shield className="w-4 h-4 inline mr-1" />
            Encrypted with Zama FHE
          </div>
          <Button type="submit" disabled={isChecking || !CONTRACT_ADDRESS}>
            {isChecking ? 'Checking...' : 'Check My Stress Level'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
