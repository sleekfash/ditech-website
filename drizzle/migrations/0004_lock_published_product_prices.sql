ALTER TABLE public.products
  ADD COLUMN price_locked boolean NOT NULL DEFAULT false;

UPDATE public.products
SET price_locked = true
WHERE published IS TRUE;

CREATE OR REPLACE FUNCTION public.enforce_product_price_lock()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.price_locked IS TRUE THEN
      IF NEW.price IS DISTINCT FROM OLD.price THEN
        RAISE EXCEPTION USING
          ERRCODE = 'check_violation',
          MESSAGE = 'The price of a published product cannot be changed.';
      END IF;
      NEW.price_locked := true;
    ELSIF NEW.published IS TRUE THEN
      NEW.price_locked := true;
    ELSE
      NEW.price_locked := false;
    END IF;
  ELSIF TG_OP = 'INSERT' THEN
    NEW.price_locked := (NEW.published IS TRUE);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER products_enforce_price_lock
BEFORE INSERT OR UPDATE OF price, published, price_locked
ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.enforce_product_price_lock();

DO $$
DECLARE
  test_product_id uuid;
  lock_value boolean;
BEGIN
  INSERT INTO public.products (name, slug, price, published)
  VALUES ('Price lock verification', 'price-lock-verification-' || gen_random_uuid()::text, 700, false)
  RETURNING id INTO test_product_id;

  UPDATE public.products SET price = 650 WHERE id = test_product_id;
  UPDATE public.products SET published = true WHERE id = test_product_id;

  SELECT price_locked INTO lock_value
  FROM public.products
  WHERE id = test_product_id;

  IF lock_value IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Price did not lock when the product was published';
  END IF;

  BEGIN
    UPDATE public.products SET price = 600 WHERE id = test_product_id;
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'Published price update was unexpectedly allowed';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  UPDATE public.products SET published = false WHERE id = test_product_id;

  BEGIN
    UPDATE public.products SET price = 600 WHERE id = test_product_id;
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'Hidden published price update was unexpectedly allowed';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  DELETE FROM public.products WHERE id = test_product_id;
END;
$$;