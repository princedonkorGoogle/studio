'use client';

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
import { Shield, Swords } from 'lucide-react';

interface TurnRevealProps {
  player: Player;
  word: string;
  onComplete: () => void;
}

export default function TurnReveal({
  player,
  word,
  onComplete,
}: TurnRevealProps) {
  const isImposter = player.isImposter;

  const handleComplete = () => {
    onComplete();
  };

  const RoleIcon = isImposter ? (
    <Swords className="size-8 text-destructive" />
  ) : (
    <Shield className="size-8 text-primary" />
  );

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
        <Button onClick={handleComplete} className="w-full font-headline">
          I'm Ready to Vote
        </Button>
      </CardFooter>
    </Card>
  );
}
