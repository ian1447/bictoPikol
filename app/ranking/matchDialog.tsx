"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { insertMatch } from "@/services/matches";
import { fetchPlayers, type Player } from "@/services/players";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function MatchDialog({ onSuccess }: { onSuccess?: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    player1: "",
    player2: "",
    player3: "",
    player4: "",
    score1: "",
    score2: "",
  });
  const [errors, setErrors] = useState({
    player1: false,
    player2: false,
    player3: false,
    player4: false,
    score1: false,
    score2: false,
  });

  const [players, setPlayers] = useState<Player[]>([]);

  useEffect(() => {
    fetchPlayers()
      .then(setPlayers)
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    const newErrors = {
      player1: form.player1.trim() === "",
      player2: form.player2.trim() === "",
      player3: form.player3.trim() === "",
      player4: form.player4.trim() === "",
      score1: form.score1.trim() === "",
      score2: form.score2.trim() === "",
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    const insertPromise = insertMatch({
      team1: {
        player1: form.player1.replace(/\s+/g, "").toUpperCase(),
        player2: form.player2.replace(/\s+/g, "").toUpperCase(),
      },
      team1score: Number(form.score1),
      team2: {
        player3: form.player3.replace(/\s+/g, "").toUpperCase(),
        player4: form.player4.replace(/\s+/g, "").toUpperCase(),
      },
      team2score: Number(form.score2),
    });

    toast.promise(insertPromise, {
      loading: "Saving match details...",
      success: "Match saved successfully!",
      error: "Failed to save match",
    });

    try {
      await insertPromise;

      setOpen(false);
      setForm({
        player1: "",
        player2: "",
        player3: "",
        player4: "",
        score1: "",
        score2: "",
      });
      onSuccess?.();
    } catch {
      // error already handled by toast.promise
    } finally {
      setLoading(false);
    }
  };

  const PlayerSelect = ({
    value,
    onChange,
    error,
    exclude,
  }: {
    value: string;
    onChange: (val: string) => void;
    error: boolean;
    exclude?: string[];
  }) => (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={error ? "border-red-500 ring-red-500" : ""}>
        <SelectValue placeholder="Select player" />
      </SelectTrigger>
      <SelectContent>
        {players
          .filter((p) => !exclude?.includes(p.name))
          .map((p) => (
            <SelectItem key={p.id} value={p.name}>
              <div className="flex items-center gap-2">
                {p.photo_url ? (
                  <img
                    src={p.photo_url}
                    alt={p.name}
                    className="h-5 w-5 rounded-full object-cover border shrink-0"
                  />
                ) : (
                  <div className="h-5 w-5 rounded-full bg-muted border flex items-center justify-center text-[10px] font-bold shrink-0">
                    {p.name.charAt(0)}
                  </div>
                )}
                {p.name}
              </div>
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (value) {
          setForm({
            player1: "",
            player2: "",
            player3: "",
            player4: "",
            score1: "",
            score2: "",
          });

          setErrors({
            player1: false,
            player2: false,
            player3: false,
            player4: false,
            score1: false,
            score2: false,
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">Enter Match Details</Button>
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-sm"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Enter Match Details</DialogTitle>
          <DialogDescription>
            Enter the details for the match here.
          </DialogDescription>
        </DialogHeader>

        {/* TEAM 1 */}
        <FieldGroup>
          <div className="mb-2 font-semibold text-lg">Team 1</div>

          <div className="flex gap-4">
            <Field className="w-1/2">
              <Label>
                Player 1 <span className="text-destructive">*</span>
              </Label>
              <PlayerSelect
                value={form.player1}
                onChange={(val) => setForm({ ...form, player1: val })}
                error={errors.player1}
                exclude={[form.player2, form.player3, form.player4]}
              />
              {errors.player1 && (
                <p className="text-red-500 text-xs mt-1">
                  Player 1 is required
                </p>
              )}
            </Field>
            <Field className="w-1/2">
              <Label>
                Player 2 <span className="text-destructive">*</span>
              </Label>
              <PlayerSelect
                value={form.player2}
                onChange={(val) => setForm({ ...form, player2: val })}
                error={errors.player2}
                exclude={[form.player1, form.player3, form.player4]}
              />
              {errors.player2 && (
                <p className="text-red-500 text-xs mt-1">
                  Player 2 is required
                </p>
              )}
            </Field>
          </div>

          <Field className="w-[75%]">
            <Label>
              Score <span className="text-destructive">*</span>
            </Label>
            <Input
              type="number"
              required
              value={form.score1}
              onChange={(e) => setForm({ ...form, score1: e.target.value })}
              className={errors.score1 ? "border-red-500 ring-red-500" : ""}
            />
            {errors.score1 && (
              <p className="text-red-500 text-xs mt-1">Score 1 is required</p>
            )}
          </Field>
        </FieldGroup>

        {/* TEAM 2 */}
        <FieldGroup>
          <div className="mb-2 font-semibold text-lg">Team 2</div>

          <div className="flex gap-4">
            <Field className="w-1/2">
              <Label>
                Player 3 <span className="text-destructive">*</span>
              </Label>
              <PlayerSelect
                value={form.player3}
                onChange={(val) => setForm({ ...form, player3: val })}
                error={errors.player3}
                exclude={[form.player1, form.player2, form.player4]}
              />
              {errors.player3 && (
                <p className="text-red-500 text-xs mt-1">
                  Player 3 is required
                </p>
              )}
            </Field>

            <Field className="w-1/2">
              <Label>
                Player 4 <span className="text-destructive">*</span>
              </Label>
              <PlayerSelect
                value={form.player4}
                onChange={(val) => setForm({ ...form, player4: val })}
                error={errors.player4}
                exclude={[form.player1, form.player2, form.player3]}
              />
              {errors.player4 && (
                <p className="text-red-500 text-xs mt-1">
                  Player 4 is required
                </p>
              )}
            </Field>
          </div>

          <Field className="w-[75%]">
            <Label>
              Score <span className="text-destructive">*</span>
            </Label>
            <Input
              type="number"
              required
              value={form.score2}
              onChange={(e) => setForm({ ...form, score2: e.target.value })}
              className={errors.score2 ? "border-red-500 ring-red-500" : ""}
            />
            {errors.score2 && (
              <p className="text-red-500 text-xs mt-1">Score 2 is required</p>
            )}
          </Field>
        </FieldGroup>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={loading}>
              Cancel
            </Button>
          </DialogClose>

          <Button onClick={handleSave} disabled={loading}>
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
