-- Security Hardening Migration
-- 1. Drop the obsolete password column from partners table
alter table partners drop column if exists password;

-- 2. Refine RLS for partners table
-- Only allow service_role (Admin API) to see everything
-- Or specifically allow the user themselves to see their own record
alter table partners enable row level security;

drop policy if exists "Admins can do everything" on partners;

-- Public can only register (insert)
create policy "Allow public registration" on partners for insert with check (true);

-- Admins (authenticated with super-admin email) can view/manage everything
-- For simplicity in this demo, we check if the authenticated user is the super-admin
create policy "Admins can manage all partners" 
on partners for all 
using (auth.jwt() ->> 'email' = 'sorohenluy@gmail.com');

-- Partners can see their own data
create policy "Partners can view own data" 
on partners for select 
using (auth.uid() = id);

-- 3. Analytics Events RLS
alter table analytics_events enable row level security;
drop policy if exists "Public insert access" on analytics_events;
create policy "Public can record analytics" on analytics_events for insert with check (true);
create policy "Admins can view analytics" on analytics_events for select using (auth.jwt() ->> 'email' = 'sorohenluy@gmail.com');
