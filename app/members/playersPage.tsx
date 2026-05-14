"use client";

import { useEffect, useState } from "react";
import { fetchPlayers, type Player } from "@/services/players";
import AddPlayerDialog from "./addPlayerDialog";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import EditPlayerDialog from "./editPlayerDialog";
import { Pencil } from "lucide-react";

const PlayerList = ({
  list,
  onSuccess,
}: {
  list: Player[];
  onSuccess: () => void;
}) => (
  <div className="divide-y rounded-lg border">
    {list.map((player) => (
      <EditPlayerDialog
        key={player.id}
        player={player}
        onSuccess={onSuccess}
        trigger={
          <div className="flex items-center justify-between px-4 py-2.5 cursor-pointer hover:bg-muted/40 transition">
            <div className="flex items-center gap-3">
              {player.photo_url ? (
                <img
                  src={player.photo_url}
                  alt={player.name}
                  className="h-8 w-8 rounded-full object-cover border shrink-0"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0">
                  {player.name.charAt(0)}
                </div>
              )}

              <div>
                <p className="text-sm font-medium">{player.name}</p>

                {!player.is_active && (
                  <p className="text-xs text-muted-foreground">Inactive</p>
                )}
              </div>
            </div>

            <Pencil className="h-4 w-4 text-muted-foreground" />
          </div>
        }
      />
    ))}
  </div>
);

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);

  const loadPlayers = async () => {
    try {
      setLoading(true);
      const data = await fetchPlayers();
      setPlayers(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const active = players.filter((p) => p.is_active);
  const inactive = players.filter((p) => !p.is_active);

  return (
    <div className="w-full max-w-lg mx-auto space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Members</h1>
          <p className="text-muted-foreground text-sm">
            {active.length} active
            {inactive.length > 0 && (
              <span className="text-red-400 ml-1">
                · {inactive.length} inactive
              </span>
            )}
          </p>
        </div>
        <AddPlayerDialog onSuccess={loadPlayers} />
      </div>

      {loading ? (
        <div className="flex justify-center py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : players.length === 0 ? (
        <div className="text-center text-muted-foreground py-10 text-sm">
          No players yet. Add one to get started!
        </div>
      ) : (
        <div className="space-y-4">
          {active.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Active ({active.length})
              </p>
              <PlayerList list={active} onSuccess={loadPlayers} />
            </div>
          )}

          {inactive.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide opacity-50">
                Inactive ({inactive.length})
              </p>
              <div className="opacity-40">
                <PlayerList list={inactive} onSuccess={loadPlayers} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
