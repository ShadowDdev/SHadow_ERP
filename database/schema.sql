-- This single script sets up everything in your Supabase database.

-- 1. DROP THE OLD FUNCTION (to avoid errors on re-runs)
DROP FUNCTION IF EXISTS public.generate_serial_batch(TEXT, INTEGER, INTEGER);

-- 2. SERIAL NUMBERS TABLE
-- Stores every unique serial number generated.
CREATE TABLE IF NOT EXISTS public.serial_numbers (
    serial_code TEXT PRIMARY KEY,
    model_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by UUID REFERENCES auth.users(id),
    batch_id UUID, -- Will be linked to the serial_batches table
    used_at TIMESTAMPTZ,
    product_id TEXT,
    notes TEXT,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- 3. BATCHES TABLE
-- Stores a record of each generation event.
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

-- 4. FOREIGN KEY
-- Connects the two tables for data integrity.
ALTER TABLE public.serial_numbers
DROP CONSTRAINT IF EXISTS fk_serial_numbers_batch_id; -- Drop if it exists to avoid errors
ALTER TABLE public.serial_numbers
ADD CONSTRAINT fk_serial_numbers_batch_id
FOREIGN KEY (batch_id) REFERENCES public.serial_batches(id) ON DELETE SET NULL;

-- 5. DATABASE FUNCTION (The Core Logic)
-- This is called from the React app. It generates, checks for duplicates, and saves serials.
CREATE OR REPLACE FUNCTION public.generate_serial_batch(
    p_model_name TEXT,
    p_start_number INTEGER,
    p_end_number INTEGER
)
RETURNS TABLE (
    batch_id UUID,
    generated_count INTEGER,
    duplicates INTEGER,
    month_duplicates INTEGER,
    serial_codes TEXT[]
)
LANGUAGE plpgsql
AS $$
DECLARE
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
    -- Create the batch record
    INSERT INTO public.serial_batches (id, batch_name, model_name, created_by, start_number, end_number, total_generated)
    VALUES (v_batch_id, v_model_upper || '_' || v_date_str, v_model_upper, v_user_id, p_start_number, p_end_number, 0);

    -- Generate and insert each serial number
    FOR i IN p_start_number..p_end_number LOOP
        v_serial_num_padded := LPAD(i::TEXT, 4, '0');
        v_serial_code := v_model_upper || v_date_str || v_serial_num_padded;

        -- Check for duplicates with the same model, month, year, and sequence
        SELECT EXISTS (
            SELECT 1 FROM public.serial_numbers
            WHERE model_name = v_model_upper
            AND serial_code ~ (v_model_upper || '[0-9]{2}' || v_month_alphabet || v_year || v_serial_num_padded)
        ) INTO v_exists;

        IF v_exists THEN
            v_month_duplicates := v_month_duplicates + 1;
            CONTINUE;
        END IF;
        
        -- Try to insert the unique serial number
        BEGIN
            INSERT INTO public.serial_numbers (serial_code, model_name, created_by, batch_id)
            VALUES (v_serial_code, v_model_upper, v_user_id, v_batch_id);
            
            v_generated_count := v_generated_count + 1;
            v_serials := array_append(v_serials, v_serial_code);
        EXCEPTION
            WHEN unique_violation THEN
                v_duplicates := v_duplicates + 1;
        END;
    END LOOP;

    -- Update the batch record with the actual count of generated serials
    UPDATE public.serial_batches SET total_generated = v_generated_count WHERE id = v_batch_id;
    
    RETURN QUERY SELECT v_batch_id, v_generated_count, v_duplicates, v_month_duplicates, v_serials;
END;
$$;


-- 6. ROW LEVEL SECURITY (RLS) POLICIES & PERMISSIONS
-- Enable RLS
ALTER TABLE public.serial_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.serial_batches ENABLE ROW LEVEL SECURITY;

-- Drop old policies to avoid errors on re-run
DROP POLICY IF EXISTS "Allow authenticated read access on serials" ON public.serial_numbers;
DROP POLICY IF EXISTS "Allow user to insert their own serials" ON public.serial_numbers;
DROP POLICY IF EXISTS "Allow user to update their own serials" ON public.serial_numbers;
DROP POLICY IF EXISTS "Allow authenticated read access on batches" ON public.serial_batches;
DROP POLICY IF EXISTS "Allow user to insert their own batches" ON public.serial_batches;

-- Create policies for serial_numbers table
CREATE POLICY "Allow authenticated read access on serials" ON public.serial_numbers FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Allow user to insert their own serials" ON public.serial_numbers FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());
CREATE POLICY "Allow user to update their own serials" ON public.serial_numbers FOR UPDATE TO authenticated USING (created_by = auth.uid());

-- Create policies for serial_batches table
CREATE POLICY "Allow authenticated read access on batches" ON public.serial_batches FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Allow user to insert their own batches" ON public.serial_batches FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());

-- Grant usage permissions on tables and the function to all authenticated users
GRANT SELECT, INSERT, UPDATE ON TABLE public.serial_numbers TO authenticated;
GRANT SELECT, INSERT ON TABLE public.serial_batches TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_serial_batch(TEXT, INTEGER, INTEGER) TO authenticated;