-- This script prepares your database to serve team member data.

-- 1. ADD a few columns to your 'profiles' table to match your grid
-- (This adds them safely if they don't already exist)
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS age INT,
ADD COLUMN IF NOT EXISTS phone TEXT;


-- 2. CREATE A VIEW to securely join user and profile data
-- This creates a virtual table called 'team_members' that your app can query.
CREATE OR REPLACE VIEW public.team_members AS
SELECT
    p.id,
    p.full_name as name,
    p.age,
    p.phone,
    u.email,
    p.role::text as access -- Cast the 'user_role' enum to text for the grid
FROM
    public.profiles p
JOIN
    auth.users u ON p.id = u.id;


-- 3. ENABLE RLS and set permissions for the new view
CREATE POLICY "Team members are viewable by authenticated users."
ON public.team_members
FOR SELECT
TO authenticated
USING (true);

-- Grant authenticated users permission to select from the view
GRANT SELECT ON public.team_members TO authenticated;