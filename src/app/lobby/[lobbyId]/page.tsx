'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { QRCodeSVG } from 'qrcode.react';
import { Player } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, UserPlus, Users, Swords, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import PlayerIcon from '@/components/game/PlayerIcon';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function LobbyPage() {
  const { lobbyId } = useParams();
  const router = useRouter();
  const { firestore, auth, user, isUserLoading } = useFirebase();
  const { toast } = useToast();

  const usersCollectionRef = useMemoFirebase(() => {
    if (!firestore || !lobbyId) return null;
    return collection(firestore, `lobbies/${lobbyId}/users`);
  }, [firestore, lobbyId]);
  
  const { data: players, isLoading: isLoadingPlayers } = useCollection<Player>(usersCollectionRef);

  const [username, setUsername] = useState('');

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  const handleJoin = () => {
    if (!firestore || !user || !username.trim()) return;

    const userRef = doc(firestore, `lobbies/${lobbyId}/users`, user.uid);
    const newPlayer = {
      id: user.uid,
      username: username,
      lobbyId: Array.isArray(lobbyId) ? lobbyId[0] : lobbyId,
      isImposter: false,
      isAlive: true,
      role: 'crewmate', // Make sure to set a default role
    };
    setDocumentNonBlocking(userRef, newPlayer, { merge: true });
  };
  
  const isPlayerInLobby = useMemo(() => {
    return players?.some(p => p.id === user?.uid);
  }, [players, user]);

  const joinUrl = typeof window !== 'undefined' ? `${window.location.origin}/join` : '';

  const copyLobbyCode = () => {
    if (typeof lobbyId === 'string') {
      navigator.clipboard.writeText(lobbyId);
      toast({ title: 'Lobby code copied!' });
    }
  };
  
  if (isLoadingPlayers || isUserLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="animate-spin size-8" /></div>;
  }

  const imposterCount = Math.max(1, Math.floor((players?.length || 0) * 0.2));

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-center">Lobby</CardTitle>
          <CardDescription className="text-center">
            Waiting for players to join...
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-around gap-6 bg-muted p-6 rounded-lg">
            <div className="text-center">
              <h3 className="text-sm font-headline text-muted-foreground">Scan to Join</h3>
              <div className="bg-white p-2 rounded-md inline-block mt-2">
                <QRCodeSVG value={`${joinUrl}?code=${lobbyId}`} size={128} />
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-sm font-headline text-muted-foreground">Or Share Code</h3>
              <div 
                className="text-4xl font-mono font-bold tracking-widest my-4 p-3 border-2 border-dashed rounded-md cursor-pointer flex items-center gap-2"
                onClick={copyLobbyCode}
                title="Copy code"
              >
                {lobbyId} <Copy className="size-6" />
              </div>
            </div>
          </div>
          
          {!isPlayerInLobby && user && (
            <div className="flex gap-2">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your name"
                className="flex-grow p-2 rounded-md border"
              />
              <Button onClick={handleJoin} disabled={!username.trim()}>
                <UserPlus /> Join
              </Button>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-headline text-lg text-center">Players</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {players?.map(player => (
                <PlayerIcon key={player.id} player={player} />
              ))}
            </div>
          </div>
          
          <div className="flex justify-around text-center pt-4 border-t">
              <div className="flex flex-col items-center space-y-1">
                <Users className="text-accent" />
                <p className="font-bold text-2xl font-headline">{players?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Players</p>
              </div>
              <div className="flex flex-col items-center space-y-1">
                <Swords className="text-destructive" />
                <p className="font-bold text-2xl font-headline">{imposterCount}</p>
                <p className="text-xs text-muted-foreground">Imposters</p>
              </div>
            </div>

        </CardContent>
        {isPlayerInLobby && (
            <CardContent>
                <Button className="w-full font-headline" disabled={(players?.length || 0) < 3}>Start Game</Button>
                <p className="text-xs text-muted-foreground text-center mt-2">Minimum 3 players to start.</p>
            </CardContent>
        )}
      </Card>
    </main>
  );
}
