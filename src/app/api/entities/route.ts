import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { listEntities } from "@/lib/db/entities";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const url = new URL(req.url);
  const page = Number(url.searchParams.get("page") ?? 1);
  const pageSize = Number(url.searchParams.get("pageSize") ?? 20);
  const worldId = url.searchParams.get("worldId") ?? undefined;
  const type = url.searchParams.get("type") ?? undefined;
  const q = url.searchParams.get("q") ?? undefined;
  const includeDeleted = url.searchParams.get("includeDeleted") === "true";

  if (!worldId) return NextResponse.json({ error: "worldId required" }, { status: 400 });

  const res = await listEntities(
    { userId: user.id },
    { worldId, page, pageSize, type, q, includeDeleted, sort: "updated_at" }
  );
  return NextResponse.json(res);
}