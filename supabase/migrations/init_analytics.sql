-- Create Analytics Events Table
create table if not exists analytics_events (
  id uuid default uuid_generate_v4() primary key,
  event_type text not null, -- 'page_view', 'chat_intent', 'booking_click'
  category text, -- 'monetization', 'engagement'
  label text, -- e.g., 'restaurant', 'audio_guide'
  user_id uuid references auth.users(id), -- Optional, if logged in
  session_id text, -- Tracking anonymous sessions
  metadata jsonb, -- Extra data (e.g. { place_id: '123', value: 3.5 })
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for dashboards
create index if not exists idx_analytics_event_type on analytics_events(event_type);
create index if not exists idx_analytics_created_at on analytics_events(created_at);

-- RLS (Open for insertion, restrictive for viewing)
alter table analytics_events enable row level security;

create policy "Enable insert for all users" on analytics_events for insert with check (true);
create policy "Enable read for service role only" on analytics_events for select using (auth.role() = 'service_role');
