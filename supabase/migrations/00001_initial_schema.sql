-- wheel_of_life_entries
create table wheel_of_life_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  created_at timestamptz default now(),
  career int check (career between 1 and 10),
  finances int check (finances between 1 and 10),
  health int check (health between 1 and 10),
  close_relationships int check (close_relationships between 1 and 10),
  social int check (social between 1 and 10),
  personal_growth int check (personal_growth between 1 and 10),
  rest_fun int check (rest_fun between 1 and 10),
  environment int check (environment between 1 and 10),
  note text
);

alter table wheel_of_life_entries enable row level security;

create policy "Users can view own wheel entries"
  on wheel_of_life_entries for select using (user_id = auth.uid());
create policy "Users can insert own wheel entries"
  on wheel_of_life_entries for insert with check (user_id = auth.uid());
create policy "Users can update own wheel entries"
  on wheel_of_life_entries for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete own wheel entries"
  on wheel_of_life_entries for delete using (user_id = auth.uid());

-- goals
create table goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  specific text not null,
  measurable text not null,
  achievable_note text,
  relevant_to text,
  deadline date,
  area text not null check (area in ('career','finances','health','close_relationships','social','personal_growth','rest_fun','environment')),
  status text default 'active' check (status in ('active','done','abandoned','paused')),
  created_at timestamptz default now(),
  completed_at timestamptz
);

alter table goals enable row level security;

create policy "Users can view own goals"
  on goals for select using (user_id = auth.uid());
create policy "Users can insert own goals"
  on goals for insert with check (user_id = auth.uid());
create policy "Users can update own goals"
  on goals for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete own goals"
  on goals for delete using (user_id = auth.uid());

-- action_items
create table action_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  goal_id uuid references goals(id) on delete set null,
  text text not null,
  due_date date,
  done_at timestamptz,
  created_at timestamptz default now()
);

alter table action_items enable row level security;

create policy "Users can view own action items"
  on action_items for select using (user_id = auth.uid());
create policy "Users can insert own action items"
  on action_items for insert with check (user_id = auth.uid());
create policy "Users can update own action items"
  on action_items for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete own action items"
  on action_items for delete using (user_id = auth.uid());

-- weekly_checkins
create table weekly_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  week_start date not null,
  what_happened text,
  wins text,
  stuck text,
  sleep_quality int check (sleep_quality between 1 and 5),
  rest_quality int check (rest_quality between 1 and 5),
  relationship_time int check (relationship_time between 1 and 5),
  phone_hours_estimate numeric(3,1),
  mood int check (mood between 1 and 5),
  next_steps text[],
  created_at timestamptz default now()
);

alter table weekly_checkins enable row level security;

create policy "Users can view own checkins"
  on weekly_checkins for select using (user_id = auth.uid());
create policy "Users can insert own checkins"
  on weekly_checkins for insert with check (user_id = auth.uid());
create policy "Users can update own checkins"
  on weekly_checkins for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete own checkins"
  on weekly_checkins for delete using (user_id = auth.uid());

-- avoided_items
create table avoided_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  description text,
  category text default 'other' check (category in ('family','health','work','other')),
  resurface_interval_days int default 7,
  last_surfaced_at timestamptz default now(),
  resolved_at timestamptz,
  created_at timestamptz default now()
);

alter table avoided_items enable row level security;

create policy "Users can view own avoided items"
  on avoided_items for select using (user_id = auth.uid());
create policy "Users can insert own avoided items"
  on avoided_items for insert with check (user_id = auth.uid());
create policy "Users can update own avoided items"
  on avoided_items for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete own avoided items"
  on avoided_items for delete using (user_id = auth.uid());

-- health_reminders
create table health_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  due_date date,
  done_at timestamptz,
  questions text[],
  notes text,
  created_at timestamptz default now()
);

alter table health_reminders enable row level security;

create policy "Users can view own health reminders"
  on health_reminders for select using (user_id = auth.uid());
create policy "Users can insert own health reminders"
  on health_reminders for insert with check (user_id = auth.uid());
create policy "Users can update own health reminders"
  on health_reminders for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete own health reminders"
  on health_reminders for delete using (user_id = auth.uid());
