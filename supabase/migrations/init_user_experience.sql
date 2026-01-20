-- User Experience Tables (Favorites & Persistent Chat)

-- 1. Favorites Table
create table if not exists user_favorites (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  item_id text not null, -- Can be a UUID or a string key from our data
  item_type text not null, -- 'place', 'experience', 'event'
  item_name text,
  metadata jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, item_id)
);

-- 2. Chat Sessions Table
create table if not exists chat_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text default 'Nuova Conversazione',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Persistent Messages Table
create table if not exists chat_messages (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references chat_sessions(id) on delete cascade not null,
  role text not null, -- 'user', 'assistant'
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table user_favorites enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;

-- Users can only see and manage their own favorites
create policy "Users can manage their own favorites" on user_favorites
  for all using (auth.uid() = user_id);

-- Users can only see and manage their own sessions
create policy "Users can manage their own sessions" on chat_sessions
  for all using (auth.uid() = user_id);

-- Users can only see messages in their own sessions
create policy "Users can see messages in their own sessions" on chat_messages
  for select using (
    exists (
      select 1 from chat_sessions
      where chat_sessions.id = chat_messages.session_id
      and chat_sessions.user_id = auth.uid()
    )
  );

create policy "Users can insert messages in their own sessions" on chat_messages
  for insert with check (
    exists (
      select 1 from chat_sessions
      where chat_sessions.id = chat_messages.session_id
      and chat_sessions.user_id = auth.uid()
    )
  );
