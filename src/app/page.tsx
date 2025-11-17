"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Swords, Users } from "lucide-react";
import { useGame } from "@/hooks/use-game";

export default function Home() {
  const router = useRouter();
  const [numPlayers, setNumPlayers] = useState(5);
  const { resetGame } = useGame();
  
  // Reset game state when returning to lobby
  useState(() => {
    resetGame();
  });


  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (numPlayers >= 3) {
      router.push(`/setup?players=${numPlayers}`);
    }
  };

  const imposterCount = Math.max(1, Math.floor(numPlayers * 0.2));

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
        <form onSubmit={handleStartGame}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="numPlayers" className="font-headline">
                Number of Players
              </Label>
              <Input
                id="numPlayers"
                type="number"
                value={numPlayers}
                onChange={(e) => setNumPlayers(parseInt(e.target.value, 10))}
                min="3"
                max="20"
                required
                className="text-center text-lg"
              />
            </div>
            <div className="flex justify-around text-center">
              <div className="flex flex-col items-center space-y-1">
                <Users className="text-accent" />
                <p className="font-bold text-2xl font-headline">{numPlayers || 0}</p>
                <p className="text-xs text-muted-foreground">Players</p>
              </div>
              <div className="flex flex-col items-center space-y-1">
                <Swords className="text-destructive" />
                <p className="font-bold text-2xl font-headline">{imposterCount}</p>
                <p className="text-xs text-muted-foreground">Imposters</p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              className="w-full font-headline text-lg"
              disabled={numPlayers < 3}
              size="lg"
            >
              Create Lobby
            </Button>
          </CardFooter>
        </form>
      </Card>
      <footer className="mt-8 text-xs text-muted-foreground">
        <p>Min 3 players required to start.</p>
      </footer>
    </main>
  );
}
