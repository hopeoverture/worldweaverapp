"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import TextareaAutosize from "react-textarea-autosize";

const Schema = z.object({
  world_id: z.string().uuid(),
  entity_type: z.string().min(1),
  title: z.string().min(1, "Title is required"),
  summary: z.string().optional(),
});
export type EntityCreateValues = z.infer<typeof Schema>;

export function EntityCreateForm({
  defaultWorldId,
  onSubmit,
}: {
  defaultWorldId: string;
  onSubmit: (values: EntityCreateValues) => Promise<void>;
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EntityCreateValues>({
    resolver: zodResolver(Schema),
    defaultValues: { world_id: defaultWorldId, entity_type: "character" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Type</label>
          <select className="mt-1 w-full rounded border px-3 py-2" {...register("entity_type")}>
            <option value="character">Character</option>
            <option value="location">Location</option>
            <option value="object">Object</option>
            <option value="concept">Concept</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input className="mt-1 w-full rounded border px-3 py-2" {...register("title")} />
          {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Summary</label>
        <TextareaAutosize minRows={2} className="mt-1 w-full rounded border px-3 py-2" {...register("summary")} />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        Create
      </button>
    </form>
  );
}