"use client";

import { useGame } from "@/hooks/use-game";
import { Player } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Vote } from "lucide-react";
import PlayerIcon from "./PlayerIcon";
import { useToast } from "@/hooks/use-toast";

interface VoteViewProps {
  voter: Player;
}

export default function VoteView({ voter }: VoteViewProps) {
  const { gameState, getAlivePlayers, castVote } = useGame();
  const { toast } = useToast();

  if (!gameState) return null;

  const alivePlayers = getAlivePlayers();
  const potentialTargets = alivePlayers.filter((p) => p.id !== voter.id);

  const handleVote = (targetId: string) => {
    castVote(voter.id, targetId);
    toast({
        title: "Vote Cast",
        description: `Your vote has been secretly recorded.`,
      })
  };

  return (
    <Card className="w-full max-w-lg text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-2">
          <Vote className="size-12" />
          <CardTitle className="font-headline text-3xl">
            {voter.username}, Cast Your Vote
          </CardTitle>
          <CardDescription>Who do you think is the imposter?</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {potentialTargets.map((player) => (
          <Button
            key={player.id}
            variant="outline"
            className="h-auto"
            onClick={() => handleVote(player.id)}
          >
            <PlayerIcon player={player} />
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
