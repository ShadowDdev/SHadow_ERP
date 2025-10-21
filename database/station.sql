-- 1. ADD COLUMNS to your serial_numbers table
-- This will store the timestamp for each station scan.
-- We rename 'used_at' to 'final_scanned_at' for clarity.
ALTER TABLE public.serial_numbers
RENAME COLUMN IF EXISTS used_at TO final_scanned_at;

ALTER TABLE public.serial_numbers
ADD COLUMN IF NOT EXISTS station1_scanned_at TIMESTAMPTZ;

ALTER TABLE public.serial_numbers
ADD COLUMN IF NOT EXISTS station2_scanned_at TIMESTAMPTZ;

ALTER TABLE public.serial_numbers
ADD COLUMN IF NOT EXISTS rework_scanned_at TIMESTAMPTZ;

-- 2. CREATE FUNCTION: process_station_scan
-- This is the core logic. React will call this function.
CREATE OR REPLACE FUNCTION public.process_station_scan(
    p_serial_code TEXT,
    p_station_prefix TEXT
)
RETURNS TEXT -- Returns a success or error message
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_serial record;
    v_update_query TEXT;
BEGIN
    -- 1. Check if the serial number exists
    SELECT * INTO v_serial
    FROM public.serial_numbers
    WHERE serial_code = p_serial_code;

    IF v_serial IS NULL THEN
        RETURN 'ERROR: Serial number ' || p_serial_code || ' not found.';
    END IF;

    -- 2. Apply business logic based on the station prefix
    CASE p_station_prefix
        WHEN 'S1' THEN
            IF v_serial.station1_scanned_at IS NOT NULL THEN
                RETURN 'ERROR: Duplicate scan at Station 1.';
            END IF;
            v_update_query := 'UPDATE public.serial_numbers SET station1_scanned_at = now() WHERE serial_code = $1';

        WHEN 'S2' THEN
            IF v_serial.station1_scanned_at IS NULL THEN
                RETURN 'ERROR: Must be scanned at Station 1 first.';
            END IF;
            IF v_serial.station2_scanned_at IS NOT NULL THEN
                RETURN 'ERROR: Duplicate scan at Station 2.';
            END IF;
            v_update_query := 'UPDATE public.serial_numbers SET station2_scanned_at = now() WHERE serial_code = $1';

        WHEN 'FS' THEN
            IF v_serial.station2_scanned_at IS NULL THEN
                RETURN 'ERROR: Must be scanned at Station 2 first.';
            END IF;
            IF v_serial.final_scanned_at IS NOT NULL THEN
                RETURN 'ERROR: Duplicate scan at Final Stage.';
            END IF;
            v_update_query := 'UPDATE public.serial_numbers SET final_scanned_at = now() WHERE serial_code = $1';

        WHEN 'RW' THEN
            -- Rework logic: We assume it can be scanned multiple times.
            v_update_query := 'UPDATE public.serial_numbers SET rework_scanned_at = now() WHERE serial_code = $1';

        ELSE
            RETURN 'ERROR: Invalid station prefix ''' || p_station_prefix || '''.';
    END CASE;

    -- 3. Execute the update
    EXECUTE v_update_query USING p_serial_code;
    
    RETURN 'SUCCESS: ' || p_station_prefix || ' scan recorded for ' || p_serial_code;

END;
$$;

-- 3. CREATE FUNCTION: get_daily_station_counts
-- This function fetches the counts for the UI.
CREATE OR REPLACE FUNCTION public.get_daily_station_counts()
RETURNS TABLE (
    stage_name TEXT,
    done_count BIGINT
)
LANGUAGE sql
AS $$
    SELECT 'STAGE 1' as stage_name, COUNT(*) as done_count
    FROM public.serial_numbers
    WHERE station1_scanned_at::date = CURRENT_DATE
    UNION ALL
    SELECT 'STAGE 2' as stage_name, COUNT(*) as done_count
    FROM public.serial_numbers
    WHERE station2_scanned_at::date = CURRENT_DATE
    UNION ALL
    SELECT 'FINAL STAGE' as stage_name, COUNT(*) as done_count
    FROM public.serial_numbers
    WHERE final_scanned_at::date = CURRENT_DATE
    UNION ALL
    SELECT 'REWORK STAGE' as stage_name, COUNT(*) as done_count
    FROM public.serial_numbers
    WHERE rework_scanned_at::date = CURRENT_DATE;
$$;

-- 4. GRANT PERMISSIONS
-- Give 'authenticated' users permission to use these new tools.
GRANT EXECUTE ON FUNCTION public.process_station_scan(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_daily_station_counts() TO authenticated;

-- Grant permissions on the new columns
GRANT UPDATE (station1_scanned_at, station2_scanned_at, final_scanned_at, rework_scanned_at) 
ON public.serial_numbers TO authenticated;