"use client";

import { useState, useEffect } from "react";
import { Player } from "@/lib/types";
import { getImposterOptions } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, Swords, BrainCircuit, Loader2 } from "lucide-react";

interface TurnRevealProps {
  player: Player;
  word: string;
  onComplete: () => void;
}

export default function TurnReveal({
  player,
  word,
  onComplete,
}: TurnRevealProps) {
  const [imposterOptions, setImposterOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const isImposter = player.isImposter;

  useEffect(() => {
    if (isImposter) {
      setIsLoading(true);
      getImposterOptions(word)
        .then(setImposterOptions)
        .finally(() => setIsLoading(false));
    }
  }, [isImposter, word]);

  const RoleIcon = isImposter ? (
    <Swords className="size-8 text-destructive" />
  ) : (
    <Shield className="size-8 text-primary" />
  );

  return (
    <Card className="w-full max-w-md text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-2">
          {RoleIcon}
          <CardTitle className="font-headline text-2xl">
            You are an
            <span
              className={
                isImposter ? "text-destructive" : "text-primary"
              }
            >
              {" "}
              {isImposter ? 'Imposter' : 'Crewmate'}
            </span>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="min-h-[200px] flex flex-col justify-center items-center">
        {isImposter ? (
          <div className="w-full space-y-4">
            <h3 className="font-headline text-lg flex items-center justify-center gap-2"><BrainCircuit /> AI Suggestions:</h3>
            <p className="text-sm text-muted-foreground">The word is secret. Use one of these to blend in.</p>
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <Loader2 className="size-8 animate-spin text-accent" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {imposterOptions.map((option, index) => (
                  <Button key={index} variant="secondary" className="h-auto whitespace-normal">
                    {option}
                  </Button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <h3 className="font-headline text-lg">The secret word is:</h3>
            <p className="text-5xl font-bold font-headline text-accent tracking-widest">
              {word}
            </p>
            <CardDescription>
                Say something related to this word to prove you're not an imposter.
            </CardDescription>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={onComplete} className="w-full font-headline">
          Done
        </Button>
      </CardFooter>
    </Card>
  );
}
