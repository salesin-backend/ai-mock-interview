import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

/**
 * GET /api/scenarios — List available scenarios with optional filters
 * Query params: ?category=refactoring&difficulty=medium
 */
export async function GET(req: Request) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const difficulty = searchParams.get("difficulty");

    let query = supabaseAdmin
        .from("scenario_bank")
        .select("id, title, description, category, difficulty, tags, time_limit_minutes, entry_file")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (category) {
        query = query.eq("category", category);
    }
    if (difficulty) {
        query = query.eq("difficulty", difficulty);
    }

    const { data, error } = await query;

    if (error) {
        console.error("Failed to fetch scenarios:", error);
        return NextResponse.json({ error: "Failed to fetch scenarios" }, { status: 500 });
    }

    return NextResponse.json(data || []);
}
