import { getUser } from "@/lib/auth";
import { getWorldById } from "@/lib/db/worlds";
import { getUserRole } from "@/lib/db/members";
// import { WorldSettingsClient } from "./WorldSettingsClient";
import Link from "next/link";
import { NotFoundError, ForbiddenError } from "@/lib/db/errors";

export default async function WorldSettingsPage({ params }: { params: { id: string } }) {
  const user = await getUser();
  if (!user) return null;

  try {
    const world = await getWorldById({ userId: user.id }, params.id);
    const userRole = await getUserRole({ userId: user.id }, params.id);

    if (!userRole) {
      throw new ForbiddenError("You don&apos;t have access to this world");
    }

    // Only owners and editors can access settings
    if (!["owner", "editor"].includes(userRole)) {
      throw new ForbiddenError("You don&apos;t have permission to access settings");
    }

    return (
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Settings</h1>
            <p className="text-gray-600">{world.title}</p>
          </div>
          <Link 
            className="underline underline-offset-4" 
            href={`/worlds/${params.id}`}
          >
            Back to World
          </Link>
        </div>

        <div>
          <h2>Settings page is temporarily disabled for debugging</h2>
          <p>World: {world.title}</p>
          <p>User Role: {userRole}</p>
        </div>
        {/* <WorldSettingsClient 
          world={world} 
          currentUserId={user.id}
          userRole={userRole}
        /> */}
      </section>
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return (
        <section className="space-y-3">
          <h1 className="text-2xl font-semibold">World Not Found</h1>
          <p className="text-gray-600">The world you&apos;re looking for doesn&apos;t exist.</p>
          <Link className="underline underline-offset-4" href="/worlds">
            Back to Worlds
          </Link>
        </section>
      );
    }

    if (error instanceof ForbiddenError) {
      return (
        <section className="space-y-3">
          <h1 className="text-2xl font-semibold">Access Denied</h1>
          <p className="text-gray-600">{error.message}</p>
          <Link className="underline underline-offset-4" href="/worlds">
            Back to Worlds
          </Link>
        </section>
      );
    }

    throw error;
  }
}