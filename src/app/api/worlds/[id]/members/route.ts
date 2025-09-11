import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { listWorldMembers, requireRole } from "@/lib/db/members";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

    const { id: worldId } = await params;
    const ctx = { userId: user.id };

    // Check if user has access to view members
    await requireRole(ctx, worldId, ["owner", "editor", "viewer"]);

    const members = await listWorldMembers(ctx, worldId);
    return NextResponse.json(members);
  } catch (error) {
    console.error("GET /api/worlds/[id]/members error:", error);
    
    if (error instanceof Error) {
      if (error.name === "ForbiddenError") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (error.name === "NotFoundError") {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
    }
    
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}