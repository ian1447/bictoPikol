import { createClient } from "@/lib/supabase/client";

export type Player = {
  id: string;
  name: string;
  photo_url: string | null;
  is_active: boolean;
  created_at: string;
};

export type InsertPlayer = {
  name: string;
  photo_url?: string | null;
  is_active: boolean;
};

export async function fetchPlayers(): Promise<Player[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("players")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return data as Player[];
}

export async function insertPlayer(player: InsertPlayer): Promise<Player> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("players")
    .insert([player])
    .select()
    .single();

  if (error) throw error;
  return data as Player;
}

export async function updatePlayer(
  id: string,
  updates: Partial<InsertPlayer>,
  oldName?: string,
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("players")
    .update({
      name: updates.name,
      photo_url: updates.photo_url,
      is_active: updates.is_active,
    })
    .eq("id", id);

  if (error) throw error;

  if (oldName && updates.name && oldName !== updates.name) {
    const { data: matches, error: fetchError } = await supabase
      .from("matches")
      .select("id, team1, team2");

    if (fetchError) throw fetchError;

    const updates_ = matches
      .filter(
        (m) =>
          m.team1.player1 === oldName ||
          m.team1.player2 === oldName ||
          m.team2.player3 === oldName ||
          m.team2.player4 === oldName,
      )
      .map((m) => ({
        id: m.id,
        team1: {
          player1: m.team1.player1 === oldName ? updates.name : m.team1.player1,
          player2: m.team1.player2 === oldName ? updates.name : m.team1.player2,
        },
        team2: {
          player3: m.team2.player3 === oldName ? updates.name : m.team2.player3,
          player4: m.team2.player4 === oldName ? updates.name : m.team2.player4,
        },
      }));

    if (updates_.length > 0) {
      const { error: upsertError } = await supabase
        .from("matches")
        .upsert(updates_);

      if (upsertError) throw upsertError;
    }
  }
}

export async function togglePlayerStatus(
  id: string,
  is_active: boolean,
): Promise<void> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("players")
    .update({ is_active: false })
    .eq("id", id)
    .select();

  if (error) throw error;
}
