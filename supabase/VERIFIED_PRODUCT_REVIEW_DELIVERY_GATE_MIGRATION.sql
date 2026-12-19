-- Require delivery or completion before a customer can post a verified review.
-- Apply this to existing projects after VERIFIED_PRODUCT_REVIEWS_MIGRATION.sql.

BEGIN;

UPDATE public.reviews AS review
SET verified_order_id = NULL,
    is_verified_owner = false
FROM public.orders AS orders
WHERE review.verified_order_id = orders.id
  AND review.is_verified_owner
  AND (orders.status IS NULL OR orders.status NOT IN ('Delivered', 'Completed'));

CREATE OR REPLACE FUNCTION public.create_verified_product_review(
    product_id_input BIGINT,
    customer_user_id_input UUID,
    order_id_input BIGINT,
    customer_name_input TEXT,
    rating_input INTEGER,
    comment_input TEXT,
    photo_urls_input TEXT[]
)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    review_id BIGINT;
BEGIN
    IF product_id_input IS NULL OR product_id_input <= 0
       OR customer_user_id_input IS NULL
       OR order_id_input IS NULL OR order_id_input <= 0
       OR customer_name_input IS NULL OR length(trim(customer_name_input)) NOT BETWEEN 1 AND 100
       OR rating_input IS NULL OR rating_input NOT BETWEEN 1 AND 5
       OR comment_input IS NULL OR length(trim(comment_input)) NOT BETWEEN 1 AND 2000
       OR photo_urls_input IS NULL OR cardinality(photo_urls_input) > 3 THEN
        RAISE EXCEPTION 'Invalid review details.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.orders AS orders
        JOIN public.order_items AS items ON items.order_id = orders.id
        WHERE orders.id = order_id_input
          AND orders.user_id = customer_user_id_input
          AND orders.status IN ('Delivered', 'Completed')
          AND items.product_id = product_id_input
    ) THEN
        RAISE EXCEPTION 'Customer is not eligible to review this product.';
    END IF;

    INSERT INTO public.reviews (
        product_id,
        customer_name,
        rating,
        comment,
        photo_urls,
        user_id,
        customer_user_id,
        verified_order_id,
        is_verified_owner,
        is_hidden
    )
    VALUES (
        product_id_input,
        trim(customer_name_input),
        rating_input,
        trim(comment_input),
        photo_urls_input,
        customer_user_id_input,
        customer_user_id_input,
        order_id_input,
        true,
        false
    )
    RETURNING id INTO review_id;

    RETURN review_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_verified_product_review(BIGINT, UUID, BIGINT, TEXT, INTEGER, TEXT, TEXT[])
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_verified_product_review(BIGINT, UUID, BIGINT, TEXT, INTEGER, TEXT, TEXT[])
    TO service_role;

COMMIT;
