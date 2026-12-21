-- Public, privacy-safe aggregate for the current rolling 7-day window.
-- Counts only fulfilled orders. Flutterwave orders count only after verified payment.
CREATE OR REPLACE FUNCTION public.get_vendor_weekly_stats()
RETURNS TABLE (vendor_id uuid, completed_orders bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT o.vendor_id, count(*)::bigint
    FROM public.orders o
    JOIN public.vendors v ON v.id = o.vendor_id
    WHERE o.status = 'completed'
      AND o.created_at >= now() - interval '7 days'
      AND (coalesce(o.payment_method, 'cash') <> 'flutterwave' OR o.payment_status = 'paid')
      AND v.verification_status = 'accepted'
    GROUP BY o.vendor_id;
$$;

REVOKE ALL ON FUNCTION public.get_vendor_weekly_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_vendor_weekly_stats() TO anon, authenticated, service_role;
