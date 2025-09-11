import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { listWorldInvitations, createWorldInvitation, requireRole } from "@/lib/db/members";
import { TUserRole } from "@/lib/db/types";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

    const { id: worldId } = await params;
    const ctx = { userId: user.id };

    // Check if user has access to view invitations
    await requireRole(ctx, worldId, ["owner", "editor"]);

    const invitations = await listWorldInvitations(ctx, worldId);
    return NextResponse.json(invitations);
  } catch (error) {
    console.error("GET /api/worlds/[id]/invitations error:", error);
    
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

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

    const { id: worldId } = await params;
    const ctx = { userId: user.id };

    // Check if user has access to create invitations
    await requireRole(ctx, worldId, ["owner", "editor"]);

    const body = await req.json();
    const { email, role } = body;

    if (!email || !role) {
      return NextResponse.json({ error: "Email and role are required" }, { status: 400 });
    }

    if (!["owner", "editor", "viewer"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const invitation = await createWorldInvitation(ctx, {
      world_id: worldId,
      email: email.toLowerCase().trim(),
      role: role as TUserRole,
      invited_by: user.id
    });

    return NextResponse.json(invitation);
  } catch (error) {
    console.error("POST /api/worlds/[id]/invitations error:", error);
    
    if (error instanceof Error) {
      if (error.name === "ForbiddenError") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (error.name === "ValidationError") {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }
    
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}