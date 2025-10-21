-- 1. NEW TABLE: reprint_history
-- This table creates an audit trail for all reprint events.
CREATE TABLE IF NOT EXISTS public.reprint_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reprinted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    reprinted_by UUID REFERENCES auth.users(id),
    reason TEXT NOT NULL CHECK (char_length(reason) > 5), -- A reason is mandatory
    reprinted_serials TEXT[] NOT NULL,
    metadata JSONB
);

-- Enable RLS for the new table
ALTER TABLE public.reprint_history ENABLE ROW LEVEL SECURITY;

-- Create policies for the new table
CREATE POLICY "Allow authenticated users to read their own reprint history" ON public.reprint_history FOR SELECT TO authenticated USING (reprinted_by = auth.uid());
CREATE POLICY "Allow authenticated users to insert their own reprint records" ON public.reprint_history FOR INSERT TO authenticated WITH CHECK (reprinted_by = auth.uid());

-- Grant permissions for the new table
GRANT SELECT, INSERT ON TABLE public.reprint_history TO authenticated;


-- 2. NEW FUNCTION: reprint_serials
-- Handles the logic of logging a reprint event and fetching the serials.
CREATE OR REPLACE FUNCTION public.reprint_serials(
    p_serial_codes TEXT[],
    p_reason TEXT
)
RETURNS TABLE (
    serial_code TEXT,
    model_name TEXT,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_valid_serials TEXT[];
BEGIN
    -- First, validate that the requested serials actually exist
    SELECT array_agg(s.serial_code)
    INTO v_valid_serials
    FROM public.serial_numbers s
    WHERE s.serial_code = ANY(p_serial_codes);

    -- If any valid serials were found, create a log entry
    IF array_length(v_valid_serials, 1) > 0 THEN
        INSERT INTO public.reprint_history (reprinted_by, reason, reprinted_serials)
        VALUES (v_user_id, p_reason, v_valid_serials);
    END IF;

    -- Return the details of the valid serials that were just reprinted
    RETURN QUERY
    SELECT s.serial_code, s.model_name, s.created_at
    FROM public.serial_numbers s
    WHERE s.serial_code = ANY(v_valid_serials);
END;
$$;

-- Grant permissions for the new function
GRANT EXECUTE ON FUNCTION public.reprint_serials(TEXT[], TEXT) TO authenticated;