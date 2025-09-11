-- ==========================================
-- PERMISSIONS UI ENHANCEMENTS
-- ==========================================

-- Add status column to world_invitations (computed from existing used_at)
ALTER TABLE world_invitations 
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending' 
CHECK (status IN ('pending', 'accepted', 'canceled', 'expired'));

-- Update existing records to set status based on used_at
UPDATE world_invitations 
SET status = CASE 
  WHEN used_at IS NOT NULL THEN 'accepted'
  WHEN expires_at < NOW() THEN 'expired'
  ELSE 'pending'
END
WHERE status = 'pending';

-- Add unique constraint to prevent duplicate pending invites
CREATE UNIQUE INDEX IF NOT EXISTS world_invites_unique_pending
  ON world_invitations(world_id, lower(email))
  WHERE status = 'pending';

-- Add missing UPDATE policy for world_invitations
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'world_invitations' 
    AND policyname = 'Owners and editors can update invitations'
  ) THEN
    CREATE POLICY "Owners and editors can update invitations"
      ON world_invitations FOR UPDATE
      USING (has_role(world_id, ARRAY['owner', 'editor']))
      WITH CHECK (has_role(world_id, ARRAY['owner', 'editor']));
  END IF;
END $$;

-- Update accept_world_invite function to use UUID parameter and handle status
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
    AND status = 'pending'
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

  -- Mark invitation as accepted
  UPDATE world_invitations
  SET status = 'accepted', used_at = NOW()
  WHERE id = invitation_record.id;

  RETURN jsonb_build_object(
    'success', true, 
    'world_id', invitation_record.world_id,
    'role', invitation_record.role
  );
END;
$$;

-- Ensure proper permissions on the function
REVOKE ALL ON FUNCTION public.accept_world_invite(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_world_invite(TEXT) TO authenticated;