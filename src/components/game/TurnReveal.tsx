'use client';

import { useState } from 'react';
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
import { Shield, Swords, Users, CheckCircle, Hourglass } from 'lucide-react';
import PlayerIcon from './PlayerIcon';
import { useGame } from '@/hooks/use-game';
import { useFirebase } from '@/firebase';

interface TurnRevealProps {
  player: Player;
  word: string;
}

export default function TurnReveal({
  player,
  word,
}: TurnRevealProps) {
  const { gameState, getImposters, playerIsReady, getAlivePlayers } = useGame();
  const { user } = useFirebase();

  if (!gameState || !user) return null;

  const isImposter = player.isImposter;
  const imposters = getImposters();
  const readyPlayerIds = gameState.readyPlayerIds || [];
  const hasClickedReady = readyPlayerIds.includes(user.uid);
  const alivePlayers = getAlivePlayers();

  const handleReady = () => {
    if (!hasClickedReady) {
      playerIsReady();
    }
  };

  const RoleIcon = isImposter ? (
    <Swords className="size-8 text-destructive" />
  ) : (
    <Shield className="size-8 text-primary" />
  );

  if (hasClickedReady) {
    return (
        <Card className="w-full max-w-md text-center">
            <CardHeader>
                <div className="flex flex-col items-center gap-2">
                    <Hourglass className="size-12 animate-spin"/>
                    <CardTitle className="font-headline text-3xl">Waiting...</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                <p>Waiting for other players to get ready.</p>
                <p className="font-bold text-lg mt-2">{readyPlayerIds.length} of {alivePlayers.length} players ready</p>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card className="w-full max-w-md text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-2">
          {RoleIcon}
          <CardTitle className="font-headline text-2xl">
            You are
            <span
              className={
                isImposter ? 'text-destructive' : 'text-primary'
              }
            >
              {' '}
              {isImposter ? 'an Imposter' : 'a Crewmate'}
            </span>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="min-h-[200px] flex flex-col justify-center items-center">
        {isImposter ? (
          <div className="w-full space-y-4">
             <div className="space-y-2">
              <h3 className="font-headline text-lg">You don't know the word.</h3>
              <p className="text-muted-foreground">
                Listen to the others and say something that helps you blend in. Good luck!
              </p>
            </div>
            {imposters.length > 1 && (
                <div className="space-y-2 pt-4 border-t">
                    <h3 className="font-headline text-lg flex items-center justify-center gap-2"><Users className="size-5" /> Your fellow imposters are:</h3>
                    <div className="flex flex-wrap justify-center gap-4">
                        {imposters.filter(p => p.id !== player.id).map(p => (
                            <PlayerIcon key={p.id} player={p} />
                        ))}
                    </div>
                </div>
            )}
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
        <Button onClick={handleReady} className="w-full font-headline">
          I'm Ready to Vote
        </Button>
      </CardFooter>
    </Card>
  );
}
