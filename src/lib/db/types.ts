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

/** User Roles */
export const UserRole = z.enum(["owner", "editor", "viewer"]);
export type TUserRole = z.infer<typeof UserRole>;

/** World Members */
export const WorldMember = z.object({
  id: UUID,
  world_id: UUID,
  user_id: UUID,
  role: UserRole,
  invited_by: UUID.nullable().optional(),
  created_at: ISODate,
});
export type TWorldMember = z.infer<typeof WorldMember>;

export const WorldMemberInsert = z.object({
  world_id: UUID,
  user_id: UUID,
  role: UserRole.default("viewer"),
  invited_by: UUID.optional(),
});
export type TWorldMemberInsert = z.infer<typeof WorldMemberInsert>;

export const WorldMemberUpdate = z.object({
  id: UUID,
  role: UserRole.optional(),
});
export type TWorldMemberUpdate = z.infer<typeof WorldMemberUpdate>;

/** World Invitations */
export const InvitationStatus = z.enum(["pending", "accepted", "canceled", "expired"]);
export type TInvitationStatus = z.infer<typeof InvitationStatus>;

export const WorldInvitation = z.object({
  id: UUID,
  world_id: UUID,
  email: z.string().email(),
  role: UserRole,
  token: z.string(),
  status: InvitationStatus,
  invited_by: UUID,
  used_at: ISODate.nullable().optional(),
  expires_at: ISODate,
  created_at: ISODate,
});
export type TWorldInvitation = z.infer<typeof WorldInvitation>;

export const WorldInvitationInsert = z.object({
  world_id: UUID,
  email: z.string().email(),
  role: UserRole.default("viewer"),
  invited_by: UUID,
  expires_at: ISODate.optional(), // Will default to 7 days in the server
});
export type TWorldInvitationInsert = z.infer<typeof WorldInvitationInsert>;

export const WorldInvitationUpdate = z.object({
  id: UUID,
  status: InvitationStatus.optional(),
  used_at: ISODate.nullable().optional(),
});
export type TWorldInvitationUpdate = z.infer<typeof WorldInvitationUpdate>;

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

/** Folders */
export const Folder = z.object({
  id: UUID,
  world_id: UUID,
  parent_id: UUID.nullable().optional(),
  name: z.string().min(1),
  created_at: ISODate,
  updated_at: ISODate,
});
export type TFolder = z.infer<typeof Folder>;

export const FolderInsert = z.object({
  world_id: UUID,
  parent_id: UUID.nullable().optional(),
  name: z.string().min(1),
});
export type TFolderInsert = z.infer<typeof FolderInsert>;

export const FolderUpdate = z.object({
  id: UUID,
  name: z.string().min(1).optional(),
  parent_id: UUID.nullable().optional(),
});
export type TFolderUpdate = z.infer<typeof FolderUpdate>;

/** Relationships */
export const Relationship = z.object({
  id: UUID,
  world_id: UUID,
  from_entity_id: UUID,
  to_entity_id: UUID,
  kind: z.string().min(1),
  note: z.string().nullable().optional(),
  created_by: UUID,
  created_at: ISODate,
});
export type TRelationship = z.infer<typeof Relationship>;

export const RelationshipInsert = z.object({
  world_id: UUID,
  from_entity_id: UUID,
  to_entity_id: UUID,
  kind: z.string().min(1),
  note: z.string().optional(),
  created_by: UUID,
});
export type TRelationshipInsert = z.infer<typeof RelationshipInsert>;

/** Comments */
export const Comment = z.object({
  id: UUID,
  entity_id: UUID,
  content: z.string().min(1),
  author_id: UUID,
  parent_id: UUID.nullable().optional(),
  is_deleted: z.boolean().default(false),
  deleted_at: ISODate.nullable().optional(),
  created_at: ISODate,
  updated_at: ISODate,
});
export type TComment = z.infer<typeof Comment>;

export const CommentInsert = z.object({
  entity_id: UUID,
  content: z.string().min(1),
  author_id: UUID,
  parent_id: UUID.nullable().optional(),
});
export type TCommentInsert = z.infer<typeof CommentInsert>;

export const CommentUpdate = z.object({
  id: UUID,
  content: z.string().min(1),
});
export type TCommentUpdate = z.infer<typeof CommentUpdate>;

/** Activity */
export const Activity = z.object({
  id: UUID,
  world_id: UUID,
  entity_id: UUID.nullable().optional(),
  actor_id: UUID,
  action: z.string(),
  metadata: z.record(z.any()).default({}),
  created_at: ISODate,
});
export type TActivity = z.infer<typeof Activity>;

/** Pagination */
export const PageParams = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});
export type TPageParams = z.infer<typeof PageParams>;

/** Saved Views */
export const SavedView = z.object({
  id: UUID,
  world_id: UUID,
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  filters: z.record(z.any()),
  is_default: z.boolean(),
  is_shared: z.boolean(),
  share_token: z.string().nullable().optional(),
  created_by: UUID,
  created_at: ISODate,
  updated_at: ISODate,
});
export type TSavedView = z.infer<typeof SavedView>;

export const SavedViewInsert = z.object({
  world_id: UUID,
  name: z.string().min(1),
  description: z.string().optional(),
  filters: z.record(z.any()).default({}),
  is_default: z.boolean().optional(),
  is_shared: z.boolean().optional(),
});
export type TSavedViewInsert = z.infer<typeof SavedViewInsert>;

export const SavedViewUpdate = z.object({
  id: UUID,
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  filters: z.record(z.any()).optional(),
  is_default: z.boolean().optional(),
  is_shared: z.boolean().optional(),
});
export type TSavedViewUpdate = z.infer<typeof SavedViewUpdate>;