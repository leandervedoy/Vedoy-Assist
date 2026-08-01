-- Transparent, once-per-day random rescue offer for users with no questions left.
-- The decision is stored so refreshing the page cannot re-roll the result.
create table if not exists vedi_question_offers (
  visitor_id uuid not null,
  offer_date date not null default current_date,
  eligible boolean not null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (visitor_id, offer_date)
);

create index if not exists vedi_question_offers_cleanup_idx
  on vedi_question_offers (offer_date);

alter table vedi_question_offers enable row level security;
alter table vedi_chat_usage enable row level security;
alter table vedi_credit_balances enable row level security;
alter table vedi_credit_ledger enable row level security;
alter table vedi_subscriptions enable row level security;
