import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

    const body = await req.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 });
    }

    const supabase = await createClient();

    // Call the accept_world_invite database function
    const { data, error } = await supabase.rpc('accept_world_invite', {
      invitation_token: token
    });

    if (error) {
      console.error("Error accepting invitation:", error);
      return NextResponse.json({ error: "Failed to accept invitation" }, { status: 500 });
    }

    // The function returns a JSONB with success/error info
    if (!data.success) {
      return NextResponse.json({ error: data.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      world_id: data.world_id,
      role: data.role
    });
  } catch (error) {
    console.error("POST /api/invitations/accept error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}