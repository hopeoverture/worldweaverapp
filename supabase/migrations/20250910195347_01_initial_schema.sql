-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create custom types
CREATE TYPE user_role AS ENUM ('owner', 'editor', 'viewer');

-- ==========================================
-- PROFILES TABLE
-- ==========================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- RLS for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- ==========================================
-- WORLDS TABLE
-- ==========================================
CREATE TABLE worlds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  summary TEXT,
  description TEXT,
  image_url TEXT,
  is_public BOOLEAN DEFAULT FALSE NOT NULL,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for worlds
CREATE INDEX worlds_owner_id_idx ON worlds(owner_id);
CREATE INDEX worlds_is_public_idx ON worlds(is_public);
CREATE INDEX worlds_created_at_idx ON worlds(created_at DESC);

-- ==========================================
-- WORLD MEMBERS TABLE
-- ==========================================
CREATE TABLE world_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role DEFAULT 'viewer' NOT NULL,
  invited_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  UNIQUE(world_id, user_id)
);

-- Indexes for world_members
CREATE INDEX world_members_world_id_idx ON world_members(world_id);
CREATE INDEX world_members_user_id_idx ON world_members(user_id);

-- ==========================================
-- WORLD INVITATIONS TABLE
-- ==========================================
CREATE TABLE world_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role user_role DEFAULT 'viewer' NOT NULL,
  token TEXT UNIQUE NOT NULL,
  invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for world_invitations
CREATE INDEX world_invitations_world_id_idx ON world_invitations(world_id);
CREATE INDEX world_invitations_token_idx ON world_invitations(token);
CREATE INDEX world_invitations_email_idx ON world_invitations(email);
CREATE INDEX world_invitations_expires_at_idx ON world_invitations(expires_at);

-- ==========================================
-- TEMPLATES TABLE
-- ==========================================
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  schema JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_built_in BOOLEAN DEFAULT FALSE NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  UNIQUE(world_id, name)
);

-- Indexes for templates
CREATE INDEX templates_world_id_idx ON templates(world_id);
CREATE INDEX templates_created_by_idx ON templates(created_by);

-- ==========================================
-- FOLDERS TABLE
-- ==========================================
CREATE TABLE folders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES folders(id) ON DELETE CASCADE,
  color TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for folders
CREATE INDEX folders_world_id_idx ON folders(world_id);
CREATE INDEX folders_parent_id_idx ON folders(parent_id);
CREATE INDEX folders_created_by_idx ON folders(created_by);

-- ==========================================
-- ENTITIES TABLE
-- ==========================================
CREATE TABLE entities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  template_id UUID REFERENCES templates(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  summary TEXT,
  content TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  image_url TEXT,
  entity_type TEXT,
  is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
  deleted_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Full text search
  search_vector tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'C')
  ) STORED
);

-- Indexes for entities
CREATE INDEX entities_world_id_idx ON entities(world_id);
CREATE INDEX entities_folder_id_idx ON entities(folder_id);
CREATE INDEX entities_template_id_idx ON entities(template_id);
CREATE INDEX entities_created_by_idx ON entities(created_by);
CREATE INDEX entities_entity_type_idx ON entities(entity_type);
CREATE INDEX entities_is_deleted_idx ON entities(is_deleted);
CREATE INDEX entities_created_at_idx ON entities(created_at DESC);
CREATE INDEX entities_search_vector_idx ON entities USING GIN(search_vector);
CREATE INDEX entities_title_trgm_idx ON entities USING GIN(title gin_trgm_ops);

-- ==========================================
-- RELATIONSHIPS TABLE
-- ==========================================
CREATE TABLE relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  from_entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  to_entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  note TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Prevent self-references and duplicate relationships
  CHECK (from_entity_id != to_entity_id),
  UNIQUE(from_entity_id, to_entity_id, kind)
);

-- Indexes for relationships
CREATE INDEX relationships_world_id_idx ON relationships(world_id);
CREATE INDEX relationships_from_entity_id_idx ON relationships(from_entity_id);
CREATE INDEX relationships_to_entity_id_idx ON relationships(to_entity_id);
CREATE INDEX relationships_kind_idx ON relationships(kind);

-- ==========================================
-- COMMENTS TABLE
-- ==========================================
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for comments
CREATE INDEX comments_entity_id_idx ON comments(entity_id);
CREATE INDEX comments_author_id_idx ON comments(author_id);
CREATE INDEX comments_parent_id_idx ON comments(parent_id);
CREATE INDEX comments_created_at_idx ON comments(created_at DESC);

-- ==========================================
-- ACTIVITY TABLE
-- ==========================================
CREATE TABLE activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  entity_id UUID REFERENCES entities(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for activity
CREATE INDEX activity_world_id_idx ON activity(world_id);
CREATE INDEX activity_entity_id_idx ON activity(entity_id);
CREATE INDEX activity_actor_id_idx ON activity(actor_id);
CREATE INDEX activity_created_at_idx ON activity(created_at DESC);
CREATE INDEX activity_action_idx ON activity(action);

-- ==========================================
-- SAVED VIEWS TABLE
-- ==========================================
CREATE TABLE saved_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  world_id UUID NOT NULL REFERENCES worlds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_default BOOLEAN DEFAULT FALSE NOT NULL,
  is_shared BOOLEAN DEFAULT FALSE NOT NULL,
  share_token TEXT UNIQUE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for saved_views
CREATE INDEX saved_views_world_id_idx ON saved_views(world_id);
CREATE INDEX saved_views_created_by_idx ON saved_views(created_by);
CREATE INDEX saved_views_share_token_idx ON saved_views(share_token);

-- ==========================================
-- UPDATED_AT TRIGGERS
-- ==========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to all relevant tables
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_worlds_updated_at
  BEFORE UPDATE ON worlds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_templates_updated_at
  BEFORE UPDATE ON templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_folders_updated_at
  BEFORE UPDATE ON folders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_entities_updated_at
  BEFORE UPDATE ON entities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_saved_views_updated_at
  BEFORE UPDATE ON saved_views
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();