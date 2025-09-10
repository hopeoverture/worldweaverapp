import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { listWorlds } from "@/lib/db/worlds";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const url = new URL(req.url);
  const page = Number(url.searchParams.get("page") ?? 1);
  const pageSize = Number(url.searchParams.get("pageSize") ?? 20);
  const q = url.searchParams.get("q") ?? undefined;
  const onlyMine = url.searchParams.get("onlyMine") === "true";

  const res = await listWorlds({ userId: user.id }, { page, pageSize, q, onlyMine });
  return NextResponse.json(res);
}