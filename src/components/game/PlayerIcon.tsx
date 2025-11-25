import { Player } from "@/lib/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Ghost, Shield, Swords, User } from "lucide-react";

interface PlayerIconProps {
  player: Player;
  showRole?: boolean;
}

export default function PlayerIcon({ player, showRole = false }: PlayerIconProps) {
  if (!player) return null;

  const initials = player.username
    .split(" ")
    .map((n) => n[0])
    .join("");

  const roleIcon = player.isImposter ? <Swords className="size-4 text-destructive" /> : <Shield className="size-4 text-primary" />;

  return (
    <div className="flex flex-col items-center gap-2">
      <Avatar className={cn("size-16 border-2", !player.isAlive && "opacity-50 border-dashed")}>
        <AvatarFallback className="bg-muted text-muted-foreground text-2xl">
          {player.isAlive ? <User className="size-8" /> : <Ghost className="size-8" />}
        </AvatarFallback>
      </Avatar>
      <div className="flex items-center gap-1.5 text-center">
        {showRole && roleIcon}
        <p className={cn("font-medium font-headline text-sm truncate", !player.isAlive && "line-through text-muted-foreground")}>
          {player.username}
        </p>
      </div>
    </div>
  );
}
