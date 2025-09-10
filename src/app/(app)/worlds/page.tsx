import { WorldList } from "@/components/worlds/WorldList";
import { createWorldAction, updateWorldAction, deleteWorldAction } from "./actions";

export default async function WorldsPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Worlds</h1>
      <p className="text-neutral-500">Create, browse, and manage your worlds.</p>
      <WorldList
        createWorld={async (v) => { "use server"; return await createWorldAction(v); }}
        updateWorld={async (id, v) => { "use server"; return await updateWorldAction({ id, ...v }); }}
        deleteWorld={async (id) => { "use server"; await deleteWorldAction(id); }}
      />
    </section>
  );
}