import { z } from "zod";

/** Shared */
export const UUID = z.string().uuid();
export const ISODate = z.string().datetime().or(z.string()); // accept timestamptz strings

/** Profiles */
export const Profile = z.object({
  id: UUID,
  email: z.string().email(),
  display_name: z.string().nullable().optional(),
  avatar_url: z.string().url().nullable().optional(),
  created_at: ISODate,
  updated_at: ISODate,
});
export type TProfile = z.infer<typeof Profile>;

/** Worlds */
export const World = z.object({
  id: UUID,
  owner_id: UUID,
  title: z.string().min(1), // Changed from 'name' to match DB schema
  summary: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  image_url: z.string().url().nullable().optional(),
  is_public: z.boolean(),
  created_at: ISODate,
  updated_at: ISODate,
});
export type TWorld = z.infer<typeof World>;

export const WorldInsert = z.object({
  title: z.string().min(1), // Changed from 'name' to match DB schema
  summary: z.string().optional(),
  description: z.string().optional(),
  image_url: z.string().url().optional(),
  is_public: z.boolean().default(false),
});
export type TWorldInsert = z.infer<typeof WorldInsert>;

export const WorldUpdate = WorldInsert.partial().extend({
  id: UUID,
});
export type TWorldUpdate = z.infer<typeof WorldUpdate>;

/** Templates */
export const TemplateField = z.object({
  name: z.string().min(1),
  type: z.enum([
    "text",
    "textarea", 
    "number",
    "date",
    "select",
    "multiselect",
    "reference",
    "image",
  ]),
  required: z.boolean().default(false),
  label: z.string().min(1),
  options: z.array(z.string()).optional(),
  entityType: z.string().optional(), // for reference type
});

export const Template = z.object({
  id: UUID,
  world_id: UUID,
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  schema: z.array(TemplateField),
  is_built_in: z.boolean().default(false),
  created_by: UUID,
  created_at: ISODate,
  updated_at: ISODate,
});
export type TTemplate = z.infer<typeof Template>;

export const TemplateInsert = z.object({
  world_id: UUID,
  name: z.string().min(1),
  description: z.string().optional(),
  schema: z.array(TemplateField).default([]),
  is_built_in: z.boolean().default(false),
  created_by: UUID,
});
export type TTemplateInsert = z.infer<typeof TemplateInsert>;

export const TemplateUpdate = TemplateInsert.partial().extend({ id: UUID });
export type TTemplateUpdate = z.infer<typeof TemplateUpdate>;

/** Entities */
export const Entity = z.object({
  id: UUID,
  world_id: UUID,
  folder_id: UUID.nullable().optional(),
  template_id: UUID.nullable().optional(),
  title: z.string().min(1),
  summary: z.string().nullable().optional(),
  content: z.string().nullable().optional(),
  data: z.record(z.any()).default({}),
  image_url: z.string().url().nullable().optional(),
  entity_type: z.string().nullable().optional(),
  is_deleted: z.boolean().default(false),
  deleted_at: ISODate.nullable().optional(),
  created_by: UUID,
  created_at: ISODate,
  updated_at: ISODate,
});
export type TEntity = z.infer<typeof Entity>;

export const EntityInsert = z.object({
  world_id: UUID,
  folder_id: UUID.optional(),
  template_id: UUID.optional(),
  title: z.string().min(1),
  summary: z.string().optional(),
  content: z.string().optional(),
  data: z.record(z.any()).default({}),
  image_url: z.string().url().optional(),
  entity_type: z.string().optional(),
  created_by: UUID,
});
export type TEntityInsert = z.infer<typeof EntityInsert>;

export const EntityUpdate = EntityInsert.partial().extend({ id: UUID });
export type TEntityUpdate = z.infer<typeof EntityUpdate>;

/** Pagination */
export const PageParams = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});
export type TPageParams = z.infer<typeof PageParams>;