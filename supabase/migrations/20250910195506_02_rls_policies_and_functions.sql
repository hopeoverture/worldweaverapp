-- ==========================================
-- HELPER FUNCTIONS FOR RLS
-- ==========================================

-- Function to check if user is a member of a world
CREATE OR REPLACE FUNCTION public.is_member(world_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM world_members 
    WHERE world_members.world_id = is_member.world_id 
    AND world_members.user_id = auth.uid()
  );
END;
$$;

-- Function to check if user has specific role(s) in a world
CREATE OR REPLACE FUNCTION public.has_role(world_id UUID, roles TEXT[])
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM world_members 
    WHERE world_members.world_id = has_role.world_id 
    AND world_members.user_id = auth.uid()
    AND world_members.role = ANY(roles)
  );
END;
$$;

-- Function to check if user is owner of a world
CREATE OR REPLACE FUNCTION public.is_owner(world_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM worlds 
    WHERE worlds.id = is_owner.world_id 
    AND worlds.owner_id = auth.uid()
  );
END;
$$;

-- Function to accept world invitations
CREATE OR REPLACE FUNCTION public.accept_world_invite(invitation_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  invitation_record RECORD;
  current_user_id UUID;
BEGIN
  -- Get current user
  current_user_id := auth.uid();
  
  IF current_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Authentication required');
  END IF;

  -- Find valid invitation
  SELECT * INTO invitation_record
  FROM world_invitations
  WHERE token = invitation_token
    AND used_at IS NULL
    AND expires_at > NOW();
    
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid or expired invitation');
  END IF;

  -- Check if user is already a member
  IF EXISTS (
    SELECT 1 FROM world_members 
    WHERE world_id = invitation_record.world_id 
    AND user_id = current_user_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Already a member of this world');
  END IF;

  -- Add user to world_members
  INSERT INTO world_members (world_id, user_id, role, invited_by)
  VALUES (
    invitation_record.world_id, 
    current_user_id, 
    invitation_record.role, 
    invitation_record.invited_by
  );

  -- Mark invitation as used
  UPDATE world_invitations
  SET used_at = NOW()
  WHERE id = invitation_record.id;

  RETURN jsonb_build_object(
    'success', true, 
    'world_id', invitation_record.world_id,
    'role', invitation_record.role
  );
END;
$$;

-- ==========================================
-- RLS POLICIES FOR WORLDS
-- ==========================================
ALTER TABLE worlds ENABLE ROW LEVEL SECURITY;

-- Public worlds can be read by anyone
-- Private worlds can only be read by members
CREATE POLICY "Worlds are viewable by members or if public"
  ON worlds FOR SELECT
  USING (is_public = true OR is_member(id));

-- Only owners can create worlds (they become members automatically via trigger)
CREATE POLICY "Users can create worlds"
  ON worlds FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

-- Only owners can update worlds
CREATE POLICY "Owners can update worlds"
  ON worlds FOR UPDATE
  USING (is_owner(id));

-- Only owners can delete worlds
CREATE POLICY "Owners can delete worlds"
  ON worlds FOR DELETE
  USING (is_owner(id));

-- ==========================================
-- RLS POLICIES FOR WORLD MEMBERS
-- ==========================================
ALTER TABLE world_members ENABLE ROW LEVEL SECURITY;

-- Members can view other members of their worlds
CREATE POLICY "Members can view world members"
  ON world_members FOR SELECT
  USING (is_member(world_id));

-- Only owners can add new members
CREATE POLICY "Owners can add members"
  ON world_members FOR INSERT
  WITH CHECK (is_owner(world_id));

-- Only owners can update member roles
CREATE POLICY "Owners can update member roles"
  ON world_members FOR UPDATE
  USING (is_owner(world_id));

-- Owners can remove members, members can remove themselves
CREATE POLICY "Owners can remove members, members can leave"
  ON world_members FOR DELETE
  USING (is_owner(world_id) OR user_id = auth.uid());

-- ==========================================
-- RLS POLICIES FOR WORLD INVITATIONS
-- ==========================================
ALTER TABLE world_invitations ENABLE ROW LEVEL SECURITY;

-- Members can view invitations for their worlds
CREATE POLICY "Members can view world invitations"
  ON world_invitations FOR SELECT
  USING (is_member(world_id));

-- Only owners and editors can create invitations
CREATE POLICY "Owners and editors can create invitations"
  ON world_invitations FOR INSERT
  WITH CHECK (has_role(world_id, ARRAY['owner', 'editor']));

-- Only owners can delete invitations
CREATE POLICY "Owners can delete invitations"
  ON world_invitations FOR DELETE
  USING (is_owner(world_id));

-- ==========================================
-- RLS POLICIES FOR TEMPLATES
-- ==========================================
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

-- Members can view templates in their worlds
CREATE POLICY "Members can view templates"
  ON templates FOR SELECT
  USING (is_member(world_id));

-- Owners and editors can create templates
CREATE POLICY "Owners and editors can create templates"
  ON templates FOR INSERT
  WITH CHECK (has_role(world_id, ARRAY['owner', 'editor']));

-- Owners and editors can update templates
CREATE POLICY "Owners and editors can update templates"
  ON templates FOR UPDATE
  USING (has_role(world_id, ARRAY['owner', 'editor']));

-- Only owners can delete templates
CREATE POLICY "Owners can delete templates"
  ON templates FOR DELETE
  USING (is_owner(world_id));

-- ==========================================
-- RLS POLICIES FOR FOLDERS
-- ==========================================
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;

-- Members can view folders in their worlds
CREATE POLICY "Members can view folders"
  ON folders FOR SELECT
  USING (is_member(world_id));

-- Owners and editors can create folders
CREATE POLICY "Owners and editors can create folders"
  ON folders FOR INSERT
  WITH CHECK (has_role(world_id, ARRAY['owner', 'editor']));

-- Owners and editors can update folders
CREATE POLICY "Owners and editors can update folders"
  ON folders FOR UPDATE
  USING (has_role(world_id, ARRAY['owner', 'editor']));

-- Only owners can delete folders
CREATE POLICY "Owners can delete folders"
  ON folders FOR DELETE
  USING (is_owner(world_id));

-- ==========================================
-- RLS POLICIES FOR ENTITIES
-- ==========================================
ALTER TABLE entities ENABLE ROW LEVEL SECURITY;

-- Members can view non-deleted entities, public worlds allow anyone to view
CREATE POLICY "Members can view entities"
  ON entities FOR SELECT
  USING (
    is_deleted = false AND (
      is_member(world_id) OR 
      EXISTS (SELECT 1 FROM worlds WHERE worlds.id = entities.world_id AND worlds.is_public = true)
    )
  );

-- Owners and editors can create entities
CREATE POLICY "Owners and editors can create entities"
  ON entities FOR INSERT
  WITH CHECK (has_role(world_id, ARRAY['owner', 'editor']));

-- Owners and editors can update entities
CREATE POLICY "Owners and editors can update entities"
  ON entities FOR UPDATE
  USING (has_role(world_id, ARRAY['owner', 'editor']));

-- Only owners can permanently delete entities (soft delete is handled in application)
CREATE POLICY "Owners can delete entities"
  ON entities FOR DELETE
  USING (is_owner(world_id));

-- ==========================================
-- RLS POLICIES FOR RELATIONSHIPS
-- ==========================================
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;

-- Members can view relationships in their worlds
CREATE POLICY "Members can view relationships"
  ON relationships FOR SELECT
  USING (is_member(world_id));

-- Owners and editors can create relationships
CREATE POLICY "Owners and editors can create relationships"
  ON relationships FOR INSERT
  WITH CHECK (has_role(world_id, ARRAY['owner', 'editor']));

-- Owners and editors can update relationships
CREATE POLICY "Owners and editors can update relationships"
  ON relationships FOR UPDATE
  USING (has_role(world_id, ARRAY['owner', 'editor']));

-- Owners and editors can delete relationships
CREATE POLICY "Owners and editors can delete relationships"
  ON relationships FOR DELETE
  USING (has_role(world_id, ARRAY['owner', 'editor']));

-- ==========================================
-- RLS POLICIES FOR COMMENTS
-- ==========================================
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Members can view comments on entities they can access
CREATE POLICY "Members can view comments"
  ON comments FOR SELECT
  USING (
    is_deleted = false AND EXISTS (
      SELECT 1 FROM entities 
      WHERE entities.id = comments.entity_id 
      AND (
        is_member(entities.world_id) OR 
        EXISTS (SELECT 1 FROM worlds WHERE worlds.id = entities.world_id AND worlds.is_public = true)
      )
    )
  );

-- Members can create comments on entities they can access
CREATE POLICY "Members can create comments"
  ON comments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM entities 
      WHERE entities.id = comments.entity_id 
      AND is_member(entities.world_id)
    )
  );

-- Authors can update their own comments
CREATE POLICY "Authors can update own comments"
  ON comments FOR UPDATE
  USING (author_id = auth.uid());

-- Authors can delete their own comments, owners can delete any comments
CREATE POLICY "Authors and owners can delete comments"
  ON comments FOR DELETE
  USING (
    author_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM entities 
      WHERE entities.id = comments.entity_id 
      AND is_owner(entities.world_id)
    )
  );

-- ==========================================
-- RLS POLICIES FOR ACTIVITY
-- ==========================================
ALTER TABLE activity ENABLE ROW LEVEL SECURITY;

-- Members can view activity in their worlds
CREATE POLICY "Members can view activity"
  ON activity FOR SELECT
  USING (is_member(world_id));

-- Activity entries are created by triggers and functions only
-- No direct INSERT/UPDATE/DELETE allowed from application

-- ==========================================
-- RLS POLICIES FOR SAVED VIEWS
-- ==========================================
ALTER TABLE saved_views ENABLE ROW LEVEL SECURITY;

-- Members can view saved views, shared views can be viewed by token
CREATE POLICY "Members can view saved views"
  ON saved_views FOR SELECT
  USING (is_member(world_id));

-- Members can create saved views in their worlds
CREATE POLICY "Members can create saved views"
  ON saved_views FOR INSERT
  WITH CHECK (is_member(world_id) AND created_by = auth.uid());

-- Users can update their own saved views
CREATE POLICY "Users can update own saved views"
  ON saved_views FOR UPDATE
  USING (created_by = auth.uid());

-- Users can delete their own saved views
CREATE POLICY "Users can delete own saved views"
  ON saved_views FOR DELETE
  USING (created_by = auth.uid());

-- ==========================================
-- AUTOMATIC WORLD MEMBERSHIP FOR OWNERS
-- ==========================================
CREATE OR REPLACE FUNCTION public.add_owner_as_member()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Add the world owner as a member with 'owner' role
  INSERT INTO world_members (world_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER add_owner_as_member_trigger
  AFTER INSERT ON worlds
  FOR EACH ROW EXECUTE FUNCTION add_owner_as_member();

-- ==========================================
-- ACTIVITY LOGGING TRIGGERS
-- ==========================================
CREATE OR REPLACE FUNCTION public.log_entity_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  action_name TEXT;
  actor_id UUID;
BEGIN
  actor_id := auth.uid();
  
  IF TG_OP = 'INSERT' THEN
    action_name := 'entity.create';
    INSERT INTO activity (world_id, entity_id, actor_id, action, metadata)
    VALUES (NEW.world_id, NEW.id, actor_id, action_name, 
            jsonb_build_object('title', NEW.title, 'entity_type', NEW.entity_type));
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Log restore/delete actions
    IF OLD.is_deleted = false AND NEW.is_deleted = true THEN
      action_name := 'entity.delete';
    ELSIF OLD.is_deleted = true AND NEW.is_deleted = false THEN
      action_name := 'entity.restore';
    ELSE
      action_name := 'entity.update';
    END IF;
    
    INSERT INTO activity (world_id, entity_id, actor_id, action, metadata)
    VALUES (NEW.world_id, NEW.id, actor_id, action_name, 
            jsonb_build_object('title', NEW.title));
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    action_name := 'entity.delete_permanent';
    INSERT INTO activity (world_id, entity_id, actor_id, action, metadata)
    VALUES (OLD.world_id, OLD.id, actor_id, action_name, 
            jsonb_build_object('title', OLD.title));
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

CREATE TRIGGER entity_activity_trigger
  AFTER INSERT OR UPDATE OR DELETE ON entities
  FOR EACH ROW EXECUTE FUNCTION log_entity_activity();

-- ==========================================
-- PROFILE CREATION TRIGGER
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();