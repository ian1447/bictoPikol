"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { fetchPlayers } from "@/services/players";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";

type PlayerRow = {
  id: string;
  name: string;
  photo_url?: string | null;
  hours?: number;
};

export default function CourtCalculatorPlayers() {
  const [rate, setRate] = useState("");
  const [totalHours, setTotalHours] = useState("");
  const [defaultHours, setDefaultHours] = useState("");
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [convenienceFee, setConvenienceFee] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlayers()
      .then((data) =>
        setPlayers(
          data
            .filter((p) => p.is_active)
            .map((p) => ({ id: p.id, name: p.name, photo_url: p.photo_url })),
        ),
      )
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const updateHours = (id: string, value: string) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, hours: value ? Number(value) : undefined } : p,
      ),
    );
  };

  const removePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const rateNum = Number(rate || 0);
  const totalHoursNum = Number(totalHours || 0);
  const defaultHoursNum = Number(defaultHours || 0);
  const totalCost = rateNum * totalHoursNum + Number(convenienceFee);

  const totalPlayerHours = players.reduce((sum, p) => {
    return sum + Number(p.hours ?? defaultHoursNum);
  }, 0);

  const costPerHour = totalPlayerHours > 0 ? totalCost / totalPlayerHours : 0;

  const totalPayments = players.reduce((sum, p) => {
    return sum + Number(p.hours ?? defaultHoursNum) * costPerHour;
  }, 0);

  return (
    <div className="flex justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-center">
            Court Payment Calculator
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Settings row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <Label htmlFor="rate">Rate per Hour</Label>
              <Input
                id="rate"
                type="number"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="e.g. 500"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="totalHours">Total Court Hours</Label>
              <Input
                id="totalHours"
                type="number"
                value={totalHours}
                onChange={(e) => setTotalHours(e.target.value)}
                placeholder="e.g. 2"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="defaultHours">Default Player Hours</Label>
              <Input
                id="defaultHours"
                type="number"
                value={defaultHours}
                onChange={(e) => setDefaultHours(e.target.value)}
                placeholder="e.g. 1"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="convenienceFee">Convenience Fee</Label>
              <Input
                id="convenienceFee"
                type="number"
                value={convenienceFee}
                onChange={(e) => setConvenienceFee(e.target.value)}
                placeholder="e.g. 50"
              />
            </div>
          </div>

          {/* Column headers */}
          {/* Column headers — desktop only */}
          <div className="hidden md:grid grid-cols-[1fr_120px_100px_32px] gap-2 text-xs font-medium text-muted-foreground px-1">
            <div>Player</div>
            <div>Hours (override)</div>
            <div className="text-right">Payment</div>
            <div />
          </div>

          {/* Player rows */}
          <div className="space-y-2">
            {loading ? (
              <div className="flex justify-center py-6 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : players.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No active players found.
              </p>
            ) : (
              players.map((p) => {
                const hours = Number(p.hours ?? defaultHoursNum);
                const payment = hours * costPerHour;

                return (
                  <div
                    key={p.id}
                    className="rounded-md border px-3 py-2 hover:bg-muted/40 transition
            md:border-0 md:px-1 md:py-1
            md:grid md:grid-cols-[1fr_120px_100px_32px] md:gap-2 md:items-center"
                  >
                    {/* Top row: avatar + name + remove */}
                    <div className="flex items-center justify-between md:justify-start gap-2 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        {p.photo_url ? (
                          <img
                            src={p.photo_url}
                            alt={p.name}
                            className="h-6 w-6 rounded-full object-cover border shrink-0"
                          />
                        ) : (
                          <div className="h-6 w-6 rounded-full bg-muted border flex items-center justify-center text-[10px] font-bold shrink-0">
                            {p.name.charAt(0)}
                          </div>
                        )}
                        <span className="text-sm font-medium truncate">
                          {p.name}
                        </span>
                      </div>
                      {/* Remove — visible on mobile in the top row */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-red-500 md:hidden"
                        onClick={() => removePlayer(p.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {/* Bottom row (mobile): hours + payment side by side */}
                    <div className="flex items-center justify-between gap-2 mt-2 md:hidden">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs text-muted-foreground shrink-0">
                          Hours (override)
                        </span>
                        <Input
                          type="number"
                          className="h-7 text-xs w-[70px] shrink-0"
                          placeholder={defaultHours || "—"}
                          value={p.hours ?? ""}
                          onChange={(e) => updateHours(p.id, e.target.value)}
                        />
                      </div>
                      <div className="text-sm font-semibold shrink-0">
                        ₱{payment.toFixed(2)}
                      </div>
                    </div>

                    {/* Desktop-only: hours + payment + remove */}
                    <Input
                      type="number"
                      className="h-7 text-xs hidden md:block"
                      placeholder={defaultHours || "—"}
                      value={p.hours ?? ""}
                      onChange={(e) => updateHours(p.id, e.target.value)}
                    />
                    <div className="text-sm font-medium text-right hidden md:block">
                      ₱{payment.toFixed(2)}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-red-500 hidden md:flex"
                      onClick={() => removePlayer(p.id)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })
            )}
          </div>

          {/* Total */}
          <div className="border-t pt-3 flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">
              {players.length} player{players.length !== 1 ? "s" : ""}
            </span>
            <span className="font-semibold">
              Total: ₱{totalPayments.toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
