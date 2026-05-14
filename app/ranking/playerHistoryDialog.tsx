"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Match } from "@/services/matches";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playerName: string;
  matches: Match[];
  photourl: string;
};

export default function PlayerHistoryDialog({
  open,
  onOpenChange,
  playerName,
  matches,
  photourl,
}: Props) {
  const playerMatches = matches
    .filter(
      (m) =>
        m.team1.player1 === playerName ||
        m.team1.player2 === playerName ||
        m.team2.player3 === playerName ||
        m.team2.player4 === playerName,
    )
    .map((m) => {
      const isTeam1 =
        m.team1.player1 === playerName || m.team1.player2 === playerName;

      const teammate = isTeam1
        ? m.team1.player1 === playerName
          ? m.team1.player2
          : m.team1.player1
        : m.team2.player3 === playerName
          ? m.team2.player4
          : m.team2.player3;

      const opponents = isTeam1
        ? [m.team2.player3, m.team2.player4]
        : [m.team1.player1, m.team1.player2];

      const myScore = isTeam1 ? m.team1score : m.team2score;
      const opponentScore = isTeam1 ? m.team2score : m.team1score;
      const won = (myScore ?? 0) > (opponentScore ?? 0);

      return {
        id: m.id,
        date: m.created_at,
        teammate,
        opponents,
        myScore,
        opponentScore,
        won,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const wins = playerMatches.filter((m) => m.won).length;
  const losses = playerMatches.filter((m) => !m.won).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full" aria-describedby={undefined}>
        <DialogHeader>
          <div className="flex items-center gap-3">
            {photourl ? (
              <img
                src={photourl}
                alt={playerName}
                className="h-12 w-12 rounded-full object-cover border shrink-0"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-muted border flex items-center justify-center text-sm font-bold shrink-0">
                {playerName.charAt(0)}
              </div>
            )}
            <div>
              <DialogTitle className="text-lg font-bold">
                {playerName}
              </DialogTitle>
              <div className="flex gap-2 pt-1">
                <Badge className="bg-green-500 text-white">{wins}W</Badge>
                <Badge className="bg-red-500 text-white">{losses}L</Badge>
                <Badge variant="outline">{playerMatches.length} Games</Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-3">
          {playerMatches.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-6">
              No game history found.
            </p>
          ) : (
            <div className="space-y-3">
              {playerMatches.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-lg border p-3 space-y-2 text-sm",
                    m.won
                      ? "border-green-500/40 bg-green-500/5"
                      : "border-red-500/40 bg-red-500/5",
                  )}
                >
                  {/* Result + Date */}
                  <div className="flex items-center justify-between">
                    <Badge
                      className={cn(
                        m.won
                          ? "bg-green-500 text-white"
                          : "bg-red-500 text-white",
                      )}
                    >
                      {m.won ? "WIN" : "LOSS"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(m.date), "MMM d, yyyy · h:mm a")}
                    </span>
                  </div>

                  {/* Score */}
                  <div className="flex items-center justify-center gap-3 font-bold text-lg">
                    <span className={m.won ? "text-green-600" : "text-red-600"}>
                      {m.myScore}
                    </span>
                    <span className="text-muted-foreground text-sm">vs</span>
                    <span
                      className={!m.won ? "text-green-600" : "text-red-600"}
                    >
                      {m.opponentScore}
                    </span>
                  </div>

                  {/* Players */}
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <div>
                      <span className="font-medium text-foreground">
                        w/ {m.teammate}
                      </span>
                    </div>
                    <div>
                      vs{" "}
                      <span className="font-medium text-foreground">
                        {m.opponents.join(" & ")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
