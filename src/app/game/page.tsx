'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { useGame } from '@/hooks/use-game';
import TurnReveal from '@/components/game/TurnReveal';
import VoteView from '@/components/game/VoteView';
import Summary from '@/components/game/Summary';
import GameOver from '@/components/game/GameOver';
import { Player } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Ghost } from 'lucide-react';

export default function GamePage() {
  const router = useRouter();
  const { user } = useFirebase();
  const { gameState, setPhase } = useGame();
  const [localPlayer, setLocalPlayer] = useState<Player | null>(null);

  useEffect(() => {
    if (!gameState || !user) return;
    const player = gameState.players.find(p => p.id === user.uid);
    if (player) {
      setLocalPlayer(player);
    } else {
      // If user is not a player in this game, redirect.
      router.replace('/');
    }
  }, [gameState, user, router]);

  useEffect(() => {
    if (!gameState || gameState.phase === 'LOBBY') {
      router.replace('/');
    }
  }, [gameState, router]);

  if (!gameState || !localPlayer) {
    return <div className="flex min-h-screen items-center justify-center">Loading game...</div>;
  }

  const { phase } = gameState;

  // This is the individual player's view logic
  const renderPhase = () => {
    // If player is dead, they just spectate
    if (!localPlayer.isAlive) {
      // Allow them to see summary and game over, otherwise show eliminated screen
      if (phase === 'SUMMARY') {
        return <Summary />;
      }
      if (phase === 'GAME_OVER') {
        return <GameOver />;
      }
      return (
        <Card className="w-full max-w-md text-center">
            <CardHeader>
                <div className="flex flex-col items-center gap-4">
                    <Ghost className="size-16" />
                    <CardTitle className="font-headline text-3xl">You have been eliminated!</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                <p>You can no longer vote. Watch the rest of the game to see who wins.</p>
            </CardContent>
        </Card>
      )
    }


    switch (phase) {
      case 'ROLE_REVEAL':
        return (
          <TurnReveal
            player={localPlayer}
            word={gameState.word || ''}
            onComplete={() => setPhase('VOTE')} // Each player proceeds to vote after seeing their role.
          />
        );
      case 'VOTE':
        return (
          <VoteView
            voter={localPlayer}
          />
        );
      case 'SUMMARY':
        return <Summary />;
      case 'GAME_OVER':
        return <GameOver />;
      default:
        // Default to a loading or waiting state if phase is not recognized
        return <div>Waiting for the next phase...</div>;
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      {renderPhase()}
    </div>
  );
}
