import { getUser } from "@/lib/auth";
import { getWorldById } from "@/lib/db/worlds";
import { listEntities } from "@/lib/db/entities";
import { getFolderPath } from "@/lib/db/folders";
import { FolderTree } from "@/components/folders/FolderTree";
import { Breadcrumbs } from "@/components/folders/Breadcrumbs";
import { createFolderAction, renameFolderAction, moveFolderAction, deleteFolderAction } from "@/app/(app)/folders/actions";

export default async function Browse({
  worldId,
  folderId,
}: {
  worldId: string;
  folderId?: string | null;
}) {
  const user = await getUser(); if (!user) return null;
  const world = await getWorldById({ userId: user.id }, worldId);

  const path = folderId ? await getFolderPath({ userId: user.id }, folderId) : [];

  const entities = await listEntities(
    { userId: user.id },
    { worldId, page: 1, pageSize: 50, folderId: folderId ?? undefined, sort: "updated_at" }
  );

  return (
    <section className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* LEFT: Folder tree */}
      <aside className="space-y-4">
        <h2 className="text-sm font-semibold">Folders</h2>
        <FolderTree
          worldId={worldId}
          currentFolderId={folderId ?? null}
          actions={{
            createFolder: async (p) => { "use server"; return await createFolderAction(p); },
            renameFolder: async (p) => { "use server"; return await renameFolderAction(p); },
            moveFolder: async (p) => { "use server"; return await moveFolderAction(p); },
            deleteFolder: async (p) => { "use server"; return await deleteFolderAction(p); },
          }}
        />
      </aside>

      {/* RIGHT: Breadcrumbs + entities in this folder */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">{world.title}</h1>
            <Breadcrumbs worldId={worldId} path={path.map(f => ({ id: f.id, name: f.name }))} />
          </div>
          <a href="/(app)/entities" className="underline underline-offset-4">Global entities</a>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entities.items.map((e) => (
            <li key={e.id} className="rounded border p-3">
              <a href={`/(app)/entities/${e.id}`} className="font-medium hover:underline">{e.title}</a>
              <div className="text-xs text-neutral-500">{e.entity_type}</div>
              {e.summary && <p className="text-sm text-neutral-600 line-clamp-2">{e.summary}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}