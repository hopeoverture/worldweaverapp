import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { listRelationshipsByEntity, listRelationshipsByWorld } from "@/lib/db/relationships";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const url = new URL(req.url);
  const entityId = url.searchParams.get("entityId");
  const worldId = url.searchParams.get("worldId");

  if (entityId) {
    const data = await listRelationshipsByEntity({ userId: user.id }, entityId);
    return NextResponse.json(data);
  }
  if (worldId) {
    const items = await listRelationshipsByWorld({ userId: user.id }, worldId);
    return NextResponse.json({ items });
  }
  return NextResponse.json({ error: "entityId or worldId required" }, { status: 400 });
}