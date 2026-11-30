CREATE SCHEMA IF NOT EXISTS app_internal;
REVOKE ALL ON SCHEMA app_internal FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION app_internal.grant_verified_easyhost_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL
     AND lower(coalesce(NEW.email, '')) = 'kelver.inacio@easyhost.co.mz' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION app_internal.grant_verified_easyhost_admin() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_grant_verified_easyhost_admin ON auth.users;
CREATE TRIGGER trg_grant_verified_easyhost_admin
  AFTER INSERT OR UPDATE OF email_confirmed_at, email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION app_internal.grant_verified_easyhost_admin();

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE email_confirmed_at IS NOT NULL
  AND lower(coalesce(email, '')) = 'kelver.inacio@easyhost.co.mz'
ON CONFLICT (user_id, role) DO NOTHING;