'use client';

import { useEffect, useState } from 'react';
import { Player } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Shield, Swords, Timer } from 'lucide-react';
import { Progress } from '../ui/progress';

interface TurnRevealProps {
  player: Player;
  word: string;
  onComplete: () => void;
  isTimedReveal?: boolean;
}

const REVEAL_DURATION_S = 20;

export default function TurnReveal({
  player,
  word,
  onComplete,
  isTimedReveal = false,
}: TurnRevealProps) {
  const isImposter = player.isImposter;
  const [hasClickedDone, setHasClickedDone] = useState(false);
  const [timer, setTimer] = useState(REVEAL_DURATION_S);

  useEffect(() => {
    if (isTimedReveal && !hasClickedDone) {
      if (timer > 0) {
        const timeout = setTimeout(() => setTimer(t => t - 1), 1000);
        return () => clearTimeout(timeout);
      } else {
        onComplete();
      }
    }
  }, [timer, isTimedReveal, onComplete, hasClickedDone]);

  const handleComplete = () => {
    setHasClickedDone(true);
    onComplete();
  };

  const RoleIcon = isImposter ? (
    <Swords className="size-8 text-destructive" />
  ) : (
    <Shield className="size-8 text-primary" />
  );
  
  const progressPercentage = (timer / REVEAL_DURATION_S) * 100;

  return (
    <Card className="w-full max-w-md text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-2">
          {RoleIcon}
          <CardTitle className="font-headline text-2xl">
            You are an
            <span
              className={
                isImposter ? 'text-destructive' : 'text-primary'
              }
            >
              {' '}
              {isImposter ? 'Imposter' : 'Crewmate'}
            </span>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="min-h-[200px] flex flex-col justify-center items-center">
        {isImposter ? (
          <div className="w-full space-y-4">
            <h3 className="font-headline text-lg">You don't know the word.</h3>
            <p className="text-muted-foreground">
              Listen to the others and say something that helps you blend in. Good luck!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <h3 className="font-headline text-lg">The secret word is:</h3>
            <p className="text-5xl font-bold font-headline text-accent tracking-widest">
              {word}
            </p>
            <CardDescription>
              Say something related to this word to prove you're not an imposter.
            </CardDescription>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        {isTimedReveal ? (
          <div className="w-full space-y-2 text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Timer className="size-4" />
                <p>Voting starts in {timer}s...</p>
            </div>
            <Progress value={progressPercentage} />
          </div>
        ) : (
          <Button onClick={handleComplete} className="w-full font-headline">
            Done
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
