"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { uploadFiles } from "@/lib/uploadthing";

const WorldSchema = z.object({
  title: z.string().min(1, "Title is required"),
  summary: z.string().optional(),
  image_url: z.string().url().optional().or(z.literal("")),
  is_public: z.boolean().optional(),
});
export type WorldFormValues = z.infer<typeof WorldSchema>;

export function WorldForm(props: {
  defaultValues?: Partial<WorldFormValues>;
  onSubmit: (values: WorldFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const { defaultValues, onSubmit, submitLabel = "Save" } = props;
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<WorldFormValues>({
      resolver: zodResolver(WorldSchema),
      defaultValues: { is_public: false, ...defaultValues },
    });

  const currentImageUrl = watch("image_url");

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFiles("worldImage", { files: [file] });
      const url = res?.[0]?.url;
      if (url) setValue("image_url", url, { shouldDirty: true });
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(async (values) => { 
        const cleanValues = { ...values };
        if (cleanValues.image_url === "") {
          cleanValues.image_url = undefined;
        }
        await onSubmit(cleanValues); 
      })}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium">Title</label>
        <input className="mt-1 w-full rounded border px-3 py-2" {...register("title")} />
        {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium">Summary</label>
        <textarea className="mt-1 w-full rounded border px-3 py-2" rows={3} {...register("summary")} />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Image</label>
        <div className="flex items-center gap-3">
          <input type="file" accept="image/*" onChange={handleImageSelect} />
          <input
            className="flex-1 rounded border px-3 py-2"
            placeholder="https://… (filled automatically)"
            {...register("image_url")}
          />
        </div>
        <p className="text-xs text-neutral-500">
          {uploading ? "Uploading…" : "You can paste a URL or upload an image."}
        </p>
        {/* Preview */}
        {currentImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={currentImageUrl} alt="" className="h-24 rounded border" />
        )}
      </div>

      <label className="inline-flex items-center gap-2">
        <input type="checkbox" {...register("is_public")} />
        <span>Public world</span>
      </label>

      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting || uploading}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}