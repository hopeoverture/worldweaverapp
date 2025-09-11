import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listActivityByEntity, listActivityByWorld } from "@/lib/db/activity";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const entityId = searchParams.get("entityId");
    const worldId = searchParams.get("worldId");

    if (!entityId && !worldId) {
      return new Response("Missing entityId or worldId parameter", { status: 400 });
    }

    let activity;
    if (entityId) {
      activity = await listActivityByEntity({ userId: user.id }, entityId);
    } else if (worldId) {
      activity = await listActivityByWorld({ userId: user.id }, worldId);
    }

    return Response.json(activity);
  } catch (error) {
    console.error("Activity API error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}