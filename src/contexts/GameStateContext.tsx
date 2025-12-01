'use client';

import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { GameState, Player } from '@/lib/types';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter, useParams } from 'next/navigation';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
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
  readyPlayerIds: [],
};

interface GameContextType {
  gameState: GameState | null;
  lobbyId: string | null;
  setPhase: (phase: GameState['phase']) => void;
  playerIsReady: () => void;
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

  const { data: gameState, isLoading: isLobbyLoading } = useDoc<GameState>(lobbyDocRef);

  const updateGameState = useCallback(
    (newState: Partial<GameState>) => {
      if (lobbyDocRef) {
        updateDoc(lobbyDocRef, newState);
      }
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

  useEffect(() => {
    if (!gameState) return;
    
    // Check if all players are ready to start voting
    if (gameState.phase === 'ROLE_REVEAL') {
      const alivePlayers = getAlivePlayers();
      const readyPlayers = gameState.readyPlayerIds || [];
      if (alivePlayers.length > 0 && readyPlayers.length === alivePlayers.length) {
        setPhase('VOTE');
      }
    }
  }, [gameState, getAlivePlayers, setPhase]);


  const playerIsReady = useCallback(() => {
    if (user && lobbyDocRef) {
        updateDoc(lobbyDocRef, {
            readyPlayerIds: arrayUnion(user.uid)
        });
    }
  }, [user, lobbyDocRef]);


  const checkWinCondition = useCallback((players: Player[]) => {
    if (!lobbyDocRef) return false;

    const alivePlayers = players.filter(p => p.isAlive);
    const aliveImposters = alivePlayers.filter(p => p.isImposter);

    if (aliveImposters.length === 0) {
      updateGameState({ winner: 'crewmates' });
      return true;
    }
    if (aliveImposters.length >= alivePlayers.length - aliveImposters.length) {
      updateGameState({ winner: 'imposters' });
      return true;
    }
    return false;
  }, [lobbyDocRef, updateGameState]);

  const castVote = useCallback(
    (voterId: string, votedForId: string) => {
      if (!gameState || !lobbyDocRef) return;

      const currentVotes = gameState.votes || {};
      if (currentVotes[voterId]) {
        return; // Player has already voted
      }
      
      const newVotes = { ...currentVotes, [voterId]: votedForId };
      const newVotedCount = Object.keys(newVotes).length;
      
      updateDoc(lobbyDocRef, {
        votes: newVotes,
        votedCount: newVotedCount,
      });

    },
    [gameState, lobbyDocRef]
  );

  const tallyVotes = useCallback(() => {
    if (!gameState || !gameState.votes || !lobbyDocRef) return;

    if (gameState.phase !== 'VOTE') return;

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
    let newPlayersState = gameState.players;

    if (playersToEliminate.length === 1 && gameState.players) {
      const eliminatedId = playersToEliminate[0];
      newPlayersState = gameState.players.map(p =>
        p.id === eliminatedId ? { ...p, isAlive: false } : p
      );
      eliminatedPlayer = gameState.players.find(p => p.id === eliminatedId) || null;
    }
    
    const isGameOver = checkWinCondition(newPlayersState || []);

    updateDoc(lobbyDocRef, {
        players: newPlayersState,
        eliminatedPlayerThisRound: eliminatedPlayer,
        phase: isGameOver ? 'SUMMARY' : 'SUMMARY' // Always go to summary, summary will check for winner
    });

  }, [gameState, lobbyDocRef, checkWinCondition]);

  const startNextRound = useCallback(() => {
    if (!gameState || !lobbyDocRef) return;

    if (checkWinCondition(gameState.players || [])) {
        return;
    }

    const shuffledWords = shuffleArray(WORDS);
    const newRound = (gameState.round || 0) + 1;
    const newWord = shuffledWords[newRound % shuffledWords.length];

    const alivePlayers = getAlivePlayers();
    const newVotingOrder = shuffleArray(alivePlayers.map(p => p.id));

    updateDoc(lobbyDocRef, {
      round: newRound,
      word: newWord,
      phase: 'ROLE_REVEAL',
      votes: {},
      eliminatedPlayerThisRound: null,
      votedCount: 0,
      votingOrder: newVotingOrder,
      readyPlayerIds: [], // Reset ready players for the new round
    });
  }, [gameState, checkWinCondition, getAlivePlayers, lobbyDocRef]);

  const resetGame = useCallback(async () => {
    if (lobbyDocRef) {
      // Get current players to reset their isAlive and isImposter status for the next game
      const currentPlayers = gameState?.players?.map(p => ({
          ...p,
          isAlive: true,
          isImposter: false,
      })) || [];

      await updateDoc(lobbyDocRef, { 
          gameStatus: 'waiting', 
          phase: 'LOBBY',
          players: currentPlayers,
          winner: null,
          round: 0,
          votes: {},
          votedCount: 0,
          eliminatedPlayerThisRound: null,
          readyPlayerIds: [],
      });
    }
    if (lobbyId) {
      router.push(`/lobby/${lobbyId}`);
    } else {
      router.push('/');
    }
  }, [router, lobbyDocRef, lobbyId, gameState]);

  const value = {
    gameState,
    lobbyId: lobbyId,
    setPhase,
    playerIsReady,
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
