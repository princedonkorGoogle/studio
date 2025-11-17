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
    switch (phase) {
      case 'ROLE_REVEAL':
        return (
          <TurnReveal
            player={localPlayer}
            word={gameState.word || ''}
            onComplete={() => setPhase('VOTE')} // Each player proceeds to vote after seeing their role.
            isTimedReveal={true} // Add a timer before automatically advancing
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
