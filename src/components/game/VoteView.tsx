'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/hooks/use-game';
import { Player } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Vote, CheckCircle, Hourglass } from 'lucide-react';
import PlayerIcon from './PlayerIcon';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { useFirebase } from '@/firebase';

interface VoteViewProps {
  voter: Player;
}

export default function VoteView({ voter }: VoteViewProps) {
  const { user } = useFirebase();
  const { gameState, getAlivePlayers, castVote, tallyVotes } = useGame();
  const { toast } = useToast();
  const [timer, setTimer] = useState(5);

  if (!gameState || !user) return null;
  
  const hasVoted = gameState.votes && user.uid in gameState.votes;

  const alivePlayers = getAlivePlayers();
  // All players are potential targets, but we disable voting for dead ones
  const potentialTargets = (gameState.players || []).filter(p => p.id !== voter.id);
  const allVotesIn = (gameState.votedCount || 0) >= alivePlayers.length;

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (allVotesIn) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            if(interval) clearInterval(interval);
            tallyVotes();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [allVotesIn, tallyVotes]);


  const handleVote = (target: Player) => {
    if (hasVoted || !target.isAlive) return;
    castVote(voter.id, target.id);
    toast({
      title: 'Vote Cast',
      description: `Your vote has been secretly recorded.`,
    });
  };

  const progressPercentage = (timer / 5) * 100;

  return (
    <Card className="w-full max-w-lg text-center animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-col items-center gap-2">
          <Vote className="size-12" />
          <CardTitle className="font-headline text-3xl">
            {allVotesIn ? 'All votes are in!' : hasVoted ? 'Vote Submitted' : 'Cast Your Vote'}
          </CardTitle>
          <CardDescription>
            {allVotesIn
              ? `Revealing results in ${timer}s...`
              : hasVoted
              ? 'Waiting for other players to vote...'
              : 'Who do you think is the imposter?'}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {allVotesIn ? (
          <div className="space-y-4">
            <div className="flex justify-center items-center gap-2 text-lg font-headline">
              <Hourglass className="animate-spin" />
              <p>Tallying votes...</p>
            </div>
            <Progress value={progressPercentage} className="w-full" />
          </div>
        ) : hasVoted ? (
          <div className="flex justify-center items-center gap-2 text-lg font-headline text-primary min-h-[120px]">
            <CheckCircle />
            <p>Waiting for others...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {potentialTargets.map(player => (
              <Button
                key={player.id}
                variant="outline"
                className="h-auto p-4"
                onClick={() => handleVote(player)}
                disabled={!player.isAlive}
              >
                <PlayerIcon player={player} />
              </Button>
            ))}
          </div>
        )}
        <div className="pt-4">
          <p className="font-headline text-muted-foreground">
            {gameState.votedCount || 0} of {alivePlayers.length} players have voted.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
