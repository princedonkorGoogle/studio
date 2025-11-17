"use client";

import { Player } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Smartphone, Vote } from "lucide-react";

interface TurnHandoffProps {
  player: Player;
  onReady: () => void;
  isVoting: boolean;
}

export default function TurnHandoff({ player, onReady, isVoting }: TurnHandoffProps) {
  return (
    <Card className="w-full max-w-md text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-4">
            {isVoting ? <Vote className="size-12 text-accent" /> : <Smartphone className="size-12 text-accent" />}
            <CardTitle className="font-headline text-3xl">
                Pass the device to
            </CardTitle>
            <CardDescription className="text-4xl font-bold font-headline text-foreground">
                {player.username}
            </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
            {isVoting ? "It's your turn to vote. Don't let anyone else see your screen!" : "Your role and secret word are next. Don't let anyone else see your screen!"}
        </p>
      </CardContent>
      <CardContent>
        <Button onClick={onReady} className="w-full font-headline" size="lg">
          I'm ready
        </Button>
      </CardContent>
    </Card>
  );
}
