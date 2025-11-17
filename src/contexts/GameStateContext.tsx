'use client';

import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { GameState, Player } from '@/lib/types';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter, useParams } from 'next/navigation';
import { doc, updateDoc } from 'firebase/firestore';
import { WORDS } from '@/lib/words';

const initialGameState: GameState = {
  id: '',
  lobbyCode: '',
  createdAt: '',
  hostId: '',
  gameStatus: 'waiting',
  players: [],
  word: '',
  round: 0,
  phase: 'LOBBY',
  activePlayerIndex: 0,
  votes: {},
  eliminatedPlayerThisRound: null,
  winner: null,
  votingOrder: [],
  votedCount: 0,
};

interface GameContextType {
  gameState: GameState | null;
  lobbyId: string | string[] | null;
  setPhase: (phase: GameState['phase']) => void;
  castVote: (voterId: string, votedForId: string) => void;
  tallyVotes: () => void;
  startNextRound: () => void;
  resetGame: () => void;
  getAlivePlayers: () => Player[];
  getImposters: () => Player[];
}

export const GameStateContext = createContext<GameContextType | undefined>(undefined);

// Helper to shuffle an array
const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

export const GameStateProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const params = useParams();
  const lobbyIdParam = params.lobbyId;
  const { firestore, user } = useFirebase();

  // Find lobbyId from either the URL param or from the user's current game state if available
  const [lobbyId, setLobbyId] = useState<string | null>(null);

  useEffect(() => {
    if (lobbyIdParam) {
      setLobbyId(Array.isArray(lobbyIdParam) ? lobbyIdParam[0] : lobbyIdParam);
    }
  }, [lobbyIdParam]);

  const lobbyDocRef = useMemoFirebase(() => {
    if (!firestore || !lobbyId) return null;
    return doc(firestore, 'lobbies', lobbyId);
  }, [firestore, lobbyId]);

  const { data: lobbyData, isLoading: isLobbyLoading } = useDoc<GameState>(lobbyDocRef);

  const [gameState, setGameState] = useState<GameState | null>(lobbyData);

  useEffect(() => {
    if (lobbyData) {
      setGameState(lobbyData);
    }
  }, [lobbyData]);

  const updateGameState = useCallback(
    (newState: Partial<GameState>) => {
      if (lobbyDocRef) {
        updateDoc(lobbyDocRef, newState);
      }
      setGameState(prev => (prev ? { ...prev, ...newState } : null));
    },
    [lobbyDocRef]
  );

  const setPhase = (phase: GameState['phase']) => updateGameState({ phase });

  const getAlivePlayers = useCallback(() => {
    return gameState?.players?.filter(p => p.isAlive) || [];
  }, [gameState]);

  const getImposters = useCallback(() => {
    return gameState?.players?.filter(p => p.isImposter) || [];
  }, [gameState]);

  const checkWinCondition = useCallback(() => {
    if (!gameState) return;

    const alivePlayers = getAlivePlayers();
    const aliveImposters = alivePlayers.filter(p => p.isImposter);

    if (aliveImposters.length === 0) {
      updateGameState({ winner: 'crewmates', phase: 'GAME_OVER' });
    } else if (aliveImposters.length >= alivePlayers.length - aliveImposters.length) {
      updateGameState({ winner: 'imposters', phase: 'GAME_OVER' });
    }
  }, [gameState, getAlivePlayers, updateGameState]);

  const castVote = useCallback(
    (voterId: string, votedForId: string) => {
      if (!gameState) return;

      const newVotes = { ...gameState.votes, [voterId]: votedForId };
      const newVotedCount = (gameState.votedCount || 0) + 1;
      updateGameState({ votes: newVotes, votedCount: newVotedCount });
    },
    [gameState, updateGameState]
  );

  const tallyVotes = useCallback(() => {
    if (!gameState || !gameState.votes) return;

    const voteCounts: Record<string, number> = {};
    Object.values(gameState.votes).forEach(votedId => {
      voteCounts[votedId] = (voteCounts[votedId] || 0) + 1;
    });

    let maxVotes = 0;
    let playersToEliminate: string[] = [];
    for (const playerId in voteCounts) {
      if (voteCounts[playerId] > maxVotes) {
        maxVotes = voteCounts[playerId];
        playersToEliminate = [playerId];
      } else if (voteCounts[playerId] === maxVotes) {
        playersToEliminate.push(playerId);
      }
    }

    let eliminatedPlayer: Player | null = null;
    if (playersToEliminate.length === 1 && gameState.players) {
      const eliminatedId = playersToEliminate[0];
      const newPlayers = gameState.players.map(p =>
        p.id === eliminatedId ? { ...p, isAlive: false } : p
      );
      eliminatedPlayer = gameState.players.find(p => p.id === eliminatedId) || null;
      updateGameState({ players: newPlayers, eliminatedPlayerThisRound: eliminatedPlayer });
    } else {
      updateGameState({ eliminatedPlayerThisRound: null });
    }

    setPhase('SUMMARY');
  }, [gameState, updateGameState]);

  const startNextRound = useCallback(() => {
    if (!gameState) return;

    checkWinCondition();

    if (gameState.winner) {
      return;
    }

    const shuffledWords = shuffleArray(WORDS);
    const newRound = (gameState.round || 0) + 1;
    const newWord = shuffledWords[newRound % shuffledWords.length];

    const alivePlayers = getAlivePlayers();
    const newVotingOrder = shuffleArray(alivePlayers.map(p => p.id));

    updateGameState({
      round: newRound,
      word: newWord,
      phase: 'ROLE_REVEAL',
      votes: {},
      eliminatedPlayerThisRound: null,
      votedCount: 0,
      votingOrder: newVotingOrder,
    });
  }, [gameState, checkWinCondition, getAlivePlayers, updateGameState]);

  const resetGame = useCallback(async () => {
    if (lobbyDocRef) {
      await updateDoc(lobbyDocRef, { gameStatus: 'waiting', phase: 'LOBBY' });
    }
    // No need to reset local state here as leaving the page/re-joining will fetch it
    router.push('/');
  }, [router, lobbyDocRef]);

  const value = {
    gameState,
    lobbyId: lobbyId,
    setPhase,
    castVote,
    tallyVotes,
    startNextRound,
    resetGame,
    getAlivePlayers,
    getImposters,
  };

  return (
    <GameStateContext.Provider value={value}>
      {!isLobbyLoading && children}
    </GameStateContext.Provider>
  );
};
