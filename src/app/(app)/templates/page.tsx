import { TemplateList } from "@/components/templates/TemplateList";
import { createTemplateAction, updateTemplateAction, deleteTemplateAction } from "./actions";

export default async function TemplatesPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Templates</h1>
      <p className="text-neutral-500">Define fields for your entity types.</p>
      <TemplateList
        createTemplate={async (v) => { "use server"; return await createTemplateAction(v); }}
        updateTemplate={async (v) => { "use server"; return await updateTemplateAction(v); }}
        deleteTemplate={async (id) => { "use server"; return await deleteTemplateAction(id); }}
      />
    </section>
  );
}