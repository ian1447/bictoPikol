"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";

export default function ScoreLegend() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground gap-1 text-xs">
          <Info className="h-3.5 w-3.5" />
          How are rankings calculated?
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 text-sm space-y-4">
        <div>
          <p className="font-semibold text-base mb-1">Ranking Formula</p>
          <p className="text-muted-foreground text-xs">
            Each player is assigned a <span className="font-medium text-foreground">score</span> based
            on three weighted components:
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Badge className="bg-blue-500 text-white mt-0.5 shrink-0">50%</Badge>
            <div>
              <p className="font-medium">Win Rate</p>
              <p className="text-muted-foreground text-xs">
                How often you win. A player who wins 8 out of 10 games scores higher than one who wins 3 out of 5, even if both have the same number of wins.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Badge className="bg-purple-500 text-white mt-0.5 shrink-0">30%</Badge>
            <div>
              <p className="font-medium">Avg Point Difference</p>
              <p className="text-muted-foreground text-xs">
                How dominant your wins are (and how close your losses are). Winning 11–2 ranks higher than winning 11–9. Shown as <span className="text-green-600 font-medium">+positive</span> or <span className="text-red-600 font-medium">−negative</span> in the table.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Badge className="bg-orange-500 text-white mt-0.5 shrink-0">20%</Badge>
            <div>
              <p className="font-medium">Avg Points Scored</p>
              <p className="text-muted-foreground text-xs">
                How many points you score per game on average. A mild indicator of offensive ability, normalized to pickleball's 11-point format.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t pt-3 space-y-1.5">
          <p className="font-medium text-xs">Tiebreakers (in order)</p>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Higher win rate</li>
            <li>Higher avg point difference</li>
            <li>More games played</li>
          </ol>
        </div>

        <div className="border-t pt-3">
          <p className="font-medium text-xs mb-1.5">Minimum to appear</p>
          <p className="text-xs text-muted-foreground">
            Players must have played at least <span className="font-medium text-foreground">3 games</span> to be included in the rankings.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}