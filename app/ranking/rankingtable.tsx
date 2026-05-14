"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import MatchDialog from "./matchDialog";
import { fetchMatches } from "@/services/matches";
import { fetchPlayers, type Player } from "@/services/players";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import PlayerHistoryDialog from "./playerHistoryDialog";
import ScoreLegend from "./scoreLegend";

export default function RankingTable() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date(),
  );
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [selectedPlayerPhoto, setSelectedPlayerPhoto] = useState<string | null>(
    null,
  );
  const [players, setPlayers] = useState<Player[]>([]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [matchData, playerData] = await Promise.all([
        selectedDate ? fetchMatches(selectedDate) : fetchMatches(),
        fetchPlayers(),
      ]);
      setMatches(matchData);
      setPlayers(playerData);
    } catch (err: any) {
      toast.error(err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const leaderboard = Object.values(
    matches.reduce((acc: any, match: any) => {
      const team1Players = [match.team1.player1, match.team1.player2];
      const team2Players = [match.team2.player3, match.team2.player4];

      const team1Win = match.team1score > match.team2score;
      const scoreDiff = match.team1score - match.team2score;

      team1Players.forEach((name) => {
        if (!acc[name]) {
          acc[name] = {
            name,
            played: 0,
            won: 0,
            lost: 0,
            pointsScored: 0,
            pointDiff: 0,
          };
        }
        acc[name].played += 1;
        acc[name].pointsScored += match.team1score;
        acc[name].pointDiff += scoreDiff;
        if (team1Win) acc[name].won += 1;
        else acc[name].lost += 1;
      });

      // TEAM 2
      team2Players.forEach((name) => {
        if (!acc[name]) {
          acc[name] = {
            name,
            played: 0,
            won: 0,
            lost: 0,
            pointsScored: 0,
            pointDiff: 0,
          };
        }
        acc[name].played += 1;
        acc[name].pointsScored += match.team2score;
        acc[name].pointDiff += -scoreDiff;
        if (!team1Win) acc[name].won += 1;
        else acc[name].lost += 1;
      });

      return acc;
    }, {}),
  )
    .map((p: any) => ({
      ...p,
      winRate: p.played ? (p.won / p.played) * 100 : 0,
      avgPoints: p.played ? p.pointsScored / p.played : 0,
      avgPointDiff: p.played ? p.pointDiff / p.played : 0,
    }))
    .map((p: any) => ({
      ...p,
      score:
        (p.winRate / 100) * 5 +
        Math.max(-11, Math.min(11, p.avgPointDiff)) * 0.3 +
        (p.avgPoints / 11) * 2,
    }))
    .sort(
      (a: any, b: any) =>
        b.score - a.score ||
        b.winRate - a.winRate ||
        b.avgPointDiff - a.avgPointDiff,
    )
    // .filter((p: any) => p.played >= 4)
    .map((p: any, index: number) => ({ ...p, rank: index + 1 }));

  const getMedal = (rank: number) => {
    if (rank === 0)
      return <Badge className="bg-yellow-500 text-black">Gold 🥇</Badge>;
    if (rank === 1)
      return <Badge className="bg-gray-400 text-black">Silver 🥈</Badge>;
    if (rank === 2)
      return <Badge className="bg-orange-600 text-white">Bronze 🥉</Badge>;

    const getOrdinal = (n: number) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    return getOrdinal(rank + 1);
  };

  const getPlayerPhoto = (name: string) =>
    players.find((pl) => pl.name === name)?.photo_url ?? null;

  return (
    <div className="w-full overflow-x-auto touch-auto">
      <div className="flex flex-col gap-2 mb-4">
        {/* Row 1 — Score Legend */}
        <div className="flex justify-end">
          <ScoreLegend />
        </div>

        {/* Row 2 — Date Picker + Add Match */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start text-left">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : "All dates"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                />
              </PopoverContent>
            </Popover>

            {selectedDate && (
              <Button
                variant="ghost"
                size="sm"
                className="h-9 px-2 text-muted-foreground hover:text-foreground"
                onClick={() => setSelectedDate(undefined)}
              >
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>

          <MatchDialog onSuccess={fetchData} />
        </div>
      </div>

      <div className="hidden md:block">
        <Table className="min-w-full md:min-w-[800px] border rounded-lg overflow-hidden">
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[80px]">Rank</TableHead>
              <TableHead className="w-[160px]">Player</TableHead>
              <TableHead>Win Rate</TableHead>
              <TableHead className="text-green-600 w-[70px]">Wins</TableHead>
              <TableHead className="text-red-600 w-[70px]">Losses</TableHead>
              <TableHead className="w-[70px]">Games</TableHead>
              <TableHead className="w-[90px]">Avg Pts</TableHead>
              <TableHead className="w-[90px]">Avg Diff</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Loading leaderboard...
                  </div>
                </TableCell>
              </TableRow>
            ) : leaderboard.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-muted-foreground py-10"
                >
                  No leaderboard data yet
                </TableCell>
              </TableRow>
            ) : (
              leaderboard.map((p, index) => (
                <TableRow key={p.name} className="hover:bg-muted/40 transition">
                  <TableCell className="font-bold">
                    <div className="flex items-center gap-2">
                      {getMedal(index)}
                    </div>
                  </TableCell>

                  <TableCell
                    className="font-semibold cursor-pointer hover:underline"
                    onClick={() => {
                      setSelectedPlayer(p.name);
                      setSelectedPlayerPhoto(getPlayerPhoto(p.name)!);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {getPlayerPhoto(p.name) ? (
                        <img
                          src={getPlayerPhoto(p.name)!}
                          alt={p.name}
                          className="h-7 w-7 rounded-full object-cover border shrink-0"
                        />
                      ) : (
                        <div className="h-7 w-7 rounded-full bg-muted border flex items-center justify-center text-xs font-bold shrink-0">
                          {p.name.charAt(0)}
                        </div>
                      )}
                      {p.name}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Progress
                        value={p.winRate}
                        className={cn(
                          "h-2 w-full",
                          p.winRate >= 70 && "[&>div]:bg-green-500",
                          p.winRate < 70 &&
                            p.winRate >= 40 &&
                            "[&>div]:bg-yellow-500",
                          p.winRate < 40 && "[&>div]:bg-red-500",
                        )}
                      />
                      <span className="text-sm font-medium w-[45px] text-right">
                        {Math.round(p.winRate)}%
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="font-semibold text-green-600">
                    {p.won}
                  </TableCell>
                  <TableCell className="font-semibold text-red-600">
                    {p.lost}
                  </TableCell>
                  <TableCell className="font-semibold">{p.played}</TableCell>

                  <TableCell className="font-semibold">
                    {p.avgPoints.toFixed(1)}
                  </TableCell>

                  <TableCell
                    className={cn(
                      "font-semibold",
                      p.avgPointDiff > 0
                        ? "text-green-600"
                        : p.avgPointDiff < 0
                          ? "text-red-600"
                          : "",
                    )}
                  >
                    {p.avgPointDiff > 0 ? "+" : ""}
                    {p.avgPointDiff.toFixed(1)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <div className="md:hidden px-1 space-y-3">
        {loading ? (
          <div className="flex justify-center py-10 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">
            No leaderboard data yet
          </div>
        ) : (
          <>
            {leaderboard.map((p, index) => (
              <Card
                key={p.name}
                className="shadow-sm transition active:scale-[0.98]"
              >
                <CardContent
                  className="p-4 space-y-4"
                  onClick={() => {
                    setSelectedPlayer(p.name);
                    setSelectedPlayerPhoto(getPlayerPhoto(p.name)!);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getPlayerPhoto(p.name) ? (
                        <img
                          src={getPlayerPhoto(p.name)!}
                          alt={p.name}
                          className="h-8 w-8 rounded-full object-cover border shrink-0"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-muted border flex items-center justify-center text-xs font-bold shrink-0">
                          {p.name.charAt(0)}
                        </div>
                      )}
                      <div className="text-sm font-semibold">{p.name}</div>
                    </div>

                    {getMedal(index)}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Win Rate</span>
                      <span>{Math.round(p.winRate)}%</span>
                    </div>

                    <Progress
                      value={p.winRate}
                      className={cn(
                        "h-2 w-full",
                        p.winRate >= 70 && "[&>div]:bg-green-500",
                        p.winRate < 70 &&
                          p.winRate >= 40 &&
                          "[&>div]:bg-yellow-500",
                        p.winRate < 40 && "[&>div]:bg-red-500",
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-5 text-center text-sm pt-2">
                    <div>
                      <div className="text-muted-foreground text-xs">Wins</div>
                      <div className="font-semibold text-green-600">
                        {p.won}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">
                        Losses
                      </div>
                      <div className="font-semibold text-red-600">{p.lost}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">Games</div>
                      <div className="font-semibold">{p.played}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">
                        Avg Pts
                      </div>
                      <div className="font-semibold">
                        {p.avgPoints.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-xs">
                        Avg Diff
                      </div>
                      <div
                        className={cn(
                          "font-semibold",
                          p.avgPointDiff > 0
                            ? "text-green-600"
                            : p.avgPointDiff < 0
                              ? "text-red-600"
                              : "",
                        )}
                      >
                        {p.avgPointDiff > 0 ? "+" : ""}
                        {p.avgPointDiff.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>
      <PlayerHistoryDialog
        open={!!selectedPlayer}
        onOpenChange={(open) => !open && setSelectedPlayer(null)}
        playerName={selectedPlayer ?? ""}
        matches={matches}
        photourl={selectedPlayerPhoto ?? ""}
      />
    </div>
  );
}
