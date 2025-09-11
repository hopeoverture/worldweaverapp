import { getUser } from "@/lib/auth";
import { getWorldById } from "@/lib/db/worlds";
import Link from "next/link";

export default async function WorldDetailPage({ params }: { params: { id: string } }) {
  const user = await getUser();
  if (!user) return null;

  const world = await getWorldById({ userId: user.id }, params.id);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{world.title}</h1>
        <Link className="underline underline-offset-4" href="/worlds">
          Back to Worlds
        </Link>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {world.image_url ? <img src={world.image_url} alt="" className="h-40 rounded border object-cover" /> : null}
      {world.summary ? <p className="text-neutral-600">{world.summary}</p> : null}
      <div className="text-sm text-neutral-500">
        {world.is_public ? "Public" : "Private"} • Updated {new Date(world.updated_at).toLocaleString()}
      </div>
      <div className="flex gap-4 pt-4">
        <Link href={`/(app)/worlds/${params.id}/browse`} className="underline underline-offset-4">
          Browse
        </Link>
        <Link href={`/(app)/worlds/${params.id}/settings`} className="underline underline-offset-4">
          Settings
        </Link>
        {/* In a later step we'll add tabs (Entities, Folders, Members) */}
      </div>
    </section>
  );
}