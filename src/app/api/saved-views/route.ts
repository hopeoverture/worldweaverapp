import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { 
  listSavedViews, 
  createSavedView, 
  updateSavedView, 
  deleteSavedView, 
  getSavedViewByShareToken 
} from "@/lib/db/saved-views";

export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  
  if (token) {
    // Get shared view by token
    try {
      const view = await getSavedViewByShareToken({ userId: user.id }, token);
      return NextResponse.json({ item: view });
    } catch (error) {
      console.error("Get shared view error:", error);
      return NextResponse.json({ error: "Failed to get shared view" }, { status: 500 });
    }
  }

  // List views for user, optionally filtered by world
  const worldId = url.searchParams.get("worldId");
  try {
    const views = await listSavedViews({ userId: user.id }, worldId);
    return NextResponse.json({ items: views });
  } catch (error) {
    console.error("List saved views error:", error);
    return NextResponse.json({ error: "Failed to list saved views" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  
  try {
    const body = await req.json();
    const view = await createSavedView({ userId: user.id }, body);
    return NextResponse.json({ item: view });
  } catch (error) {
    console.error("Create saved view error:", error);
    return NextResponse.json({ error: "Failed to create saved view" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  
  try {
    const body = await req.json();
    const view = await updateSavedView({ userId: user.id }, body);
    return NextResponse.json({ item: view });
  } catch (error) {
    console.error("Update saved view error:", error);
    return NextResponse.json({ error: "Failed to update saved view" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  
  try {
    await deleteSavedView({ userId: user.id }, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete saved view error:", error);
    return NextResponse.json({ error: "Failed to delete saved view" }, { status: 500 });
  }
}