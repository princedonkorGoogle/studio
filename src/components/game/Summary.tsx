"use client";

import { useGame } from "@/hooks/use-game";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ghost, Shield, Swords } from "lucide-react";
import PlayerIcon from "./PlayerIcon";
import { useEffect } from "react";
import { Player } from "@/lib/types";

export default function Summary() {
  const { gameState, startNextRound, setPhase, getAlivePlayers, getImposters } = useGame();

  useEffect(() => {
    // This will trigger the win condition check within the context
    startNextRound();
  }, []);


  if (!gameState) return null;

  const { eliminatedPlayerThisRound, winner } = gameState;

  const handleContinue = () => {
    if (winner) {
      setPhase('GAME_OVER');
    } else {
      // The startNextRound in useEffect has already prepared the next round state
      setPhase('HANDOFF');
    }
  };

  const alivePlayers = getAlivePlayers();
  const aliveImposters = getImposters().filter(p => p.isAlive);

  return (
    <Card className="w-full max-w-md text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-2">
          <Ghost className="size-12" />
          <CardTitle className="font-headline text-3xl">Round {gameState.round} Summary</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {eliminatedPlayerThisRound ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border p-4">
            <PlayerIcon player={eliminatedPlayerThisRound} />
            <p className="text-lg">
              <span className="font-bold">{eliminatedPlayerThisRound.username}</span> was{" "}
              {eliminatedPlayerThisRound.isImposter ? (
                <span className="text-destructive font-bold inline-flex items-center gap-1">
                  <Swords className="size-4" /> an Imposter!
                </span>
              ) : (
                <span className="text-primary font-bold inline-flex items-center gap-1">
                  <Shield className="size-4" /> Not an Imposter.
                </span>
              )}
            </p>
          </div>
        ) : (
          <div className="rounded-lg border p-4">
            <p className="text-lg">The vote was a tie. No one was eliminated.</p>
          </div>
        )}

        <div className="text-sm text-muted-foreground">
            <p>{alivePlayers.length} players remain.</p>
            <p>{aliveImposters.length} imposter(s) remain.</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleContinue} className="w-full font-headline">
            {winner ? "See Results" : `Start Round ${gameState.round + 1}`}
        </Button>
      </CardFooter>
    </Card>
  );
}
