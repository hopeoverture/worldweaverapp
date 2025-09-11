import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { listFoldersByWorld } from "@/lib/db/folders";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const url = new URL(req.url);
  const worldId = url.searchParams.get("worldId");
  if (!worldId) return NextResponse.json({ error: "worldId required" }, { status: 400 });

  const items = await listFoldersByWorld({ userId: user.id }, worldId);
  return NextResponse.json({ items });
}