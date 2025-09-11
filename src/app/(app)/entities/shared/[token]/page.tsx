import { getUser } from "@/lib/auth";
import { getSavedViewByShareToken } from "@/lib/db/saved-views";
import { redirect } from "next/navigation";

interface SharedViewPageProps {
  params: { token: string };
}

export default async function SharedViewPage({ params }: SharedViewPageProps) {
  const user = await getUser();
  if (!user) {
    redirect("/auth/sign-in");
  }

  try {
    const savedView = await getSavedViewByShareToken({ userId: user.id }, params.token);
    
    if (!savedView) {
      // If shared view not found, redirect to entities page
      redirect("/entities");
    }

    // Build URL parameters from saved view filters and world_id
    const urlParams = new URLSearchParams();
    
    // Apply saved filters
    const filters = savedView.filters as Record<string, string>;
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        urlParams.set(key, String(value));
      }
    });
    
    // Ensure world_id is set
    if (savedView.world_id) {
      urlParams.set("worldId", savedView.world_id);
    }

    // Redirect to entities page with filters applied
    redirect(`/entities?${urlParams.toString()}`);
  } catch (error) {
    console.error("Error loading shared view:", error);
    // If there's an error, redirect to entities page
    redirect("/entities");
  }
}