REVOKE UPDATE ON public.orders FROM authenticated;
GRANT UPDATE (status) ON public.orders TO authenticated;

REVOKE EXECUTE ON FUNCTION public.security_lint() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.security_lint() TO service_role;