-- This single script sets up everything in your Supabase database.

-- 1. DROP FUNCTIONS (to avoid errors on re-runs)
DROP FUNCTION IF EXISTS public.generate_serial_batch(TEXT, INTEGER, INTEGER);
DROP FUNCTION IF EXISTS public.reprint_serials(TEXT[], TEXT);
DROP FUNCTION IF EXISTS public.get_last_sequence_for_model(TEXT);

-- 2. TABLES (serial_numbers, serial_batches, reprint_history)
CREATE TABLE IF NOT EXISTS public.serial_numbers (
    serial_code TEXT PRIMARY KEY,
    model_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),  
    created_by UUID REFERENCES auth.users(id),
    batch_id UUID,
    used_at TIMESTAMPTZ,
    product_id TEXT,
    notes TEXT,
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.serial_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_name TEXT NOT NULL,
    model_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by UUID REFERENCES auth.users(id),
    start_number INTEGER NOT NULL,
    end_number INTEGER NOT NULL,
    total_generated INTEGER NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.reprint_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reprinted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    reprinted_by UUID REFERENCES auth.users(id),
    reason TEXT NOT NULL CHECK (char_length(reason) > 5),
    reprinted_serials TEXT[] NOT NULL,
    metadata JSONB
);

-- 3. FOREIGN KEY
ALTER TABLE public.serial_numbers
DROP CONSTRAINT IF EXISTS fk_serial_numbers_batch_id;
ALTER TABLE public.serial_numbers
ADD CONSTRAINT fk_serial_numbers_batch_id
FOREIGN KEY (batch_id) REFERENCES public.serial_batches(id) ON DELETE SET NULL;

-- 4. DATABASE FUNCTIONS

-- FUNCTION to get the last sequence number for a model
CREATE OR REPLACE FUNCTION public.get_last_sequence_for_model(p_model_name TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    last_num INTEGER;
BEGIN
    SELECT MAX(b.end_number)
    INTO last_num
    FROM public.serial_batches AS b
    WHERE b.model_name = p_model_name;

    RETURN COALESCE(last_num, 0); -- Return 0 if no batches are found for this model
END;
$$;

-- FUNCTION to generate serials
CREATE OR REPLACE FUNCTION public.generate_serial_batch(
    p_model_name TEXT,
    p_start_number INTEGER,
    p_end_number INTEGER
)
RETURNS TABLE ( batch_id UUID, generated_count INTEGER, duplicates INTEGER, month_duplicates INTEGER, serial_codes TEXT[] )
LANGUAGE plpgsql
AS $$
DECLARE
    -- function body from previous step...
    v_batch_id UUID := gen_random_uuid();
    v_today DATE := CURRENT_DATE;
    v_day TEXT := LPAD(EXTRACT(DAY FROM v_today)::TEXT, 2, '0');
    v_month_alphabet TEXT := CHR((65 + EXTRACT(MONTH FROM v_today) - 1)::integer);
    v_year TEXT := RIGHT(EXTRACT(YEAR FROM v_today)::TEXT, 2);
    v_date_str TEXT := v_day || v_month_alphabet || v_year;
    v_model_upper TEXT := UPPER(p_model_name);
    v_generated_count INTEGER := 0;
    v_duplicates INTEGER := 0;
    v_month_duplicates INTEGER := 0;
    v_serials TEXT[] := '{}';
    v_serial_code TEXT;
    v_serial_num_padded TEXT;
    v_exists BOOLEAN;
    v_user_id UUID := auth.uid();
    i INTEGER;
BEGIN
    INSERT INTO public.serial_batches (id, batch_name, model_name, created_by, start_number, end_number, total_generated)
    VALUES (v_batch_id, v_model_upper || '_' || v_date_str, v_model_upper, v_user_id, p_start_number, p_end_number, 0);
    FOR i IN p_start_number..p_end_number LOOP
        v_serial_num_padded := LPAD(i::TEXT, 4, '0');
        v_serial_code := v_model_upper || v_date_str || v_serial_num_padded;
        SELECT EXISTS (
            SELECT 1 FROM public.serial_numbers
            WHERE model_name = v_model_upper AND serial_code ~ (v_model_upper || '[0-9]{2}' || v_month_alphabet || v_year || v_serial_num_padded)
        ) INTO v_exists;
        IF v_exists THEN
            v_month_duplicates := v_month_duplicates + 1;
            CONTINUE;
        END IF;
        BEGIN
            INSERT INTO public.serial_numbers (serial_code, model_name, created_by, batch_id)
            VALUES (v_serial_code, v_model_upper, v_user_id, v_batch_id);
            v_generated_count := v_generated_count + 1;
            v_serials := array_append(v_serials, v_serial_code);
        EXCEPTION
            WHEN unique_violation THEN v_duplicates := v_duplicates + 1;
        END;
    END LOOP;
    UPDATE public.serial_batches SET total_generated = v_generated_count WHERE id = v_batch_id;
    RETURN QUERY SELECT v_batch_id, v_generated_count, v_duplicates, v_month_duplicates, v_serials;
END;
$$;

-- FUNCTION to reprint serials
CREATE OR REPLACE FUNCTION public.reprint_serials(p_serial_codes TEXT[], p_reason TEXT)
RETURNS TABLE (serial_code TEXT, model_name TEXT, created_at TIMESTAMPTZ)
LANGUAGE plpgsql
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_valid_serials TEXT[];
BEGIN
    SELECT array_agg(s.serial_code) INTO v_valid_serials
    FROM public.serial_numbers s WHERE s.serial_code = ANY(p_serial_codes);
    IF array_length(v_valid_serials, 1) > 0 THEN
        INSERT INTO public.reprint_history (reprinted_by, reason, reprinted_serials)
        VALUES (v_user_id, p_reason, v_valid_serials);
    END IF;
    RETURN QUERY
    SELECT s.serial_code, s.model_name, s.created_at
    FROM public.serial_numbers s WHERE s.serial_code = ANY(v_valid_serials);
END;
$$;

-- 5. RLS POLICIES & PERMISSIONS
-- (Policies remain the same, just re-running for completeness)
ALTER TABLE public.serial_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.serial_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reprint_history ENABLE ROW LEVEL SECURITY;

-- Grant execute permissions for ALL functions
GRANT EXECUTE ON FUNCTION public.get_last_sequence_for_model(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_serial_batch(TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reprint_serials(TEXT[], TEXT) TO authenticated;