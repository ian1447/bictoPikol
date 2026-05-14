import { createClient } from "@/lib/supabase/client";

// ─── Types ───────────────────────────────────────────────────────────────────

export type Match = {
  id: string;
  team1: { player1: string; player2: string };
  team2: { player3: string; player4: string };
  team1score: number | null;
  team2score: number | null;
  created_at: string;
};

export type InsertMatch = {
  team1: { player1: string; player2: string };
  team1score: number;
  team2: { player3: string; player4: string };
  team2score: number;
};

export type UpdateMatch = Partial<InsertMatch>;

// ─── Fetch ───────────────────────────────────────────────────────────────────

export async function fetchMatches(date?: Date): Promise<Match[]> {
  const supabase = createClient();

  let query = supabase
    .from("matches")
    .select("*")
    .order("created_at", { ascending: false });

  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    query = query
      .gte("created_at", start.toISOString())
      .lte("created_at", end.toISOString());
  } else {
    const start = new Date(2026, 4, 3, 0, 0, 0, 0);
    query = query.gte("created_at", start.toISOString());
  }

  const { data, error } = await query;
  if (error) throw error;

  return data as Match[];
}

// ─── Insert ──────────────────────────────────────────────────────────────────

export async function insertMatch(match: InsertMatch): Promise<Match> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("matches")
    .insert([match])
    .select()
    .single();

  if (error) throw error;

  return data as Match;
}
