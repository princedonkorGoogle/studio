import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { GameStateProvider, GameStateContext } from './GameStateContext';
import { GameState, Player } from '@/lib/types';
import * as firebase from 'firebase/firestore';

// Mock Firebase services
vi.mock('firebase/firestore', async () => {
  const actual = await vi.importActual('firebase/firestore');
  return {
    ...actual,
    updateDoc: vi.fn(),
    doc: vi.fn(),
    arrayUnion: vi.fn(),
  };
});
vi.mock('@/firebase', () => ({
  useFirebase: () => ({
    firestore: {},
    user: { uid: 'user1' },
  }),
  useDoc: vi.fn(() => ({ data: null, isLoading: true })),
  useMemoFirebase: (cb) => cb(),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
  useParams: () => ({
    lobbyId: 'test-lobby',
  }),
}));


const mockUpdateDoc = firebase.updateDoc as vi.Mock;

// Helper to wrap the hook with the provider
const wrapper = ({ children, gameState }: { children: React.ReactNode, gameState?: GameState | null }) => {
    (require('@/firebase').useDoc as vi.Mock).mockReturnValue({
        data: gameState,
        isLoading: false,
    });
    return <GameStateProvider>{children}</GameStateProvider>;
}

describe('GameStateContext', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createPlayer = (id: string, isImposter: boolean, isAlive: boolean): Player => ({
    id,
    username: `Player ${id}`,
    isImposter,
    isAlive,
    lobbyId: 'test-lobby',
  });

  describe('Win Conditions', () => {
    it('should declare crewmates win if all imposters are eliminated', () => {
      const players = [
        createPlayer('p1', false, true),
        createPlayer('p2', false, true),
        createPlayer('p3', true, false), // Eliminated imposter
      ];
      const gameState: GameState = {
        id: 'test-lobby',
        lobbyCode: 'TEST',
        createdAt: '',
        hostId: 'host',
        gameStatus: 'in-progress',
        players,
        phase: 'SUMMARY'
      };

      const { result } = renderHook(() => React.useContext(GameStateContext)!, { wrapper: ({ children }) => wrapper({ children, gameState }) });

      act(() => {
        result.current.tallyVotes(); // This internally calls checkWinCondition
      });

      expect(mockUpdateDoc).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
        winner: 'crewmates',
      }));
    });

    it('should declare imposters win if they equal or outnumber crewmates', () => {
        const players = [
            createPlayer('p1', false, true),
            createPlayer('p2', true, true),
            createPlayer('p3', true, true),
            createPlayer('p4', false, false), // Eliminated crewmate
        ];
        const gameState: GameState = {
            id: 'test-lobby',
            lobbyCode: 'TEST',
            createdAt: '',
            hostId: 'host',
            gameStatus: 'in-progress',
            players,
            phase: 'VOTE',
            votes: { p1: 'p2'} // Irrelevant vote for the logic
        };

        const { result } = renderHook(() => React.useContext(GameStateContext)!, { wrapper: ({ children }) => wrapper({ children, gameState }) });

        act(() => {
            // Simulate eliminating one more crewmate
            const updatedPlayers = players.map(p => p.id === 'p1' ? { ...p, isAlive: false } : p);
            (require('@/firebase').useDoc as vi.Mock).mockReturnValue({
                data: { ...gameState, players: updatedPlayers },
                isLoading: false,
            });
            result.current.tallyVotes();
        });
        
        // Inside tallyVotes, checkWinCondition is called with the *new* player state
        // 2 imposters vs 1 crewmate. Imposters win.
        expect(mockUpdateDoc).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
            winner: 'imposters'
        }));
    });

     it('should not declare a winner if no win condition is met', () => {
        const players = [
            createPlayer('p1', false, true),
            createPlayer('p2', false, true),
            createPlayer('p3', true, true),
        ];
        const gameState: GameState = {
            id: 'test-lobby',
            lobbyCode: 'TEST',
            createdAt: '',
            hostId: 'host',
            gameStatus: 'in-progress',
            players,
            phase: 'VOTE',
            votes: { p1: 'p2', p2: 'p1', p3: 'p1'} // p1 is eliminated
        };

        const { result } = renderHook(() => React.useContext(GameStateContext)!, { wrapper: ({ children }) => wrapper({ children, gameState }) });
        
        act(() => {
            result.current.tallyVotes();
        });

        // The update call should contain the new player state, but no winner
        expect(mockUpdateDoc).toHaveBeenCalled();
        const updateCall = mockUpdateDoc.mock.calls[0][1];
        expect(updateCall).not.toHaveProperty('winner');
        expect(updateCall.phase).toBe('SUMMARY');
     });
  });

  describe('Tally Votes', () => {
    it('should eliminate the player with the most votes', () => {
        const players = [
            createPlayer('p1', false, true),
            createPlayer('p2', false, true),
            createPlayer('p3', true, true),
        ];
        const gameState: GameState = {
            id: 'test-lobby',
            lobbyCode: 'TEST',
            createdAt: '',
            hostId: 'host',
            gameStatus: 'in-progress',
            players,
            phase: 'VOTE',
            votes: { p1: 'p3', p2: 'p3', p3: 'p1'} // p3 should be eliminated
        };
        const { result } = renderHook(() => React.useContext(GameStateContext)!, { wrapper: ({ children }) => wrapper({ children, gameState }) });
        
        act(() => {
            result.current.tallyVotes();
        });

        expect(mockUpdateDoc).toHaveBeenCalled();
        const updateCall = mockUpdateDoc.mock.calls[0][1];
        
        const eliminatedPlayer = updateCall.eliminatedPlayerThisRound;
        expect(eliminatedPlayer).toBeDefined();
        expect(eliminatedPlayer.id).toBe('p3');

        const updatedPlayers = updateCall.players;
        expect(updatedPlayers.find(p => p.id === 'p3')?.isAlive).toBe(false);
    });

    it('should not eliminate anyone in case of a tie', () => {
        const players = [
            createPlayer('p1', false, true),
            createPlayer('p2', false, true),
            createPlayer('p3', true, true),
        ];
        const gameState: GameState = {
            id: 'test-lobby',
            lobbyCode: 'TEST',
            createdAt: '',
            hostId: 'host',
            gameStatus: 'in-progress',
            players,
            phase: 'VOTE',
            votes: { p1: 'p2', p2: 'p1', p3: 'p1'} // Tie between p1 and p2 (p1 has 2 votes, p2 has 1.. wait)
            // Correction: p1 has 2 votes, p2 has 1 vote. P1 is eliminated. Let's make a real tie.
        };
        gameState.votes = { p1: 'p2', p2: 'p1', p3: 'p2' }; // p2 has 2 votes, p1 has 1 vote. p2 is eliminated.
        // A real tie
        gameState.votes = { p1: 'p2', p2: 'p1' };


        const { result } = renderHook(() => React.useContext(GameStateContext)!, { wrapper: ({ children }) => wrapper({ children, gameState }) });
        
        act(() => {
            result.current.tallyVotes();
        });

        expect(mockUpdateDoc).toHaveBeenCalled();
        const updateCall = mockUpdateDoc.mock.calls[0][1];
        
        expect(updateCall.eliminatedPlayerThisRound).toBeNull();
        // Player state should not have changed
        expect(updateCall.players.every(p => p.isAlive)).toBe(true);
    });
  });
});
