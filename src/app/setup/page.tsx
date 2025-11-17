"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { useGame } from "@/hooks/use-game";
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
import { UserPlus } from "lucide-react";

type FormValues = {
  players: { name: string }[];
};

function SetupPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { initializeGame } = useGame();
  const [playerCount, setPlayerCount] = useState(0);

  useEffect(() => {
    const count = parseInt(searchParams.get("players") || "0", 10);
    if (count > 0) {
      setPlayerCount(count);
    } else {
        router.push('/');
    }
  }, [searchParams, router]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    defaultValues: {
      players: [],
    },
    mode: "onChange",
  });

  const { fields } = useFieldArray({
    control,
    name: "players",
  });

  useEffect(() => {
    if (playerCount > 0) {
      const currentFields = fields.length;
      if (playerCount > currentFields) {
        const newFields = Array(playerCount - currentFields).fill({ name: "" });
        control.reset({ players: [...fields, ...newFields] });
      } else if (playerCount < currentFields) {
        control.reset({ players: fields.slice(0, playerCount) });
      }
    }
  }, [playerCount, fields, control]);


  const onSubmit = (data: FormValues) => {
    const playerNames = data.players.map((p) => p.name);
    initializeGame(playerNames);
    router.push("/game");
  };

  if (playerCount === 0) {
    return null; // Or a loading spinner
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-headline text-3xl flex items-center gap-2">
            <UserPlus /> Player Setup
          </CardTitle>
          <CardDescription>Enter the names for all {playerCount} players.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4 max-h-[50vh] overflow-y-auto pr-3">
            {Array.from({ length: playerCount }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Label htmlFor={`players.${index}.name`}>Player {index + 1}</Label>
                <Input
                  id={`players.${index}.name`}
                  placeholder={`Enter name for Player ${index + 1}`}
                  {...register(`players.${index}.name` as const, {
                    required: "Player name is required.",
                  })}
                  defaultValue={`Player ${index + 1}`}
                />
                {errors.players?.[index]?.name && (
                  <p className="text-sm text-destructive">{errors.players[index]?.name?.message}</p>
                )}
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full font-headline" disabled={!isValid}>
              Assign Roles & Start Game
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}


export default function SetupPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SetupPageContent />
        </Suspense>
    )
}
