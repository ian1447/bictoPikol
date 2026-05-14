"use client";

import { useState, useEffect } from "react";
import { fetchMatches, type Match } from "@/services/matches";
import { fetchPlayers, type Player } from "@/services/players";
import { format } from "date-fns";
import { CalendarIcon, Loader2, Trophy, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import MatchDialog from "../ranking/matchDialog";

export default function MatchHistory() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date(),
  );

  const fetchData = async () => {
    try {
      setLoading(true);
      const [matchData, playerData] = await Promise.all([
        selectedDate ? fetchMatches(selectedDate) : fetchMatches(),
        fetchPlayers(),
      ]);
      setMatches(matchData);
      console.log(matchData);

      setPlayers(playerData);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const getPhoto = (name: string) =>
    players.find((p) => p.name === name)?.photo_url ?? null;

  const sorted = [...matches].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  const PlayerAvatar = ({ name }: { name: string }) => {
    const photo = getPhoto(name);
    return photo ? (
      <img
        src={photo}
        alt={name}
        className="h-6 w-6 rounded-full object-cover border shrink-0"
      />
    ) : (
      <div className="h-6 w-6 rounded-full bg-muted border flex items-center justify-center text-[10px] font-bold shrink-0">
        {name.charAt(0)}
      </div>
    );
  };

  const PlayerCell = ({ name }: { name: string }) => (
    <div className="flex items-center gap-1.5">
      <PlayerAvatar name={name} />
      <span className="text-sm">{name}</span>
    </div>
  );

  return (
    <div className="w-full space-y-4">
      {/* Header */}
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

        <span className="text-sm text-muted-foreground">
          {loading
            ? ""
            : `${sorted.length} match${sorted.length !== 1 ? "es" : ""}`}
        </span>

        <MatchDialog onSuccess={fetchData} />
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[160px]">Date</TableHead>
              <TableHead>Team 1</TableHead>
              <TableHead className="text-center w-[100px]">Score</TableHead>
              <TableHead>Team 2</TableHead>
              <TableHead className="w-[80px] text-center">Result</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10">
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Loading matches...
                  </div>
                </TableCell>
              </TableRow>
            ) : sorted.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground py-10"
                >
                  No matches found
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((m) => {
                const team1Won = (m.team1score ?? 0) > (m.team2score ?? 0);
                return (
                  <TableRow key={m.id} className="hover:bg-muted/40 transition">
                    {/* Date */}
                    <TableCell className="text-xs text-muted-foreground">
                      {format(new Date(m.created_at), "MMM d, yyyy · h:mm a")}
                    </TableCell>

                    {/* Team 1 */}
                    <TableCell>
                      <div
                        className={cn("space-y-1", team1Won && "font-semibold")}
                      >
                        <PlayerCell name={m.team1.player1} />
                        <PlayerCell name={m.team1.player2} />
                      </div>
                    </TableCell>

                    {/* Score */}
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2 font-bold text-base">
                        <span
                          className={
                            team1Won ? "text-emerald-600" : "text-red-500"
                          }
                        >
                          {m.team1score}
                        </span>
                        <span className="text-muted-foreground text-xs">–</span>
                        <span
                          className={
                            !team1Won ? "text-emerald-600" : "text-red-500"
                          }
                        >
                          {m.team2score}
                        </span>
                      </div>
                    </TableCell>

                    {/* Team 2 */}
                    <TableCell>
                      <div
                        className={cn(
                          "space-y-1",
                          !team1Won && "font-semibold",
                        )}
                      >
                        <PlayerCell name={m.team2.player3} />
                        <PlayerCell name={m.team2.player4} />
                      </div>
                    </TableCell>

                    {/* Winner badge */}
                    <TableCell className="text-center">
                      <Badge
                        className={cn(
                          "text-white text-xs",
                          team1Won ? "bg-emerald-600" : "bg-blue-500",
                        )}
                      >
                        <Trophy className="h-3 w-3 mr-1" />
                        {team1Won ? "Team 1" : "Team 2"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="flex justify-center py-10 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">
            No matches found
          </div>
        ) : (
          sorted.map((m) => {
            const team1Won = (m.team1score ?? 0) > (m.team2score ?? 0);
            return (
              <Card key={m.id} className="shadow-sm">
                <CardContent className="p-4 space-y-3">
                  {/* Date + Winner */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(m.created_at), "MMM d, yyyy · h:mm a")}
                    </span>
                    <Badge
                      className={cn(
                        "text-white text-xs",
                        team1Won ? "bg-emerald-600" : "bg-blue-500",
                      )}
                    >
                      <Trophy className="h-3 w-3 mr-1" />
                      {team1Won ? "Team 1 wins" : "Team 2 wins"}
                    </Badge>
                  </div>

                  {/* Teams + Score */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    {/* Team 1 */}
                    <div
                      className={cn("space-y-1", team1Won && "font-semibold")}
                    >
                      <PlayerCell name={m.team1.player1} />
                      <PlayerCell name={m.team1.player2} />
                    </div>

                    {/* Score */}
                    <div className="flex flex-col items-center gap-0.5">
                      <span
                        className={cn(
                          "text-lg font-bold leading-none",
                          team1Won ? "text-emerald-600" : "text-red-500",
                        )}
                      >
                        {m.team1score}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        vs
                      </span>
                      <span
                        className={cn(
                          "text-lg font-bold leading-none",
                          !team1Won ? "bg-emerald-600" : "text-red-500",
                        )}
                      >
                        {m.team2score}
                      </span>
                    </div>

                    {/* Team 2 */}
                    <div
                      className={cn(
                        "space-y-1 items-end flex flex-col",
                        !team1Won && "font-semibold",
                      )}
                    >
                      <PlayerCell name={m.team2.player3} />
                      <PlayerCell name={m.team2.player4} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
