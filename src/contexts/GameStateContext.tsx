"use client";

import React, { createContext, useState, useEffect, ReactNode, useCallback } from "react";
import { GameState, Player } from "@/lib/types";
import { WORDS } from "@/lib/words";
import { useRouter } from "next/navigation";

const initialGameState: GameState = {
  players: [],
  word: "",
  round: 0,
  phase: "LOBBY",
  activePlayerIndex: 0,
  votes: {},
  eliminatedPlayerThisRound: null,
  winner: null,
  votingOrder: [],
  votedCount: 0,
};

interface GameContextType {
  gameState: GameState | null;
  initializeGame: (playerNames: string[]) => void;
  setPhase: (phase: GameState['phase']) => void;
  setActivePlayerIndex: (index: number) => void;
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
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const savedState = localStorage.getItem("amongUsIRLGameState");
      if (savedState) {
        setGameState(JSON.parse(savedState));
      } else {
        setGameState(initialGameState);
      }
    } catch (error) {
      console.error("Failed to load game state from localStorage", error);
      setGameState(initialGameState);
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (gameState && !isLoading) {
      try {
        localStorage.setItem("amongUsIRLGameState", JSON.stringify(gameState));
      } catch (error) {
        console.error("Failed to save game state to localStorage", error);
      }
    }
  }, [gameState, isLoading]);

  const updateGameState = (newState: Partial<GameState>) => {
    setGameState(prev => prev ? { ...prev, ...newState } : null);
  };
  
  const setPhase = (phase: GameState['phase']) => updateGameState({ phase });
  const setActivePlayerIndex = (index: number) => updateGameState({ activePlayerIndex: index });

  const initializeGame = useCallback((playerNames: string[]) => {
    const numPlayers = playerNames.length;
    const imposterCount = Math.max(1, Math.floor(numPlayers * 0.2));

    let players: Player[] = playerNames.map((name, index) => ({
      id: `${Date.now()}-${index}`,
      name,
      role: 'crewmate',
      isAlive: true,
    }));

    const shuffledPlayers = shuffleArray(players);
    for (let i = 0; i < imposterCount; i++) {
      shuffledPlayers[i].role = 'imposter';
    }

    const shuffledWords = shuffleArray(WORDS);
    const votingOrder = shuffleArray(shuffledPlayers.map(p => p.id));

    setGameState({
      ...initialGameState,
      players: shuffledPlayers,
      word: shuffledWords[0],
      round: 1,
      phase: 'HANDOFF',
      votingOrder,
    });
  }, []);

  const getAlivePlayers = useCallback(() => {
    return gameState?.players.filter(p => p.isAlive) || [];
  }, [gameState]);

  const getImposters = useCallback(() => {
    return gameState?.players.filter(p => p.role === 'imposter') || [];
  }, [gameState]);

  const checkWinCondition = useCallback(() => {
    if (!gameState) return;

    const alivePlayers = getAlivePlayers();
    const aliveImposters = alivePlayers.filter(p => p.role === 'imposter');

    if (aliveImposters.length === 0) {
      updateGameState({ winner: 'crewmates', phase: 'GAME_OVER' });
    } else if (aliveImposters.length >= alivePlayers.length - aliveImposters.length) {
      updateGameState({ winner: 'imposters', phase: 'GAME_OVER' });
    }
  }, [gameState, getAlivePlayers]);


  const castVote = useCallback((voterId: string, votedForId: string) => {
    if (!gameState) return;
    
    const newVotes = { ...gameState.votes, [voterId]: votedForId };
    const newVotedCount = gameState.votedCount + 1;
    updateGameState({ votes: newVotes, votedCount: newVotedCount });
    
    if(newVotedCount < getAlivePlayers().length) {
        setActivePlayerIndex(gameState.activePlayerIndex + 1);
        setPhase('HANDOFF');
    } else {
        tallyVotes();
    }
  }, [gameState, getAlivePlayers]);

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
    if (playersToEliminate.length === 1) {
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

  }, [gameState]);

  const startNextRound = useCallback(() => {
    if (!gameState) return;
    
    checkWinCondition();
    
    if (gameState.winner) {
        return;
    }
    
    const shuffledWords = shuffleArray(WORDS);
    const newRound = gameState.round + 1;
    const newWord = shuffledWords[newRound % shuffledWords.length];
    
    const alivePlayers = getAlivePlayers();
    const newVotingOrder = shuffleArray(alivePlayers.map(p => p.id));
    
    updateGameState({
        round: newRound,
        word: newWord,
        phase: 'HANDOFF',
        activePlayerIndex: 0,
        votes: {},
        eliminatedPlayerThisRound: null,
        votedCount: 0,
        votingOrder: newVotingOrder
    });
  }, [gameState, checkWinCondition, getAlivePlayers]);
  
  const resetGame = useCallback(() => {
    if (gameState?.phase !== 'LOBBY') {
        localStorage.removeItem("amongUsIRLGameState");
        setGameState(initialGameState);
        router.push('/');
    }
  }, [router, gameState]);

  const value = {
    gameState,
    initializeGame,
    setPhase,
    setActivePlayerIndex,
    castVote,
    tallyVotes,
    startNextRound,
    resetGame,
    getAlivePlayers,
    getImposters
  };

  return (
    <GameStateContext.Provider value={value}>
      {!isLoading && children}
    </GameStateContext.Provider>
  );
};
