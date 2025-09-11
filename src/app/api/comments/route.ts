import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listCommentsByEntity } from "@/lib/db/comments";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const entityId = searchParams.get("entityId");

    if (!entityId) {
      return new Response("Missing entityId parameter", { status: 400 });
    }

    const comments = await listCommentsByEntity({ userId: user.id }, entityId);
    return Response.json(comments);
  } catch (error) {
    console.error("Comments API error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}