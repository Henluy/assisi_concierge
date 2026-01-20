-- Create Partners Table
create table if not exists partners (
  id uuid default gen_random_uuid() primary key,
  business_name text not null,
  email text not null,
  phone text,
  business_type text,
  address text,
  website text,
  message text,
  status text default 'pending', -- 'pending', 'approved', 'rejected'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Safely add password column if it was missing from original table
alter table partners add column if not exists password text;

-- Index for status management
create index if not exists idx_partners_status on partners(status);

-- Enable RLS
alter table partners enable row level security;

-- Policies
drop policy if exists "Admins can do everything" on partners;
create policy "Admins can do everything" on partners for all using (true);
