"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useGame } from "@/hooks/use-game";
import { useFirebase } from "@/firebase";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";
import { addDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc } from "firebase/firestore";
import { Loader2 } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { resetGame } = useGame();
  const { auth, firestore, user } = useFirebase();
  const [isLoading, setIsLoading] = useState(false);
  
  useState(() => {
    resetGame();
  });

  const handleCreateLobby = async () => {
    setIsLoading(true);
    if (!firestore || !auth) {
      console.error("Firestore or Auth not initialized");
      setIsLoading(false);
      return;
    }

    let currentUser = user;
    if (!currentUser) {
      initiateAnonymousSignIn(auth);
      // We can't wait for the user to be signed in here as it is non-blocking
      // The logic will rely on onAuthStateChanged to eventually provide the user
      // For now, we show a loader and on the next interaction the user should be available
      // A better UX would involve listening for the sign-in to complete
      return; 
    }


    const lobbyCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const lobbyId = lobbyCode;
    const lobbyRef = doc(firestore, "lobbies", lobbyId);
    
    const newLobby = {
      id: lobbyId,
      lobbyCode: lobbyCode,
      createdAt: new Date().toISOString(),
      hostId: currentUser.uid,
      gameStatus: "waiting",
    };

    setDocumentNonBlocking(lobbyRef, newLobby, { merge: true });

    const userRef = doc(firestore, `lobbies/${lobbyId}/users`, currentUser.uid);
    const newUser = {
      id: currentUser.uid,
      username: "Host", // Default username for host
      lobbyId: lobbyId,
      isImposter: false,
      isAlive: true,
    };

    setDocumentNonBlocking(userRef, newUser, { merge: true });

    router.push(`/lobby/${lobbyCode}`);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <h1 className="text-4xl font-headline font-bold text-center tracking-wider">
            AmongUs IRL
          </h1>
          <CardDescription className="font-headline">
            The social deduction game, now in your living room.
          </CardDescription>
        </CardHeader>
          <CardContent>
             <p className="text-center text-muted-foreground mb-4">
                Start a new game and invite your friends!
             </p>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleCreateLobby}
              className="w-full font-headline text-lg"
              disabled={isLoading}
              size="lg"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : "Create Game Lobby"}
            </Button>
          </CardFooter>
      </Card>
       <div className="mt-8 w-full max-w-md">
          <Card>
            <CardHeader>
                <CardTitle>Join a Game</CardTitle>
                <CardDescription>
                    Got a lobby code? Join a game your friend started.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={() => router.push('/join')} className="w-full" variant="secondary">
                    Join Game
                </Button>
            </CardContent>
          </Card>
      </div>
    </main>
  );
}
