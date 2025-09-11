import { getUser } from "@/lib/auth";
import { getEntity } from "@/lib/db/entities";
import { updateEntityAction, softDeleteEntityAction, restoreEntityAction, assignTemplateAction, saveEntityDataAction } from "../actions";
import { EntityEditorClient } from "./EditorClient";
import { DynamicFieldsClient } from "./DynamicFieldsClient";
import { MoveEntityControl } from "@/components/folders/MoveEntityControl";
import { moveEntityToFolderAction } from "@/app/(app)/folders/actions";
import { EntityRelationships } from "@/components/relationships/EntityRelationships";
import { createRelationshipAction, deleteRelationshipAction } from "@/app/(app)/relationships/actions";
import { Comments } from "@/components/comments/Comments";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import Link from "next/link";

export default async function EntityDetailPage({ params }: { params: { id: string } }) {
  const user = await getUser(); 
  if (!user) return null;
  
  const entity = await getEntity({ userId: user.id }, params.id);

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{entity.title}</h1>
          <div className="text-sm text-neutral-500">
            {entity.entity_type} • Updated {new Date(entity.updated_at).toLocaleString()}
          </div>
          <div className="mt-2">
            <MoveEntityControl
              worldId={entity.world_id}
              currentFolderId={entity.folder_id ?? null}
              onMove={async (folderId) => { "use server"; await moveEntityToFolderAction({ entity_id: entity.id, folder_id: folderId }); }}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/entities" className="rounded border px-3 py-1">
            Back to Entities
          </Link>
          {!entity.deleted_at ? (
            <form action={async () => { "use server"; await softDeleteEntityAction(entity.id); }}>
              <button className="rounded border px-3 py-1 text-red-600">Delete</button>
            </form>
          ) : (
            <form action={async () => { "use server"; await restoreEntityAction(entity.id); }}>
              <button className="rounded border px-3 py-1">Restore</button>
            </form>
          )}
        </div>
      </div>

      {entity.deleted_at && (
        <div className="bg-red-50 border border-red-200 rounded p-3 text-red-700">
          This entity was deleted on {new Date(entity.deleted_at).toLocaleString()}. 
          Use the restore button to bring it back.
        </div>
      )}

      <EntityEditorClient
        entity={{
          id: entity.id,
          title: entity.title,
          entity_type: entity.entity_type || "character",
          summary: entity.summary || "",
          content: entity.content || "",
        }}
        onSave={async (patch) => {
          "use server";
          const updateData: Record<string, unknown> = { id: entity.id };
          if (patch.title !== undefined) updateData.title = patch.title;
          if (patch.entity_type !== undefined) updateData.entity_type = patch.entity_type;
          if (patch.summary !== undefined && patch.summary !== "") updateData.summary = patch.summary;
          if (patch.content !== undefined && patch.content !== "") updateData.content = patch.content;
          await updateEntityAction(updateData);
        }}
      />

      <DynamicFieldsClient
        worldId={entity.world_id}
        templateId={entity.template_id ?? null}
        data={entity.data ?? {}}
        onAssignTemplate={async (templateId) => {
          "use server";
          await assignTemplateAction({ id: entity.id, template_id: templateId });
        }}
        onSaveData={async (values) => {
          "use server";
          await saveEntityDataAction({ id: entity.id, data: values });
        }}
      />

      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Relationships</h2>
        <EntityRelationships
          entityId={entity.id}
          worldId={entity.world_id}
          onCreate={async (input) => {
            "use server";
            await createRelationshipAction({
              world_id: entity.world_id,
              from_entity_id: entity.id,
              to_entity_id: input.to_entity_id,
              kind: input.kind,
              ...(input.note && { note: input.note }),
            });
          }}
          onDelete={async (id) => {
            "use server";
            await deleteRelationshipAction({ id, entity_id: entity.id });
          }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Comments entityId={entity.id} currentUserId={user.id} />
        </div>
        <div className="space-y-4">
          <ActivityFeed entityId={entity.id} title="Entity Activity" />
        </div>
      </div>
    </section>
  );
}