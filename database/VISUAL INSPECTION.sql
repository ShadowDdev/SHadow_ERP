-- ========= VISUAL INSPECTION BACKEND SCRIPT =========

-- 1. CREATE A CUSTOM TYPE for QA statuses to ensure data consistency.
CREATE TYPE public.qa_status AS ENUM ('Failed', 'Reworked', 'Passed Rework');

-- 2. CREATE THE TABLE to log all failures.
CREATE TABLE IF NOT EXISTS public.quality_failures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    serial_code TEXT NOT NULL UNIQUE REFERENCES public.serial_numbers(serial_code), -- UNIQUE ensures a serial can only have one open failure record
    failed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    failed_by UUID REFERENCES auth.users(id),
    defect_location TEXT NOT NULL,
    failure_reason TEXT NOT NULL,
    status public.qa_status NOT NULL,
    reworked_at TIMESTAMPTZ,
    reworked_by UUID REFERENCES auth.users(id),
    passed_at TIMESTAMPTZ,
    passed_by UUID REFERENCES auth.users(id)
);

-- 3. ENABLE RLS and set policies for the new table.
ALTER TABLE public.quality_failures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated users to view all failure records" ON public.quality_failures FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to insert failure records" ON public.quality_failures FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated users to update failure records" ON public.quality_failures FOR UPDATE TO authenticated USING (true);
GRANT SELECT, INSERT, UPDATE ON TABLE public.quality_failures TO authenticated;

-- 4. CREATE FUNCTIONS to handle all logic.

-- Function to get all PCBs that are currently in a Failed or Reworked state.
CREATE OR REPLACE FUNCTION public.get_pending_failures()
RETURNS TABLE (
    serial TEXT,
    date TIMESTAMPTZ,
    defectLocation TEXT,
    failureReason TEXT,
    status TEXT
)
LANGUAGE sql AS $$
    SELECT 
        serial_code as serial,
        failed_at as date,
        defect_location as defectLocation,
        failure_reason as failureReason,
        status::text as status
    FROM public.quality_failures
    WHERE status IN ('Failed', 'Reworked')
    ORDER BY failed_at DESC;
$$;

-- Function to log a new failure.
CREATE OR REPLACE FUNCTION public.log_visual_failure(
    p_serial_code TEXT,
    p_defect_location TEXT,
    p_failure_reason TEXT
) RETURNS TEXT
LANGUAGE plpgsql AS $$
DECLARE
    v_has_passed_s2 BOOLEAN;
BEGIN
    -- Business Rule: Ensure the PCB has passed Station 2 before it can be failed at Final Inspection.
    SELECT EXISTS (
        SELECT 1 FROM public.station_scans
        WHERE serial_code = p_serial_code AND station_name = 'STAGE 2'
    ) INTO v_has_passed_s2;

    IF NOT v_has_passed_s2 THEN
        RETURN 'ERROR: PCB must pass Station 2 before final visual inspection.';
    END IF;

    -- Insert the new failure record. The UNIQUE constraint on serial_code will prevent duplicates.
    BEGIN
        INSERT INTO public.quality_failures(serial_code, failed_by, defect_location, failure_reason, status)
        VALUES (p_serial_code, auth.uid(), p_defect_location, p_failure_reason, 'Failed');
    EXCEPTION
        WHEN unique_violation THEN
            RETURN 'ERROR: This PCB is already in the failure log.';
    END;

    RETURN 'SUCCESS: PCB ' || p_serial_code || ' logged as failed.';
END;
$$;

-- Function to mark a PCB as passed after rework.
CREATE OR REPLACE FUNCTION public.pass_reworked_pcb(p_serial_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE public.quality_failures
    SET 
        status = 'Passed Rework',
        passed_at = now(),
        passed_by = auth.uid()
    WHERE serial_code = p_serial_code AND status = 'Reworked';

    IF NOT FOUND THEN
        RETURN 'ERROR: PCB not found or was not in "Reworked" state.';
    END IF;

    RETURN 'SUCCESS: Reworked PCB ' || p_serial_code || ' has passed inspection.';
END;
$$;


-- 5. GRANT PERMISSIONS for the new functions.
GRANT EXECUTE ON FUNCTION public.get_pending_failures() TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_visual_failure(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pass_reworked_pcb(TEXT) TO authenticated;