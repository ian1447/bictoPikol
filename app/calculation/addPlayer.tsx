"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { insertPlayer } from "@/services/players";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded: () => void;
};

export default function AddPlayerDialog({
  open,
  onOpenChange,
  onAdded,
}: Props) {
  const [name, setName] = useState("");

  const handleAdd = async () => {
    try {
      await insertPlayer({
        name,
        is_active: true,
      });

      setName("");

      onAdded(); 
      onOpenChange(false);
    } catch (err) {
      console.error("Failed to add player:", err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Player</DialogTitle>

          <DialogDescription>Enter the player name.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Input
            placeholder="Player name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Button onClick={handleAdd} className="w-full">
            Save Player
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
