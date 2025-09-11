import { z } from "zod";
import type { TTemplate as _TTemplate } from "@/lib/db/types";

export const FieldType = z.enum([
  "shortText",
  "longText",
  "number",
  "date",
  "singleSelect",
  "multiSelect",
  "reference",
  "image",
]);

export type FieldType = z.infer<typeof FieldType>;

export const Field = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  type: FieldType,
  required: z.boolean().optional(),
  options: z.array(z.string()).optional(), // for selects
  entityType: z.string().optional(),       // for reference
});

export type Field = z.infer<typeof Field>;

/** Build a Zod schema from a template's fields that validates entities.data */
export function templateToZod(fields: Field[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) {
    let base: z.ZodTypeAny;
    switch (f.type) {
      case "shortText":
      case "longText":
      case "image":
        base = z.string();
        break;
      case "number":
        base = z.coerce.number();
        break;
      case "date":
        // Accept ISO date string; coerce Date allowed later
        base = z.string(); // keep simple; you can add .datetime() with ISO enforcement
        break;
      case "singleSelect":
        base = (f.options?.length ? z.enum([...(f.options as [string, ...string[]])]) : z.string());
        break;
      case "multiSelect":
        base = z.array(z.string());
        break;
      case "reference":
        // store referenced entity id (uuid) or array later
        base = z.string().uuid();
        break;
      default:
        base = z.any();
    }
    shape[f.id] = f.required ? base : base.optional();
  }
  return z.object(shape);
}

/** Safe parse data object against fields */
export function validateData(fields: Field[], data: unknown) {
  const schema = templateToZod(fields);
  return schema.safeParse(data ?? {});
}