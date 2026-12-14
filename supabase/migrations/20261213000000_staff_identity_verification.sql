-- Separate MIU staff identity verification. Staff are not treated as students.
CREATE TABLE IF NOT EXISTS public.staff_verifications (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
    campus text NOT NULL DEFAULT 'Mewar International University',
    staff_number text NOT NULL CHECK (char_length(trim(staff_number)) BETWEEN 2 AND 50),
    department text NOT NULL CHECK (char_length(trim(department)) BETWEEN 2 AND 100),
    job_title text,
    document_path text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_reason text,
    reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewed_at timestamptz,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT staff_verifications_review_state_check CHECK (
      (status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL)
      OR (status IN ('approved', 'rejected') AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS staff_verifications_staff_number_unique
  ON public.staff_verifications (lower(trim(staff_number)));
CREATE INDEX IF NOT EXISTS staff_verifications_status_submitted_idx
  ON public.staff_verifications (status, submitted_at DESC);

CREATE OR REPLACE FUNCTION public.set_staff_verification_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;
DROP TRIGGER IF EXISTS staff_verifications_updated_at ON public.staff_verifications;
CREATE TRIGGER staff_verifications_updated_at BEFORE UPDATE ON public.staff_verifications
FOR EACH ROW EXECUTE FUNCTION public.set_staff_verification_updated_at();

ALTER TABLE public.staff_verifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS staff_verifications_owner_read ON public.staff_verifications;
CREATE POLICY staff_verifications_owner_read ON public.staff_verifications
FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS staff_verifications_owner_submit ON public.staff_verifications;
CREATE POLICY staff_verifications_owner_submit ON public.staff_verifications
FOR INSERT TO authenticated WITH CHECK (
  user_id = auth.uid() AND status = 'pending' AND reviewed_by IS NULL
  AND reviewed_at IS NULL AND document_path IS NOT NULL
);
DROP POLICY IF EXISTS staff_verifications_owner_resubmit ON public.staff_verifications;
CREATE POLICY staff_verifications_owner_resubmit ON public.staff_verifications
FOR UPDATE TO authenticated
USING (user_id = auth.uid() AND status = 'rejected')
WITH CHECK (
  user_id = auth.uid() AND status = 'pending' AND reviewed_by IS NULL
  AND reviewed_at IS NULL AND document_path IS NOT NULL
);
DROP POLICY IF EXISTS staff_verifications_super_admin_read ON public.staff_verifications;
CREATE POLICY staff_verifications_super_admin_read ON public.staff_verifications
FOR SELECT TO authenticated USING (public.cravio_is_super_admin());
DROP POLICY IF EXISTS staff_verifications_super_admin_review ON public.staff_verifications;
CREATE POLICY staff_verifications_super_admin_review ON public.staff_verifications
FOR UPDATE TO authenticated USING (public.cravio_is_super_admin())
WITH CHECK (public.cravio_is_super_admin());
GRANT SELECT, INSERT, UPDATE ON public.staff_verifications TO authenticated;
GRANT ALL ON public.staff_verifications TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('staff-id-documents', 'staff-id-documents', false, 5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 5242880,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS staff_id_owner_upload ON storage.objects;
CREATE POLICY staff_id_owner_upload ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'staff-id-documents' AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT EXISTS (SELECT 1 FROM public.staff_verifications v
    WHERE v.user_id = auth.uid() AND v.status IN ('pending', 'approved'))
);
DROP POLICY IF EXISTS staff_id_owner_read ON storage.objects;
CREATE POLICY staff_id_owner_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'staff-id-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
DROP POLICY IF EXISTS staff_id_super_admin_read ON storage.objects;
CREATE POLICY staff_id_super_admin_read ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'staff-id-documents' AND public.cravio_is_super_admin());
DROP POLICY IF EXISTS staff_id_owner_delete ON storage.objects;
CREATE POLICY staff_id_owner_delete ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'staff-id-documents' AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT EXISTS (SELECT 1 FROM public.staff_verifications v
    WHERE v.user_id = auth.uid() AND v.status = 'pending')
-- MIU staff identity verification. Staff and student identities remain separate.
CREATE TABLE IF NOT EXISTS public.staff_verifications (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  campus text NOT NULL DEFAULT 'Mewar International University',
  staff_id_number text NOT NULL CHECK (char_length(trim(staff_id_number)) BETWEEN 3 AND 40),
  department text,
  document_path text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rejection_reason text,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_verifications_review_state_check CHECK (
    (status='pending' AND reviewed_by IS NULL AND reviewed_at IS NULL)
    OR (status IN ('approved','rejected') AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_verifications_staff_id_unique
  ON public.staff_verifications (lower(trim(staff_id_number)));
CREATE INDEX IF NOT EXISTS staff_verifications_status_submitted_idx
  ON public.staff_verifications (status, submitted_at DESC);
CREATE OR REPLACE FUNCTION public.set_staff_verification_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN NEW.updated_at=now(); RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS staff_verifications_updated_at ON public.staff_verifications;
CREATE TRIGGER staff_verifications_updated_at BEFORE UPDATE ON public.staff_verifications
FOR EACH ROW EXECUTE FUNCTION public.set_staff_verification_updated_at();
ALTER TABLE public.staff_verifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS staff_verifications_owner_read ON public.staff_verifications;
CREATE POLICY staff_verifications_owner_read ON public.staff_verifications FOR SELECT TO authenticated USING (user_id=auth.uid());
DROP POLICY IF EXISTS staff_verifications_owner_submit ON public.staff_verifications;
CREATE POLICY staff_verifications_owner_submit ON public.staff_verifications FOR INSERT TO authenticated
WITH CHECK (user_id=auth.uid() AND status='pending' AND reviewed_by IS NULL AND reviewed_at IS NULL AND document_path IS NOT NULL);
DROP POLICY IF EXISTS staff_verifications_owner_resubmit ON public.staff_verifications;
CREATE POLICY staff_verifications_owner_resubmit ON public.staff_verifications FOR UPDATE TO authenticated
USING (user_id=auth.uid() AND status='rejected')
WITH CHECK (user_id=auth.uid() AND status='pending' AND reviewed_by IS NULL AND reviewed_at IS NULL AND document_path IS NOT NULL);
DROP POLICY IF EXISTS staff_verifications_super_admin_read ON public.staff_verifications;
CREATE POLICY staff_verifications_super_admin_read ON public.staff_verifications FOR SELECT TO authenticated USING (public.cravio_is_super_admin());
DROP POLICY IF EXISTS staff_verifications_super_admin_review ON public.staff_verifications;
CREATE POLICY staff_verifications_super_admin_review ON public.staff_verifications FOR UPDATE TO authenticated
USING (public.cravio_is_super_admin()) WITH CHECK (public.cravio_is_super_admin());
GRANT SELECT,INSERT,UPDATE ON public.staff_verifications TO authenticated;
GRANT ALL ON public.staff_verifications TO service_role;

INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
VALUES ('staff-id-documents','staff-id-documents',false,5242880,ARRAY['image/jpeg','image/png','image/webp','application/pdf'])
ON CONFLICT (id) DO UPDATE SET public=false,file_size_limit=5242880,allowed_mime_types=EXCLUDED.allowed_mime_types;
DROP POLICY IF EXISTS staff_id_owner_upload ON storage.objects;
CREATE POLICY staff_id_owner_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK (
 bucket_id='staff-id-documents' AND (storage.foldername(name))[1]=auth.uid()::text
 AND NOT EXISTS (SELECT 1 FROM public.staff_verifications v WHERE v.user_id=auth.uid() AND v.status IN ('pending','approved'))
);
DROP POLICY IF EXISTS staff_id_owner_read ON storage.objects;
CREATE POLICY staff_id_owner_read ON storage.objects FOR SELECT TO authenticated USING (
 bucket_id='staff-id-documents' AND (storage.foldername(name))[1]=auth.uid()::text
);
DROP POLICY IF EXISTS staff_id_super_admin_read ON storage.objects;
CREATE POLICY staff_id_super_admin_read ON storage.objects FOR SELECT TO authenticated USING (
 bucket_id='staff-id-documents' AND public.cravio_is_super_admin()
);
DROP POLICY IF EXISTS staff_id_owner_delete ON storage.objects;
CREATE POLICY staff_id_owner_delete ON storage.objects FOR DELETE TO authenticated USING (
 bucket_id='staff-id-documents' AND (storage.foldername(name))[1]=auth.uid()::text
 AND NOT EXISTS (SELECT 1 FROM public.staff_verifications v WHERE v.user_id=auth.uid() AND v.status='pending')
);
