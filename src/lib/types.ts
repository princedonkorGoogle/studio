export type Player = {
  id: string;
  name: string;
  role: 'crewmate' | 'imposter';
  isAlive: boolean;
};

export type GameState = {
  players: Player[];
  word: string;
  round: number;
  phase: 'LOBBY' | 'SETUP' | 'HANDOFF' | 'REVEAL' | 'VOTE' | 'SUMMARY' | 'GAME_OVER';
  activePlayerIndex: number;
  votes: Record<string, string>; // voterId -> votedForId
  eliminatedPlayerThisRound: Player | null;
  winner: 'imposters' | 'crewmates' | null;
  // This helps in 'pass-the-phone' for voting
  votingOrder: string[]; 
  votedCount: number;
};
