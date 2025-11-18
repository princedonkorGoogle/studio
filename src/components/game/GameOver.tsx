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
import { Crown, Ghost, Shield, Swords } from "lucide-react";
import PlayerIcon from "./PlayerIcon";
import { useRouter } from "next/navigation";

export default function GameOver() {
  const { gameState, resetGame, getImposters } = useGame();
  const router = useRouter();

  if (!gameState || !gameState.winner) {
    return null;
  }

  const { winner, lobbyId } = gameState;
  const imposters = getImposters();

  const handlePlayAgain = () => {
    if (lobbyId) {
      resetGame();
    } else {
      router.push('/');
    }
  }

  const WinIcon =
    winner === "crewmates" ? (
      <Shield className="size-16 text-primary" />
    ) : (
      <Swords className="size-16 text-destructive" />
    );

  return (
    <Card className="w-full max-w-md text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-4">
          <Crown className="size-20 text-yellow-400" />
          <CardTitle className="font-headline text-4xl">Game Over</CardTitle>
          <CardDescription className="text-lg">
            The <span className={winner === 'crewmates' ? 'text-primary' : 'text-destructive'}>{winner}</span> have won!
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col items-center">
            <h3 className="font-headline flex items-center gap-2"><Ghost className="size-5" /> The Imposter(s) were:</h3>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
                {imposters.map(p => (
                    <PlayerIcon key={p.id} player={p} showRole={true} />
                ))}
            </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handlePlayAgain} className="w-full font-headline">
          Play Again
        </Button>
      </CardFooter>
    </Card>
  );
}
