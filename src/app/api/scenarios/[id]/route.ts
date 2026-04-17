import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

/**
 * GET /api/scenarios/:id — Returns a single scenario with its full file tree
 * Used by the InterviewRoom to load the workspace files
 */
export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const { data, error } = await supabaseAdmin
        .from("scenario_bank")
        .select("*")
        .eq("id", id)
        .eq("is_active", true)
        .single();

    if (error || !data) {
        return NextResponse.json({ error: "Scenario not found" }, { status: 404 });
    }

    return NextResponse.json(data);
}
