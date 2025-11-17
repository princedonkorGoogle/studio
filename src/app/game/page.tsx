"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/hooks/use-game';
import TurnHandoff from '@/components/game/TurnHandoff';
import TurnReveal from '@/components/game/TurnReveal';
import VoteView from '@/components/game/VoteView';
import Summary from '@/components/game/Summary';
import GameOver from '@/components/game/GameOver';
import { Player } from '@/lib/types';

export default function GamePage() {
  const router = useRouter();
  const { 
    gameState, 
    setPhase, 
    setActivePlayerIndex,
    getAlivePlayers
  } = useGame();

  useEffect(() => {
    if (!gameState || gameState.phase === 'LOBBY' || gameState.phase === 'SETUP' ) {
      router.replace('/');
    }
  }, [gameState, router]);
  
  if (!gameState || gameState.players.length === 0) {
    return <div className="flex min-h-screen items-center justify-center">Loading game...</div>;
  }

  const { phase, activePlayerIndex, players } = gameState;
  const alivePlayers = getAlivePlayers();

  let activePlayer: Player | undefined;

  if (phase === 'VOTE') {
    const votingPlayerId = gameState.votingOrder[activePlayerIndex];
    activePlayer = players.find(p => p.id === votingPlayerId);
  } else {
    activePlayer = alivePlayers[activePlayerIndex];
  }

  if (!activePlayer) {
    // This can happen briefly during state transitions, or if state is corrupt
    return <div className="flex min-h-screen items-center justify-center">Loading player...</div>;
  }

  const handleRevealDone = () => {
    if (activePlayerIndex < alivePlayers.length - 1) {
      setActivePlayerIndex(activePlayerIndex + 1);
      setPhase('HANDOFF');
    } else {
      // All players have had their turn, start voting
      setActivePlayerIndex(0);
      setPhase('VOTE');
    }
  };

  const renderPhase = () => {
    switch (phase) {
      case 'HANDOFF':
        return (
          <TurnHandoff
            player={activePlayer!}
            onReady={() => setPhase('REVEAL')}
            isVoting={gameState.votedCount > 0}
          />
        );
      case 'REVEAL':
        return (
          <TurnReveal
            player={activePlayer!}
            word={gameState.word}
            onComplete={handleRevealDone}
          />
        );
      case 'VOTE':
        return (
          <VoteView 
            voter={activePlayer!}
          />
        );
      case 'SUMMARY':
        return <Summary />;
      case 'GAME_OVER':
        return <GameOver />;
      default:
        return <div>Loading...</div>;
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      {renderPhase()}
    </div>
  );
}
