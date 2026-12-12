-- Student identity verification foundation for Cravio.
-- Apply this migration manually after merging the PR.
-- Student ID files are private and readable only by their owner and active super admins.

CREATE TABLE IF NOT EXISTS public.student_verifications (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
    campus text NOT NULL DEFAULT 'Mewar International University',
    matriculation_number text NOT NULL CHECK (char_length(trim(matriculation_number)) BETWEEN 3 AND 40),
    document_path text,
    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_reason text,
    reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewed_at timestamptz,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT student_verifications_review_state_check CHECK (
        (status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL)
        OR (status IN ('approved', 'rejected') AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS student_verifications_matriculation_unique
    ON public.student_verifications (lower(trim(matriculation_number)));

CREATE INDEX IF NOT EXISTS student_verifications_status_submitted_idx
    ON public.student_verifications (status, submitted_at DESC);

CREATE OR REPLACE FUNCTION public.set_student_verification_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS student_verifications_updated_at ON public.student_verifications;
CREATE TRIGGER student_verifications_updated_at
    BEFORE UPDATE ON public.student_verifications
    FOR EACH ROW EXECUTE FUNCTION public.set_student_verification_updated_at();

ALTER TABLE public.student_verifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS student_verifications_owner_read ON public.student_verifications;
CREATE POLICY student_verifications_owner_read
    ON public.student_verifications FOR SELECT TO authenticated
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS student_verifications_owner_submit ON public.student_verifications;
CREATE POLICY student_verifications_owner_submit
    ON public.student_verifications FOR INSERT TO authenticated
    WITH CHECK (
        user_id = auth.uid()
        AND status = 'pending'
        AND reviewed_by IS NULL
        AND reviewed_at IS NULL
        AND document_path IS NOT NULL
    );

DROP POLICY IF EXISTS student_verifications_owner_resubmit ON public.student_verifications;
CREATE POLICY student_verifications_owner_resubmit
    ON public.student_verifications FOR UPDATE TO authenticated
    USING (user_id = auth.uid() AND status = 'rejected')
    WITH CHECK (
        user_id = auth.uid()
        AND status = 'pending'
        AND reviewed_by IS NULL
        AND reviewed_at IS NULL
        AND document_path IS NOT NULL
    );

DROP POLICY IF EXISTS student_verifications_super_admin_read ON public.student_verifications;
CREATE POLICY student_verifications_super_admin_read
    ON public.student_verifications FOR SELECT TO authenticated
    USING (public.cravio_is_super_admin());

DROP POLICY IF EXISTS student_verifications_super_admin_review ON public.student_verifications;
CREATE POLICY student_verifications_super_admin_review
    ON public.student_verifications FOR UPDATE TO authenticated
    USING (public.cravio_is_super_admin())
    WITH CHECK (public.cravio_is_super_admin());

GRANT SELECT, INSERT, UPDATE ON public.student_verifications TO authenticated;
GRANT ALL ON public.student_verifications TO service_role;

-- Private bucket. Never expose student ID documents through public URLs.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'student-id-documents',
    'student-id-documents',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 5242880,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS student_id_owner_upload ON storage.objects;
CREATE POLICY student_id_owner_upload
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'student-id-documents'
        AND (storage.foldername(name))[1] = auth.uid()::text
        AND NOT EXISTS (
            SELECT 1 FROM public.student_verifications v
            WHERE v.user_id = auth.uid() AND v.status IN ('pending', 'approved')
        )
    );

DROP POLICY IF EXISTS student_id_owner_read ON storage.objects;
CREATE POLICY student_id_owner_read
    ON storage.objects FOR SELECT TO authenticated
    USING (
        bucket_id = 'student-id-documents'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS student_id_super_admin_read ON storage.objects;
CREATE POLICY student_id_super_admin_read
    ON storage.objects FOR SELECT TO authenticated
    USING (
        bucket_id = 'student-id-documents'
        AND public.cravio_is_super_admin()
    );

DROP POLICY IF EXISTS student_id_owner_delete ON storage.objects;
CREATE POLICY student_id_owner_delete
    ON storage.objects FOR DELETE TO authenticated
    USING (
        bucket_id = 'student-id-documents'
        AND (storage.foldername(name))[1] = auth.uid()::text
        AND NOT EXISTS (
            SELECT 1 FROM public.student_verifications v
            WHERE v.user_id = auth.uid() AND v.status = 'pending'
        )
    );
