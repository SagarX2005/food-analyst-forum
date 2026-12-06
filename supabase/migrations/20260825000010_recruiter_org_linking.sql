-- Migration: 20260825000010_recruiter_org_linking.sql
-- Description: Phase 3A — Link Approved Recruiters to Existing FAF Organizations

--------------------------------------------------------------------------------
-- 1. ADD ORGANIZATION ID TO RECRUITER APPLICATIONS
--------------------------------------------------------------------------------
ALTER TABLE public.recruiter_applications 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL;

--------------------------------------------------------------------------------
-- 2. UPDATE APPROVE RPC TO REQUIRE EXISTING ORGANIZATION ID
--------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.approve_recruiter_application(
    p_app_id UUID,
    p_org_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_recruiter_role_id UUID;
    v_status TEXT;
    v_org_exists BOOLEAN;
BEGIN
    -- Check authorization
    IF NOT public.is_super_admin() THEN
        RAISE EXCEPTION 'Unauthorized: Only Super Admins can approve recruiter applications.';
    END IF;

    -- Fetch application
    SELECT user_id, status INTO v_user_id, v_status
    FROM public.recruiter_applications
    WHERE id = p_app_id;

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Application not found.';
    END IF;

    IF v_status NOT IN ('pending', 'more_information_required') THEN
        RAISE EXCEPTION 'Application is not in a reviewable state.';
    END IF;

    -- Verify Organization Exists
    IF p_org_id IS NULL THEN
        RAISE EXCEPTION 'Organization ID is required for approval.';
    END IF;

    SELECT EXISTS (SELECT 1 FROM public.organizations WHERE id = p_org_id) INTO v_org_exists;
    IF NOT v_org_exists THEN
        RAISE EXCEPTION 'The selected organization does not exist in FAF.';
    END IF;

    -- Get Recruiter role ID
    SELECT id INTO v_recruiter_role_id FROM public.roles WHERE name = 'Recruiter';
    IF v_recruiter_role_id IS NULL THEN
        RAISE EXCEPTION 'Recruiter role not found in database.';
    END IF;

    -- 1. Update application status and store the linked organization
    UPDATE public.recruiter_applications
    SET status = 'approved',
        organization_id = p_org_id,
        reviewed_by = auth.uid(),
        reviewed_at = now()
    WHERE id = p_app_id;

    -- 2. Update user role and their organization affiliation
    UPDATE public.profiles
    SET role_id = v_recruiter_role_id,
        organization_id = p_org_id
    WHERE id = v_user_id;

    -- 3. Insert Audit Log
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (auth.uid(), 'approve_recruiter_application', 'recruiter_applications', p_app_id, 
            jsonb_build_object('user_id', v_user_id, 'new_role', 'Recruiter', 'organization_id', p_org_id));

    -- 4. Insert Notification
    INSERT INTO public.notifications (user_id, type, title, message)
    VALUES (v_user_id, 'role_update', 'Recruiter Application Approved', 'Your application to become a Recruiter has been approved. You can now access the Recruiter Dashboard.');
END;
$$;

-- Since the signature changed, we should drop the old one to avoid overload confusion
DROP FUNCTION IF EXISTS public.approve_recruiter_application(UUID);

GRANT EXECUTE ON FUNCTION public.approve_recruiter_application(UUID, UUID) TO authenticated;
