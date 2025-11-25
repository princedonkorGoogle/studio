'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function JoinPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { firestore } = useFirebase();
  const [lobbyCode, setLobbyCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const codeFromUrl = searchParams.get('code');
    if (codeFromUrl) {
      setLobbyCode(codeFromUrl.toUpperCase());
    }
  }, [searchParams]);

  const handleJoinLobby = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !lobbyCode.trim()) return;

    setIsLoading(true);

    try {
      const lobbiesRef = collection(firestore, 'lobbies');
      const q = query(lobbiesRef, where('lobbyCode', '==', lobbyCode.toUpperCase()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast({
          variant: 'destructive',
          title: 'Lobby not found',
          description: 'Please check the code and try again.',
        });
      } else {
        const lobbyId = querySnapshot.docs[0].id;
        router.push(`/lobby/${lobbyId}`);
      }
    } catch (error) {
      console.error('Error joining lobby:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not join the lobby. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Join Game Lobby</CardTitle>
          <CardDescription>Enter the 6-character code to join.</CardDescription>
        </CardHeader>
        <form onSubmit={handleJoinLobby}>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="lobby-code">Lobby Code</Label>
              <Input
                id="lobby-code"
                value={lobbyCode}
                onChange={(e) => setLobbyCode(e.target.value)}
                maxLength={6}
                placeholder="ABCDEF"
                className="text-center text-2xl tracking-[.25em] uppercase font-mono"
                autoCapitalize="characters"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading || !lobbyCode.trim()}>
              {isLoading ? <Loader2 className="animate-spin" /> : 'Join Lobby'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <JoinPageContent />
    </Suspense>
  )
}
