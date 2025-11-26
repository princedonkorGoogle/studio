export type Player = {
  id: string;
  username: string;
  isImposter: boolean;
  isAlive: boolean;
  lobbyId: string;
};

export type Lobby = {
  id: string;
  lobbyCode: string;
  createdAt: string;
  hostId: string;
  gameStatus: 'waiting' | 'in-progress' | 'finished';
  players?: Player[];
  word?: string;
  round?: number;
  phase?: 'LOBBY' | 'ROLE_REVEAL' | 'VOTE' | 'SUMMARY' | 'GAME_OVER';
  activePlayerIndex?: number;
  votes?: Record<string, string>; // voterId -> votedForId
  eliminatedPlayerThisRound?: Player | null;
  winner?: 'imposters' | 'crewmates' | null;
  votingOrder?: string[];
  votedCount?: number;
  readyPlayerIds?: string[];
}


export type GameState = Lobby;
