create table vedi_chat_usage (
  visitor_id uuid not null,
  usage_date date not null default current_date,
  answers_used integer not null default 0 check (answers_used >= 0),
  primary key (visitor_id, usage_date)
);

create table vedi_credit_balances (
  visitor_id uuid primary key,
  credits integer not null default 0 check (credits >= 0),
  updated_at timestamptz not null default now()
);

create table vedi_credit_ledger (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  credits integer not null,
  reason text not null,
  stripe_checkout_session_id text unique,
  created_at timestamptz not null default now()
);

create table vedi_subscriptions (
  stripe_subscription_id text primary key,
  visitor_id uuid not null,
  plan text not null,
  status text not null,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- Billing data is only accessed by trusted server routes through DATABASE_URL.
alter table vedi_chat_usage enable row level security;
alter table vedi_credit_balances enable row level security;
alter table vedi_credit_ledger enable row level security;
alter table vedi_subscriptions enable row level security;
