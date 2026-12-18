-- Reassert the public aggregate RPC for vendor ratings.
-- This repairs environments where the reviews table migration was applied
-- incompletely or the function was not exposed in the PostgREST schema cache.
CREATE OR REPLACE FUNCTION public.get_vendor_review_stats()
RETURNS TABLE (vendor_id uuid, average_rating numeric, review_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT
        r.vendor_id,
        round(avg(r.rating)::numeric, 1) AS average_rating,
        count(*)::bigint AS review_count
    FROM public.vendor_reviews AS r
    WHERE r.status = 'published'
    GROUP BY r.vendor_id;
$$;

REVOKE ALL ON FUNCTION public.get_vendor_review_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_vendor_review_stats()
    TO anon, authenticated, service_role;

NOTIFY pgrst, 'reload schema';
